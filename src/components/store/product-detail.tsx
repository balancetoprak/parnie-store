'use client';

import Link from 'next/link';
import { useState } from 'react';
import { StoreShell, SectionEyebrow } from '@/components/store-shell';
import { CheckCircle2, ShieldCheck, ChevronRight, ArrowRight, Activity, Headphones, Crosshair, Eye, Radar, Settings2, Zap, Cpu, Sparkles, Monitor, CircleDot, BadgeCheck, PackageCheck } from 'lucide-react';
import AddToCart from '@/components/store/add-to-cart';

type FeatureGroup = { title?: string; description?: string; items?: string[] };
type PurchaseOption = { id: string; label: string; price_cents: number };
type ProductDetailProps = {
  game: { id: string; name: string; slug: string };
  product: {
    id: string; name: string; slug: string; short_description: string | null; description: string | null;
    image_url: string | null; gallery_urls?: string[] | null; price_cents: number; currency: string;
    feature_groups?: unknown; purchase_options?: unknown; system_requirements?: unknown;
  };
};

const featureIcon = (title: string) => {
  const v = title.toLowerCase();
  if (/aim|target|combat/.test(v)) return Crosshair;
  if (/esp|visual|player|wall/.test(v)) return Eye;
  if (/radar|map/.test(v)) return Radar;
  if (/setting|misc|config/.test(v)) return Settings2;
  if (/performance|optim|speed/.test(v)) return Zap;
  if (/system|security|protect/.test(v)) return Cpu;
  return Sparkles;
};

function normalizeFeatures(raw: unknown): FeatureGroup[] {
  if (Array.isArray(raw)) return raw.filter(Boolean) as FeatureGroup[];
  if (raw && typeof raw === 'object') return Object.entries(raw as Record<string, unknown>).map(([title, value]) => {
    if (Array.isArray(value)) return { title, items: value.map(String) };
    if (value && typeof value === 'object') { const v = value as any; return { title, description: v.description, items: Array.isArray(v.items) ? v.items.map(String) : [] }; }
    return { title, items: [String(value)] };
  });
  return [];
}
function normalizeOptions(raw: unknown, base: number): PurchaseOption[] {
  if (Array.isArray(raw)) return raw.map((o: any, i) => ({ id: String(o.id || i), label: String(o.label || o.name || 'Option'), price_cents: Number(o.price_cents || o.priceCents || base) })).filter(o => o.label);
  return [];
}
function normalizeReqs(raw: unknown): { label: string; value: string }[] {
  if (Array.isArray(raw)) return raw.map((r: any) => ({ label: String(r.label || r.name || ''), value: String(r.value || r.text || '') })).filter(r => r.label || r.value);
  if (raw && typeof raw === 'object') return Object.entries(raw as Record<string, unknown>).map(([label, value]) => ({ label, value: String(value) }));
  return [];
}

