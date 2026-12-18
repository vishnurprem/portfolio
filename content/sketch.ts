/**
 * Site content: case studies, smaller projects and principles.
 *
 * Every line is taken from Vishnu's own material: case study documents, Figma files,
 * project records and his published Behance and Notion pages. Nothing is estimated or
 * rounded. Open questions and the claim register are kept privately, outside this repo.
 */

import type { Block, CaseStudy, Figure } from "./types";
import { speedradio } from "./speedradio";

export type { Block, CaseStudy, Figure, Section, Evidence, EvidenceKind, WorkState } from "./types";

const P = "/images/work/palletline";
const T = "/images/work/protwin";
const AS = "/images/work/ai-staffing";

const palletline: CaseStudy = {
  slug: "palletline",
  index: "01",
  featured: 1,
  title: "Palletline",
  headline: "From legacy logistics workflows to a clearer web experience.",
  summary:
    "I led the redesign of the system that runs a UK logistics network of 5 hubs and 97 depots, turning a 15-year-old desktop app into a web platform where each role can act on what's urgent.",
  intro:
    "Depot operators, hub managers and gatehouse staff ran their day on a Windows desktop app that had been in use for over 15 years. My job was to move it to the web without stopping operations, and to make the dashboard a place to act, not just a place to look.",
  readTime: "5 min read",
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
    "Operators juggled several windows for one task, the dashboard had no sense of priority, and errors were barely surfaced.",
    "Research and a client walkthrough turned my first dashboard, a table of consignments, into a role-specific place to act on urgent consignments without leaving the page.",
    "A persistent action bar took the multi-window tasks we tested from six clicks to one. I onboarded and mentored a second designer and handed off by sprint.",
  ],
  metrics: [
    { value: "6 → 1", label: "clicks for the multi-window tasks we tested with depot managers, hub managers and gatekeepers", kind: "Research" },
    { value: "97 · 5", label: "depots and hubs the platform serves", kind: "Delivery" },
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
      id: "when-i-joined",
      kicker: "When I joined",
      title: "What the system looked like when I joined",
      lede: "Six windows to do one job, and a dashboard that didn't say what mattered.",
      blocks: [
        {
          type: "p",
          text: "The network ran on a Windows desktop app that had been in use for over 15 years. Completing a single workflow meant opening and closing several windows. The dashboard gave no sense of priority, and errors were barely surfaced: operators described silent failures that forced them to re-enter consignment data.",
        },
        {
          type: "p",
          text: "The business goal was clear and hard: move to a modern web platform quickly, without halting daily operations. Requirements were only partly gathered when I joined mid-project, and the timeline was tight.",
        },
        {
          type: "figure",
          figure: {
            src: `${P}/legacy-dashboard.webp`,
            alt: "The legacy desktop app: a long nested menu over a grey dashboard of plain-text totals.",
            caption: "The legacy dashboard: a long nested menu and plain totals, with no sense of what needed attention.",
            w: 1052,
            h: 606,
            label: "Before",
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
      kicker: "Research",
      title: "Seeing the system through three roles",
      blocks: [
        {
          type: "p",
          text: "I started with an all-hands with the CTO, PM, BA and Dev/QA leads to understand timelines and constraints. Then I got remote access to the legacy app and walked through it as a Depot Operator, a Hub Manager and Gatehouse Staff.",
        },
        {
          type: "steps",
          items: [
            { title: "Heuristic review", text: "Nielsen's 10 heuristics surfaced weak system feedback, inconsistent navigation and error-prone processes." },
            { title: "Questionnaires", text: "One for stakeholders on goals and responsibilities, one for operators, managers and gatehouse staff on daily pain points." },
            { title: "Synthesis", text: "Every comment went into a sheet, tagged as Enhancement, Bug, UX issue or Existing positive." },
          ],
        },
        {
          type: "quote",
          text: "Switching between windows broke people's context many times a day. And one thing users loved and wanted kept: inline editing of table rows.",
          by: "Key insight from the research",
        },
        {
          type: "p",
          text: "Two problem statements set the direction: users lose time and context moving through several windows for one task, and the dashboard doesn't tell them what to do next. With the PM and BA leads I prioritised with MoSCoW. Must: single-window workflows, real-time dashboard signals, clearer error handling. Won't, for now: AI-driven analytics. We also set targets for task time and errors; those were goals for the project, not results I can report.",
        },
      ],
    },
    {
      id: "turning-point",
      kicker: "Key decision",
      title: "From a table of data to a place to act",
      blocks: [
        {
          type: "decision",
          situation:
            "My first dashboard used KPI counters and a consignment table, modelled on familiar enterprise dashboards. In the walkthrough the client asked: “Why replicate the consignment table here? Can users take urgent actions directly from here instead?”",
          options: ["Keep the table dashboard and add filters.", "Rethink the dashboard as the place where each role acts on what is urgent."],
          decision:
            "I went back to my journey maps and found the bottleneck actions for each role: approving flagged consignments before cutoff, escalating delays, adding instructions for delivery anomalies.",
          why: "The PM and BA confirmed timers, labels and SLA windows were already tracked in the backend, so real-time, actionable alerts were feasible without new infrastructure.",
        },
        {
          type: "figures",
          figures: [
            { src: `${P}/lofi-dashboard.webp`, alt: "Low-fidelity dashboard wireframe with KPI counters above a consignment table.", caption: "First pass: KPI counters and a table.", w: 1186, h: 695, label: "First pass" },
            { src: `${P}/iterated-dashboard.webp`, alt: "Iterated wireframe: KPIs grouped by depot, a notifications panel, to-do tasks and consignment updates.", caption: "Iteration: notifications, tasks and updates come first.", w: 1186, h: 695, label: "Iteration" },
          ],
        },
        {
          type: "p",
          text: "Each notification is role-specific and time-sensitive. Take Action opens the consignment in a side panel, so people act without leaving the dashboard. I tested it as a mid-fidelity Figma prototype before going further.",
        },
        {
          type: "figure",
          figure: { src: `${P}/action-popup.webp`, alt: "Wireframe of the View Consignment panel opened over the dashboard.", caption: "Acting on an alert, in context.", w: 1186, h: 621 },
        },
        { type: "quote", text: "This feels like a control center. The dashboard now truly drives our day-to-day operations.", by: "Client, on the mid-fidelity prototype" },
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
            "A persistent action bar took the multi-window tasks we tested from 6 clicks to 1 in user scenario sessions.",
            "Kept inline editing, the one legacy behaviour users asked to keep.",
            "Added messaging per consignment, so conversations between roles live with the shipment.",
          ],
        },
        {
          type: "figure",
          figure: {
            src: `${P}/hifi-dashboard.webp`,
            alt: "High-fidelity dashboard with depot KPIs, a notifications column with accept and reject actions, and to-do tasks.",
            caption: "The dashboard, high fidelity: urgent actions first.",
            w: 1186,
            h: 623,
            label: "After",
          },
        },
        {
          type: "figures",
          figures: [
            { src: `${P}/side-pane.webp`, alt: "Consignment details opened in a side pane over the dashboard.", caption: "Consignment side pane: act without leaving the page.", w: 1186, h: 623 },
            { src: `${P}/messaging.webp`, alt: "Messaging thread attached to a consignment, between different user types.", caption: "Messaging, per consignment.", w: 1186, h: 623 },
          ],
        },
      ],
    },
    {
      id: "deliver",
      kicker: "Deliver",
      title: "Tested with operators, handed off by sprint",
      blocks: [
        { type: "p", text: "I ran usability sessions with Depot Operators and Hub Managers on real consignment and depot/hub setup workflows." },
        { type: "quote", text: "I can finally see which shipments need attention first!", by: "Hub Manager, usability session" },
        { type: "quote", text: "The new search is a game changer — I can add multiple tags and get the exact results without reloading different filters.", by: "Depot Operator, usability session" },
        {
          type: "p",
          text: "For handoff I set up a Figma page just for developers, split by sprint, with annotations linked to the requirements and acceptance criteria. Every component had usage guidelines for its states. QA joined early to agree acceptance criteria for data-saving checks, offline modes and the new multi-tag search.",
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
};

const protwin: CaseStudy = {
  slug: "protwin",
  index: "03",
  featured: 3,
  title: "ProTwin",
  headline: "Making a game engine feel like a professional construction tool.",
  summary:
    "I led design for a construction digital-twin MVP that runs in the browser and in Unreal Engine 5, from the first workshops to a shared design system.",
  intro:
    "A digital twin is a live 3D copy of a real site. ProTwin let construction teams look at the site as it is, play the build forward in time, and try out plans in a sandbox before anyone moves a crane. I led the design from a raw MVP concept, aimed at a first-round investor pitch.",
  readTime: "4 min read · 11 min demo",
  tags: ["Spatial UX", "Design systems", "Unreal Engine 5", "MVP"],
  meta: [
    { label: "Role", value: "Lead Product Designer" },
    { label: "Stage", value: "MVP for an investor pitch" },
    { label: "Team", value: "Me + a junior designer, directors, PMs, engineers, Unreal developers" },
    { label: "Platforms", value: "Browser · Unreal Engine 5" },
    { label: "Scope", value: "Workshops · Wireframes · Two compared directions · Design system" },
    
  ],
  tldr: [
    "Three modes in one product: Digital Twin (the site now), 4D Sequence (the build over time) and Sandbox (plans you can try).",
    "Gaming-style UI didn't read as enterprise project controls, so I chose a structured, tool-like direction over a sleek spatial one, and built one dark-mode-first system for Unreal and the browser.",
    "The MVP design was delivered in time for the investor pitch, on one design system that served both Unreal and the browser.",
  ],
  metrics: [
    { value: "1 system", label: "of tokens and components shared by Unreal and the browser", kind: "System" },
    { value: "3 modes", label: "Digital Twin, 4D Sequence and Sandbox, from one entry point", kind: "Delivery" },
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
      title: "A game engine that had to feel like a professional tool",
      lede: "Construction teams need project controls they can trust, inside an engine built for games.",
      blocks: [
        {
          type: "steps",
          items: [
            { title: "Digital Twin", text: "See the site as it is, in 3D, with the data behind each part." },
            { title: "4D Sequence", text: "Play the construction schedule forward and watch the site change over time." },
            { title: "Sandbox", text: "Place assets and test a plan before committing to it on site." },
          ],
        },
        {
          type: "list",
          items: [
            "Unreal versus web: game-style UI patterns didn't translate to enterprise project controls.",
            "Two runtimes: the same buttons, cards and type had to work in the browser and inside Unreal Engine 5.",
            "Time: the investor pitch was weeks away, with no room for wasted cycles.",
          ],
        },
      ],
    },
    {
      id: "demo",
      kicker: "Working demo",
      title: "The product, running",
      blocks: [
        { type: "p", text: "An 11-minute recorded walkthrough of the working product. It loads only when you press play." },
        { type: "drive", fileId: "1BNoz4-ByB3ufropLfsyBXYtAH7_AqLs8", title: "ProTwin product walkthrough", duration: "10:55", poster: `${T}/design-2.webp` },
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
            "Ran remote workshops with directors, PMs, engineers and Unreal developers, sketching and prototyping live to test feasibility in the room.",
            "Designed wireframes and high-fidelity prototypes, and compared two directions for the landing experience.",
            "Built one design system for both Unreal and browser contexts.",
            "Onboarded and mentored a junior designer, who finalised production screens while I guided workflows, system direction and stakeholder reviews.",
          ],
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
          situation: "After mid-fidelity wireframes for quick alignment, I designed two high-fidelity versions of the landing experience.",
          options: ["A sleek, modern, expressive spatial UI: floating toolbars and translucent cards over the site.", "A structured, tool-like UI: a fixed top bar and docked navigation around the modes."],
          decision: "The structured, tool-like UI became the final direction.",
          why: "Gaming patterns don't read as project controls. The people using it needed the product to feel professional, not like a game, and docked controls behave predictably in both runtimes.",
        },
        {
          type: "figures",
          figures: [
            { src: "/images/work/protwin/spatial-sleek.webp", alt: "Direction A: a floating rounded toolbar and translucent mode cards over the site map.", caption: "Direction A: spatial and sleek. Not chosen.", w: 1186, h: 695, label: "Direction A" },
            { src: "/images/work/protwin/structured-ui.webp", alt: "Direction B: a fixed top bar and docked left navigation around the mode cards.", caption: "Direction B: structured and tool-like. Chosen.", w: 1186, h: 695, label: "Direction B · chosen" },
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
          text: "I built a dark-mode-first design system from scratch: typography, colour tokens and reusable components that hold up both in Unreal and in the browser. I defined the visual language once, then worked with engineers and Unreal developers to carry it into their interfaces.",
        },
        { type: "figure", figure: { src: `${T}/colors.webp`, alt: "Colour tokens for the dark and light themes: primitive blue, greys, green and red.", caption: "Colour tokens, dark and light.", w: 1186, h: 695 } },
        { type: "figure", figure: { src: `${T}/components.webp`, alt: "Component sheet: mode cards with variants, a time-of-day toolbar and review list rows.", caption: "Components: mode cards, the time-of-day toolbar and review rows.", w: 1165, h: 1006 } },
        {
          type: "figures",
          figures: [
            { src: `${T}/design-1.webp`, alt: "ProTwin login screen beside a photo of a building model being reviewed on screen.", caption: "Login.", w: 1186, h: 696 },
            { src: `${T}/design-2.webp`, alt: "Landing screen with three modes: Digital Twin, 4D Sequence and Sandbox.", caption: "Three modes, one entry point.", w: 1186, h: 696 },
          ],
        },
      ],
    },
    {
      id: "outcome",
      kicker: "Outcome",
      title: "On time, with one system",
      blocks: [
        {
          type: "p",
          text: "The MVP design was delivered in time for the investor pitch. The shared design system kept Unreal and the browser consistent and supported ongoing development.",
        },
        { type: "quote", text: "Clarity and visual strength of the design language.", by: "What investor feedback highlighted, as relayed to the team" },
        {
          type: "list",
          items: [
            "Live prototyping during workshops saves time and builds trust.",
            "In an MVP, a small shared system is the best investment: it cut rework between the two runtimes.",
          ],
        },
      ],
    },
  ],
};

const aiStaffing: CaseStudy = {
  slug: "ai-staffing",
  index: "04",
  title: "B2B AI staffing platform",
  headline: "Turning a staffing forecast into three steps a hospital administrator can follow.",
  summary:
    "I designed the scheduling experience for an AI staffing platform that forecasts patient demand and builds staff schedules, translating a machine-learning pipeline into a guided product flow.",
  intro:
    "The platform predicted patient demand up to eight weeks ahead, then optimised staff schedules to match. The people using it were hospital administrators, not data scientists.",
  readTime: "3 min read",
  tags: ["Healthcare", "AI product", "Enterprise UX", "Web app"],
  meta: [
    { label: "Role", value: "Lead Product Designer" },
    { label: "Year", value: "2021" },
    { label: "Users", value: "Hospital administrators, schedulers and managers" },
    { label: "Scope", value: "Sketches · Flows · UI · Scheduling scenarios" },
    { label: "Tools", value: "Figma · FigJam" },
  ],
  tldr: [
    "Machine learning forecast patient demand up to eight weeks ahead; operations research turned it into an optimised schedule.",
    "I turned that pipeline into three plain steps: set the date range and group, distribute shifts, create the schedule.",
    "The flow exposes the eight-week forecast limit, a processing state, and a suggestion when staffing rules conflict.",
  ],
  metrics: [
    { value: "$5M", label: "funding the platform secured, with my interactive prototype in the pitch", kind: "Company milestone" }, { value: "3 steps", label: "from scheduling variables to a finished schedule", kind: "Delivery" },
    { value: "8 weeks", label: "the longest schedule you can create, matching the forecast horizon", kind: "System" },
  ],
  hero: {
    src: `${AS}/hero.webp`,
    alt: "The Add Variables step of the scheduling flow above a saved schedule grid of daily demand and shift slots.",
    caption: "Setting variables, and a saved schedule.",
    w: 862,
    h: 1268,
  },
  sections: [
    {
      id: "problem",
      kicker: "The problem",
      title: "Staffing a hospital is a forecasting problem",
      blocks: [
        {
          type: "p",
          text: "Hospitals have to staff for patients who haven't arrived yet. The platform used machine learning to predict patient demand up to eight weeks ahead, and operations research to turn that prediction into an optimised schedule.",
        },
        {
          type: "steps",
          items: [
            { title: "Predict demand", text: "Forecast how many patients each department will see, up to eight weeks out." },
            { title: "Distribute resources", text: "Allocate staff across shifts to meet that demand." },
            { title: "Optimise schedules", text: "Produce a schedule that respects shift rules and staffing ratios." },
          ],
        },
      ],
    },
    {
      id: "create",
      kicker: "Core flow",
      title: "Three steps to a schedule",
      blocks: [
        {
          type: "p",
          text: "The forecast estimates demand; optimisation tries to satisfy staffing rules; the administrator chooses the variables and reviews the schedule. Creating a schedule became a guided three-step flow down the left of the screen.",
        },
        {
          type: "list",
          items: [
            "Number of weeks is capped at 8, matching how far ahead the model can predict.",
            "Pick a start date and the end date fills itself in.",
            "Shift rules, like minimum and maximum shift duration, latest start time and the ratio scale, are sliders with their values shown.",
            "Department and resource groups load from the modules where they're managed.",
          ],
        },
        { type: "figure", figure: { src: `${AS}/create-variables.webp`, alt: "Add Variables step: scheduling group checklist and scheduling variables with sliders for weeks, transition scale, shift duration and ratio scale.", caption: "Step 1: scheduling group and variables.", w: 1440, h: 1024 } },
        { type: "figure", figure: { src: `${AS}/suggestion.webp`, alt: "Popup with an illustration: 'We will help you schedule better!', a suggestion dropdown, and Cancel and Continue buttons.", caption: "When the rules can't all be met, the product suggests a fix instead of failing.", w: 702, h: 299 } },
      ],
    },
    {
      id: "schedules",
      kicker: "Results",
      title: "Schedules you can read at a glance",
      blocks: [
        {
          type: "p",
          text: "A saved schedule opens on its key numbers, then a day-by-day grid of demand against shifts. Resources are uploaded from a template, so administrators don't have to rebuild them by hand.",
        },
        { type: "figure", figure: { src: `${AS}/saved-schedule.webp`, alt: "Saved Schedule: transition scale, shift duration and ratio summary above a grid of days, daily demand and shift slots.", caption: "A saved schedule. Names in the grid are sample data.", w: 1440, h: 1024 } },
        { type: "figure", figure: { src: `${AS}/resources.webp`, alt: "Resources screen with uploaded scheduling files and a download-template action.", caption: "Resources, uploaded from a template.", w: 1440, h: 1300 } },
      ],
    },
    {
      id: "sketches",
      kicker: "Sketches",
      title: "Starting on paper",
      blocks: [
        { type: "p", text: "I worked out the navigation and the create-schedule screens on paper first: what lives in settings, and how many steps a schedule should take." },
        {
          type: "figures",
          figures: [
            { src: `${AS}/sketch-settings.webp`, alt: "Paper sketch planning the settings menu: profile, organisations, sites, resources, scheduling groups, users, holidays, training data and logout.", caption: "What belongs in settings.", w: 1200, h: 1052 },
            { src: `${AS}/sketch-create.webp`, alt: "Paper wireframe of the Create New Schedule screen with its step tabs.", caption: "Create New Schedule, first pass.", w: 1390, h: 951 },
          ],
        },
        {
          type: "figures",
          figures: [
            { src: `${AS}/sketch-variables.webp`, alt: "Paper wireframe of the scheduling variables form.", caption: "The variables form.", w: 1390, h: 951 },
            { src: `${AS}/sketch-grid.webp`, alt: "Sketch drawn over a printed screen, marking up the daily demand and shift columns.", caption: "Marking up the schedule grid.", w: 1600, h: 970 },
          ],
        },
      ],
    },
    {
      id: "what-if",
      kicker: "Next version",
      title: "Baselines and what-ifs",
      blocks: [
        {
          type: "p",
          text: "For the next version I mapped scenario planning in FigJam. A Baseline is the agreed schedule. A What-if lets an administrator test a change against it, choosing Traditional, Hybrid or Optimal shift distribution.",
        },
        {
          type: "list",
          items: [
            "A Baseline can be private to its author or public to the whole organisation.",
            "A What-if that isn't linked to a Baseline doesn't show on the dashboard.",
            "Rules follow the department: the transition scale shows for the operating room but not for the emergency room.",
            "Hybrid schedules can add non-traditional resources and pick people by name.",
          ],
        },
      ],
    },
  ],
};

/** Order matters: the home page shows the `featured` ones, the work page shows all. */
export const caseStudies: CaseStudy[] = [palletline, speedradio, protwin, aiStaffing];

export const getCaseStudy = (slug: string) => caseStudies.find((c) => c.slug === slug);
export const getNextCaseStudy = (slug: string) => {
  const i = caseStudies.findIndex((c) => c.slug === slug);
  return caseStudies[(i + 1) % caseStudies.length];
};

/* ---- More work: smaller projects, each with its own page at /sketch/work/more/[slug] ---- */

export type Project = {
  slug: string;
  group: "UX case studies" | "Interaction & motion" | "Branding & marketing";
  title: string;
  note: string;
  summary: string;
  meta: { label: string; value: string }[];
  cover?: Figure;
  blocks: Block[];
  /** where the original lives, for anyone who wants the full deck */
  original?: { label: string; href: string };
};

const M = "/images/work/more";
const img = (name: string, alt: string, caption: string, w: number, h: number): Figure => ({
  src: `${M}/${name}.webp`,
  alt,
  caption,
  w,
  h,
});
/** Lottie exports for the motion pieces. */
const L = "/prototypes/motion";
const SRM = `${L}/speedradio`;

export const projects: Project[] = [
  {
    slug: "airbnb-stocks",
    group: "UX case studies",
    title: "AirBnB Stocks",
    note: "What if AirBnB had stocks? A 3-day concept for host investments",
    summary:
      "A hobby project: if AirBnB offered peer-to-peer financial services, how would hosts discover, start and track investments without leaving the hosting tools they already use?",
    meta: [
      { label: "Type", value: "Hobby project · concept" },
      { label: "Duration", value: "3 days" },
      { label: "Scope", value: "UX research · UX design · Mobile and desktop" },
      { label: "Tools", value: "Figma · Illustrator · FigJam" },
    ],
    cover: img("airbnb-1", "Phone and tablet showing the AirBnB host investment intro: 'Maximize your earnings with Airbnb Investments'.", "The first-run invitation to invest.", 872, 770),
    blocks: [
      {
        type: "p",
        text: "The brief was open: design two or three screens for a marketing website that shows hosts a new investment feature. How simple or complex the investments are, and what the flows look like, was left to me. I treated it as a full proposal, with the choices and the reasons behind them.",
      },
      {
        type: "p",
        text: "Research pointed one way: hosts wanted more ways to diversify their income and build long-term security, but worried about how complicated investing is and wanted friendly tools and guidance. Two empathy maps captured that for two host personas.",
      },
      {
        type: "figure",
        figure: img("airbnb-2", "Empathy map for the first host persona: says, thinks, sees, hears, pains and objectives.", "Empathy map, persona 1.", 1600, 833),
      },
      {
        type: "figure",
        figure: img("airbnb-3", "Empathy map for the second host persona.", "Empathy map, persona 2.", 1600, 833),
      },
      {
        type: "steps",
        items: [
          { title: "Investment types", text: "Clear categories, such as stocks, real estate or mutual funds." },
          { title: "Risk levels", text: "Low, moderate or high, stated plainly for every option." },
          { title: "Earnings tracking", text: "Real-time returns, so performance is always visible." },
          { title: "Withdrawals", text: "Fees, processing times and minimums spelled out up front." },
        ],
      },
      {
        type: "figure",
        figure: img("airbnb-4", "User flow from entry through deciding to invest, choosing an option and confirming.", "The user flow.", 1600, 608),
      },
      {
        type: "list",
        items: [
          "One side menu on desktop and mobile, with Invest as a top-level item.",
          "The host landing page reuses AirBnB's existing components, with a mini header for wallet balance and earnings that links to the investment page.",
          "A first-time popup with a short video and an Invest Now button introduces the feature.",
        ],
      },
      {
        type: "figure",
        figure: img("airbnb-5", "Wireframes of the investment screens connected in a flow.", "Wireframes.", 1600, 1301),
      },
      { type: "figure", figure: img("airbnb-6", "Four mobile screens: intro popup, side menu, investments list and a stock detail chart.", "Mobile UI.", 1600, 734) },
      { type: "figure", figure: img("airbnb-7", "Two desktop screens: the host dashboard with the investment header, and the investment detail page.", "Desktop UI.", 1600, 539) },
      {
        type: "list",
        items: [
          "Open questions: financial regulation and approvals, brokerage integration, and hosts' real risk tolerance.",
          "With more time: deeper research and usability testing, more iterations, educational resources, and a wider range of investment types.",
        ],
      },
    ],
    original: {
      label: "Full write-up on Notion",
      href: "https://fluff-trouble-b94.notion.site/Expanding-Possibilities-AirBnB-s-New-Host-Investment-Services-6a74e148e0dc4e9693c9bde3f11ac5e3",
    },
  },
  {
    slug: "emr-management",
    group: "UX case studies",
    title: "EMR Management",
    note: "A customisable assistant for nursing staff",
    summary:
      "The objective was an immersive experience for an electronic medical records portal, built around a customisable assistant bot that helps automate clinical charting.",
    meta: [
      { label: "Studio", value: "GDS (now iGDS)" },
      { label: "Scope", value: "Web portal · Patient app · Pre-screening" },
      { label: "Tools", value: "Figma · Illustrator · After Effects" },
    ],
    cover: img("emr-1", "EMR Management cover: a laptop showing the login screen, 'Choose your AI assistant to automate clinical charting'.", "Choose your assistant.", 1600, 1390),
    blocks: [
      {
        type: "p",
        text: "After the wireframes and the prototype were done in Figma, I drew the vector elements in Illustrator and animated them in After Effects.",
      },
      { type: "figure", figure: img("emr-2", "Portal screens: choosing an assistant, the assistant greeting and a patient record with charting.", "The portal and the assistant.", 1600, 1331) },
      { type: "figure", figure: img("emr-3", "Patient app: three phone screens for appointments and a voice note.", "The patient app.", 1600, 1255) },
      { type: "figure", figure: img("emr-4", "Pre-screening: two desktop screens for booking and pre-screening forms.", "Pre-screening.", 1600, 774) },
    ],
    original: { label: "Original on Behance", href: "https://www.behance.net/gallery/120942149/EMR-Management-UIUX" },
  },
  {
    slug: "cab-management",
    group: "UX case studies",
    title: "Cab Management",
    note: "A cab booking app for employees",
    summary: "The objective was an app that lets employees pre-book a cab, with an admin panel to manage the bookings.",
    meta: [
      { label: "Studio", value: "GDS (now iGDS)" },
      { label: "Scope", value: "Mobile app · Admin panel" },
      { label: "Tools", value: "Figma · Illustrator" },
    ],
    cover: img("cab-1", "Cab Management cover: a phone showing the welcome screen over a yellow city skyline.", "Welcome.", 1600, 1240),
    blocks: [
      {
        type: "p",
        text: "After the wireframes and the prototype were done in Figma, I drew the vector illustrations in Illustrator.",
      },
      { type: "figure", figure: img("cab-2", "Two phones showing booking a cab by date and time, with a confirmation card.", "Booking a cab.", 1600, 1842) },
      { type: "figure", figure: img("cab-3", "Admin panel: a welcome screen and the bookings table.", "The admin panel.", 1600, 774) },
    ],
    original: { label: "Original on Behance", href: "https://www.behance.net/gallery/120952037/Cab-Management-UIUX" },
  },
  {
    slug: "benatkinsonmethod",
    group: "Interaction & motion",
    title: "BenAtkinsonMethod",
    note: "Lottie coin animation",
    summary: "A coin animation built as a Lottie, so it plays crisp at any size on the web.",
    meta: [
      { label: "Type", value: "Motion · Lottie" },
    ],
    blocks: [
      {
        type: "lottie",
        items: [
          { src: `${L}/ben-success-1.json`, label: "Gold coin tick" },
          { src: `${L}/ben-success-2.json`, label: "Dark coin tick" },
          { src: `${L}/bam-mainloader.json`, label: "Main loader: Clarity. Consistency. Confidence.", dark: true },
          { src: `${L}/comp-1b.json`, label: "Line-drawn figure" },
          { src: `${L}/comp-1a.json`, label: "Line-drawn figure, light", dark: true },
          { src: `${L}/flow-7.json`, label: "Background pattern" },
        ],
      },
    ],
    original: { label: "Original on LottieFiles", href: "https://app.lottiefiles.com/animation/50c20f8b-3cf4-465a-8e33-786b88a9ef2b" },
  },
  {
    slug: "e-learning",
    group: "Interaction & motion",
    title: "E-Learning",
    note: "Lottie animation for UI",
    summary: "A Lottie animation designed for an e-learning interface.",
    meta: [{ label: "Type", value: "Motion · Lottie" }],
    blocks: [
      {
        type: "lottie",
        items: [
          { src: `${L}/check-rocket.json`, label: "Check that takes off as a rocket" },
          { src: `${L}/sand-timer.json`, label: "Sand timer" },
        ],
      },
    ],
    original: { label: "Original on LottieFiles", href: "https://app.lottiefiles.com/animation/885b89d9-d993-463d-bbe6-79dfdbe6b108" },
  },
  {
    slug: "nextgen-customs",
    group: "Interaction & motion",
    title: "NextGen Customs",
    note: "Lottie UI loader",
    summary: "A loader animation for a customs platform's interface, built as a Lottie.",
    meta: [{ label: "Type", value: "Motion · Lottie" }],
    blocks: [
      {
        type: "lottie",
        items: [
          { src: `${L}/logo-comp.json`, label: "Shield, maze and key" },
          { src: `${L}/loading2.json`, label: "Dot loader" },
        ],
      },
    ],
    original: { label: "Original on LottieFiles", href: "https://app.lottiefiles.com/animation/66723858-1860-4bdb-95a4-385409aea1c1" },
  },
  {
    slug: "speedradio-animations",
    group: "Interaction & motion",
    title: "SpeedRadio animations",
    note: "Lottie motion for the SpeedRadio app",
    summary: "The Lottie animations used across SpeedRadio: the logo spinner, likes and follows, music and voice states, swipe hints and loaders.",
    meta: [{ label: "Type", value: "Motion · Lottie · Video" }],
    blocks: [
      {
        type: "video",
        src: `${SRM}/onboarding-tagline.mp4`,
        poster: `${SRM}/onboarding-tagline.jpg`,
        label: "Onboarding intro: the SpeedRadio logo, then “Spoken clips. Under a minute.” over the app screens.",
        w: 720,
        h: 1600,
      },
      {
        type: "lottie",
        items: [
          { src: `${SRM}/logo-spinner-1.json`, label: "Logo spinner" },
          { src: `${SRM}/logo-spinner-2.json`, label: "Logo spinner, short loop" },
          { src: `${SRM}/like-interactive.json`, label: "Like, interactive" },
          { src: `${SRM}/follow-check.json`, label: "Follow check" },
          { src: `${SRM}/voice-chat.json`, label: "Voice chat" },
          { src: `${SRM}/record-player.json`, label: "Record player button" },
          { src: `${SRM}/music-fly.json`, label: "Flying music notes" },
          { src: `${SRM}/music-volume-white.json`, label: "Music playing", dark: true },
          { src: `${SRM}/swipe-up.json`, label: "Swipe up hint" },
          { src: `${SRM}/swipe-up-white.json`, label: "Swipe up hint, light", dark: true },
        ],
      },
    ],
  },
  {
    slug: "motion-films",
    group: "Interaction & motion",
    title: "Motion films",
    note: "Product promo, splash animation and UI interaction, on video",
    summary:
      "Three short motion pieces from my own channel: a product promo, a splash animation and a UI interaction study. Each plays here only when you press play.",
    meta: [
      { label: "Type", value: "Motion design · Video" },
      { label: "Tools", value: "After Effects · Illustrator" },
    ],
    blocks: [
      {
        type: "youtube",
        items: [
          { id: "yeUn79eeem8", title: "L3 EyeWitness product promo", kind: "Product promo", caption: "A product promo for L3 EyeWitness." },
          { id: "-J_2JJjA3pU", title: "Cellusion", kind: "UI interaction", caption: "UI interaction motion for Cellusion." },
          { id: "5mV_1h0DlZ8", title: "AquaArmor splash animation", kind: "Splash animation", caption: "The AquaArmor mark as an animated splash." },
        ],
      },
    ],
  },
  {
    slug: "elixr-labs",
    group: "Branding & marketing",
    title: "Elixr Labs",
    note: "Corporate identity and logo animation for a new software company",
    summary:
      "Elixr Labs was a new corporate software company, starting from nothing: no name on a building, no history, just a line about who they wanted to be. I designed their corporate identity and animated the logo.",
    meta: [
      { label: "Client", value: "Elixr Labs · corporate software, newly founded" },
      { label: "Type", value: "Corporate identity · Logo animation" },
      { label: "Scope", value: "Logo · Motion · Stationery · Presentation · Web · Merchandise · Signage" },
    ],
    cover: img("elixr-1", "Elixr Labs brand identity cover with the logo on navy and orange.", "The identity.", 1600, 1390),
    blocks: [
      {
        type: "p",
        text: "A new company has no reputation to lean on, so the identity has to do that work. Elixr Labs gave me one sentence to build from: “Ingenuity and Perseverance is the DNA of the company with which it overcomes hurdles and delivers tailored solutions on time.” I took the word DNA literally.",
      },
      {
        type: "steps",
        items: [
          {
            title: "The mark: a double helix that becomes an X",
            text: "Two strands twist around each other, the way DNA does, and where they cross they form the X of Elixr. One strand is ingenuity, the other is perseverance; the mark only holds together because both are there. The X also reads as a crossing point, the moment a hurdle is cleared.",
          },
          {
            title: "Navy: the ground to stand on",
            text: "Software companies sell trust before they sell anything else. Deep navy is the colour of that steadiness: calm, serious, the colour you'd sign a contract on. It carries the wordmark, the stationery and the large surfaces, so the brand always feels settled.",
          },
          {
            title: "Orange: the forward push",
            text: "Orange is the energy in the system, and it only ever points forward. Used as a split against the navy, it gives every layout a sense of pace, like the brand is already moving to the next thing. That's the perseverance half of the line, and the on-time promise, in colour.",
          },
          {
            title: "Built on a grid, made to move",
            text: "The strands sit on a construction grid, so the mark stays crisp from a favicon to the side of a building. Because it's made of two strands, it animates naturally: in the logo animation they draw in from either side, twist, and lock into the X.",
          },
        ],
      },
      {
        type: "p",
        text: "From there it became a system: stationery, a presentation template, the website, merchandise and illuminated signage, all in the same navy and orange, all carrying the X.",
      },      { type: "figures", figures: [img("elixr-2", "Logo construction: the Zina and Alphabet X marks combined on a grid.", "The construction grid.", 1400, 1266), img("elixr-3", "The logo in white and navy on an orange and navy split.", "Colour versions.", 1600, 1446)] },
      { type: "figure", figure: img("elixr-4", "Letterhead and stationery in orange and navy.", "Stationery.", 1600, 1138) },
      { type: "figure", figure: img("elixr-5", "Healthcare website mock-ups using the identity.", "Web.", 1600, 774) },
      { type: "figures", figures: [img("elixr-6", "Corporate presentation slides.", "Presentation.", 1600, 1101), img("elixr-7", "Folder and envelope with the X mark.", "Folder and envelope.", 1600, 1101)] },
      { type: "figures", figures: [img("elixr-8", "Merchandise: t-shirt, hoodie, mug, ID card and business cards.", "Merchandise.", 1600, 1651), img("elixr-9", "Illuminated Elixr Labs sign on a building wall.", "Signage.", 1600, 1490)] },
    ],
    original: { label: "Original on Behance", href: "https://www.behance.net/gallery/120949951/Elixr-Labs-Brand-Identity" },
  },
  {
    slug: "lg-middle-east",
    group: "Branding & marketing",
    title: "LG Middle East",
    note: "Marketing campaign",
    summary:
      "A campaign with bold, clear visuals to help Middle East customers identify the EQM mark, avoid counterfeit or second-quality products, and trust in genuine quality.",
    meta: [
      { label: "Type", value: "Marketing campaign" },
      { label: "Disciplines", value: "Graphic design · Illustration · Advertising" },
    ],
    cover: img("lg-1", "LG campaign key visual: a smiling woman beside a washing machine, 'with you forever'.", "Key visual.", 1400, 1216),
    blocks: [
      { type: "figure", figure: img("lg-2", "Two campaign posters: a sheep among wool, and 'Looks can be deceiving' with rows of eggs.", "Looks can be deceiving.", 1400, 1266) },
      { type: "figure", figure: img("lg-3", "After-sales service offer poster with the steps to claim it.", "After-sales offer.", 1395, 1399) },
    ],
    original: { label: "Original on Behance", href: "https://www.behance.net/gallery/234703487/LG-Middle-East-Marketing-Campaign" },
  },
  {
    slug: "oldskool",
    group: "Branding & marketing",
    title: "Oldskool Cafe & Diner",
    note: "FMCG branding",
    summary:
      "At Oldskool Café & Diner, nostalgia blends with creativity: every shake, sticker and design is crafted with playful character and a bold identity, bringing the charm of a retro café.",
    meta: [
      { label: "Type", value: "FMCG identity" },
      { label: "Disciplines", value: "Graphic design · Illustration · Advertising" },
    ],
    cover: img("oldskool-1", "Oldskool Shakes logo on black.", "Oldskool Shakes.", 1400, 1216),
    blocks: [
      { type: "figure", figure: img("oldskool-2", "A whipped-cream milkshake with the Oldskool Shakes logo.", "Shakes.", 1400, 1266) },
      { type: "figures", figures: [img("oldskool-3", "Diwali burger poster: 'Let's fire up this Diwali'.", "Festive campaign.", 1400, 1264), img("oldskool-4", "Oldskool Burgers logo and badge stickers.", "Burgers and stickers.", 1400, 1041)] },
    ],
    original: { label: "Original on Behance", href: "https://www.behance.net/gallery/234703551/OldSkool-Cafe-Diner-FMCG-Branding" },
  },
  {
    slug: "primavera",
    group: "Branding & marketing",
    title: "Primavera",
    note: "Branding and website",
    summary: "Branding and a corporate website for Primavera.",
    meta: [{ label: "Scope", value: "Branding · Website UI" }],
    cover: img("primavera-1", "Primavera website hero: 'World of Possibilities' over a city at dusk.", "Home.", 1600, 1027),
    blocks: [
      { type: "figure", figure: img("primavera-2", "About us and vision and mission sections.", "About.", 1600, 1259) },
      { type: "figure", figure: img("primavera-3", "Services and product offerings grid.", "Services.", 1600, 1520) },
      { type: "figure", figure: img("primavera-4", "Investments section and the contact form.", "Investments and contact.", 1600, 1376) },
    ],
    original: { label: "Original on Behance", href: "https://www.behance.net/gallery/120952819/Primavera-Website-UI" },
  },
];

export const projectGroups = (["UX case studies", "Interaction & motion", "Branding & marketing"] as const).map((group) => ({
  group,
  items: projects.filter((p) => p.group === group),
}));
export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

/** How I work: each line is drawn from the case studies above. */
export const principles = [
  { title: "Find the real problem", text: "At Palletline, research and a client walkthrough turned my first dashboard, a table of consignments, into a place where each role acts on what's urgent." },
  { title: "Prototype what stills can't show", text: "At SpeedRadio, the founder approved full-screen Stories after hearing the audio rules play out in a browser prototype. A static file couldn't carry the sound." },
  { title: "Systems before screens", text: "At SpeedRadio I turned inherited screens into one token set for Swift, Kotlin and CSS. At ProTwin, one design system served Unreal Engine and the browser." },
  { title: "Lead by making", text: "I hire, brief and mentor designers while staying hands-on. AI speeds up exploration and prototyping; the decisions about what ships stay with people." },
];