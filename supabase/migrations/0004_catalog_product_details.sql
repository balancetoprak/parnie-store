-- Rich product content for the product detail page and cart.
-- Run once in Supabase SQL Editor after 0001, 0002 and 0003.

alter table public.products
  add column if not exists feature_groups jsonb not null default '[]'::jsonb,
  add column if not exists purchase_options jsonb not null default '[]'::jsonb,
  add column if not exists gallery_urls jsonb not null default '[]'::jsonb,
  add column if not exists system_requirements jsonb not null default '{}'::jsonb;

comment on column public.products.feature_groups is 'Array of {title, items[]} groups shown on the product detail page.';
comment on column public.products.purchase_options is 'Array of {id, label, price_cents} purchasable options; prices are validated server-side.';
comment on column public.products.gallery_urls is 'Array of image URLs for the product gallery.';
comment on column public.products.system_requirements is 'Structured compatibility and system requirement details.';

-- Match the admin uploader's 50 MB per-file limit.
update storage.buckets
set file_size_limit = 52428800
where id = 'digital-products';
