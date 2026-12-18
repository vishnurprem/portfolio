"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import s from "./life.module.css";
import { Patch } from "./Patch";

/**
 * Chapter 06 · Curiosity becomes a career. A sideways-scrolling collage road, driven by
 * normal vertical scroll (pinned stage, translateX from progress). Facts are Vishnu's own
 * words (2026-12-15); uncertain years are marked "c." exactly as he gave them.
 */
type Stop = { year: string; role: string; place?: string; line: string; img?: string; img2?: string; pos?: string; link?: string; tone: string };

const STOPS: Stop[] = [
  { year: "2004 →", role: "Poking at everything", line: "Taught myself Photoshop. Clicked every button just to see what it did. Nothing exploded. Mostly.", img: "/images/life-exe/ref/ibm.webp", tone: "cream" },
  { year: "College", role: "Mechanical engineering", place: "Kerala", line: "Studied engines. Secretly made posters for our mech fests and short films, where I edited, directed and acted. Budget: zero. Fun: a lot.", img: "/images/life-exe/career/college-bike.webp", tone: "yellow" },
  { year: "After college", role: "The bike", line: "Finally, my own bike. Freedom had two wheels and a fuel bill.", img: "/images/life-exe/career/karizma.webp", img2: "/images/life-exe/career/karizma-road.webp", tone: "pink" },
  { year: "2012", role: "First job!", place: "Phykon · Technopark", line: "Social media marketing by day. Building websites in WordPress, HTML and CSS by night, because why not.", tone: "cyan" },
  { year: "2013", role: "Hello, Bangalore", place: "MRM McCann", line: "Ran social media and strategy for Intel India. Big brand, small me, lots of learning.", tone: "cream" },
  { year: "c. 2013–14", role: "Where it all clicked", place: "GDS · healthcare startup", line: "Came in for marketing, fell into QA, ended up leading it. Breaking apps taught me how people actually use them. Still my secret weapon.", tone: "yellow" },
  { year: "c. 2016–17", role: "“Can I design this?”", place: "GDS", line: "A new app came in. I asked the CTO. He said yes before I could get nervous. My first real UI, made in Photoshop and clicked together in Marvel.", tone: "pink" },
  { year: "Figma beta", role: "Then came Figma", place: "GDS · till 2020", line: "Got in on the beta. It was free, it was magic, and we never looked back. Lots of products later...", tone: "cyan" },
  { year: "2020", role: "Legendary Studios", place: "my own company", line: "Started my own company. It didn't work out. Turns out failing is also a very good teacher, just a strict one.", img: "/images/life-exe/career/now-hike.webp", pos: "50% 38%", tone: "cream" },
  { year: "Logic Plum", role: "From freelance to family", place: "Logic Plum · 2 years", line: "Came in for one prototype. It was in the pitch when the platform raised $5M, and they asked me to stay. I built a design team, and we became family.", img: "/images/life-exe/career/now-1.webp", pos: "50% 30%", tone: "yellow" },
  { year: "Proicere", role: "Building teams", place: "Proicere Digital (was P2D) · 1.5 years", line: "Set up their India design team from scratch. Hired people I'd happily work with again.", img: "/images/life-exe/career/now-3.webp", pos: "50% 26%", tone: "pink" },
  { year: "SpeedRadio", role: "Right now", place: "SpeedRadio", line: "Designing a social app for one-minute audio stories, from a fuzzy idea to shipped. Also built a video ad engine and gave the brand a makeover.", img: "/images/work/speedradio/hero-v2.webp", link: "/work/speedradio", tone: "cyan" },
];

export function Career() {
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = track.current;
    if (!root) return;
    let raf = 0;
    const frame = () => {
      raf = 0;
      const r = root.getBoundingClientRect();
      const c = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      root.style.setProperty("--c", c.toFixed(4));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(frame); };
    frame();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, []);

  return (
    <div ref={track} id="career" className={s.careerTrack}>
      <section className={s.careerStage} aria-label="Chapter 06: Curiosity becomes a career">
        <div className={s.careerHead}>
          <span className={s.pixel}>06 · curiosity becomes a career</span>
          <h2>Never a <em>straight line.</em></h2>
        </div>
        <div className={s.patches}>
          <span><Patch big="2012" small="MAKING THINGS" ribbon="SINCE" fill="#7a1631" edge="#ffb300" tilt={-8} /></span>
          <span><Patch big="QA" small="TRAINED EYE" fill="#1d4ed8" edge="#00e5ff" shape="shield" tilt={6} /></span>
          <span><Patch big="FIGMA" small="BETA KID" fill="#12042e" edge="#ff4fa3" shape="blob" tilt={-4} /></span>
          <span><Patch big="$5M" small="ONE PROTOTYPE" ribbon="PITCH" fill="#0f5132" edge="#ffd43b" tilt={9} /></span>
        </div>
        <div className={s.careerRoad} aria-hidden="true" />
        <ol className={s.careerStrip}>
          {STOPS.map((st, i) => (
            <li key={i} className={`${s.stop} ${s[`stop_${st.tone}`]}`} style={{ ["--i" as string]: i }}>
              <span className={s.stopYear}>{st.year}</span>
              {st.img && (
                <span className={s.stopPhoto}>
                  <img src={st.img} alt="" loading="lazy" style={{ objectPosition: st.pos ?? "50% 30%" }} />
                  {st.img2 && <img src={st.img2} alt="" loading="lazy" className={s.stopPhoto2} />}
                </span>
              )}
              <strong className={s.stopRole}>{st.role}</strong>
              {st.place && <span className={s.stopPlace}>{st.place}</span>}
              <p className={s.stopLine}>{st.line}</p>
              {st.link && <Link href={st.link} className={s.stopLink}>See the case study →</Link>}
            </li>
          ))}
          <li className={s.stopEnd}>
            <img src="/images/life-exe/career/now-2.webp" alt="Vishnu today" />
            <p className={s.hand}>marketing → QA → design → leading design. not a straight line, but a fun one.</p>
          </li>
        </ol>
      </section>
    </div>
  );
}
