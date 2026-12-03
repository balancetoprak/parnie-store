"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, AlertTriangle, Wrench, ShieldAlert, Ban, Search, ExternalLink, Activity } from "lucide-react";
import { SectionEyebrow } from "@/components/store-shell";

export type StatusItem = {
  id: string; name: string; slug: string; game: string; gameSlug: string; gameImage: string | null; image: string | null;
  status: "undetected" | "updating" | "testing" | "detected" | "unavailable"; note: string; changedAt: string | null;
};
export type StatusHistory = { id: string; productId: string; productName: string; gameName: string; status: StatusItem["status"]; note: string; createdAt: string };

const cfg = {
  undetected: { label: "Undetected", icon: CheckCircle2, dot: "bg-[#50e77f]", text: "text-[#50e77f]", bg: "bg-[#50e77f]/10", border: "border-[#50e77f]/25", bar: "#50e77f", desc: "Working and on sale. No detections reported." },
  updating: { label: "Updating", icon: Wrench, dot: "bg-sky-400", text: "text-sky-300", bg: "bg-sky-400/10", border: "border-sky-400/25", bar: "#38bdf8", desc: "Being updated after a game patch. Wait before playing." },
  testing: { label: "Testing", icon: AlertTriangle, dot: "bg-amber-400", text: "text-amber-300", bg: "bg-amber-400/10", border: "border-amber-400/25", bar: "#fbbf24", desc: "A new version is being tested. Wait for Undetected." },
  detected: { label: "Detected", icon: ShieldAlert, dot: "bg-rose-400", text: "text-rose-300", bg: "bg-rose-400/10", border: "border-rose-400/25", bar: "#fb7185", desc: "A detection was reported. Do not use it until updated." },
  unavailable: { label: "Unavailable", icon: Ban, dot: "bg-zinc-400", text: "text-zinc-300", bg: "bg-zinc-400/10", border: "border-zinc-400/25", bar: "#a1a1aa", desc: "Not on sale right now." },
} as const;

const statusOrder = ["undetected","updating","testing","detected","unavailable"] as const;

