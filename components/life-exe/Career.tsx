"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import s from "./life.module.css";

/**
 * Chapter 06 · Curiosity becomes a career. A sideways-scrolling collage road, driven by
 * normal vertical scroll (pinned stage, translateX from progress). Facts are Vishnu's own
 * words (2026-12-15); uncertain years are marked "c." exactly as he gave them.
 */
type Stop = { year: string; role: string; place?: string; line: string; img?: string; img2?: string; pos?: string; link?: string; tone: string };

const STOPS: Stop[] = [
  { year: "2004 →", role: "Taking things apart", line: "Learning Photoshop. Understanding how systems work, and how creativity can be made.", img: "/images/life-exe/ref/ibm.webp", tone: "cream" },
  { year: "College", role: "Mechanical engineering", place: "Kerala", line: "Posters for our mech fests. Short films: I edited, directed and acted.", img: "/images/life-exe/career/college-bike.webp", tone: "yellow" },
  { year: "After college", role: "The bike", line: "Finally, my own bike. Long rides, including all the way to Bangalore.", img: "/images/life-exe/career/karizma.webp", img2: "/images/life-exe/career/karizma-road.webp", tone: "pink" },
  { year: "2012", role: "Social media marketing executive", place: "Phykon · Technopark", line: "First job. Websites in WordPress, HTML and CSS with animations. How marketing, print and ads really work.", tone: "cyan" },
  { year: "2013", role: "Social media, Intel India", place: "MRM McCann · Bangalore", line: "Account management and strategy for Intel India.", tone: "cream" },
  { year: "c. 2013–14", role: "Marketing → QA → QA lead", place: "GDS · healthcare startup", line: "My real college. QA taught me how users think, what they expect, where they get stuck. QA is my base.", tone: "yellow" },
  { year: "c. 2016–17", role: "“Can I design this?”", place: "GDS", line: "I asked the CTO. He said yes without a second thought. My first UI: Photoshop → PNG → Marvel prototypes. Design entered the process.", tone: "pink" },
  { year: "Figma beta", role: "Bringing Figma in", place: "GDS · till 2020", line: "One of the early Figma beta users. XD was too costly; Figma was free. Everything changed. Many products shipped.", tone: "cyan" },
  { year: "2020", role: "Legendary Studios", place: "my own company", line: "I started my own studio. It didn't go the way I hoped, and I learned a lot.", img: "/images/life-exe/career/now-hike.webp", pos: "50% 38%", tone: "cream" },
  { year: "Logic Plum", role: "Built the product design team", place: "2 years", line: "Polaris began as a freelance prototype that helped them raise $5M. Then I joined and built the team. A family.", img: "/images/work/polaris/hero.webp", link: "/work/polaris", tone: "yellow" },
  { year: "P2D", role: "Built the India design team", place: "1.5 years", line: "Setting up a design team in India from the ground up.", img: "/images/life-exe/career/now-3.webp", pos: "50% 26%", tone: "pink" },
  { year: "SpeedRadio", role: "Primary designer", place: "1.5 years · now", line: "A social app for 1-minute audio. Abstract idea → prototype → user tests → shipped. Plus a video ad engine for reels and a full brand revamp.", img: "/images/work/speedradio/hero-v2.webp", link: "/work/speedradio", tone: "cyan" },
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
            <p className={s.hand}>marketing → QA → product → design → design leadership</p>
          </li>
        </ol>
      </section>
    </div>
  );
}
