import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseServiceClient } from '@/lib/supabase/admin';
import CartCryptoCheckout from './CartCryptoCheckout';
import { StoreShell, SectionEyebrow } from '@/components/store-shell';
export const dynamic = 'force-dynamic';

export default async function CheckoutPage() {
  let auth; try { auth = await createSupabaseServerClient(); } catch { redirect('/account/login?next=/checkout'); }
  const { data: { user } } = await auth.auth.getUser(); if (!user || user.app_metadata?.role !== 'customer') redirect('/account/login?next=/checkout');
  const db = createSupabaseServiceClient(); const { data: profile } = await db.from('profiles').select('approval_status').eq('id', user.id).maybeSingle(); if (profile?.approval_status !== 'approved') redirect('/account/login?pending=1');

  return <StoreShell>
    <section className="section-pad !pt-12">
      <div className="container max-w-3xl">
        <SectionEyebrow>Checkout</SectionEyebrow>
        <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">Secure <span className="text-[#50e77f]">checkout.</span></h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-[#cecece]">Your order is created from your cart. Product options, prices, and quantities are validated on the server before payment is created.</p>
        <div className="mt-10"><CartCryptoCheckout /></div>
        <p className="mt-6 text-center text-sm text-[#ababab]"><Link href="/cart" className="hover:text-[#50e77f]">← Back to cart</Link></p>
      </div>
    </section>
  </StoreShell>;
}
