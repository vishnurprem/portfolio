import { profile } from "@/content/profile";
import { Scribble } from "@/components/sketch/Doodles";
import { ContactForm } from "@/components/sketch/ContactForm";
import { BrewbotCard } from "@/components/sketch/BrewbotCard";
import s from "@/components/sketch/pages.module.css";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Contact",
  path: "/contact",
  description: "Get in touch with Vishnu R Prem, a hands-on Product Design Lead from Kerala, India. Send a message here or find him on LinkedIn.",
});

export default function ContactPage() {
  const links = [
    profile.linkedin && { label: "LinkedIn", note: "linkedin.com/in/vishnurp", href: profile.linkedin },
    profile.behance && { label: "Behance", note: "behance.net/vishnurprem", href: profile.behance },
    profile.dribbble && { label: "Dribbble", note: "dribbble.com/vishnurprem", href: profile.dribbble },
    profile.instagram && { label: "Instagram", note: "instagram.com/vishnurprem", href: profile.instagram },
    profile.resumeUrl && { label: "Résumé", note: "Opens in Google Drive", href: profile.resumeUrl },
  ].filter(Boolean) as { label: string; note: string; href: string }[];

  return (
    <>
      <header className={s.pageHead} data-reveal>
        <p className={s.hand}>contact</p>
        <h1 className={s.pageTitle}>
          Let&apos;s have a coffee.
          <Scribble />
        </h1>
        <p className={s.pageLead}>
          Hiring a product designer, or building something that needs one? Book a coffee chat through Brewbot, or just write to me. Both come straight to my inbox.
        </p>
      </header>

      <section className={s.container} aria-label="Book a coffee chat with Brewbot" style={{ marginTop: "clamp(2.5rem, 6vw, 4rem)" }} data-reveal>
        <BrewbotCard />
      </section>

      <section className={s.container} aria-label="Contact form" style={{ marginTop: "clamp(3rem, 7vw, 5rem)" }} data-reveal>
        <p className={s.hand} style={{ marginBottom: "1rem" }}>or write to me</p>
        <ContactForm />
      </section>

      <section className={s.container} aria-label="Elsewhere" style={{ marginTop: "clamp(4rem, 9vw, 7rem)" }}>
        <ul className={s.contactLinks}>
          {links.map((l, i) => (
            <li key={l.label} data-reveal style={{ ["--i" as string]: i }}>
              <a href={l.href} target="_blank" rel="noreferrer">
                <span>{l.label} ↗</span>
                <span>{l.note}</span>
              </a>
            </li>
          ))}
        </ul>
        <p className={s.hand} style={{ marginTop: "2.5rem" }} data-reveal>
          based in {profile.location}
        </p>
      </section>
    </>
  );
}
