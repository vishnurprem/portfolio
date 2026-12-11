import type { Metadata } from "next";
import { Caveat } from "next/font/google";
import { profile } from "@/content/profile";
import { RevealObserver, SketchNav } from "@/components/sketch/SketchChrome";
import styles from "@/components/sketch/shell.module.css";

/* Handwriting is used only for small notes and kickers. */
const hand = Caveat({ subsets: ["latin"], weight: ["400", "600"], variable: "--ff-caveat", display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "Vishnu R Prem — Product Designer",
    template: "%s — Vishnu R Prem",
  },
  description:
    "Vishnu R Prem is a product designer from Kerala, India, with 10+ years in UX. Case studies in enterprise logistics and spatial construction software.",
  // The sketch site is one of two options; it stays out of search until it's chosen.
  robots: { index: false, follow: false },
};

export default function SketchLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${hand.variable} ${styles.root}`}>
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
            {profile.email && (
              <li>
                <a href={`mailto:${profile.email}`}>{profile.email}</a>
              </li>
            )}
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
            <li>
              <a href="/">3D version</a>
            </li>
          </ul>
          <p className={styles.colophon}>
            © {new Date().getFullYear()} Vishnu R Prem. Designed in Figma, built in code.
          </p>
        </div>
      </footer>
      <div className={styles.crt} aria-hidden="true">
        <i className={styles.scan} />
        <i className={styles.glass} />
        <i className={styles.tube} />
      </div>
      <RevealObserver />
    </div>
  );
}
