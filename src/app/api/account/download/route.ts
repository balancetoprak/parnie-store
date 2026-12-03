import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseServiceClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';
const schema = z.object({ orderId: z.string().uuid(), productId: z.string().uuid() });

export async function POST(request: Request) {
  try {
    const auth = await createSupabaseServerClient();
    const { data: { user } } = await auth.auth.getUser();
    if (!user || user.app_metadata?.role !== 'customer') return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: 'Invalid download request.' }, { status: 400 });

    const db = createSupabaseServiceClient();
    const { data: profile } = await db.from('profiles').select('approval_status').eq('id', user.id).maybeSingle();
    if (profile?.approval_status !== 'approved') return NextResponse.json({ error: 'Account approval required.' }, { status: 403 });

    const { data: item, error } = await db
      .from('order_items')
      .select('id, download_path, product_id, orders!inner(user_id, status)')
      .eq('order_id', parsed.data.orderId)
      .eq('product_id', parsed.data.productId)
      .eq('orders.user_id', user.id)
      .in('orders.status', ['paid', 'confirmed'])
      .maybeSingle();
    if (error || !item?.download_path) return NextResponse.json({ error: 'Download not found or not available.' }, { status: 404 });

    const { data: signed, error: signError } = await db.storage.from('digital-products').createSignedUrl(item.download_path, 60);
    if (signError || !signed?.signedUrl) return NextResponse.json({ error: 'Could not create download link.' }, { status: 500 });
    return NextResponse.json({ url: signed.signedUrl }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Download failed.' }, { status: 500 });
  }
}
