-- FieldVoice reports table (run once in Supabase SQL Editor).
-- Synthetic text only — never store raw audio or real patient PII.

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  household_ref text not null default '',
  visit_date text not null default '',
  household_members_count int4,
  children_count int4,
  water_sanitation_notes text not null default '',
  additional_observations text not null default '',
  raw_transcript text not null default '',
  edited_transcript text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists reports_created_at_idx
  on public.reports (created_at desc);

alter table public.reports enable row level security;

-- Backend uses the secret key (bypasses RLS). Publishable key needs these
-- policies for optional direct PostgREST / frontend smoke checks.
drop policy if exists reports_select_anon on public.reports;
drop policy if exists reports_insert_anon on public.reports;
create policy reports_select_anon on public.reports
  for select to anon, authenticated using (true);
create policy reports_insert_anon on public.reports
  for insert to anon, authenticated with check (true);

grant usage on schema public to anon, authenticated, service_role;
grant select, insert on public.reports to anon, authenticated, service_role;
