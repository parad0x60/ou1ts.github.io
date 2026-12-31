-- oU1TS Supabase Security & Zero-Leak RLS Configuration
-- Run this in your Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)

-- 1. Profiles table (stores only minimal student fields; never store passwords here)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  student_name text,
  student_id text,
  batch text,
  section text,
  department text,
  discord text,
  instagram text,
  facebook text,
  telegram text,
  linkedin text,
  updated_at timestamptz not null default now()
);

-- 2. Enable strict Row Level Security (RLS) so nobody can read or modify another student's data
alter table public.profiles enable row level security;

-- Drop any overly permissive policies if they exist
drop policy if exists "Public profiles are viewable by everyone" on public.profiles;
drop policy if exists "Users can view own profile" on public.profiles;
drop policy if exists "Users can insert own profile" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;

-- 3. Strict owner-only access (prevents email/data leaks & unauthorized bypass)
create policy "Users can view own profile"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 4. Revoke anonymous access completely from profiles
revoke all on public.profiles from anon;
