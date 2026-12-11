"use client";
import { chordShape } from "@/lib/music";
export default function ChordDiagram({ chord, size = 92 }: { chord: string; size?: number }) {
  const frets = chordShape(chord);
  const played = frets.filter(f => f > 0);
  const min = played.length ? Math.min(...played) : 1;
  const base = min > 1 ? min : 1;
  const W = 60, H = 76, x0 = 8, y0 = 14, dx = (W - 16) / 5, dy = (H - 24) / 4;
  return (
    <svg width={size} height={size * H / W} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Diagram chord ${chord}`}>
      {base > 1 && <text x={W - 2} y={y0 + 4} fontSize="7" fill="#a8a29e" textAnchor="end" fontFamily="monospace">{base}fr</text>}
      {Array.from({ length: 5 }).map((_, i) => (
        <line key={i} x1={x0} x2={W - x0} y1={y0 + i * dy} y2={y0 + i * dy}
          stroke={i === 0 && base === 1 ? "#e7e5e4" : "#44403c"} strokeWidth={i === 0 && base === 1 ? 2.4 : 1} />
      ))}
      {frets.map((f, s) => {
        const x = x0 + s * dx;
        return (
          <g key={s}>
            <line x1={x} x2={x} y1={y0} y2={y0 + 4 * dy} stroke="#57534e" strokeWidth={1} />
            {f === -1 && <text x={x} y={y0 - 4} fontSize="8" fill="#f43f5e" textAnchor="middle">×</text>}
            {f === 0 && <circle cx={x} cy={y0 - 6} r={2.6} fill="none" stroke="#a8a29e" strokeWidth={1.2} />}
            {f > 0 && <circle cx={x} cy={y0 + (f - base) * dy + dy / 2} r={4.4} fill="#f59e0b" />}
          </g>
        );
      })}
    </svg>
  );
}
