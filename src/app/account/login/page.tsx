'use client';
import { FormEvent, Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { KeyRound, LoaderCircle, UserRound, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { StoreShell } from '@/components/store-shell';

function CustomerLoginInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [mode, setMode] = useState<'login' | 'register'>(params.get('register') === '1' ? 'register' : 'login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault(); setError(''); setMessage(''); setBusy(true);
    try {
      const res = await fetch(`/api/account/${mode === 'register' ? 'register' : 'login'}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'Something went wrong.');
      if (mode === 'register') { setMessage(result.message); setMode('login'); setPassword(''); }
      else { router.push('/account'); router.refresh(); }
    } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong.'); }
    finally { setBusy(false); }
  }

  return <StoreShell>
    <section className="section-pad !pt-16">
      <div className="container max-w-lg">
        <div className="surface green-glow rounded-[28px] p-7 sm:p-10">
          <Link href="/" className="inline-block"><span className="logo-text text-3xl text-white">Parnie<span className="text-[#50e77f]">Store</span></span></Link>
          <p className="section-kicker mt-8">Customer account</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight text-white">{mode === 'login' ? 'Welcome back.' : 'Create account.'}</h1>
          <p className="mt-3 text-sm leading-7 text-[#cecece]">{mode === 'login' ? 'Sign in to access your orders, downloads, and keys.' : 'Register a new customer account. Admin approval may be required before checkout.'}</p>

          <div className="mt-8 grid grid-cols-2 gap-2 rounded-xl border border-[#252525] bg-[#0c0c0c] p-1">
            {(['login','register'] as const).map(m => <button key={m} onClick={() => { setMode(m); setError(''); setMessage(''); }} className={`rounded-lg py-2.5 text-sm font-semibold capitalize transition ${mode===m ? 'bg-[#50e77f] text-[#04120b]' : 'text-[#cecece] hover:text-white'}`}>{m}</button>)}
          </div>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="block"><span className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#cecece]"><UserRound size={14}/> Username</span><input value={username} onChange={e=>setUsername(e.target.value)} required className="field" placeholder="Your username" autoComplete="username" /></label>
            <label className="block"><span className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#cecece]"><KeyRound size={14}/> Password</span><div className="relative"><input type={showPw ? 'text' : 'password'} value={password} onChange={e=>setPassword(e.target.value)} required className="field !pr-11" placeholder="Your password" autoComplete={mode==='login'?'current-password':'new-password'} /><button type="button" onClick={()=>setShowPw(v=>!v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#ababab] hover:text-white" aria-label={showPw?'Hide password':'Show password'}>{showPw ? <EyeOff size={16}/> : <Eye size={16}/>}</button></div></label>
            {error && <p className="rounded-xl border border-red-400/20 bg-red-400/5 p-3 text-sm text-red-300">{error}</p>}
            {message && <p className="rounded-xl border border-[#343434] bg-[#50e77f]/10 p-3 text-sm text-[#78edaa]">{message}</p>}
            <button disabled={busy} className="btn-primary w-full !py-3.5 disabled:opacity-60">{busy ? <><LoaderCircle size={16} className="animate-spin"/> Please wait...</> : <>{mode==='login' ? 'Sign in' : 'Create account'} <ArrowRight size={15}/></>}</button>
          </form>

          <p className="mt-6 text-center text-xs text-[#ababab]"><Link href="/support" className="hover:text-[#50e77f]">Need help? Contact support</Link></p>
        </div>
      </div>
    </section>
  </StoreShell>;
}

export default function CustomerLoginPage() {
  return <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#050505] text-[#cecece]">Loading...</div>}><CustomerLoginInner /></Suspense>;
}
