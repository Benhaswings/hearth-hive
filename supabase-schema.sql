-- Hearth & Hive Supabase Schema
-- Run this in your Supabase SQL Editor (Dashboard > SQL Editor > New Query)

-- 1. Program submissions (from "List Your Program" modal)
create table if not exists public.program_submissions (
  id text primary key,
  data jsonb not null,
  status text default 'pending' check (status in ('pending', 'published', 'rejected')),
  created_at timestamptz default now()
);

create index if not exists idx_program_submissions_status on public.program_submissions(status);
create index if not exists idx_program_submissions_created on public.program_submissions(created_at desc);

-- 2. Match requests (from specialist finder)
create table if not exists public.match_requests (
  id text primary key,
  data jsonb not null,
  status text default 'pending' check (status in ('pending', 'matched', 'contacted', 'closed')),
  created_at timestamptz default now()
);

create index if not exists idx_match_requests_status on public.match_requests(status);
create index if not exists idx_match_requests_created on public.match_requests(created_at desc);

-- 3. Reviews (parent reviews of programs/specialists)
create table if not exists public.reviews (
  id text primary key,
  program_id text,
  specialist_id text,
  data jsonb not null,
  created_at timestamptz default now(),
  check (
    (program_id is not null and specialist_id is null) or
    (program_id is null and specialist_id is not null)
  )
);

create index if not exists idx_reviews_program on public.reviews(program_id);
create index if not exists idx_reviews_specialist on public.reviews(specialist_id);

-- 4. Waitlist (for scarce specialist matches)
create table if not exists public.waitlist (
  id text primary key,
  data jsonb not null,
  created_at timestamptz default now()
);

create index if not exists idx_waitlist_city on public.waitlist((data->>'city'));
create index if not exists idx_waitlist_created on public.waitlist(created_at desc);

-- Row Level Security (public read for published programs, insert for all)
alter table public.program_submissions enable row level security;
alter table public.match_requests enable row level security;
alter table public.reviews enable row level security;
alter table public.waitlist enable row level security;

-- Allow anyone to insert (anonymous submissions)
create policy "allow_insert_submissions" on public.program_submissions
  for insert with check (true);

create policy "allow_insert_match_requests" on public.match_requests
  for insert with check (true);

create policy "allow_insert_reviews" on public.reviews
  for insert with check (true);

create policy "allow_insert_waitlist" on public.waitlist
  for insert with check (true);

-- Allow public read of published programs and all reviews
create policy "allow_read_published_programs" on public.program_submissions
  for select using (status = 'published');

create policy "allow_read_reviews" on public.reviews
  for select using (true);

-- Allow authenticated users (admins) to read all submissions
create policy "allow_admin_read_submissions" on public.program_submissions
  for select using (auth.role() = 'authenticated');

create policy "allow_admin_read_match_requests" on public.match_requests
  for select using (auth.role() = 'authenticated');

create policy "allow_admin_read_waitlist" on public.waitlist
  for select using (auth.role() = 'authenticated');

-- Allow authenticated users to update statuses
create policy "allow_admin_update_submissions" on public.program_submissions
  for update using (auth.role() = 'authenticated');

create policy "allow_admin_update_match_requests" on public.match_requests
  for update using (auth.role() = 'authenticated');

-- Helper view for admin dashboard
create or replace view public.admin_dashboard as
select
  'program_submission' as type,
  id,
  data->>'name' as title,
  data->>'city' as city,
  status,
  created_at
from public.program_submissions
union all
select
  'match_request' as type,
  id,
  data->>'parentName' as title,
  data->>'city' as city,
  status,
  created_at
from public.match_requests
union all
select
  'waitlist' as type,
  id,
  data->>'city' as title,
  data->>'city' as city,
  'waiting' as status,
  created_at
from public.waitlist
order by created_at desc;