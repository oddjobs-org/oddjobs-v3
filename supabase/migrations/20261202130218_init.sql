-- OddJobs v3 initial schema
-- Greenfield: profiles, jobs, applications, agreements, messaging, reviews,
-- verification, disputes, reports, RLS, RPCs, and storage policies.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;
grant usage on schema private to supabase_auth_admin;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  handle text not null unique
    check (handle ~ '^[a-z0-9][a-z0-9-]{1,29}$'),
  display_name text not null
    check (char_length(display_name) between 1 and 80),
  role text not null default 'student'
    check (role in ('student', 'job_seeker', 'freelancer', 'business', 'household')),
  avatar_url text,
  bio text check (bio is null or char_length(bio) <= 500),
  university text,
  course text,
  year_level text,
  barangay text not null default 'Tibanga'
    check (char_length(barangay) between 1 and 60),
  city text not null default 'Iligan City',
  skills text[] not null default '{}',
  is_admin boolean not null default false,
  verification_status text not null default 'unverified'
    check (verification_status in ('unverified', 'pending', 'verified', 'rejected')),
  verification_kind text not null default 'none'
    check (verification_kind in ('none', 'student_id', 'business_permit')),
  rating_avg numeric(3, 2) not null default 0
    check (rating_avg >= 0 and rating_avg <= 5),
  rating_count integer not null default 0 check (rating_count >= 0),
  completed_jobs integer not null default 0 check (completed_jobs >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 4 and 120),
  description text not null
    check (char_length(description) between 20 and 5000),
  category text not null
    check (category in (
      'tutoring', 'home_help', 'cleaning', 'tech_support', 'errands',
      'events', 'creative', 'web_software', 'repairs', 'other'
    )),
  job_type text not null default 'gig'
    check (job_type in ('gig', 'part_time', 'recurring')),
  budget numeric(10, 2) not null check (budget >= 0),
  budget_unit text not null default 'job'
    check (budget_unit in ('job', 'day', 'hour', 'session')),
  barangay text not null check (char_length(barangay) between 1 and 60),
  location_text text,
  is_remote boolean not null default false,
  schedule text,
  deadline date,
  skills text[] not null default '{}',
  image_url text,
  status text not null default 'open'
    check (status in ('open', 'in_progress', 'completed', 'cancelled')),
  applicant_count integer not null default 0 check (applicant_count >= 0),
  search_vector tsvector,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs (id) on delete cascade,
  applicant_id uuid not null references public.profiles (id) on delete cascade,
  proposal text not null check (char_length(proposal) between 10 and 2000),
  proposed_price numeric(10, 2) not null check (proposed_price >= 0),
  estimated_time text,
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'rejected', 'withdrawn')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (job_id, applicant_id)
);

create table public.agreements (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null unique references public.jobs (id) on delete cascade,
  requester_id uuid not null references public.profiles (id) on delete cascade,
  worker_id uuid not null references public.profiles (id) on delete cascade,
  agreed_price numeric(10, 2) not null check (agreed_price >= 0),
  currency text not null default 'PHP',
  deadline date,
  deliverables text[] not null default '{}',
  revision_terms text not null default
    'Up to 2 minor revisions within 3 days after submission.',
  payment_method text not null default 'simulated'
    check (payment_method in ('gcash', 'cash', 'bank_transfer', 'simulated')),
  payment_status text not null default 'pending'
    check (payment_status in (
      'pending', 'funded_simulated', 'released_simulated',
      'refunded_simulated', 'disputed'
    )),
  status text not null default 'active'
    check (status in (
      'draft', 'active', 'submitted', 'completed', 'disputed', 'cancelled'
    )),
  submission_url text,
  submission_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (requester_id <> worker_id)
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  job_id uuid references public.jobs (id) on delete set null,
  created_at timestamptz not null default now(),
  last_message_at timestamptz not null default now()
);

