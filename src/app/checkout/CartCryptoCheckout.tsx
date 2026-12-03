'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Copy, CheckCircle2, ArrowRight, Wallet, Clock3, ShieldCheck } from 'lucide-react';

type CartItem = { productId: string; optionId: string; quantity: number; name?: string; optionLabel?: string; unitPrice?: number; currency?: string };
type Invoice = { invoiceId: string; orderNumber: string; network: string; asset: string; amount: string; address: string; paymentLink: string; instructions: string; expiresAt: string; currency: string; total: string };

export default function CartCryptoCheckout() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [txid, setTxid] = useState('');
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const discordUrl = process.env.NEXT_PUBLIC_DISCORD_URL || '/support';

  useEffect(() => { try { setCart(JSON.parse(localStorage.getItem('parniestore-cart-v1') || localStorage.getItem('parniestore_cart') || '[]')); } catch { setCart([]); } }, []);
  const total = cart.reduce((s, i) => s + (Number(i.unitPrice || 0) * Number(i.quantity || 1)), 0);
  const currency = cart[0]?.currency || 'EUR';

  const create = async () => {
    setLoading(true); setError('');
    try {
      const r = await fetch('/api/crypto/invoices', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: cart.map(i => ({ productId: i.productId, optionId: i.optionId || 'default', quantity: i.quantity || 1 })), customerTxHash: txid || undefined }) });
      const d = await r.json(); if (!r.ok) throw new Error(d.error || 'Could not create payment');
      setInvoice(d); localStorage.removeItem('parniestore-cart-v1'); localStorage.removeItem('parniestore_cart'); setCart([]);
    } catch (e) { setError(e instanceof Error ? e.message : 'Failed'); } finally { setLoading(false); }
  };
  const submitTxid = async () => {
    if (!invoice || !txid.trim()) return;
    setLoading(true); setError('');
    try {
      const r = await fetch(`/api/crypto/invoices/${invoice.invoiceId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ customerTxHash: txid.trim() }) });
      const d = await r.json(); if (!r.ok) throw new Error(d.error || 'Could not submit TXID');
      setSubmitted(true);
    } catch (e) { setError(e instanceof Error ? e.message : 'Failed'); } finally { setLoading(false); }
  };
  const copy = async (text: string) => { try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(()=>setCopied(false), 1500); } catch {} };

  if (invoice) return <div className="space-y-5">
    <div className="surface green-glow rounded-[28px] p-6 sm:p-8">
      <p className="section-kicker">Payment created</p>
      <h2 className="mt-3 text-2xl font-black text-white">Order {invoice.orderNumber}</h2>
      <p className="mt-2 text-sm text-[#cecece]">Send the exact amount on TRON (TRC20), then submit your TXID. Admin verifies and confirms your order.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#252525] bg-[#0c0c0c] p-5"><p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#ababab]">Amount</p><p className="mt-2 text-3xl font-black text-[#50e77f]">{invoice.amount} <span className="text-base">{invoice.asset}</span></p><p className="mt-1 text-xs text-[#ababab]">{invoice.network}</p></div>
        <div className="rounded-2xl border border-[#252525] bg-[#0c0c0c] p-5"><p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#ababab]">Status</p><p className="mt-2 text-lg font-bold text-amber-300">Awaiting payment</p><p className="mt-1 text-xs text-[#ababab]">Manual admin verification</p></div>
      </div>

      {invoice.address && <div className="mt-4 rounded-2xl border border-[#252525] bg-[#0c0c0c] p-5">
        <div className="flex items-center justify-between gap-3"><p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#ababab]">Wallet address</p><button onClick={() => copy(invoice.address)} className="inline-flex items-center gap-1 text-xs font-semibold text-[#50e77f] hover:underline">{copied ? <CheckCircle2 size={13}/> : <Copy size={13}/>}{copied ? 'Copied' : 'Copy'}</button></div>
        <p className="mt-2 break-all font-mono text-sm text-[#f5f5f7]">{invoice.address}</p>
      </div>}
      {invoice.instructions && <p className="mt-4 rounded-xl border border-[#252525] bg-[#0c0c0c] p-4 text-sm text-[#cecece]">{invoice.instructions}</p>}

      <label className="mt-5 block"><span className="text-xs font-semibold text-[#cecece]">Transaction ID / TXID</span><input value={txid} onChange={e=>setTxid(e.target.value)} className="field mt-2" placeholder="Paste your TXID after sending payment" /></label>
      {error && <p className="mt-3 text-sm text-red-300">{error}</p>}
      {submitted ? <div className="mt-4 rounded-2xl border border-[#343434] bg-[#50e77f]/10 p-5 text-sm text-[#78edaa]"><div className="flex items-center gap-2 font-bold text-[#50e77f]"><CheckCircle2 size={16}/> TXID submitted</div><p className="mt-2 text-[#cecece]">Your order will be confirmed after admin verification. Check My Account for updates.</p></div>
        : <button disabled={loading || !txid.trim()} onClick={submitTxid} className="btn-primary mt-4 w-full !py-3.5 disabled:opacity-50">{loading ? 'Submitting...' : 'I sent payment / Submit TXID'}</button>}
      <div className="mt-5 flex flex-wrap gap-4 text-sm"><Link href="/account" className="text-[#50e77f] hover:underline">Go to My Account →</Link><a href={discordUrl} target={discordUrl.startsWith('http')?'_blank':undefined} rel="noreferrer" className="text-[#cecece] hover:text-white">Need help? Discord</a></div>
    </div>
  </div>;

  return <div className="surface rounded-[28px] p-6 sm:p-8">
    <p className="section-kicker">Checkout</p>
    <h2 className="mt-3 text-2xl font-black text-white">Manual USDT TRC20 payment</h2>
    <p className="mt-2 text-sm leading-7 text-[#cecece]">Create your order, send USDT on TRON (TRC20), and submit your TXID. Admin verifies payment and your key appears in My Account.</p>

    <div className="mt-6 space-y-3">{cart.map((i,idx)=><div key={idx} className="flex items-center justify-between gap-4 rounded-xl border border-[#252525] bg-[#0c0c0c] px-4 py-3 text-sm"><div><p className="font-medium text-white">{i.name || 'Product'}</p><p className="text-xs text-[#ababab]">{i.optionLabel || 'Standard'} × {i.quantity}</p></div><span className="font-semibold text-white">{Number(i.unitPrice||0).toFixed(2)} {i.currency||currency}</span></div>)}{cart.length===0 && <p className="text-sm text-[#ababab]">Your cart is empty. <Link href="/cheats" className="text-[#50e77f] hover:underline">Browse products</Link></p>}</div>

    <div className="mt-5 flex items-center justify-between border-t border-[#252525] pt-5"><span className="font-semibold text-white">Total</span><span className="text-2xl font-black text-[#50e77f]">{total.toFixed(2)} {currency}</span></div>

    <label className="mt-6 block"><span className="text-xs font-semibold text-[#cecece]">TXID (optional now, can submit after)</span><input value={txid} onChange={e=>setTxid(e.target.value)} className="field mt-2" placeholder="Paste TXID if you already paid" /></label>
    {error && <p className="mt-3 text-sm text-red-300">{error}</p>}
    <button disabled={loading || cart.length===0} onClick={create} className="btn-primary mt-5 w-full !py-3.5 disabled:opacity-50">{loading ? 'Creating...' : 'Create TRC20 payment'}</button>

    <div className="mt-6 grid gap-3 sm:grid-cols-3 text-[11px] text-[#ababab]">
      <div className="flex items-center gap-2"><ShieldCheck size={14} className="text-[#50e77f]" /> Admin verified</div>
      <div className="flex items-center gap-2"><Clock3 size={14} className="text-[#50e77f]" /> Confirm after review</div>
      <div className="flex items-center gap-2"><Wallet size={14} className="text-[#50e77f]" /> USDT TRC20 only</div>
    </div>
  </div>;
}
