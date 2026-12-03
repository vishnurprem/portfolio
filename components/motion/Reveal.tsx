"use client";

import type { ElementType, ReactNode } from "react";
import { useReveal } from "@/lib/motion";

/**
 * Wraps server-rendered content and flips `.is-in` when it enters view.
 * Content is in the HTML from the start — the reveal is purely visual.
 */
export function Reveal({
  as: Tag = "div",
  className,
  children,
  threshold,
  ...rest
}: {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  threshold?: number;
} & Record<string, unknown>) {
  const ref = useReveal<HTMLElement>({ threshold });
  return (
    <Tag ref={ref} className={className} {...rest}>
      {children}
    </Tag>
  );
}

