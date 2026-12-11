/**
 * Content for the sketch site (/sketch).
 *
 * Every line here is taken from Vishnu's own published material:
 *  - Palletline: "Case Study.docx" and the Figma case study (PaletlineTemplate)
 *  - ProTwin: the Figma case study (Protwin Case Study, visible layers only)
 *  - Other work + links: the live vishnurprem.com
 * Nothing is estimated or rounded. Open conflicts are listed in SOURCE_NOTES.
 */

export type Figure = { src: string; alt: string; caption: string; w: number; h: number };

export type Block =
  | { type: "p"; text: string }
  | { type: "list"; items: string[] }
  | { type: "steps"; items: { title: string; text: string }[] }
  | { type: "quote"; text: string; by: string }
  | { type: "figure"; figure: Figure }
  | { type: "figures"; figures: Figure[] }
  | { type: "decision"; situation: string; options: string[]; decision: string; why: string };

export type Section = { id: string; kicker: string; title: string; blocks: Block[] };

export type CaseStudy = {
  slug: "palletline" | "protwin";
  index: string;
  title: string;
  headline: string;
  summary: string;
  tags: string[];
  meta: { label: string; value: string }[];
  tldr: string[];
  metrics: { value: string; label: string }[];
  hero: Figure;
  sections: Section[];
};

const P = "/images/work/palletline";
const T = "/images/work/protwin";

