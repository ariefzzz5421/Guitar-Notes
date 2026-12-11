import PlaylistPlayer from "@/components/PlaylistPlayer";
export const metadata = {
  title: "Playlist — Preview Lagu | Guitar Notes",
  description: "Dengarkan preview 30 detik lagu-lagu di Guitar Notes: Top 50 trending, pop Indo, rock, dangdut.",
};
export default function PlaylistPage() {
  return (
    <div className="py-10">
      <h1 className="font-serif text-5xl font-bold text-stone-50">Play<em className="text-amber-400">list</em></h1>
      <p className="mt-3 max-w-xl text-lg text-stone-400">Preview 30 detik dari lagu yang sama dengan yang kamu pelajari chord-nya.</p>
      <div className="mt-8"><PlaylistPlayer /></div>
    </div>
  );
}
