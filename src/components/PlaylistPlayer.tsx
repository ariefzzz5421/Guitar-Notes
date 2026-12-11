"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Guitar, VolumeX } from "lucide-react";
import { SONGS, CATEGORIES, type Category } from "@/data/songs";
import { ARTWORK } from "@/data/artwork";
import { PREVIEWS } from "@/data/previews";

type Filter = "semua" | Category;
const FILTERS: { slug: Filter; label: string }[] = [
  { slug: "semua", label: "Semua" },
  { slug: "top-50", label: "Top 50" },
  ...CATEGORIES.filter(c => c.slug !== "top-50").map(c => ({ slug: c.slug as Filter, label: c.name })),
];

export default function PlaylistPlayer() {
  const [filter, setFilter] = useState<Filter>("top-50");
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(30);
  const audioRef = useRef<HTMLAudioElement>(null);

  const queue = useMemo(() =>
    SONGS.filter(s => filter === "semua" ? s.cat === "top-50" || s.rank <= 10 : s.cat === filter)
      .sort((a, b) => a.rank - b.rank), [filter]);
  const current = queue[Math.min(idx, queue.length - 1)];
  const preview = current ? PREVIEWS[current.slug] : undefined;

  useEffect(() => { setIdx(0); }, [filter]);
  useEffect(() => {
    const a = audioRef.current; if (!a) return;
    if (playing && preview) a.play().catch(() => setPlaying(false));
    else a.pause();
  }, [playing, idx, filter, preview]);

  const next = (auto = false) => {
    if (auto && repeat) { const a = audioRef.current; if (a) { a.currentTime = 0; a.play().catch(() => {}); } return; }
    setIdx(i => shuffle ? Math.floor(Math.random() * queue.length) : (i + 1) % queue.length);
  };
  const prev = () => setIdx(i => (i - 1 + queue.length) % queue.length);
  const fmt = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {FILTERS.map(f => (
          <button key={f.slug} onClick={() => setFilter(f.slug)}
            className={`rounded-full px-4 py-2.5 text-sm font-semibold transition active:scale-95 ${filter === f.slug ? "bg-amber-500 text-stone-950" : "bg-stone-900 text-stone-300 ring-1 ring-stone-800"}`}>
            {f.label}
          </button>
        ))}
      </div>

      {current && (
        <section className="mt-6 rounded-3xl border border-stone-800 bg-stone-900/60 p-5">
          <div className="flex items-center gap-5">
            {ARTWORK[current.slug]
              ? <img src={ARTWORK[current.slug].url} alt={`Sampul ${ARTWORK[current.slug].album}`} className="h-24 w-24 shrink-0 rounded-3xl object-cover shadow-2xl ring-1 ring-stone-800 sm:h-32 sm:w-32" />
              : <span className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl bg-stone-800 font-serif text-4xl font-bold text-amber-400">{current.title.charAt(0)}</span>}
            <div className="min-w-0">
              <p className="font-mono text-[11px] uppercase tracking-widest text-amber-400">Preview 30 detik · #{current.rank}</p>
              <h2 className="mt-1 truncate font-serif text-3xl font-bold text-stone-50">{current.title}</h2>
              <p className="truncate text-stone-400">{current.artist}</p>
              <Link href={`/lagu/${current.slug}`} className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-stone-700 px-3 py-1.5 text-sm text-stone-200 transition hover:border-amber-500/60 hover:text-amber-400">
                <Guitar size={14} /> Chord &amp; petikan
              </Link>
            </div>
          </div>

          <input type="range" min={0} max={dur || 30} step={0.1} value={time} aria-label="Posisi preview"
            onChange={e => { const a = audioRef.current; if (a) a.currentTime = +e.target.value; setTime(+e.target.value); }}
            className="mt-6 w-full accent-amber-500" />
          <div className="flex justify-between font-mono text-xs tabular-nums text-stone-500">
            <span>{fmt(time)}</span><span>{fmt(dur)}</span>
          </div>

          <div className="mt-3 flex items-center justify-center gap-3">
            <button onClick={() => setShuffle(s => !s)} aria-label="Acak" aria-pressed={shuffle}
              className={`flex h-11 w-11 items-center justify-center rounded-full transition active:scale-90 ${shuffle ? "bg-amber-500/15 text-amber-400" : "text-stone-400"}`}><Shuffle size={19} /></button>
            <button onClick={prev} aria-label="Sebelumnya" className="flex h-12 w-12 items-center justify-center rounded-full border border-stone-700 text-stone-100 transition active:scale-90"><SkipBack size={20} /></button>
            <button onClick={() => preview && setPlaying(p => !p)} aria-label={playing ? "Jeda" : "Putar"}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-500 text-stone-950 shadow-[0_0_32px_rgba(245,158,11,0.35)] transition active:scale-90">
              {playing ? <Pause size={28} /> : <Play size={28} className="ml-1" />}
            </button>
            <button onClick={() => next()} aria-label="Berikutnya" className="flex h-12 w-12 items-center justify-center rounded-full border border-stone-700 text-stone-100 transition active:scale-90"><SkipForward size={20} /></button>
            <button onClick={() => setRepeat(r => !r)} aria-label="Ulangi" aria-pressed={repeat}
              className={`flex h-11 w-11 items-center justify-center rounded-full transition active:scale-90 ${repeat ? "bg-amber-500/15 text-amber-400" : "text-stone-400"}`}><Repeat size={19} /></button>
          </div>
          {!preview && <p className="mt-3 flex items-center justify-center gap-2 text-sm text-stone-400"><VolumeX size={15} /> Preview tidak tersedia untuk lagu ini.</p>}
          <audio ref={audioRef} src={preview} preload="metadata"
            onTimeUpdate={e => setTime(e.currentTarget.currentTime)}
            onLoadedMetadata={e => setDur(e.currentTarget.duration || 30)}
            onEnded={() => next(true)} />
        </section>
      )}

      <ol className="mt-6 divide-y divide-stone-900 rounded-3xl border border-stone-800 bg-stone-900/40">
        {queue.map((s, i) => (
          <li key={s.slug}>
            <button onClick={() => { setIdx(i); setPlaying(true); }}
              className={`flex w-full items-center gap-3 px-4 py-3 text-left transition active:scale-[0.99] ${i === idx ? "bg-amber-500/10" : "hover:bg-stone-900"}`}>
              <span className="w-8 shrink-0 text-center font-mono text-sm tabular-nums text-stone-500">{i === idx && playing ? "▶" : s.rank}</span>
              {ARTWORK[s.slug]
                ? <img src={ARTWORK[s.slug].url} alt="" loading="lazy" className="h-11 w-11 shrink-0 rounded-xl object-cover" />
                : <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-stone-800 font-serif font-bold text-amber-400">{s.title.charAt(0)}</span>}
              <span className="min-w-0 flex-1">
                <span className={`block truncate font-medium ${i === idx ? "text-amber-400" : "text-stone-100"}`}>{s.title}</span>
                <span className="block truncate text-sm text-stone-500">{s.artist}</span>
              </span>
              {!PREVIEWS[s.slug] && <VolumeX size={15} className="shrink-0 text-stone-600" />}
              <span className="shrink-0 font-mono text-xs text-stone-500">{s.key}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-sm text-stone-500">Preview resmi 30 detik dari Apple Music (iTunes). Bukan streaming lagu penuh.</p>
    </div>
  );
}
