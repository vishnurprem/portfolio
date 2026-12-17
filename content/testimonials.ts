/**
 * Testimonials, shown on the home and About pages.
 *
 * Only genuine, attributed recommendations (from LinkedIn or the résumé) that the
 * person has agreed to have published belong here. Never paraphrase into a quote,
 * never invent one. While this list is empty, the section does not render at all.
 */
export type Testimonial = {
  quote: string;
  name: string;
  role: string;
  /** how the person knows Vishnu, e.g. "Managed Vishnu at …" */
  relationship: string;
  source: "LinkedIn recommendation" | "Résumé reference" | "Written recommendation";
  /** link to the public recommendation, if there is one */
  href?: string;
};

export const testimonials: Testimonial[] = [];
