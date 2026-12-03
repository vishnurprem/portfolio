import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { experience, profile, skills, tools } from "@/content/profile";
import { projects } from "@/content/projects";
import styles from "./resume.module.css";

export const metadata: Metadata = {
  title: "Résumé",
  description: "Résumé of Vishnu R Prem — product designer and design lead based in Kerala, India.",
  alternates: { canonical: "/resume" },
};

/** One click from anywhere. Readable on screen, printable, PDF when supplied. */
export default function ResumePage() {
  return (
    <>
      <PageHeader
        scene="CV"
        label="Résumé"
        lines={[<>Vishnu R Prem</>]}
        lead={`${profile.role} · ${profile.location} · Designing products since ${profile.designingSince}`}
      >
        <div className={styles.actions}>
          {profile.resumePdf ? (
            <a href={profile.resumePdf} className="btn" download>
              Download PDF <span className="btn-arrow" aria-hidden="true">↓</span>
            </a>
          ) : (
            <span className="placeholder-tag">PDF résumé — add to public/resume and set profile.resumePdf</span>
          )}
          <Link href="/contact" className="btn btn--ghost">
            Get in touch
          </Link>
        </div>
      </PageHeader>

      <div data-surface="ivory" className={styles.root}>
        <div className={`container ${styles.grid}`}>
          <section aria-labelledby="exp-h" className={styles.block}>
            <h2 id="exp-h" className="t-mono t-muted">
              Experience
            </h2>
            <ol className={styles.exp}>
              {experience.map((e) => (
                <li key={e.company}>
                  <span className={`t-mono ${styles.dates}`}>
                    {e.start ?? <span className="placeholder-tag">Start</span>} —{" "}
                    {e.end ?? <span className="placeholder-tag">End</span>}
                  </span>
                  <span className={styles.role}>{e.title ?? <span className="placeholder-tag">Title — to confirm</span>}</span>
                  <span className={styles.company}>{e.company}</span>
                </li>
              ))}
            </ol>
            <p className={styles.note}>
              <span className="placeholder-tag">Earlier roles (marketing, QA, product management) — add dates</span>
            </p>
          </section>

          <section aria-labelledby="work-h" className={styles.block}>
            <h2 id="work-h" className="t-mono t-muted">
              Selected work
            </h2>
            <ul className={styles.simple}>
              {projects.map((p) => (
                <li key={p.slug}>
                  <Link href={`/work/${p.slug}`} className="link-line">
                    {p.title}
                  </Link>{" "}
                  — {p.logline}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="skills-h" className={styles.block}>
            <h2 id="skills-h" className="t-mono t-muted">
              Skills
            </h2>
            <ul className={styles.tags}>
              {skills.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <h2 className={`t-mono t-muted ${styles.subhead}`}>Tools</h2>
            <ul className={styles.tags}>
              {tools.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
