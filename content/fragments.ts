import type { SymbolId } from "@/components/fragments/symbols";

/**
 * FRAGMENTS OF ME — what each doodle means.
 *
 * Only `memory` fragments are interactive. Every memory below restates a fact
 * from the build brief or the live site; nothing is embellished. Add new
 * memories only with Vishnu's own words. `image` must be a real photo of his.
 */
export type Fragment = {
  id: string;
  symbol: SymbolId;
  label: string;
  /** Short line on hover/focus. */
  hint?: string;
  /** Opens the memory card when set. */
  memory?: string;
  image?: { src: string; alt: string };
  link?: { href: string; label: string };
  /** Desktop placement: centre x/y (% of hero), size (vw), rotation, depth (0–1). */
  d: { x: number; y: number; s: number; r: number; z: number; back?: boolean };
  /** Phone placement; omit to hide on phones. */
  m?: { x: number; y: number; s: number };
};

export const heroFragments: Fragment[] = [
  {
    id: "crt",
    symbol: "crt",
    label: "CRT computer",
    hint: "Where curiosity began.",
    memory:
      "It started with an old desktop PC running Windows ME. That's where I taught myself Paint, Photoshop and video editing.",
    image: { src: "/images/brand/old-pc-cutout.png", alt: "Halftone illustration of an old beige desktop computer." },
    link: { href: "/story", label: "Read the story" },
    d: { x: 60, y: 46, s: 6.2, r: -8, z: 0.9 },
    m: { x: 84, y: 14, s: 15 },
  },
  {
    id: "palm",
    symbol: "palm",
    label: "Coconut palm",
    hint: "Rooted in Kerala.",
    memory: "I grew up in a small town in Kerala in the 1990s.",
    image: {
      src: "/images/photos/kerala-backwaters-wide.jpg",
      alt: "Black and white photograph of Vishnu among coconut palms beside the Kerala backwaters.",
    },
    link: { href: "/story", label: "Where I'm from" },
    d: { x: 93, y: 21, s: 8.2, r: 6, z: 0.5 },
    m: { x: 97, y: 30, s: 17 },
  },
  {
    id: "bat",
    symbol: "bat",
    label: "Handmade cricket bat",
    hint: "We made our own bats.",
    memory: "Street cricket with the neighbourhood kids, using bats we made from coconut palm leaf stems.",
    link: { href: "/story", label: "Childhood" },
    d: { x: 52, y: 67, s: 6.4, r: -26, z: 0.7 },
    m: { x: 90, y: 66, s: 15 },
  },
  {
    id: "camera",
    symbol: "camera",
    label: "Film camera",
    hint: "Learning to tell stories.",
    memory:
      "In mechanical engineering college I started PRO18 MEDIA, a short-film production initiative. Filmmaking still shapes how I design.",
    link: { href: "/story", label: "The filmmaking years" },
    d: { x: 96, y: 62, s: 6.6, r: 10, z: 0.8 },
  },
  {
    id: "chaya",
    symbol: "chaya",
    label: "A glass of chaya",
    hint: "Good conversations start here.",
    memory: "Good conversations usually start here. Coffee or chaya — I am from Kerala, after all.",
    link: { href: "/contact", label: "Let's have a coffee" },
    d: { x: 47, y: 88, s: 5.2, r: 4, z: 0.6 },
    m: { x: 88, y: 84, s: 14 },
  },
  {
    id: "helmet",
    symbol: "helmet",
    label: "Motorcycle helmet",
    hint: "Always looking for the next road.",
    memory: "Motorcycling is one of the things I love doing away from the desk.",
    image: {
      src: "/images/photos/lens-motorcycle-hills.jpg",
      alt: "A motorcycle on a road in the hills.",
    },
    link: { href: "/playground", label: "Life through my lens" },
    d: { x: 66, y: 91, s: 5.6, r: -10, z: 0.75 },
  },
  {
    id: "waveform",
    symbol: "waveform",
    label: "Audio waveform",
    hint: "What I'm designing now.",
    memory: "Today I'm a product designer at Speed Radio, working on consumer audio experiences.",
    link: { href: "/work/speed-radio", label: "Speed Radio" },
    d: { x: 89, y: 92, s: 6, r: -4, z: 0.55 },
  },
  {
    id: "gear",
    symbol: "gear",
    label: "Gear",
    hint: "Engineer by training.",
    memory: "I studied mechanical engineering before moving into design.",
    link: { href: "/story", label: "How I got here" },
    d: { x: 1.5, y: 54, s: 5, r: 12, z: 0.4 },
  },
  {
    id: "bezier",
    symbol: "bezier",
    label: "Bézier curve",
    hint: "Designing products since 2014.",
    memory: "My first product design role was in 2014. Since then: consumer, enterprise and spatial products, and design teams.",
    link: { href: "/work", label: "Selected work" },
    d: { x: 41, y: 14, s: 4.8, r: -6, z: 0.65 },
  },
  // decorative — no memory, not focusable
  { id: "star", symbol: "star", label: "Pixel star", d: { x: 51, y: 9, s: 2.4, r: 0, z: 1 }, m: { x: 66, y: 10, s: 7 } },
  { id: "cloud", symbol: "cloud", label: "Monsoon cloud", d: { x: 22, y: 47, s: 4.8, r: 0, z: 0.3, back: true } },
  { id: "ball", symbol: "ball", label: "Cricket ball", d: { x: 59, y: 76, s: 2.4, r: 0, z: 1 } },
  { id: "floppy", symbol: "floppy", label: "Floppy disk", d: { x: 82, y: 44, s: 3.4, r: 12, z: 0.85 } },
  { id: "pookalam", symbol: "pookalam", label: "Pookalam", d: { x: 99.5, y: 40, s: 5.6, r: 0, z: 0.3, back: true } },
  { id: "house", symbol: "house", label: "Kerala house", d: { x: 40, y: 50, s: 4.6, r: 0, z: 0.35 } },
];

/** The rest of the set, used around the story, playground and coffee ending. */
export const extraSymbols: SymbolId[] = ["clapper", "cassette", "play", "boat", "leaf", "controller"];
