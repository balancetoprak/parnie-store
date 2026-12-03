import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseServiceClient } from '@/lib/supabase/admin';
export const dynamic = 'force-dynamic';
async function getAdminDb() {
  const auth = await createSupabaseServerClient();
  const { data: { user } } = await auth.auth.getUser();
  if (!user || user.app_metadata?.role !== 'admin') return null;
  return createSupabaseServiceClient();
}
export async function GET() {
  try {
    const db = await getAdminDb();
    if (!db) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { data, error } = await db.from('profiles').select('id,username,role,approval_status,created_at').eq('role','customer').order('created_at',{ascending:false});
    if (error) throw error;
    return NextResponse.json({ users: data ?? [] }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not load users.' }, { status: 503 }); }
}
export async function PATCH(request: Request) {
  try {
    const db = await getAdminDb();
    if (!db) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const parsed = z.object({ id: z.string().uuid(), approvalStatus: z.enum(['approved','rejected','suspended','pending']) }).safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: 'Invalid account status.' }, { status: 400 });
    const { data, error } = await db.from('profiles').update({ approval_status: parsed.data.approvalStatus, updated_at: new Date().toISOString() }).eq('id', parsed.data.id).eq('role','customer').select('id,username,approval_status').single();
    if (error) throw error;
    return NextResponse.json({ user: data });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not update user.' }, { status: 400 }); }
}
