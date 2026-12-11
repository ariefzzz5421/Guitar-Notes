"use client";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Search, X, TrendingUp } from "lucide-react";
import { SONGS, CATEGORIES } from "@/data/songs";

export default function SearchBox() {
  const [q, setQ] = useState(""); const [open, setOpen] = useState(false); const [hi, setHi] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const pool = needle ? SONGS.filter(s => `${s.title} ${s.artist}`.toLowerCase().includes(needle)) : SONGS.filter(s => s.cat === "trending").slice(0, 5);
    return pool.slice(0, 7);
  }, [q]);
  return (
    <div className="relative">
      <div className="flex items-center gap-3 rounded-full border border-stone-800 bg-stone-900 px-5 py-3.5 focus-within:border-amber-500/60">
        <Search size={20} className="shrink-0 text-amber-400" />
        <input ref={inputRef} value={q} placeholder="Cari lagu atau artis…"
          onChange={e => { setQ(e.target.value); setOpen(true); setHi(0); }}
          onFocus={() => setOpen(true)}
          onKeyDown={e => {
            if (e.key === "ArrowDown") { e.preventDefault(); setHi(h => Math.min(h + 1, results.length - 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setHi(h => Math.max(h - 1, 0)); }
            if (e.key === "Enter" && results[hi]) location.href = `/lagu/${results[hi].slug}`;
            if (e.key === "Escape") setOpen(false);
          }}
          className="w-full bg-transparent text-base text-stone-100 outline-none placeholder:text-stone-500" />
        {q && <button aria-label="Bersihkan" onClick={() => setQ("")} className="text-stone-400"><X size={18} /></button>}
      </div>
      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-3xl border border-stone-800 bg-stone-950 shadow-2xl">
            {!q && <p className="flex items-center gap-2 px-5 pt-4 font-mono text-[11px] uppercase tracking-widest text-stone-500"><TrendingUp size={14} /> Sedang trending</p>}
            {results.length === 0 && <p className="px-5 py-4 text-sm text-stone-400">Tidak ketemu. Coba “Denny”, “Tulus”, atau “Dewa”.</p>}
            {results.map((s, i) => (
              <Link key={s.slug} href={`/lagu/${s.slug}`} onMouseEnter={() => setHi(i)}
                className={`flex items-center justify-between gap-3 px-5 py-3.5 ${i === hi ? "bg-stone-900" : ""}`}>
                <span className="min-w-0">
                  <span className="block truncate font-medium text-stone-100">{s.title}</span>
                  <span className="block truncate text-sm text-stone-400">{s.artist}</span>
                </span>
                <span className="shrink-0 rounded-full bg-stone-800 px-2.5 py-1 font-mono text-[11px] text-amber-400">
                  {CATEGORIES.find(c => c.slug === s.cat)?.name} · {s.key}
                </span>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
