import Image from "next/image";
import Link from "next/link";
import { experience, profile, skills, tools } from "@/content/profile";
import { Scribble } from "@/components/sketch/Doodles";
import { StoryModeLink } from "@/components/sketch/StoryMode";
import { Testimonials } from "@/components/sketch/Testimonials";
import s from "@/components/sketch/pages.module.css";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "About",
  path: "/about",
  description: "Vishnu R Prem, Product Design Lead from Kerala, India. 12+ years, from marketing and QA to leading design teams across product, brand and motion.",
});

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
              I&apos;m a product design lead based in {profile.location}. In 12+ years I&apos;ve done marketing, QA, product, brand and motion. My favourite part is the messy beginning, when nobody is sure what to build yet. I like figuring that out, making something people can try quickly, and getting the team to agree. I&apos;ve worked on a logistics system used in 97 depots, a digital twin for construction, a B2B AI product, and most recently an audio app called SpeedRadio.
            </p>
            <p>
              I started out partly in QA, and it still shows. I always think about what happens when things go wrong. At SpeedRadio I worked out how someone can leave onboarding halfway and come back without losing their answers. At Palletline I got QA involved early to agree how we test saving, offline mode and search.
            </p>
            <p>
              Over the years I&apos;ve built design teams, mentored young designers, and worked closely with developers, PMs and stakeholders to turn big scary problems into products people can actually use. I also make films, so I see every product as a story and every screen as one frame of it.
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
            <p>School in Kerala, cartoons on TV, an IBM PC in 2004, and a lot of curiosity. I made my life story into a small game called Story Mode. Scroll through it, and look out for the hidden easter eggs.</p>
            <p className={s.ctaRow}>
              <StoryModeLink size="lg" />
            </p>
          </div>
          <div className={s.lifeScreen} aria-hidden="true"><span>STORY MODE</span></div>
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
            const e = entry;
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
            On the road.
          </h2>
        </header>
        <div className={`${s.photoRow} ${s.rideRow}`} data-reveal data-no-parallax>
          {[
            { src: "/images/photos/lens-motorcycle-hills.jpg", alt: "Vishnu on his motorcycle, hills behind him.", w: 683, h: 911 },
            { src: "/images/photos/ride-vstrom-rain.jpg", alt: "Vishnu in his riding gear beside his yellow V-Strom, on a misty, rain-wet hill road.", w: 900, h: 1200 },
            { src: "/images/photos/ride-highway-hills.jpg", alt: "Riding down an empty highway towards the hills, early morning sun.", w: 332, h: 555 },
            { src: "/images/photos/ride-group-coconut.jpg", alt: "Vishnu on the V-Strom with friends riding behind, coconut palms along the road.", w: 331, h: 556 },
          ].map((p) => (
            <figure key={p.src}>
              <Image src={p.src} alt={p.alt} width={p.w} height={p.h} sizes="(max-width: 640px) 45vw, 18rem" />
            </figure>
          ))}
        </div>
      </section>
    </>
  );
}
