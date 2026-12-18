/**
 * Testimonials, shown on the home and About pages.
 *
 * Only genuine, attributed words from Vishnu's résumé or LinkedIn, quoted exactly.
 * Never paraphrase into a quote, never invent one. People are shown with an
 * illustrated avatar, not a photo (both are senior leaders; no real portraits).
 * The client product is never named in an attribution.
 */
export type Testimonial = {
  quote: string;
  name: string;
  role: string;
  /** how the person knows Vishnu's work */
  relationship: string;
  source: "LinkedIn recommendation" | "Résumé" | "Written recommendation";
  /** two letters for the illustrated avatar */
  initials: string;
  /** avatar accent */
  tone: "yellow" | "ink";
  /** the line pulled out as the card's headline. Must be an exact substring of the quote. */
  pull?: string;
  /** card style: a taped paper note, or the black "black and white to colour" card */
  look?: "note" | "oz";
  href?: string;
};

export const testimonials: Testimonial[] = [
  {
    quote:
      "I had the pleasure of working with Vishnu Prem. Vishnu is a great listener and communicates clearly with colleagues. What stood out most was how agile he was to the changing needs of the business, always stepping in where needed and balancing operational responsibilities alongside his main role with ease. Vishnu has extensive expertise across different areas, which he was able to apply effectively wherever the business needed support. He’s reliable, adaptable, and a real team player who I’m confident will add value wherever he goes next.",
    name: "Karl Dooner",
    role: "Chief Executive Officer, Proicere Digital",
    relationship: "My CEO at Proicere Digital",
    source: "Résumé",
    initials: "KD",
    tone: "yellow",
    pull: "a real team player who I’m confident will add value wherever he goes next",
    look: "oz",
  },
  {
    quote:
      "The actual phrase going from BOS to LogicPlum is like in the Wizard of Oz movie when Dorothy goes from black and white to color. They said it was terrific.",
    name: "Damian Mingle",
    role: "Chief Executive Officer, LogicPlum",
    relationship: "My CEO, passing on what investors said about the prototype",
    source: "Résumé",
    initials: "DM",
    tone: "yellow",
    pull: "from black and white to color",
    look: "oz",
  },
];
