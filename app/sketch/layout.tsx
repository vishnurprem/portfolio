import type { Metadata } from "next";
import { Caveat } from "next/font/google";

/* Handwriting is used only for small notes (preloader lines, hints). */
const hand = Caveat({ subsets: ["latin"], weight: ["400", "600"], variable: "--ff-caveat", display: "swap" });

export const metadata: Metadata = {
  title: "Sketch",
  description: "Vishnu R Prem — Product Designer. A hand-drawn version of the portfolio.",
  alternates: { canonical: "/sketch" },
  // An exploration, kept alongside the 3D site; not indexed until chosen.
  robots: { index: false, follow: false },
};

export default function SketchLayout({ children }: { children: React.ReactNode }) {
  return <div className={hand.variable}>{children}</div>;
}
