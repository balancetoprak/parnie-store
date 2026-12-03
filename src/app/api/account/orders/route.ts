import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseServiceClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const auth = await createSupabaseServerClient();
    const { data: { user } } = await auth.auth.getUser();
    if (!user || user.app_metadata?.role !== 'customer') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const db = createSupabaseServiceClient();
    const { data: orders, error } = await db
      .from('orders')
      .select('id,order_number,status,total_cents,currency,created_at,paid_at,payment_reference,order_items(id,product_id,product_name,quantity,unit_price_cents,download_path),crypto_invoices(id,status,network,asset,expected_amount,customer_tx_hash,receiving_address,expires_at)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (error) throw error;

    const productIds = Array.from(new Set((orders ?? []).flatMap((o: any) => (o.order_items ?? []).map((i: any) => i.product_id).filter(Boolean))));
    let keyByProductOrder = new Map<string, string>();
    if (productIds.length) {
      const { data: keys } = await db.from('product_keys').select('product_id,order_id,key_value,status').eq('assigned_user_id', user.id).in('product_id', productIds);
      for (const k of (keys ?? []) as any[]) {
        if (k.status === 'assigned' && k.order_id && k.product_id) keyByProductOrder.set(`${k.order_id}:${k.product_id}`, k.key_value);
      }
    }

    return NextResponse.json({
      orders: (orders ?? []).map((o: any) => ({
        id: o.id,
        orderNumber: o.order_number,
        status: o.status,
        totalCents: o.total_cents,
        currency: o.currency,
        createdAt: o.created_at,
        paidAt: o.paid_at,
        paymentReference: o.payment_reference,
        invoice: Array.isArray(o.crypto_invoices) ? o.crypto_invoices[0] ?? null : o.crypto_invoices,
        items: (o.order_items ?? []).map((i: any) => ({
          id: i.id,
          productId: i.product_id,
          name: i.product_name,
          quantity: i.quantity,
          unitPriceCents: i.unit_price_cents,
          canDownload: Boolean((o.status === 'paid' || o.status === 'confirmed') && i.download_path),
          licenseKey: keyByProductOrder.get(`${o.id}:${i.product_id}`) || null,
        })),
      })),
    }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Failed' }, { status: 500 });
  }
}