function fmtDate(v?: string | null) { if (!v) return ""; return new Date(v).toLocaleString(undefined, { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); }

export default function StatusClient({ items, history, discordUrl, loadError }: { items: StatusItem[]; history: StatusHistory[]; discordUrl: string; loadError: boolean }) {
  const [game, setGame] = useState("All games");
  const [q, setQ] = useState("");
  const games = useMemo(() => ["All games", ...Array.from(new Set(items.map((i) => i.game))).sort()], [items]);
  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return items.filter((i) => (game === "All games" || i.game === game) && (!query || i.name.toLowerCase().includes(query) || i.game.toLowerCase().includes(query)));
  }, [items, game, q]);
  const counts = { undetected: items.filter(i=>i.status==="undetected").length, updating: items.filter(i=>i.status==="updating").length, testing: items.filter(i=>i.status==="testing").length, detected: items.filter(i=>i.status==="detected").length, unavailable: items.filter(i=>i.status==="unavailable").length };
  const undetectedPct = items.length ? (counts.undetected / items.length) * 100 : 0;
  const byGame = useMemo(() => { const m = new Map<string, StatusItem[]>(); for (const i of filtered) { const arr = m.get(i.game) || []; arr.push(i); m.set(i.game, arr); } return Array.from(m.entries()); }, [filtered]);

  return <>
    <section className="relative overflow-hidden border-b border-[#252525] py-16 sm:py-20">
      <div className="pointer-events-none absolute inset-0"><div className="absolute left-1/2 top-0 h-[420px] w-[700px] -translate-x-1/2 rounded-full bg-[#50e77f]/8 blur-[100px]" /><div className="absolute inset-0 grid-bg opacity-20" /></div>
      <div className="container relative">
        <SectionEyebrow>Live status</SectionEyebrow>
        <h1 className="mt-4 max-w-4xl text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">Product status <span className="text-[#50e77f]">&amp; history.</span></h1>
        <p className="mt-5 max-w-2xl text-base leading-8 text-[#cecece]">Check product status before you buy or play. Every status change is recorded for transparency.</p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <a href={discordUrl} target={discordUrl.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="btn-primary">Get Discord updates <ExternalLink size={14} /></a>
          <div className="rounded-2xl border border-[#252525] bg-[#151515]/70 px-5 py-3 backdrop-blur"><span className="text-2xl font-black text-white">{counts.undetected}</span><span className="text-[#ababab]"> / {items.length}</span><span className="ml-2 text-xs text-[#ababab]">undetected now</span></div>
        </div>
      </div>
    </section>

    <section className="section-pad !pt-10">
      <div className="container">
        <div className="surface rounded-[24px] p-5 sm:p-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
            <div className="border-b border-[#252525] pb-6 lg:min-w-[220px] lg:border-b-0 lg:border-r lg:pb-0 lg:pr-8">
              <p className="text-sm font-bold text-white">Overall status</p>
              <p className="mt-3 text-4xl font-black text-white">{counts.undetected}<span className="text-lg font-semibold text-[#ababab]"> / {items.length}</span></p>
              <p className="mt-2 text-xs leading-5 text-[#ababab]">products currently undetected</p>
              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#50e77f]/25 bg-[#50e77f]/10 px-3 py-1 text-[11px] font-bold text-[#78edaa]">
                <span className="relative inline-flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#50e77f] opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-[#50e77f]" /></span>
                Live monitoring
              </div>
            </div>
            <div className="grid flex-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
              {statusOrder.map(k => {
                const c = cfg[k]; const Icon = c.icon; const count = counts[k];
                return (
                  <div key={k} className={`rounded-2xl border ${c.border} ${c.bg} p-4`}>
                    <div className="flex items-center justify-between gap-3">
                      <span className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border ${c.border} bg-[#050505]/25 ${c.text}`}><Icon size={16} /></span>
                      <span className={`text-2xl font-black ${c.text}`}>{count}</span>
                    </div>
                    <p className="mt-3 text-sm font-semibold text-white">{c.label}</p>
                    <p className="mt-1 text-[11px] leading-4 text-[#cecece]/80">{c.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="surface mt-6 rounded-[24px] p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2">{games.map(g => <button key={g} onClick={() => setGame(g)} className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition ${game===g ? "bg-[#50e77f] text-[#04120b]" : "border border-[#343434] bg-[#0c0c0c] text-[#cecece] hover:border-[#50e77f] hover:text-white"}`}>{g}</button>)}</div>
            <div className="relative w-full lg:w-80"><Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#ababab]" /><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search products..." className="field !pl-11" /></div>
          </div>
        </div>

        {loadError && <div className="mt-6 rounded-2xl border border-rose-400/20 bg-rose-400/5 p-5 text-sm text-rose-200">Could not load status. Please try again later.</div>}

        <div className="mt-8 space-y-8">
          {byGame.map(([gameName, list]) => {
            const gameUndetected = list.filter(i => i.status === "undetected").length;
            const pct = list.length ? (gameUndetected / list.length) * 100 : 0;
            return (
            <section key={gameName}>
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="grid h-11 w-11 place-items-center overflow-hidden rounded-xl border border-[#343434] bg-[#0c0c0c]">{list[0]?.gameImage ? <img src={list[0].gameImage} alt="" className="h-full w-full object-cover" /> : <Activity size={18} className="text-[#50e77f]" />}</div>
                  <div><h2 className="text-xl font-bold text-white">{gameName}</h2><p className="text-xs text-[#ababab]">{list.length} product{list.length!==1?"s":""}</p></div>
                </div>
                <div className="w-full sm:w-64">
                  <div className="mb-1.5 flex items-center justify-between text-[11px]"><span className="text-[#ababab]">{gameUndetected}/{list.length} undetected</span><span className="font-semibold text-[#78edaa]">{Math.round(pct)}%</span></div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#252525]"><div className="h-full rounded-full bg-gradient-to-r from-[#50e77f] to-[#78edaa] transition-all duration-500" style={{ width: `${pct}%` }} /></div>
                </div>
              </div>
              <div className="space-y-3">
                {list.map(item => { const c = cfg[item.status]; const Icon = c.icon; return <div key={item.id} className="surface surface-hover flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4"><div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl border border-[#343434] bg-[#0c0c0c]">{item.image ? <img src={item.image} alt="" className="h-full w-full object-cover" /> : <span className="text-xs font-bold text-[#50e77f]">{item.game.slice(0,2).toUpperCase()}</span>}</div><div><p className="font-bold text-white">{item.name}</p><p className="mt-1 text-sm text-[#cecece]">{item.note || c.desc}</p>{item.changedAt && <p className="mt-1 text-[11px] text-[#ababab]">Updated {fmtDate(item.changedAt)}</p>}</div></div>
                  <div className={`inline-flex items-center gap-2 self-start rounded-full border px-4 py-2 text-xs font-bold ${c.border} ${c.bg} ${c.text}`}><Icon size={14} />{c.label}</div>
                </div>; })}
              </div>
            </section>
            );
          })}
          {!loadError && byGame.length === 0 && <div className="surface rounded-2xl p-10 text-center text-sm text-[#cecece]">No products found.</div>}
        </div>

        <div className="mt-14">
          <SectionEyebrow>History</SectionEyebrow>
          <h2 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">Recent <span className="text-[#50e77f]">changes.</span></h2>
          <div className="mt-6 space-y-3">
            {history.map(h => { const c = cfg[h.status]; return <div key={h.id} className="surface rounded-xl p-4 sm:p-5"><div className="flex flex-wrap items-center gap-2 text-xs"><span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-bold ${c.border} ${c.bg} ${c.text}`}><span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />{c.label}</span><span className="text-[#ababab]">{fmtDate(h.createdAt)}</span></div><p className="mt-2 font-semibold text-white">{h.productName} <span className="text-[#ababab]">• {h.gameName}</span></p>{h.note && <p className="mt-1 text-sm text-[#cecece]">{h.note}</p>}</div>; })}
            {history.length === 0 && <div className="surface rounded-2xl p-8 text-sm text-[#cecece]">No status history yet. Changes will appear here when statuses are updated in admin.</div>}
          </div>
        </div>
      </div>
    </section>
  </>;
}
