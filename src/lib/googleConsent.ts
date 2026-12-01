/**
 * Basic Google Consent Mode for Kraftigo.
 *
 * GTM / GA4 scripts load only after analytics consent (not Advanced Mode
 * cookieless pings). Advertising consent stays denied until a dedicated
 * marketing consent UI exists.
 *
 * Storage key stays `mixpanel-consent` for compatibility with existing choices.
 */

export const CONSENT_STORAGE_KEY = "mixpanel-consent";
export const CONSENT_CHANGED_EVENT = "kraftigo-consent-changed";
/** Dispatched by footer “Cookie Settings” to reopen the existing banner. */
export const OPEN_COOKIE_SETTINGS_EVENT = "kraftigo-open-cookie-settings";

/** Reopen the existing CookieBanner (does not change stored consent by itself). */
export function openCookieSettings(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT));
}

/** Production GTM container (override with NEXT_PUBLIC_GTM_ID). */
export const DEFAULT_GTM_ID = "GTM-NB9NCRDB";

/**
 * GA4 Measurement ID configured inside GTM as tag
 * "Kraftigo - Google Analytics 4" — not loaded directly in the app.
 */
export const GA4_MEASUREMENT_ID = "G-ERJQFV5BHD";

export type ConsentDecision = {
  /** Maps to analytics_storage only */
  analytics: boolean;
};

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    /** True after GTM container script has been injected this page lifetime. */
    kraftigoGtmLoaded?: boolean;
  }
}

function ensureGtag(): void {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== "function") {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer!.push(args);
    };
  }
}

/** Read saved analytics consent. null = no decision yet. */
export function readStoredConsent(): ConsentDecision | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (raw === null) return null;
    if (raw === "true") return { analytics: true };
    if (raw === "false") return { analytics: false };
    return null;
  } catch {
    return null;
  }
}

export function hasAnalyticsConsent(): boolean {
  return readStoredConsent()?.analytics === true;
}

/** Persist analytics consent (same key Mixpanel already uses). */
export function writeStoredConsent(accepted: boolean): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, accepted ? "true" : "false");
  } catch {
    // ignore quota / private mode
  }
}

export function notifyConsentChanged(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(CONSENT_CHANGED_EVENT));
}

/**
 * Consent Mode update for analytics only.
 * Advertising signals are always denied with the current Accept/Decline banner.
 */
export function updateGoogleConsent(decision: ConsentDecision): void {
  if (typeof window === "undefined") return;
  ensureGtag();
  window.gtag?.("consent", "update", {
    analytics_storage: decision.analytics ? "granted" : "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    personalization_storage: "denied",
  });
}

/** Remove common GA / GTM cookies so none linger after withdraw / decline. */
export function clearGoogleAnalyticsCookies(): void {
  if (typeof document === "undefined") return;
  const hostname = window.location.hostname;
  const domains = [
    "",
    hostname,
    hostname.startsWith("www.") ? hostname.slice(4) : `www.${hostname}`,
    `.${hostname.replace(/^www\./, "")}`,
  ];
  const names = document.cookie
    .split(";")
    .map((part) => part.split("=")[0]?.trim())
    .filter(Boolean);

  for (const name of names) {
    if (
      !name.startsWith("_ga") &&
      name !== "_gid" &&
      !name.startsWith("_gat") &&
      name !== "_gcl_au"
    ) {
      continue;
    }
    for (const domain of domains) {
      const domainPart = domain ? `; domain=${domain}` : "";
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domainPart}`;
    }
  }
}

/**
 * Head snippet: Consent Mode defaults only.
 * Does not load GTM. Advertising always denied. Restores analytics_storage
 * when a prior Accept is stored so GTM (loaded later by the client) starts granted.
 */
export function buildConsentDefaultInlineScript(): string {
  const key = CONSENT_STORAGE_KEY;
  return `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent', 'default', {
  analytics_storage: 'denied',
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  functionality_storage: 'granted',
  personalization_storage: 'denied',
  security_storage: 'granted'
});
gtag('set', 'ads_data_redaction', true);
try {
  var c = localStorage.getItem('${key}');
  if (c === 'true') {
    gtag('consent', 'update', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      personalization_storage: 'denied'
    });
  }
} catch (e) {}
`.trim();
}
