-- The v3 project is created without automatic API grants for new tables.
-- Public reads and writes are granted explicitly in the init migration, but
-- server-side seed and test scripts use the service role. Grant it the same
-- table access Supabase normally provides by default.
--
-- RLS still applies to anon/authenticated. service_role bypasses RLS by
-- design and is never exposed to the browser.

grant usage on schema public to service_role;

grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

alter default privileges in schema public
  grant all privileges on tables to service_role;
alter default privileges in schema public
  grant all privileges on sequences to service_role;
alter default privileges in schema public
  grant execute on functions to service_role;
