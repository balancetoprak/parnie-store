-- ParnieStore foundation schema
-- Apply in Supabase SQL Editor after creating a Supabase project.
-- Admin authorization is based on the trusted JWT app_metadata.role claim.

create extension if not exists pgcrypto;

create or replace function public.is_store_admin()
returns boolean
language sql
stable
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin';
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (char_length(username) between 3 and 24),
  role text not null default 'customer' check (role in ('customer', 'admin')),
  approval_status text not null default 'pending' check (approval_status in ('pending', 'approved', 'rejected', 'suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  image_url text,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games(id) on delete cascade,
  name text not null,
  slug text not null,
  short_description text not null default '',
  description text not null default '',
  image_url text,
  price_cents integer not null default 0 check (price_cents >= 0),
  currency text not null default 'EUR',
  is_published boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'active', 'paused', 'unavailable')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (game_id, slug)
);

create table if not exists public.pages (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  content jsonb not null default '{}'::jsonb,
  seo_title text,
  seo_description text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  username_snapshot text not null,
  rating integer not null check (rating between 1 and 5),
  title text not null default '',
  body text not null,
  moderation_status text not null default 'pending' check (moderation_status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.activity_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  session_key_hash text not null unique,
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.site_status (
  id uuid primary key default gen_random_uuid(),
  component text not null unique,
  state text not null default 'operational' check (state in ('operational', 'degraded', 'maintenance', 'outage')),
  message text not null default '',
  updated_at timestamptz not null default now()
);

-- Create a pending customer profile automatically after signup.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username, approval_status)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'username', 'user_' || substr(new.id::text, 1, 8)),
    'pending'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.games enable row level security;
alter table public.products enable row level security;
alter table public.pages enable row level security;
alter table public.reviews enable row level security;
alter table public.activity_sessions enable row level security;
alter table public.site_status enable row level security;

-- Profiles: users can read their own profile; admins can review/manage all users.
create policy "profiles_select_self_or_admin" on public.profiles
for select using (auth.uid() = id or public.is_store_admin());
create policy "profiles_admin_update" on public.profiles
for update using (public.is_store_admin()) with check (public.is_store_admin());

-- Public storefront reads published catalogue/pages; admin can manage all records.
create policy "games_read_published_or_admin" on public.games
for select using (is_published or public.is_store_admin());
create policy "games_admin_all" on public.games
for all using (public.is_store_admin()) with check (public.is_store_admin());

create policy "products_read_published_or_admin" on public.products
for select using ((is_published and status = 'active') or public.is_store_admin());
create policy "products_admin_all" on public.products
for all using (public.is_store_admin()) with check (public.is_store_admin());

create policy "pages_read_published_or_admin" on public.pages
for select using (is_published or public.is_store_admin());
create policy "pages_admin_all" on public.pages
for all using (public.is_store_admin()) with check (public.is_store_admin());

create policy "reviews_read_approved_or_admin" on public.reviews
for select using (moderation_status = 'approved' or public.is_store_admin());
create policy "reviews_insert_approved_user" on public.reviews
for insert with check (
  auth.uid() = user_id
  and exists (select 1 from public.profiles p where p.id = auth.uid() and p.approval_status = 'approved')
);
create policy "reviews_admin_update_delete" on public.reviews
for all using (public.is_store_admin()) with check (public.is_store_admin());

create policy "sessions_admin_read" on public.activity_sessions
for select using (public.is_store_admin());
create policy "sessions_owner_or_admin_read" on public.activity_sessions
for select using (auth.uid() = user_id or public.is_store_admin());
create policy "sessions_owner_insert" on public.activity_sessions
for insert with check (auth.uid() = user_id);
create policy "sessions_owner_update" on public.activity_sessions
for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "status_public_read" on public.site_status
for select using (true);
create policy "status_admin_all" on public.site_status
for all using (public.is_store_admin()) with check (public.is_store_admin());

insert into public.site_status (component, state, message)
values ('Website', 'operational', 'All systems operational'),
       ('Customer accounts', 'operational', 'All systems operational'),
       ('Store catalogue', 'operational', 'All systems operational'),
       ('Support', 'operational', 'All systems operational')
on conflict (component) do nothing;

-- Privacy-conscious first-party analytics. Stores a random browser-session ID,
-- event type and path only; no IP address, email or fingerprint is collected.
create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  visitor_id uuid not null,
  event_name text not null check (event_name in ('page_view', 'heartbeat')),
  page_path text not null default '/',
  created_at timestamptz not null default now()
);
create index if not exists analytics_events_created_at_idx on public.analytics_events (created_at desc);
create index if not exists analytics_events_name_created_at_idx on public.analytics_events (event_name, created_at desc);
alter table public.analytics_events enable row level security;
-- Writes and reads happen only through server routes using the service-role key.
-- Do not add a public insert/select policy to this table.


-- Distinct active-session count is computed in PostgreSQL to avoid row-limit truncation.
create or replace function public.admin_active_visitors_count()
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
  select count(distinct visitor_id)
  from public.analytics_events
  where event_name = 'heartbeat'
    and created_at >= now() - interval '5 minutes';
$$;
revoke all on function public.admin_active_visitors_count() from public, anon, authenticated;
grant execute on function public.admin_active_visitors_count() to service_role;
