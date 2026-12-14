import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { caseStudies, getCaseStudy, getNextCaseStudy } from "@/content/sketch";
import { RenderBlock } from "@/components/sketch/CaseBlocks";
import { Scribble } from "@/components/sketch/Doodles";
import s from "@/components/sketch/pages.module.css";
import { profile } from "@/content/profile";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return caseStudies.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getCaseStudy((await params).slug);
  if (!c) return {};
  const url = `/work/${c.slug}`;
  const images = [{ url: c.hero.src, width: c.hero.w, height: c.hero.h, alt: c.hero.alt }];
  return {
    title: `${c.title} — UX case study`,
    description: c.summary,
    alternates: { canonical: url },
    openGraph: { type: "article", url, title: `${c.title} — UX case study by Vishnu R Prem`, description: c.summary, images },
    twitter: { card: "summary_large_image", images: images.map((i) => i.url) },
  };
}

export default async function CaseStudyPage({ params }: Props) {
  const c = getCaseStudy((await params).slug);
  if (!c) notFound();
  const next = getNextCaseStudy(c.slug);

  const ld = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: c.title,
    headline: `${c.title} — UX case study`,
    description: c.summary,
    image: `${profile.siteUrl}${c.hero.src}`,
    url: `${profile.siteUrl}/work/${c.slug}`,
    author: { "@id": `${profile.siteUrl}/#person` },
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <header className={s.pageHead}>
        <div data-reveal>
          <Link href="/work" className={s.back}>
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
          {c.intro && <p className={s.pageIntro}>{c.intro}</p>}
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
        <Link href={`/work/${next.slug}`} className={s.nextCase} data-reveal>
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
