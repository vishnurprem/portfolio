import type { Metadata } from "next";
import Image from "next/image";
import { PageHeader } from "@/components/layout/PageHeader";
import { Reveal } from "@/components/motion/Reveal";
import { chapters } from "@/content/chapters";
import styles from "./story.module.css";

export const metadata: Metadata = {
  title: "Story",
  description:
    "From a small town in Kerala to a bigger canvas — the personal story behind product designer Vishnu R Prem.",
  alternates: { canonical: "/story" },
};

const reels = [
  {
    id: "kerala",
    n: "I",
    title: "Kerala, and a window",
    body: "A small town, coconut palms, backwaters — and a world that seemed much bigger than the one outside the window.",
    image: "/images/photos/kerala-backwaters-laugh.jpg",
    alt: "Vishnu laughing beside the Kerala backwaters, black and white.",
    layout: "full",
  },
  {
    id: "first-computer",
    n: "II",
    title: "The first computer",
    body: "An old IBM PC running Windows ME, and no one to ask. Just curiosity, Photoshop, video editing, and a lot of breaking things to see how they worked.",
    image: "/images/brand/old-pc-cutout.png",
    alt: "Halftone illustration of an old beige computer with a CRT monitor.",
    layout: "split",
  },
  {
    id: "film",
    n: "III",
    title: "Engineering by day, films by night",
    body: "Mechanical engineering taught me how things are built. PRO18 MEDIA — the short film initiative I started in college — taught me how they are felt.",
    image: null,
    alt: "",
    layout: "split-flip",
  },
  {
    id: "work",
    n: "IV",
    title: "Learning the whole machine",
    body: "Graphic design, social and digital marketing, software QA, product management. Each one a different seat in the same room.",
    image: "/images/photos/portrait-workstation.jpg",
    alt: "Vishnu at his desk in a green t-shirt, arms folded, looking at the camera.",
    layout: "split",
  },
  {
    id: "design",
    n: "V",
    title: "Finding design",
    body: "I didn't stumble into design — I grew into it. Since 2014 I've designed mobile apps and enterprise platforms, led teams and mentored designers.",
    image: "/images/photos/portrait-window-light.jpg",
    alt: "Close-up portrait of Vishnu in warm window light, half his face in frame.",
    layout: "split-flip",
  },
  {
    id: "now",
    n: "VI",
    title: "The present, and what's next",
    body: "Consumer audio at Speed Radio. Unreal Engine, motion, AI-assisted prototypes. And whenever I can, a motorcycle and the next trip to plan.",
    image: "/images/photos/lens-motorcycle-hills.jpg",
    alt: "Vishnu on an adventure motorcycle on a misty hill road.",
    layout: "full",
  },
] as const;

export default function StoryPage() {
  return (
    <>
      <PageHeader
        scene="Story"
        label="From a small town. To a bigger canvas."
        surface="forest"
        lines={[
          <>A story still</>,
          <>
            in the <em className="t-serif">making.</em>
          </>,
        ]}
        lead="Six reels, roughly in order. Skip around — every chapter stands on its own."
      >
        <nav aria-label="Story chapters" className={styles.chapterNav}>
          <ol>
            {reels.map((r) => (
              <li key={r.id}>
                <a href={`#${r.id}`}>
                  <span className="t-mono">{r.n}</span> {r.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </PageHeader>

      <div data-surface="ivory">
        {reels.map((r) => (
          <section key={r.id} id={r.id} className={styles.reel} data-layout={r.layout} aria-labelledby={`${r.id}-h`}>
            <div className={`container ${styles.reelGrid}`}>
              <Reveal className={styles.reelMedia}>
                <div className={`reveal-frame ${styles.mediaBox}`} data-kind={r.image?.includes("brand") ? "illo" : "photo"}>
                  {r.image ? (
                    <Image src={r.image} alt={r.alt} fill sizes="(min-width: 1024px) 50vw, 100vw" className={styles.img} />
                  ) : (
                    <div className={styles.placeholder}>
                      <span className="placeholder-tag">PRO18 MEDIA still or poster — awaiting archive</span>
                    </div>
                  )}
                </div>
              </Reveal>
              <div className={styles.reelText}>
                <p className="t-mono t-muted">Reel {r.n}</p>
                <h2 id={`${r.id}-h`} className="t-h2">
                  {r.title}
                </h2>
                <p className="t-lead">{r.body}</p>
              </div>
            </div>
          </section>
        ))}

        <section className={styles.lessons} aria-labelledby="lessons-h">
          <div className="container">
            <h2 id="lessons-h" className="t-h3">
              What each chapter left behind
            </h2>
            <ol>
              {chapters.map((c) => (
                <li key={c.id}>
                  <span className="t-mono t-muted">{c.number}</span>
                  <strong>{c.name}</strong>
                  <span>{c.gained}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>
    </>
  );
}
