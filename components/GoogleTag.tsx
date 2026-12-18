import Script from "next/script";
import { CONSENT_KEY, LIVE_HOSTS } from "@/lib/consent";

/**
 * Google Tag Manager (GA4 is configured inside the GTM container) and the LinkedIn Insight Tag.
 * LinkedIn loads straight away outside the UK/EU; inside, only once window.vrpLoadLinkedIn() is called
 * or the visitor accepted before (ConsentNotice). Conversions: window.lintrk('track', { conversion_id: N }).
 *  - Container ID from NEXT_PUBLIC_GTM_ID; the public container ID is the fallback.
 *  - Only on the live site: production builds, and only on vishnurprem.com (not localhost, not Vercel previews).
 *  - Google Consent Mode v2: analytics and ads storage start "denied" for the UK, EEA and Switzerland,
 *    "granted" elsewhere. A consent banner can later call gtag('consent','update',{...}).
 *  - One inline script, so the consent defaults are always set before gtm.js loads.
 *  - Loads after the page is interactive, so it never holds up the first paint.
 */

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || "GTM-MVPHSLMT";
/** LinkedIn Insight Tag partner ID (NEXT_PUBLIC_LINKEDIN_PARTNER_ID overrides) */
const LI_ID = (process.env.NEXT_PUBLIC_LINKEDIN_PARTNER_ID || "11584649").replace(/\D/g, "");
const CONSENT_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL",
  "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH",
];

export function GoogleTag() {
  if (process.env.NODE_ENV !== "production" || !/^GTM-[A-Z0-9]+$/.test(GTM_ID)) return null;
  const denied = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied" };
  const granted = { ad_storage: "granted", ad_user_data: "granted", ad_personalization: "granted", analytics_storage: "granted" };
  const code = `(function(){
if(${JSON.stringify(LIVE_HOSTS)}.indexOf(location.hostname)<0)return;
window.dataLayer=window.dataLayer||[];
function gtag(){dataLayer.push(arguments);}
window.gtag=window.gtag||gtag;
/* UK/EU/EEA/Swiss visitors: by IP (Google's region default) and by time zone (same rule as the cookie note) */
var tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){}
var consentZone=/^Europe\\//.test(tz)||/^(Atlantic\\/(Reykjavik|Canary|Madeira|Azores|Faroe)|Arctic\\/Longyearbyen)$/.test(tz);
gtag('consent','default',${JSON.stringify({ ...denied, region: CONSENT_REGIONS, wait_for_update: 500 })});
gtag('consent','default',consentZone?${JSON.stringify({ ...denied, wait_for_update: 500 })}:${JSON.stringify(granted)});
/* a choice made in the cookie notice (lib/consent.ts) */
var choice=null;try{choice=localStorage.getItem('${CONSENT_KEY}');}catch(e){}
if(choice==='granted')gtag('consent','update',${JSON.stringify(granted)});
if(choice==='denied')gtag('consent','update',${JSON.stringify(denied)});
gtag('set','ads_data_redaction',true);
gtag('set','url_passthrough',true);
dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});
var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id=${GTM_ID}';
document.head.appendChild(s);
${LI_ID ? `/* LinkedIn Insight Tag: an ad tracker, so in the UK/EU (guessed from the time zone) it waits for consent */
window._linkedin_partner_id='${LI_ID}';
window._linkedin_data_partner_ids=window._linkedin_data_partner_ids||[];window._linkedin_data_partner_ids.push('${LI_ID}');
if(!window.lintrk){window.lintrk=function(a,b){window.lintrk.q.push([a,b])};window.lintrk.q=[];}
window.vrpLoadLinkedIn=function(){if(window.vrpLiLoaded)return;window.vrpLiLoaded=1;var b=document.createElement('script');b.async=true;b.src='https://snap.licdn.com/li.lms-analytics/insight.min.js';document.head.appendChild(b);};
if(consentZone?choice==='granted':choice!=='denied')window.vrpLoadLinkedIn();` : ""}
/* events fired before this ran (lib/analytics.ts) can go now */
window.dispatchEvent(new Event('vrp-gtag-ready'));
})();`;
  return <Script id="gtm" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: code }} />;
}
