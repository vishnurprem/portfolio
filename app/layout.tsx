import type { Metadata, Viewport } from "next";
import { Anton, IBM_Plex_Mono, Instrument_Serif, Inter, Pixelify_Sans } from "next/font/google";
import { SiteNav } from "@/components/navigation/SiteNav";
import { NextChapter } from "@/components/layout/NextChapter";
import { AudioProvider } from "@/components/audio/AudioProvider";
import { CRTOverlay } from "@/components/layout/CRTOverlay";
import { profile } from "@/content/profile";
import "./globals.css";

/* Anton stands in for HUMANE / Saint Regus (commercial, not licensed here).
   Pixelify Sans is the retro-technical face, used only on the CRT and in
   a few retro labels. See docs/DECISIONS.md → Typography substitutions. */
const display = Anton({ subsets: ["latin"], weight: "400", variable: "--ff-anton", display: "swap" });
const pixel = Pixelify_Sans({ subsets: ["latin"], weight: ["400", "600"], variable: "--ff-pixel", display: "swap" });
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--ff-instrument-serif",
  display: "swap",
});
const sans = Inter({ subsets: ["latin"], variable: "--ff-inter", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--ff-plex-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title: {
    default: "Vishnu R Prem — Product Designer",
    template: "%s — Vishnu R Prem",
  },
  description:
    "Vishnu R Prem is a product designer from Kerala, India, with a filmmaker's perspective — designing consumer, enterprise and spatial products through curiosity, strategy and storytelling.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Vishnu R Prem — The Next Frame",
    locale: "en_IN",
    url: "/",
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

/**
 * Runs before first paint.
 * - flags JS (reveal styles never hide content for no-JS visitors)
 * - picks the computer-portal mode for the homepage:
 *   portal-cinematic → scroll-driven camera push-in into the CRT
 *   portal-static    → reduced motion, Save-Data or ≤2 cores: a still
 *                      computer introduction followed by the hero
 *   (ComputerPortal may switch to portal-collapsed on internal navigation
 *   so the intro never replays unasked.)
 */
const introBootScript = `(function(){var d=document.documentElement;d.classList.add('js');
var m='portal-cinematic';try{var rm=matchMedia('(prefers-reduced-motion: reduce)').matches,
c=navigator.connection,sd=c&&c.saveData,lo=(navigator.hardwareConcurrency||4)<=2;
if(rm||sd||lo)m='portal-static';}catch(e){}d.classList.add(m);
setTimeout(function(){if(location.pathname==='/'&&!d.dataset.portalReady){d.classList.remove('portal-cinematic');d.classList.add('portal-static');}},6000);})();`;

export const viewport: Viewport = {
  themeColor: "#141512",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${pixel.variable} ${serif.variable} ${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Flag JS before paint so reveal styles never hide content for no-JS visitors */}
        <script dangerouslySetInnerHTML={{ __html: introBootScript }} />
      </head>
      <body>
        <AudioProvider>
          <a href="#main" className="skip-link">
            Skip to content
          </a>
          <SiteNav />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <NextChapter />
          <CRTOverlay />
          <div className="grain" aria-hidden="true" />
        </AudioProvider>
      </body>
    </html>
  );
}
