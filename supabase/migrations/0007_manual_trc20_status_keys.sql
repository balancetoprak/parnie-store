-- Additive migration for manual TRC20 payments, product availability status, and license keys

alter table public.products
  add column if not exists availability_status text not null default 'undetected'
  check (availability_status in ('undetected','updating','testing','detected','unavailable'));

alter table public.products
  add column if not exists availability_note text not null default '';

alter table public.products
  add column if not exists availability_changed_at timestamptz not null default now();

create table if not exists public.product_status_history (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  status text not null check (status in ('undetected','updating','testing','detected','unavailable')),
  note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists product_status_history_product_created_idx on public.product_status_history(product_id, created_at desc);

create table if not exists public.payment_settings (
  id boolean primary key default true check (id = true),
  network text not null default 'TRON (TRC20)',
  asset text not null default 'USDT',
  wallet_address text not null default '',
  payment_link text not null default '',
  instructions text not null default '',
  updated_at timestamptz not null default now()
);

insert into public.payment_settings (id, network, asset, wallet_address, payment_link, instructions)
values (true, 'TRON (TRC20)', 'USDT', '', '', 'Send exact USDT amount on TRON (TRC20). After payment, submit your TXID for admin review.')
on conflict (id) do nothing;

create table if not exists public.product_keys (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  key_value text not null,
  status text not null default 'unused' check (status in ('unused','assigned','revoked')),
  assigned_order_id uuid references public.orders(id) on delete set null,
  assigned_order_item_id uuid references public.order_items(id) on delete set null,
  assigned_user_id uuid references public.profiles(id) on delete set null,
  assigned_at timestamptz,
  note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists product_keys_product_status_idx on public.product_keys(product_id, status, created_at);
create index if not exists product_keys_assigned_user_idx on public.product_keys(assigned_user_id, assigned_at desc);

alter table public.order_items add column if not exists license_key text;
alter table public.order_items add column if not exists key_id uuid references public.product_keys(id) on delete set null;

alter table public.crypto_invoices add column if not exists customer_tx_hash text;
alter table public.crypto_invoices add column if not exists review_note text;
alter table public.crypto_invoices add column if not exists reviewed_at timestamptz;
alter table public.crypto_invoices add column if not exists reviewed_by uuid references public.profiles(id) on delete set null;

alter table public.product_status_history enable row level security;
alter table public.payment_settings enable row level security;
alter table public.product_keys enable row level security;

drop policy if exists "product_status_history_public_read" on public.product_status_history;
create policy "product_status_history_public_read" on public.product_status_history for select using (true);

drop policy if exists "product_status_history_admin_all" on public.product_status_history;
create policy "product_status_history_admin_all" on public.product_status_history for all to authenticated
using (public.is_store_admin()) with check (public.is_store_admin());

drop policy if exists "payment_settings_public_read" on public.payment_settings;
create policy "payment_settings_public_read" on public.payment_settings for select using (true);

drop policy if exists "payment_settings_admin_all" on public.payment_settings;
create policy "payment_settings_admin_all" on public.payment_settings for all to authenticated
using (public.is_store_admin()) with check (public.is_store_admin());

drop policy if exists "product_keys_admin_all" on public.product_keys;
create policy "product_keys_admin_all" on public.product_keys for all to authenticated
using (public.is_store_admin()) with check (public.is_store_admin());

drop policy if exists "product_keys_owner_read" on public.product_keys;
create policy "product_keys_owner_read" on public.product_keys for select to authenticated
using (assigned_user_id = auth.uid());

-- seed initial status history for existing products
insert into public.product_status_history (product_id, status, note, created_at)
select p.id, p.availability_status, coalesce(p.availability_note,''), coalesce(p.availability_changed_at, now())
from public.products p
where not exists (select 1 from public.product_status_history h where h.product_id = p.id);
