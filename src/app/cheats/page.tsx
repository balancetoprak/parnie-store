import type { Metadata } from 'next';
import { createSupabaseServiceClient } from '@/lib/supabase/admin';
import { StoreShell, SectionEyebrow } from '@/components/store-shell';
import CatalogBrowser from '@/components/store/catalog-browser';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Products',
  description: 'Browse ParnieStore digital gaming products by game, price, and availability.',
  alternates: { canonical: '/cheats' },
};

type Game = { id: string; name: string; slug: string; description: string; image_url: string | null };
type Product = { id: string; name: string; slug: string; short_description: string; price_cents: number; currency: string; image_url: string | null; games: { name: string; slug: string } | { name: string; slug: string }[] | null };

export default async function CheatsCatalogPage() {
  let games: Game[] = [];
  let products: { id: string; name: string; slug: string; short_description: string; price_cents: number; currency: string; image_url: string | null; game: { name: string; slug: string } | null }[] = [];
  let setupError: string | null = null;
  try {
    const db = createSupabaseServiceClient();
    const [gameResult, productResult] = await Promise.all([
      db.from('games').select('id,name,slug,description,image_url').eq('is_published', true).order('name'),
      db.from('products').select('id,name,slug,short_description,price_cents,currency,image_url,games(name,slug)').eq('is_published', true).eq('status', 'active').order('created_at', { ascending: false }),
    ]);
    if (gameResult.error) throw gameResult.error;
    if (productResult.error) throw productResult.error;
    games = (gameResult.data ?? []) as Game[];
    products = ((productResult.data ?? []) as Product[]).map((p) => ({ ...p, game: Array.isArray(p.games) ? p.games[0] ?? null : p.games }));
  } catch (e: any) {
    const parts = [e?.message, e?.details, e?.hint, e?.code].filter(Boolean);
    const msg = parts.length ? parts.join(' | ') : (typeof e === 'string' ? e : JSON.stringify(e));
    setupError = msg || `Unknown error${e?.name ? ` (${e.name})` : ''}`;
    console.error('[cheats/catalog] load failed:', e);
  }

  return <StoreShell>
    <section className="relative overflow-hidden border-b border-[#252525] py-14 sm:py-18">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-0 h-[320px] w-[640px] -translate-x-1/2 rounded-full bg-[#50e77f]/8 blur-[110px]" />
        <div className="absolute inset-0 grid-bg opacity-20" />
      </div>
      <div className="container relative">
        <SectionEyebrow>Catalog</SectionEyebrow>
        <h1 className="mt-4 max-w-4xl text-5xl leading-[.95] tracking-[.03em] text-white sm:text-6xl lg:text-7xl">BROWSE <span className="text-[#50e77f]">PRODUCTS.</span></h1>
        <p className="mt-5 max-w-2xl text-[15px] leading-7 tracking-[.03em] text-[#cecece] sm:text-base">FIND THE RIGHT PRODUCT FOR YOUR GAME. CLEAR PRICING, LIVE STATUS, AND SECURE MANUAL TRC20 CHECKOUT.</p>
      </div>
    </section>
    <section className="section-pad !pt-10">
      <div className="container">
        {setupError && <div className="mb-8 rounded-2xl border border-amber-400/20 bg-amber-400/5 p-5 text-sm text-amber-100"><p className="font-semibold">Catalog data could not be loaded.</p><p className="mt-1 text-amber-100/80">{setupError}</p></div>}
        <CatalogBrowser games={games} products={products} />
      </div>
    </section>
  </StoreShell>;
}
