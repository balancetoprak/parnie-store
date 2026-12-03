import Link from 'next/link';
import { StoreShell, SectionEyebrow } from '@/components/store-shell';
import { BookOpen, KeyRound, LifeBuoy, ShieldCheck, ArrowRight, ChevronDown } from 'lucide-react';

import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Guides',
  description: 'ParnieStore setup guides for orders, keys, downloads, and product status checks.',
  alternates: { canonical: '/guides' }, };

const steps = [
  { n: '01', title: 'Sign in to your account', text: 'Use the account you bought with. Your confirmed orders, keys, and available downloads are shown in My Account.', href: '/account', cta: 'My account' },
  { n: '02', title: 'Open your order details', text: 'Each confirmed order contains your key, delivery details, and any download or setup instructions attached to that product.', href: '/account', cta: 'Orders & keys' },
  { n: '03', title: 'Check status before playing', text: 'Before using a product, check the Status page. If it is Updating, Testing, or Detected, wait for the safe status.', href: '/status', cta: 'Check status' },
];

const faqs = [
  { q: 'Where are my setup files?', a: 'Setup files and downloads appear in My Account when they are attached to your confirmed order and your account is approved.' },
  { q: 'I got my key but no download button.', a: 'Some products may not include a downloadable file. If you expected one, check your order details or contact support with your order ID.' },
  { q: 'The product is updating. Can I use it?', a: 'No. Wait until the Status page shows Undetected. Using a product while updating/testing/detected can be unsafe.' },
];

export default function GuidesPage() {
  return <StoreShell>
    <section className="relative overflow-hidden border-b border-[#252525] py-16 sm:py-20">
      <div className="pointer-events-none absolute inset-0"><div className="absolute left-1/2 top-0 h-[420px] w-[700px] -translate-x-1/2 rounded-full bg-[#50e77f]/8 blur-[100px]" /><div className="absolute inset-0 grid-bg opacity-20" /></div>
      <div className="container relative">
        <SectionEyebrow>Customer guides</SectionEyebrow>
        <h1 className="mt-4 max-w-4xl text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">Product setup <span className="text-[#50e77f]">guides.</span></h1>
        <p className="mt-5 max-w-2xl text-base leading-8 text-[#cecece]">Find setup instructions, keys, and downloads for your purchased products. Sign in to access your account delivery details.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/account" className="btn-primary !text-white">My account <ArrowRight size={15} /></Link>
          <Link href="/support" className="btn-secondary">Contact support</Link>
        </div>
      </div>
    </section>

    <section className="section-pad !pt-10">
      <div className="container">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="surface rounded-[24px] p-6"><div className="grid h-12 w-12 place-items-center rounded-xl bg-[#50e77f]/10 text-[#50e77f]"><KeyRound size={22} /></div><h2 className="mt-5 text-xl font-bold text-white">Orders &amp; keys</h2><p className="mt-2 text-sm leading-7 text-[#cecece]">Confirmed orders show your assigned key and delivery details in My Account.</p></div>
          <div className="surface rounded-[24px] p-6"><div className="grid h-12 w-12 place-items-center rounded-xl bg-[#50e77f]/10 text-[#50e77f]"><BookOpen size={22} /></div><h2 className="mt-5 text-xl font-bold text-white">Downloads &amp; setup</h2><p className="mt-2 text-sm leading-7 text-[#cecece]">When a product includes files or instructions, they are available with your order.</p></div>
          <div className="surface rounded-[24px] p-6"><div className="grid h-12 w-12 place-items-center rounded-xl bg-[#50e77f]/10 text-[#50e77f]"><ShieldCheck size={22} /></div><h2 className="mt-5 text-xl font-bold text-white">Status first</h2><p className="mt-2 text-sm leading-7 text-[#cecece]">Always check the live status page before using a product.</p></div>
        </div>

        <div className="mt-14">
          <SectionEyebrow>How it works</SectionEyebrow>
          <h2 className="mt-3 text-3xl font-black tracking-tight">Find your <span className="text-[#50e77f]">setup.</span></h2>
          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            {steps.map(s => (
              <div key={s.n} className="surface flex flex-col rounded-[24px] p-6">
                <span className="text-xs font-black tracking-[.2em] text-[#50e77f]">{s.n}</span>
                <h3 className="mt-4 text-xl font-bold text-white">{s.title}</h3>
                <p className="mt-3 flex-1 text-sm leading-7 text-[#cecece]">{s.text}</p>
                <Link href={s.href} className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#50e77f] hover:underline">{s.cta} <ArrowRight size={14} /></Link>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-[1fr_.9fr]">
          <div>
            <SectionEyebrow>FAQ</SectionEyebrow>
            <h2 className="mt-3 text-3xl font-black tracking-tight">Common <span className="text-[#50e77f]">questions.</span></h2>
            <div className="mt-8 space-y-3">
              {faqs.map(f => <details key={f.q} className="surface group rounded-2xl">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 font-semibold text-white">{f.q}<ChevronDown size={16} className="shrink-0 text-[#50e77f] transition group-open:rotate-180" /></summary>
                <div className="border-t border-[#252525] px-6 py-5 text-sm leading-7 text-[#cecece]">{f.a}</div>
              </details>)}
            </div>
          </div>
          <div className="surface rounded-[24px] p-7">
            <div className="flex items-center gap-3 text-[#50e77f]"><LifeBuoy size={20} /><h3 className="text-lg font-bold text-white">Still stuck?</h3></div>
            <p className="mt-4 text-sm leading-7 text-[#cecece]">If you can't find your key, download, or setup instructions, contact support with your username, order ID, and product name.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/support" className="btn-primary !text-white">Support</Link>
              <Link href="/status" className="btn-secondary">Status</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  </StoreShell>;
}
