"use client";

import { useState } from "react";
import { SketchPreloader } from "./SketchPreloader";
import { SketchOpening } from "./SketchOpening";
import styles from "./sketch.module.css";

export function SketchHome({ logoSvg }: { logoSvg: string }) {
  const [ready, setReady] = useState(false);

  return (
    <div className={styles.paper} data-ready={ready ? "true" : "false"}>
      <a href="#hero" className={styles.skip}>
        Skip to content
      </a>

      <header className={styles.nav}>
        <a href="/sketch" className={styles.navLogo} aria-label="Vishnu R Prem, home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/brand/logo-script.svg" alt="" width={1070} height={787} />
        </a>
        <nav aria-label="Main">
          <ul className={styles.navLinks}>
            <li>
              <a href="/work">Work</a>
            </li>
            <li>
              <a href="/contact">Contact</a>
            </li>
            <li>
              <a href="/" className={styles.navAlt}>
                3D version
              </a>
            </li>
          </ul>
        </nav>
      </header>

      <main>
        <SketchOpening ready={ready} />
      </main>

      {!ready && <SketchPreloader logoSvg={logoSvg} onDone={() => setReady(true)} />}
    </div>
  );
}
