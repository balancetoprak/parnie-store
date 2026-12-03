import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseServiceClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';
const patchSchema = z.object({ orderId: z.string().uuid(), action: z.enum(['confirm', 'reject']) });

async function adminDb() {
  const auth = await createSupabaseServerClient();
  const { data: { user }, error } = await auth.auth.getUser();
  if (error) throw error;
  if (!user) return { error: 'Unauthorized', status: 401 as const };
  if (user.app_metadata?.role !== 'admin') return { error: 'Forbidden: admin role required', status: 403 as const };
  return { db: createSupabaseServiceClient() };
}

export async function GET() {
  try {
    const result = await adminDb();
    if ('error' in result) return NextResponse.json({ error: result.error }, { status: result.status });
    const db = result.db;
    const { data, error } = await db.from('orders')
      .select('id,order_number,status,total_cents,currency,created_at,paid_at,payment_reference,profiles(username,email),order_items(id,product_id,product_name,quantity,unit_price_cents),crypto_invoices(id,network,asset,expected_amount,status,customer_tx_hash,receiving_address,expires_at)')
      .order('created_at', { ascending: false }).limit(200);
    if (error) throw error;
    const orders = (data ?? []).map((o: any) => ({
      id: o.id, orderNumber: o.order_number, status: o.status, totalCents: o.total_cents, currency: o.currency,
      createdAt: o.created_at, paidAt: o.paid_at, paymentReference: o.payment_reference,
      customer: o.profiles?.username || o.profiles?.email || 'Customer',
      items: (o.order_items ?? []).map((i: any) => ({ id: i.id, productId: i.product_id, name: i.product_name, quantity: i.quantity, unitPriceCents: i.unit_price_cents })),
      invoice: Array.isArray(o.crypto_invoices) ? o.crypto_invoices[0] ?? null : o.crypto_invoices,
    }));
    return NextResponse.json({ orders }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Failed' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const result = await adminDb();
    if ('error' in result) return NextResponse.json({ error: result.error }, { status: result.status });
    const db = result.db;
    const parsed = patchSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    const { orderId, action } = parsed.data;

    const { data: order, error } = await db.from('orders').select('id,user_id,status,order_items(product_id,quantity)').eq('id', orderId).maybeSingle();
    if (error || !order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

    if (action === 'reject') {
      await db.from('orders').update({ status: 'cancelled' }).eq('id', orderId);
      await db.from('crypto_invoices').update({ status: 'cancelled' }).eq('order_id', orderId);
      return NextResponse.json({ ok: true, status: 'cancelled' });
    }

    if (order.status === 'paid' || order.status === 'confirmed') return NextResponse.json({ ok: true, status: order.status });

    const items = (order.order_items ?? []) as any[];
    for (const item of items) {
      const needed = Math.max(1, Number(item.quantity || 1));
      const { data: keys } = await db.from('product_keys').select('id').eq('product_id', item.product_id).eq('status', 'unused').limit(needed);
      if ((keys ?? []).length < needed) return NextResponse.json({ error: `Not enough unused keys for a product in order.` }, { status: 400 });
      for (const k of keys ?? []) {
        await db.from('product_keys').update({ status: 'assigned', assigned_user_id: order.user_id, order_id: orderId, assigned_at: new Date().toISOString() }).eq('id', k.id).eq('status', 'unused');
      }
    }

    await db.from('orders').update({ status: 'paid', paid_at: new Date().toISOString() }).eq('id', orderId);
    await db.from('crypto_invoices').update({ status: 'confirmed', paid_at: new Date().toISOString() }).eq('order_id', orderId);
    return NextResponse.json({ ok: true, status: 'paid' });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Failed' }, { status: 500 });
  }
}
