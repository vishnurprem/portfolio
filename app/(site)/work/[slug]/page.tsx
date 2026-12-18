import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { caseStudies, getCaseStudy, getNextCaseStudy } from "@/content/sketch";
import { RenderBlock } from "@/components/sketch/CaseBlocks";
import { EvidenceStrip } from "@/components/sketch/CaseExtras";
import { Doodle, Scribble } from "@/components/sketch/Doodles";
import s from "@/components/sketch/pages.module.css";
import c from "@/components/sketch/case.module.css";
import { BrewbotButton } from "@/components/sketch/BrewbotCard";
import { profile } from "@/content/profile";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return caseStudies.map((cs) => ({ slug: cs.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const cs = getCaseStudy((await params).slug);
  if (!cs) return {};
  const url = `/work/${cs.slug}`;
  const images = [{ url: cs.hero.src, width: cs.hero.w, height: cs.hero.h, alt: cs.hero.alt }];
  return {
    title: `${cs.title} — case study`,
    description: cs.summary,
    alternates: { canonical: url },
    openGraph: { type: "article", url, title: `${cs.title} — case study by Vishnu R Prem`, description: cs.summary, images },
    twitter: { card: "summary_large_image", title: `${cs.title} — case study by Vishnu R Prem`, description: cs.summary, images: images.map((i) => i.url) },
  };
}

const two = (n: number) => String(n + 1).padStart(2, "0");

export default async function CaseStudyPage({ params }: Props) {
  const cs = getCaseStudy((await params).slug);
  if (!cs) notFound();
  const next = getNextCaseStudy(cs.slug);

  const ld = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: cs.title,
    headline: cs.headline,
    description: cs.summary,
    image: `${profile.siteUrl}${cs.hero.src}`,
    url: `${profile.siteUrl}/work/${cs.slug}`,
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
            {cs.title.toLowerCase()} · case study
          </p>
          <h1 className={s.pageTitle}>
            {cs.headline}
            <Scribble />
          </h1>
          {cs.intro && <p className={s.pageIntro}>{cs.intro}</p>}
          {cs.readTime && <p className={s.readTime}>{cs.readTime}</p>}
        </div>
        <dl className={s.meta} data-reveal>
          {cs.meta.map((m) => (
            <div key={m.label}>
              <dt>{m.label}</dt>
              <dd>{m.value}</dd>
            </div>
          ))}
        </dl>
      </header>

      <div className={s.caseHero} data-reveal>
        <div className={s.caseHeroFrame}>
          <Image src={cs.hero.src} alt={cs.hero.alt} width={cs.hero.w} height={cs.hero.h} sizes="(max-width: 600px) 90vw, 520px" priority />
        </div>
      </div>

      <section className={s.container} aria-labelledby="tldr-title">
        <div className={s.tldr}>
          <h2 id="tldr-title" className={s.hand} data-reveal>
            in 20 seconds
          </h2>
          <ol data-reveal>
            {cs.tldr.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
        </div>
        <div style={{ marginTop: "clamp(2rem, 5vw, 3rem)" }}>
          <EvidenceStrip items={cs.metrics} />
        </div>
      </section>

      <div className={`${s.container} ${s.caseBody}`}>
        <nav className={s.toc} aria-label="In this case study">
          <p className={s.hand}>contents</p>
          <ol>
            {cs.sections.map((sec, i) => (
              <li key={sec.id}>
                <a href={`#${sec.id}`}>
                  <span className={s.tocNo}>{two(i)}</span> {sec.kicker}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div>
          {cs.sections.map((sec, i) => (
            <section key={sec.id} id={sec.id} className={s.section} aria-labelledby={`${sec.id}-title`}>
              <p className={s.hand} data-reveal>
                {two(i)} · {sec.kicker.toLowerCase()}
              </p>
              <h2 id={`${sec.id}-title`} data-reveal>
                {sec.title}
              </h2>
              {sec.lede && (
                <p className={c.lede} data-reveal>
                  {sec.lede}
                </p>
              )}
              {sec.blocks.map((b, k) => (
                <RenderBlock key={k} b={b} />
              ))}
              {sec.deepDive && (
                <details className={c.deep} data-wide>
                  <summary>
                    {sec.deepDive.title}
                    <span className={c.deepHint}>deep dive</span>
                  </summary>
                  <div className={`${c.deepBody} deepBody`}>
                    {sec.deepDive.blocks.map((b, k) => (
                      <RenderBlock key={k} b={b} />
                    ))}
                  </div>
                </details>
              )}
            </section>
          ))}
          {/* the shipped product, once you've read the story */}
          {cs.live && (
            <p className={s.ctaRow} data-reveal>
              <a href={cs.live.href} className={s.btn} target="_blank" rel="noreferrer">
                {cs.live.label} <span aria-hidden="true">↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </p>
          )}
        </div>
      </div>

      {/* the invitation: the home page's coffee section, on the black arcade card */}
      <section className={s.container} aria-labelledby="similar-title">
        <div className={`${s.coffee} ${s.similar}`} data-reveal>
          <Doodle shape="circle" className={s.coffeeCircle} />
          <h2 id="similar-title" className={s.coffeeTitle}>
            Working on something similar?
          </h2>
          <p className={s.coffeeLead}>I&apos;d love to hear what you&apos;re building and explore how I could contribute.</p>
          <p className={s.ctaRow}>
            {/* Brewbot hops onto this button when it's on screen, like on the home page */}
            <BrewbotButton label="Let's have a coffee" icon="→" />
          </p>
        </div>
      </section>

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
