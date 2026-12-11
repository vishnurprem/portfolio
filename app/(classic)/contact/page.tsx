import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { profile } from "@/content/profile";
import { TrackedLink } from "@/components/ui/TrackedLink";
import styles from "./contact.module.css";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Vishnu R Prem about product design roles, collaborations and projects.",
  alternates: { canonical: "/contact" },
};

/**
 * Deliberately no form: a direct email is faster for recruiters and needs no
 * backend or data handling. Add a form later only if it earns its place.
 */
export default function ContactPage() {
  return (
    <>
      <PageHeader
        scene="Contact"
        label="Roles · Collaborations · Conversations"
        surface="black"
        lines={[
          <>Let&rsquo;s make the</>,
          <>
            <em className="t-serif">next</em> frame.
          </>,
        ]}
        lead="Product design roles, collaborations, or just a good conversation about products and film — I read everything."
      />
      <section data-surface="ivory" className={styles.root} aria-label="Ways to reach me">
        <div className={`container ${styles.grid}`}>
          <div className={styles.primary}>
            <p className="t-mono t-muted">The fastest way</p>
            {profile.email ? (
              <a href={`mailto:${profile.email}`} className={styles.email}>
                {profile.email}
              </a>
            ) : (
              <p className={styles.email}>
                <span className="placeholder-tag">Public email address — add in content/profile.ts</span>
              </p>
            )}
            <p className="t-muted">
              {profile.availability ?? "Based in Kerala, India · IST (UTC+5:30)."}
            </p>
          </div>
          <ul className={styles.list}>
            <li>
              <span className="t-mono t-muted">LinkedIn</span>
              {profile.linkedin ? (
                <a href={profile.linkedin} rel="me noopener noreferrer" target="_blank" className="link-line">
                  View profile <span className="sr-only">(opens in a new tab)</span>
                </a>
              ) : (
                <span className="placeholder-tag">URL to add</span>
              )}
            </li>
            <li>
              <span className="t-mono t-muted">Résumé</span>
              <TrackedLink href="/resume" event="resume_accessed" props={{ from: "contact" }} className="link-line">
                Read online
              </TrackedLink>
            </li>
            <li>
              <span className="t-mono t-muted">Behance</span>
              {profile.behance ? (
                <a href={profile.behance} rel="me noopener noreferrer" target="_blank" className="link-line">
                  Visual work <span className="sr-only">(opens in a new tab)</span>
                </a>
              ) : (
                <span className="placeholder-tag">Profile URL to add</span>
              )}
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}
