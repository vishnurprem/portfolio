import { readFileSync } from "node:fs";
import path from "node:path";
import Image from "next/image";
import Link from "next/link";
import { profile } from "@/content/profile";
import { caseStudies, moreWork, principles } from "@/content/sketch";
import { IntroGate } from "@/components/sketch/IntroGate";
import { INTRO_KEY } from "@/components/sketch/introKey";
import { Doodle, Scribble } from "@/components/sketch/Doodles";
import s from "@/components/sketch/pages.module.css";

export const metadata = { title: { absolute: "Vishnu R Prem — Product Designer" } };

/** The script logo is inlined so its strokes can be traced in pencil. */
function readLogo() {
  const raw = readFileSync(path.join(process.cwd(), "public/images/brand/logo-script.svg"), "utf8");
  return raw.replace(/\s(width|height)="[^"]*"/, "").replace(/\s(width|height)="[^"]*"/, "");
}

/* Returning visitors (this session) skip the preloader: decided before paint. */
const seenScript = `try{if(sessionStorage.getItem('${INTRO_KEY}')){var d=document.documentElement;d.dataset.introSeen='true';d.dataset.entered='true';}}catch(e){}`;

const PROOF = [
  { value: "10+", label: "years in UX, from mobile apps to enterprise platforms" },
  { value: "97", label: "depots and 5 hubs on one redesigned logistics platform" },
  { value: "6 → 1", label: "clicks for multi-window tasks in that redesign" },
  { value: "Seed", label: "funding secured by the ProTwin MVP I designed" },
];

export default function SketchHome() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: seenScript }} />
      <IntroGate logoSvg={readLogo()} />

      {/* ---- Hero ---- */}
      <section className={s.hero} aria-labelledby="hero-title">
        <div className={s.heroInner}>
          <p className={`${s.hand} ${s.enter}`} style={{ ["--e" as string]: 0 }}>
            hi, I&apos;m
          </p>
          <h1 id="hero-title" className={`${s.heroName} ${s.enter}`} style={{ ["--e" as string]: 1 }}>
            Vishnu R Prem
            <Scribble className={s.heroScribble} />
          </h1>
          <p className={`${s.heroRole} ${s.enter}`} style={{ ["--e" as string]: 2 }}>
            Product Designer <span aria-hidden="true">·</span> {profile.location}
          </p>
          <p className={`${s.heroLead} ${s.enter}`} style={{ ["--e" as string]: 3 }}>
            I design products end to end, from research to developer handoff, and lead the teams that ship them.
            10+ years in UX across mobile apps and enterprise platforms. Right now I&apos;m designing consumer audio
            experiences at Speed Radio.
          </p>
          <p className={`${s.ctaRow} ${s.enter}`} style={{ ["--e" as string]: 4 }}>
            <Link href="#work" className={s.btn}>
              See selected work <span aria-hidden="true">↓</span>
            </Link>
            {profile.email && (
              <a href={`mailto:${profile.email}`} className={s.btnGhost}>
                Say hello
              </a>
            )}
          </p>
        </div>

        <div className={s.doodles} aria-hidden="true">
          <Doodle shape="star" className={s.d1} />
          <Doodle shape="spiral" className={s.d2} />
          <Doodle shape="arrow" className={s.d3} />
          <Doodle shape="squiggle" className={s.d4} />
          <Doodle shape="cursor" className={s.d5} />
          <Doodle shape="plus" className={s.d6} />
        </div>
      </section>

      {/* ---- Proof ---- */}
      <section className={s.container} aria-label="At a glance">
        <ul className={s.proof}>
          {PROOF.map((p, i) => (
            <li key={p.label} data-reveal style={{ ["--i" as string]: i }}>
              <span className={s.proofValue}>{p.value}</span>
              <span className={s.proofLabel}>{p.label}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* ---- Selected work ---- */}
      <section id="work" className={s.container} aria-labelledby="work-title">
        <header className={s.sectionHead} data-reveal>
          <p className={s.hand}>selected work</p>
          <h2 id="work-title" className={s.h2}>
            Two products, start to finish.
          </h2>
        </header>

        <div className={s.workList}>
          {caseStudies.map((c, i) => (
            <Link key={c.slug} href={`/sketch/work/${c.slug}`} className={s.workCard} data-reveal data-flip={i % 2 ? "true" : "false"}>
              <div className={s.workMedia}>
                <Image src={c.hero.src} alt={c.hero.alt} width={c.hero.w} height={c.hero.h} sizes="(max-width: 860px) 90vw, 40vw" />
              </div>
              <div className={s.workText}>
                <p className={s.workIndex}>{c.index}</p>
                <h3 className={s.workTitle}>{c.title}</h3>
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

      {/* ---- How I work ---- */}
      <section className={s.container} aria-labelledby="how-title">
        <header className={s.sectionHead} data-reveal>
          <p className={s.hand}>how I work</p>
          <h2 id="how-title" className={s.h2}>
            Calm process, fast hands.
          </h2>
        </header>
        <ol className={s.principles}>
          {principles.map((p, i) => (
            <li key={p.title} data-reveal style={{ ["--i" as string]: i }}>
              <span className={s.principleNo} aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ---- More work ---- */}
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

      {/* ---- Coffee ---- */}
      <section className={`${s.container} ${s.coffee}`} aria-labelledby="coffee-title" data-reveal>
        <Doodle shape="circle" className={s.coffeeCircle} />
        <h2 id="coffee-title" className={s.coffeeTitle}>
          Let&apos;s have a coffee.
        </h2>
        <p className={s.coffeeLead}>
          Looking for a product designer who can own the work end to end? I&apos;d love to hear what you&apos;re building.
        </p>
        <p className={s.ctaRow}>
          {profile.email && (
            <a href={`mailto:${profile.email}`} className={s.btn}>
              {profile.email}
            </a>
          )}
          <Link href="/sketch/about" className={s.btnGhost}>
            More about me
          </Link>
        </p>
      </section>
    </>
  );
}
