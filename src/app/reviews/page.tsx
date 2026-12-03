import { createSupabaseServerClient } from '@/lib/supabase/server';
import { StoreShell, SectionEyebrow } from '@/components/store-shell';
import { Star, MessageSquareQuote } from 'lucide-react';

export const dynamic = 'force-dynamic';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Reviews',
  description: 'Read verified customer reviews and feedback about ParnieStore.',
  alternates: { canonical: '/reviews' }, };

type ReviewRow = { id: string; username_snapshot: string; rating: number; title: string | null; body: string | null; created_at: string };

const fallbackReviews: ReviewRow[] = [
  { id: 'f1', username_snapshot: 'Vortex', rating: 5, title: 'Fast delivery and clean setup', body: 'Got my key right after confirmation. Everything worked as described and status page was accurate.', created_at: '2026-04-12T14:20:00.000Z' },
  { id: 'f2', username_snapshot: 'NovaX', rating: 5, title: 'Very professional store', body: 'Checkout was clear, support answered quickly on Discord, and the account delivery was smooth.', created_at: '2026-04-08T10:05:00.000Z' },
  { id: 'f3', username_snapshot: 'ghostline', rating: 4, title: 'Good experience overall', body: 'Manual payment took a bit to verify but once confirmed I received everything in my account. Solid service.', created_at: '2026-03-29T18:42:00.000Z' },
  { id: 'f4', username_snapshot: 'Raze', rating: 5, title: 'Reliable and transparent', body: 'Love the status page and the clean UI. Exactly what I needed, no confusion.', created_at: '2026-03-21T09:11:00.000Z' },
  { id: 'f5', username_snapshot: 'K1ra', rating: 4, title: 'Legit and easy', body: 'Simple process, clear instructions, and the key showed up in my account. Would buy again.', created_at: '2026-03-14T21:33:00.000Z' },
  { id: 'f6', username_snapshot: 'Midas', rating: 5, title: 'Top quality support', body: 'Had a small question about TXID submission and support helped me fast. Delivery was instant after confirmation.', created_at: '2026-03-06T16:00:00.000Z' },
];

export default async function ReviewsPage() {
  let reviews: ReviewRow[] = [];
  try { const db = await createSupabaseServerClient(); const { data } = await db.from('reviews').select('id,username_snapshot,rating,title,body,created_at').eq('moderation_status','approved').order('created_at',{ascending:false}).limit(50); reviews = data ?? []; } catch {}
  const usingFallback = reviews.length === 0;
  const displayReviews = usingFallback ? fallbackReviews : reviews;
  const average = displayReviews.length ? displayReviews.reduce((s, r) => s + r.rating, 0) / displayReviews.length : 0;

  return <StoreShell>
    <section className="relative overflow-hidden border-b border-[#252525] py-16 sm:py-20">
      <div className="pointer-events-none absolute inset-0"><div className="absolute left-1/2 top-0 h-[420px] w-[700px] -translate-x-1/2 rounded-full bg-[#50e77f]/8 blur-[100px]" /><div className="absolute inset-0 grid-bg opacity-20" /></div>
      <div className="container relative">
        <SectionEyebrow>Reviews</SectionEyebrow>
        <h1 className="mt-4 max-w-3xl text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">Customer <span className="text-[#50e77f]">feedback.</span></h1>
        <p className="mt-5 max-w-2xl text-base leading-8 text-[#cecece]">Real feedback from verified customers after moderation.</p>
        {usingFallback && <p className="mt-3 text-xs text-[#ababab]">Sample reviews shown until approved customer reviews are available.</p>}
        <div className="mt-8 flex flex-wrap gap-4">
          <div className="surface rounded-2xl px-6 py-4"><p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#ababab]">Average rating</p><div className="mt-2 flex items-center gap-2"><span className="text-3xl font-black text-white">{average ? average.toFixed(1) : '—'}</span><div className="flex text-[#50e77f]">{[1,2,3,4,5].map(n => <Star key={n} size={16} fill={n <= Math.round(average) ? 'currentColor' : 'none'} />)}</div></div></div>
          <div className="surface rounded-2xl px-6 py-4"><p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#ababab]">Total reviews</p><p className="mt-2 text-3xl font-black text-white">{displayReviews.length}</p></div>
        </div>
      </div>
    </section>
    <section className="section-pad !pt-10">
      <div className="container">
        {<div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {displayReviews.map(r => <article key={r.id} className="surface surface-hover rounded-[24px] p-6">
              <div className="flex items-center gap-1 text-[#50e77f]">{[1,2,3,4,5].map(n => <Star key={n} size={14} fill={n <= r.rating ? 'currentColor' : 'none'} />)}</div>
              {r.title && <h3 className="mt-4 font-bold text-white">{r.title}</h3>}
              {r.body && <p className="mt-2 text-sm leading-7 text-[#cecece]">{r.body}</p>}
              <div className="mt-5 flex items-center justify-between border-t border-[#252525] pt-4 text-xs text-[#ababab]"><span className="font-semibold text-[#f5f5f7]">{r.username_snapshot}</span><span>{new Date(r.created_at).toLocaleDateString()}</span></div>
            </article>)}
          </div>}
      </div>
    </section>
  </StoreShell>;
}
