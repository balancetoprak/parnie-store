'use client';
import { useMemo, useState } from 'react';
import { ShoppingCart, Minus, Plus, Check } from 'lucide-react';

type Option = { id: string; label: string; price_cents: number };
export default function AddToCart({ productId, options, basePrice, currency }: { productId: string; options: Option[]; basePrice: number; currency: string }) {
  const normalized = useMemo(() => (options.length ? options : [{ id: 'default', label: 'Standard access', price_cents: basePrice }]), [options, basePrice]);
  const [optionId, setOptionId] = useState(normalized[0].id);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const selected = useMemo(() => normalized.find(o => o.id === optionId) ?? normalized[0], [normalized, optionId]);
  const total = selected.price_cents * quantity;
  function add() {
    try {
      const key = 'parniestore-cart-v1';
      const current = JSON.parse(localStorage.getItem(key) || '[]') as { productId: string; optionId: string; quantity: number }[];
      const existing = current.find(x => x.productId === productId && x.optionId === optionId);
      if (existing) existing.quantity = Math.min(99, existing.quantity + quantity);
      else current.push({ productId, optionId, quantity });
      localStorage.setItem(key, JSON.stringify(current));
      setAdded(true); window.setTimeout(() => setAdded(false), 1500);
    } catch {}
  }
  return <div className="mt-6 space-y-4 rounded-2xl border border-[#202020] bg-[#0c0c0c] p-5">
    <div><p className="mb-2 text-[10px] font-bold uppercase tracking-[.18em] text-[#ababab]">Access option</p><div className="flex flex-wrap gap-2">{normalized.map(o => <button key={o.id} type="button" onClick={() => setOptionId(o.id)} className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${optionId === o.id ? 'border-[#50e77f] bg-[#50e77f]/10 text-[#78edaa]' : 'border-[#343434] text-[#cecece] hover:border-[#50e77f] hover:text-white'}`}>{o.label}</button>)}</div></div>
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#202020] pt-4">
      <div><p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#ababab]">Total</p><p className="mt-1 text-2xl font-black">{(total / 100).toFixed(2)} <span className="text-sm font-semibold text-[#50e77f]">{currency}</span></p></div>
      <div className="flex items-center gap-2"><div className="inline-flex items-center rounded-lg border border-[#343434] bg-[#0c0c0c]"><button type="button" onClick={() => setQuantity(q => Math.max(1, q - 1))} className="p-2.5 text-[#cecece] hover:text-[#50e77f]"><Minus size={14} /></button><span className="min-w-8 text-center text-sm font-semibold">{quantity}</span><button type="button" onClick={() => setQuantity(q => Math.min(99, q + 1))} className="p-2.5 text-[#cecece] hover:text-[#50e77f]"><Plus size={14} /></button></div><button type="button" onClick={add} className="btn-primary !px-5 !py-3">{added ? <Check size={16} /> : <ShoppingCart size={16} />}{added ? 'Added' : 'Add to cart'}</button></div>
    </div>
  </div>;
}
