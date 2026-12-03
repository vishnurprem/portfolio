import Link from "next/link";
import { profile } from "@/content/profile";
import { Reveal } from "@/components/motion/Reveal";
import { MaskedLines } from "@/components/motion/MaskedLines";
import { TrackedLink } from "@/components/ui/TrackedLink";
import { ReplayIntroButton } from "@/components/opening/ReplayIntroButton";
import { ChayaScene } from "./ChayaScene";
import styles from "./NextChapter.module.css";

/**
 * SCENE 06 — LET'S HAVE A COFFEE.
 * The warm, human ending + footer on every page.
 */
export function NextChapter() {
  const year = new Date().getFullYear();

  return (
    <footer
      id="coffee"
      className={styles.root}
      data-surface="black"
      data-scene="06"
      data-scene-label="Let's have a coffee"
      data-audio-scene="contact"
    >
      <div className={styles.media} aria-hidden="true" />

      <div className={`container ${styles.inner}`}>
        <p className={`t-mono ${styles.kicker}`}>
          <span>Scene 06</span>
          <span>Let&rsquo;s have a coffee</span>
        </p>

        <div className={styles.top}>
          <div>
            <Reveal as="h2" className={`t-display ${styles.headline}`}>
              <MaskedLines
                lines={[
                  <>Let&rsquo;s have</>,
                  <>
                    a <em className="t-serif">coffee.</em>
                  </>,
                ]}
              />
            </Reveal>
            <p className={`t-serif ${styles.chaya}`}>Or a chaya. I&rsquo;m from Kerala, after all.</p>
          </div>
          <ChayaScene />
        </div>

        <div className={styles.row}>
          <p className={`t-lead ${styles.sub}`}>Have something interesting in mind? I&rsquo;d love to hear about it.</p>

          <TrackedLink href="/contact" event="contact_cta_selected" props={{ from: "footer" }} className="btn">
            Start a conversation <span className="btn-arrow" aria-hidden="true">→</span>
          </TrackedLink>
        </div>

        <ul className={styles.contacts}>
          <li>
            <span className="t-mono t-muted">Email</span>
            {profile.email ? (
              <a href={`mailto:${profile.email}`} className="link-line">
                {profile.email}
              </a>
            ) : (
              <span className="placeholder-tag">Email — add before launch</span>
            )}
          </li>
          <li>
            <span className="t-mono t-muted">LinkedIn</span>
            {profile.linkedin ? (
              <a href={profile.linkedin} className="link-line" rel="me noopener" target="_blank">
                linkedin.com/in/… <span className="sr-only">(opens in new tab)</span>
              </a>
            ) : (
              <span className="placeholder-tag">LinkedIn URL — add</span>
            )}
          </li>
          <li>
            <span className="t-mono t-muted">Résumé</span>
            <TrackedLink href="/resume" event="resume_accessed" props={{ from: "footer" }} className="link-line">
              View résumé
            </TrackedLink>
          </li>
          <li>
            <span className="t-mono t-muted">Elsewhere</span>
            <Link href="/playground" className="link-line">
              Behance &amp; motion work
            </Link>
          </li>
        </ul>

        <div className={styles.credits}>
          <p className="t-mono t-muted">Written, designed &amp; directed by</p>
          <p className={styles.creditName}>Vishnu R Prem</p>
          <p className={`t-serif ${styles.creditLine}`}>From Kerala, with curiosity.</p>
        </div>

        <div className={`t-mono ${styles.base}`}>
          <span>© {year} {profile.name}</span>
          <span>The Next Frame — a story still in the making</span>
          <span className={styles.baseLinks}>
            <ReplayIntroButton className={styles.toTop} />
            <a href="#main" className={styles.toTop}>
              Back to top ↑
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
