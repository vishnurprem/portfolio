/**
 * Profile — single source of truth for identity and contact details.
 *
 * VERIFIED = taken from the live site (vishnurprem.com) or the build brief.
 * `null` = not yet supplied. Components render a visible placeholder for any
 * null value so nothing invented can reach production.
 */

export const profile = {
  name: "Vishnu R Prem",
  shortName: "Vishnu",
  role: "Product Design Lead",
  positioning: "A product designer with a filmmaker's perspective.",
  location: "Kerala, India", // brief
  designingSince: 2014, // live site: first product design role, Sep 2014
  current: "Designing consumer audio experiences at Speed Radio", // confirmed current role

  siteUrl: "https://www.vishnurprem.com",

  // ---- Contact: as published on the live vishnurprem.com (checked 2026-12-11)
  // kept off the site on purpose: people reach Vishnu through the contact form
  email: null as string | null,
  linkedin: "https://www.linkedin.com/in/vishnurp/" as string | null,
  behance: "https://www.behance.net/vishnurprem" as string | null,
  dribbble: "https://dribbble.com/vishnurprem" as string | null,
  instagram: "https://www.instagram.com/vishnurprem" as string | null,
  /** Set to "/resume/vishnu-r-prem-resume.pdf" once the PDF is in public/resume */
  resumePdf: null as string | null,
  /** The résumé the live site links to (Google Drive). */
  resumeUrl: "https://drive.google.com/file/d/112JxqHU36BNpHtmnKHEdkm2vdIhKoqzQ/view" as string | null,

  /** Do not claim availability unless explicitly confirmed. */
  availability: null as string | null,

  /** Awards as listed on Vishnu's résumé (Vishnu_R_Prem_Resume_OpenAI.pdf). Employers not attributed on purpose. */
  awards: ["Design Dynamo award", "Balance Brigade award", "Best Performer", "Best Employee, three times"] as readonly string[],
} as const;

export type Experience = {
  company: string;
  /** null → rendered as a "to confirm" placeholder */
  title: string | null;
  start: string | null;
  end: string | null;
};

/**
 * Speed Radio confirmed as the current role (Dec 2026). Other rows are from
 * the live site's Experience section, verbatim, except P2D's end date, which
 * the live site lists as "Present" and now needs confirming.
 */
export const experience: Experience[] = [
  { company: "SpeedRadio", title: "Product Design Lead", start: "Oct 2025", end: "Present" },
  { company: "Proicere Digital (formerly P2D Technology Services)", title: "Product Design Lead", start: "Dec 2023", end: "Oct 2025" },
  { company: "LogicPlum", title: "Lead Product Designer", start: "Jul 2021", end: "Dec 2023" },
  { company: "The Legendary Studios", title: "Chief Creative Officer | Founder", start: "Jun 2019", end: "Jul 2021" },
  { company: "GDS (now iGDS)", title: "Product Designer", start: "Sep 2014", end: "Dec 2020" },
];

/** From the live site's Skills and Tools sections. */
export const skills = [
  "User Experience Design",
  "User Interface Design",
  "Interaction Design",
  "Human-Centered Design",
];

export const tools = [
  "Figma",
  "Miro",
  "Adobe Illustrator",
  "Adobe After Effects",
  "Lottie",
  "Maze",
  "Jira",
];
