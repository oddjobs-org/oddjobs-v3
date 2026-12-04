-- Admin moderation audit log
-- Every verification, dispute, and report decision is written by a trigger so
-- the record cannot be skipped by calling the RPC directly.

create table public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null
    check (action in (
      'approve_verification', 'reject_verification',
      'resolve_dispute', 'resolve_report'
    )),
  target_type text not null
    check (target_type in ('verification_request', 'dispute', 'report')),
  target_id uuid not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index admin_audit_log_created_idx
  on public.admin_audit_log (created_at desc);
create index admin_audit_log_actor_idx
  on public.admin_audit_log (actor_id, created_at desc);
create index admin_audit_log_target_idx
  on public.admin_audit_log (target_type, target_id, created_at desc);

alter table public.admin_audit_log enable row level security;

create policy "admin_audit_log_select_admin"
on public.admin_audit_log for select
to authenticated
using (private.is_admin());

revoke all on public.admin_audit_log from anon, authenticated;
grant select on public.admin_audit_log to authenticated;

-- Moderation needs the reported message body. Keep the read scoped to admins;
-- ordinary participants still only see their own conversations.
create policy "messages_select_admin"
on public.messages for select
to authenticated
using (private.is_admin());

-- ---------------------------------------------------------------------------
-- Trigger: write an audit row from the moderation table transition itself
-- ---------------------------------------------------------------------------

create or replace function private.log_moderation_action()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_action text;
  v_target_type text;
  v_actor uuid;
  v_details jsonb;
begin
  if tg_table_name = 'verification_requests' then
    if old.status = 'pending' and new.status in ('approved', 'rejected') then
      v_action := case new.status
        when 'approved' then 'approve_verification'
        else 'reject_verification'
      end;
      v_target_type := 'verification_request';
      v_actor := new.reviewed_by;
      v_details := jsonb_build_object(
        'status', new.status,
        'profile_id', new.profile_id,
        'kind', new.kind,
        'notes', new.notes
      );
    end if;
  elsif tg_table_name = 'disputes' then
    if old.status = 'open' and new.status = 'resolved' then
      v_action := 'resolve_dispute';
      v_target_type := 'dispute';
      v_actor := new.resolved_by;
      v_details := jsonb_build_object(
        'status', new.status,
        'resolution', new.resolution,
        'agreement_id', new.agreement_id
      );
    end if;
  elsif tg_table_name = 'reports' then
    if old.status = 'open'
      and new.status in ('reviewed', 'dismissed', 'actioned') then
      v_action := 'resolve_report';
      v_target_type := 'report';
      v_actor := new.reviewed_by;
      v_details := jsonb_build_object(
        'status', new.status,
        'target_type', new.target_type,
        'target_id', new.target_id
      );
    end if;
  end if;

  if v_action is null then
    return new;
  end if;

  insert into public.admin_audit_log (
    actor_id, action, target_type, target_id, details
  )
  values (v_actor, v_action, v_target_type, new.id, v_details);

  return new;
end;
$$;

revoke all on function private.log_moderation_action() from public;

create trigger verification_requests_audit
after update of status on public.verification_requests
for each row execute function private.log_moderation_action();

create trigger disputes_audit
after update of status on public.disputes
for each row execute function private.log_moderation_action();

create trigger reports_audit
after update of status on public.reports
for each row execute function private.log_moderation_action();
