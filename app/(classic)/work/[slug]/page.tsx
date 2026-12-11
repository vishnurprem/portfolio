import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getNextProject, getProject, projects } from "@/content/projects";
import { ProjectPoster } from "@/components/projects/ProjectPoster";
import { CaseStudyProgress } from "@/components/projects/CaseStudyProgress";
import { Reveal } from "@/components/motion/Reveal";
import { MaskedLines } from "@/components/motion/MaskedLines";
import styles from "./case.module.css";

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  return {
    title: `${p.title} — Case study`,
    description: `${p.title}: ${p.logline} A product design case study by Vishnu R Prem.`,
    alternates: { canonical: `/work/${p.slug}` },
    openGraph: { title: `${p.title} — ${p.logline}`, type: "article" },
  };
}

/**
 * Reusable case study. Works as a standalone document via direct URL.
 * Chapters with no verified copy render as clearly marked placeholders.
 */
export default async function CaseStudyPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();
  const next = getNextProject(p.slug);

  const facts: [string, string | null][] = [
    ["Role", p.role],
    ["Team", p.team],
    ["Timeline", p.timeline],
    ["Scope", p.scope],
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: p.title,
    description: p.logline,
    author: { "@type": "Person", name: "Vishnu R Prem" },
    genre: p.categories,
  };

  return (
    <article className={styles.root}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Opening frame */}
      <header className={styles.opening} data-surface="black">
        <div className={`container ${styles.openInner}`}>
          <p className={`t-mono ${styles.crumb}`}>
            <Link href="/work" className="link-line">
              Work
            </Link>
            <span aria-hidden="true">/</span>
            <span>Feature {p.index}</span>
          </p>
          <Reveal as="h1" className={`t-display ${styles.title}`}>
            <MaskedLines lines={[<>{p.title}</>]} />
          </Reveal>
          <p className={`t-serif ${styles.logline}`}>{p.logline}</p>
          <p className={`t-mono t-muted ${styles.genre}`}>{p.categories.join(" · ")}</p>
        </div>
        <div className={styles.heroMedia}>
          <ProjectPoster project={p} size="hero" priority />
        </div>
        <div className="container">
          <dl className={styles.facts}>
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="t-mono t-muted">{k}</dt>
                <dd>{v ?? <span className="placeholder-tag">To confirm</span>}</dd>
              </div>
            ))}
          </dl>
          <div className={styles.summary}>
            <h2 className="t-mono t-muted">Summary</h2>
            {p.summary ? (
              <p className="t-lead">{p.summary}</p>
            ) : (
              <p className={styles.pendingText}>
                <span className="placeholder-tag">Summary pending</span> A two–three sentence overview of the problem,
                Vishnu&rsquo;s role and the result goes here.
              </p>
            )}
          </div>
        </div>
      </header>

      {/* Body with sticky table of contents */}
      <div className={styles.body} data-surface="ivory">
        <div className={`container ${styles.bodyGrid}`}>
          <nav className={styles.toc} aria-label="Case study sections">
            <p className="t-mono t-muted">Contents</p>
            <ol>
              {p.chapters.map((c, i) => (
                <li key={c.id}>
                  <a href={`#${c.id}`}>
                    <span className="t-mono">{String(i + 1).padStart(2, "0")}</span> {c.label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className={styles.chapters}>
            {p.chapters.map((c, i) => (
              <section key={c.id} id={c.id} className={styles.chapter} aria-labelledby={`${c.id}-h`}>
                <p className="t-mono t-muted">
                  {String(i + 1).padStart(2, "0")} — {c.label}
                </p>
                <h2 id={`${c.id}-h`} className="t-h3">
                  {c.title}
                </h2>
                {c.body ? (
                  <p className={styles.chapterText}>{c.body}</p>
                ) : (
                  <div className={styles.pendingBlock}>
                    <span className="placeholder-tag">Verified content pending</span>
                    <p>{guidance[c.id]}</p>
                  </div>
                )}
              </section>
            ))}

            {p.pending.length > 0 && (
              <aside className={styles.todo} aria-label="Before publishing">
                <p className="t-mono">Before publishing this case study</p>
                <ul>
                  {p.pending.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </aside>
            )}
            <CaseStudyProgress slug={p.slug} />
          </div>
        </div>
      </div>

      {/* Next project */}
      <Link href={`/work/${next.slug}`} className={styles.next} data-surface="black">
        <div className="container">
          <p className="t-mono t-muted">Next feature — {next.index}</p>
          <p className={`t-display ${styles.nextTitle}`}>
            {next.title} <span aria-hidden="true">→</span>
          </p>
          <p className={`t-serif ${styles.nextLog}`}>{next.logline}</p>
        </div>
      </Link>
    </article>
  );
}

const guidance: Record<string, string> = {
  brief: "Business context, who the product serves, and what success meant to the company.",
  conflict: "The real user problem, existing friction, and the constraints (technical, time, organisational).",
  "behind-the-scenes": "Research, discovery, workshops, stakeholder conversations — show artefacts, not process diagrams.",
  "turning-point": "The insight that changed direction, and the decision it led to.",
  execution: "Explorations, rejected alternatives, interaction patterns, system work and final interfaces.",
  outcome: "Measured results only — clearly separated from expected outcomes. Qualitative feedback with permission.",
  "directors-notes": "Vishnu's individual contribution, trade-offs made, leadership, and what he'd do differently.",
};
