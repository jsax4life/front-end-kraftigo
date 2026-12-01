"use client";

import { useEffect, useState } from "react";
import { registerAnalyticsConsentDebugHelpers } from "@/lib/analyticsConsent";
import {
  CONSENT_CHANGED_EVENT,
  DEFAULT_GTM_ID,
  hasAnalyticsConsent,
} from "@/lib/googleConsent";

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID?.trim() || DEFAULT_GTM_ID;

function markGtmLoaded(): void {
  if (typeof window !== "undefined") {
    window.kraftigoGtmLoaded = true;
  }
}

function gtmScriptPresent(): boolean {
  return Boolean(document.getElementById("google-tag-manager"));
}

/**
 * Basic Consent Mode: inject GTM only after analytics consent, and only once.
 * GA4 page views come from the GTM Google tag (no extra FE page_view pushes),
 * so App Router history changes rely on GA4 enhanced measurement / GTM triggers
 * without duplicate virtual page views from this app.
 */
export default function GoogleTagManager() {
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    registerAnalyticsConsentDebugHelpers();
    const sync = () => setAllowed(hasAnalyticsConsent());
    sync();
    window.addEventListener(CONSENT_CHANGED_EVENT, sync);
    return () => window.removeEventListener(CONSENT_CHANGED_EVENT, sync);
  }, []);

  useEffect(() => {
    if (!allowed || !GTM_ID) return;

    if (window.kraftigoGtmLoaded || gtmScriptPresent()) {
      markGtmLoaded();
      return;
    }

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      "gtm.start": new Date().getTime(),
      event: "gtm.js",
    });

    const script = document.createElement("script");
    script.id = "google-tag-manager";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`;
    document.head.appendChild(script);
    markGtmLoaded();
  }, [allowed]);

  // No noscript iframe: without JS users cannot accept the banner, and Basic
  // Mode must not load GTM before analytics consent.
  return null;
}
