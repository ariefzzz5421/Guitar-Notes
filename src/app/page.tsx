import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SONGS, CATEGORIES } from "@/data/songs";
import SearchBox from "@/components/SearchBox";
import SongCard from "@/components/SongCard";

export default function Home() {
  return (
    <div>
      <section className="py-12 sm:py-16">
        <h1 className="font-serif text-5xl font-bold leading-[1.05] text-stone-50 sm:text-7xl">
          Petik lagunya,<br /><em className="text-amber-400">geser chord-nya.</em>
        </h1>
        <p className="mt-5 max-w-xl text-lg text-stone-400">
          Sembilan puluh lagu — Top 50 trending, pop Indo, rock, dangdut — dengan gitar 3D yang memainkan chord & petikannya, trainer bersuara, dan transpose sekali ketuk.
        </p>
        <div className="mt-8 max-w-xl"><SearchBox /></div>
      </section>
      {CATEGORIES.map(cat => (
        <section key={cat.slug} className="py-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-3xl font-bold text-stone-50 sm:text-4xl">{cat.slug === "top-50" ? "Top 50" : "Top 10"} <span style={{ color: cat.accent }}>{cat.slug === "top-50" ? "Trending" : cat.name}</span></h2>
              <p className="mt-1 text-stone-400">{cat.desc}</p>
            </div>
            <Link href={cat.slug === "top-50" ? "/top-50" : `/kategori/${cat.slug}`} className="flex shrink-0 items-center gap-1 rounded-full border border-stone-800 px-4 py-2 text-sm text-stone-200 transition hover:border-amber-500/60">
              Semua <ArrowRight size={15} />
            </Link>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SONGS.filter(s => s.cat === cat.slug).slice(0, 3).map(s => <SongCard key={s.slug} song={s} accent={cat.accent} />)}
          </div>
        </section>
      ))}
    </div>
  );
}
