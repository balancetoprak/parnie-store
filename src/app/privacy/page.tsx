import { StoreShell, SectionEyebrow } from '@/components/store-shell';
import Link from 'next/link';

export const metadata = { title: 'Privacy Policy' };

export default function PrivacyPage() {
  return <StoreShell>
    <section className="border-b border-[#252525] py-16 sm:py-20">
      <div className="container max-w-4xl">
        <SectionEyebrow>Legal</SectionEyebrow>
        <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">Privacy <span className="text-[#50e77f]">Policy</span></h1>
        <p className="mt-4 text-sm text-[#cecece]">Template for review — replace bracketed details and have this policy checked before launch.</p>
      </div>
    </section>
    <section className="section-pad !pt-10">
      <div className="container max-w-4xl">
        <div className="surface space-y-8 rounded-[28px] p-7 text-sm leading-7 text-[#cecece] sm:p-10">
          <section><h2 className="text-lg font-bold text-white">1. Data we collect</h2><p className="mt-2">We may collect account information, order details, support messages, and technical data needed to operate the store securely.</p></section>
          <section><h2 className="text-lg font-bold text-white">2. How we use data</h2><p className="mt-2">We use data to provide accounts, process orders, deliver digital products, prevent fraud, and provide customer support.</p></section>
          <section><h2 className="text-lg font-bold text-white">3. Sharing</h2><p className="mt-2">We may share necessary data with payment, hosting, database, and infrastructure providers used to run ParnieStore.</p></section>
          <section><h2 className="text-lg font-bold text-white">4. Security</h2><p className="mt-2">We take reasonable measures to protect data, but no online service can guarantee absolute security.</p></section>
          <section><h2 className="text-lg font-bold text-white">5. Contact</h2><p className="mt-2">For privacy questions, visit <Link href="/support" className="text-[#50e77f] hover:underline">Support</Link>.</p></section>
        </div>
      </div>
    </section>
  </StoreShell>;
}
