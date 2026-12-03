'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Activity, ArrowUpRight, Gamepad2, Headphones, Menu, ShieldCheck, ShoppingBag, Star, UserRound, X } from 'lucide-react';

const discordUrl = process.env.NEXT_PUBLIC_DISCORD_URL || '';
const telegramUrl = process.env.NEXT_PUBLIC_TELEGRAM_URL || '';
const links = [
  { href: '/cheats', label: 'Products', icon: Gamepad2 },
  { href: '/status', label: 'Status', icon: Activity },
  { href: '/reviews', label: 'Reviews', icon: Star },
  { href: '/support', label: 'Support', icon: Headphones },
];

function DiscordMark({ cls = 'h-4 w-4' }: { cls?: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className={`${cls} fill-current`}><path d="M19.7 5.2a18.2 18.2 0 0 0-4.5-1.4l-.6 1.2a16.8 16.8 0 0 0-5.2 0l-.6-1.2a18.2 18.2 0 0 0-4.5 1.4C1.5 9.4.7 13.5 1.1 17.6a18.3 18.3 0 0 0 5.5 2.8l1.2-2a11.8 11.8 0 0 1-1.9-.9l.5-.4a13 13 0 0 0 11.2 0l.5.4a11.8 11.8 0 0 1-1.9.9l1.2 2a18.3 18.3 0 0 0 5.5-2.8c.5-4.8-.8-8.9-3.2-12.4ZM8.7 14.8c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Zm6.6 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Z"/></svg>;
}
function TelegramMark({ cls = 'h-4 w-4' }: { cls?: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className={`${cls} fill-current`}><path d="M21.8 4.2a1 1 0 0 0-1-.1L2.7 11.3a1 1 0 0 0 .1 1.9l4.7 1.4 1.8 5.6a1 1 0 0 0 1.7.3l2.7-3.3 4.6 3.4a1 1 0 0 0 1.6-.6l3-14.5a1 1 0 0 0-.4-1.3ZM17.7 8l-8 7.3-.3 2.7-1.2-3.7L17.7 8Z"/></svg>;
}

function OnlineDot() {
  return <span className="relative inline-flex h-2 w-2 shrink-0" aria-hidden="true">
    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#50e77f] opacity-75" />
    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#50e77f] shadow-[0_0_8px_rgba(80,231,127,.9)]" />
  </span>;
}

export function SectionEyebrow({ children }: { children: React.ReactNode }) {
  return <p className="section-kicker">{children}</p>;
}

export function StoreShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [accountHref, setAccountHref] = useState('/account/login');
  const pathname = usePathname();
  useEffect(() => { const onScroll = () => setScrolled(window.scrollY > 12); onScroll(); window.addEventListener('scroll', onScroll, { passive: true }); return () => window.removeEventListener('scroll', onScroll); }, []);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => { (async () => { try { const r = await fetch('/api/account/me', { cache: 'no-store', credentials: 'same-origin' }); setAccountHref(r.ok ? '/account' : '/account/login'); } catch { setAccountHref('/account/login'); } })(); }, [pathname]);

  return <div className="min-h-screen bg-[#050505] text-[#f5f5f7]">
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_70%_50%_at_50%_-10%,rgba(80,231,127,.13),transparent)]" />
      <div className="absolute inset-0 grid-bg opacity-[.18]" />
    </div>

    <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'border-b border-[#252525]/80 bg-[#050505]/80 backdrop-blur-xl' : 'border-b border-transparent bg-transparent'}`}>
      <div className="container flex h-[72px] items-center justify-between gap-4">
        <Link href="/" className="shrink-0 leading-none">
          <span className="logo-text block text-[34px] text-white">Parnie<span className="text-[#50e77f]">Store</span></span>
          <span className="mt-0.5 block text-[10px] tracking-[0.28em] text-[#ababab]">DIGITAL GAMING</span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {links.map(({ href, label }) => {
            const active = pathname === href || (href !== '/' && pathname.startsWith(href));
            return <Link key={href} href={href} className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-[13px] font-medium transition ${active ? 'bg-[#50e77f]/10 text-[#50e77f]' : 'text-[#cecece] hover:bg-white/[.04] hover:text-white'}`}>{href === '/status' && <OnlineDot />}{label}</Link>;
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <a href={discordUrl || '/support'} target={discordUrl ? '_blank' : undefined} rel={discordUrl ? 'noreferrer' : undefined} className="btn-secondary !rounded-lg !px-3.5 !py-2.5 !text-[12px]"><DiscordMark cls="h-4 w-4" /> Discord</a>
          <Link href="/cart" className="btn-secondary !rounded-lg !px-3.5 !py-2.5 !text-[12px]"><ShoppingBag size={15} /> Cart</Link>
          <Link href={accountHref} className="btn-primary !rounded-lg !px-4 !py-2.5 !text-[12px]"><UserRound size={15} /> Account</Link>
        </div>

        <button onClick={() => setOpen(v => !v)} className="grid h-10 w-10 place-items-center rounded-lg border border-[#343434] text-[#cecece] hover:text-white lg:hidden" aria-label="Menu">{open ? <X size={18} /> : <Menu size={18} />}</button>
      </div>

      {open && <div className="border-t border-[#252525] bg-[#050505]/95 backdrop-blur-xl lg:hidden">
        <div className="container space-y-1 py-4">
          {links.map(({ href, label, icon: Icon }) => <Link key={href} href={href} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#f5f5f7] hover:bg-[#50e77f]/8 hover:text-[#50e77f]"><Icon size={16} className="text-[#50e77f]" />{label}{href === '/status' && <span className="ml-auto flex items-center gap-2 text-[11px] font-semibold text-[#78edaa]">Online <OnlineDot /></span>}</Link>)}
          <div className="grid grid-cols-2 gap-2 pt-3">
            <Link href="/cart" className="btn-secondary !rounded-xl !py-3 !text-[12px]"><ShoppingBag size={15} /> Cart</Link>
            <Link href={accountHref} className="btn-primary !rounded-xl !py-3 !text-[12px]"><UserRound size={15} /> Account</Link>
          </div>
          <a href={discordUrl || '/support'} target={discordUrl ? '_blank' : undefined} rel={discordUrl ? 'noreferrer' : undefined} className="mt-2 flex items-center justify-center gap-2 rounded-xl border border-[#343434] py-3 text-[12px] font-semibold text-[#cecece] hover:text-white"><DiscordMark /> Join Discord</a>
        </div>
      </div>}
    </header>

    <main>{children}</main>

    <footer className="border-t border-[#252525] bg-[#050505]">
      <div className="container py-14">
        <div className="grid gap-10 md:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="inline-block leading-none"><span className="logo-text block text-4xl text-white">Parnie<span className="text-[#50e77f]">Store</span></span></Link>
            <p className="mt-4 max-w-sm text-sm leading-7 text-[#cecece]">Premium digital gaming products with clear status, secure checkout, and fast delivery after confirmation.</p>
            <div className="mt-5 flex items-center gap-2"><span className="inline-flex h-2 w-2 rounded-full bg-[#50e77f] shadow-[0_0_10px_#50e77f]" /><span className="text-xs font-medium text-[#cecece]">Store operational</span></div>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#ababab]">Store</p>
            <ul className="mt-4 space-y-3 text-sm text-[#cecece]">
              <li><Link href="/cheats" className="hover:text-[#50e77f]">Products</Link></li>
              <li><Link href="/status" className="hover:text-[#50e77f]">Status</Link></li>
              <li><Link href="/reviews" className="hover:text-[#50e77f]">Reviews</Link></li>
              <li><Link href="/cart" className="hover:text-[#50e77f]">Cart</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#ababab]">Support</p>
            <ul className="mt-4 space-y-3 text-sm text-[#cecece]">
              <li><Link href="/support" className="hover:text-[#50e77f]">Help center</Link></li>
              <li><Link href="/guides" className="hover:text-[#50e77f]">Setup guides</Link></li>
              <li><Link href="/account" className="hover:text-[#50e77f]">My account</Link></li>
              <li><Link href="/status" className="hover:text-[#50e77f]">Status</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#ababab]">Community & Legal</p>
            <ul className="mt-4 space-y-3 text-sm text-[#cecece]">
              <li><a href={discordUrl || '/support'} target={discordUrl ? '_blank' : undefined} rel={discordUrl ? 'noreferrer' : undefined} className="inline-flex items-center gap-2 hover:text-[#50e77f]"><DiscordMark cls="h-3.5 w-3.5" /> Discord</a></li>
              <li><a href={telegramUrl || '/support'} target={telegramUrl ? '_blank' : undefined} rel={telegramUrl ? 'noreferrer' : undefined} className="inline-flex items-center gap-2 hover:text-[#50e77f]"><TelegramMark cls="h-3.5 w-3.5" /> Telegram</a></li>
              <li><Link href="/terms" className="hover:text-[#50e77f]">Terms</Link></li>
              <li><Link href="/privacy" className="hover:text-[#50e77f]">Privacy</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#252525] pt-6 text-xs text-[#ababab] sm:flex-row">
          <p>© {new Date().getFullYear()} ParnieStore. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a href={discordUrl || '/support'} target={discordUrl ? '_blank' : undefined} rel={discordUrl ? 'noreferrer' : undefined} className="inline-flex items-center gap-1.5 hover:text-[#50e77f]"><DiscordMark cls="h-3.5 w-3.5" /> Discord</a>
            <a href={telegramUrl || '/support'} target={telegramUrl ? '_blank' : undefined} rel={telegramUrl ? 'noreferrer' : undefined} className="inline-flex items-center gap-1.5 hover:text-[#50e77f]"><TelegramMark cls="h-3.5 w-3.5" /> Telegram</a>
          </div>
        </div>
      </div>
    </footer>
  </div>;
}
