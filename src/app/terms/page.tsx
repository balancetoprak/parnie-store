import { StoreShell, SectionEyebrow } from '@/components/store-shell';
import Link from 'next/link';

export const metadata = { title: 'Terms of Service' };

export default function TermsPage() {
  return <StoreShell>
    <section className="border-b border-[#252525] py-16 sm:py-20">
      <div className="container max-w-4xl">
        <SectionEyebrow>Legal</SectionEyebrow>
        <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">Terms of <span className="text-[#50e77f]">Service</span></h1>
        <p className="mt-4 text-sm text-[#cecece]">Template for review — replace bracketed details and have these terms checked before launch.</p>
      </div>
    </section>
    <section className="section-pad !pt-10">
      <div className="container max-w-4xl">
        <div className="surface space-y-8 rounded-[28px] p-7 text-sm leading-7 text-[#cecece] sm:p-10">
          <section><h2 className="text-lg font-bold text-white">1. Store operator</h2><p className="mt-2">This store is operated by [LEGAL ENTITY NAME] (&quot;ParnieStore&quot;, &quot;we&quot;). Contact: [SUPPORT EMAIL / CONTACT URL].</p></section>
          <section><h2 className="text-lg font-bold text-white">2. Accounts</h2><p className="mt-2">You must provide accurate information and keep your credentials secure. We may suspend accounts for fraud, abuse, or policy violations.</p></section>
          <section><h2 className="text-lg font-bold text-white">3. Digital products</h2><p className="mt-2">Products are digital goods/services. Availability, features, and compatibility may change. Review product details before purchasing.</p></section>
          <section><h2 className="text-lg font-bold text-white">4. Payments and access</h2><p className="mt-2">Access is provided after payment is confirmed according to the product delivery method. You are responsible for any taxes or network fees where applicable.</p></section>
          <section><h2 className="text-lg font-bold text-white">5. Acceptable use</h2><p className="mt-2">Do not misuse the store, attempt unauthorized access, redistribute purchased files unlawfully, or interfere with service operation.</p></section>
          <section><h2 className="text-lg font-bold text-white">6. Contact</h2><p className="mt-2">Questions? Visit <Link href="/support" className="text-[#50e77f] hover:underline">Support</Link>.</p></section>
        </div>
      </div>
    </section>
  </StoreShell>;
}
