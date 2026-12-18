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

/* Positioning from the brief: a hands-on product design lead who turns messy problems into
   testable prototypes with design, code and AI, for senior, lead and consulting roles. */
/** search results: Google shows about 155 characters */
const description =
  "Vishnu R Prem is a hands-on Product Design Lead from Kerala. 12+ years turning messy product problems into testable prototypes with design, code and AI.";
/** share cards: most platforms cut at about 125 characters (LinkedIn shows only the title) */
const shareDescription =
  "I turn messy product problems into prototypes teams can test, then help them ship. 12+ years in product, brand and motion.";
/** what LinkedIn, WhatsApp and Slack show in bold under the image */
const shareTitle = "Vishnu R Prem — Leading Design, Building with AI";
/** the browser tab and Google's blue link (about 60 characters) */
const homeTitle = "Vishnu R Prem — Leading Design, Building with AI";

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title: {
    default: homeTitle,
    // short, so case-study titles fit Google's ~60 characters
    template: "%s — Vishnu R Prem",
  },
  description,
  applicationName: "Vishnu R Prem",
  authors: [{ name: profile.name, url: profile.siteUrl }],
  creator: profile.name,
  keywords: [
    "Vishnu R Prem",
    "Vishnu Prem",
    "product design lead",
    "senior product designer",
    "design lead",
    "product design consultant",
    "product designer",
    "UX designer",
    "UI designer",
    "AI prototyping",
    "design systems",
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
    title: shareTitle,
    description: shareDescription,
    locale: "en_IN",
    url: "/",
  },
  twitter: { card: "summary_large_image", title: shareTitle, description: shareDescription },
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
