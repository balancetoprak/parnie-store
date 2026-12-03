'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, ArrowRight, ArrowLeft } from 'lucide-react';
import { SectionEyebrow } from '@/components/store-shell';

type CartLine = { productId: string; optionId: string; quantity: number };
type Product = { id: string; name: string; slug: string; game: { name: string; slug: string }; short_description: string; image_url: string | null; price_cents: number; currency: string; purchase_options: { id: string; label: string; price_cents: number }[] };
const KEY = 'parniestore-cart-v1';

export default function CartClient() {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const persist = (next: CartLine[]) => { setLines(next); localStorage.setItem(KEY, JSON.stringify(next)); };
  const load = useCallback(async () => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '[]') as CartLine[];
      setLines(saved);
      if (!saved.length) { setProducts([]); return; }
      const params = new URLSearchParams(); saved.forEach(x => params.append('id', x.productId));
      const res = await fetch(`/api/store/cart?${params.toString()}`, { cache: 'no-store' });
      const data = await res.json(); if (!res.ok) throw new Error(data.error || 'Could not load products');
      setProducts(data.products || []);
    } catch (e) { setError(e instanceof Error ? e.message : 'Cart could not be loaded.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const productFor = (id: string) => products.find(p => p.id === id);
  const priceFor = (line: CartLine) => { const p = productFor(line.productId); const opt = p?.purchase_options?.find(o => o.id === line.optionId); return opt?.price_cents ?? p?.price_cents ?? 0; };
  const total = lines.reduce((sum, line) => sum + priceFor(line) * line.quantity, 0);
  const currency = products[0]?.currency || 'EUR';
  function update(i: number, qty: number) { persist(lines.map((l, idx) => idx === i ? { ...l, quantity: Math.max(1, Math.min(99, qty)) } : l)); }
  function remove(i: number) { persist(lines.filter((_, idx) => idx !== i)); }

  if (loading) return <div className="container py-24 text-center text-sm text-[#cecece]">Loading your cart...</div>;

  return <section className="section-pad !pt-12">
    <div className="container">
      <SectionEyebrow>Cart</SectionEyebrow>
      <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">Your <span className="text-[#50e77f]">cart.</span></h1>
      {error && <p className="mt-6 rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-300">{error}</p>}
      {!lines.length ? <div className="surface mt-10 rounded-[28px] p-12 text-center sm:p-16"><div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-[#50e77f]/10 text-[#50e77f]"><ShoppingBag size={30} /></div><h2 className="mt-5 text-xl font-bold">Your cart is empty</h2><p className="mt-2 text-sm text-[#cecece]">Browse our products and find something you like.</p><Link href="/cheats" className="btn-primary mt-7">Browse products <ArrowRight size={15} /></Link></div>
        : <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">{lines.map((line, index) => {
            const p = productFor(line.productId);
            if (!p) return <div key={index} className="surface rounded-2xl border-amber-400/20 p-5 text-sm text-amber-200">A product in your cart is no longer available. <button onClick={() => remove(index)} className="underline">Remove</button></div>;
            const option = p.purchase_options?.find(o => o.id === line.optionId);
            return <article key={`${line.productId}-${line.optionId}`} className="surface flex flex-col gap-5 rounded-[24px] p-5 sm:flex-row sm:items-center">
              <div className="h-28 w-full shrink-0 overflow-hidden rounded-xl bg-[#151515] sm:w-36">{p.image_url ? <img src={p.image_url} alt={p.name} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center"><ShoppingBag className="text-[#343434]" /></div>}</div>
              <div className="min-w-0 flex-1"><p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#50e77f]">{p.game?.name}</p><h2 className="mt-1 text-lg font-bold text-white">{p.name}</h2><p className="mt-1 text-xs text-[#ababab]">{option?.label || 'Standard access'}</p><p className="mt-3 text-lg font-black text-white">{(priceFor(line) / 100).toFixed(2)} <span className="text-xs font-semibold text-[#50e77f]">{p.currency}</span></p></div>
              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                <div className="inline-flex items-center rounded-xl border border-[#343434] bg-[#0c0c0c]"><button onClick={() => update(index, line.quantity - 1)} className="p-3 text-[#cecece] hover:text-[#50e77f]"><Minus size={14} /></button><span className="min-w-10 text-center text-sm font-semibold">{line.quantity}</span><button onClick={() => update(index, line.quantity + 1)} className="p-3 text-[#cecece] hover:text-[#50e77f]"><Plus size={14} /></button></div>
                <button onClick={() => remove(index)} className="inline-flex items-center gap-1.5 text-xs text-[#ababab] hover:text-red-400"><Trash2 size={13} /> Remove</button>
              </div>
            </article>;
          })}</div>
          <aside className="surface h-fit rounded-[24px] p-6 lg:sticky lg:top-24">
            <h2 className="text-lg font-bold text-white">Order summary</h2>
            <div className="mt-5 space-y-3 text-sm text-[#cecece]">
              <div className="flex justify-between"><span>Items</span><span className="text-white">{lines.reduce((n, l) => n + l.quantity, 0)}</span></div>
              <div className="flex justify-between"><span>Payment</span><span className="text-white">Manual TRC20</span></div>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-[#252525] pt-5"><span className="font-semibold text-white">Total</span><span className="text-2xl font-black text-[#50e77f]">{(total / 100).toFixed(2)} {currency}</span></div>
            <Link href="/checkout" className="btn-primary mt-6 w-full !py-3.5">Proceed to checkout <ArrowRight size={15} /></Link>
            <p className="mt-4 text-[11px] leading-5 text-[#ababab]">You need an approved customer account. Final pricing is verified on the server before payment.</p>
            <Link href="/cheats" className="mt-4 flex items-center justify-center gap-2 text-xs text-[#cecece] hover:text-[#50e77f]"><ArrowLeft size={13} /> Continue shopping</Link>
          </aside>
        </div>}
    </div>
  </section>;
}
