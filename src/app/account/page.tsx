'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Download, LoaderCircle, LogOut, PackageCheck, ShoppingBag, Star, UserRound, KeyRound, Clock3 } from 'lucide-react';
import { StoreShell, SectionEyebrow } from '@/components/store-shell';

type Order = { id: string; order_number?: string; status: string; created_at: string; paid_at: string | null; total_cents?: number; currency?: string; items: { id: string; product_id: string; product_name: string; quantity: number; unit_price_cents: number; license_key?: string | null; download_path?: string | null }[] };
type Review = { id: string; order_id: string; rating: number; title: string | null; body: string | null; moderation_status: string };
type Profile = { username?: string; approval_status?: string };

async function readJson(res: Response) { const text = await res.text(); try { return text ? JSON.parse(text) : {}; } catch { throw new Error('Unexpected server response. Please refresh.'); } }

export default function AccountPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewDraft, setReviewDraft] = useState<Record<string, { rating: number; title: string; body: string }>>({});
  const [busy, setBusy] = useState('');

  const load = useCallback(async () => {
    try {
      setLoading(true); setError('');
      const res = await fetch('/api/account/me', { cache: 'no-store', credentials: 'same-origin' });
      const data = await readJson(res);
      if (res.status === 401 || res.status === 403) { router.push('/account/login'); return; }
      if (!res.ok) throw new Error(data.error || 'Could not load account.');
      setProfile(data.profile); setOrders(data.orders || []); setReviews(data.reviews || []);
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not load account.'); }
    finally { setLoading(false); }
  }, [router]);
  useEffect(() => { load(); }, [load]);

  async function logout() { await fetch('/api/account/logout', { method: 'POST' }); router.push('/account/login'); router.refresh(); }
  async function downloadItem(orderId: string, productId: string) {
    setBusy(`${orderId}:${productId}`);
    try {
      const res = await fetch('/api/account/download', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId, productId }) });
      const data = await readJson(res); if (!res.ok) throw new Error(data.error || 'Download failed.');
      if (!data.url) throw new Error('Download link was not returned.');
      window.location.href = data.url;
    } catch (e) { setError(e instanceof Error ? e.message : 'Download failed.'); }
    finally { setBusy(''); }
  }
  async function submitReview(orderId: string) {
    const draft = reviewDraft[orderId] || { rating: 5, title: '', body: '' }; setBusy(`review:${orderId}`);
    try {
      const res = await fetch('/api/account/reviews', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId, ...draft }) });
      const data = await readJson(res); if (!res.ok) throw new Error(data.error || 'Could not submit review.');
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not submit review.'); }
    finally { setBusy(''); }
  }

  const paidOrders = orders.filter(o => o.status === 'paid' || o.status === 'confirmed').length;

  return <StoreShell>
    <section className="section-pad !pt-12">
      <div className="container">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div><SectionEyebrow>My account</SectionEyebrow><h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">Welcome, <span className="text-[#50e77f]">{profile?.username || 'customer'}</span>.</h1><p className="mt-3 text-sm text-[#cecece]">Manage your orders, keys, downloads, and reviews.</p></div>
          <button onClick={logout} className="btn-secondary !px-4 !py-2.5 !text-[12px] self-start"><LogOut size={14} /> Sign out</button>
        </div>

        {error && <p className="mt-6 rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-300">{error}</p>}
        {loading ? <div className="surface mt-10 rounded-[24px] p-12 text-center text-sm text-[#cecece]"><LoaderCircle className="mx-auto mb-3 animate-spin text-[#50e77f]" /> Loading account...</div> : <>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[{icon:UserRound,label:'Username',value:profile?.username||'Customer'},{icon:ShoppingBag,label:'Total orders',value:String(orders.length)},{icon:PackageCheck,label:'Paid orders',value:String(paidOrders)},{icon:Clock3,label:'Status',value:profile?.approval_status||'unknown',cap:true}].map(c => <div key={c.label} className="surface rounded-2xl p-5"><div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-xl bg-[#50e77f]/10 text-[#50e77f]"><c.icon size={19}/></div><div><p className="text-[11px] text-[#ababab]">{c.label}</p><p className={`font-bold text-white ${c.cap?'capitalize':''}`}>{c.value}</p></div></div></div>)}
          </div>

          <div className="mt-12">
            <h2 className="text-2xl font-black tracking-tight text-white">Order history</h2>
            <div className="mt-5 space-y-4">
              {orders.length === 0 && <div className="surface rounded-[24px] p-10 text-center text-sm text-[#cecece]">No orders yet. <Link href="/cheats" className="text-[#50e77f] hover:underline">Browse products</Link></div>}
              {orders.map(order => {
                const review = reviews.find(r => r.order_id === order.id);
                const draft = reviewDraft[order.id] || { rating: 5, title: '', body: '' };
                const isPaid = order.status === 'paid' || order.status === 'confirmed';
                return <article key={order.id} className="surface rounded-[24px] p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#ababab]">Order</p><p className="mt-1 font-bold text-white">{order.order_number || order.id.slice(0, 8)}</p><p className="mt-1 text-xs text-[#ababab]">{new Date(order.created_at).toLocaleString()}</p></div>
                    <span className={`rounded-full border px-3 py-1.5 text-[11px] font-bold capitalize ${isPaid ? 'border-[#343434] bg-[#50e77f]/10 text-[#78edaa]' : order.status === 'cancelled' ? 'border-red-400/20 bg-red-400/10 text-red-300' : 'border-amber-400/20 bg-amber-400/10 text-amber-300'}`}>{order.status}</span>
                  </div>
                  <div className="mt-5 space-y-3">{order.items.map(item => <div key={item.id} className="flex flex-col gap-3 rounded-xl border border-[#252525] bg-[#0c0c0c] p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div><p className="font-semibold text-white">{item.product_name}</p><p className="mt-1 text-xs text-[#ababab]">{(item.unit_price_cents / 100).toFixed(2)} {order.currency || 'EUR'}{item.license_key ? <span className="ml-2 inline-flex items-center gap-1 text-[#78edaa]"><KeyRound size={12}/> {item.license_key}</span> : null}</p></div>
                    {isPaid && item.download_path ? <button disabled={busy === `${order.id}:${item.product_id}`} onClick={() => downloadItem(order.id, item.product_id)} className="btn-primary !px-4 !py-2.5 !text-[11px] disabled:opacity-60 self-start"><Download size={14} />{busy === `${order.id}:${item.product_id}` ? 'Preparing...' : 'Download'}</button> : <span className="text-xs text-[#ababab]">{isPaid ? 'File not attached' : 'Available after confirmation'}</span>}
                  </div>)}</div>

                  {isPaid && <div className="mt-5 border-t border-[#252525] pt-5">
                    <div className="flex items-center gap-2 text-sm font-bold text-white"><Star size={15} className="text-[#50e77f]" /> Product review</div>
                    {review ? <p className="mt-3 text-sm text-[#cecece]">Review submitted — status: <span className="capitalize text-white">{review.moderation_status}</span>.</p> : <div className="mt-3 grid gap-3 max-w-xl">
                      <div className="flex gap-1">{[1,2,3,4,5].map(n => <button key={n} type="button" onClick={() => setReviewDraft(d => ({ ...d, [order.id]: { ...draft, rating: n } }))} className={`p-1 ${n <= draft.rating ? 'text-[#50e77f]' : 'text-[#343434]'}`}><Star size={20} fill={n <= draft.rating ? 'currentColor' : 'none'} /></button>)}</div>
                      <input value={draft.title} onChange={e => setReviewDraft(d => ({ ...d, [order.id]: { ...draft, title: e.target.value } }))} placeholder="Review title (optional)" className="field" />
                      <textarea value={draft.body} onChange={e => setReviewDraft(d => ({ ...d, [order.id]: { ...draft, body: e.target.value } }))} placeholder="Share your experience..." rows={3} className="field resize-none" />
                      <button disabled={busy === `review:${order.id}`} onClick={() => submitReview(order.id)} className="btn-secondary w-fit !px-4 !py-2.5 !text-[11px] disabled:opacity-60">{busy === `review:${order.id}` ? 'Submitting...' : 'Submit review'}</button>
                    </div>}
                  </div>}
                </article>;
              })}
            </div>
          </div>
        </>}
      </div>
    </section>
  </StoreShell>;
}
