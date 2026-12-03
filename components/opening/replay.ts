/** Shared keys/events for the computer-portal intro. */
export const PORTAL_SEEN = "vrp-portal-seen";
export const PORTAL_REPLAY = "vrp-portal-replay";
export const REPLAY_EVENT = "vrp:replay-intro";
export const HERO_IN_EVENT = "vrp:hero-in";

/**
 * Module state survives client-side navigation and resets on a full load,
 * which is exactly the line between "landed on the site" and "navigated
 * back home". (This module is evaluated with the nav, on first load.)
 */
export const navState = {
  firstPath: typeof window === "undefined" ? "" : window.location.pathname,
  portalMounts: 0,
};

/** Ask the homepage to play the intro again (navigating there if needed). */
export function requestReplay(pathname: string, push: (href: string) => void) {
  try {
    sessionStorage.setItem(PORTAL_REPLAY, "1");
  } catch {
    /* ignore */
  }
  if (pathname === "/") window.dispatchEvent(new Event(REPLAY_EVENT));
  else push("/");
}
