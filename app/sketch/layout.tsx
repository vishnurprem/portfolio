import type { Metadata } from "next";
import Link from "next/link";
import { Caveat, Press_Start_2P } from "next/font/google";
import { profile } from "@/content/profile";
import { RevealObserver, SketchNav } from "@/components/sketch/SketchChrome";
import { ServiceWorker } from "@/components/sketch/Offline";
import styles from "@/components/sketch/shell.module.css";

/* Handwriting is used only for small notes and kickers. */
const hand = Caveat({ subsets: ["latin"], weight: ["400", "600"], variable: "--ff-caveat", display: "swap" });
/* Pixel type, only for the arcade "start game" button. */
const pixel = Press_Start_2P({ subsets: ["latin"], weight: "400", variable: "--ff-pixel", display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "Vishnu R Prem — Product Designer",
    template: "%s — Vishnu R Prem",
  },
  description:
    "Vishnu R Prem is a product designer from Kerala, India, with 12+ years in UX. Case studies in enterprise logistics and spatial construction software.",
  // The sketch site is one of two options; it stays out of search until it's chosen.
};

export default function SketchLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${hand.variable} ${pixel.variable} ${styles.root}`}>
      <a href="#main" className={styles.skip}>
        Skip to content
      </a>
      <SketchNav />
      <main id="main" tabIndex={-1} style={{ outline: "none" }}>
        {children}
      </main>
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <p className={styles.footerNote}>
            Thanks for dropping by.
            <br />
            The coffee&apos;s on me.
          </p>
          <ul className={styles.footerLinks}>
            <li>
              <Link href="/sketch/contact">Write to me</Link>
            </li>
            {profile.linkedin && (
              <li>
                <a href={profile.linkedin} target="_blank" rel="noreferrer">
                  LinkedIn
                </a>
              </li>
            )}
            {profile.behance && (
              <li>
                <a href={profile.behance} target="_blank" rel="noreferrer">
                  Behance
                </a>
              </li>
            )}
            {profile.dribbble && (
              <li>
                <a href={profile.dribbble} target="_blank" rel="noreferrer">
                  Dribbble
                </a>
              </li>
            )}
            {profile.instagram && (
              <li>
                <a href={profile.instagram} target="_blank" rel="noreferrer">
                  Instagram
                </a>
              </li>
            )}
          </ul>
          <p className={styles.colophon}>
            © {new Date().getFullYear()} Vishnu R Prem. Designed and developed at home.
          </p>
        </div>
      </footer>
      <div className={styles.crt} aria-hidden="true">
        <i className={styles.scan} />
        <i className={styles.glass} />
        <i className={styles.tube} />
      </div>
      <RevealObserver />
      <ServiceWorker />
    </div>
  );
}
