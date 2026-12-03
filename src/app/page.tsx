'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { StoreShell, SectionEyebrow } from '@/components/store-shell';
import { ArrowRight, ShieldCheck, Zap, Clock3, BadgeCheck, ChevronRight, Cpu, Lock, Sparkles, Activity, Users, Gamepad2, CheckCircle2 } from 'lucide-react';

type Game = { id: string; name: string; slug: string; description: string | null; image_url: string | null };
type Product = { id: string; name: string; slug: string; short_description: string | null; price_cents: number; currency: string; image_url: string | null; game: { name: string; slug: string } | null };

const gameFallback: Game[] = [
  { id: 'pubg', name: 'PUBG', slug: 'pubg', description: 'Tactical advantage and clean overlays.', image_url: null },
  { id: 'fortnite', name: 'Fortnite', slug: 'fortnite', description: 'Build, battle, and track every match.', image_url: null },
  { id: 'hwid', name: 'HWID Spoofer', slug: 'utility', description: 'Hardware protection for a clean setup.', image_url: null },
  { id: 'valorant', name: 'Valorant', slug: 'valorant', description: 'Precision radar and positional intel.', image_url: null },
];

const stats = [
  { value: '99.9%', label: 'Uptime focus', icon: Activity },
  { value: '24/7', label: 'Discord support', icon: Users },
  { value: 'Fast', label: 'Delivery after confirm', icon: Zap },
  { value: 'Secure', label: 'Manual TRC20 flow', icon: Lock },
];

const featuredFallback: Product[] = [
  { id: 'pubg-esp', name: 'PUBG Mobile ESP', slug: 'pubg-esp', short_description: 'Player, bot, and loot overlays with clean visibility.', price_cents: 1900, currency: 'USDT', image_url: null, game: { name: 'PUBG', slug: 'pubg' } },
  { id: 'fortnite-pack', name: 'Fortnite Starter Pack', slug: 'fortnite-pack', short_description: 'Build, battle, and track every match with clarity.', price_cents: 2400, currency: 'USDT', image_url: null, game: { name: 'Fortnite', slug: 'fortnite' } },
  { id: 'hwid-spoofer', name: 'HWID Spoofer', slug: 'hwid-spoofer', short_description: 'Hardware protection for a clean, stable setup.', price_cents: 3500, currency: 'USDT', image_url: null, game: { name: 'Utility', slug: 'utility' } },
  { id: 'valorant-radar', name: 'Valorant Radar', slug: 'valorant-radar', short_description: 'Live radar intel and precise positional awareness.', price_cents: 2900, currency: 'USDT', image_url: null, game: { name: 'Valorant', slug: 'valorant' } },
];

const features = [
  { icon: ShieldCheck, title: 'Status transparency', text: 'Public status page with clear states so you know what is undetected, updating, testing, or unavailable before buying.' },
  { icon: Zap, title: 'Fast access', text: 'Once admin confirms your TRC20 payment, your key and download access appear in your account.' },
  { icon: BadgeCheck, title: 'Curated catalog', text: 'Clean product pages with features, options, gallery, requirements, and pricing in one place.' },
  { icon: Clock3, title: 'Active support', text: 'Need help with payment, setup, or access? Reach us through Discord and support channels.' },
  { icon: Cpu, title: 'Built for performance', text: 'A lightweight storefront focused on speed, clarity, and a smooth buying experience.' },
  { icon: Sparkles, title: 'Premium design', text: 'A polished dark-green interface inspired by modern SaaS blocks, tailored for ParnieStore.' },
];

const faqs = [
  { q: 'How does payment work?', a: 'Checkout creates a manual USDT TRC20 payment. Send payment to the provided address, submit your TXID, and admin confirms it after verification.' },
  { q: 'When do I get my key?', a: 'After admin confirms your payment, the system assigns an unused key and your order becomes paid/confirmed in My Account.' },
  { q: 'Where can I see product status?', a: 'Visit the Status page for live product states, notes, and recent history updates.' },
  { q: 'Do I need an account?', a: 'Yes. You need an approved customer account to checkout, access downloads, and view keys.' },
];

