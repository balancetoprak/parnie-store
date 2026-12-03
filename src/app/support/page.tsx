import { StoreShell, SectionEyebrow } from '@/components/store-shell';
import { BookOpen, Clock3, LifeBuoy, MessageCircle, ShieldCheck, Wallet, ChevronDown, ArrowRight } from 'lucide-react';
import Link from 'next/link';

import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Support',
  description: 'Get help with ParnieStore orders, keys, manual TRC20 payments, and product setup.',
  alternates: { canonical: '/support' }, };
const discordUrl = process.env.NEXT_PUBLIC_DISCORD_URL || '/support';
const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || '';

const faqs = [
  { q: 'Where do I find my key and download?', a: 'After your order is confirmed, sign in to My Account. Your assigned key and download (when available) will appear in your order details.' },
  { q: 'My TRC20 payment was sent but I do not see access yet.', a: 'Manual TRC20 payments are verified by admin. Submit your TXID on the checkout/invoice page and wait for confirmation. Once confirmed, your key is assigned automatically.' },
  { q: 'My product is updating or testing. What should I do?', a: 'Check the Status page before playing. If a product is Updating or Testing, wait until it is marked Undetected. If it is Detected, do not use it until updated.' },
  { q: 'What should I include in a support ticket?', a: 'Include your account username, order ID, product name, TXID (for crypto payments), and a clear description of the issue. Screenshots help us resolve it faster.' },
];

