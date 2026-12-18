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
  headline: "Taking a 15-year-old logistics app to the web, without stopping the trucks.",
  summary:
    "I led the redesign of the system behind a UK logistics network of 5 hubs and 97 depots. It was a 15-year-old desktop app. We moved it to the web and made the dashboard show each person what needs their attention first.",
  intro:
    "Depot operators, hub managers and gatehouse staff were running their whole day on a Windows app that was more than 15 years old. My job was to move it to the web while the network kept running, and to make the dashboard useful. People should be able to open it and actually get work done from there.",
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
    "One task meant opening several windows. The dashboard didn't show what was urgent, and when something failed, the app mostly stayed quiet.",
    "My first dashboard was basically a table of consignments. After the research and a walkthrough with the client, I changed it so each role sees its urgent items and can act on them right there.",
    "A fixed action bar brought the multi-window tasks we tested down from six clicks to one. I brought in a second designer, mentored them, and handed off sprint by sprint.",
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
      title: "What I walked into",
      lede: "Six windows for one job, and a dashboard that didn't tell you what to do next.",
      blocks: [
        {
          type: "p",
          text: "The whole network ran on a Windows app that had been around for more than 15 years. To finish one workflow you opened and closed several windows. Nothing on the dashboard told you what was urgent. Operators told me about errors that failed silently, so they had to type the consignment data all over again.",
        },
        {
          type: "p",
          text: "The goal was simple to say and hard to do: get to a modern web platform fast, without stopping daily operations. I joined in the middle of the project, the requirements were only half gathered, and the timeline was tight.",
        },
        {
          type: "figure",
          figure: {
            src: `${P}/legacy-dashboard.webp`,
            alt: "The legacy desktop app: a long nested menu over a grey dashboard of plain-text totals.",
            caption: "The old dashboard: a long nested menu and plain totals. Nothing tells you what needs attention.",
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
      title: "What I did",
      blocks: [
        {
          type: "list",
          items: [
            "Did the research: questionnaires, interviews and a heuristic review of the old app.",
            "Set the UX direction, from rough wireframes to high-fidelity prototypes.",
            "Brought in and mentored a second designer, and worked with 8+ developers every day.",
            "Worked out speed, scope and user needs with the CTO, PM, business analysts and leadership.",
            "Made annotated Figma libraries, ran workshops with the developers and stayed with the handoff till the end.",
          ],
        },
      ],
    },
    {
      id: "discover",
      kicker: "Research",
      title: "Using the app as three different people",
      blocks: [
        {
          type: "p",
          text: "First I sat with the CTO, PM, BA and the Dev and QA leads to understand the timelines and limits. Then I got remote access to the old app and went through it myself as a Depot Operator, a Hub Manager and Gatehouse Staff.",
        },
        {
          type: "steps",
          items: [
            { title: "Heuristic review", text: "I checked the app against Nielsen's 10 heuristics. Feedback was weak, navigation was inconsistent, and many steps invited mistakes." },
            { title: "Questionnaires", text: "One for stakeholders about goals and responsibilities. One for operators, managers and gatehouse staff about what annoyed them every day." },
            { title: "Synthesis", text: "Every comment went into one sheet, tagged as Enhancement, Bug, UX issue or Existing positive." },
          ],
        },
        {
          type: "quote",
          text: "Jumping between windows made people lose track many times a day. And there was one thing they loved and wanted to keep: editing table rows inline.",
          by: "What the research told me",
        },
        {
          type: "p",
          text: "It came down to two problems. People lose time and lose track going through several windows for one task. And the dashboard doesn't tell them what to do next. With the PM and BA leads I sorted everything using MoSCoW. Must have: one-window workflows, live signals on the dashboard, clearer errors. Not now: AI analytics.",
        },
      ],
    },
    {
      id: "turning-point",
      kicker: "Key decision",
      title: "The client asked one question, and the dashboard changed",
      blocks: [
        {
          type: "decision",
          situation:
            "My first dashboard had KPI counters and a consignment table, like most enterprise dashboards. During the walkthrough the client asked me: “Why replicate the consignment table here? Can users take urgent actions directly from here instead?”",
          options: ["Keep the table and add filters.", "Rethink the dashboard so each role can act on its urgent work from there."],
          decision:
            "I went back to my journey maps and pulled out the actions where each role got stuck: approving flagged consignments before cutoff, escalating delays, and adding instructions when a delivery went wrong.",
          why: "The PM and BA confirmed the backend was already tracking timers, labels and SLA windows. So live alerts you can act on were possible without building anything new underneath.",
        },
        {
          type: "figures",
          figures: [
            { src: `${P}/lofi-dashboard.webp`, alt: "Low-fidelity dashboard wireframe with KPI counters above a consignment table.", caption: "First try: KPI counters and a table.", w: 1186, h: 695, label: "First pass" },
            { src: `${P}/iterated-dashboard.webp`, alt: "Iterated wireframe: KPIs grouped by depot, a notifications panel, to-do tasks and consignment updates.", caption: "Second try: notifications, tasks and updates come first.", w: 1186, h: 695, label: "Iteration" },
          ],
        },
        {
          type: "p",
          text: "Each notification is for a specific role and has a time limit. Take Action opens the consignment in a side panel, so you never leave the dashboard. I tested this as a mid-fidelity Figma prototype before going further.",
        },
        {
          type: "figure",
          figure: { src: `${P}/action-popup.webp`, alt: "Wireframe of the View Consignment panel opened over the dashboard.", caption: "Acting on an alert without leaving the page.", w: 1186, h: 621 },
        },
        { type: "quote", text: "This feels like a control center. The dashboard now truly drives our day-to-day operations.", by: "Client, on the mid-fidelity prototype" },
      ],
    },
    {
      id: "design",
      kicker: "High fidelity",
      title: "Fewer clicks, and you can see what's urgent",
      blocks: [
        {
          type: "list",
          items: [
            "Matched colour and type to their brand guide, then added priority tags and driver ETA cards for the roles that needed them.",
            "A fixed action bar brought the multi-window tasks we tested from 6 clicks down to 1.",
            "Kept inline editing, because that was the one old thing users asked us not to touch.",
            "Added messages on each consignment, so the conversation stays with the shipment.",
          ],
        },
        {
          type: "figure",
          figure: {
            src: `${P}/hifi-dashboard.webp`,
            alt: "High-fidelity dashboard with depot KPIs, a notifications column with accept and reject actions, and to-do tasks.",
            caption: "The final dashboard. Urgent work comes first.",
            w: 1186,
            h: 623,
            label: "After",
          },
        },
        {
          type: "figures",
          figures: [
            { src: `${P}/side-pane.webp`, alt: "Consignment details opened in a side pane over the dashboard.", caption: "The consignment side pane.", w: 1186, h: 623 },
            { src: `${P}/messaging.webp`, alt: "Messaging thread attached to a consignment, between different user types.", caption: "Messages on a consignment.", w: 1186, h: 623 },
          ],
        },
      ],
    },
    {
      id: "deliver",
      kicker: "Deliver",
      title: "Testing with operators, then handing off",
      blocks: [
        { type: "p", text: "I ran usability sessions with Depot Operators and Hub Managers using their real consignment and depot and hub setup work." },
        { type: "quote", text: "I can finally see which shipments need attention first!", by: "Hub Manager, usability session" },
        { type: "quote", text: "The new search is a game changer — I can add multiple tags and get the exact results without reloading different filters.", by: "Depot Operator, usability session" },
        {
          type: "p",
          text: "For handoff I made a Figma page only for developers, split by sprint. Every annotation pointed back to a requirement and its acceptance criteria, and every component had notes on its states. I got QA in early so we agreed on how to test data saving, offline mode and the new multi-tag search.",
        },
      ],
    },
    {
      id: "reflection",
      kicker: "Reflection",
      title: "Looking back",
      blocks: [
        {
          type: "list",
          items: [
            "Checking in often kept everyone on the same page.",
            "We didn't have time for a full design system, but the component guidelines we wrote can grow into one.",
            "Getting a second designer meant we could split the work and still test properly. Onboarding them showed me how much good documentation matters.",
            "Next would be testing the trickier cases, and more analytics and automation for Hub Managers.",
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
  headline: "Making a game engine feel like a serious construction tool.",
  summary:
    "I led the design of a construction digital-twin MVP that runs in the browser and in Unreal Engine 5. I was there from the first workshops to the shared design system.",
  intro:
    "A digital twin is a live 3D copy of a real site. With ProTwin, a construction team could see the site as it is today, play the build forward in time, and try out a plan in a sandbox before anyone moves a crane. It started as a raw MVP idea for a first-round investor pitch, and I led the design from there.",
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
    "One product, three modes: Digital Twin (the site today), 4D Sequence (the build over time) and Sandbox (try out a plan).",
    "Game-style UI didn't feel like project controls to construction people. So I picked a plain, tool-like direction over a flashy one, and built one dark-mode design system for both Unreal and the browser.",
    "The MVP design was ready in time for the investor pitch.",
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
      title: "The problem",
      lede: "Construction teams need controls they can trust, and we were building inside an engine made for games.",
      blocks: [
        {
          type: "steps",
          items: [
            { title: "Digital Twin", text: "See the site as it is today, in 3D, with the data behind every part." },
            { title: "4D Sequence", text: "Play the schedule forward and watch the site change." },
            { title: "Sandbox", text: "Place things and test a plan before doing it for real." },
          ],
        },
        {
          type: "list",
          items: [
            "Unreal is a game engine. Its usual UI patterns don't look like serious project controls.",
            "The same buttons, cards and type had to work in the browser and inside Unreal Engine 5.",
            "The investor pitch was only weeks away, so there was no time to waste.",
          ],
        },
      ],
    },
    {
      id: "demo",
      kicker: "Working demo",
      title: "See it working",
      blocks: [
        { type: "p", text: "An 11-minute recording of the working product. It loads only when you press play." },
        { type: "drive", fileId: "1BNoz4-ByB3ufropLfsyBXYtAH7_AqLs8", title: "ProTwin product walkthrough", duration: "10:55", poster: `${T}/design-2.webp` },
      ],
    },
    {
      id: "role",
      kicker: "My role",
      title: "What I did",
      blocks: [
        {
          type: "list",
          items: [
            "Ran remote workshops with directors, PMs, engineers and Unreal developers. I sketched and prototyped live, so we found out right there what was possible.",
            "Designed the wireframes and high-fidelity prototypes, and tried two directions for the landing screen.",
            "Built one design system that works in Unreal and in the browser.",
            "Brought in and mentored a junior designer. They finished the production screens while I handled the flows, the system and the reviews with stakeholders.",
          ],
        },
      ],
    },
    {
      id: "direction",
      kicker: "Key decision",
      title: "Flashy, or plain and useful?",
      blocks: [
        {
          type: "decision",
          situation: "Once everyone agreed on the mid-fidelity wireframes, I designed the landing screen two ways in high fidelity.",
          options: ["Sleek and spatial: floating toolbars and see-through cards over the site.", "Plain and tool-like: a fixed top bar and docked navigation around the modes."],
          decision: "We went with the plain, tool-like one.",
          why: "The people using it wanted something that felt like a work tool. The game-style version looked nice, but it felt like a game. Docked controls also behave the same in Unreal and in the browser.",
        },
        {
          type: "figures",
          figures: [
            { src: "/images/work/protwin/spatial-sleek.webp", alt: "Direction A: a floating rounded toolbar and translucent mode cards over the site map.", caption: "Option A: sleek and spatial. We didn't pick this.", w: 1186, h: 695, label: "Direction A" },
            { src: "/images/work/protwin/structured-ui.webp", alt: "Direction B: a fixed top bar and docked left navigation around the mode cards.", caption: "Option B: plain and tool-like. We picked this.", w: 1186, h: 695, label: "Direction B · chosen" },
          ],
        },
      ],
    },
    {
      id: "system",
      kicker: "Design system",
      title: "One dark-mode system for Unreal and the browser",
      blocks: [
        {
          type: "p",
          text: "I built the design system from scratch, dark mode first: type, colour tokens and reusable components that work in Unreal and in the browser. I set the look once, then sat with the engineers and Unreal developers to get it into their screens.",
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
      title: "How it ended",
      blocks: [
        {
          type: "p",
          text: "The MVP design was ready in time for the investor pitch. Because of the shared design system, Unreal and the browser looked like one product, and the team kept building on it after.",
        },
        { type: "quote", text: "Clarity and visual strength of the design language.", by: "What investor feedback highlighted, as relayed to the team" },
        {
          type: "list",
          items: [
            "Prototyping live in workshops saves time, and people trust what they've seen working.",
            "For an MVP, a small shared system is worth it. It saved us a lot of redoing work between Unreal and the browser.",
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
  headline: "Making an AI staffing forecast simple enough for a hospital admin.",
  summary:
    "I designed the scheduling part of an AI staffing platform. It predicts how many patients are coming and builds staff schedules for that. My job was to turn the machine learning behind it into steps a normal person can follow.",
  intro:
    "The platform predicted patient demand up to eight weeks ahead, then made the best staff schedule for it. The people using it were hospital administrators, not data scientists, so it had to make sense to them.",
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
    "Machine learning predicted patient demand up to eight weeks ahead. Then optimisation turned that into a schedule.",
    "I turned all that into three simple steps: pick the dates and the group, spread the shifts, create the schedule.",
    "The flow shows the eight-week limit, shows when it's working, and suggests a fix when the staffing rules clash.",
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
      title: "You have to staff for patients who haven't come yet",
      blocks: [
        {
          type: "p",
          text: "A hospital has to plan staff for patients who haven't arrived yet. The platform used machine learning to predict patient demand up to eight weeks ahead, and then optimisation to turn that into a schedule.",
        },
        {
          type: "steps",
          items: [
            { title: "Predict demand", text: "Guess how many patients each department will get, up to eight weeks ahead." },
            { title: "Distribute resources", text: "Spread staff across shifts to cover that." },
            { title: "Optimise schedules", text: "Make a schedule that follows the shift rules and staffing ratios." },
          ],
        },
      ],
    },
    {
      id: "create",
      kicker: "Core flow",
      title: "Three steps and you have a schedule",
      blocks: [
        {
          type: "p",
          text: "The forecast guesses the demand. Optimisation tries to follow the staffing rules. The admin picks the settings and checks the result. I put this into a three-step flow down the left side of the screen.",
        },
        {
          type: "list",
          items: [
            "You can't pick more than 8 weeks, because that's as far as the model can predict.",
            "Pick a start date and the end date fills in by itself.",
            "Shift rules like minimum and maximum shift length, latest start time and the ratio scale are sliders, and you can see the value.",
            "Departments and resource groups come in from where they're already managed.",
          ],
        },
        { type: "figure", figure: { src: `${AS}/create-variables.webp`, alt: "Add Variables step: scheduling group checklist and scheduling variables with sliders for weeks, transition scale, shift duration and ratio scale.", caption: "Step 1: scheduling group and variables.", w: 1440, h: 1024 } },
        { type: "figure", figure: { src: `${AS}/suggestion.webp`, alt: "Popup with an illustration: 'We will help you schedule better!', a suggestion dropdown, and Cancel and Continue buttons.", caption: "If the rules can't all be met, it suggests a fix instead of just failing.", w: 702, h: 299 } },
      ],
    },
    {
      id: "schedules",
      kicker: "Results",
      title: "A schedule you can read quickly",
      blocks: [
        {
          type: "p",
          text: "A saved schedule opens with its main numbers on top, then a day-by-day grid of demand and shifts. Staff lists come in from a template, so admins don't type them again.",
        },
        { type: "figure", figure: { src: `${AS}/saved-schedule.webp`, alt: "Saved Schedule: transition scale, shift duration and ratio summary above a grid of days, daily demand and shift slots.", caption: "A saved schedule. Names in the grid are sample data.", w: 1440, h: 1024 } },
        { type: "figure", figure: { src: `${AS}/resources.webp`, alt: "Resources screen with uploaded scheduling files and a download-template action.", caption: "Resources, uploaded from a template.", w: 1440, h: 1300 } },
      ],
    },
    {
      id: "sketches",
      kicker: "Sketches",
      title: "It started on paper",
      blocks: [
        { type: "p", text: "I sketched the navigation and the create-schedule screens on paper first: what goes in settings, and how many steps making a schedule should take." },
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
      title: "Next version: what-if plans",
      blocks: [
        {
          type: "p",
          text: "For the next version I mapped out scenario planning in FigJam. A Baseline is the schedule everyone agreed on. A What-if lets an admin try a change against it, using Traditional, Hybrid or Optimal shift distribution.",
        },
        {
          type: "list",
          items: [
            "A Baseline can be private to its author or public to the whole organisation.",
            "A What-if that isn't linked to a Baseline doesn't show on the dashboard.",
            "Rules follow the department: the transition scale shows for the operating room but not for the emergency room.",
            "Hybrid schedules can add non-regular staff and pick people by name.",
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
      "A hobby project. If AirBnB offered investments to its hosts, how would a host find them, start one and keep track of it, all inside the hosting app they already use?",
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
        text: "The brief was open: design two or three screens that show hosts a new investment feature. How simple the investments are and how the flows work was up to me. I took it further and did a full proposal, with my choices and why I made them.",
      },
      {
        type: "p",
        text: "The research was clear. Hosts wanted more ways to earn and feel secure in the long run, but investing felt complicated to them and they wanted simple tools and some guidance. I made two empathy maps for two kinds of host.",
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
          { title: "Investment types", text: "Simple categories like stocks, real estate or mutual funds." },
          { title: "Risk levels", text: "Low, moderate or high, said plainly on every option." },
          { title: "Earnings tracking", text: "Live returns, so you always know how it's doing." },
          { title: "Withdrawals", text: "Fees, waiting time and minimums shown up front." },
        ],
      },
      {
        type: "figure",
        figure: img("airbnb-4", "User flow from entry through deciding to invest, choosing an option and confirming.", "The user flow.", 1600, 608),
      },
      {
        type: "list",
        items: [
          "The same side menu on desktop and mobile, with Invest right at the top level.",
          "The host page reuses AirBnB's own components, plus a small header with wallet balance and earnings that takes you to investments.",
          "The first time, a popup with a short video and an Invest Now button explains the feature.",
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
          "Things I couldn't answer in 3 days: financial rules and approvals, connecting to a broker, and how much risk hosts are really okay with.",
          "With more time I'd do more research and usability testing, more rounds of design, some learning material, and more kinds of investments.",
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
      "A medical records portal for nurses, built around an assistant bot you can customise. The bot helps fill in clinical charts so the nurse doesn't have to type everything.",
    meta: [
      { label: "Studio", value: "GDS (now iGDS)" },
      { label: "Scope", value: "Web portal · Patient app · Pre-screening" },
      { label: "Tools", value: "Figma · Illustrator · After Effects" },
    ],
    cover: img("emr-1", "EMR Management cover: a laptop showing the login screen, 'Choose your AI assistant to automate clinical charting'.", "Choose your assistant.", 1600, 1390),
    blocks: [
      {
        type: "p",
        text: "Once the wireframes and prototype were done in Figma, I drew the illustrations in Illustrator and animated them in After Effects.",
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
    summary: "An app for employees to book a cab in advance, and an admin panel to manage all the bookings.",
    meta: [
      { label: "Studio", value: "GDS (now iGDS)" },
      { label: "Scope", value: "Mobile app · Admin panel" },
      { label: "Tools", value: "Figma · Illustrator" },
    ],
    cover: img("cab-1", "Cab Management cover: a phone showing the welcome screen over a yellow city skyline.", "Welcome.", 1600, 1240),
    blocks: [
      {
        type: "p",
        text: "Once the wireframes and prototype were done in Figma, I drew the illustrations in Illustrator.",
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
    summary: "A coin animation made as a Lottie, so it stays sharp at any size on the web.",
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
    summary: "Lottie animations I made for an e-learning app.",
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
    summary: "Loader animations for a customs platform, made as Lotties.",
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
    summary: "The Lottie animations I made for the SpeedRadio app: the logo spinner, likes and follows, music and voice states, swipe hints and loaders.",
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
      "Three short motion pieces from my YouTube channel: a product promo, a splash animation and a UI interaction. They load only when you press play.",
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
      "Elixr Labs was a brand new software company. No history, no name on a building, just one line about who they wanted to be. I designed their corporate identity and animated the logo.",
    meta: [
      { label: "Client", value: "Elixr Labs · corporate software, newly founded" },
      { label: "Type", value: "Corporate identity · Logo animation" },
      { label: "Scope", value: "Logo · Motion · Stationery · Presentation · Web · Merchandise · Signage" },
    ],
    cover: img("elixr-1", "Elixr Labs brand identity cover with the logo on navy and orange.", "The identity.", 1600, 1390),
    blocks: [
      {
        type: "p",
        text: "A new company has no reputation yet, so the logo and colours have to make people trust it. Elixr Labs gave me one sentence to start from: “Ingenuity and Perseverance is the DNA of the company with which it overcomes hurdles and delivers tailored solutions on time.” I took the word DNA literally.",
      },
      {
        type: "steps",
        items: [
          {
            title: "The mark: a double helix that becomes an X",
            text: "Two strands twist around each other like DNA, and where they cross they make the X of Elixr. One strand is ingenuity, the other is perseverance. Take one away and the mark falls apart. The X is also a crossing point, like the moment you get past a hurdle.",
          },
          {
            title: "Navy: the ground to stand on",
            text: "A software company has to be trusted before anyone buys from it. Deep navy feels calm and serious, the kind of colour you'd sign a contract on. I used it for the wordmark, the stationery and the big surfaces, so the brand always feels steady.",
          },
          {
            title: "Orange: the forward push",
            text: "Orange is the energy. I only ever used it pointing forward. Cut against the navy, it makes every layout feel like it's moving, like the company is already on to the next thing. For me that's the perseverance part of their line, and the 'on time' promise, as a colour.",
          },
          {
            title: "Built on a grid, made to move",
            text: "The strands sit on a construction grid, so the mark stays sharp from a tiny favicon to the side of a building. And since it's made of two strands, it was easy to animate: they draw in from both sides, twist, and lock into the X.",
          },
        ],
      },
      {
        type: "p",
        text: "Then I rolled it out everywhere: stationery, a presentation template, the website, merchandise and a lit-up sign, all in the same navy and orange, all with the X.",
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
      "A campaign for LG in the Middle East. The idea was to help people spot the EQM mark, so they stay away from fake or second-quality products and buy the real thing.",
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
      "Branding for Oldskool Café & Diner, a retro café. I did the logos, the shakes branding, stickers and festive posters, all fun and a bit old-school.",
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
    summary: "Branding and a company website for Primavera.",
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
  { title: "Find the real problem first", text: "At Palletline my first dashboard was just a table. After the research and one good question from the client, it became a place where each person sees and fixes what's urgent." },
  { title: "If a screenshot can't show it, build it", text: "At SpeedRadio the founder said yes to full-screen Stories only after hearing the audio work in a browser prototype. A Figma screen can't play sound." },
  { title: "Set up the system, then the screens", text: "At SpeedRadio I turned the screens I got into one set of tokens for Swift, Kotlin and CSS. At ProTwin, one design system worked for both Unreal and the browser." },
  { title: "Lead, but keep designing", text: "I hire, brief and mentor designers, and I still design myself. I use AI to explore and prototype faster, but people decide what ships." },
];