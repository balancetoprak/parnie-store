'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldCheck, LoaderCircle, Lock, User, Eye, EyeOff } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      const res = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'Login failed.');
      router.replace('/admin'); router.refresh();
    } catch (err) { setError(err instanceof Error ? err.message : 'Login failed.'); }
    finally { setBusy(false); }
  }

  return <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050505] px-4 py-12 text-[#f5f5f7]">
    <div className="pointer-events-none absolute inset-0"><div className="absolute inset-x-0 top-0 h-[500px] bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(80,231,127,.12),transparent)]" /><div className="absolute inset-0 grid-bg opacity-20" /></div>
    <div className="relative w-full max-w-md">
      <Link href="/" className="mb-8 block text-center"><span className="logo-text text-4xl text-white">Parnie<span className="text-[#50e77f]">Store</span></span></Link>
      <section className="surface green-glow rounded-[28px] p-7 sm:p-9">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-[#50e77f]/10 text-[#50e77f]"><ShieldCheck size={26} /></div>
          <p className="section-kicker justify-center">Admin access</p>
          <h1 className="mt-3 text-2xl font-black tracking-tight">Administrator sign in</h1>
          <p className="mt-2 text-sm text-[#cecece]">Secure access for store administrators.</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <label className="block"><span className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#cecece]"><User size={14}/> Username</span><input required minLength={3} maxLength={24} pattern="[A-Za-z0-9_]+" autoComplete="username" value={username} onChange={e=>setUsername(e.target.value)} className="field" placeholder="Admin username" /></label>
          <label className="block"><span className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#cecece]"><Lock size={14}/> Password</span><div className="relative"><input required type={showPw ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} className="field !pr-11" placeholder="Password" /><button type="button" onClick={()=>setShowPw(v=>!v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#ababab] hover:text-white" aria-label={showPw?'Hide password':'Show password'}>{showPw ? <EyeOff size={16}/> : <Eye size={16}/>}</button></div></label>
          {error && <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/5 p-3 text-sm text-rose-300">{error}</p>}
          <button disabled={busy} className="btn-primary w-full !py-3.5 disabled:opacity-60">{busy ? <><LoaderCircle size={16} className="animate-spin"/> Signing in...</> : 'Sign in securely'}</button>
        </form>
        <p className="mt-6 text-center text-[11px] leading-5 text-[#ababab]">Administrator accounts are created by the owner. Customers cannot access this panel.</p>
      </section>
      <p className="mt-6 text-center text-xs text-[#ababab]"><Link href="/" className="hover:text-[#50e77f]">← Back to store</Link></p>
    </div>
  </main>;
}