export default function ProductDetail({ game, product }: ProductDetailProps) {
  const features = normalizeFeatures(product.feature_groups);
  const options = normalizeOptions(product.purchase_options, product.price_cents);
  const reqs = normalizeReqs(product.system_requirements);
  const gallery = [product.image_url, ...(product.gallery_urls || [])].filter(Boolean) as string[];
  const [activeImg, setActiveImg] = useState(0);

  return <StoreShell>
    <section className="border-b border-[#252525] bg-[#050505]">
      <div className="container py-5">
        <div className="flex flex-wrap items-center gap-2 text-[11px] tracking-[.12em] text-[#ababab]">
          <Link href="/cheats" className="hover:text-[#50e77f]">PRODUCTS</Link>
          <ChevronRight size={12} />
          <Link href={`/cheats?game=${game.slug}`} className="hover:text-[#50e77f]">{game.name.toUpperCase()}</Link>
          <ChevronRight size={12} />
          <span className="text-[#f5f5f7]">{product.name.toUpperCase()}</span>
        </div>
      </div>
    </section>

    <section className="section-pad !pt-10">
      <div className="container">
        <div className="grid gap-8 xl:grid-cols-[1.1fr_.9fr] xl:gap-10">
          {/* Left: media + details */}
          <div className="min-w-0">
            <div className="surface overflow-hidden rounded-[28px] border-[#343434]">
              <div className="relative aspect-[16/10] overflow-hidden bg-[#0c0c0c]">
                {gallery[activeImg] ? <img src={gallery[activeImg]} alt={product.name} className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center bg-[radial-gradient(circle_at_top,rgba(80,231,127,.1),transparent_55%),#181818]"><Sparkles size={52} className="text-[#343434]" /></div>}
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/45 to-transparent" />
                <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-[#50e77f]/25 bg-black/45 px-3 py-1.5 text-[10px] tracking-[.14em] text-[#78edaa] backdrop-blur">
                  <CircleDot size={12} /> {game.name.toUpperCase()}
                </div>
              </div>
              {gallery.length > 1 && <div className="flex gap-2 overflow-x-auto border-t border-[#252525] p-3">
                {gallery.map((src, i) => (
                  <button key={src + i} onClick={() => setActiveImg(i)} className={`h-16 w-24 shrink-0 overflow-hidden rounded-xl border transition ${i === activeImg ? 'border-[#50e77f] shadow-[0_0_0_1px_rgba(80,231,127,.35)]' : 'border-[#343434] opacity-65 hover:opacity-100'}`}>
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>}
            </div>

            {product.description && <div className="surface mt-6 rounded-[24px] p-6 sm:p-7">
              <SectionEyebrow>Overview</SectionEyebrow>
              <h2 className="mt-3 text-3xl tracking-[.03em] text-white">PRODUCT <span className="text-[#50e77f]">DETAILS.</span></h2>
              <p className="mt-4 max-w-3xl text-[15px] leading-8 tracking-[.02em] text-[#cecece] whitespace-pre-line">{product.description}</p>
            </div>}

            {features.length > 0 && <div className="mt-8">
              <SectionEyebrow>Features</SectionEyebrow>
              <h2 className="mt-3 text-3xl tracking-[.03em] text-white sm:text-4xl">WHAT&apos;S <span className="text-[#50e77f]">INCLUDED.</span></h2>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {features.map((group, gi) => { const Icon = featureIcon(group.title || ''); return (
                  <div key={gi} className="surface rounded-[24px] p-5 sm:p-6">
                    <div className="flex items-center gap-3">
                      <div className="grid h-11 w-11 place-items-center rounded-xl border border-[#50e77f]/20 bg-[#50e77f]/10 text-[#50e77f]"><Icon size={18} /></div>
                      <div>
                        <h3 className="text-xl tracking-[.03em] text-white">{(group.title || 'Features').toUpperCase()}</h3>
                        {group.description && <p className="text-[11px] tracking-[.08em] text-[#ababab]">{group.description}</p>}
                      </div>
                    </div>
                    {!!group.items?.length && <ul className="mt-5 space-y-2.5">
                      {group.items.map((item, ii) => <li key={ii} className="flex items-start gap-3 text-[14px] tracking-[.02em] text-[#f5f5f7]"><CheckCircle2 size={15} className="mt-0.5 shrink-0 text-[#50e77f]" /><span>{item}</span></li>)}
                    </ul>}
                  </div>
                ); })}
              </div>
            </div>}

            {reqs.length > 0 && <div className="mt-8">
              <SectionEyebrow>Requirements</SectionEyebrow>
              <h2 className="mt-3 text-3xl tracking-[.03em] text-white">SYSTEM <span className="text-[#50e77f]">REQUIREMENTS.</span></h2>
              <div className="surface mt-6 overflow-hidden rounded-[24px]">
                {reqs.map((r, i) => (
                  <div key={i} className={`flex items-start justify-between gap-4 px-5 py-4 text-[14px] ${i ? 'border-t border-[#252525]' : ''}`}>
                    <span className="tracking-[.08em] text-[#ababab]">{r.label.toUpperCase()}</span>
                    <span className="text-right tracking-[.02em] text-[#f5f5f7]">{r.value}</span>
                  </div>
                ))}
              </div>
            </div>}
          </div>

          {/* Right: buy box */}
          <aside className="xl:sticky xl:top-24 xl:self-start">
            <div className="surface green-glow rounded-[28px] border-[#343434] p-6 sm:p-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="badge"><CircleDot size={12} /> {game.name}</span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#343434] bg-[#0c0c0c] px-3 py-1 text-[10px] tracking-[.12em] text-[#cecece]"><BadgeCheck size={12} className="text-[#50e77f]" /> VERIFIED CHECKOUT</span>
              </div>
              <h1 className="mt-5 text-4xl leading-[.95] tracking-[.03em] text-white sm:text-5xl">{product.name}</h1>
              <p className="mt-4 text-[15px] leading-7 tracking-[.02em] text-[#cecece]">{product.short_description || 'Premium digital product with clear details and secure manual checkout.'}</p>

              <div className="mt-6 rounded-2xl border border-[#252525] bg-[#0c0c0c]/70 p-4 sm:p-5">
                <AddToCart productId={product.id} options={options} basePrice={product.price_cents} currency={product.currency} />
              </div>

              <div className="mt-6 grid gap-3 text-[13px] tracking-[.02em]">
                <div className="flex items-center gap-3 rounded-xl border border-[#252525] bg-[#101010] px-4 py-3 text-[#f5f5f7]"><ShieldCheck size={16} className="shrink-0 text-[#50e77f]" /> MANUAL ADMIN-VERIFIED TRC20 PAYMENT</div>
                <div className="flex items-center gap-3 rounded-xl border border-[#252525] bg-[#101010] px-4 py-3 text-[#f5f5f7]"><PackageCheck size={16} className="shrink-0 text-[#50e77f]" /> KEYS DELIVERED TO YOUR ACCOUNT AFTER CONFIRMATION</div>
                <Link href="/status" className="flex items-center justify-between gap-3 rounded-xl border border-[#252525] bg-[#101010] px-4 py-3 text-[#f5f5f7] transition hover:border-[#50e77f]/35"><span className="flex items-center gap-3"><Activity size={16} className="text-[#50e77f]" /> CHECK LIVE PRODUCT STATUS</span><ArrowRight size={14} className="text-[#ababab]" /></Link>
              </div>
            </div>

            <div className="surface mt-4 rounded-[24px] p-5">
              <div className="flex items-start gap-3">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#50e77f]/10 text-[#50e77f]"><Headphones size={18} /></div>
                <div>
                  <p className="text-lg tracking-[.03em] text-white">NEED HELP BEFORE BUYING?</p>
                  <p className="mt-1 text-[13px] leading-6 tracking-[.02em] text-[#cecece]">Check status, read guides, or contact support on Discord.</p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Link href="/status" className="btn-secondary !py-3 !text-[12px]"><Activity size={14} /> STATUS</Link>
                <Link href="/support" className="btn-secondary !py-3 !text-[12px]"><Headphones size={14} /> SUPPORT</Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  </StoreShell>;
}
