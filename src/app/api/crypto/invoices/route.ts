import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseServiceClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';
const schema = z.object({
  items: z.array(z.object({ productId: z.string().uuid(), optionId: z.string().min(1).max(100), quantity: z.number().int().min(1).max(99) })).min(1).max(20).optional(),
  productId: z.string().uuid().optional(),
  customerTxHash: z.string().trim().max(160).optional(),
});

type PurchaseOption = { id: string; label: string; price_cents: number };
type ProductRow = { id: string; name: string; price_cents: number; currency: string; download_file_path: string | null; purchase_options: unknown };

export async function POST(request: Request) {
  let orderId: string | null = null;
  try {
    const auth = await createSupabaseServerClient();
    const { data: { user } } = await auth.auth.getUser();
    if (!user || user.app_metadata?.role !== 'customer') return NextResponse.json({ error: 'Sign in with an approved customer account to continue.' }, { status: 401 });

    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: 'Invalid cart details.' }, { status: 400 });
    const items = parsed.data.items ?? (parsed.data.productId ? [{ productId: parsed.data.productId, optionId: 'default', quantity: 1 }] : []);
    if (!items.length) return NextResponse.json({ error: 'Your cart is empty.' }, { status: 400 });

    const db = createSupabaseServiceClient();
    const { data: profile } = await db.from('profiles').select('approval_status').eq('id', user.id).maybeSingle();
    if (profile?.approval_status !== 'approved') return NextResponse.json({ error: 'Your account must be approved before checkout.' }, { status: 403 });

    const { data: settings } = await db.from('payment_settings').select('network,asset,wallet_address,payment_link,instructions').eq('id', true).maybeSingle();
    if (!settings?.wallet_address && !settings?.payment_link) return NextResponse.json({ error: 'Manual TRC20 payment is not configured yet.' }, { status: 503 });

    const ids = [...new Set(items.map(i => i.productId))];
    const { data: products, error: productError } = await db.from('products').select('id,name,price_cents,currency,download_file_path,is_published,status,purchase_options').in('id', ids).eq('is_published', true).eq('status', 'active');
    if (productError) throw productError;
    const byId = new Map<string, ProductRow>((products ?? []).map((p: any) => [p.id, p]));

    const resolved: { productId: string; name: string; quantity: number; unitPrice: number; downloadPath: string }[] = [];
    for (const item of items) {
      const product = byId.get(item.productId);
      if (!product) return NextResponse.json({ error: 'A product in your cart is no longer available.' }, { status: 400 });
      if (!product.download_file_path) return NextResponse.json({ error: `${product.name} is not ready for digital delivery.` }, { status: 400 });
      let unitPrice = product.price_cents;
      let optionLabel = '';
      if (item.optionId !== 'default') {
        const options = (Array.isArray(product.purchase_options) ? product.purchase_options : []) as PurchaseOption[];
        const option = options.find(o => o.id === item.optionId);
        if (!option || !Number.isInteger(option.price_cents) || option.price_cents < 1) return NextResponse.json({ error: `Selected option for ${product.name} is unavailable.` }, { status: 400 });
        unitPrice = option.price_cents; optionLabel = ` - ${option.label}`;
      }
      resolved.push({ productId: product.id, name: product.name + optionLabel, quantity: item.quantity, unitPrice, downloadPath: product.download_file_path });
    }

    const totalCents = resolved.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    if (!Number.isSafeInteger(totalCents) || totalCents <= 0) return NextResponse.json({ error: 'Invalid order total.' }, { status: 400 });

    const currency = (products?.[0] as any)?.currency || 'EUR';
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    const { data: order, error: orderError } = await db.from('orders').insert({ user_id: user.id, status: 'pending', total_cents: totalCents, currency, payment_provider: 'manual_trc20', payment_reference: parsed.data.customerTxHash || null }).select('id,order_number').single();
    if (orderError) throw orderError;
    orderId = order.id;

    const { error: itemError } = await db.from('order_items').insert(resolved.map(item => ({ order_id: order.id, product_id: item.productId, product_name: item.name, quantity: item.quantity, unit_price_cents: item.unitPrice, download_path: item.downloadPath })));
    if (itemError) throw itemError;

    const amount = (totalCents / 100).toFixed(2);
    const { data: invoice, error: invoiceError } = await db.from('crypto_invoices').insert({
      order_id: order.id, user_id: user.id, network: settings.network || 'TRON (TRC20)', chain_id: 0, asset: settings.asset || 'USDT',
      token_contract: '', receiving_address: settings.wallet_address || settings.payment_link || '', expected_amount: amount,
      expected_amount_raw: String(totalCents), eur_usdt_rate: 1, created_block: 0, last_scanned_block: 0, expires_at: expiresAt,
      status: 'pending', customer_tx_hash: parsed.data.customerTxHash || null,
    }).select('id,status').single();
    if (invoiceError) throw invoiceError;

    return NextResponse.json({
      invoiceId: invoice.id, orderNumber: order.order_number, network: settings.network || 'TRON (TRC20)', asset: settings.asset || 'USDT',
      amount, address: settings.wallet_address || '', paymentLink: settings.payment_link || '', instructions: settings.instructions || '',
      expiresAt, confirmationsRequired: 0, total: amount, currency, manual: true
    }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    if (orderId) { try { await createSupabaseServiceClient().from('orders').delete().eq('id', orderId).eq('status', 'pending'); } catch {} }
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not create payment invoice.' }, { status: 500 });
  }
}
