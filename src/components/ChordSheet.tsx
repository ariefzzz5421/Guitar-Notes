"use client";
import { useEffect, useMemo, useState } from "react";
import { ExternalLink, ClipboardPaste, Trash2 } from "lucide-react";
import type { Song } from "@/data/songs";
import { transposeChord } from "@/lib/music";

/**
 * Chord-over-lyrics layout (chordtela style).
 * Default: section structure + chord placement with short cues only.
 * Paste-your-own-lyrics: user text is aligned with chords, transposed,
 * and stored ONLY in this browser's localStorage — never sent anywhere.
 */
export default function ChordSheet({ song, shift }: { song: Song; shift: number }) {
  const titleCue = song.title.replace(/\s*\[GLOBAL\]/, "").split(" ").slice(0, 4).join(" ");
  const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(`lirik ${song.title.replace(/\s*\[GLOBAL\]/, "")} ${song.artist}`)}`;
  const storageKey = `gn-lyrics-${song.slug}`;
  const [lyrics, setLyrics] = useState("");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    try { setLyrics(localStorage.getItem(storageKey) || ""); } catch { /* private mode */ }
  }, [storageKey]);

  const progression = useMemo(
    () => song.sections[song.sections.length - 1].chords, [song]);

  const save = () => {
    setLyrics(draft); setEditing(false);
    try {
      if (draft.trim()) localStorage.setItem(storageKey, draft);
      else localStorage.removeItem(storageKey);
    } catch { /* ignore */ }
  };
  const clear = () => {
    setLyrics(""); setDraft("");
    try { localStorage.removeItem(storageKey); } catch { /* ignore */ }
  };

  // Align pasted lines: cycle progression chords across each line's words.
  const pastedLines = lyrics.split("\n");

  return (
    <section className="rounded-3xl border border-stone-800 bg-stone-900/60 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-2xl text-stone-100">Chord &amp; lirik</h2>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => { setDraft(lyrics); setEditing(e => !e); }}
            className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-3.5 py-2 text-sm font-semibold text-stone-950 transition active:scale-95">
            <ClipboardPaste size={15} /> {lyrics ? "Edit lirikku" : "Tempel lirikku"}
          </button>
          <a href={searchUrl} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-stone-700 px-3.5 py-2 text-sm text-stone-200 transition hover:border-amber-500/60 hover:text-amber-400">
            Cari lirik lengkap <ExternalLink size={14} />
          </a>
        </div>
      </div>

      {editing && (
        <div className="mt-4">
          <textarea value={draft} onChange={e => setDraft(e.target.value)} rows={10}
            placeholder="Tempel lirik lagunya di sini… chord akan dipasang otomatis di atas barisnya."
            className="w-full rounded-2xl border border-stone-700 bg-stone-950 p-4 text-[15px] leading-relaxed text-stone-100 outline-none focus:border-amber-500/60" />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button onClick={save} className="rounded-full bg-amber-500 px-5 py-2.5 text-sm font-bold text-stone-950 transition active:scale-95">Pasang chord</button>
            <button onClick={() => setEditing(false)} className="rounded-full border border-stone-700 px-5 py-2.5 text-sm text-stone-200 transition active:scale-95">Batal</button>
            {lyrics && (
              <button onClick={clear} className="inline-flex items-center gap-1.5 rounded-full border border-red-500/40 px-4 py-2.5 text-sm text-red-300 transition active:scale-95">
                <Trash2 size={14} /> Hapus lirikku
              </button>
            )}
          </div>
          <p className="mt-2 text-xs text-stone-500">Lirikmu hanya tersimpan di browser perangkat ini, tidak dikirim ke server mana pun.</p>
        </div>
      )}

      {lyrics && !editing ? (
        <div className="mt-6 space-y-5">
          {pastedLines.map((line, li) => {
            if (!line.trim()) return <div key={li} className="h-3" />;
            const words = line.trim().split(/\s+/);
            const perLine = Math.min(progression.length, Math.max(1, Math.ceil(words.length / 4)));
            const chunks: string[][] = Array.from({ length: perLine }, () => []);
            words.forEach((w, wi) => chunks[Math.min(perLine - 1, Math.floor(wi / Math.ceil(words.length / perLine)))].push(w));
            return (
              <p key={li} className="flex flex-wrap gap-x-6 gap-y-3 leading-none">
                {chunks.map((chunk, ci) => (
                  <span key={ci} className="inline-flex flex-col">
                    <span className="font-mono text-base font-bold text-amber-400">
                      {transposeChord(progression[(li * perLine + ci) % progression.length], shift)}
                    </span>
                    <span className="mt-1 text-[15px] leading-snug text-stone-200">{chunk.join(" ")}</span>
                  </span>
                ))}
              </p>
            );
          })}
          <p className="text-xs text-stone-500">Chord dipasang mengikuti progresi {progression.join(" – ")} dan ikut bergeser saat transpose. Sesuaikan posisi dengan telingamu.</p>
        </div>
      ) : !editing && (
        <>
          <p className="mt-1 text-sm text-stone-400">
            Chord di atas penanda baris — atau tempel lirikmu sendiri dan chord-nya dipasang otomatis, lengkap dengan transpose &amp; auto-scroll.
          </p>
          <div className="mt-5 space-y-7">
            {song.sections.map(sec => {
              const isChorus = /chorus|reff/i.test(sec.name);
              const lines: string[][] = [];
              for (let i = 0; i < sec.chords.length; i += 4) lines.push(sec.chords.slice(i, i + 4));
              return (
                <div key={sec.name}>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-amber-400">[{sec.name}]</p>
                  <div className="mt-3 space-y-4">
                    {lines.map((line, li) => (
                      <p key={li} className="flex flex-wrap gap-x-6 gap-y-3 leading-none">
                        {line.map((c, ci) => (
                          <span key={ci} className="inline-flex flex-col">
                            <span className="font-mono text-base font-bold text-amber-400">{transposeChord(c, shift)}</span>
                            <span className="mt-1 text-[15px] text-stone-300">
                              {ci === 0
                                ? (isChorus && li === 0 ? `${titleCue}…` : li === 0 ? "masuk vokal…" : "lanjut…")
                                : "····"}
                            </span>
                          </span>
                        ))}
                      </p>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
