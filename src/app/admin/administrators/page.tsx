'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, LoaderCircle, ShieldCheck, Trash2, UserPlus } from 'lucide-react';

type Admin = { id: string; username: string; created_at: string };
export default function AdministratorsPage() {
  const [items, setItems] = useState<Admin[]>([]);
  const [ownerId, setOwnerId] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  async function load() {
    const response = await fetch('/api/admin/administrators', { cache: 'no-store' });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Could not load administrators.');
    setItems(result.administrators); setOwnerId(result.ownerId);
  }
  useEffect(() => { load().catch((e) => setError(e.message)); }, []);
  async function create(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      const response = await fetch('/api/admin/administrators', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not create administrator.');
      setUsername(''); setPassword(''); setMessage(`Administrator ${result.administrator.username} created.`); await load();
    } catch (e) { setError(e instanceof Error ? e.message : 'Request failed.'); }
    finally { setBusy(false); }
  }
  async function remove(id: string, name: string) {
    if (!window.confirm(`Remove administrator ${name}?`)) return;
    setError(''); setMessage('');
    const response = await fetch('/api/admin/administrators', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    const result = await response.json();
    if (!response.ok) { setError(result.error || 'Could not remove administrator.'); return; }
    setMessage(`${name} removed.`); await load();
  }
  return <main className="min-h-screen bg-[#050505] px-4 py-8 text-white sm:px-6 lg:px-10">
    <div className="mx-auto max-w-5xl">
      <Link href="/admin" className="mb-7 inline-flex items-center gap-2 text-sm text-[#cecece] hover:text-[#50e77f]"><ArrowLeft size={16}/> Back to admin dashboard</Link>
      <div className="mb-8 flex items-center gap-3"><div className="grid h-12 w-12 place-items-center rounded-2xl border border-[#50e77f]/20 bg-[#50e77f]/10 text-[#50e77f]"><ShieldCheck size={23}/></div><div><h1 className="text-2xl font-black">Administrator accounts</h1><p className="mt-1 text-sm text-[#cecece]">Create and remove admin logins using usernames and passwords only.</p></div></div>
      <div className="grid gap-5 lg:grid-cols-[.9fr_1.1fr]">
        <section className="rounded-2xl border border-[#202020] bg-[#151515] p-5 sm:p-6"><h2 className="flex items-center gap-2 font-bold"><UserPlus size={17} className="text-[#f5f5f7]"/> Create administrator</h2><form onSubmit={create} className="mt-5 space-y-4">
          <label className="block text-xs font-semibold text-[#f5f5f7]">Username<input required minLength={3} maxLength={24} pattern="[A-Za-z0-9_]+" value={username} onChange={e=>setUsername(e.target.value)} autoComplete="off" className="mt-2 w-full rounded-xl border border-[#202020] bg-[#0c0c0c] px-3 py-3 text-sm outline-none focus:border-[#50e77f]/50" placeholder="new_admin"/></label>
          <label className="block text-xs font-semibold text-[#f5f5f7]">Temporary password<input required minLength={14} maxLength={72} type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="new-password" className="mt-2 w-full rounded-xl border border-[#202020] bg-[#0c0c0c] px-3 py-3 text-sm outline-none focus:border-[#50e77f]/50" placeholder="At least 14 characters"/></label>
          <p className="text-[11px] leading-5 text-[#cecece]">No email is requested or shown. Give the password to the administrator securely and ask them to change it after their first sign-in (password-change screen is a later task).</p>
          <button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#50e77f] px-4 py-3 text-sm font-bold text-[#050505] disabled:opacity-60">{busy && <LoaderCircle size={16} className="animate-spin"/>}Create admin account</button>
        </form></section>
        <section className="rounded-2xl border border-[#202020] bg-[#151515] p-5 sm:p-6"><h2 className="font-bold">Existing administrators <span className="ml-1 text-[#cecece]">{items.length}</span></h2><div className="mt-5 space-y-3">{items.map((admin)=><div key={admin.id} className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3"><div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#50e77f]/10 text-[#50e77f]"><ShieldCheck size={16}/></div><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{admin.username}</p><p className="text-[10px] text-[#cecece]">Added {new Date(admin.created_at).toLocaleDateString()}</p></div>{admin.id !== ownerId && <button onClick={()=>remove(admin.id,admin.username)} className="rounded-lg p-2 text-[#cecece] hover:bg-rose-400/10 hover:text-rose-300" aria-label={`Remove ${admin.username}`}><Trash2 size={15}/></button>}</div>)}{items.length===0 && <p className="rounded-xl border border-dashed border-[#202020] p-6 text-center text-sm text-[#cecece]">No administrator records loaded.</p>}</div></section>
      </div>
      {error && <p role="alert" className="mt-5 rounded-xl border border-rose-400/20 bg-rose-400/5 p-3 text-sm text-rose-300">{error}</p>}
      {message && <p role="status" className="mt-5 rounded-xl border border-[#50e77f]/20 bg-[#50e77f]/5 p-3 text-sm text-[#78edaa]">{message}</p>}
    </div>
  </main>;
}


