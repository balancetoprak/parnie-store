import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseServiceClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';
const schema = z.object({
  orderId: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  title: z.string().max(120).optional().nullable(),
  body: z.string().max(2000).optional().nullable(),
});

export async function POST(request: Request) {
  try {
    const auth = await createSupabaseServerClient();
    const { data: { user } } = await auth.auth.getUser();
    if (!user || user.app_metadata?.role !== 'customer') return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: 'Invalid review.' }, { status: 400 });

    const db = createSupabaseServiceClient();
    const { data: profile } = await db.from('profiles').select('username, approval_status').eq('id', user.id).maybeSingle();
    if (profile?.approval_status !== 'approved') return NextResponse.json({ error: 'Account approval required.' }, { status: 403 });

    const { data: order } = await db.from('orders').select('id, status, user_id').eq('id', parsed.data.orderId).eq('user_id', user.id).maybeSingle();
    if (!order || !['paid', 'confirmed'].includes(order.status)) return NextResponse.json({ error: 'You can review paid orders only.' }, { status: 400 });

    // Schema in this repo stores reviews without order_id; keep one review per user/product context simple by user-level insert.
    const { error } = await db.from('reviews').insert({
      user_id: user.id,
      username_snapshot: profile?.username || 'Customer',
      rating: parsed.data.rating,
      title: (parsed.data.title || '').trim(),
      body: (parsed.data.body || '').trim() || 'No written comment.',
      moderation_status: 'pending',
    });
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not submit review.' }, { status: 500 });
  }
}
