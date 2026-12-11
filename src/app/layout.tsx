import type { Metadata } from "next";
import Sidebar from "@/components/Sidebar";
import "./globals.css";

export const metadata: Metadata = {
  title: "Guitar Notes — Belajar Petikan & Chord Lagu",
  description: "Belajar petikan gitar interaktif dari lagu trending, pop Indo, rock, dan dangdut. Diagram chord, transpose geser chord, dan trainer petikan dengan suara.",
  metadataBase: new URL("https://guitar-notes.vercel.app"),
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,700;1,9..144,600&family=JetBrains+Mono:wght@400;700&family=Plus+Jakarta+Sans:wght@400;500;700;800&display=swap" rel="stylesheet" />
        <link rel="icon" href="/favicon.svg" />
      </head>
      <body>
        <Sidebar />
        <main className="mx-auto max-w-5xl px-4 pb-24 md:pl-24">{children}</main>
        <footer className="border-t border-stone-900 py-8">
          <p className="mx-auto max-w-5xl px-4 text-sm text-stone-500 md:pl-24">
            Chord dan pola petikan untuk belajar. Posisi chart: Spotify ID, Billboard Indonesia Songs, YouTube ID, Apple Music ID (Desember 2026). Angka bertanda ⚠ belum terverifikasi penuh.
          </p>
        </footer>
      </body>
    </html>
  );
}
