"use client";
import { useEffect, useRef, useState } from "react";
import { Play, Pause, ChevronsDown } from "lucide-react";

/** Auto-scroll the page at adjustable speed; stops on user interaction. */
export default function AutoScroll() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1); // multiplier
  const speedRef = useRef(speed); speedRef.current = speed;
  const rafRef = useRef(0);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now(); let acc = 0;
    const step = (now: number) => {
      const dt = now - last; last = now;
      acc += (dt / 1000) * 42 * speedRef.current; // px per second at 1x
      const px = Math.floor(acc);
      if (px > 0) { window.scrollBy(0, px); acc -= px; }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        setPlaying(false); return;
      }
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    const stop = () => setPlaying(false);
    const opts = { passive: true } as const;
    window.addEventListener("wheel", stop, opts);
    window.addEventListener("touchmove", stop, opts);
    window.addEventListener("keydown", stop);
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
      window.removeEventListener("keydown", stop);
    };
  }, [playing]);

  return (
    <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full border border-stone-700 bg-stone-900/95 py-2 pl-2 pr-4 shadow-2xl">
      <button onClick={() => setPlaying(p => !p)} aria-label={playing ? "Jeda auto-scroll" : "Mulai auto-scroll"}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-500 text-stone-950 transition active:scale-90">
        {playing ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
      </button>
      <ChevronsDown size={16} className="text-amber-400" />
      <input type="range" min={0.25} max={3} step={0.25} value={speed} aria-label="Kecepatan auto-scroll"
        onChange={e => setSpeed(+e.target.value)} className="w-24 accent-amber-500" />
      <span className="font-mono text-xs tabular-nums text-stone-300">{speed}×</span>
    </div>
  );
}
