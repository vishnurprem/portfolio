import { readFileSync } from "node:fs";
import path from "node:path";
import Image from "next/image";
import Link from "next/link";
import { profile } from "@/content/profile";
import { caseStudies, principles } from "@/content/sketch";
import { IntroGate } from "@/components/sketch/IntroGate";
import { Doodle } from "@/components/sketch/Doodles";
import { MoreWorkList } from "@/components/sketch/MoreWork";
import { SkillsRibbon } from "@/components/sketch/SkillsRibbon";
import { HangingBadge } from "@/components/sketch/HangingBadge";
import { HeroLogo } from "@/components/sketch/HeroLogo";
import { ProofArcade } from "@/components/sketch/ProofArcade";
import { BrewbotButton } from "@/components/sketch/BrewbotCard";
import { StoryModeLink } from "@/components/sketch/StoryMode";
import { Testimonials } from "@/components/sketch/Testimonials";
import cb from "@/components/sketch/coffee.module.css";
import s from "@/components/sketch/pages.module.css";

export const metadata = {
  title: { absolute: "Vishnu R Prem — Product Design Lead, Kerala, India" },
  description:
    "Vishnu R Prem is a product design lead from Kerala with 12+ years in product, brand and motion. He takes messy product problems, makes something the team can try, and helps it ship.",
  alternates: { canonical: "/" },
};

/** The script logo is inlined so its strokes can be traced in pencil. */
function readLogo() {
  const raw = readFileSync(path.join(process.cwd(), "public/images/brand/logo-script.svg"), "utf8");
  return raw.replace(/\s(width|height)="[^"]*"/, "").replace(/\s(width|height)="[^"]*"/, "");
}

/* Returning visitors (this session) skip the preloader: decided before paint by the
   boot script in app/layout.tsx, so no script has to live inside this component. */

/** Home shows the featured case studies, in their set order. The work page shows everything. */
const featured = caseStudies.filter((c) => c.featured).sort((a, b) => (a.featured ?? 0) - (b.featured ?? 0));

export default function SketchHome() {
  return (
    <>
      <IntroGate logoSvg={readLogo()} />

      {/* ---- Hero ---- */}
      <section className={s.hero} aria-labelledby="hero-title">
        <div className={s.heroInner}>
          <p className={`${s.hand} ${s.enter}`} style={{ ["--e" as string]: 0 }}>
            hi, I&apos;m
          </p>
          <h1 id="hero-title" className={`${s.heroName} ${s.enter}`} style={{ ["--e" as string]: 1 }}>
            <span className="sr-only">Vishnu R Prem</span>
            <HeroLogo />
          </h1>
          <p className={`${s.heroRole} ${s.enter}`} style={{ ["--e" as string]: 2 }}>
            Product Design Lead <span aria-hidden="true">·</span> {profile.location}
          </p>
          <p className={`${s.heroLead} ${s.enter}`} style={{ ["--e" as string]: 3 }}>
            I&apos;m a product designer with 12+ years in product, brand and motion. Give me a messy problem and I&apos;ll make something the team
            can actually try, get everyone to agree on it, and help it ship. I still design every day, I build my own prototypes, and I use AI where
            it saves time.
          </p>
          <p className={`${s.ctaRow} ${s.enter}`} style={{ ["--e" as string]: 4 }}>
            <Link href="#work" className={s.btn}>
              See selected work <span aria-hidden="true">↓</span>
            </Link>
            <StoryModeLink />
          </p>
        </div>

        <HangingBadge />

        <div className={s.doodles} aria-hidden="true" data-knock>
          <Doodle shape="star" className={s.d1} />
          <Doodle shape="spiral" className={s.d2} />
          <Doodle shape="arrow" className={s.d3} />
          <Doodle shape="squiggle" className={s.d4} />
          <Doodle shape="gamepad" className={s.g1} />
          <Doodle shape="joystick" className={s.g2} />
          <Doodle shape="pixelHeart" className={s.g3} />
          <Doodle shape="plus" className={s.d6} />
          <Doodle shape="hills" className={s.t1} />
          <Doodle shape="plane" className={s.t2} />
          <Doodle shape="wind" className={s.t3} />
          <Doodle shape="clapper" className={s.t4} />
          <Doodle shape="motorcycle" className={s.t5} />
          <Doodle shape="beach" className={s.t6} />
        </div>
      </section>

      <SkillsRibbon />

      {/* ---- Proof ---- */}
      <section className={s.container} aria-label="At a glance">
        {/* to go back to the illustrated cards: <ProofCards /> */}
        <ProofArcade />
      </section>

      {/* ---- Selected work ---- */}
      <section id="work" className={s.container} aria-labelledby="work-title">
        <header className={s.sectionHead} data-reveal>
          <p className={s.hand}>selected work</p>
          <h2 id="work-title" className={s.h2}>
            Some work I&apos;m proud of.
          </h2>
        </header>

        <div className={s.workList}>
          {featured.map((c, i) => (
            <Link key={c.slug} href={`/work/${c.slug}`} className={s.workCard} data-reveal data-flip={i % 2 ? "true" : "false"}>
              <div className={s.workMedia}>
                <Image src={c.hero.src} alt={c.hero.alt} width={c.hero.w} height={c.hero.h} sizes="(max-width: 860px) 90vw, 40vw" />
              </div>
              <div className={s.workText}>
                <p className={s.workIndex}>{String(i + 1).padStart(2, "0")}</p>
                <h3 className={s.workTitle}>{c.title}</h3>
                <p className={s.workHeadline}>{c.headline}</p>
                <p className={s.workMetric}>
                  <span className={s.workKind}>{c.metrics[0].kind}</span>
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
        <p className={s.seeAll} data-reveal>
          <Link href="/work" className={s.btnGhost}>
            See all work <span aria-hidden="true">→</span>
          </Link>
        </p>
      </section>

      <Testimonials />

      {/* ---- How I work ---- */}
      <section className={s.container} aria-labelledby="how-title">
        <header className={s.sectionHead} data-reveal>
          <p className={s.hand}>how I work</p>
          <h2 id="how-title" className={s.h2}>
            How I like to work.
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
        <MoreWorkList />
      </section>

      {/* ---- Coffee ---- */}
      <section className={`${s.container} ${s.coffee}`} aria-labelledby="coffee-title" data-reveal>
        <Doodle shape="circle" className={s.coffeeCircle} />
        <h2 id="coffee-title" className={s.coffeeTitle}>
          Let&apos;s have a coffee.
        </h2>
        <p className={s.coffeeLead}>
          If you need a design lead who can take a messy problem, test it, ship it and bring the team along, I&apos;d love to hear what
          you&apos;re building.
        </p>
        <p className={s.ctaRow}>
          <BrewbotButton />
          <Link href="/about" className={cb.arcadeDark}>
            More about me <span aria-hidden="true">→</span>
          </Link>
        </p>
      </section>
    </>
  );
}
