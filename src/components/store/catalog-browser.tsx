'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Search, ArrowRight, SlidersHorizontal, Sparkles } from 'lucide-react';

type Game = { id: string; name: string; slug: string; description: string; image_url: string | null };
type Product = { id: string; name: string; slug: string; short_description: string; price_cents: number; currency: string; image_url: string | null; game: { name: string; slug: string } | null };

export default function CatalogBrowser({ games, products }: { games: Game[]; products: Product[] }) {
  const [query, setQuery] = useState('');
  const [activeGame, setActiveGame] = useState('all');
  const visibleProducts = useMemo(() => products.filter((p) => {
    const matchesGame = activeGame === 'all' || p.game?.slug === activeGame;
    const hay = `${p.name} ${p.short_description} ${p.game?.name ?? ''}`.toLowerCase();
    return matchesGame && hay.includes(query.trim().toLowerCase());
  }), [products, activeGame, query]);

  return <div className="space-y-10">
    <div className="surface rounded-[28px] p-5 sm:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-md">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#ababab]" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products or games..." className="field !pl-11" suppressHydrationWarning />
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setActiveGame('all')} suppressHydrationWarning className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition ${activeGame === 'all' ? 'bg-[#50e77f] text-[#04120b]' : 'border border-[#343434] bg-[#0c0c0c] text-[#cecece] hover:border-[#50e77f] hover:text-white'}`}>All games</button>
          {games.map((g) => <button key={g.id} onClick={() => setActiveGame(g.slug)} suppressHydrationWarning className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition ${activeGame === g.slug ? 'bg-[#50e77f] text-[#04120b]' : 'border border-[#343434] bg-[#0c0c0c] text-[#cecece] hover:border-[#50e77f] hover:text-white'}`}>{g.name}</button>)}
        </div>
      </div>
      <div className="mt-4 flex items-center gap-2 text-xs text-[#ababab]"><SlidersHorizontal size={14} /> Showing {visibleProducts.length} product{visibleProducts.length !== 1 ? 's' : ''}</div>
    </div>

    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {visibleProducts.map((p) => (
        <Link key={p.id} href={`/cheats/${p.game?.slug || 'product'}/${p.slug}`} className="surface surface-hover group overflow-hidden rounded-[24px]">
          <div className="relative aspect-[16/10] overflow-hidden bg-[#151515]">
            {p.image_url ? <img src={p.image_url} alt={p.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#151515] to-[#0c0c0c]"><Sparkles size={34} className="text-[#343434]" /></div>}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c0c] via-transparent to-transparent opacity-80" />
            <span className="absolute left-4 top-4 rounded-full border border-[#343434] bg-[#0c0c0c]/85 px-3 py-1 text-[10px] font-bold uppercase tracking-[.14em] text-[#78edaa] backdrop-blur">{p.game?.name || 'Product'}</span>
          </div>
          <div className="p-6">
            <h3 className="text-xl font-bold tracking-tight text-white">{p.name}</h3>
            <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#cecece]">{p.short_description || 'Premium digital gaming product with clean delivery and account access.'}</p>
            <div className="mt-5 flex items-center justify-between border-t border-[#252525] pt-5">
              <div><p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#ababab]">Starting at</p><p className="mt-1 text-2xl font-black text-white">{(p.price_cents / 100).toFixed(2)} <span className="text-sm font-semibold text-[#50e77f]">{p.currency}</span></p></div>
              <span className="inline-flex items-center gap-2 rounded-xl bg-[#50e77f]/10 px-4 py-2.5 text-xs font-bold text-[#50e77f] transition group-hover:bg-[#50e77f] group-hover:text-[#04120b]">View <ArrowRight size={14} /></span>
            </div>
          </div>
        </Link>
      ))}
    </div>

    {!visibleProducts.length && <div className="surface rounded-[24px] p-12 text-center">
      <Sparkles size={34} className="mx-auto text-[#343434]" />
      <h3 className="mt-4 text-lg font-bold">No products found</h3>
      <p className="mt-2 text-sm text-[#cecece]">Try another search or clear the game filter.</p>
    </div>}
  </div>;
}
