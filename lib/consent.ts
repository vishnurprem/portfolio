/**
 * Cookie consent for the UK, EU/EEA and Switzerland (guessed from the browser's time zone, so pages stay static).
 * The choice is kept in localStorage; GoogleTag's inline script re-applies it on every page load.
 */

export const CONSENT_KEY = "vrp-consent-v1";
export type Choice = "granted" | "denied";

export const LIVE_HOSTS = ["vishnurprem.com", "www.vishnurprem.com"];

/** same rule as GoogleTag's inline script */
export function inConsentZone() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    return /^Europe\//.test(tz) || /^(Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe)|Arctic\/Longyearbyen)$/.test(tz);
  } catch {
    return false;
  }
}

export function storedChoice(): Choice | null {
  try {
    const c = localStorage.getItem(CONSENT_KEY);
    return c === "granted" || c === "denied" ? c : null;
  } catch {
    return null;
  }
}

export function applyChoice(choice: Choice) {
  try { localStorage.setItem(CONSENT_KEY, choice); } catch {}
  try {
    const v = choice === "granted" ? "granted" : "denied";
    window.gtag?.("consent", "update", { ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v });
    if (choice === "granted") (window as unknown as { vrpLoadLinkedIn?: () => void }).vrpLoadLinkedIn?.();
  } catch {}
}
