import Image from "next/image";
import { Reveal } from "@/components/motion/Reveal";
import { MaskedLines } from "@/components/motion/MaskedLines";
import { TrackedLink } from "@/components/ui/TrackedLink";
import styles from "./Origin.module.css";

/**
 * SCENE 02 — THE ORIGIN
 * Short on purpose. The full story lives at /story.
 */
export function Origin() {
  return (
    <section
      id="origin"
      className={styles.root}
      data-surface="forest"
      data-scene="03"
      data-scene-label="Here's how I got here"
      data-audio-scene="story"
      aria-labelledby="origin-title"
    >
      <div className={`container grid ${styles.inner}`}>
        <div className={styles.copy}>
          <p className={`t-mono ${styles.kicker}`}>
            <span>Scene 03</span> Here&rsquo;s how I got here
          </p>
          <Reveal as="h2" id="origin-title" className={`t-h2 ${styles.title}`}>
            <MaskedLines
              lines={[
                <>Before the designer,</>,
                <>
                  there was a <em className="t-serif">curious kid.</em>
                </>,
              ]}
            />
          </Reveal>

          <Reveal className={styles.text}>
            <p className="reveal-soft">
              I grew up in a small town in Kerala, fascinated by a world that seemed much bigger than the one outside my
              window.
            </p>
            <p className="reveal-soft" style={{ ["--delay" as string]: "80ms" }}>
              An old computer became my first creative playground. Photoshop, video editing and filmmaking became ways
              to turn imagination into something real.
            </p>
            <p className="reveal-soft" style={{ ["--delay" as string]: "160ms" }}>
              Somewhere along the way, I stopped asking how things looked and started asking how they worked, how people
              experienced them, and how they could be better.
            </p>
            <p className={`reveal-soft ${styles.pull}`} style={{ ["--delay" as string]: "240ms" }}>
              <span className="t-serif">That&rsquo;s how I found design.</span>
            </p>
          </Reveal>

          <TrackedLink href="/story" event="story_opened" props={{ from: "origin" }} className={`btn ${styles.cta}`}>
            Discover my story <span className="btn-arrow" aria-hidden="true">→</span>
          </TrackedLink>
        </div>

        {/* Contact sheet: four frames from the archive */}
        <Reveal as="figure" className={styles.sheet} threshold={0.1}>
          <div className={styles.strip}>
            <div className={`${styles.frame} ${styles.frameWide} reveal-frame`}>
              <Image
                src="/images/photos/kerala-backwaters-wide.jpg"
                alt="Black and white photograph of Vishnu standing among coconut palms beside the Kerala backwaters."
                fill
                sizes="(min-width: 1024px) 40vw, 92vw"
                className={styles.img}
              />
              <span className={`t-mono ${styles.num}`}>14A</span>
              {/* grease-pencil mark */}
              <svg className={styles.mark} viewBox="0 0 200 120" aria-hidden="true">
                <path
                  d="M30 64c4-30 52-50 96-44 40 6 66 30 54 56-12 25-62 36-104 26C40 94 20 80 34 56"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
              <span className={styles.markNote}>home.</span>
            </div>

            <div className={`${styles.frame} ${styles.framePc} reveal-frame`} style={{ transitionDelay: "120ms" }}>
              <Image
                src="/images/brand/old-pc-cutout.png"
                alt="Halftone illustration of an old beige desktop computer with a CRT monitor."
                fill
                sizes="(min-width: 1024px) 20vw, 45vw"
                className={styles.pc}
              />
              <span className={`t-mono ${styles.num}`}>15A</span>
            </div>

            <div className={`${styles.frame} ${styles.framePlaceholder} reveal-frame`} style={{ transitionDelay: "200ms" }}>
              <span className="placeholder-tag">Childhood photo — awaiting archive scan</span>
              <span className={`t-mono ${styles.num}`}>16A</span>
            </div>

            <div className={`${styles.frame} ${styles.frameIllo} reveal-frame`} style={{ transitionDelay: "280ms" }}>
              <span className={styles.illo} role="img" aria-label="Illustrated self-portrait of Vishnu in sunglasses, laughing." />
              <span className={`t-mono ${styles.num}`}>17A</span>
            </div>
          </div>
          <figcaption className={`t-mono ${styles.caption}`}>
            <span>Contact sheet — Kerala</span>
            <span>Backwaters, Jan 2024 · First PC · Self-portrait, illustrated</span>
          </figcaption>
        </Reveal>
      </div>
    </section>
  );
}
