/**
 * Behind the Frames — six chapters + the open frame.
 * Each chapter is paired with one state of THE LIVING FRAME (see
 * docs/STORYBOARD.md). Copy is drawn from the build brief; edit freely.
 */

export type FrameState = "crt" | "timeline" | "canvas" | "interface" | "phone" | "spatial" | "open";

export type Chapter = {
  id: string;
  number: string;
  name: string;
  frame: FrameState;
  frameLabel: string;
  era: string | null; // null until Vishnu confirms the years
  description: string;
  gained: string;
  today: string;
};

export const chapters: Chapter[] = [
  {
    id: "dreamer",
    number: "01",
    name: "The Dreamer",
    frame: "crt",
    frameLabel: "CRT monitor · 4:3",
    era: "1990s",
    description:
      "An old IBM PC running Windows ME, a lot of evenings, and no one to ask. Everything I learned, I learned by breaking it first.",
    gained: "Self-direction. Learning without a syllabus.",
    today: "I still prototype to understand — not just to present.",
  },
  {
    id: "storyteller",
    number: "02",
    name: "The Storyteller",
    frame: "timeline",
    frameLabel: "Edit timeline · 16:9",
    era: null,
    description:
      "Mechanical engineering by day. Short films by night — under a banner we called PRO18 MEDIA. Cutting footage taught me that rhythm decides how something feels.",
    gained: "Pacing, sequencing, and the discipline of the cut.",
    today: "I design flows the way an editor builds a scene: what does the viewer need, and when?",
  },
  {
    id: "creative",
    number: "03",
    name: "The Creative",
    frame: "canvas",
    frameLabel: "Design canvas · artboards",
    era: null,
    description:
      "Graphic design, branding, social and digital marketing. Work that had to earn attention in a feed, in a second, from people who owed me nothing.",
    gained: "Visual systems, typography, and an instinct for audience.",
    today: "Clarity first. If it doesn't read at a glance, it isn't finished.",
  },
  {
    id: "problem-solver",
    number: "04",
    name: "The Problem Solver",
    frame: "interface",
    frameLabel: "Product interface · QA",
    era: null,
    description:
      "Quality assurance and product management. I learned where software actually breaks — in the edge cases nobody drew in the mockup.",
    gained: "Technical fluency, systems thinking, respect for constraints.",
    today: "I design the empty, error and slow states before the happy path is signed off.",
  },
  {
    id: "product-designer",
    number: "05",
    name: "The Product Designer",
    frame: "phone",
    frameLabel: "Mobile product · 9:19.5",
    era: "2014 →",
    description:
      "Human-centred design across mobile apps and enterprise platforms. Leading teams, mentoring designers, and sitting at the table where trade-offs get made.",
    gained: "Strategy, leadership, and design that holds up in production.",
    today: "Every decision traced back to a person and a business reason.",
  },
  {
    id: "builder",
    number: "06",
    name: "The Builder",
    frame: "spatial",
    frameLabel: "Spatial window · real-time 3D",
    era: "Now",
    description:
      "Unreal Engine, motion, AI-assisted development and working prototypes. Closing the distance between an idea and something you can hold.",
    gained: "Speed of iteration, and the ability to show — not describe.",
    today: "When a spec can't explain an interaction, I build it.",
  },
];

export const openFrame = {
  number: "07",
  name: "The Next Frame",
  frame: "open" as FrameState,
  frameLabel: "Open frame · aspect ratio unknown",
  line: "The best frame hasn't been shot yet.",
};
