import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseServiceClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';
const schema = z.object({
  items: z.array(z.object({
    component: z.string().trim().min(1).max(80),
    state: z.enum(['operational', 'degraded', 'maintenance', 'outage']),
    message: z.string().max(500).default(''),
  })).min(1).max(30),
});
async function adminDb() {
  const auth = await createSupabaseServerClient();
  const { data: { user } } = await auth.auth.getUser();
  if (!user || user.app_metadata?.role !== 'admin') return null;
  return createSupabaseServiceClient();
}
export async function GET() {
  try {
    const db = await adminDb();
    if (!db) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { data, error } = await db.from('site_status').select('id,component,state,message,updated_at').order('component');
    if (error) throw error;
    return NextResponse.json({ items: data ?? [] }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not load service status.' }, { status: 503 });
  }
}
export async function PUT(request: Request) {
  try {
    const db = await adminDb();
    if (!db) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid status data.' }, { status: 400 });
    const unique = new Set<string>();
    for (const item of parsed.data.items) {
      const key = item.component.toLowerCase();
      if (unique.has(key)) return NextResponse.json({ error: `Duplicate service name: ${item.component}` }, { status: 400 });
      unique.add(key);
    }
    const { data, error } = await db.from('site_status').upsert(parsed.data.items.map(item => ({ ...item, updated_at: new Date().toISOString() })), { onConflict: 'component' }).select('id,component,state,message,updated_at').order('component');
    if (error) throw error;
    return NextResponse.json({ items: data ?? [] });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not save service status.' }, { status: 400 });
  }
}
