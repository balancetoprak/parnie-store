import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseServiceClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const auth = await createSupabaseServerClient();
    const { data: { user } } = await auth.auth.getUser();
    if (!user || user.app_metadata?.role !== 'customer') {
      return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
    }

    const db = createSupabaseServiceClient();
    const { data: profile, error: profileError } = await db
      .from('profiles')
      .select('username, approval_status, role')
      .eq('id', user.id)
      .maybeSingle();

    if (profileError) throw profileError;
    if (!profile || profile.role !== 'customer') {
      return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
    }
    if (profile.approval_status !== 'approved') {
      return NextResponse.json({ error: 'Account approval required.' }, { status: 403 });
    }

    const { data: orders, error: ordersError } = await db
      .from('orders')
      .select('id, status, created_at, paid_at, currency, order_items(id, product_id, product_name, unit_price_cents, download_path), crypto_invoices(id, network, asset, expected_amount, confirmations, expires_at, receiving_address, tx_hash, status)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (ordersError) throw ordersError;

    const productIds = Array.from(new Set((orders ?? []).flatMap((o: any) => (o.order_items ?? []).map((i: any) => i.product_id).filter(Boolean))));
    const gameNameByProductId = new Map<string, string>();
    if (productIds.length) {
      const { data: products } = await db.from('products').select('id, game_id, games(name)').in('id', productIds);
      for (const p of (products ?? []) as any[]) {
        const name = Array.isArray(p.games) ? p.games[0]?.name : p.games?.name;
        if (p.id && name) gameNameByProductId.set(p.id, name);
      }
    }

    const shapedOrders = (orders ?? []).map((o: any) => {
      const inv = Array.isArray(o.crypto_invoices) ? o.crypto_invoices[0] : o.crypto_invoices;
      const paid = o.status === 'paid' || o.status === 'confirmed';
      return {
        id: o.id,
        status: o.status,
        created_at: o.created_at,
        paid_at: o.paid_at,
        invoice: inv ? {
          id: inv.id,
          network: inv.network,
          asset: inv.asset,
          expected_amount: String(inv.expected_amount),
          confirmations: Number(inv.confirmations ?? 0),
          confirmations_required: 15,
          expires_at: inv.expires_at,
          receiving_address: inv.receiving_address,
          tx_hash: inv.tx_hash,
        } : null,
        items: (o.order_items ?? []).map((i: any) => ({
          product_id: i.product_id,
          product_name_snapshot: i.product_name,
          game_name_snapshot: i.product_id ? (gameNameByProductId.get(i.product_id) || 'Digital product') : 'Digital product',
          unit_price_cents: i.unit_price_cents,
          currency: o.currency || 'EUR',
          can_download: Boolean(paid && i.download_path && i.product_id),
        })),
      };
    });

    let reviews: any[] = [];
    const { data: reviewRows, error: reviewError } = await db
      .from('reviews')
      .select('id, rating, title, body, moderation_status, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (!reviewError) {
      reviews = (reviewRows ?? []).map((r: any) => ({ ...r, order_id: '' }));
    }

    return NextResponse.json({
      profile: { username: profile.username, approval_status: profile.approval_status },
      orders: shapedOrders,
      reviews,
    }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not load account.' }, { status: 500 });
  }
}
