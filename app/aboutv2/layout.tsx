import { PortalArrive } from "@/components/sketch/PortalLink";
import { CoffeeBot } from "@/components/sketch/CoffeeBot";
import shell from "@/components/sketch/shell.module.css";
import { Caveat, IBM_Plex_Mono, Press_Start_2P } from "next/font/google";

/* Story Mode has its own world: no portfolio nav or footer. It keeps the portfolio's rounded CRT
   screen and Brewbot, so it still feels like the same site. Instrument Serif and Inter come from the root layout. */
const hand = Caveat({ subsets: ["latin"], weight: ["400", "600"], variable: "--ff-caveat", display: "swap" });
const pixel = Press_Start_2P({ subsets: ["latin"], weight: "400", variable: "--ff-pixel", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--ff-mono", display: "swap" });

export default function LifeExeLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${hand.variable} ${pixel.variable} ${mono.variable}`}>
      <PortalArrive />
      {children}
      {/* display: contents keeps the shell's colours and sizes (for the bezel and Brewbot) without its box or type styles */}
      <div className={shell.root} style={{ display: "contents" }}>
        <div className={shell.crt} aria-hidden="true" data-crt>
          <i className={shell.scan} />
          <i className={shell.glass} />
          <i className={shell.tube} />
        </div>
        <CoffeeBot />
      </div>
    </div>
  );
}
