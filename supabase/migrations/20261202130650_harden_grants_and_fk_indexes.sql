-- Harden function grants and cover foreign keys flagged by the advisors.

-- Supabase grants EXECUTE on new public functions to anon by default.
-- RPCs are for signed-in users only.
revoke all on function public.accept_application(uuid, text[], text, text)
  from anon;
revoke all on function public.withdraw_application(uuid) from anon;
revoke all on function public.cancel_job(uuid) from anon;
revoke all on function public.submit_work(uuid, text, text) from anon;
revoke all on function public.approve_work(uuid) from anon;
revoke all on function public.open_dispute(uuid, text, text) from anon;
revoke all on function public.resolve_dispute(uuid, text) from anon;
revoke all on function public.approve_verification(uuid) from anon;
revoke all on function public.reject_verification(uuid, text) from anon;
revoke all on function public.create_conversation(uuid, uuid) from anon;
revoke all on function public.mark_messages_read(uuid) from anon;
revoke all on function public.submit_review(uuid, integer, text) from anon;
revoke all on function public.resolve_report(uuid, text) from anon;

-- Private helpers are not public API. Only authenticated policy checks and
-- trigger paths need them.
revoke all on function private.is_admin() from anon;
revoke all on function private.is_conversation_participant(uuid) from anon;
revoke all on function private.set_updated_at() from anon;
revoke all on function private.jobs_search_vector() from anon;
revoke all on function private.sync_applicant_count() from anon;
revoke all on function private.touch_conversation() from anon;
revoke all on function private.recalculate_rating() from anon;
revoke all on function private.handle_new_user() from anon, authenticated;

grant execute on function private.handle_new_user() to supabase_auth_admin;

-- Cover foreign keys reported by the performance advisor.
create index if not exists conversations_job_idx
  on public.conversations (job_id);
create index if not exists disputes_agreement_idx
  on public.disputes (agreement_id);
create index if not exists disputes_opened_by_idx
  on public.disputes (opened_by);
create index if not exists disputes_resolved_by_idx
  on public.disputes (resolved_by);
create index if not exists reports_reporter_idx
  on public.reports (reporter_id);
create index if not exists reports_reviewed_by_idx
  on public.reports (reviewed_by);
create index if not exists reviews_reviewer_idx
  on public.reviews (reviewer_id);
create index if not exists saved_jobs_job_idx
  on public.saved_jobs (job_id);
create index if not exists verification_requests_profile_idx
  on public.verification_requests (profile_id);
create index if not exists verification_requests_reviewed_by_idx
  on public.verification_requests (reviewed_by);
