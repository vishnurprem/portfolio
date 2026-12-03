"use client";

import { useEffect, useRef } from "react";
import { track } from "@/lib/analytics";

/** Fires `case_study_completed` once the reader reaches the end. */
export function CaseStudyProgress({ slug }: { slug: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        track("case_study_completed", { project: slug });
        io.disconnect();
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, [slug]);
  return <div ref={ref} aria-hidden="true" style={{ height: 1 }} />;
}
