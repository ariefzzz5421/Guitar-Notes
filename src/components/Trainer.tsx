"use client";
import { useEffect, useRef, useState } from "react";
import { Play, Pause, Gauge } from "lucide-react";
import { chordShape, OPEN_MIDI } from "@/lib/music";
import dynamic from "next/dynamic";
const Guitar3D = dynamic(() => import("./Guitar3D"), { ssr: false, loading: () => <div className="flex h-64 items-center justify-center text-sm text-stone-500 sm:h-80">Memuat gitar 3D…</div> });

export default function Trainer({ chords, steps, bpm, label }: { chords: string[]; steps: number[]; bpm: number; label: string }) {
  const [playing, setPlaying] = useState(false);
  const [tempo, setTempo] = useState(Math.min(Math.max(bpm, 50), 160));
  const [step, setStep] = useState(-1);
  const [chordIdx, setChordIdx] = useState(0);
  const [tick, setTick] = useState(0);
  const ctxRef = useRef<AudioContext | null>(null);
  const stateRef = useRef({ step: 0, chord: 0 });
  const chordsRef = useRef(chords); chordsRef.current = chords;

  function pluck(midi: number) {
    const ctx = ctxRef.current; if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    osc.type = "triangle"; osc.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
    filter.type = "lowpass"; filter.frequency.setValueAtTime(3200, t);
    filter.frequency.exponentialRampToValueAtTime(700, t + 0.5);
    gain.gain.setValueAtTime(0.32, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
    osc.connect(filter).connect(gain).connect(ctx.destination);
    osc.start(t); osc.stop(t + 1);
  }

  useEffect(() => {
    if (!playing) return;
    if (!ctxRef.current) ctxRef.current = new AudioContext();
    ctxRef.current.resume();
    const interval = setInterval(() => {
      const s = stateRef.current;
      const chord = chordsRef.current[s.chord % chordsRef.current.length];
      const shape = chordShape(chord);
      const stringNum = steps[s.step % steps.length]; // 6=lowE ... 1=highE
      const idx = 6 - stringNum;
      const fret = shape[idx];
      if (fret >= 0) pluck(OPEN_MIDI[idx] + fret);
      setStep(s.step % steps.length); setChordIdx(s.chord % chordsRef.current.length); setTick(t => t + 1);
      s.step++;
      if (s.step % steps.length === 0) s.chord++;
    }, (60 / tempo) * 500);
    return () => clearInterval(interval);
  }, [playing, tempo, steps]);

  const activeString = step >= 0 ? steps[step] : -1;
  return (
    <div className="rounded-3xl border border-stone-800 bg-stone-900/60 p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-amber-400">Trainer petikan</p>
          <p className="mt-1 text-sm text-stone-300">{label}</p>
        </div>
        <button onClick={() => setPlaying(p => !p)} aria-label={playing ? "Jeda" : "Putar"}
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-amber-500 text-stone-950 transition active:scale-90">
          {playing ? <Pause size={24} /> : <Play size={24} className="ml-1" />}
        </button>
      </div>
      <div className="mt-2 overflow-hidden rounded-3xl bg-[radial-gradient(ellipse_at_center,#292524_0%,#0c0a09_75%)]">
        <Guitar3D chord={chords[chordIdx % chords.length]} activeString={playing ? activeString : -1} playing={playing} tick={tick} />
      </div>
      <div className="mt-5 space-y-1.5" aria-hidden>
        {[6,5,4,3,2,1].map(n => (
          <div key={n} className="flex items-center gap-3">
            <span className="w-4 font-mono text-[10px] text-stone-500">{n}</span>
            <div className={`h-[3px] flex-1 rounded-full transition-all duration-150 ${playing && activeString === n ? "bg-amber-400 shadow-[0_0_14px_#f59e0b]" : "bg-stone-700"}`}
              style={{ height: playing && activeString === n ? 5 : 2 + (6 - n) * 0.4 }} />
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {chords.map((c, i) => (
          <span key={i} className={`rounded-full px-3 py-1 font-mono text-sm transition ${playing && i === chordIdx ? "bg-amber-500 font-bold text-stone-950" : "bg-stone-800 text-stone-300"}`}>{c}</span>
        ))}
      </div>
      <label className="mt-5 flex items-center gap-3 text-sm text-stone-300">
        <Gauge size={18} className="text-amber-400" />
        <input type="range" min={40} max={180} value={tempo} onChange={e => setTempo(+e.target.value)} className="flex-1 accent-amber-500" />
        <span className="font-mono tabular-nums">{tempo} BPM</span>
      </label>
    </div>
  );
}
