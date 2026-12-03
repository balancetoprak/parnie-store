'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { RefreshCw, CheckCircle2, XCircle, Clock3, ArrowLeft } from 'lucide-react';

type Order = {
  id: string; orderNumber: string; status: string; totalCents: number; currency: string; createdAt: string; paidAt: string | null;
  paymentReference: string | null; customer: string;
  items: { id: string; productId: string; name: string; quantity: number; unitPriceCents: number }[];
  invoice: { id: string; network: string; asset: string; expected_amount: string; status: string; customer_tx_hash: string | null; receiving_address: string } | null;
};

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  const load = async () => {
    setLoading(true); setError('');
    try {
      const r = await fetch('/api/admin/orders', { cache: 'no-store' });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || `Failed to load orders (${r.status})`);
      setOrders(d.orders ?? []);
    } catch (e) { setError(e instanceof Error ? e.message : 'Failed to load orders.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, []);

  const act = async (orderId: string, action: 'confirm' | 'reject') => {
    setBusy(orderId + action);
    try {
      const r = await fetch('/api/admin/orders', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId, action }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || `Action failed (${r.status})`);
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : 'Action failed.'); }
    finally { setBusy(null); }
  };

  return <div className="min-h-screen bg-[#050505] text-[#f5f5f7]">
    <div className="pointer-events-none fixed inset-0 -z-10"><div className="absolute inset-x-0 top-0 h-[400px] bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(80,231,127,.08),transparent)]" /><div className="absolute inset-0 grid-bg opacity-15" /></div>
    <div className="container py-10 sm:py-14">
      <Link href="/admin" className="inline-flex items-center gap-2 text-sm text-[#cecece] hover:text-[#50e77f]"><ArrowLeft size={14}/> Back to admin</Link>
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="section-kicker">Admin</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Orders <span className="text-[#50e77f]">& TRC20.</span></h1><p className="mt-2 text-sm text-[#cecece]">Review TXIDs, confirm payments, and assign keys.</p></div>
        <button onClick={load} className="btn-secondary !px-4 !py-2.5 !text-[12px] self-start"><RefreshCw size={14}/> Refresh</button>
      </div>
      {error && <div className="mt-6 rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-300">{error}</div>}
      {loading ? <p className="mt-8 text-sm text-[#cecece]">Loading orders...</p> : <div className="mt-8 space-y-4">
        {orders.map(o => {
          const paid = o.status === 'paid' || o.status === 'confirmed';
          const cancelled = o.status === 'cancelled';
          return <div key={o.id} className="surface rounded-[24px] p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2"><p className="font-bold text-white">{o.orderNumber}</p><span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold capitalize ${paid ? 'border-[#343434] bg-[#50e77f]/10 text-[#78edaa]' : cancelled ? 'border-red-400/20 bg-red-400/10 text-red-300' : 'border-amber-400/20 bg-amber-400/10 text-amber-300'}`}>{paid ? <CheckCircle2 size={12}/> : cancelled ? <XCircle size={12}/> : <Clock3 size={12}/>}{o.status}</span></div>
                <p className="mt-1 text-sm text-[#cecece]">{o.customer} · {new Date(o.createdAt).toLocaleString()}</p>
                <p className="mt-1 text-sm font-semibold text-white">{(o.totalCents/100).toFixed(2)} {o.currency}</p>
                {o.invoice?.customer_tx_hash && <p className="mt-3 break-all rounded-lg border border-[#252525] bg-[#0c0c0c] px-3 py-2 text-xs text-[#cecece]"><span className="text-[#ababab]">TXID: </span>{o.invoice.customer_tx_hash}</p>}
                {o.paymentReference && !o.invoice?.customer_tx_hash && <p className="mt-3 break-all text-xs text-[#cecece]"><span className="text-[#ababab]">Ref: </span>{o.paymentReference}</p>}
              </div>
              <div className="flex shrink-0 gap-2">
                <button disabled={!!busy || paid} onClick={() => act(o.id,'confirm')} className="btn-primary !px-4 !py-2.5 !text-[12px] disabled:opacity-40">{busy===o.id+'confirm'?'...':'Confirm paid'}</button>
                <button disabled={!!busy || cancelled} onClick={() => act(o.id,'reject')} className="rounded-xl border border-red-400/25 px-4 py-2.5 text-[12px] font-bold text-red-300 hover:bg-red-400/10 disabled:opacity-40">{busy===o.id+'reject'?'...':'Reject'}</button>
              </div>
            </div>
            <div className="mt-4 border-t border-[#252525] pt-4 text-sm text-[#f5f5f7]">{o.items.map(i => <div key={i.id} className="flex justify-between py-1"><span>{i.quantity}× {i.name}</span><span className="text-[#cecece]">{(i.unitPriceCents/100).toFixed(2)} {o.currency}</span></div>)}</div>
          </div>;
        })}
        {orders.length === 0 && <div className="surface rounded-[24px] p-10 text-center text-sm text-[#cecece]">No orders yet.</div>}
      </div>}
    </div>
  </div>;
}
