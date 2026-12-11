import { notFound } from "next/navigation";
import { SONGS, CATEGORIES } from "@/data/songs";
import SongCard from "@/components/SongCard";
export function generateStaticParams() { return CATEGORIES.map(c => ({ slug: c.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = CATEGORIES.find(c => c.slug === slug);
  return { title: cat ? `Top 10 ${cat.name} — Guitar Notes` : "Guitar Notes", description: cat?.desc };
}
export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = CATEGORIES.find(c => c.slug === slug);
  if (!cat) notFound();
  return (
    <div className="py-10">
      <h1 className="font-serif text-5xl font-bold text-stone-50">{cat.slug === "top-50" ? "Top 50" : "Top 10"} <span style={{ color: cat.accent }}>{cat.slug === "top-50" ? "Trending" : cat.name}</span></h1>
      <p className="mt-3 max-w-xl text-lg text-stone-400">{cat.desc}</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SONGS.filter(s => s.cat === cat.slug).map(s => <SongCard key={s.slug} song={s} accent={cat.accent} />)}
      </div>
    </div>
  );
}
