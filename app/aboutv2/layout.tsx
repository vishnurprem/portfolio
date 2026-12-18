import { PortalArrive } from "@/components/sketch/PortalLink";
import { Caveat, IBM_Plex_Mono, Press_Start_2P } from "next/font/google";

/* Story Mode has its own world: no portfolio nav, footer, CRT bezel or Brewbot.
   Instrument Serif and Inter come from the root layout. */
const hand = Caveat({ subsets: ["latin"], weight: ["400", "600"], variable: "--ff-caveat", display: "swap" });
const pixel = Press_Start_2P({ subsets: ["latin"], weight: "400", variable: "--ff-pixel", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--ff-mono", display: "swap" });

export default function LifeExeLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${hand.variable} ${pixel.variable} ${mono.variable}`}><PortalArrive />{children}</div>;
}
