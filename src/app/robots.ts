import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://parniestore.com";
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/account", "/cart", "/checkout"] },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
