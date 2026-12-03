import { Reveal } from "@/components/motion/Reveal";
import { MaskedLines } from "@/components/motion/MaskedLines";
import { LivingFrame } from "@/components/cinematic/LivingFrame";
import styles from "./BehindTheFrames.module.css";

/** SCENE 04 — BEHIND THE FRAMES, carried by THE LIVING FRAME. */
export function BehindTheFrames() {
  return (
    <section
      id="behind-the-frames"
      className={styles.root}
      data-surface="ivory"
      data-scene="03"
      data-scene-label="Here's how I got here"
      data-audio-scene="story"
      aria-labelledby="btf-title"
    >
      <div className="container">
        <header className={`grid ${styles.head}`}>
          <p className={`t-mono ${styles.kicker}`}>
            <span>Scene 03</span> Every role, another perspective
          </p>
          <Reveal as="h2" id="btf-title" className={`t-h2 ${styles.title}`}>
            <MaskedLines
              lines={[
                <>Every role added</>,
                <>
                  another <em className="t-serif">perspective.</em>
                </>,
              ]}
            />
          </Reveal>
          <p className={`t-lead t-muted ${styles.lead}`}>
            Quality assurance gave me technical understanding. Marketing, an ear for audiences. Filmmaking, emotional and
            visual storytelling. Product management, business sense. Design leadership, collaboration and strategy.
          </p>
        </header>

        <LivingFrame />
      </div>
    </section>
  );
}
