import Image from "next/image";
import { profile } from "@/content/profile";
import { TrackedLink } from "@/components/ui/TrackedLink";
import { HeroFragments } from "@/components/fragments/HeroFragments";
import { ReplayIntroButton } from "@/components/opening/ReplayIntroButton";
import { RoleCycler } from "./RoleCycler";
import styles from "./Hero.module.css";

/**
 * SCENE 02 — HI, I'M VISHNU.
 * Direction A, monumental typography: the role is the loudest thing on the
 * page, the person is in the portrait and the fragments around it.
 * Reads completely with every animation off.
 */
export function Hero() {
  return (
    <section
      id="hero"
      className={styles.root}
      data-surface="ivory"
      data-audio-scene="hero"
      data-scene="02"
      data-scene-label="Hi, I'm Vishnu"
      aria-labelledby="hero-title"
    >
      <div className={styles.gridLines} aria-hidden="true" />
      <HeroFragments />

      <div className={`container ${styles.inner}`} data-hero-fit>
        <div className={`t-mono ${styles.slate}`}>
          <p className={styles.hello}>
            <span className={styles.rec} aria-hidden="true" />
            Hi, I&rsquo;m {profile.name}.
          </p>
          <p className={styles.slateMeta}>
            <span>{profile.location}</span>
            <span>Designing products since {profile.designingSince}</span>
            <ReplayIntroButton className={styles.replay} />
          </p>
        </div>

        <h1 id="hero-title" className={styles.title} tabIndex={-1}>
          <span className="reveal-line" style={{ ["--i" as string]: 0 }}>
            <span>Product</span>
          </span>{" "}
          <span className="reveal-line" style={{ ["--i" as string]: 1 }}>
            <span>
              <RoleCycler />
            </span>
          </span>
        </h1>

        <div className={styles.lower}>
          <div className={styles.copy}>
            <p className={`reveal-soft ${styles.statement}`} style={{ ["--delay" as string]: "260ms" }}>
              A 90s kid from Kerala, <em className="t-serif">designing what&rsquo;s next.</em>
            </p>
            <p className={`reveal-soft ${styles.lead}`} style={{ ["--delay" as string]: "340ms" }}>
              {profile.positioning.replace(/\.$/, "")}, combining curiosity, strategy and storytelling to create
              meaningful digital experiences.
            </p>
            <div className={`reveal-soft ${styles.ctas}`} style={{ ["--delay" as string]: "420ms" }}>
              <TrackedLink href="/#now-showing" event="selected_work_viewed" props={{ from: "hero" }} className="btn">
                Explore my work <span className="btn-arrow" aria-hidden="true">↓</span>
              </TrackedLink>
              <TrackedLink href="/story" event="story_opened" props={{ from: "hero" }} className="btn btn--ghost">
                Get to know me
              </TrackedLink>
              <TrackedLink
                href="/#coffee"
                event="contact_cta_selected"
                props={{ from: "hero" }}
                className={`link-line ${styles.coffee}`}
              >
                Let&rsquo;s have a coffee
              </TrackedLink>
            </div>
            <p className={`t-mono reveal-soft ${styles.hint}`} style={{ ["--delay" as string]: "520ms" }}>
              <span aria-hidden="true">✦</span> The doodles are memories.{" "}
              <span className={styles.fine}>Click one, or drag it around.</span>
              <span className={styles.touch}>Tap one to open it.</span>
            </p>
          </div>

          <figure className={`reveal-soft ${styles.portrait}`} style={{ ["--delay" as string]: "180ms" }}>
            <div className={styles.portraitMedia}>
              <Image
                src="/images/photos/hero-portrait.jpg"
                alt="Vishnu R Prem in a black shirt, looking off-frame in a concrete parking structure."
                fill
                priority
                sizes="(min-width: 1024px) 22vw, (min-width: 768px) 32vw, 1px"
                className={styles.portraitImg}
              />
            </div>
            <figcaption className={`t-mono ${styles.portraitCap}`}>
              <span className="t-muted">Now</span>
              <span>{profile.current}</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