export const caseStudies: CaseStudy[] = [
  {
    slug: "palletline",
    index: "01",
    title: "Palletline",
    headline: "A 15-year-old logistics desktop app, rebuilt as a web command centre.",
    summary:
      "I led the redesign of the system that runs a UK logistics network of 5 hubs and 97 depots, from research to developer handoff.",
    tags: ["Enterprise UX", "Research", "Web platform", "Design leadership"],
    meta: [
      { label: "Role", value: "Lead Product Designer" },
      { label: "Year", value: "2023" },
      { label: "Team", value: "2 designers, 8+ developers, PM, BAs, QA" },
      { label: "Client", value: "UK logistics network · 5 hubs · 97 depots" },
      { label: "Scope", value: "Research · UX redesign · Navigation · UI · Handoff" },
      { label: "Tools", value: "Figma · FigJam" },
    ],
    tldr: [
      "I joined mid-project to turn a 15-year-old Windows desktop app into a modern web platform without stopping daily operations.",
      "Research showed multi-window workflows were wasting 20+ minutes a day. I reframed the dashboard as a role-specific command centre.",
      "A persistent action bar cut multi-window tasks from 6 clicks to 1, and early metrics showed a 40% drop in time to create and manage consignments.",
    ],
    metrics: [
      { value: "6 → 1", label: "clicks for multi-window tasks, validated in user scenario tests" },
      { value: "40%", label: "less time to create and manage consignments (early metrics)" },
      { value: "~30%", label: "less rework from daily syncs with developers and QA" },
      { value: "100+", label: "developer hours saved by a consistent design style" },
    ],
    hero: {
      src: `${P}/hero.webp`,
      alt: "The redesigned Palletline login screen and the new dashboard with depot KPIs, notifications and to-do tasks.",
      caption: "Login and the redesigned dashboard.",
      w: 862,
      h: 1309,
    },
    sections: [
      {
        id: "problem",
        kicker: "The problem",
        title: "Six windows to do one job",
        blocks: [
          {
            type: "p",
            text: "The network ran on a Windows desktop app that had been in use for over 15 years. Completing a single workflow meant opening and closing several windows. The dashboard gave no sense of priority, and errors were barely surfaced: operators reported silent crashes that forced them to re-enter consignment data several times a day.",
          },
          {
            type: "p",
            text: "The business goal was clear and hard: move to a modern web platform quickly, without halting daily operations. Requirements were only partly gathered when I joined, and the timeline was tight.",
          },
          {
            type: "figure",
            figure: {
              src: `${P}/legacy-dashboard.webp`,
              alt: "The legacy desktop app: a long nested menu over a grey dashboard of plain-text totals.",
              caption: "Before: a dashboard with no prioritisation and no clear KPIs.",
              w: 1052,
              h: 606,
            },
          },
        ],
      },
      {
        id: "role",
        kicker: "My role",
        title: "The bridge between design, business and engineering",
        blocks: [
          {
            type: "list",
            items: [
              "Ran the research: questionnaires, interviews and a heuristic review of the legacy app.",
              "Set the UX direction, from low-fidelity wireframes to high-fidelity prototypes.",
              "Onboarded and mentored a second designer, and worked day to day with 8+ developers.",
              "Balanced speed, scope and user needs with the CTO, PM, business analysts and leadership.",
              "Prepared annotated Figma libraries, led developer workshops and saw the handoff through.",
            ],
          },
        ],
      },
      {
        id: "discover",
        kicker: "Discover",
        title: "Seeing the system through three roles",
        blocks: [
          {
            type: "p",
            text: "I started with an all-hands with the CTO, PM, BA and Dev/QA leads to understand timelines and constraints. Then I got remote access to the legacy app and walked through it as a Depot Operator, a Hub Manager and Gatehouse Staff.",
          },
          {
            type: "steps",
            items: [
              { title: "Heuristic review", text: "Nielsen's 10 heuristics surfaced 4 critical violations, including missing error prevention and inconsistent navigation." },
              { title: "Questionnaires", text: "One for stakeholders on goals and responsibilities, one for operators, managers and gatehouse staff on daily pain points." },
              { title: "Synthesis", text: "Every comment went into a sheet, tagged as Enhancement, Bug, UX issue or Existing positive." },
            ],
          },
          {
            type: "quote",
            text: "Multi-window workflows wasted 20+ minutes a day. And one thing users loved and wanted kept: inline editing of table rows.",
            by: "Key insight from the research",
          },
        ],
      },
      {
        id: "define",
        kicker: "Define",
        title: "Two problem statements, one priority list",
        blocks: [
          {
            type: "list",
            items: [
              "“Users waste time juggling 4+ windows for single tasks.”",
              "“Critical consignment alerts are buried in nested menus.”",
            ],
          },
          {
            type: "p",
            text: "With the PM and BA leads I prioritised with MoSCoW. Must: single-window workflows, real-time dashboard metrics, simpler error handling. Won't: AI-driven analytics, deferred to phase 2. We set targets of 40% faster task completion and 30% fewer errors.",
          },
        ],
      },
      {
        id: "turning-point",
        kicker: "Key decision",
        title: "From a table of data to a command centre",
        blocks: [
          {
            type: "decision",
            situation:
              "My first dashboard used KPI counters and a consignment table, modelled on familiar enterprise dashboards. In the walkthrough the client asked: “Why replicate the consignment table here? Can users take urgent actions directly from here instead?”",
            options: [
              "Keep the table dashboard and add filters.",
              "Rethink the dashboard as the place where each role acts on what is urgent.",
            ],
            decision:
              "I went back to my journey maps and found the bottleneck actions for each role: approving flagged consignments before cutoff, escalating delays, adding instructions for delivery anomalies.",
            why: "The PM and BA confirmed timers, labels and SLA windows were already tracked in the backend, so real-time, actionable alerts were feasible without new infrastructure.",
          },
          {
            type: "figures",
            figures: [
              {
                src: `${P}/lofi-dashboard.webp`,
                alt: "Low-fidelity dashboard wireframe with KPI counters above a consignment table.",
                caption: "First pass: KPI counters and a table.",
                w: 1186,
                h: 695,
              },
              {
                src: `${P}/iterated-dashboard.webp`,
                alt: "Iterated wireframe: KPIs grouped by depot, a notifications panel, to-do tasks and consignment updates.",
                caption: "Iteration: notifications, tasks and updates come first.",
                w: 1186,
                h: 695,
              },
            ],
          },
          {
            type: "p",
            text: "Each notification is role-specific and time-sensitive. Take Action opens the consignment in a side panel, so users act without leaving the dashboard. I tested it as a mid-fidelity Figma prototype before going further.",
          },
          {
            type: "figure",
            figure: {
              src: `${P}/action-popup.webp`,
              alt: "Wireframe of the View Consignment panel opened over the dashboard.",
              caption: "Acting on an alert, in context.",
              w: 1186,
              h: 621,
            },
          },
          {
            type: "quote",
            text: "This feels like a control center. The dashboard now truly drives our day-to-day operations.",
            by: "Client, on the mid-fidelity prototype",
          },
        ],
      },
      {
        id: "design",
        kicker: "High fidelity",
        title: "Fewer clicks, clearer signals",
        blocks: [
          {
            type: "list",
            items: [
              "Aligned colour and type with the existing brand guides, then added priority tags and driver ETA cards for key roles.",
              "A persistent action bar cut multi-window tasks from 6 clicks to 1, validated through user scenario tests.",
              "Kept inline editing, the one legacy behaviour users asked to keep.",
              "Added consignment-based messaging between user types, so conversations live with the shipment.",
            ],
          },
          {
            type: "figure",
            figure: {
              src: `${P}/hifi-dashboard.webp`,
              alt: "High-fidelity dashboard with depot KPIs, a notifications column with accept and reject actions, and to-do tasks.",
              caption: "The dashboard, high fidelity.",
              w: 1186,
              h: 623,
            },
          },
          {
            type: "figures",
            figures: [
              {
                src: `${P}/side-pane.webp`,
                alt: "Consignment details opened in a side pane over the dashboard.",
                caption: "Consignment side pane.",
                w: 1186,
                h: 623,
              },
              {
                src: `${P}/messaging.webp`,
                alt: "Messaging thread attached to a consignment, between different user types.",
                caption: "Messaging, per consignment.",
                w: 1186,
                h: 623,
              },
            ],
          },
        ],
      },
      {
        id: "deliver",
        kicker: "Deliver",
        title: "Tested with operators, handed off by sprint",
        blocks: [
          {
            type: "p",
            text: "I ran usability sessions with Depot Operators and Hub Managers on real consignment and depot/hub setup workflows.",
          },
          { type: "quote", text: "I can finally see which shipments need attention first!", by: "Hub Manager" },
          {
            type: "quote",
            text: "The new search is a game changer — I can add multiple tags and get the exact results without reloading different filters.",
            by: "Depot Operator",
          },
          {
            type: "p",
            text: "For handoff I set up a Figma page just for developers, split by sprint, with annotations linked to the requirements and acceptance criteria in Confluence. Every component had usage guidelines for its states. QA joined early to agree acceptance criteria for data-saving checks, offline modes and the new multi-tag search.",
          },
        ],
      },
      {
        id: "reflection",
        kicker: "Reflection",
        title: "What I'd keep, and what's next",
        blocks: [
          {
            type: "list",
            items: [
              "Frequent check-ins kept priorities clear and cut miscommunication.",
              "We didn't build a full design system, but the component guidelines we set can scale with future updates.",
              "Adding a designer let us split the work and still test properly. Onboarding showed how much clear documentation matters.",
              "Next: broader testing of advanced cases, and deeper analytics and automation for Hub Managers.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "protwin",
    index: "02",
    title: "ProTwin",
    headline: "A digital-twin platform for construction, designed from a raw MVP to seed funding.",
    summary:
      "I led design for a browser platform that visualises digital twins, 4D construction sequencing and sandbox planning inside Unreal Engine.",
    tags: ["Spatial UX", "Design systems", "Unreal Engine", "MVP"],
    meta: [
      { label: "Role", value: "Lead Product Designer" },
      { label: "Stage", value: "MVP for first-round investor funding" },
      { label: "Team", value: "Me + a junior designer, directors, PMs, engineers, Unreal developers" },
      { label: "Platforms", value: "Browser · Unreal Engine" },
      { label: "Scope", value: "Workshops · Wireframes · A/B prototypes · Design system" },
      { label: "Outcome", value: "Seed funding secured" },
    ],
    tldr: [
      "I led ProTwin's design from the very beginning, when it was still a raw MVP concept aimed at first-round investor funding.",
      "Gaming-style UI didn't translate to enterprise project controls, so I chose a structured, tool-like direction and built one dark-mode-first design system for Unreal and the browser.",
      "The MVP shipped on time for the investor pitch, and ProTwin secured seed funding.",
    ],
    metrics: [
      { value: "Seed", label: "funding secured after the investor pitch" },
      { value: "On time", label: "MVP delivered for a pitch that was weeks away" },
      { value: "1 system", label: "of tokens and components across Unreal and the browser" },
    ],
    hero: {
      src: `${T}/hero.webp`,
      alt: "ProTwin login screen and the Unreal planning view with an asset library and placement controls over a coastal site.",
      caption: "Login and the sandbox planning view.",
      w: 862,
      h: 1309,
    },
    sections: [
      {
        id: "challenge",
        kicker: "The challenge",
        title: "Make a game engine feel like a professional tool",
        blocks: [
          {
            type: "p",
            text: "ProTwin was an ambitious vision: a browser-based platform that could visualise digital twins, 4D construction sequencing and sandbox planning environments inside Unreal Engine.",
          },
          {
            type: "steps",
            items: [
              { title: "Unreal vs web UI", text: "Gaming-style UI patterns didn't translate to enterprise project controls." },
              { title: "Tight MVP deadline", text: "The investor pitch was weeks away, with no room for wasted cycles." },
              { title: "Seamless experience", text: "The product had to feel professional, not like a game." },
            ],
          },
        ],
      },
      {
        id: "role",
        kicker: "My role",
        title: "Lead, from concept to MVP",
        blocks: [
          {
            type: "list",
            items: [
              "Built a design system that worked across Unreal and browser contexts.",
              "Ran remote workshops with directors, PMs, engineers and Unreal developers.",
              "Designed wireframes, high-fidelity prototypes and A/B-tested landing flows.",
              "Onboarded and mentored a junior designer, balancing co-design with strategic direction.",
              "Kept MVP delivery on track under tight investor deadlines.",
            ],
          },
        ],
      },
      {
        id: "process",
        kicker: "Process",
        title: "Sketching live, in the room",
        blocks: [
          {
            type: "p",
            text: "We ran intense design workshops with stakeholders, engineers and developers. I sketched and prototyped live to test feasibility in real time, which avoided late surprises and kept the process transparent for everyone.",
          },
          {
            type: "quote",
            text: "My QA background helped me quickly visualise user flows and prevent rework.",
            by: "Vishnu",
          },
        ],
      },
      {
        id: "direction",
        kicker: "Key decision",
        title: "Expressive, or tool-like?",
        blocks: [
          {
            type: "decision",
            situation:
              "After mid-fidelity wireframes for quick alignment, I designed two high-fidelity versions of the landing experience.",
            options: ["A sleek, modern, expressive spatial UI.", "A structured, tool-like UI."],
            decision: "The structured, tool-like UI became the final direction.",
            why: "The core challenge was that gaming patterns don't read as enterprise project controls. Users needed the product to feel professional, not like a game.",
          },
          {
            type: "figures",
            figures: [
              {
                src: `${T}/spatial-sleek.webp`,
                alt: "Direction A: a floating rounded toolbar and translucent mode cards over the site map.",
                caption: "Direction A: spatial and sleek.",
                w: 1186,
                h: 695,
              },
              {
                src: `${T}/structured-ui.webp`,
                alt: "Direction B: a fixed top bar and docked left navigation around the mode cards.",
                caption: "Direction B: structured and tool-like. Chosen.",
                w: 1186,
                h: 695,
              },
            ],
          },
        ],
      },
      {
        id: "system",
        kicker: "Design system",
        title: "Dark-mode first, built for two runtimes",
        blocks: [
          {
            type: "p",
            text: "I built a dark-mode-first design system from scratch, flexible enough for both Unreal and browser interfaces. I defined typography, colour tokens and reusable components, balanced branding needs against MVP churn, and kept it scalable to reduce rework in later phases.",
          },
          {
            type: "figure",
            figure: {
              src: `${T}/colors.webp`,
              alt: "Colour tokens for the dark and light themes: primitive blue, greys, green and red.",
              caption: "Colour tokens, dark and light.",
              w: 1186,
              h: 695,
            },
          },
          {
            type: "figure",
            figure: {
              src: `${T}/components.webp`,
              alt: "Component sheet: mode cards with variants, a time-of-day toolbar and review list rows.",
              caption: "Components.",
              w: 1165,
              h: 1006,
            },
          },
        ],
      },
      {
        id: "team",
        kicker: "Leadership",
        title: "Co-designing while mentoring",
        blocks: [
          {
            type: "p",
            text: "As the MVP matured, I onboarded a junior designer. He finalised production screens while I guided workflows, system direction and stakeholder reviews. That split gave us both speed and mentorship.",
          },
          {
            type: "figures",
            figures: [
              {
                src: `${T}/design-1.webp`,
                alt: "ProTwin login screen beside a photo of a building model being reviewed on screen.",
                caption: "Login.",
                w: 1186,
                h: 696,
              },
              {
                src: `${T}/design-2.webp`,
                alt: "Landing screen with three modes: Digital Twin, 4D Sequence and Sandbox.",
                caption: "Three modes, one entry point.",
                w: 1186,
                h: 696,
              },
            ],
          },
        ],
      },
      {
        id: "outcome",
        kicker: "Outcome",
        title: "On time, and funded",
        blocks: [
          {
            type: "p",
            text: "The MVP was delivered on time for the investor pitch, and ProTwin secured seed funding. The design system continues to support ongoing development.",
          },
          {
            type: "quote",
            text: "Clarity and visual strength of the design language.",
            by: "What investor feedback highlighted",
          },
        ],
      },
      {
        id: "learnings",
        kicker: "Reflection",
        title: "Thinking like a gamer, a developer and a designer",
        blocks: [
          {
            type: "list",
            items: [
              "Live prototyping during workshops saves time and builds trust.",
              "A scalable design system is the best investment during an MVP.",
              "Even in unfamiliar territory, design can turn complexity into clarity and secure a product's future.",
            ],
          },
        ],
      },
    ],
  },
];

export const getCaseStudy = (slug: string) => caseStudies.find((c) => c.slug === slug);
export const getNextCaseStudy = (slug: string) => {
  const i = caseStudies.findIndex((c) => c.slug === slug);
  return caseStudies[(i + 1) % caseStudies.length];
};

/** Work that lives elsewhere, linked as it is on vishnurprem.com. */
export const moreWork: { group: string; items: { title: string; note: string; href: string }[] }[] = [
  {
    group: "UX case studies",
    items: [
      {
        title: "AirBnB Stocks",
        note: "What if AirBnB had stocks? A 3-day concept for host investments",
        href: "https://fluff-trouble-b94.notion.site/Expanding-Possibilities-AirBnB-s-New-Host-Investment-Services-6a74e148e0dc4e9693c9bde3f11ac5e3",
      },
      {
        title: "EMR Management",
        note: "A customisable assistant for nursing staff",
        href: "https://www.behance.net/gallery/120942149/EMR-Management-UIUX",
      },
      {
        title: "Cab Management",
        note: "A cab booking app for employees",
        href: "https://www.behance.net/gallery/120952037/Cab-Management-UIUX",
      },
    ],
  },
  {
    group: "Interaction & motion",
    items: [
      { title: "BenAtkinsonMethod", note: "Lottie coin animation", href: "https://app.lottiefiles.com/animation/50c20f8b-3cf4-465a-8e33-786b88a9ef2b" },
      { title: "E-Learning", note: "Lottie animation for UI", href: "https://app.lottiefiles.com/animation/885b89d9-d993-463d-bbe6-79dfdbe6b108" },
      { title: "Game UI", note: "Lottie animation for a UI background", href: "https://app.lottiefiles.com/animation/ec86bf52-dba4-4c73-b397-7ec99bc082d9" },
      { title: "NextGen Customs", note: "Lottie UI loader", href: "https://app.lottiefiles.com/animation/66723858-1860-4bdb-95a4-385409aea1c1" },
    ],
  },
  {
    group: "Branding & marketing",
    items: [
      { title: "Elixr Labs", note: "Corporate branding", href: "https://www.behance.net/gallery/120949951/Elixr-Labs-Brand-Identity" },
      { title: "LG Middle East", note: "Marketing campaign", href: "https://www.behance.net/gallery/234703487/LG-Middle-East-Marketing-Campaign" },
      { title: "Oldskool Cafe & Diner", note: "FMCG branding", href: "https://www.behance.net/gallery/234703551/OldSkool-Cafe-Diner-FMCG-Branding" },
      { title: "Primavera", note: "Branding and website", href: "https://www.behance.net/gallery/120952819/Primavera-Website-UI" },
    ],
  },
];

/** How I work: each line is drawn from the case studies above. */
export const principles = [
  { title: "Research before pixels", text: "Heuristic reviews, questionnaires and journey maps first, so every screen answers a real pain point." },
  { title: "Prototype in the room", text: "Live sketching and rapid prototypes in workshops, to test feasibility with engineers in real time." },
  { title: "Systems that scale", text: "Tokens, components and annotated libraries that keep teams fast after the first release." },
  { title: "Lead by making", text: "I onboard and mentor designers while staying hands-on in the work." },
];

/**
 * Source conflicts to confirm with Vishnu (not shown on the site):
 * - Palletline app age: "15-year-old" in the docx and Figma; the live site card says "11-Year-Old".
 * - Palletline title: "Consultant Product Designer" in the docx; "Lead Product Designer" in Figma (used).
 * - P2D Technology Services end date (live site says Present; Speed Radio is now current).
 */
export const SOURCE_NOTES = true;
