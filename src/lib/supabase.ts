import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { BuildItem, SiteProfile } from '../types/build';

function normalizeSupabaseOrigin(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  try {
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    return new URL(withProtocol).origin;
  } catch {
    return trimmed.replace(/\/+$/, '');
  }
}

export const supabaseUrl = normalizeSupabaseOrigin(
  (import.meta.env.VITE_SUPABASE_URL as string | undefined) || ''
);
const supabaseAnonKey =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export interface SupabaseAuthSettingsCheck {
  ok: boolean;
  googleEnabled: boolean;
  errorMessage?: string;
}

export async function checkSupabaseGoogleOAuthStatus(): Promise<SupabaseAuthSettingsCheck> {
  if (!supabaseUrl || !supabaseAnonKey) {
    return {
      ok: false,
      googleEnabled: false,
      errorMessage: 'Supabase URL or Anon Key is missing in environment variables.',
    };
  }
  try {
    const res = await fetch(`${supabaseUrl}/auth/v1/settings`, {
      method: 'GET',
      headers: {
        apikey: supabaseAnonKey,
      },
    });
    if (!res.ok) {
      const bodyText = await res.text().catch(() => '');
      return {
        ok: false,
        googleEnabled: false,
        errorMessage:
          res.status === 401 || bodyText.toLowerCase().includes('api key')
            ? 'Your VITE_SUPABASE_ANON_KEY was rejected by Supabase. Double-check the anon/publishable key in your environment variables.'
            : `Supabase Auth returned status ${res.status}. Verify VITE_SUPABASE_URL is set to https://<project-ref>.supabase.co.`,
      };
    }
    const data = (await res.json()) as { external?: { google?: boolean } };
    return {
      ok: true,
      googleEnabled: Boolean(data?.external?.google),
    };
  } catch {
    // If CORS or network prevents pre-check, allow normal OAuth attempt
    return { ok: true, googleEnabled: true };
  }
}

export interface SupabaseBuildRow {
  id: string;
  title: string;
  tagline: string;
  description: string;
  category: BuildItem['category'];
  live_url: string;
  repo_url: string;
  cover_image: string;
  frame_style: BuildItem['frameStyle'];
  tech_stack: string[];
  highlights: string[];
  year: string;
  sort_order: number;
  featured: boolean;
  pinned_hero: boolean;
  published: boolean;
  is_starter: boolean;
  owner_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface SupabaseProfileRow {
  id: string;
  brand_name: string;
  hero_kicker: string;
  hero_headline: string;
  hero_subheadline: string;
  about_title: string;
  about_bio: string;
  location: string;
  contact_url: string;
  github_url: string;
  x_url: string;
  linkedin_url: string;
  owner_id: string | null;
  created_at: string;
  updated_at: string;
}

export function mapSupabaseRowToBuild(row: SupabaseBuildRow): BuildItem {
  return {
    id: row.id,
    title: row.title,
    tagline: row.tagline,
    description: row.description || '',
    category: row.category,
    liveUrl: row.live_url || '',
    repoUrl: row.repo_url || '',
    coverImage: row.cover_image || '',
    frameStyle: row.frame_style || 'browser',
    techStack: Array.isArray(row.tech_stack) ? row.tech_stack : [],
    highlights: Array.isArray(row.highlights) ? row.highlights : [],
    year: row.year || String(new Date().getFullYear()),
    order: typeof row.sort_order === 'number' ? row.sort_order : 0,
    featured: Boolean(row.featured),
    pinnedHero: Boolean(row.pinned_hero),
    published: Boolean(row.published),
    isStarter: Boolean(row.is_starter),
    ownerId: row.owner_id || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapBuildToSupabaseRow(
  build: Omit<BuildItem, 'createdAt' | 'updatedAt'>,
  ownerUuid: string | null
): Omit<SupabaseBuildRow, 'created_at' | 'updated_at'> {
  return {
    id: build.id,
    title: build.title,
    tagline: build.tagline,
    description: build.description,
    category: build.category,
    live_url: build.liveUrl,
    repo_url: build.repoUrl,
    cover_image: build.coverImage,
    frame_style: build.frameStyle,
    tech_stack: build.techStack,
    highlights: build.highlights,
    year: build.year,
    sort_order: build.order,
    featured: build.featured,
    pinned_hero: build.pinnedHero,
    published: build.published,
    is_starter: build.isStarter,
    owner_id: ownerUuid,
  };
}

export function mapSupabaseRowToProfile(row: SupabaseProfileRow): SiteProfile {
  return {
    brandName: row.brand_name || 'NexoraFly',
    heroKicker: row.hero_kicker || '',
    heroHeadline: row.hero_headline || '',
    heroSubheadline: row.hero_subheadline || '',
    aboutTitle: row.about_title || '',
    aboutBio: row.about_bio || '',
    location: row.location || '',
    contactUrl: row.contact_url || '',
    githubUrl: row.github_url || '',
    xUrl: row.x_url || '',
    linkedinUrl: row.linkedin_url || '',
    ownerId: row.owner_id || undefined,
  };
}

export function isMissingTableError(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  const code = (error.code || '').toUpperCase();
  const msg = (error.message || '').toLowerCase();
  return (
    code === 'PGRST205' ||
    code === '42P01' ||
    msg.includes('schema cache') ||
    msg.includes('could not find the table') ||
    msg.includes('does not exist')
  );
}

export const SUPABASE_SETUP_SQL = `-- NexoraFly Supabase Schema & Row Level Security (RLS)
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

alter table public.builds enable row level security;
alter table public.site_profile enable row level security;

create or replace function public.is_nexorafly_owner()
returns boolean language sql stable as $$
  select coalesce((auth.jwt() ->> 'email') = 'gamersbroarmysmp@gmail.com', false);
$$;

drop policy if exists "Public can read published builds" on public.builds;
create policy "Public can read published builds"
  on public.builds for select using (published = true or public.is_nexorafly_owner());

drop policy if exists "Owner can insert builds" on public.builds;
create policy "Owner can insert builds"
  on public.builds for insert with check (public.is_nexorafly_owner());

drop policy if exists "Owner can update builds" on public.builds;
create policy "Owner can update builds"
  on public.builds for update using (public.is_nexorafly_owner()) with check (public.is_nexorafly_owner());

drop policy if exists "Owner can delete builds" on public.builds;
create policy "Owner can delete builds"
  on public.builds for delete using (public.is_nexorafly_owner());

drop policy if exists "Public can read site profile" on public.site_profile;
create policy "Public can read site profile"
  on public.site_profile for select using (id = 'profile');

drop policy if exists "Owner can upsert site profile" on public.site_profile;
create policy "Owner can upsert site profile"
  on public.site_profile for insert with check (id = 'profile' and public.is_nexorafly_owner());

drop policy if exists "Owner can update site profile" on public.site_profile;
create policy "Owner can update site profile"
  on public.site_profile for update using (id = 'profile' and public.is_nexorafly_owner()) with check (id = 'profile' and public.is_nexorafly_owner());
`;
