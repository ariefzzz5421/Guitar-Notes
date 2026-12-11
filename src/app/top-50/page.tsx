import { SONGS, CATEGORIES } from "@/data/songs";
import SongCard from "@/components/SongCard";
export const metadata = {
  title: "Top 50 Trending — Chord Kunci Mudah | Guitar Notes",
  description: "Top 50 lagu trending Indonesia (Spotify ID, 9 Desember 2026) dengan chord kunci mudah, transpose, trainer petikan, dan gitar 3D.",
};
export default function Top50Page() {
  const cat = CATEGORIES.find(c => c.slug === "top-50")!;
  const songs = SONGS.filter(s => s.cat === "top-50").sort((a, b) => a.rank - b.rank);
  return (
    <div className="py-10">
      <h1 className="font-serif text-5xl font-bold text-stone-50">Top 50 <span style={{ color: cat.accent }}>Trending</span></h1>
      <p className="mt-3 max-w-xl text-lg text-stone-400">{cat.desc} Chord ditampilkan dalam kunci biasa yang ramah open chord; kunci asli dicatat bila diketahui.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {songs.map(s => <SongCard key={s.slug} song={s} accent={cat.accent} />)}
      </div>
    </div>
  );
}
