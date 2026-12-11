import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { caseStudies, getCaseStudy, getNextCaseStudy, type Block, type Figure } from "@/content/sketch";
import { Scribble } from "@/components/sketch/Doodles";
import s from "@/components/sketch/pages.module.css";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return caseStudies.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getCaseStudy((await params).slug);
  if (!c) return {};
  return { title: `${c.title} — case study`, description: c.summary };
}

function Fig({ f, wide = false }: { f: Figure; wide?: boolean }) {
  return (
    <figure className={`${s.figure} ${wide ? s.figureWide : ""}`} data-reveal>
      <Image src={f.src} alt={f.alt} width={f.w} height={f.h} sizes="(max-width: 1000px) 92vw, 64rem" />
      {f.caption && <figcaption>{f.caption}</figcaption>}
    </figure>
  );
}

function RenderBlock({ b }: { b: Block }) {
  switch (b.type) {
    case "p":
      return (
        <p className={s.para} data-reveal>
          {b.text}
        </p>
      );
    case "list":
      return (
        <ul className={s.bullets} data-reveal>
          {b.items.map((it) => (
            <li key={it}>{it}</li>
          ))}
        </ul>
      );
    case "steps":
      return (
        <ul className={s.steps}>
          {b.items.map((it, i) => (
            <li key={it.title} data-reveal style={{ ["--i" as string]: i }}>
              <h3>{it.title}</h3>
              <p>{it.text}</p>
            </li>
          ))}
        </ul>
      );
    case "quote":
      return (
        <blockquote className={s.quote} data-reveal>
          <p>“{b.text}”</p>
          <footer>— {b.by}</footer>
        </blockquote>
      );
    case "figure":
      return <Fig f={b.figure} wide />;
    case "figures":
      return (
        <div className={s.figurePairWrap}>
          <div className={s.figurePair}>
            {b.figures.map((f) => (
              <Fig key={f.src} f={f} />
            ))}
          </div>
        </div>
      );
    case "decision":
      return (
        <dl className={s.decision} data-reveal>
          <dt>The situation</dt>
          <dd>{b.situation}</dd>
          <dt>Options on the table</dt>
          <dd>
            <ol>
              {b.options.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ol>
          </dd>
          <dt>What I did</dt>
          <dd>{b.decision}</dd>
          <dt>Why</dt>
          <dd>{b.why}</dd>
        </dl>
      );
  }
}

export default async function CaseStudyPage({ params }: Props) {
  const c = getCaseStudy((await params).slug);
  if (!c) notFound();
  const next = getNextCaseStudy(c.slug);

  return (
    <article>
      <header className={s.pageHead}>
        <div data-reveal>
          <Link href="/sketch/work" className={s.back}>
            <span aria-hidden="true">←</span> All work
          </Link>
          <p className={s.hand} style={{ marginTop: "2rem" }}>
            case study {c.index}
          </p>
          <h1 className={s.pageTitle}>
            {c.title}
            <Scribble />
          </h1>
          <p className={s.pageLead}>{c.headline}</p>
        </div>
        <dl className={s.meta} data-reveal>
          {c.meta.map((m) => (
            <div key={m.label}>
              <dt>{m.label}</dt>
              <dd>{m.value}</dd>
            </div>
          ))}
        </dl>
      </header>

      <div className={s.caseHero} data-reveal>
        <div className={s.caseHeroFrame}>
          <Image src={c.hero.src} alt={c.hero.alt} width={c.hero.w} height={c.hero.h} sizes="(max-width: 600px) 90vw, 520px" priority />
        </div>
      </div>

      <section className={s.container} aria-labelledby="tldr-title">
        <div className={s.tldr}>
          <h2 id="tldr-title" className={s.hand} data-reveal>
            in 20 seconds
          </h2>
          <ol data-reveal>
            {c.tldr.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
        </div>
        <ul className={s.metrics} style={{ marginTop: "clamp(2.5rem, 6vw, 4rem)" }}>
          {c.metrics.map((m, i) => (
            <li key={m.label} data-reveal style={{ ["--i" as string]: i }}>
              <span className={s.metricValue}>{m.value}</span>
              <span className={s.metricLabel}>{m.label}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className={`${s.container} ${s.caseBody}`}>
        <nav className={s.toc} aria-label="In this case study">
          <p className={s.hand}>contents</p>
          <ol>
            {c.sections.map((sec) => (
              <li key={sec.id}>
                <a href={`#${sec.id}`}>{sec.kicker}</a>
              </li>
            ))}
          </ol>
        </nav>
        <div>
          {c.sections.map((sec) => (
            <section key={sec.id} id={sec.id} className={s.section} aria-labelledby={`${sec.id}-title`}>
              <p className={s.hand} data-reveal>
                {sec.kicker.toLowerCase()}
              </p>
              <h2 id={`${sec.id}-title`} data-reveal>
                {sec.title}
              </h2>
              {sec.blocks.map((b, i) => (
                <RenderBlock key={i} b={b} />
              ))}
            </section>
          ))}
        </div>
      </div>

      <section className={s.container} aria-label="Next case study">
        <Link href={`/sketch/work/${next.slug}`} className={s.nextCase} data-reveal>
          <span className={s.hand}>next case study</span>
          <strong>
            {next.title} <span aria-hidden="true">→</span>
          </strong>
          <span>{next.headline}</span>
        </Link>
      </section>
    </article>
  );
}
