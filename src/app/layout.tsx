import type { Metadata } from "next";
import { Bebas_Neue, Outfit } from "next/font/google";
import "./globals.css";

const bebas = Bebas_Neue({ weight: "400", subsets: ["latin"], variable: "--font-bebas", display: "swap" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit", display: "swap" });
import AnalyticsTracker from "@/components/analytics-tracker";
import CookieBanner from "@/components/cookie-banner";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://your-domain.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "ParnieStore - Premium Digital Gaming Store", template: "%s | ParnieStore" },
  description: "ParnieStore is a premium digital gaming store with transparent product status, manual TRC20 checkout, fast account delivery, and 24/7 support.",
  applicationName: "ParnieStore",
  keywords: ["digital gaming store", "game products", "product status", "TRC20 checkout", "ParnieStore"],
  alternates: { canonical: "/" },
  icons: {
    icon: [{ url: "/brand/parniestore-icon.svg", type: "image/svg+xml" }],
    shortcut: ["/brand/parniestore-icon.svg"],
    apple: [{ url: "/brand/parniestore-icon.svg" }],
  },
  openGraph: {
    type: "website",
    siteName: "ParnieStore",
    url: siteUrl,
    title: "ParnieStore - Premium Digital Gaming Store",
    description: "Premium digital gaming products with transparent status, secure manual TRC20 checkout, and fast account delivery.",
    images: [{ url: "/brand/parniestore-logo.svg", width: 1200, height: 630, alt: "ParnieStore" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "ParnieStore - Premium Digital Gaming Store",
    description: "Premium digital gaming products with transparent status and fast account delivery.",
    images: ["/brand/parniestore-logo.svg"],
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  category: "technology",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: "ParnieStore",
    url: siteUrl,
    description: "Premium digital gaming store with transparent status and secure manual TRC20 checkout.",
    brand: { "@type": "Brand", name: "ParnieStore" },
  };
  return <html lang="en" className={`${outfit.variable} ${bebas.variable}`}><body className={outfit.className}><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} /><AnalyticsTracker />{children}<CookieBanner /></body></html>;
}

