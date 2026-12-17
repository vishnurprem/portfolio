/** Shared content types for case studies and smaller projects. */

export type Figure = {
  src: string;
  alt: string;
  caption: string;
  w: number;
  h: number;
  /** a short tag shown on the image, e.g. "Before", "After", "Explanatory diagram" */
  label?: string;
};

/** What a number proves. Shown as a tag next to every metric so a delivery count is never read as a business result. */
export type EvidenceKind = "Delivery" | "System" | "QA" | "Accessibility" | "Production" | "Benchmark" | "Process" | "Research" | "Company milestone";

export type Evidence = { value: string; label: string; kind: EvidenceKind; note?: string };

/** Where a piece of work stands. Never upgrade a state without evidence. */
export type WorkState = "Explored" | "Prototyped" | "Approved" | "Handed off" | "Built" | "Shipped" | "Measured" | "Unconfirmed";

export type FlowActor = "me" | "ai" | "team" | "lead" | "gate" | "auto";
export type FlowStage = { label: string; actor: FlowActor; detail?: string };

export type Block =
  | { type: "p"; text: string }
  | { type: "list"; items: string[] }
  | { type: "steps"; items: { title: string; text: string }[] }
  | { type: "quote"; text: string; by: string }
  | { type: "figure"; figure: Figure }
  | { type: "figures"; figures: Figure[] }
  | { type: "decision"; situation: string; options: string[]; decision: string; why: string }
  /** a row of phone screens */
  | { type: "phones"; figures: Figure[] }
  /** a live, clickable prototype embedded in an iframe */
  | { type: "prototype"; src: string; title: string; caption: string; height: number }
  | { type: "protoRow"; items: { src: string; title: string; caption: string; height: number }[] }
  /** a short looping, muted video in a phone-shaped frame */
  | { type: "video"; src: string; poster: string; label: string; w: number; h: number }
  /** Lottie animations from /public/prototypes/motion, played in a grid */
  | { type: "lottie"; items: { src: string; label: string; dark?: boolean }[] }
  /** metrics with what each one proves */
  | { type: "evidence"; items: Evidence[]; caption?: string }
  /** where each part of the work stands */
  | { type: "status"; items: { label: string; state: WorkState; note?: string }[] }
  /** a workflow with human gates, drawn as a chain with an accessible list behind it */
  | { type: "flow"; title: string; mode: string; stages: FlowStage[]; loop?: string }
  /** an aside: a constraint, a caveat or a definition */
  | { type: "note"; label: string; text: string }
  /** the same thing in several languages, side by side */
  | { type: "code"; caption: string; items: { lang: string; title: string; code: string }[] }
  /** user-started video previews (never autoplay with sound) */
  | { type: "clips"; caption: string; items: { src: string; poster: string; title: string; note: string; w: number; h: number }[] }
  /** small internal tools */
  | { type: "tools"; items: { title: string; text: string; facts: string[]; state: WorkState; stateNote: string }[] }
  /** YouTube videos opened in an accessible lightbox */
  | { type: "youtube"; items: { id: string; title: string; kind: string; caption: string }[] }
  /** a Google Drive video, loaded only when the visitor presses play */
  | { type: "drive"; fileId: string; title: string; duration: string; poster: string }
  /** interactive: SpeedRadio audio continuity rules with synthetic audio */
  | { type: "audioDemo" }
  /** explanatory diagram: the engagement interrupt threshold */
  | { type: "threshold" }
  /** what to measure next, with definitions */
  | { type: "measures"; items: { metric: string; definition: string }[] };

export type Section = {
  id: string;
  kicker: string;
  title: string;
  /** one or two sentences shown under the title, for skimmers */
  lede?: string;
  blocks: Block[];
  /** optional depth, collapsed by default */
  deepDive?: { title: string; blocks: Block[] };
};

export type CaseStudy = {
  slug: string;
  index: string;
  title: string;
  headline: string;
  summary: string;
  /** Optional paragraph shown under the headline on the case study page. */
  intro?: string;
  tags: string[];
  meta: { label: string; value: string }[];
  tldr: string[];
  metrics: Evidence[];
  hero: Figure;
  sections: Section[];
  /** e.g. "6 min read · deep dives optional" */
  readTime?: string;
  /** show on the home page, in this order */
  featured?: number;
};
