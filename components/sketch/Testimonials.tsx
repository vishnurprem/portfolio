import { testimonials, type Testimonial } from "@/content/testimonials";
import s from "./pages.module.css";

/** An illustrated, hand-drawn avatar: a generic sketched bust with the person's initials. Not a likeness. */
function Avatar({ t }: { t: Testimonial }) {
  const fill = t.tone === "yellow" ? "#ffd43b" : "#111";
  const ink = t.tone === "yellow" ? "#111" : "#fdfdfb";
  return (
    <svg className={s.tAvatar} viewBox="0 0 96 96" aria-hidden="true">
      <path d="M48 4c24 1 43 19 43 44S72 93 47 92 4 73 5 47 24 3 48 4z" fill={fill} stroke="#111" strokeWidth="2.2" />
      <g fill="none" stroke={ink} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" opacity=".9">
        <path d="M34 40c0-9 6-15 14-15s14 6 14 15-6 16-14 16-14-7-14-16z" />
        <path d="M22 80c3-12 13-19 26-19s23 7 26 19" />
        <path d="M35 34c5-6 18-8 27 1" />
      </g>
      <g transform="translate(62 62)">
        <circle r="15" fill="#fdfdfb" stroke="#111" strokeWidth="2" />
        <text textAnchor="middle" dy="5" fontFamily="var(--ff-pixel), monospace" fontSize="10" fill="#111">
          {t.initials}
        </text>
      </g>
    </svg>
  );
}

/** Renders nothing until there are real, permitted words in content/testimonials.ts. */
export function Testimonials() {
  if (testimonials.length === 0) return null;
  return (
    <section className={s.container} aria-labelledby="kind-words-title">
      <header className={s.sectionHead} data-reveal>
        <p className={s.hand}>in their words</p>
        <h2 id="kind-words-title" className={s.h2}>
          People I&apos;ve worked with.
        </h2>
      </header>
      <ul className={s.testimonials}>
        {testimonials.map((t, i) => {
          // the pulled line is always an exact piece of the quote; it's marked where it sits in the full text
          const at = t.pull ? t.quote.indexOf(t.pull) : -1;
          return (
          <li key={t.name} data-reveal data-look={t.look ?? "note"} style={{ ["--i" as string]: i }}>
            <span className={s.tMark} aria-hidden="true">“</span>
            {at >= 0 && (
              <p className={s.tPull} aria-hidden="true">
                <span>{t.pull}</span>
              </p>
            )}
            <blockquote>
              <p>
                “{at >= 0 ? (
                  <>
                    {t.quote.slice(0, at)}
                    <mark>{t.pull}</mark>
                    {t.quote.slice(at + t.pull!.length)}
                  </>
                ) : (
                  t.quote
                )}”
              </p>
            </blockquote>
            <div className={s.tWho}>
              {t.photo ? <img className={s.tPhoto} src={t.photo} alt={t.name} width={64} height={64} loading="lazy" /> : <Avatar t={t} />}
              <div>
                <p className={s.tName}>
                  {t.href ? (
                    <a href={t.href} target="_blank" rel="noreferrer">
                      {t.name}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : (
                    t.name
                  )}
                </p>
                <p className={s.tRole}>{t.role}</p>
                <p className={s.tSource}>{t.relationship}</p>
              </div>
            </div>
          </li>
          );
        })}
      </ul>
    </section>
  );
}
