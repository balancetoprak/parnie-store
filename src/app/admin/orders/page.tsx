import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import AdminOrders from './AdminOrders';
export const dynamic = 'force-dynamic';
export default async function AdminOrdersPage() {
  let auth;
  try { auth = await createSupabaseServerClient(); } catch { redirect('/admin/login'); }
  const { data: { user } } = await auth.auth.getUser();
  if (!user || user.app_metadata?.role !== 'admin') redirect('/admin/login');
  return <AdminOrders/>;
}
