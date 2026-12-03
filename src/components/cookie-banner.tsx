'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Cookie, X } from 'lucide-react';

const KEY = 'parniestore-cookie-consent-v1';

export default function CookieBanner() {
  const [show, setShow] = useState(false);
  useEffect(() => { try { if (!localStorage.getItem(KEY)) setShow(true); } catch {} }, []);
  const accept = (value: 'accepted' | 'declined') => { try { localStorage.setItem(KEY, value); } catch {}; setShow(false); };
  if (!show) return null;
  return <div className="fixed inset-x-0 bottom-0 z-[70] p-4 sm:p-6">
    <div className="container max-w-5xl">
      <div className="surface green-glow flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#50e77f]/10 text-[#50e77f]"><Cookie size={18} /></div>
          <div>
            <p className="font-bold text-white">Cookie settings</p>
            <p className="mt-1 text-sm leading-6 text-[#cecece]">We use essential cookies to keep the site working, and optional analytics cookies to understand usage. See our <Link href="/privacy" className="text-[#50e77f] hover:underline">Privacy Policy</Link>.</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button onClick={() => accept('declined')} className="btn-secondary !px-4 !py-2.5 !text-[12px]">Decline</button>
          <button onClick={() => accept('accepted')} className="btn-primary !px-4 !py-2.5 !text-[12px]">Accept</button>
        </div>
      </div>
    </div>
  </div>;
}
