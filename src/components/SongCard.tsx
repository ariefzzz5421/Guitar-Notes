import Link from "next/link";
import { Gauge, KeyRound } from "lucide-react";
import type { Song } from "@/data/songs";
import { ARTWORK } from "@/data/artwork";
export default function SongCard({ song, accent }: { song: Song; accent: string }) {
  const chords = [...new Set(song.sections.flatMap(s => s.chords))].slice(0, 6);
  return (
    <Link href={`/lagu/${song.slug}`} className="group block rounded-3xl border border-stone-800 bg-stone-900/60 p-5 transition hover:border-stone-600 active:scale-[0.99]">
      <div className="flex items-start justify-between gap-3">
        <span className="flex items-center gap-3">
          {ARTWORK[song.slug]
            ? <img src={ARTWORK[song.slug].url} alt={`Sampul ${ARTWORK[song.slug].album}`} loading="lazy" className="h-14 w-14 rounded-2xl object-cover ring-1 ring-stone-800" />
            : <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-stone-800 font-serif text-2xl font-bold" style={{ color: accent }}>{song.title.charAt(0)}</span>}
          <span className="font-serif text-4xl font-bold" style={{ color: accent }}>{song.rank}</span>
        </span>
        <span className="rounded-full bg-stone-800 px-2.5 py-1 text-xs text-stone-300">{song.diff}</span>
      </div>
      <h3 className="mt-2 font-serif text-2xl leading-tight text-stone-50">{song.title}</h3>
      <p className="text-sm text-stone-400">{song.artist}</p>
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-stone-400">
        <span className="flex items-center gap-1"><KeyRound size={13} /> {song.key}</span>
        <span className="flex items-center gap-1"><Gauge size={13} /> {song.bpm ? `${song.bpm} BPM` : "— BPM"}</span>
      </p>
      <p className="mt-3 font-mono text-sm text-amber-400">{chords.join(" · ")}</p>
      <p className="mt-2 line-clamp-2 text-xs text-stone-500">{song.evidence}</p>
    </Link>
  );
}
