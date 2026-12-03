import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseServiceClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';
const patchSchema = z.object({ customerTxHash: z.string().trim().min(6).max(160) });

export async function GET(_: Request, { params }: { params: Promise<{ invoiceId: string }> }) {
  try {
    const { invoiceId } = await params;
    const auth = await createSupabaseServerClient();
    const { data: { user } } = await auth.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const db = createSupabaseServiceClient();
    const { data: invoice, error } = await db.from('crypto_invoices')
      .select('id,user_id,order_id,status,confirmations,tx_hash,customer_tx_hash,expires_at,paid_at,expected_amount,asset,network,receiving_address')
      .eq('id', invoiceId).maybeSingle();
    if (error) throw error;
    if (!invoice || invoice.user_id !== user.id) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({
      status: invoice.status, confirmations: invoice.confirmations || 0, txHash: invoice.tx_hash, customerTxHash: invoice.customer_tx_hash,
      expiresAt: invoice.expires_at, paidAt: invoice.paid_at, amount: invoice.expected_amount, asset: invoice.asset,
      network: invoice.network, address: invoice.receiving_address,
    }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not load invoice.' }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ invoiceId: string }> }) {
  try {
    const { invoiceId } = await params;
    const auth = await createSupabaseServerClient();
    const { data: { user } } = await auth.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const body = patchSchema.safeParse(await request.json());
    if (!body.success) return NextResponse.json({ error: 'Valid TXID is required.' }, { status: 400 });
    const db = createSupabaseServiceClient();
    const { data: invoice } = await db.from('crypto_invoices').select('id,user_id,order_id,status').eq('id', invoiceId).maybeSingle();
    if (!invoice || invoice.user_id !== user.id) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    if (['confirmed','cancelled'].includes(invoice.status)) return NextResponse.json({ error: 'Invoice cannot be updated.' }, { status: 400 });
    const txHash = body.data.customerTxHash;
    await db.from('crypto_invoices').update({ customer_tx_hash: txHash }).eq('id', invoiceId);
    await db.from('orders').update({ payment_reference: txHash }).eq('id', invoice.order_id);
    return NextResponse.json({ ok: true, customerTxHash: txHash });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not update invoice.' }, { status: 500 });
  }
}
