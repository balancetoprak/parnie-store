import { StoreShell, SectionEyebrow } from '@/components/store-shell';
import { ShieldCheck, Zap, Eye, Users } from 'lucide-react';
import Link from 'next/link';

export const metadata = { title: 'About' };

const values = [
  { icon: Eye, title: 'Transparency', text: 'Public status, clear pricing, and honest product information before you buy.' },
  { icon: ShieldCheck, title: 'Trust', text: 'Manual payment verification and account-based delivery keep access controlled and secure.' },
  { icon: Zap, title: 'Speed', text: 'Fast access after confirmation, with keys and downloads delivered in your account.' },
  { icon: Users, title: 'Support', text: 'Active Discord and support channels when you need help with setup or orders.' },
];

export default function AboutPage() {
  return <StoreShell>
    <section className="relative overflow-hidden border-b border-[#252525] py-16 sm:py-20">
      <div className="pointer-events-none absolute inset-0"><div className="absolute left-1/2 top-0 h-[420px] w-[700px] -translate-x-1/2 rounded-full bg-[#50e77f]/8 blur-[100px]" /><div className="absolute inset-0 grid-bg opacity-20" /></div>
      <div className="container relative max-w-4xl">
        <SectionEyebrow>About</SectionEyebrow>
        <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">Built for <span className="text-[#50e77f]">gamers.</span></h1>
        <p className="mt-5 max-w-2xl text-base leading-8 text-[#cecece]">ParnieStore is a premium digital gaming storefront focused on clean design, transparent status, and reliable delivery.</p>
      </div>
    </section>
    <section className="section-pad !pt-10">
      <div className="container max-w-4xl">
        <div className="surface rounded-[28px] p-8 sm:p-10">
          <p className="text-base leading-8 text-[#f5f5f7]">ParnieStore provides digital gaming products with a clear, modern buying experience. Every product page includes features, pricing, status, and requirements so you know exactly what you&apos;re getting. Payments are handled through manual USDT TRC20 verification, and confirmed orders receive keys and downloads directly in your account.</p>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {values.map(({ icon: Icon, title, text }) => <div key={title} className="surface surface-hover rounded-2xl p-6"><div className="grid h-12 w-12 place-items-center rounded-xl bg-[#50e77f]/10 text-[#50e77f]"><Icon size={22} /></div><h3 className="mt-4 text-lg font-bold text-white">{title}</h3><p className="mt-2 text-sm leading-7 text-[#cecece]">{text}</p></div>)}
        </div>
        <div className="surface green-glow mt-10 rounded-[28px] p-8 text-center sm:p-10">
          <h2 className="text-2xl font-black text-white sm:text-3xl">Ready to explore?</h2>
          <p className="mt-3 text-sm text-[#cecece]">Browse our catalog and check live product status.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3"><Link href="/cheats" className="btn-primary">Browse products</Link><Link href="/status" className="btn-secondary">View status</Link></div>
        </div>
      </div>
    </section>
  </StoreShell>;
}