export default function HomePage() {
  const [games, setGames] = useState<Game[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch('/api/store/catalog', { cache: 'no-store' });
        const d = await r.json();
        if (r.ok) { setGames((d.games || []).slice(0, 4)); setProducts((d.products || []).slice(0, 4)); }
      } catch {}
    })();
  }, []);

  const displayGames = games.length ? games : gameFallback;
  const displayProducts = (products.length ? products : featuredFallback).slice(0, 4);
  const featured = displayProducts[0];
  const sideProducts = displayProducts.slice(1, 4);

  return <StoreShell>
    {/* HERO */}
    <section className="relative overflow-hidden pt-14 pb-16 sm:pt-20 sm:pb-24">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-20 top-0 h-[420px] w-[420px] rounded-full bg-[#50e77f]/10 blur-[120px]" />
        <div className="absolute right-0 top-10 h-[360px] w-[360px] rounded-full bg-[#50e77f]/6 blur-[120px]" />
        <div className="absolute inset-0 grid-bg opacity-20" />
      </div>
      <div className="container relative">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.02fr] lg:gap-12">
          <div>
            <div className="badge mb-6"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#50e77f]" /> Trusted digital gaming store</div>
            <h1 className="max-w-2xl text-4xl font-black leading-[1.04] tracking-tight sm:text-5xl xl:text-[4.25rem]">
              Dominate with
              <span className="block text-[#50e77f]">premium products.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-[#cecece] sm:text-lg">Premium digital products, transparent live status, and fast account delivery after manual TRC20 confirmation.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/cheats" className="btn-primary !px-7 !py-4">Browse products <ArrowRight size={16} /></Link>
              <Link href="/status" className="btn-secondary !px-7 !py-4"><Activity size={16} /> Check status</Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#ababab]">
              {['Manual verification', 'Account delivery', 'Live status'].map(t => <span key={t} className="inline-flex items-center gap-2"><CheckCircle2 size={14} className="text-[#50e77f]" />{t}</span>)}
            </div>
            <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {stats.map(({ value, label, icon: Icon }) => (
                <div key={label} className="rounded-2xl border border-[#252525] bg-[#151515]/70 p-4 backdrop-blur">
                  <Icon size={15} className="text-[#50e77f]" />
                  <p className="mt-3 text-lg font-black text-white">{value}</p>
                  <p className="text-[11px] leading-4 text-[#cecece]">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative lg:justify-self-end lg:w-full lg:max-w-[560px]">
            <div className="absolute -inset-4 rounded-[32px] bg-gradient-to-b from-[#50e77f]/10 to-transparent blur-2xl" />
            <div className="surface relative overflow-hidden rounded-[28px] border-[#343434]">
              <div className="flex items-center justify-between gap-4 border-b border-[#252525] px-5 py-4">
                <div>
                  <p className="text-[10px] tracking-[.18em] text-[#78edaa]">FEATURED CATALOG</p>
                  <p className="mt-1 text-[13px] tracking-[.03em] text-[#cecece]">READY PICKS FROM THE STORE</p>
                </div>
                <Link href="/cheats" className="inline-flex items-center gap-1 text-[11px] tracking-[.08em] text-[#78edaa] hover:underline">VIEW ALL <ChevronRight size={14} /></Link>
              </div>

              <Link href={'/cheats/' + (featured.game?.slug || 'product') + '/' + featured.slug} className="group block p-4">
                <div className="overflow-hidden rounded-2xl border border-[#252525] bg-[#101010]">
                  <div className="relative h-[180px] overflow-hidden bg-[#202020] sm:h-[210px]">
                    {featured.image_url ? <img src={featured.image_url} alt={featured.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" /> : <div className="grid h-full place-items-center bg-[radial-gradient(circle_at_top,rgba(80,231,127,.12),transparent_55%),#181818]"><Sparkles size={34} className="text-[#343434]" /></div>}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#101010] via-transparent to-transparent" />
                    <div className="absolute left-3 top-3 flex gap-2">
                      <span className="rounded-full border border-[#50e77f]/25 bg-black/45 px-3 py-1 text-[10px] tracking-[.14em] text-[#78edaa] backdrop-blur">{(featured.game?.name || 'PRODUCT').toUpperCase()}</span>
                      <span className="rounded-full bg-[#50e77f] px-3 py-1 text-[10px] tracking-[.12em] text-[#04120b]">FEATURED</span>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-end justify-between gap-4">
                      <div className="min-w-0">
                        <h3 className="truncate text-2xl tracking-[.03em] text-white">{featured.name}</h3>
                        <p className="mt-1 line-clamp-1 text-[12px] tracking-[.03em] text-[#ababab]">{featured.short_description || 'Premium digital product.'}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-2xl tracking-[.03em] text-white">{(featured.price_cents / 100).toFixed(2)}</p>
                        <p className="text-[10px] tracking-[.12em] text-[#78edaa]">{featured.currency}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>

              <div className="grid gap-2 px-4 pb-4">
                {sideProducts.map((p) => (
                  <Link key={p.id} href={'/cheats/' + (p.game?.slug || 'product') + '/' + p.slug} className="group flex items-center gap-3 rounded-xl border border-[#252525] bg-[#151515] p-3 transition hover:border-[#50e77f]/35">
                    <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-[#252525] bg-[#202020]">
                      {p.image_url ? <img src={p.image_url} alt={p.name} className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center"><Sparkles size={14} className="text-[#343434]" /></div>}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] tracking-[.14em] text-[#78edaa]">{(p.game?.name || 'PRODUCT').toUpperCase()}</p>
                      <p className="truncate text-sm tracking-[.03em] text-white">{p.name}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm tracking-[.03em] text-[#f5f5f7]">{(p.price_cents / 100).toFixed(2)}</p>
                      <p className="text-[10px] text-[#ababab]">{p.currency}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    {/* SUPPORTED GAMES */}
    <section className="section-pad border-y border-[#252525] bg-[#0a0a0a]/40 !py-20">
      <div className="container">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SectionEyebrow>Supported games</SectionEyebrow>
            <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Browse by <span className="text-[#50e77f]">game.</span></h2>
          </div>
          <Link href="/cheats" className="inline-flex items-center gap-2 text-sm font-semibold text-[#ababab] transition hover:text-[#50e77f]">All products <ArrowRight size={15} /></Link>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {displayGames.map((g) => (
            <Link key={g.id} href={g.slug === '#' ? '/cheats' : '/cheats?game=' + g.slug} className="group flex items-center gap-4 rounded-2xl border border-[#252525] bg-[#151515]/70 p-4 transition hover:border-[#50e77f]/35 hover:bg-[#151515]">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#252525] bg-[#202020]">
                {g.image_url ? <img src={g.image_url} alt={g.name} className="h-full w-full object-contain p-1.5" /> : <div className="grid h-full place-items-center"><Gamepad2 size={20} className="text-[#343434]" /></div>}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-bold text-white">{g.name}</p>
                <p className="mt-0.5 text-xs text-[#ababab]">View products</p>
              </div>
              <ArrowRight size={16} className="shrink-0 text-[#343434] transition group-hover:translate-x-0.5 group-hover:text-[#50e77f]" />
            </Link>
          ))}
        </div>
      </div>
    </section>

    {/* FEATURED PRODUCTS */}
    <section className="section-pad">
      <div className="container">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SectionEyebrow>Featured products</SectionEyebrow>
            <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-5xl">Popular <span className="text-[#50e77f]">picks.</span></h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-[#cecece]">Hand-picked products with clear pricing, details, and status visibility.</p>
          </div>
          <Link href="/cheats" className="btn-secondary !px-5 !py-3">View catalog <ChevronRight size={15} /></Link>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {displayProducts.map((p, i) => (
            <Link key={p.id} href={'/cheats/' + (p.game?.slug || 'product') + '/' + p.slug} className="group surface flex flex-col overflow-hidden rounded-[28px] transition duration-300 hover:-translate-y-1 hover:border-[#50e77f]/35 hover:shadow-[0_20px_50px_rgba(0,0,0,.35)]">
              <div className="relative aspect-[4/3] overflow-hidden bg-[#202020]">
                {p.image_url ? <img src={p.image_url} alt={p.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" /> : <div className="grid h-full place-items-center bg-[radial-gradient(circle_at_top,rgba(80,231,127,.1),transparent_55%),#181818]"><Sparkles size={30} className="text-[#343434]" /></div>}
                <div className="absolute inset-0 bg-gradient-to-t from-[#151515] via-transparent to-transparent opacity-80" />
                <div className="absolute left-4 top-4 flex gap-2">
                  <span className="rounded-full border border-[#50e77f]/25 bg-[#050505]/70 px-3 py-1 text-[10px] font-bold uppercase tracking-[.14em] text-[#78edaa] backdrop-blur">{p.game?.name || 'Product'}</span>
                  {i === 0 && <span className="rounded-full bg-[#50e77f] px-3 py-1 text-[10px] font-bold uppercase tracking-[.12em] text-[#04120b]">Top pick</span>}
                </div>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-lg font-bold leading-snug text-white">{p.name}</h3>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#ababab]">{p.short_description || 'Premium digital product with clear details and secure checkout.'}</p>
                <div className="mt-auto pt-5">
                  <div className="mb-4 flex items-end justify-between">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#ababab]">Starting at</p>
                      <p className="mt-1 text-2xl font-black text-white">{(p.price_cents / 100).toFixed(2)} <span className="text-xs font-bold text-[#78edaa]">{p.currency}</span></p>
                    </div>
                    <span className="grid h-10 w-10 place-items-center rounded-xl border border-[#343434] text-[#cecece] transition group-hover:border-[#50e77f]/40 group-hover:bg-[#50e77f]/10 group-hover:text-[#78edaa]"><ArrowRight size={16} /></span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>

    {/* FEATURES */}
    <section className="section-pad border-y border-[#252525] bg-[#050505]/50">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center"><SectionEyebrow>Why ParnieStore</SectionEyebrow><h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Built for a <span className="text-[#50e77f]">better experience.</span></h2><p className="mt-4 text-sm leading-7 text-[#cecece]">Everything you need in a modern digital gaming storefront - clean, transparent, and reliable.</p></div>
        <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} className="surface surface-hover rounded-2xl p-6">
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#50e77f]/10 text-[#50e77f]"><Icon size={22} /></div>
              <h3 className="mt-5 text-lg font-bold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-7 text-[#cecece]">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* FAQ + CTA */}
    <section className="section-pad">
      <div className="container grid gap-8 lg:grid-cols-[1fr_.9fr]">
        <div>
          <SectionEyebrow>FAQ</SectionEyebrow>
          <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Questions, <span className="text-[#50e77f]">answered.</span></h2>
          <div className="mt-8 space-y-3">
            {faqs.map((f, i) => (
              <div key={f.q} className="surface overflow-hidden rounded-2xl">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left">
                  <span className="font-semibold text-white">{f.q}</span>
                  <ChevronRight size={16} className={`shrink-0 text-[#50e77f] transition ${openFaq === i ? 'rotate-90' : ''}`} />
                </button>
                {openFaq === i && <div className="border-t border-[#252525] px-6 py-5 text-sm leading-7 text-[#cecece]">{f.a}</div>}
              </div>
            ))}
          </div>
        </div>
        <div className="surface green-glow flex flex-col justify-center rounded-[28px] p-8 sm:p-10">
          <p className="text-[11px] font-bold uppercase tracking-[.22em] text-[#50e77f]">Ready to start?</p>
          <h3 className="mt-4 text-3xl font-black tracking-tight text-white">Get access to premium products today.</h3>
          <p className="mt-4 text-sm leading-7 text-[#cecece]">Browse the catalog, check live status, and complete secure manual TRC20 checkout. Your keys appear in your account after confirmation.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/cheats" className="btn-primary">Browse products <ArrowRight size={15} /></Link>
            <Link href="/support" className="btn-secondary">Contact support</Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 text-xs text-[#cecece]">
            <div className="rounded-xl border border-[#252525] bg-[#0c0c0c] p-4"><ShieldCheck size={16} className="text-[#50e77f]" /><p className="mt-2 font-semibold text-white">Manual verification</p><p className="mt-1">Admin confirms TRC20 payments.</p></div>
            <div className="rounded-xl border border-[#252525] bg-[#0c0c0c] p-4"><Zap size={16} className="text-[#50e77f]" /><p className="mt-2 font-semibold text-white">Fast delivery</p><p className="mt-1">Keys after confirmation.</p></div>
          </div>
        </div>
      </div>
    </section>
  </StoreShell>;
}
