"use client";

import { useState, useEffect } from "react";
import {
  grantAnalyticsConsent,
  denyAnalyticsConsent,
  restoreAnalyticsConsentFromStorage,
  registerAnalyticsConsentDebugHelpers,
} from "@/lib/analyticsConsent";
import {
  OPEN_COOKIE_SETTINGS_EVENT,
  readStoredConsent,
} from "@/lib/googleConsent";

export default function CookieBanner() {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    registerAnalyticsConsentDebugHelpers();
    const stored = readStoredConsent();
    if (!stored) {
      setShowBanner(true);
      return;
    }

    // Restore Mixpanel + Consent Mode signals; GTM loads via GoogleTagManager
    // only when analytics was previously accepted.
    restoreAnalyticsConsentFromStorage();
  }, []);

  useEffect(() => {
    const onOpenSettings = () => setShowBanner(true);
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, onOpenSettings);
    return () =>
      window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, onOpenSettings);
  }, []);

  if (!showBanner) return null;

  const handleAccept = () => {
    grantAnalyticsConsent();
    setShowBanner(false);
  };

  const handleDecline = () => {
    // Withdraw / decline: opt out Mixpanel, clear GA cookies, reload if GTM
    // was already loaded so Basic Consent Mode fully unloads Google tags.
    denyAnalyticsConsent({ reloadIfGtmLoaded: true });
    setShowBanner(false);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-gray-900 text-white shadow-lg border-t border-gray-800">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-sm">
          <p>
            We use cookies and similar technologies for essential site functions
            and, if you accept, for analytics to understand how Kraftigo is used.
            Accepting enables analytics tools such as Google Analytics (via Google
            Tag Manager) and Mixpanel. We do not use advertising cookies unless we
            ask for separate marketing consent later. You can decline analytics
            cookies; essential cookies will still work.
          </p>
        </div>
        <div className="flex shrink-0 gap-3">
          <button
            type="button"
            onClick={handleDecline}
            className="px-4 py-2 text-sm font-medium text-gray-300 hover:text-white hover:bg-gray-800 rounded-md transition-colors"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={handleAccept}
            className="px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
          >
            Accept Cookies
          </button>
        </div>
      </div>
    </div>
  );
}
