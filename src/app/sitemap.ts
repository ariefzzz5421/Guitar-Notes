import type { MetadataRoute } from "next";
import { SONGS, CATEGORIES } from "@/data/songs";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://guitar-notes.vercel.app";
  return [
    { url: base, priority: 1 },
    { url: `${base}/top-50`, priority: 0.9 },
    { url: `${base}/playlist`, priority: 0.8 },
    ...CATEGORIES.map(c => ({ url: `${base}/kategori/${c.slug}`, priority: 0.8 })),
    ...SONGS.map(s => ({ url: `${base}/lagu/${s.slug}`, priority: 0.6 })),
  ];
}