export default function SupportPage() {
  return <StoreShell>
    <section className="relative overflow-hidden border-b border-[#252525] py-16 sm:py-20">
      <div className="pointer-events-none absolute inset-0"><div className="absolute left-1/2 top-0 h-[420px] w-[700px] -translate-x-1/2 rounded-full bg-[#50e77f]/8 blur-[100px]" /><div className="absolute inset-0 grid-bg opacity-20" /></div>
      <div className="container relative">
        <SectionEyebrow>Support</SectionEyebrow>
        <h1 className="mt-4 max-w-4xl text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">Product setup &amp; <span className="text-[#50e77f]">order support.</span></h1>
        <p className="mt-5 max-w-2xl text-base leading-8 text-[#cecece]">Get help choosing a product, finding your key, or following setup and order instructions.</p>
        <a href={discordUrl} target={discordUrl.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="group mt-8 inline-flex items-center gap-4 rounded-[20px] border border-[#343434] bg-[#151515] p-2 pr-6 transition hover:-translate-y-0.5 hover:border-[#5865F2]/50 hover:shadow-[0_16px_40px_rgba(88,101,242,.18)]">
          <span className="grid h-12 w-12 place-items-center rounded-[14px] bg-[#5865F2] text-[#5865F2] shadow-[inset_0_1px_0_rgba(255,255,255,.2)]">
            <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
              <path fill="#FFFFFF" d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03Z"/>
              <path fill="#5865F2" d="M8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z"/>
            </svg>
          </span>
          <span className="text-left">
            <span className="block text-[11px] font-semibold tracking-[.14em] text-[#ababab]">COMMUNITY SUPPORT</span>
            <span className="block text-2xl tracking-[.04em] text-white">JOIN THE DISCORD</span>
          </span>
          <ArrowRight size={16} className="ml-2 text-[#ababab] transition group-hover:translate-x-0.5 group-hover:text-white" />
        </a>
      </div>
    </section>

    <section className="section-pad !pt-10">
      <div className="container">
        <div className="grid gap-4 md:grid-cols-3">
          <Link href="/account" className="surface surface-hover group rounded-[24px] p-6">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#50e77f]/10 text-[#50e77f]"><Wallet size={22} /></div>
            <h2 className="mt-5 text-xl font-bold text-white">Orders &amp; keys</h2>
            <p className="mt-2 text-sm leading-7 text-[#cecece]">Find your order and check your delivery details.</p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#50e77f]">My account <ArrowRight size={14} className="transition group-hover:translate-x-0.5" /></span>
          </Link>
          <Link href="/guides" className="surface surface-hover group rounded-[24px] p-6">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#50e77f]/10 text-[#50e77f]"><BookOpen size={22} /></div>
            <h2 className="mt-5 text-xl font-bold text-white">Product setup</h2>
            <p className="mt-2 text-sm leading-7 text-[#cecece]">Open guides, downloads, and instructions for your purchased products.</p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#50e77f]">Setup guides <ArrowRight size={14} className="transition group-hover:translate-x-0.5" /></span>
          </Link>
          <Link href="/status" className="surface surface-hover group rounded-[24px] p-6">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#50e77f]/10 text-[#50e77f]"><ShieldCheck size={22} /></div>
            <h2 className="mt-5 text-xl font-bold text-white">Product status</h2>
            <p className="mt-2 text-sm leading-7 text-[#cecece]">Check the latest status before your next session.</p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#50e77f]">Check status <ArrowRight size={14} className="transition group-hover:translate-x-0.5" /></span>
          </Link>
        </div>

        <div className="mt-14 grid items-start gap-8 lg:grid-cols-[1fr_.9fr]">
          <div>
            <SectionEyebrow>FAQ</SectionEyebrow>
            <h2 className="mt-3 text-3xl font-black tracking-tight">Product, key &amp; <span className="text-[#50e77f]">order questions.</span></h2>
            <p className="mt-3 text-sm leading-7 text-[#cecece]">Find the next step for your product, key, or order.</p>
            <div className="mt-8 space-y-3">
              {faqs.map((f) => <details key={f.q} className="surface group rounded-2xl">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 font-semibold text-white">{f.q}<ChevronDown size={16} className="shrink-0 text-[#50e77f] transition group-open:rotate-180" /></summary>
                <div className="border-t border-[#252525] px-6 py-5 text-sm leading-7 text-[#cecece]">{f.a}</div>
              </details>)}
            </div>
          </div>

          <div className="space-y-4">
            <div className="surface rounded-[24px] p-6">
              <div className="flex items-center gap-3 text-[#50e77f]"><MessageCircle size={18} /><h3 className="font-bold text-white">Discord support</h3></div>
              <p className="mt-3 text-sm leading-7 text-[#cecece]">Fastest way to get help. Open a ticket or ask in the support channel.</p>
              <a href={discordUrl} target={discordUrl.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="mt-4 inline-flex text-sm font-bold text-[#50e77f] hover:underline">{discordUrl.startsWith('http') ? 'Join Discord' : 'Set NEXT_PUBLIC_DISCORD_URL'}</a>
            </div>
            <div className="surface rounded-[24px] p-6">
              <div className="flex items-center gap-3 text-[#50e77f]"><Clock3 size={18} /><h3 className="font-bold text-white">Before contacting us</h3></div>
              <ul className="mt-3 space-y-2 text-sm text-[#cecece]">
                <li className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#50e77f]" />Check the Status page for known issues.</li>
                <li className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#50e77f]" />Include your order ID / TXID in your message.</li>
                <li className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#50e77f]" />Use your account username.</li>
              </ul>
            </div>
            <div className="surface rounded-[24px] p-6">
              <div className="flex items-center gap-3 text-[#50e77f]"><LifeBuoy size={18} /><h3 className="font-bold text-white">Email</h3></div>
              <p className="mt-3 text-sm leading-7 text-[#cecece]">For account, billing, or order issues. Include your order ID and username.</p>
              {supportEmail ? <a href={`mailto:${supportEmail}`} className="mt-4 inline-flex text-sm font-bold text-[#50e77f] hover:underline">{supportEmail}</a> : <p className="mt-4 text-sm font-bold text-[#ababab]">Set NEXT_PUBLIC_SUPPORT_EMAIL</p>}
            </div>
          </div>
        </div>
      </div>
    </section>
  </StoreShell>;
}
