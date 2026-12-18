"use client";

import { useEffect, useRef } from "react";
import s from "./life.module.css";

/** Vishnu collected stamps as a kid, so discovered memories become stamps in an album. Optional, never blocks the story. */
export const STAMPS = [
  { id: "arcade", no: 1, title: "Story Mode", img: "/images/life-exe/polaroid-03.webp", period: "now", memory: "Press start.", chapter: "00", value: "1P" },
  { id: "bsa", no: 2, title: "BSA Mongoose", img: "/images/life-exe/bike-bsa-mongoose.webp", period: "childhood", memory: "My first BMX.", chapter: "02", value: "₹2" },
  { id: "herc", no: 3, title: "Hercules", img: "/images/life-exe/bike-hercules.webp", period: "c. 2005", memory: "The bigger bike.", chapter: "02", value: "₹3" },
  { id: "kin", no: 4, title: "Kinetic Honda", img: "/images/life-exe/scooter-kinetic-honda.webp", period: "to confirm", memory: "First motor.", chapter: "02", value: "₹5" },
  { id: "tv", no: 5, title: "Onida TV", img: "/images/life-exe/tv-onida.webp", period: "at home", memory: "Cartoons after school.", chapter: "03", value: "₹1" },
  { id: "ibm", no: 6, title: "IBM PC", img: "/images/life-exe/polaroid-09.webp", period: "2004", memory: "Something to understand.", chapter: "04", value: "₹10" },
] as const;
export type StampId = (typeof STAMPS)[number]["id"];

export function Album({ found, onClose }: { found: StampId[]; onClose: () => void }) {
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    close.current?.focus();
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className={s.albumBack} role="dialog" aria-modal="true" aria-label="Memory album" onClick={onClose}>
      <div className={s.album} onClick={(e) => e.stopPropagation()}>
        <header className={s.albumHead}>
          <span className={s.hand}>my collection</span>
          <h2>Memory Album</h2>
          <span className={s.pixel}>{found.length} / {STAMPS.length} found</span>
          <button ref={close} type="button" className={s.albumClose} onClick={onClose}>Close ✕</button>
        </header>
        <ul className={s.albumGrid}>
          {STAMPS.map((st) => {
            const got = found.includes(st.id);
            return (
              <li key={st.id} className={got ? s.stamp : `${s.stamp} ${s.stampEmpty}`}>
                {got ? (
                  <>
                    <span className={s.stampImg}><img src={st.img} alt="" /></span>
                    <span className={s.stampValue}>{st.value}</span>
                    <b>{st.title}</b>
                    <span className={s.stampMemory}>{st.memory}</span>
                    <span className={s.stampMeta}>No. {String(st.no).padStart(2, "0")} · {st.period} · ch {st.chapter}</span>
                  </>
                ) : (
                  <>
                    <span className={s.stampQ}>?</span>
                    <span className={s.stampMeta}>No. {String(st.no).padStart(2, "0")} · ch {st.chapter}</span>
                  </>
                )}
              </li>
            );
          })}
        </ul>
        <p className={s.albumHint}>Click things along the way (the bikes, the TV, the computer) to collect them.</p>
      </div>
    </div>
  );
}
