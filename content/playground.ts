/**
 * Beyond the Frames — creative work outside product design.
 * Titles and links come from the live site. Items without media use a
 * typographic slate (clearly a slate, not a fake screenshot).
 */

export type PlayCategory = "motion" | "brand" | "lens" | "lab";

export type PlayItem = {
  id: string;
  category: PlayCategory;
  title: string;
  note: string;
  href: string | null;
  image: string | null;
  imageAlt?: string;
};

export const playCategories: { id: PlayCategory; label: string; blurb: string }[] = [
  { id: "motion", label: "Motion & Interaction", blurb: "After Effects, Lottie, Rive and UI motion." },
  { id: "brand", label: "Visual & Brand", blurb: "Identities, campaigns and visual systems." },
  { id: "lens", label: "Life Through My Lens", blurb: "Roads, rides, Kerala, and people." },
  { id: "lab", label: "The Lab", blurb: "Creative coding, AI-assisted builds, prototypes." },
];

export const playItems: PlayItem[] = [
  {
    id: "lens-hills",
    category: "lens",
    title: "Above the clouds",
    note: "On the road",
    href: null,
    image: "/images/photos/lens-motorcycle-hills.jpg",
    imageAlt: "Vishnu sitting on a yellow and black adventure motorcycle on a misty hilltop road.",
  },
  {
    id: "elixr",
    category: "brand",
    title: "Elixr Labs",
    note: "Corporate brand identity",
    href: "https://www.behance.net/gallery/120949951/Elixr-Labs-Brand-Identity",
    image: null,
  },
  {
    id: "lottie-elearning",
    category: "motion",
    title: "E-Learning",
    note: "Lottie animation for UI",
    href: "https://app.lottiefiles.com/animation/885b89d9-d993-463d-bbe6-79dfdbe6b108",
    image: null,
  },
  {
    id: "lens-backwaters",
    category: "lens",
    title: "Backwaters, January",
    note: "Kerala, 2024",
    href: null,
    image: "/images/photos/kerala-backwaters-laugh.jpg",
    imageAlt: "Black and white photo of Vishnu laughing beside Kerala backwaters lined with coconut palms.",
  },
  {
    id: "lg-me",
    category: "brand",
    title: "LG — Middle East",
    note: "Marketing campaign",
    href: "https://www.behance.net/gallery/234703487/LG-Middle-East-Marketing-Campaign",
    image: null,
  },
  {
    id: "lottie-game",
    category: "motion",
    title: "Game UI",
    note: "Lottie background animation",
    href: "https://app.lottiefiles.com/animation/ec86bf52-dba4-4c73-b397-7ec99bc082d9",
    image: null,
  },
  {
    id: "lab-site",
    category: "lab",
    title: "This website",
    note: "Next.js, GSAP, built with AI pair-programming",
    href: null,
    image: null,
  },
  {
    id: "oldskool",
    category: "brand",
    title: "Oldskool Café & Diner",
    note: "FMCG branding",
    href: "https://www.behance.net/gallery/234703551/OldSkool-Cafe-Diner-FMCG-Branding",
    image: null,
  },
  {
    id: "lens-coast",
    category: "lens",
    title: "Coastline",
    note: "Portrait",
    href: null,
    image: "/images/photos/portrait-coast.jpg",
    imageAlt: "Vishnu in aviator sunglasses and a blue shirt leaning on a railing by the coast.",
  },
  {
    id: "lottie-nextgen",
    category: "motion",
    title: "NextGen Customs",
    note: "Lottie UI loader",
    href: "https://app.lottiefiles.com/animation/66723858-1860-4bdb-95a4-385409aea1c1",
    image: null,
  },
  {
    id: "primavera",
    category: "brand",
    title: "Primavera",
    note: "Branding & website UI",
    href: "https://www.behance.net/gallery/120952819/Primavera-Website-UI",
    image: null,
  },
  {
    id: "lab-unreal",
    category: "lab",
    title: "Unreal Engine studies",
    note: "Real-time environments",
    href: null,
    image: null,
  },
];

/** Earlier UX concepts and case studies listed on the live site. */
export const archiveWork = [
  {
    title: "AirBnb Stocks",
    note: "Concept — what if AirBnb had stocks?",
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
];
