-- Direct-to-wallet crypto payments: initial support is USDT on BNB Smart Chain (BEP20).
-- Run after migrations 0001 and 0002. Invoice writes are server-only via service_role.

create table if not exists public.crypto_invoices (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete restrict,
  network text not null default 'BSC',
  chain_id integer not null default 56,
  asset text not null default 'USDT',
  token_contract text not null,
  receiving_address text not null,
  expected_amount numeric(36,8) not null check (expected_amount > 0),
  expected_amount_raw text not null,
  eur_usdt_rate numeric(20,10) not null,
  created_block bigint not null,
  last_scanned_block bigint not null,
  status text not null default 'pending' check (status in ('pending','confirming','confirmed','expired','late_payment','underpaid','manual_review')),
  tx_hash text,
  log_index integer,
  block_number bigint,
  confirmations integer not null default 0,
  expires_at timestamptz not null,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint crypto_invoice_tx_pair_unique unique (tx_hash, log_index)
);
create index if not exists crypto_invoices_status_created_idx on public.crypto_invoices(status, created_at);
create index if not exists crypto_invoices_user_created_idx on public.crypto_invoices(user_id, created_at desc);
create unique index if not exists crypto_invoices_unique_exact_amount on public.crypto_invoices(network, asset, receiving_address, expected_amount);

alter table public.crypto_invoices enable row level security;
-- No direct client policies. Customer invoice reads and all blockchain verification
-- run through authenticated server routes using service_role.

create or replace function public.touch_crypto_invoice_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end;
$$;
drop trigger if exists crypto_invoice_updated_at on public.crypto_invoices;
create trigger crypto_invoice_updated_at before update on public.crypto_invoices
for each row execute function public.touch_crypto_invoice_updated_at();
