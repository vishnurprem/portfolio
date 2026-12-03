import { projects } from "@/content/projects";
import { Reveal } from "@/components/motion/Reveal";
import { MaskedLines } from "@/components/motion/MaskedLines";
import { TrackedLink } from "@/components/ui/TrackedLink";
import { ProjectPoster } from "./ProjectPoster";
import { PosterTilt } from "./PosterTilt";
import styles from "./NowShowing.module.css";

/**
 * SCENE 03 — NOW SHOWING
 * The professional centrepiece. Each project is billed like a feature:
 * key art, logline, credits, one clear way in.
 */
export function NowShowing({ headingLevel = 2 }: { headingLevel?: 1 | 2 }) {
  const H = headingLevel === 1 ? "h1" : "h2";
  const P = headingLevel === 1 ? "h2" : "h3";

  return (
    <section
      id="now-showing"
      className={styles.root}
      data-surface="black"
      data-scene="04"
      data-scene-label="Here's what I've created"
      data-audio-scene="work"
      aria-labelledby="now-showing-title"
    >
      <div className="container">
        <header className={styles.head}>
          <p className={`t-mono ${styles.kicker}`}>
            <span>Scene 04</span> Selected work / Now showing
          </p>
          <Reveal as={H} id="now-showing-title" className={styles.title}>
            <MaskedLines lines={[<>Here&rsquo;s what</>, <>I&rsquo;ve created.</>]} />
          </Reveal>
          <p className={`t-mono t-muted ${styles.count}`}>
            {String(projects.length).padStart(2, "0")} features · Consumer · Enterprise · Spatial
          </p>
        </header>

        <ol className={styles.list}>
          {projects.map((p, i) => (
            <li key={p.slug} className={styles.item} data-flip={i % 2 === 1 || undefined}>
              <article className={styles.feature} aria-labelledby={`proj-${p.slug}`}>
                <Reveal className={styles.media} threshold={0.15}>
                  <PosterTilt className="reveal-frame">
                    <ProjectPoster project={p} />
                  </PosterTilt>
                </Reveal>

                <div className={styles.info}>
                  <p className={`t-mono ${styles.index}`}>
                    <span>{p.index}</span>
                    <span className={styles.rule} aria-hidden="true" />
                    <span className="t-muted">{String(projects.length).padStart(2, "0")}</span>
                  </p>
                  <P id={`proj-${p.slug}`} className={`t-h3 ${styles.name}`}>
                    <TrackedLink
                      href={`/work/${p.slug}`}
                      event="case_study_opened"
                      props={{ project: p.slug, from: "now-showing" }}
                      className={styles.stretch}
                    >
                      {p.title}
                    </TrackedLink>
                  </P>
                  <p className={styles.logline}>{p.logline}</p>

                  <dl className={styles.credits}>
                    <div>
                      <dt className="t-mono t-muted">Genre</dt>
                      <dd>{p.categories.join(" / ")}</dd>
                    </div>
                    <div>
                      <dt className="t-mono t-muted">Role</dt>
                      <dd>{p.role ?? <span className="placeholder-tag">Role — to confirm</span>}</dd>
                    </div>
                  </dl>

                  <span className={styles.cta} aria-hidden="true">
                    Read case study <span className={styles.arrow}>→</span>
                  </span>
                  {/* Trailer button renders only when a real trailer file exists */}
                </div>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
