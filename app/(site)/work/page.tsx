import { caseStudies, projects, type Project } from "@/content/sketch";
import { Scribble } from "@/components/sketch/Doodles";
import { WorkBrowser, type WorkCat, type WorkItem } from "@/components/sketch/WorkBrowser";
import s from "@/components/sketch/pages.module.css";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Work",
  path: "/work",
  description: "Work by Vishnu R Prem: case studies for Palletline, SpeedRadio, ProTwin and a B2B AI staffing platform, plus UX & UI, motion and branding projects.",
});

const CAT: Record<Project["group"], WorkCat> = {
  "UX case studies": "ux",
  "Interaction & motion": "motion",
  "Branding & marketing": "brand",
};

/** Thumbnail for a project: its cover, else a video poster or the first Lottie it plays. */
function thumb(p: Project): Pick<WorkItem, "image" | "lottie"> {
  if (p.cover) return { image: { src: p.cover.src, alt: p.cover.alt, w: p.cover.w, h: p.cover.h } };
  for (const b of p.blocks) {
    if (b.type === "figure") return { image: { src: b.figure.src, alt: b.figure.alt, w: b.figure.w, h: b.figure.h } };
    if (b.type === "video") return { image: { src: b.poster, alt: b.label, w: b.w, h: b.h } };
    if (b.type === "lottie" && b.items[0]) return { lottie: b.items[0].src };
  }
  return {};
}

export default function WorkPage() {
  const items: WorkItem[] = [
    ...caseStudies.map((c) => ({
      href: `/work/${c.slug}`,
      title: c.title,
      note: c.headline,
      cat: "case" as const,
      tags: c.tags,
      image: { src: c.hero.src, alt: c.hero.alt, w: c.hero.w, h: c.hero.h },
      feature: true,
    })),
    ...projects.map((p) => ({
      href: `/work/more/${p.slug}`,
      title: p.title,
      note: p.note,
      cat: CAT[p.group],
      tags: [],
      ...thumb(p),
    })),
  ];

  return (
    <>
      <header className={s.pageHead} data-reveal>
        <p className={s.hand}>work</p>
        <h1 className={s.pageTitle}>
          All the work
          <Scribble />
        </h1>
        <p className={s.pageLead}>
          Full case studies, from the first sketch to developer handoff, plus smaller UX &amp; UI, motion and branding work. Pick a category, or just open whatever looks interesting.
        </p>
      </header>

      <section className={s.container} aria-label="Projects" style={{ marginTop: "clamp(2.5rem, 6vw, 4rem)" }}>
        <WorkBrowser items={items} />
      </section>
    </>
  );
}
