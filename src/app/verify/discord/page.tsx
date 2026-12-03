'use client';
import { useEffect, useState } from 'react';
import { CheckCircle2, LoaderCircle, ShieldAlert } from 'lucide-react';

export default function VerifyDiscordPage() {
  const [state, setState] = useState<'loading'|'ok'|'blocked'|'error'>('loading');
  const [message, setMessage] = useState('Checking your verification token...');
  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get('token');
    if (!token) { setState('error'); setMessage('Missing verification token. Please use the button from Discord.'); return; }
    (async () => {
      try {
        const res = await fetch('/api/discord/verify/confirm', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }) });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) { setState('error'); setMessage(data.error || 'Verification failed.'); return; }
        if (data.status === 'blocked') { setState('blocked'); setMessage(data.message || 'This account/IP is blocked.'); return; }
        setState('ok'); setMessage(data.message || 'Verification complete. You can return to Discord.');
      } catch { setState('error'); setMessage('Verification failed due to a network error.'); }
    })();
  }, []);
  return <main className="flex min-h-screen items-center justify-center bg-[#050505] px-4 py-12 text-[#f5f5f7]"><div className="surface w-full max-w-lg p-8 text-center">
    <div className={`mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl ${state==='ok'?'bg-[#50e77f]/10 text-[#50e77f]':state==='blocked'||state==='error'?'bg-red-400/10 text-red-300':'bg-[#50e77f]/10 text-[#50e77f]'}`}>{state==='loading'?<LoaderCircle className="animate-spin" />:state==='ok'?<CheckCircle2 />:<ShieldAlert />}</div>
    <h1 className="text-2xl font-black">Discord Verification</h1>
    <p className="mt-3 text-sm leading-6 text-[#cecece]">{message}</p>
    <p className="mt-6 text-xs text-[#ababab]">IP checks are used only for moderation/alt-account enforcement. Store and process according to your privacy policy.</p>
  </div></main>;
}
