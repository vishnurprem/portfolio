import { testimonials } from "@/content/testimonials";
import s from "./pages.module.css";

/** Renders nothing until there are real, permitted recommendations in content/testimonials.ts. */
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
        {testimonials.map((t, i) => (
          <li key={t.name} data-reveal style={{ ["--i" as string]: i }}>
            <blockquote>
              <p>“{t.quote}”</p>
            </blockquote>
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
            <p className={s.tRole}>
              {t.role} · {t.relationship}
            </p>
            <p className={s.tSource}>{t.source}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
