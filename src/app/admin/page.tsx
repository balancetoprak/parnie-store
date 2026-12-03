import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import AdminDashboard from './AdminDashboard';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  let supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>;
  try {
    supabase = await createSupabaseServerClient();
  } catch {
    redirect('/admin/login?setup=1');
  }
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');
  if (user.app_metadata?.role !== 'admin') redirect('/?access=denied');
  const { data: profile } = await supabase.from('profiles').select('username').eq('id', user.id).maybeSingle();
  return <AdminDashboard adminUsername={profile?.username ?? String(user.user_metadata?.username ?? 'Administrator')} canManageAdmins={user.app_metadata?.admin_level === 'owner'} />;
}

