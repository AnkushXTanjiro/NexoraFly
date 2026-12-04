-- NexoraFly Supabase Schema & Row Level Security (RLS)
-- Paste and run this in your Supabase Dashboard -> SQL Editor -> New Query

-- 1. Builds Catalog Table
create table if not exists public.builds (
  id text primary key,
  title text not null check (char_length(title) between 1 and 120),
  tagline text not null check (char_length(tagline) between 1 and 200),
  description text not null default '' check (char_length(description) <= 3000),
  category text not null check (category in ('website', 'web-app', 'mobile-app', 'tool')),
  live_url text not null default '' check (char_length(live_url) <= 500),
  repo_url text not null default '' check (char_length(repo_url) <= 500),
  cover_image text not null default '' check (char_length(cover_image) <= 350000),
  frame_style text not null default 'browser' check (frame_style in ('browser', 'mobile', 'editorial')),
  tech_stack text[] not null default '{}',
  highlights text[] not null default '{}',
  year text not null default '2026' check (year ~ '^[0-9]{4}$'),
  sort_order integer not null default 0 check (sort_order between 0 and 100000),
  featured boolean not null default false,
  pinned_hero boolean not null default false,
  published boolean not null default true,
  is_starter boolean not null default false,
  owner_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Site Profile Table (Singleton row id = 'profile')
create table if not exists public.site_profile (
  id text primary key check (id = 'profile'),
  brand_name text not null default 'NexoraFly' check (char_length(brand_name) between 1 and 60),
  hero_kicker text not null default '' check (char_length(hero_kicker) <= 80),
  hero_headline text not null default '' check (char_length(hero_headline) between 1 and 160),
  hero_subheadline text not null default '' check (char_length(hero_subheadline) <= 500),
  about_title text not null default '' check (char_length(about_title) <= 120),
  about_bio text not null default '' check (char_length(about_bio) <= 2000),
  location text not null default '' check (char_length(location) <= 80),
  contact_url text not null default '' check (char_length(contact_url) <= 300),
  github_url text not null default '' check (char_length(github_url) <= 300),
  x_url text not null default '' check (char_length(x_url) <= 300),
  linkedin_url text not null default '' check (char_length(linkedin_url) <= 300),
  owner_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Enable Row Level Security
alter table public.builds enable row level security;
alter table public.site_profile enable row level security;

-- Helper function checking verified owner email
create or replace function public.is_nexorafly_owner()
returns boolean
language sql
stable
as $$
  select coalesce((auth.jwt() ->> 'email') = 'gamersbroarmysmp@gmail.com', false);
$$;

-- 4. RLS Policies for builds
drop policy if exists "Public can read published builds" on public.builds;
create policy "Public can read published builds"
  on public.builds for select
  using (published = true or public.is_nexorafly_owner());

drop policy if exists "Owner can insert builds" on public.builds;
create policy "Owner can insert builds"
  on public.builds for insert
  with check (public.is_nexorafly_owner());

drop policy if exists "Owner can update builds" on public.builds;
create policy "Owner can update builds"
  on public.builds for update
  using (public.is_nexorafly_owner())
  with check (public.is_nexorafly_owner());

drop policy if exists "Owner can delete builds" on public.builds;
create policy "Owner can delete builds"
  on public.builds for delete
  using (public.is_nexorafly_owner());

-- 5. RLS Policies for site_profile
drop policy if exists "Public can read site profile" on public.site_profile;
create policy "Public can read site profile"
  on public.site_profile for select
  using (id = 'profile');

drop policy if exists "Owner can upsert site profile" on public.site_profile;
create policy "Owner can upsert site profile"
  on public.site_profile for insert
  with check (id = 'profile' and public.is_nexorafly_owner());

drop policy if exists "Owner can update site profile" on public.site_profile;
create policy "Owner can update site profile"
  on public.site_profile for update
  using (id = 'profile' and public.is_nexorafly_owner())
  with check (id = 'profile' and public.is_nexorafly_owner());
