-- Discord verification and moderation support.
-- Stores hashed IPs for alt-account correlation. Do not store raw IPs in plain text.

create table if not exists public.discord_verification_sessions (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null unique,
  discord_user_id text not null,
  discord_guild_id text,
  discord_username text,
  status text not null default 'pending' check (status in ('pending','verified','blocked','expired')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  verified_at timestamptz,
  ip_hash text,
  user_agent_hash text
);
create index if not exists discord_verification_sessions_user_idx on public.discord_verification_sessions(discord_user_id, created_at desc);

create table if not exists public.discord_ip_observations (
  id uuid primary key default gen_random_uuid(),
  ip_hash text not null,
  discord_user_id text not null,
  source text not null default 'verify',
  session_id uuid references public.discord_verification_sessions(id) on delete set null,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb,
  unique (ip_hash, discord_user_id, source)
);
create index if not exists discord_ip_observations_ip_idx on public.discord_ip_observations(ip_hash);
create index if not exists discord_ip_observations_user_idx on public.discord_ip_observations(discord_user_id);

create table if not exists public.discord_bans (
  id uuid primary key default gen_random_uuid(),
  discord_user_id text not null,
  discord_guild_id text,
  ip_hash text,
  reason text,
  banned_by_bot boolean not null default true,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  lifted_at timestamptz
);
create index if not exists discord_bans_user_idx on public.discord_bans(discord_user_id, active);
create index if not exists discord_bans_ip_idx on public.discord_bans(ip_hash, active);

alter table public.discord_verification_sessions enable row level security;
alter table public.discord_ip_observations enable row level security;
alter table public.discord_bans enable row level security;
-- No public policies. All access through service-role server routes/bot APIs.
