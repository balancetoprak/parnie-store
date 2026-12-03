-- ParnieStore repair migration
-- Fixes the function-name mismatch in migration 0007 without deleting data
-- or dropping/replacing any existing policies.

-- The core schema defines this function in 0001_parniestore_core.sql.
-- Keep a compatibility alias for any older SQL/policies that still call is_admin().
create or replace function public.is_admin()
returns boolean
language sql
stable
security invoker
set search_path = public, pg_temp
as $function$
  select public.is_store_admin();
$function$;

grant execute on function public.is_admin() to authenticated;

-- Ensure the three administrator policies from migration 0007 exist.
-- Existing policies are left untouched. No table rows are modified or removed.
do $block$
begin
  if to_regclass('public.product_status_history') is not null
     and not exists (
       select 1 from pg_policies
       where schemaname = 'public'
         and tablename = 'product_status_history'
         and policyname = 'product_status_history_admin_all'
     ) then
    execute 'create policy "product_status_history_admin_all" on public.product_status_history for all to authenticated using (public.is_store_admin()) with check (public.is_store_admin())';
  end if;

  if to_regclass('public.payment_settings') is not null
     and not exists (
       select 1 from pg_policies
       where schemaname = 'public'
         and tablename = 'payment_settings'
         and policyname = 'payment_settings_admin_all'
     ) then
    execute 'create policy "payment_settings_admin_all" on public.payment_settings for all to authenticated using (public.is_store_admin()) with check (public.is_store_admin())';
  end if;

  if to_regclass('public.product_keys') is not null
     and not exists (
       select 1 from pg_policies
       where schemaname = 'public'
         and tablename = 'product_keys'
         and policyname = 'product_keys_admin_all'
     ) then
    execute 'create policy "product_keys_admin_all" on public.product_keys for all to authenticated using (public.is_store_admin()) with check (public.is_store_admin())';
  end if;
end;
$block$;
