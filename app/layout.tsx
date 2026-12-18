import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { profile } from "@/content/profile";
import { INTRO_KEY } from "@/components/sketch/introKey";
import "./globals.css";

const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--ff-instrument-serif",
  display: "swap",
});
const sans = Inter({ subsets: ["latin"], variable: "--ff-inter", display: "swap" });

/** search results: Google shows about 155 characters */
const description =
  "Vishnu R Prem is a Product Design Lead from Kerala, India with 12+ years in product, brand and motion. Case studies in logistics, social audio and B2B AI.";
/** share cards: most platforms cut at about 125 characters; this is the LinkedIn cover's line */
const shareDescription = "I design products. I build what I imagine. 12+ years in product, brand and motion, from Kerala, India.";

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title: {
    default: "Vishnu R Prem — Product Design Lead, Kerala, India",
    template: "%s — Vishnu R Prem, Product Design Lead",
  },
  description,
  applicationName: "Vishnu R Prem",
  authors: [{ name: profile.name, url: profile.siteUrl }],
  creator: profile.name,
  keywords: [
    "Vishnu R Prem",
    "Vishnu Prem",
    "product designer",
    "UX designer",
    "UI designer",
    "product designer Kerala",
    "UX designer India",
    "design portfolio",
    "case studies",
    "motion design",
    "Lottie animation",
    "gamification",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Vishnu R Prem",
    title: "Vishnu R Prem — Product Design Lead",
    description: shareDescription,
    locale: "en_IN",
    url: "/",
  },
  twitter: { card: "summary_large_image", title: "Vishnu R Prem — Product Design Lead", description: shareDescription },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  formatDetection: { telephone: false },
};

/**
 * Runs before first paint: flags JS (reveal styles never hide content for
 * no-JS visitors) and lets returning visitors skip the home preloader.
 */
const bootScript = `(function(){var d=document.documentElement;d.classList.add('js');
if(location.pathname==='/'){try{if(sessionStorage.getItem('${INTRO_KEY}')){d.dataset.introSeen='true';d.dataset.entered='true';}}catch(e){}}})();`;

/** Structured data: who this site is about. */
const personLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${profile.siteUrl}/#person`,
      name: profile.name,
      jobTitle: profile.role,
      url: profile.siteUrl,
      image: `${profile.siteUrl}/images/about-portrait-studio.webp`,
      address: { "@type": "PostalAddress", addressRegion: "Kerala", addressCountry: "IN" },
      knowsAbout: ["Product design", "UX design", "UI design", "Interaction design", "Motion design", "Gamification", "Design systems"],
      sameAs: [profile.linkedin, profile.behance, profile.dribbble, profile.instagram].filter(Boolean),
    },
    {
      "@type": "WebSite",
      "@id": `${profile.siteUrl}/#website`,
      url: profile.siteUrl,
      name: profile.name,
      publisher: { "@id": `${profile.siteUrl}/#person` },
      inLanguage: "en",
    },
  ],
};

export const viewport: Viewport = {
  themeColor: "#fdfdfb",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }} />
      </head>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
