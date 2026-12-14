import { profile } from "@/content/profile";
import { Scribble } from "@/components/sketch/Doodles";
import { ContactForm } from "@/components/sketch/ContactForm";
import s from "@/components/sketch/pages.module.css";

export const metadata = {
  title: "Contact", alternates: { canonical: "/contact" },
  description: "Get in touch with Vishnu R Prem, product designer.",
};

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
          Hiring for a product design role, or building something that needs one? Write to me. It lands straight
          in my inbox.
        </p>
      </header>

      <section className={s.container} aria-label="Contact form" style={{ marginTop: "clamp(2.5rem, 6vw, 4rem)" }} data-reveal>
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
