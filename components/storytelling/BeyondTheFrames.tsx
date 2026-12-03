"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { playCategories, playItems, type PlayCategory } from "@/content/playground";
import styles from "./BeyondTheFrames.module.css";

/**
 * SCENE 05 — BEYOND THE FRAMES
 * A strip of film you can drag, scroll, swipe or step through with buttons
 * and arrow keys. Filters are real buttons with aria-pressed.
 */
export function BeyondTheFrames({ showHeader = true }: { showHeader?: boolean }) {
  const [filter, setFilter] = useState<PlayCategory | "all">("all");
  const strip = useRef<HTMLUListElement>(null);
  const drag = useRef({ down: false, x: 0, left: 0, moved: false });

  const items = filter === "all" ? playItems : playItems.filter((i) => i.category === filter);

  const step = (dir: 1 | -1) => {
    const el = strip.current;
    if (!el) return;
    const card = el.querySelector("li");
    const w = card ? card.getBoundingClientRect().width + 12 : 320;
    el.scrollBy({ left: dir * w, behavior: "smooth" });
  };

  const label = (c: PlayCategory) => playCategories.find((p) => p.id === c)?.label ?? c;

  return (
    <section
      className={styles.root}
      data-surface="ivory"
      data-scene="05"
      data-scene-label="There's more to me than design"
      data-audio-scene="playground"
      aria-labelledby="beyond-title"
    >
      <div className="container">
        {showHeader && (
          <header className={`grid ${styles.head}`}>
            <p className={`t-mono ${styles.kicker}`}>
              <span>Scene 05</span> The creative playground
            </p>
            <h2 id="beyond-title" className={`t-h2 ${styles.title}`}>
              There&rsquo;s more to me <em className="t-serif">than design.</em>
            </h2>
            <p className={`t-muted ${styles.lead}`}>
              Motion studies, brand work, photographs from the road and things I build to learn. Less polished than the
              case studies — on purpose.
            </p>
          </header>
        )}
        {!showHeader && <h2 id="beyond-title" className="sr-only">Creative work</h2>}

        <div className={styles.controls}>
          <div className={styles.filters} role="group" aria-label="Filter by category">
            <button type="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
              All <span>{playItems.length}</span>
            </button>
            {playCategories.map((c) => (
              <button key={c.id} type="button" aria-pressed={filter === c.id} onClick={() => setFilter(c.id)}>
                {c.label} <span>{playItems.filter((i) => i.category === c.id).length}</span>
              </button>
            ))}
          </div>
          <div className={styles.arrows}>
            <button type="button" onClick={() => step(-1)} aria-label="Previous frames">
              ←
            </button>
            <button type="button" onClick={() => step(1)} aria-label="Next frames">
              →
            </button>
          </div>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        Showing {items.length} {filter === "all" ? "items" : `${label(filter)} items`}
      </p>
      <div className={styles.film} data-nav-surface="black">
        <ul
          ref={strip}
          className={styles.strip}
          tabIndex={0}
          aria-label="Creative work, scrollable. Use arrow keys or the previous and next buttons."
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") {
              e.preventDefault();
              step(1);
            }
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              step(-1);
            }
          }}
          onPointerDown={(e) => {
            if (e.pointerType !== "mouse" || !strip.current) return;
            drag.current = { down: true, x: e.clientX, left: strip.current.scrollLeft, moved: false };
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d.down || !strip.current) return;
            const dx = e.clientX - d.x;
            if (Math.abs(dx) > 4) {
              d.moved = true;
              strip.current.dataset.dragging = "";
            }
            strip.current.scrollLeft = d.left - dx;
          }}
          onPointerUp={() => {
            drag.current.down = false;
            if (strip.current) delete strip.current.dataset.dragging;
          }}
          onPointerLeave={() => {
            drag.current.down = false;
            if (strip.current) delete strip.current.dataset.dragging;
          }}
          onClickCapture={(e) => {
            // a drag should not also open a link
            if (drag.current.moved) {
              e.preventDefault();
              e.stopPropagation();
              drag.current.moved = false;
            }
          }}
        >
          {items.map((item, i) => {
            const inner = (
              <>
                <div className={styles.cell} data-kind={item.image ? "photo" : "slate"}>
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.imageAlt ?? ""}
                      fill
                      sizes="(min-width: 1024px) 24vw, 72vw"
                      className={styles.img}
                      draggable={false}
                    />
                  ) : (
                    <div className={styles.slate}>
                      <span className="t-mono">{label(item.category)}</span>
                      <span className={styles.slateTitle}>{item.title}</span>
                      <span className={`t-mono ${styles.slateFoot}`}>
                        {item.href ? "Open externally ↗" : item.id === "lab-site" ? "You're inside it" : "In progress"}
                      </span>
                    </div>
                  )}
                  <span className={`t-mono ${styles.edge}`} aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}A
                  </span>
                </div>
                <div className={styles.meta}>
                  <span className={styles.metaTitle}>{item.title}</span>
                  <span className="t-mono">{item.note}</span>
                </div>
              </>
            );
            return (
              <li key={item.id} className={styles.item}>
                {item.href ? (
                  <a href={item.href} target="_blank" rel="noopener noreferrer" className={styles.link} draggable={false}>
                    {inner}
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                ) : (
                  <div className={styles.link}>{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {showHeader && (
        <div className={`container ${styles.more}`}>
          <Link href="/playground" className="btn btn--ghost">
            Enter the playground <span className="btn-arrow" aria-hidden="true">→</span>
          </Link>
        </div>
      )}
    </section>
  );
}
