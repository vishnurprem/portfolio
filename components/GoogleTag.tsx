import Script from "next/script";

/**
 * Google Tag Manager (GA4, LinkedIn Insight etc. are configured inside the GTM container).
 *  - Container ID from NEXT_PUBLIC_GTM_ID; the public container ID is the fallback.
 *  - Only on the live site: production builds, and only on vishnurprem.com (not localhost, not Vercel previews).
 *  - Google Consent Mode v2: analytics and ads storage start "denied" for the UK, EEA and Switzerland,
 *    "granted" elsewhere. A consent banner can later call gtag('consent','update',{...}).
 *  - One inline script, so the consent defaults are always set before gtm.js loads.
 *  - Loads after the page is interactive, so it never holds up the first paint.
 */

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || "GTM-MVPHSLMT";
const LIVE_HOSTS = ["vishnurprem.com", "www.vishnurprem.com"];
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
gtag('consent','default',${JSON.stringify({ ...denied, region: CONSENT_REGIONS, wait_for_update: 500 })});
gtag('consent','default',${JSON.stringify(granted)});
gtag('set','ads_data_redaction',true);
gtag('set','url_passthrough',true);
dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});
var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id=${GTM_ID}';
document.head.appendChild(s);
})();`;
  return <Script id="gtm" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: code }} />;
}
