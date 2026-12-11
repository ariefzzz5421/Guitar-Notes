"use client";
import { useMemo, useState } from "react";
import { Minus, Plus, RotateCcw, Guitar } from "lucide-react";
import type { Song } from "@/data/songs";
import { transposeChord, transposeKey, capoSuggestion } from "@/lib/music";
import ChordDiagram from "./ChordDiagram";
import Trainer from "./Trainer";
import ChordSheet from "./ChordSheet";
import AutoScroll from "./AutoScroll";

export default function SongClient({ song }: { song: Song }) {
  const [shift, setShift] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const allChords = useMemo(() => [...new Set(song.sections.flatMap(s => s.chords))], [song]);
  const shifted = allChords.map(c => transposeChord(c, shift));
  const capo = capoSuggestion(shifted);
  const mainSection = song.sections[song.sections.length - 1];

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-stone-800 bg-stone-900/60 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-amber-400">Geser chord (transpose)</p>
            <p className="mt-1 text-sm text-stone-300">
              Kunci {shift === 0 ? song.key : transposeKey(song.key.replace(" ⚠",""), shift)}
              {shift !== 0 && <span className="text-amber-400"> ({shift > 0 ? "+" : ""}{shift} semitone)</span>}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button aria-label="Turun semitone" onClick={() => setShift(s => Math.max(-11, s - 1))}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-stone-700 text-stone-200 transition active:scale-90"><Minus /></button>
            <span className="w-14 text-center font-mono text-xl tabular-nums">{shift > 0 ? "+" : ""}{shift}</span>
            <button aria-label="Naik semitone" onClick={() => setShift(s => Math.min(11, s + 1))}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-stone-700 text-stone-200 transition active:scale-90"><Plus /></button>
            <button aria-label="Reset" onClick={() => setShift(0)}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-stone-800 text-stone-300 transition active:scale-90"><RotateCcw size={18} /></button>
          </div>
        </div>
        {capo && <p className="mt-3 flex items-start gap-2 text-sm text-stone-400"><Guitar size={16} className="mt-0.5 shrink-0 text-amber-400" />{capo}</p>}
      </section>

      {song.sections.map(sec => (
        <section key={sec.name}>
          <h2 className="font-serif text-2xl text-stone-100">{sec.name}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {sec.chords.map((c, i) => {
              const t = transposeChord(c, shift);
              return (
                <button key={i} onClick={() => setSelected(selected === t ? null : t)}
                  className={`rounded-2xl px-4 py-3 font-mono text-lg transition active:scale-95 ${selected === t ? "bg-amber-500 font-bold text-stone-950" : "bg-stone-900 text-stone-100 ring-1 ring-stone-800"}`}>
                  {t}
                </button>
              );
            })}
          </div>
        </section>
      ))}

      <section>
        <h2 className="font-serif text-2xl text-stone-100">Diagram chord</h2>
        <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
          {shifted.map(c => (
            <button key={c} onClick={() => setSelected(selected === c ? null : c)}
              className={`flex flex-col items-center rounded-3xl border p-3 transition active:scale-95 ${selected === c ? "border-amber-500 bg-amber-500/10" : "border-stone-800 bg-stone-900/60"}`}>
              <ChordDiagram chord={c} size={72} />
              <span className="mt-1 font-mono text-base font-bold text-stone-100">{c}</span>
            </button>
          ))}
        </div>
        {selected && (
          <div className="mt-4 flex items-center gap-5 rounded-3xl border border-amber-500/40 bg-stone-900/80 p-5">
            <ChordDiagram chord={selected} size={130} />
            <div>
              <p className="font-serif text-4xl text-stone-50">{selected}</p>
              <p className="mt-1 text-sm text-stone-400">Titik kuning = jari menekan. × = senar tidak dibunyikan, lingkaran = senar terbuka.</p>
            </div>
          </div>
        )}
      </section>

      <Trainer chords={mainSection.chords.map(c => transposeChord(c, shift))}
        steps={song.pattern.steps} bpm={song.bpm ?? 90} label={`${song.pattern.type} — ${song.pattern.label}`} />

      <ChordSheet song={song} shift={shift} />
      <AutoScroll />
    </div>
  );
}