create table public.conversation_participants (
  conversation_id uuid not null
    references public.conversations (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (conversation_id, profile_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null
    references public.conversations (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  agreement_id uuid not null
    references public.agreements (id) on delete cascade,
  reviewer_id uuid not null references public.profiles (id) on delete cascade,
  reviewee_id uuid not null references public.profiles (id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text check (comment is null or char_length(comment) <= 1000),
  created_at timestamptz not null default now(),
  unique (agreement_id, reviewer_id),
  check (reviewer_id <> reviewee_id)
);

create table public.saved_jobs (
  profile_id uuid not null references public.profiles (id) on delete cascade,
  job_id uuid not null references public.jobs (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (profile_id, job_id)
);

create table public.verification_requests (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('student_id', 'business_permit')),
  id_number text,
  document_url text,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  notes text,
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.disputes (
  id uuid primary key default gen_random_uuid(),
  agreement_id uuid not null
    references public.agreements (id) on delete cascade,
  opened_by uuid not null references public.profiles (id) on delete cascade,
  reason text not null check (char_length(reason) between 10 and 1000),
  evidence text,
  status text not null default 'open'
    check (status in ('open', 'resolved')),
  resolution text check (resolution in (
    'release_worker', 'refund_requester', 'split'
  )),
  resolved_by uuid references public.profiles (id) on delete set null,
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  target_type text not null
    check (target_type in ('job', 'profile', 'message')),
  target_id uuid not null,
  reason text not null check (char_length(reason) between 10 and 1000),
  status text not null default 'open'
    check (status in ('open', 'reviewed', 'dismissed', 'actioned')),
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------

create index jobs_status_created_idx on public.jobs (status, created_at desc);
create index jobs_category_idx on public.jobs (category);
create index jobs_barangay_idx on public.jobs (barangay);
create index jobs_requester_idx on public.jobs (requester_id);
create index jobs_search_idx on public.jobs using gin (search_vector);
create index jobs_skills_idx on public.jobs using gin (skills);
create index applications_job_idx on public.applications (job_id);
create index applications_applicant_idx on public.applications (applicant_id);
create index agreements_requester_idx on public.agreements (requester_id);
create index agreements_worker_idx on public.agreements (worker_id);
create index messages_conversation_created_idx
  on public.messages (conversation_id, created_at);
create index messages_sender_idx on public.messages (sender_id);
create index conversation_participants_profile_idx
  on public.conversation_participants (profile_id);
create index reviews_reviewee_idx on public.reviews (reviewee_id);
create index saved_jobs_profile_idx on public.saved_jobs (profile_id);
create index verification_requests_status_idx
  on public.verification_requests (status, created_at);
create index disputes_status_idx on public.disputes (status, created_at);
create index reports_status_idx on public.reports (status, created_at);

-- ---------------------------------------------------------------------------
-- Helper functions and triggers
-- ---------------------------------------------------------------------------

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
before update on public.profiles
for each row execute function private.set_updated_at();

create trigger jobs_updated_at
before update on public.jobs
for each row execute function private.set_updated_at();

create trigger applications_updated_at
before update on public.applications
for each row execute function private.set_updated_at();

create trigger agreements_updated_at
before update on public.agreements
for each row execute function private.set_updated_at();

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_display_name text;
  v_role text;
  v_handle text;
begin
  v_display_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
    split_part(new.email, '@', 1)
  );

  v_role := coalesce(new.raw_user_meta_data ->> 'role', 'student');
  if v_role not in (
    'student', 'job_seeker', 'freelancer', 'business', 'household'
  ) then
    v_role := 'student';
  end if;

  v_handle := lower(regexp_replace(v_display_name, '[^a-zA-Z0-9]+', '-', 'g'));
  v_handle := trim(both '-' from v_handle);
  if v_handle = '' then
    v_handle := 'member';
  end if;
  v_handle := left(v_handle, 20) || '-'
    || substr(replace(new.id::text, '-', ''), 1, 8);

  insert into public.profiles (id, handle, display_name, role)
  values (new.id, v_handle, v_display_name, v_role)
  on conflict (id) do nothing;

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function private.handle_new_user();

create or replace function private.jobs_search_vector()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.search_vector := to_tsvector(
    'english',
    coalesce(new.title, '') || ' '
      || coalesce(new.description, '') || ' '
      || coalesce(array_to_string(new.skills, ' '), '')
  );
  return new;
end;
$$;

create trigger jobs_search_vector
before insert or update of title, description, skills on public.jobs
for each row execute function private.jobs_search_vector();

create or replace function private.sync_applicant_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    update public.jobs
    set applicant_count = applicant_count + 1
    where id = new.job_id;
    return new;
  end if;

  if tg_op = 'DELETE' then
    update public.jobs
    set applicant_count = greatest(applicant_count - 1, 0)
    where id = old.job_id;
    return old;
  end if;

  return null;
end;
$$;

create trigger applications_count
after insert or delete on public.applications
for each row execute function private.sync_applicant_count();

create or replace function private.touch_conversation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.conversations
  set last_message_at = new.created_at
  where id = new.conversation_id;
  return new;
end;
$$;

create trigger messages_touch_conversation
after insert on public.messages
for each row execute function private.touch_conversation();

create or replace function private.recalculate_rating()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles p
  set rating_avg = coalesce(
        (select round(avg(r.rating)::numeric, 2)
         from public.reviews r
         where r.reviewee_id = p.id),
        0
      ),
      rating_count = (
        select count(*) from public.reviews r where r.reviewee_id = p.id
      )
  where p.id = new.reviewee_id;

  return new;
end;
$$;

create trigger reviews_recalculate_rating
after insert on public.reviews
for each row execute function private.recalculate_rating();

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid()) and is_admin = true
  );
$$;

create or replace function private.is_conversation_participant(
  p_conversation_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.conversation_participants
    where conversation_id = p_conversation_id
      and profile_id = (select auth.uid())
  );
$$;

revoke all on function private.is_admin() from public;
revoke all on function private.is_conversation_participant(uuid) from public;
grant execute on function private.is_admin() to authenticated;
grant execute on function private.is_conversation_participant(uuid) to authenticated;

grant execute on function private.set_updated_at() to authenticated;
grant execute on function private.jobs_search_vector() to authenticated;
grant execute on function private.sync_applicant_count() to authenticated;
grant execute on function private.touch_conversation() to authenticated;
grant execute on function private.recalculate_rating() to authenticated;
grant execute on function private.handle_new_user() to supabase_auth_admin;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.jobs enable row level security;
alter table public.applications enable row level security;
alter table public.agreements enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_participants enable row level security;
alter table public.messages enable row level security;
alter table public.reviews enable row level security;
alter table public.saved_jobs enable row level security;
alter table public.verification_requests enable row level security;
alter table public.disputes enable row level security;
alter table public.reports enable row level security;

-- Profiles: public read, owner update through safe columns only.
create policy "profiles_select_all"
on public.profiles for select
to anon, authenticated
using (true);

create policy "profiles_update_own"
on public.profiles for update
to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

-- Jobs: public read, requester owns writes.
create policy "jobs_select_all"
on public.jobs for select
to anon, authenticated
using (true);

create policy "jobs_insert_own"
on public.jobs for insert
to authenticated
with check (requester_id = (select auth.uid()));

create policy "jobs_update_own"
on public.jobs for update
to authenticated
using (requester_id = (select auth.uid()))
with check (requester_id = (select auth.uid()));

-- Applications: applicant, job requester, or admin.
create policy "applications_select_related"
on public.applications for select
to authenticated
using (
  applicant_id = (select auth.uid())
  or exists (
    select 1 from public.jobs j
    where j.id = applications.job_id
      and j.requester_id = (select auth.uid())
  )
  or private.is_admin()
);

create policy "applications_insert_own"
on public.applications for insert
to authenticated
with check (
  applicant_id = (select auth.uid())
  and exists (
    select 1 from public.jobs j
    where j.id = applications.job_id
      and j.status = 'open'
      and j.requester_id <> (select auth.uid())
  )
);

-- Agreements: participants or admin.
create policy "agreements_select_participants"
on public.agreements for select
to authenticated
using (
  requester_id = (select auth.uid())
  or worker_id = (select auth.uid())
  or private.is_admin()
);

-- Conversations: participants only.
create policy "conversations_select_participants"
on public.conversations for select
to authenticated
using (private.is_conversation_participant(id));

create policy "conversation_participants_select_participants"
on public.conversation_participants for select
to authenticated
using (private.is_conversation_participant(conversation_id));

-- Messages: participants read; participants send as themselves; read_at update.
create policy "messages_select_participants"
on public.messages for select
to authenticated
using (private.is_conversation_participant(conversation_id));

create policy "messages_insert_participants"
on public.messages for insert
to authenticated
with check (
  sender_id = (select auth.uid())
  and private.is_conversation_participant(conversation_id)
);

create policy "messages_update_read"
on public.messages for update
to authenticated
using (private.is_conversation_participant(conversation_id))
with check (private.is_conversation_participant(conversation_id));

-- Reviews: public read; writes only through submit_review.
create policy "reviews_select_all"
on public.reviews for select
to anon, authenticated
using (true);

-- Saved jobs: own rows.
create policy "saved_jobs_select_own"
on public.saved_jobs for select
to authenticated
using (profile_id = (select auth.uid()));

create policy "saved_jobs_insert_own"
on public.saved_jobs for insert
to authenticated
with check (profile_id = (select auth.uid()));

create policy "saved_jobs_delete_own"
on public.saved_jobs for delete
to authenticated
using (profile_id = (select auth.uid()));

-- Verification requests: owner or admin.
create policy "verification_requests_select_own_or_admin"
on public.verification_requests for select
to authenticated
using (profile_id = (select auth.uid()) or private.is_admin());

create policy "verification_requests_insert_own"
on public.verification_requests for insert
to authenticated
with check (profile_id = (select auth.uid()));

-- Disputes: agreement participants or admin.
create policy "disputes_select_participants"
on public.disputes for select
to authenticated
using (
  private.is_admin()
  or exists (
    select 1 from public.agreements a
    where a.id = disputes.agreement_id
      and (a.requester_id = (select auth.uid())
        or a.worker_id = (select auth.uid()))
  )
);

-- Reports: admin read; authenticated users create their own.
create policy "reports_select_admin"
on public.reports for select
to authenticated
using (private.is_admin());

create policy "reports_insert_own"
on public.reports for insert
to authenticated
with check (reporter_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Column-level grants
-- ---------------------------------------------------------------------------

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant update (
  display_name, handle, avatar_url, bio, university, course, year_level,
  barangay, city, skills
) on public.profiles to authenticated;

revoke all on public.jobs from anon, authenticated;
grant select on public.jobs to anon, authenticated;
grant insert (
  requester_id, title, description, category, job_type, budget, budget_unit,
  barangay, location_text, is_remote, schedule, deadline, skills, image_url
) on public.jobs to authenticated;
grant update (
  title, description, category, job_type, budget, budget_unit, barangay,
  location_text, is_remote, schedule, deadline, skills, image_url
) on public.jobs to authenticated;

revoke all on public.applications from anon, authenticated;
grant select on public.applications to authenticated;
grant insert (
  job_id, applicant_id, proposal, proposed_price, estimated_time
) on public.applications to authenticated;

revoke all on public.agreements from anon, authenticated;
grant select on public.agreements to authenticated;

revoke all on public.conversations from anon, authenticated;
grant select on public.conversations to authenticated;

revoke all on public.conversation_participants from anon, authenticated;
grant select on public.conversation_participants to authenticated;

revoke all on public.messages from anon, authenticated;
grant select on public.messages to authenticated;
grant insert (conversation_id, sender_id, body) on public.messages to authenticated;
grant update (read_at) on public.messages to authenticated;

revoke all on public.reviews from anon, authenticated;
grant select on public.reviews to anon, authenticated;

revoke all on public.saved_jobs from anon, authenticated;
grant select, insert, delete on public.saved_jobs to authenticated;

revoke all on public.verification_requests from anon, authenticated;
grant select on public.verification_requests to authenticated;
grant insert (profile_id, kind, id_number, document_url)
  on public.verification_requests to authenticated;

revoke all on public.disputes from anon, authenticated;
grant select on public.disputes to authenticated;

revoke all on public.reports from anon, authenticated;
grant select on public.reports to authenticated;
grant insert (reporter_id, target_type, target_id, reason)
  on public.reports to authenticated;

-- ---------------------------------------------------------------------------
-- RPCs
-- ---------------------------------------------------------------------------

create or replace function public.accept_application(
  p_application_id uuid,
  p_deliverables text[] default '{}',
  p_revision_terms text default
    'Up to 2 minor revisions within 3 days after submission.',
  p_payment_method text default 'simulated'
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_app public.applications%rowtype;
  v_job public.jobs%rowtype;
  v_agreement_id uuid;
  v_conversation_id uuid;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  if p_payment_method not in ('gcash', 'cash', 'bank_transfer', 'simulated') then
    raise exception 'invalid payment method';
  end if;

  select * into v_app
  from public.applications
  where id = p_application_id
  for update;

  if not found then
    raise exception 'application not found';
  end if;

  select * into v_job
  from public.jobs
  where id = v_app.job_id
  for update;

  if not found then
    raise exception 'job not found';
  end if;

  if v_job.requester_id <> auth.uid() then
    raise exception 'not the job requester';
  end if;

  if v_job.status <> 'open' then
    raise exception 'job is not open';
  end if;

  if v_app.status <> 'pending' then
    raise exception 'application is not pending';
  end if;

  update public.applications
  set status = 'accepted'
  where id = p_application_id;

  update public.applications
  set status = 'rejected'
  where job_id = v_job.id
    and id <> p_application_id
    and status = 'pending';

  update public.jobs
  set status = 'in_progress'
  where id = v_job.id;

  insert into public.agreements (
    job_id, requester_id, worker_id, agreed_price, deadline, deliverables,
    revision_terms, payment_method, payment_status, status
  )
  values (
    v_job.id, v_job.requester_id, v_app.applicant_id, v_app.proposed_price,
    coalesce(v_job.deadline, current_date + 7),
    coalesce(p_deliverables, array[]::text[]),
    coalesce(
      p_revision_terms,
      'Up to 2 minor revisions within 3 days after submission.'
    ),
    p_payment_method, 'pending', 'active'
  )
  returning id into v_agreement_id;

  select c.id into v_conversation_id
  from public.conversations c
  join public.conversation_participants p1
    on p1.conversation_id = c.id and p1.profile_id = v_job.requester_id
  join public.conversation_participants p2
    on p2.conversation_id = c.id and p2.profile_id = v_app.applicant_id
  where c.job_id = v_job.id
  limit 1;

  if v_conversation_id is null then
    insert into public.conversations (job_id)
    values (v_job.id)
    returning id into v_conversation_id;

    insert into public.conversation_participants (conversation_id, profile_id)
    values
      (v_conversation_id, v_job.requester_id),
      (v_conversation_id, v_app.applicant_id);
  end if;

  return v_agreement_id;
end;
$$;

create or replace function public.withdraw_application(p_application_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_app public.applications%rowtype;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  select * into v_app
  from public.applications
  where id = p_application_id
  for update;

  if not found then
    raise exception 'application not found';
  end if;

  if v_app.applicant_id <> auth.uid() then
    raise exception 'not the applicant';
  end if;

  if v_app.status <> 'pending' then
    raise exception 'application is not pending';
  end if;

  update public.applications
  set status = 'withdrawn'
  where id = p_application_id;
end;
$$;

create or replace function public.cancel_job(p_job_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_job public.jobs%rowtype;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  select * into v_job
  from public.jobs
  where id = p_job_id
  for update;

  if not found then
    raise exception 'job not found';
  end if;

  if v_job.requester_id <> auth.uid() then
    raise exception 'not the job requester';
  end if;

  if v_job.status <> 'open' then
    raise exception 'only open jobs can be cancelled';
  end if;

  update public.jobs
  set status = 'cancelled'
  where id = p_job_id;
end;
$$;

create or replace function public.submit_work(
  p_agreement_id uuid,
  p_url text,
  p_notes text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_agreement public.agreements%rowtype;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  select * into v_agreement
  from public.agreements
  where id = p_agreement_id
  for update;

  if not found then
    raise exception 'agreement not found';
  end if;

  if v_agreement.worker_id <> auth.uid() then
    raise exception 'not the worker';
  end if;

  if v_agreement.status <> 'active' then
    raise exception 'agreement is not active';
  end if;

  update public.agreements
  set status = 'submitted',
      submission_url = p_url,
      submission_notes = p_notes
  where id = p_agreement_id;
end;
$$;

create or replace function public.approve_work(p_agreement_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_agreement public.agreements%rowtype;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  select * into v_agreement
  from public.agreements
  where id = p_agreement_id
  for update;

  if not found then
    raise exception 'agreement not found';
  end if;

  if v_agreement.requester_id <> auth.uid() then
    raise exception 'not the requester';
  end if;

  if v_agreement.status <> 'submitted' then
    raise exception 'agreement is not submitted';
  end if;

  update public.agreements
  set status = 'completed',
      payment_status = 'released_simulated'
  where id = p_agreement_id;

  update public.jobs
  set status = 'completed'
  where id = v_agreement.job_id;

  update public.profiles
  set completed_jobs = completed_jobs + 1
  where id = v_agreement.worker_id;
end;
$$;

create or replace function public.open_dispute(
  p_agreement_id uuid,
  p_reason text,
  p_evidence text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_agreement public.agreements%rowtype;
  v_dispute_id uuid;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  select * into v_agreement
  from public.agreements
  where id = p_agreement_id
  for update;

  if not found then
    raise exception 'agreement not found';
  end if;

  if v_agreement.requester_id <> auth.uid()
    and v_agreement.worker_id <> auth.uid() then
    raise exception 'not an agreement participant';
  end if;

  if v_agreement.status not in ('active', 'submitted', 'completed') then
    raise exception 'agreement cannot be disputed in its current state';
  end if;

  update public.agreements
  set status = 'disputed',
      payment_status = 'disputed'
  where id = p_agreement_id;

  insert into public.disputes (agreement_id, opened_by, reason, evidence)
  values (p_agreement_id, auth.uid(), p_reason, p_evidence)
  returning id into v_dispute_id;

  return v_dispute_id;
end;
$$;

create or replace function public.resolve_dispute(
  p_dispute_id uuid,
  p_resolution text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_dispute public.disputes%rowtype;
  v_agreement public.agreements%rowtype;
begin
  if not private.is_admin() then
    raise exception 'admin only';
  end if;

  if p_resolution not in ('release_worker', 'refund_requester', 'split') then
    raise exception 'invalid resolution';
  end if;

  select * into v_dispute
  from public.disputes
  where id = p_dispute_id
  for update;

  if not found then
    raise exception 'dispute not found';
  end if;

  if v_dispute.status <> 'open' then
    raise exception 'dispute is not open';
  end if;

  select * into v_agreement
  from public.agreements
  where id = v_dispute.agreement_id
  for update;

  if not found then
    raise exception 'agreement not found';
  end if;

  update public.disputes
  set status = 'resolved',
      resolution = p_resolution,
      resolved_by = auth.uid(),
      resolved_at = now()
  where id = p_dispute_id;

  update public.agreements
  set status = case
        when p_resolution = 'refund_requester' then 'cancelled'
        else 'completed'
      end,
      payment_status = case
        when p_resolution = 'refund_requester' then 'refunded_simulated'
        else 'released_simulated'
      end
  where id = v_dispute.agreement_id;
end;
$$;

create or replace function public.approve_verification(p_request_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_request public.verification_requests%rowtype;
begin
  if not private.is_admin() then
    raise exception 'admin only';
  end if;

  select * into v_request
  from public.verification_requests
  where id = p_request_id
  for update;

  if not found then
    raise exception 'verification request not found';
  end if;

  if v_request.status <> 'pending' then
    raise exception 'verification request is not pending';
  end if;

  update public.verification_requests
  set status = 'approved',
      reviewed_by = auth.uid(),
      reviewed_at = now()
  where id = p_request_id;

  update public.profiles
  set verification_status = 'verified',
      verification_kind = v_request.kind
  where id = v_request.profile_id;
end;
$$;

create or replace function public.reject_verification(
  p_request_id uuid,
  p_notes text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_request public.verification_requests%rowtype;
begin
  if not private.is_admin() then
    raise exception 'admin only';
  end if;

  select * into v_request
  from public.verification_requests
  where id = p_request_id
  for update;

  if not found then
    raise exception 'verification request not found';
  end if;

  if v_request.status <> 'pending' then
    raise exception 'verification request is not pending';
  end if;

  update public.verification_requests
  set status = 'rejected',
      notes = p_notes,
      reviewed_by = auth.uid(),
      reviewed_at = now()
  where id = p_request_id;

  update public.profiles
  set verification_status = 'rejected'
  where id = v_request.profile_id;
end;
$$;

create or replace function public.create_conversation(
  p_job_id uuid,
  p_other_profile_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_conversation_id uuid;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  if p_other_profile_id = auth.uid() then
    raise exception 'cannot message yourself';
  end if;

  if not exists (
    select 1 from public.profiles where id = p_other_profile_id
  ) then
    raise exception 'profile not found';
  end if;

  if p_job_id is not null and not exists (
    select 1 from public.jobs where id = p_job_id
  ) then
    raise exception 'job not found';
  end if;

  select c.id into v_conversation_id
  from public.conversations c
  join public.conversation_participants p1
    on p1.conversation_id = c.id and p1.profile_id = auth.uid()
  join public.conversation_participants p2
    on p2.conversation_id = c.id and p2.profile_id = p_other_profile_id
  where c.job_id is not distinct from p_job_id
  limit 1;

  if v_conversation_id is not null then
    return v_conversation_id;
  end if;

  insert into public.conversations (job_id)
  values (p_job_id)
  returning id into v_conversation_id;

  insert into public.conversation_participants (conversation_id, profile_id)
  values
    (v_conversation_id, auth.uid()),
    (v_conversation_id, p_other_profile_id);

  return v_conversation_id;
end;
$$;

create or replace function public.mark_messages_read(p_conversation_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  if not private.is_conversation_participant(p_conversation_id) then
    raise exception 'not a conversation participant';
  end if;

  update public.messages
  set read_at = now()
  where conversation_id = p_conversation_id
    and sender_id <> auth.uid()
    and read_at is null;
end;
$$;

create or replace function public.submit_review(
  p_agreement_id uuid,
  p_rating integer,
  p_comment text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_agreement public.agreements%rowtype;
  v_reviewee_id uuid;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  if p_rating < 1 or p_rating > 5 then
    raise exception 'rating must be between 1 and 5';
  end if;

  select * into v_agreement
  from public.agreements
  where id = p_agreement_id
  for update;

  if not found then
    raise exception 'agreement not found';
  end if;

  if v_agreement.status <> 'completed' then
    raise exception 'agreement is not completed';
  end if;

  if v_agreement.requester_id = auth.uid() then
    v_reviewee_id := v_agreement.worker_id;
  elsif v_agreement.worker_id = auth.uid() then
    v_reviewee_id := v_agreement.requester_id;
  else
    raise exception 'not an agreement participant';
  end if;

  insert into public.reviews (
    agreement_id, reviewer_id, reviewee_id, rating, comment
  )
  values (p_agreement_id, auth.uid(), v_reviewee_id, p_rating, p_comment);
exception
  when unique_violation then
    raise exception 'review already submitted';
end;
$$;

create or replace function public.resolve_report(
  p_report_id uuid,
  p_status text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_admin() then
    raise exception 'admin only';
  end if;

  if p_status not in ('reviewed', 'dismissed', 'actioned') then
    raise exception 'invalid report status';
  end if;

  update public.reports
  set status = p_status,
      reviewed_by = auth.uid(),
      reviewed_at = now()
  where id = p_report_id;
end;
$$;

revoke all on function public.accept_application(uuid, text[], text, text)
  from public;
revoke all on function public.withdraw_application(uuid) from public;
revoke all on function public.cancel_job(uuid) from public;
revoke all on function public.submit_work(uuid, text, text) from public;
revoke all on function public.approve_work(uuid) from public;
revoke all on function public.open_dispute(uuid, text, text) from public;
revoke all on function public.resolve_dispute(uuid, text) from public;
revoke all on function public.approve_verification(uuid) from public;
revoke all on function public.reject_verification(uuid, text) from public;
revoke all on function public.create_conversation(uuid, uuid) from public;
revoke all on function public.mark_messages_read(uuid) from public;
revoke all on function public.submit_review(uuid, integer, text) from public;
revoke all on function public.resolve_report(uuid, text) from public;

grant execute on function public.accept_application(uuid, text[], text, text)
  to authenticated;
grant execute on function public.withdraw_application(uuid) to authenticated;
grant execute on function public.cancel_job(uuid) to authenticated;
grant execute on function public.submit_work(uuid, text, text) to authenticated;
grant execute on function public.approve_work(uuid) to authenticated;
grant execute on function public.open_dispute(uuid, text, text) to authenticated;
grant execute on function public.resolve_dispute(uuid, text) to authenticated;
grant execute on function public.approve_verification(uuid) to authenticated;
grant execute on function public.reject_verification(uuid, text) to authenticated;
grant execute on function public.create_conversation(uuid, uuid) to authenticated;
grant execute on function public.mark_messages_read(uuid) to authenticated;
grant execute on function public.submit_review(uuid, integer, text)
  to authenticated;
grant execute on function public.resolve_report(uuid, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Storage
-- ---------------------------------------------------------------------------

insert into storage.buckets (
  id, name, public, file_size_limit, allowed_mime_types
)
values
  (
    'avatars', 'avatars', true, 5242880,
    array['image/png', 'image/jpeg', 'image/webp']
  ),
  (
    'job-images', 'job-images', true, 5242880,
    array['image/png', 'image/jpeg', 'image/webp']
  ),
  (
    'verification-docs', 'verification-docs', false, 10485760,
    array['image/png', 'image/jpeg', 'image/webp', 'application/pdf']
  )
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "avatars_public_read" on storage.objects;
create policy "avatars_public_read"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'avatars');

drop policy if exists "avatars_owner_insert" on storage.objects;
create policy "avatars_owner_insert"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "avatars_owner_update" on storage.objects;
create policy "avatars_owner_update"
on storage.objects for update
to authenticated
using (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "avatars_owner_delete" on storage.objects;
create policy "avatars_owner_delete"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "job_images_public_read" on storage.objects;
create policy "job_images_public_read"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'job-images');

drop policy if exists "job_images_owner_insert" on storage.objects;
create policy "job_images_owner_insert"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'job-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "job_images_owner_update" on storage.objects;
create policy "job_images_owner_update"
on storage.objects for update
to authenticated
using (
  bucket_id = 'job-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'job-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "job_images_owner_delete" on storage.objects;
create policy "job_images_owner_delete"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'job-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "verification_docs_owner_read" on storage.objects;
create policy "verification_docs_owner_read"
on storage.objects for select
to authenticated
using (
  bucket_id = 'verification-docs'
  and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or private.is_admin()
  )
);

drop policy if exists "verification_docs_owner_insert" on storage.objects;
create policy "verification_docs_owner_insert"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'verification-docs'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "verification_docs_owner_delete" on storage.objects;
create policy "verification_docs_owner_delete"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'verification-docs'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
