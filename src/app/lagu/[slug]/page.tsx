import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Gauge, KeyRound, BarChart3, TriangleAlert } from "lucide-react";
import { SONGS, CATEGORIES, songBySlug } from "@/data/songs";
import SongClient from "@/components/SongClient";
import { ARTWORK } from "@/data/artwork";
export function generateStaticParams() { return SONGS.map(s => ({ slug: s.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const song = songBySlug(slug);
  return {
    title: song ? `Chord & Petikan ${song.title} — ${song.artist} | Guitar Notes` : "Guitar Notes",
    description: song ? `Belajar chord dan pola petikan ${song.title} (${song.artist}). Kunci ${song.key}, transpose geser chord, diagram, dan trainer bersuara.` : undefined,
  };
}
export default async function SongPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const song = songBySlug(slug);
  if (!song) notFound();
  const cat = CATEGORIES.find(c => c.slug === song.cat)!;
  return (
    <div className="py-8">
      <Link href={`/kategori/${cat.slug}`} className="inline-flex items-center gap-1.5 rounded-full border border-stone-800 px-3.5 py-2 text-sm text-stone-300 transition hover:border-amber-500/60">
        <ArrowLeft size={15} /> Top 10 {cat.name}
      </Link>
      <div className="mt-8 flex items-end gap-5">
        {ARTWORK[song.slug] && (
          <img src={ARTWORK[song.slug].url} alt={`Sampul album ${ARTWORK[song.slug].album}`}
            className="h-28 w-28 shrink-0 rounded-3xl object-cover shadow-2xl ring-1 ring-stone-800 sm:h-36 sm:w-36" />
        )}
        <div>
          <p className="font-mono text-sm" style={{ color: cat.accent }}>#{song.rank} {cat.name}</p>
          <h1 className="mt-1 font-serif text-5xl font-bold leading-tight text-stone-50 sm:text-6xl">{song.title}</h1>
          <p className="mt-2 text-xl text-stone-400">{song.artist}</p>
          {ARTWORK[song.slug] && <p className="mt-1 text-sm text-stone-500">Album: {ARTWORK[song.slug].album}</p>}
        </div>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { icon: KeyRound, label: "Kunci", value: song.key },
          { icon: Gauge, label: "Tempo", value: song.bpm ? `${song.bpm} BPM` : "—" },
          { icon: BarChart3, label: "Level", value: song.diff },
          { icon: BarChart3, label: "Pola", value: song.pattern.type },
        ].map(x => (
          <div key={x.label} className="rounded-3xl border border-stone-800 bg-stone-900/60 p-4">
            <x.icon size={18} className="text-amber-400" />
            <p className="mt-2 font-mono text-[11px] uppercase tracking-widest text-stone-500">{x.label}</p>
            <p className="mt-0.5 font-medium text-stone-100">{x.value}</p>
          </div>
        ))}
      </div>
      <p className="mt-5 text-sm text-stone-400"><span className="font-mono text-[11px] uppercase tracking-widest text-stone-500">Chart </span>{song.evidence}</p>
      <p className="mt-2 text-stone-300">{song.note}</p>
      {song.flag && <p className="mt-3 flex items-start gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm text-amber-200"><TriangleAlert size={16} className="mt-0.5 shrink-0" />{song.flag}</p>}
      <div className="mt-8"><SongClient song={song} /></div>
    </div>
  );
}
