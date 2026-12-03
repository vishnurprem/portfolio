/**
 * Privacy-conscious analytics shim.
 *
 * No cookies, no personal data. If a cookieless provider (Plausible, Vercel
 * Analytics, Umami) is added, wire it in `send` — every call site stays the same.
 */

export type AnalyticsEvent =
  | "selected_work_viewed"
  | "case_study_opened"
  | "case_study_completed"
  | "resume_accessed"
  | "showreel_started"
  | "showreel_completed"
  | "story_opened"
  | "contact_cta_selected"
  | "intro_viewed"
  | "intro_completed"
  | "intro_skipped"
  | "intro_replayed"
  | "sound_enabled"
  | "fragment_explored"
  | "trailer_played";

type Props = Record<string, string | number | boolean>;

declare global {
  interface Window {
    plausible?: (event: string, options?: { props?: Props }) => void;
  }
}

export function track(event: AnalyticsEvent, props?: Props) {
  if (typeof window === "undefined") return;
  try {
    window.plausible?.(event, props ? { props } : undefined);
    if (process.env.NODE_ENV === "development") {
      console.debug("[analytics]", event, props ?? "");
    }
  } catch {
    /* analytics must never break the page */
  }
}
