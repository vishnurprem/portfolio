"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import s from "./work.module.css";

export type WorkCat = "case" | "ux" | "motion" | "brand";
export type WorkItem = {
  href: string;
  title: string;
  note: string;
  cat: WorkCat;
  tags: string[];
  image?: { src: string; alt: string; w: number; h: number };
  /** a Lottie to play as the thumbnail when there is no image */
  lottie?: string;
  feature?: boolean;
};

const TABS: { id: "all" | WorkCat; label: string }[] = [
  { id: "all", label: "All" },
  { id: "case", label: "Case studies" },
  { id: "ux", label: "UX & UI" },
  { id: "motion", label: "Motion" },
  { id: "brand", label: "Branding" },
];
const CAT_LABEL: Record<WorkCat, string> = { case: "Case study", ux: "UX & UI", motion: "Motion", brand: "Branding" };

/** A small looping Lottie thumbnail, only playing while on screen. */
function LottieThumb({ src }: { src: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let a: { play(): void; pause(): void; destroy(): void } | null = null;
    let io: IntersectionObserver | null = null;
    let gone = false;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    import("lottie-web/build/player/lottie_svg").then(({ default: lottie }) => {
      if (gone) return;
      a = lottie.loadAnimation({ container: el, renderer: "svg", loop: true, autoplay: false, path: src });
      if (still) return;
      io = new IntersectionObserver(([e]) => (e.isIntersecting ? a?.play() : a?.pause()), { threshold: 0.2 });
      io.observe(el);
    });
    return () => { gone = true; io?.disconnect(); a?.destroy(); };
  }, [src]);
  return <div ref={box} className={s.lottie} aria-hidden="true" />;
}

export function WorkBrowser({ items }: { items: WorkItem[] }) {
  const [tab, setTab] = useState<"all" | WorkCat>("all");
  const reduced = useReducedMotion();

  // remember the filter in the URL (#motion etc.) so it can be shared and survives Back
  useEffect(() => {
    const h = window.location.hash.slice(1);
    if (TABS.some((t) => t.id === h)) setTab(h as WorkCat);
  }, []);
  const choose = (id: "all" | WorkCat) => {
    setTab(id);
    history.replaceState(null, "", id === "all" ? window.location.pathname : `#${id}`);
  };

  const shown = items.filter((it) => tab === "all" || it.cat === tab);
  const count = (id: "all" | WorkCat) => (id === "all" ? items.length : items.filter((i) => i.cat === id).length);

  return (
    <>
      <div className={s.tabs} role="toolbar" aria-label="Filter work by category">
        {TABS.map((t) => (
          <button key={t.id} type="button" className={s.tab} aria-pressed={tab === t.id} onClick={() => choose(t.id)}>
            {tab === t.id && !reduced && <motion.span layoutId="work-tab" className={s.tabPill} transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
            {tab === t.id && reduced && <span className={s.tabPill} />}
            <span className={s.tabText}>{t.label}</span>
            <span className={s.tabCount}>{count(t.id)}</span>
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">{shown.length} projects shown</p>

      <motion.ul layout={!reduced} className={s.grid}>
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((it, i) => (
            <motion.li
              key={it.href}
              layout={!reduced}
              className={s.item}
              data-feature={it.feature && tab === "all" ? "true" : undefined}
              initial={reduced ? false : { opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduced ? undefined : { opacity: 0, scale: 0.94, transition: { duration: 0.18 } }}
              transition={{ type: "spring", stiffness: 260, damping: 26, delay: reduced ? 0 : Math.min(i, 8) * 0.03 }}
            >
              <Link href={it.href} className={s.card}>
                <div className={s.media} data-kind={it.image ? "image" : "lottie"}>
                  {it.image ? (
                    <Image src={it.image.src} alt="" width={it.image.w} height={it.image.h} sizes="(max-width: 640px) 92vw, (max-width: 1100px) 46vw, 30vw" />
                  ) : it.lottie ? (
                    <LottieThumb src={it.lottie} />
                  ) : null}
                  <span className={s.chip}>{CAT_LABEL[it.cat]}</span>
                </div>
                <div className={s.body}>
                  <h2 className={s.title}>{it.title}</h2>
                  <p className={s.note}>{it.note}</p>
                  {it.tags.length > 0 && (
                    <ul className={s.tags}>
                      {it.tags.slice(0, 3).map((t) => <li key={t}>{t}</li>)}
                    </ul>
                  )}
                  <span className={s.go} aria-hidden="true">→</span>
                </div>
              </Link>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </>
  );
}
