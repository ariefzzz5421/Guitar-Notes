import type { Metadata } from "next";
import Link from "next/link";
import { Guitar, Flame, Music2, Zap, Sparkles } from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Guitar Notes — Belajar Petikan & Chord Lagu",
  description: "Belajar petikan gitar interaktif dari lagu trending, pop Indo, rock, dan dangdut. Diagram chord, transpose geser chord, dan trainer petikan dengan suara.",
  metadataBase: new URL("https://guitar-notes.vercel.app"),
};
const NAV = [
  { href: "/kategori/trending", label: "Trending", icon: Flame },
  { href: "/kategori/pop-indo", label: "Pop Indo", icon: Music2 },
  { href: "/kategori/rock", label: "Rock", icon: Zap },
  { href: "/kategori/dangdut", label: "Dangdut", icon: Sparkles },
];
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,700;1,9..144,600&family=JetBrains+Mono:wght@400;700&family=Plus+Jakarta+Sans:wght@400;500;700;800&display=swap" rel="stylesheet" />
        <link rel="icon" href="/favicon.svg" />
      </head>
      <body>
        <header className="sticky top-0 z-50 border-b border-stone-900 bg-stone-950/85 backdrop-blur-xl">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500 text-stone-950"><Guitar size={22} /></span>
              <span className="font-serif text-xl font-bold text-stone-50">Guitar <em className="text-amber-400">Notes</em></span>
            </Link>
            <nav className="flex gap-1">
              {NAV.map(n => (
                <Link key={n.href} href={n.href} className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-stone-300 transition hover:bg-stone-900 hover:text-amber-400">
                  <n.icon size={16} /><span className="hidden sm:inline">{n.label}</span>
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 pb-24">{children}</main>
        <footer className="border-t border-stone-900 py-8">
          <p className="mx-auto max-w-5xl px-4 text-sm text-stone-500">
            Chord dan pola petikan untuk belajar. Posisi chart: Spotify ID, Billboard Indonesia Songs, YouTube ID, Apple Music ID (Desember 2026). Angka bertanda ⚠ belum terverifikasi penuh.
          </p>
        </footer>
      </body>
    </html>
  );
}
