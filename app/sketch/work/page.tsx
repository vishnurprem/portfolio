import Image from "next/image";
import Link from "next/link";
import { caseStudies, moreWork } from "@/content/sketch";
import { Scribble } from "@/components/sketch/Doodles";
import s from "@/components/sketch/pages.module.css";

export const metadata = {
  title: "Work",
  description: "Case studies by Vishnu R Prem: Palletline, a logistics platform redesign, and ProTwin, a digital-twin MVP.",
};

export default function WorkPage() {
  return (
    <>
      <header className={s.pageHead} data-reveal>
        <p className={s.hand}>work</p>
        <h1 className={s.pageTitle}>
          Selected work
          <Scribble />
        </h1>
        <p className={s.pageLead}>
          Two products I led from the first workshop to developer handoff, with the decisions, trade-offs and outcomes
          behind them.
        </p>
      </header>

      <section className={s.container} aria-label="Case studies" style={{ marginTop: "clamp(3.5rem, 8vw, 6rem)" }}>
        <div className={s.workList}>
          {caseStudies.map((c, i) => (
            <Link key={c.slug} href={`/sketch/work/${c.slug}`} className={s.workCard} data-reveal data-flip={i % 2 ? "true" : "false"}>
              <div className={s.workMedia}>
                <Image src={c.hero.src} alt={c.hero.alt} width={c.hero.w} height={c.hero.h} sizes="(max-width: 860px) 90vw, 40vw" priority={i === 0} />
              </div>
              <div className={s.workText}>
                <p className={s.workIndex}>{c.index}</p>
                <h2 className={s.workTitle}>{c.title}</h2>
                <p className={s.workHeadline}>{c.headline}</p>
                <p className={s.workMetric}>
                  <strong>{c.metrics[0].value}</strong> {c.metrics[0].label}
                </p>
                <ul className={s.tags}>
                  {c.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <span className={s.readMore}>
                  Read the case study <span aria-hidden="true">→</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className={s.container} aria-labelledby="more-title">
        <header className={s.sectionHead} data-reveal>
          <p className={s.hand}>also on the desk</p>
          <h2 id="more-title" className={s.h2}>
            More work.
          </h2>
        </header>
        <div className={s.moreGrid}>
          {moreWork.map((g) => (
            <div key={g.group} data-reveal>
              <h3 className={s.moreGroup}>{g.group}</h3>
              <ul className={s.moreList}>
                {g.items.map((it) => (
                  <li key={it.title + it.note}>
                    <a href={it.href} target="_blank" rel="noreferrer">
                      <span className={s.moreTitle}>{it.title}</span>
                      <span className={s.moreNote}>{it.note}</span>
                      <span className={s.moreArrow} aria-hidden="true">
                        ↗
                      </span>
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
