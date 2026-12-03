"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { track, type AnalyticsEvent } from "@/lib/analytics";

/** next/link that fires a privacy-safe analytics event on click. */
export function TrackedLink({
  event,
  props,
  onClick,
  ...rest
}: ComponentProps<typeof Link> & { event: AnalyticsEvent; props?: Record<string, string | number | boolean> }) {
  return (
    <Link
      {...rest}
      onClick={(e) => {
        track(event, props);
        onClick?.(e);
      }}
    />
  );
}
