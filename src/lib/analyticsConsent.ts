/**
 * Orchestrates analytics consent for Mixpanel + Basic GTM/GA4 loading.
 */

import mixpanel, { isMixpanelEnabled } from "@/lib/mixpanel";
import {
  clearGoogleAnalyticsCookies,
  hasAnalyticsConsent,
  notifyConsentChanged,
  updateGoogleConsent,
  writeStoredConsent,
} from "@/lib/googleConsent";

declare global {
  interface Window {
    /** QA helper: withdraw analytics consent (reloads if GTM was loaded). */
    kraftigoDenyAnalyticsConsent?: () => void;
  }
}

function syncMixpanel(analyticsGranted: boolean): void {
  if (!isMixpanelEnabled()) return;
  try {
    if (analyticsGranted) {
      mixpanel.opt_in_tracking();
    } else {
      mixpanel.opt_out_tracking();
    }
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("[analyticsConsent] Mixpanel sync failed:", error);
    }
  }
}

/**
 * Grant analytics (GA4 via GTM + Mixpanel). Advertising consent stays denied.
 * GTM is loaded by GoogleTagManager after the consent-changed event.
 */
export function grantAnalyticsConsent(): void {
  writeStoredConsent(true);
  updateGoogleConsent({ analytics: true });
  syncMixpanel(true);
  notifyConsentChanged();
}

function isGoogleTagManagerPresent(): boolean {
  if (typeof window === "undefined") return false;
  return (
    Boolean(window.kraftigoGtmLoaded) ||
    Boolean(document.getElementById("google-tag-manager"))
  );
}

/**
 * Deny / withdraw analytics. Clears GA cookies, opts Mixpanel out, and reloads
 * if GTM was already injected so Basic Mode fully unloads Google tags.
 */
export function denyAnalyticsConsent(options?: { reloadIfGtmLoaded?: boolean }): void {
  const gtmPresent = isGoogleTagManagerPresent();
  const shouldReload = options?.reloadIfGtmLoaded !== false && gtmPresent;

  writeStoredConsent(false);
  updateGoogleConsent({ analytics: false });
  syncMixpanel(false);
  clearGoogleAnalyticsCookies();
  notifyConsentChanged();

  if (shouldReload) {
    window.location.reload();
  }
}

/** Restore Mixpanel + Consent Mode signals from localStorage (does not inject GTM). */
export function restoreAnalyticsConsentFromStorage(): void {
  const granted = hasAnalyticsConsent();
  updateGoogleConsent({ analytics: granted });
  syncMixpanel(granted);
}

/** Expose withdraw helper for QA / future “Manage cookies” UI. */
export function registerAnalyticsConsentDebugHelpers(): void {
  if (typeof window === "undefined") return;
  window.kraftigoDenyAnalyticsConsent = () => {
    denyAnalyticsConsent({ reloadIfGtmLoaded: true });
  };
}

// Register as soon as this module is evaluated in the browser.
if (typeof window !== "undefined") {
  registerAnalyticsConsentDebugHelpers();
}
