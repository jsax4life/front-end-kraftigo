import mixpanel from 'mixpanel-browser';
import { CONSENT_STORAGE_KEY } from '@/lib/googleConsent';

const MIXPANEL_TOKEN = process.env.NEXT_PUBLIC_MIXPANEL_TOKEN;
const mixpanelEnabled = Boolean(MIXPANEL_TOKEN);

if (mixpanelEnabled) {
  mixpanel.init(MIXPANEL_TOKEN!, {
    // 1. THE CONSENT GATE: This makes it illegal for Mixpanel to track anything
    // until mixpanel.opt_in_tracking() is explicitly called later.
    opt_out_tracking_by_default: true,

    // 2. PRIVACY: Prevents Mixpanel from grabbing the user's IP address automatically.
    ip: false,

    debug: process.env.NODE_ENV !== 'production',
  });
}

export function isMixpanelEnabled(): boolean {
  return mixpanelEnabled;
}

/** True only when the user accepted analytics (same key as the cookie banner). */
function hasAnalyticsConsentStored(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(CONSENT_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

/** Safe identify — no-op when Mixpanel is not configured or analytics declined. */
export function identifyMixpanelUser(userId: string): void {
  if (!mixpanelEnabled || !userId.trim() || !hasAnalyticsConsentStored()) return;
  try {
    mixpanel.identify(userId);
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') {
      console.warn('[mixpanel] identify failed:', error);
    }
  }
}

/** Safe track — no-op when Mixpanel is not configured or analytics declined. */
export function trackMixpanelEvent(
  event: string,
  properties?: Record<string, unknown>,
): void {
  if (!mixpanelEnabled || !event.trim() || !hasAnalyticsConsentStored()) return;
  try {
    mixpanel.track(event, properties);
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') {
      console.warn('[mixpanel] track failed:', error);
    }
  }
}

/** Clear Mixpanel identity on logout. */
export function resetMixpanelUser(): void {
  if (!mixpanelEnabled) return;
  try {
    mixpanel.reset();
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') {
      console.warn('[mixpanel] reset failed:', error);
    }
  }
}

export default mixpanel;
