import Image from "next/image";
import Link from "next/link";
import { experience, profile, skills, tools } from "@/content/profile";
import { Scribble } from "@/components/sketch/Doodles";
import { StoryModeLink } from "@/components/sketch/StoryMode";
import { Testimonials } from "@/components/sketch/Testimonials";
import s from "@/components/sketch/pages.module.css";

export const metadata = {
  title: "About", alternates: { canonical: "/about" },
  description: "Vishnu R Prem: hands-on product design lead from Kerala, India, with 12+ years across product, brand and motion, from marketing and QA to leading design teams.",
};

/** Dates exactly as known: an unknown start is omitted, an unknown end shows the start only. */
function dates(start: string | null, end: string | null) {
  if (start && end) return `${start} – ${end}`;
  if (end) return end === "Present" ? "Now" : end;
  if (start) return `From ${start}`;
  return "";
}

export default function AboutPage() {
  return (
    <>
      <header className={s.pageHead} data-reveal>
        <p className={s.hand}>about</p>
        <h1 className={s.pageTitle}>
          I didn&apos;t stumble into design.
          <br />I grew into it.
          <Scribble />
        </h1>
      </header>

      <section className={s.container} style={{ marginTop: "clamp(3rem, 7vw, 5rem)" }} aria-label="My story">
        <div className={s.aboutGrid}>
          <div className={s.aboutText} data-reveal>
            <p>
              It started over 12 years ago, with curious late nights experimenting on old PCs. Curiosity became craft,
              and craft became leadership.
            </p>
            <p>
              I lead product design from {profile.location}, with 12+ years across marketing, QA, product, brand and
              motion. I like the ambiguous start of a problem best: working out what to build, making it testable fast,
              and getting the team to agree on it. The work spans a logistics system used across 97 depots, a
              digital-twin platform for construction, a B2B AI product, and now consumer audio at SpeedRadio.
            </p>
            <p>
              My QA background shapes how I design recovery paths, permissions and release readiness. At SpeedRadio I mapped how someone leaves onboarding and resumes with their answers intact. At Palletline I brought QA into acceptance criteria for saving data, offline states and search.
            </p>
            <p>
              Over the years I&apos;ve built and guided design teams, mentored young designers, and partnered with
              developers, PMs and stakeholders to turn daunting problems into products people can use. I bring a
              filmmaker&apos;s eye to it: every product is a story, and every screen is a frame in it.
            </p>
            <p>
              When I&apos;m not designing, I&apos;m usually on my motorcycle chasing horizons, or planning the next
              trip.
            </p>
            <p className={s.ctaRow}>
              {profile.resumeUrl && (
                <a href={profile.resumeUrl} className={s.btn} target="_blank" rel="noreferrer">
                  Open my résumé <span aria-hidden="true">↗</span>
                </a>
              )}
              <Link href="/contact" className={s.btnGhost}>
                Get in touch
              </Link>
            </p>
          </div>
          <figure className={s.portrait} data-reveal>
            <Image
              src="/images/photos/kerala-backwaters-wide.jpg"
              alt="Vishnu R Prem standing by palm-lined backwaters in Kerala, in black and white."
              width={1215}
              height={911}
              sizes="(max-width: 860px) 22rem, 30vw"
              priority
            />
            <figcaption>that&apos;s me.</figcaption>
          </figure>
        </div>
      </section>

      <section className={s.container} aria-labelledby="life-title">
        <div className={s.lifeInvite} data-reveal>
          <div>
            <p className={s.lifePixel}>insert coin · 1 player</p>
            <h2 id="life-title" className={s.h2}>Want the long version?</h2>
            <p>School in Kerala, cartoons on TV, an IBM PC in 2004, and a lot of curiosity. I turned my life story into a scroll-through game called Story Mode. Walk through it, and keep an eye out for the hidden easter eggs.</p>
            <p className={s.ctaRow}>
              <StoryModeLink size="lg" />
            </p>
          </div>
          <div className={s.lifeScreen} aria-hidden="true"><span>STORY MODE</span><i>PRESS START</i></div>
        </div>
      </section>

      <section className={s.container} aria-labelledby="exp-title">
        <header className={s.sectionHead} data-reveal>
          <p className={s.hand}>experience</p>
          <h2 id="exp-title" className={s.h2}>
            Where I&apos;ve worked.
          </h2>
        </header>
        <ol className={s.timeline}>
          {experience.map((entry, i) => {
            const e = entry.company === "Speed Radio"
              ? { ...entry, company: "SpeedRadio", title: "Product Design Lead", start: "Oct 2025" }
              : entry.company === "P2D Technology Services" ? { ...entry, title: "Product Design Lead", end: "Oct 2025" } : entry;
            return (
            <li key={e.company} data-reveal style={{ ["--i" as string]: i }}>
              <span className={s.timelineDate}>{dates(e.start, e.end)}</span>
              <span className={s.timelineRole}>{e.title}</span>
              <span className={s.timelineCo}>{e.company}</span>
            </li>
          ); })}
        </ol>
      </section>

      <section className={s.container} aria-labelledby="awards-title">
        <header className={s.sectionHead} data-reveal>
          <p className={s.hand}>along the way</p>
          <h2 id="awards-title" className={s.h2}>
            Recognition.
          </h2>
        </header>
        <ul className={s.chips} data-reveal>
          {profile.awards.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      </section>

      <Testimonials />

      <section className={s.container} aria-labelledby="kit-title">
        <header className={s.sectionHead} data-reveal>
          <p className={s.hand}>the kit</p>
          <h2 id="kit-title" className={s.h2}>
            Skills and tools.
          </h2>
        </header>
        <div className={s.twoCol} data-reveal>
          <div>
            <h3>Skills</h3>
            <ul className={s.chips}>
              {skills.map((k) => (
                <li key={k}>{k}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Tools</h3>
            <ul className={s.chips}>
              {tools.map((k) => (
                <li key={k}>{k}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className={s.container} aria-labelledby="off-title">
        <header className={s.sectionHead} data-reveal>
          <p className={s.hand}>off the clock</p>
          <h2 id="off-title" className={s.h2}>
            Exploration, on the road too.
          </h2>
        </header>
        <div className={s.photoRow} data-reveal style={{ gridTemplateColumns: "1fr", maxWidth: "26rem" }}>
          <figure>
            <Image
              src="/images/photos/lens-motorcycle-hills.jpg"
              alt="Vishnu on his motorcycle, hills behind him."
              width={683}
              height={911}
              sizes="(max-width: 640px) 90vw, 26rem"
            />
          </figure>
        </div>
      </section>
    </>
  );
}
