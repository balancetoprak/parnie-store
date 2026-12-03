import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://parniestore.com";
  const now = new Date();
  const routes = [
    { path: "/", priority: 1, changeFrequency: "daily" as const },
    { path: "/cheats", priority: 0.9, changeFrequency: "daily" as const },
    { path: "/status", priority: 0.8, changeFrequency: "hourly" as const },
    { path: "/reviews", priority: 0.7, changeFrequency: "daily" as const },
    { path: "/support", priority: 0.7, changeFrequency: "weekly" as const },
    { path: "/guides", priority: 0.7, changeFrequency: "weekly" as const },
    { path: "/terms", priority: 0.3, changeFrequency: "monthly" as const },
    { path: "/privacy", priority: 0.3, changeFrequency: "monthly" as const },
  ];
  return routes.map(r => ({ url: `${base}${r.path}`, lastModified: now, changeFrequency: r.changeFrequency, priority: r.priority }));
}
