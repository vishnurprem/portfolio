import type { Metadata } from "next";
import { PlayOffline } from "@/components/sketch/Offline";
import s from "@/components/sketch/offline.module.css";

export const metadata: Metadata = {
  title: "You’re offline",
  robots: { index: false, follow: false },
};

/** Shown by the service worker when a page can't load without a connection. */
export default function OfflinePage() {
  return (
    <section className={s.screen} aria-labelledby="offline-title">
      <div className={s.card}>
        <svg className={s.signal} viewBox="0 0 8 8" aria-hidden="true" shapeRendering="crispEdges">
          <rect x="0" y="6" width="1" height="2" fill="#fff" />
          <rect x="2" y="4" width="1" height="4" fill="rgba(255,255,255,.25)" />
          <rect x="4" y="2" width="1" height="6" fill="rgba(255,255,255,.25)" />
          <rect x="6" y="4" width="1" height="4" fill="rgba(255,255,255,.25)" />
          {/* a small pixel X: no bars */}
          {[[5, 0], [7, 0], [6, 1], [5, 2], [7, 2]].map(([x, y]) => <rect key={`${x}${y}`} x={x} y={y} width="1" height="1" fill="var(--accent)" />)}
        </svg>
        <span className={s.kicker}>No signal</span>
        <h1 id="offline-title" className={s.title}>You’re offline.</h1>
        <p className={s.text}>
          This page needs a connection. While you wait, my ID card is right here. Smash some doodles and chip away at my name.
        </p>
        <PlayOffline />
        <p className={s.small}>Your best score is kept on this device. The leaderboard comes back when you do.</p>
      </div>
    </section>
  );
}
