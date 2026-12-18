import type { Metadata } from "next";

/**
 * Metadata for a plain page: its own title, description and canonical, and share cards
 * (LinkedIn, WhatsApp, X) that name this page instead of falling back to the home page's.
 * The share image comes from app/opengraph-image.png, which every route inherits.
 */
export function pageMeta({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  const shareTitle = `${title} — Vishnu R Prem`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: "Vishnu R Prem", locale: "en_IN", url: path, title: shareTitle, description },
    twitter: { card: "summary_large_image", title: shareTitle, description },
  };
}
