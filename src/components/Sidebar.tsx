"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Guitar, Flame, Music2, Zap, Sparkles, ListMusic, Home, Menu, X, Disc3 } from "lucide-react";

const NAV = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/top-50", label: "Top 50", icon: ListMusic },
  { href: "/playlist", label: "Playlist", icon: Disc3 },
  { href: "/kategori/trending", label: "Trending", icon: Flame },
  { href: "/kategori/pop-indo", label: "Pop Indo", icon: Music2 },
  { href: "/kategori/rock", label: "Rock", icon: Zap },
  { href: "/kategori/dangdut", label: "Dangdut", icon: Sparkles },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [open ]);

  const item = (n: typeof NAV[number], rail: boolean) => {
    const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
    return (
      <Link key={n.href} href={n.href} title={n.label} aria-label={n.label}
        className={rail
          ? `flex w-16 flex-col items-center gap-1 rounded-2xl py-2.5 text-[10px] font-semibold transition active:scale-95 ${active ? "bg-amber-500 text-stone-950" : "text-stone-400 hover:bg-stone-900 hover:text-amber-400"}`
          : `flex items-center gap-3 rounded-2xl px-4 py-3.5 text-base font-semibold transition active:scale-[0.98] ${active ? "bg-amber-500 text-stone-950" : "text-stone-200 hover:bg-stone-900"}`}>
        <n.icon size={rail ? 21 : 20} />{n.label}
      </Link>
    );
  };

  return (
    <>
      {/* desktop icon rail */}
      <aside className="fixed inset-y-0 left-0 z-50 hidden w-[76px] flex-col items-center gap-1.5 border-r border-stone-900 bg-stone-950/95 py-4 md:flex">
        <Link href="/" aria-label="Guitar Notes" className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500 text-stone-950 transition active:scale-95">
          <Guitar size={24} />
        </Link>
        {NAV.map(n => item(n, true))}
      </aside>

      {/* phone top bar + drawer */}
      <header className="sticky top-0 z-50 border-b border-stone-900 bg-stone-950/90 backdrop-blur-xl md:hidden">
        <div className="flex items-center gap-3 px-4 py-3">
          <button onClick={() => setOpen(true)} aria-label="Buka menu"
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-stone-800 text-stone-100 transition active:scale-95">
            <Menu size={20} />
          </button>
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500 text-stone-950"><Guitar size={22} /></span>
            <span className="font-serif text-xl font-bold text-stone-50">Guitar <em className="text-amber-400">Notes</em></span>
          </Link>
        </div>
      </header>
      {open && (
        <div className="fixed inset-0 z-[60] md:hidden">
          <button aria-label="Tutup menu" onClick={() => setOpen(false)} className="absolute inset-0 bg-black/70" />
          <nav className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col gap-1.5 overflow-y-auto border-r border-stone-800 bg-stone-950 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500 text-stone-950"><Guitar size={22} /></span>
                <span className="font-serif text-lg font-bold text-stone-50">Guitar <em className="text-amber-400">Notes</em></span>
              </span>
              <button onClick={() => setOpen(false)} aria-label="Tutup"
                className="flex h-11 w-11 items-center justify-center rounded-2xl border border-stone-800 text-stone-100 active:scale-95"><X size={20} /></button>
            </div>
            {NAV.map(n => item(n, false))}
          </nav>
        </div>
      )}
    </>
  );
}
