-- Customer purchases and protected digital downloads for ParnieStore.
-- Run after 0001_parniestore_core.sql in Supabase SQL Editor.

create sequence if not exists public.order_number_seq;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default ('PS-' || lpad(nextval('public.order_number_seq')::text, 8, '0')),
  user_id uuid not null references public.profiles(id) on delete restrict,
  status text not null default 'pending' check (status in ('pending','paid','cancelled','refunded','failed')),
  total_cents integer not null check (total_cents >= 0),
  currency text not null default 'EUR',
  payment_provider text,
  payment_reference text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists orders_user_created_idx on public.orders(user_id, created_at desc);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  quantity integer not null default 1 check (quantity > 0),
  unit_price_cents integer not null check (unit_price_cents >= 0),
  download_path text,
  created_at timestamptz not null default now()
);
create index if not exists order_items_order_idx on public.order_items(order_id);

-- Product files are private Storage objects. Never expose raw bucket paths in the storefront.
alter table public.products add column if not exists download_file_path text;

alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create policy "customers_read_own_orders_or_admin" on public.orders
for select using (auth.uid() = user_id or public.is_store_admin());
create policy "customers_read_own_order_items_or_admin" on public.order_items
for select using (
  public.is_store_admin() or exists (
    select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()
  )
);
-- Order creation, payment status changes and item snapshots must happen on trusted
-- server routes/webhooks using the service-role key. No customer write policies.

insert into storage.buckets (id, name, public)
values ('digital-products', 'digital-products', false)
on conflict (id) do update set public = false;

-- No public read policy is created for digital-products. The app's server download
-- route checks ownership + paid status and then issues a 60-second signed URL.
