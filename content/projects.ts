/**
 * Selected product design work.
 *
 * Every field marked `null` or listed in `pending` is unverified and renders
 * as a visible placeholder. Never fill these with estimates — only with
 * information Vishnu has confirmed and is cleared to publish.
 */

export type ProjectSlug = "speed-radio" | "protwin" | "bam" | "palletline";

export type CaseChapter = {
  id: string;
  label: string; // functional label (for TOC)
  title: string; // editorial title
  body: string | null; // null → placeholder
};

export type Project = {
  slug: ProjectSlug;
  index: string;
  title: string;
  logline: string;
  categories: string[];
  /** Visual atmosphere for the poster + case study hero. */
  tone: {
    bg: string;
    fg: string;
    accent: string;
    motif: "waveform" | "wireframe" | "layers" | "routes";
  };
  role: string | null;
  team: string | null;
  timeline: string | null;
  scope: string | null;
  summary: string | null;
  /** Poster/hero media — null until approved product imagery exists. */
  heroImage: string | null;
  /** Only set when a real trailer file exists. No file → no button. */
  trailer: string | null;
  chapters: CaseChapter[];
  /** Notes for Vishnu about what is needed before publishing. */
  pending: string[];
};

const caseChapters = (): CaseChapter[] => [
  { id: "brief", label: "Brief", title: "The Brief", body: null },
  { id: "conflict", label: "Problem", title: "The Conflict", body: null },
  { id: "behind-the-scenes", label: "Research", title: "Behind the Scenes", body: null },
  { id: "turning-point", label: "Insight", title: "The Turning Point", body: null },
  { id: "execution", label: "Design", title: "The Execution", body: null },
  { id: "outcome", label: "Outcome", title: "The Outcome", body: null },
  { id: "directors-notes", label: "My role", title: "Director's Notes", body: null },
];

export const projects: Project[] = [
  {
    slug: "speed-radio",
    index: "01",
    title: "Speed Radio",
    logline: "Reimagining social interaction through short-form audio.",
    categories: ["Consumer product", "Interaction design", "Mobile UX", "Product strategy"],
    tone: { bg: "#141512", fg: "#F2EFE6", accent: "#D7FE42", motif: "waveform" },
    role: null,
    team: null,
    timeline: null,
    scope: null,
    summary: null,
    heroImage: null,
    trailer: null,
    chapters: caseChapters(),
    pending: [
      "Approved mobile UI recordings and mockups (public-safe)",
      "Role, team size, timeline",
      "Verified outcomes, or a clear note that the product is in progress",
    ],
  },
  {
    slug: "protwin",
    index: "02",
    title: "ProTwin",
    logline: "Making complex construction environments intuitive.",
    categories: ["Enterprise UX", "Digital twins", "Spatial interaction", "Unreal Engine"],
    tone: { bg: "#1A3329", fg: "#F2EFE6", accent: "#D7FE42", motif: "wireframe" },
    role: null,
    team: null,
    timeline: null,
    scope: null,
    summary: null,
    heroImage: null,
    trailer: null,
    chapters: caseChapters(),
    pending: [
      "Confirm whether this is the live site's 'Immersive Project Management — construction controls' case study",
      "Unreal Engine renders / interface captures cleared for public use",
      "Role, team, timeline, verified outcomes",
    ],
  },
  {
    slug: "bam",
    index: "03",
    title: "BAM",
    logline: "Designing intuitive digital learning experiences.",
    categories: ["Learning experience", "Product strategy", "Design leadership"],
    tone: { bg: "#E4E0D4", fg: "#141512", accent: "#D94A38", motif: "layers" },
    role: null,
    team: null,
    timeline: null,
    scope: null,
    summary: null,
    heroImage: null,
    trailer: null,
    chapters: caseChapters(),
    pending: [
      "Confirm full product name (live site lists 'BenAtkinsonMethod' Lottie work)",
      "Product ecosystem visuals, stakeholder/process artifacts",
      "Role, team, timeline, verified outcomes",
    ],
  },
  {
    slug: "palletline",
    index: "04",
    title: "Palletline",
    logline: "Simplifying digital experiences within logistics.",
    categories: ["Enterprise design", "Digital transformation", "Service experience"],
    tone: { bg: "#F2EFE6", fg: "#141512", accent: "#244638", motif: "routes" },
    role: null,
    team: null,
    timeline: null,
    scope: null,
    summary: null,
    heroImage: null,
    trailer: null,
    chapters: caseChapters(),
    pending: [
      "Confirm whether this is the live site's 'UX Revamp — 11-year-old logistics application' case study",
      "Before/after interface captures cleared for public use",
      "Role, team, timeline, verified outcomes",
    ],
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

export const getNextProject = (slug: string) => {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length];
};
