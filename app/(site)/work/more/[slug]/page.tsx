import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, projects } from "@/content/sketch";
import { RenderBlock } from "@/components/sketch/CaseBlocks";
import { Scribble } from "@/components/sketch/Doodles";
import s from "@/components/sketch/pages.module.css";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProject((await params).slug);
  if (!p) return {};
  const url = `/work/more/${p.slug}`;
  const images = p.cover ? [{ url: p.cover.src, width: p.cover.w, height: p.cover.h, alt: p.cover.alt }] : undefined;
  return {
    title: p.title,
    description: p.summary,
    alternates: { canonical: url },
    openGraph: { type: "article", url, title: `${p.title} — Vishnu R Prem`, description: p.summary, images },
    twitter: { card: "summary_large_image", title: `${p.title} — Vishnu R Prem`, description: p.summary, ...(images ? { images: images.map((i) => i.url) } : {}) },
  };
}

export default async function ProjectPage({ params }: Props) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  const i = projects.findIndex((x) => x.slug === p.slug);
  const next = projects[(i + 1) % projects.length];

  return (
    <article>
      <header className={s.pageHead}>
        <div data-reveal>
          <Link href="/work" className={s.back}>
            <span aria-hidden="true">←</span> All work
          </Link>
          <p className={s.hand} style={{ marginTop: "2rem" }}>
            {p.group.toLowerCase()}
          </p>
          <h1 className={s.pageTitle}>
            {p.title}
            <Scribble />
          </h1>
          <p className={s.pageLead}>{p.summary}</p>
        </div>
        <dl className={s.meta} data-reveal>
          {p.meta.map((m) => (
            <div key={m.label}>
              <dt>{m.label}</dt>
              <dd>{m.value}</dd>
            </div>
          ))}
        </dl>
      </header>

      {p.cover && (
        <div className={s.caseHero} data-reveal>
          <div className={s.caseHeroFrame}>
            <Image src={p.cover.src} alt={p.cover.alt} width={p.cover.w} height={p.cover.h} sizes="(max-width: 600px) 90vw, 520px" priority />
          </div>
        </div>
      )}

      <div className={`${s.container} ${s.projectBody}`} style={{ marginTop: "clamp(3rem, 7vw, 5rem)" }}>
        {p.blocks.map((b, k) => (
          <RenderBlock key={k} b={b} />
        ))}
        {p.original && (
          <a href={p.original.href} target="_blank" rel="noreferrer" className={s.original}>
            {p.original.label} <span aria-hidden="true">↗</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
      </div>

      <section className={s.container} aria-label="Next project">
        <Link href={`/work/more/${next.slug}`} className={s.nextCase} data-reveal>
          <span className={s.hand}>next project</span>
          <strong>
            {next.title} <span aria-hidden="true">→</span>
          </strong>
          <span>{next.note}</span>
        </Link>
      </section>
    </article>
  );
}
