/**
 * Consent-gated tracking & campaign attribution (GA4, Meta Pixel, PostHog).
 * GA4 uses denied-mode measurement before a choice. Meta and PostHog require opt-in.
 */

import {
  effectiveConsent,
  hasGlobalPrivacyControl,
  CONSENT_STORAGE_KEY,
  readConsent,
  type CookiePreferences,
} from './consentStore';

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[];
  push?: unknown;
  loaded?: boolean;
  version?: string;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
    posthog?: unknown;
  }
}

const META_PIXEL_ID =
  (import.meta.env.PUBLIC_META_PIXEL_ID as string | undefined) || '2060347114601720';
const POSTHOG_KEY =
  (import.meta.env.PUBLIC_POSTHOG_KEY as string | undefined) ||
  'phc_mNUjg58cEcEzMp8d4DCxi7XZU24ZpY9QJwpm2hYJak4N';
const POSTHOG_HOST =
  (import.meta.env.PUBLIC_POSTHOG_HOST as string | undefined) || 'https://us.i.posthog.com';
const GA4_ID =
  (import.meta.env.PUBLIC_GA_MEASUREMENT_ID as string | undefined) || 'G-E5GG9Y4151';

let ga4Loaded = false;
let metaPixelLoaded = false;
let posthogLoading: Promise<void> | null = null;
let posthogOptedIn = false;
let analyticsEnabled = false;
let marketingEnabled = false;

export type ConversionType = 'contact_form' | 'calendar_opened' | 'demo_booked' | 'investor_form';

const META_EVENT: Record<ConversionType, { name: string; custom?: boolean }> = {
  contact_form: { name: 'Lead' },
  investor_form: { name: 'Lead' },
  calendar_opened: { name: 'ScheduleClick', custom: true },
  demo_booked: { name: 'Schedule' },
};

function gtag(...args: unknown[]): void {
  if (typeof window === 'undefined') return;
  if (typeof window.gtag === 'function') {
    window.gtag(...args);
    return;
  }
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(args);
}

function loadGoogleAnalytics(): void {
  if (ga4Loaded || typeof window === 'undefined' || !GA4_ID) return;
  try {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA4_ID)}`;
    document.head.appendChild(script);
    gtag('js', new Date());
    gtag('config', GA4_ID, { send_page_view: true });
    ga4Loaded = true;
  } catch {
    /* noop */
  }
}

function applyGoogleConsent(prefs: CookiePreferences): void {
  const s = (on: boolean) => (on ? 'granted' : 'denied');
  try {
    gtag('consent', 'update', {
      analytics_storage: s(prefs.analytics),
      ad_storage: s(prefs.marketing),
      ad_user_data: s(prefs.marketing),
      ad_personalization: s(prefs.marketing),
      functionality_storage: s(prefs.functional),
      personalization_storage: s(prefs.functional),
    });
  } catch {
    /* noop */
  }
}

function loadMetaPixel(): void {
  if (metaPixelLoaded || typeof window === 'undefined' || !META_PIXEL_ID) return;
  try {
    if (!window.fbq) {
      const fbq: Fbq = function (...args: unknown[]) {
        if (fbq.callMethod) fbq.callMethod(...args);
        else fbq.queue?.push(args);
      } as Fbq;
      fbq.queue = [];
      fbq.loaded = true;
      fbq.version = '2.0';
      fbq.push = fbq;
      window.fbq = fbq;
      window._fbq = window._fbq || fbq;

      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://connect.facebook.net/en_US/fbevents.js';
      document.head.appendChild(script);
    }
    window.fbq?.('consent', 'grant');
    window.fbq?.('init', META_PIXEL_ID);
    window.fbq?.('track', 'PageView');
    metaPixelLoaded = true;
  } catch {
    /* noop */
  }
}

async function ensurePostHog(): Promise<typeof import('posthog-js').default | null> {
  if (typeof window === 'undefined' || !POSTHOG_KEY) return null;
  if (!posthogLoading) {
    posthogLoading = import('posthog-js')
      .then(({ default: posthog }) => {
        if (!analyticsEnabled) {
          posthogLoading = null;
          return;
        }
        posthog.init(POSTHOG_KEY, {
          api_host: POSTHOG_HOST,
          opt_out_capturing_by_default: true,
          persistence: 'localStorage+cookie',
          autocapture: true,
          disable_session_recording: true,
          capture_pageview: false,
          capture_pageleave: true,
          person_profiles: 'identified_only',
        });
        window.posthog = posthog;
      })
      .catch(() => {
        posthogLoading = null;
      });
  }
  await posthogLoading;
  return (window.posthog as typeof import('posthog-js').default | undefined) ?? null;
}

async function optInPostHog(): Promise<void> {
  const posthog = await ensurePostHog();
  if (!posthog || posthogOptedIn || !analyticsEnabled) return;
  try {
    posthog.opt_in_capturing();
    posthog.capture('$pageview');
    posthogOptedIn = true;
  } catch {
    /* noop */
  }
}

async function optOutPostHog(): Promise<void> {
  if (!posthogLoading) return;
  const posthog = await ensurePostHog();
  if (!posthog || analyticsEnabled) return;
  try {
    posthog.opt_out_capturing();
    posthogOptedIn = false;
  } catch {
    /* noop */
  }
}

function withPostHog(
  fn: (posthog: NonNullable<Awaited<ReturnType<typeof ensurePostHog>>>) => void
): void {
  if (!analyticsEnabled) return;
  void optInPostHog()
    .then(() => ensurePostHog())
    .then((ph) => {
      if (ph && analyticsEnabled && posthogOptedIn) fn(ph);
    })
    .catch(() => {
      /* noop */
    });
}

export function trackEngagement(name: string, props?: Record<string, unknown>): void {
  if (ga4Loaded && analyticsEnabled) {
    try {
      gtag('event', name, props);
    } catch {
      /* noop */
    }
  }
  withPostHog((ph) => ph.capture(name, props));
}

export function trackConversion(type: ConversionType, props?: Record<string, unknown>): void {
  trackEngagement(type, props);
  if (!marketingEnabled || !metaPixelLoaded || hasGlobalPrivacyControl()) return;
  const meta = META_EVENT[type];
  try {
    window.fbq?.(meta.custom ? 'trackCustom' : 'track', meta.name, props);
  } catch {
    // An unavailable tracker must never interrupt submission or navigation.
  }
}

export function applyTrackingConsent(chosen: CookiePreferences): void {
  const prefs = effectiveConsent(chosen);
  applyGoogleConsent(prefs);
  if (prefs.analytics) loadGoogleAnalytics();

  analyticsEnabled = prefs.analytics;
  if (prefs.analytics) void optInPostHog();
  else void optOutPostHog();

  if (metaPixelLoaded && marketingEnabled !== prefs.marketing) {
    try {
      window.fbq?.('consent', prefs.marketing ? 'grant' : 'revoke');
    } catch {
      // The local event gate still applies if the SDK is unavailable.
    }
  }
  marketingEnabled = prefs.marketing;
  if (marketingEnabled) loadMetaPixel();
  captureAttribution();
}

// Consent Mode defaults are set synchronously in the head. Keep third-party work
// out of first paint and never replay interactions that happened before opt-in.
export function initTracking(): void {
  const refresh = () => {
    const current = readConsent();
    if (current) applyTrackingConsent(current);
  };
  const saved = readConsent();
  captureAttribution();
  if (saved && (saved.analytics || saved.marketing)) {
    if ('requestIdleCallback' in window) window.requestIdleCallback(refresh, { timeout: 1500 });
    else setTimeout(refresh, 300);
  } else if (!saved) {
    const controller = new AbortController();
    const firstInteraction = () => {
      controller.abort();
      if (!readConsent()) loadGoogleAnalytics();
    };
    for (const event of ['keydown', 'pointerdown', 'scroll']) {
      window.addEventListener(event, firstInteraction, { passive: true, signal: controller.signal });
    }
  }

  window.addEventListener('storage', (e) => {
    if (e.key === CONSENT_STORAGE_KEY) refresh();
  });
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) refresh();
  });
}

const ATTRIBUTION_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'fbclid',
  'gclid',
  'ttclid',
] as const;
const ATTRIBUTION_STORAGE_KEY = 'exotiq_attribution';

export function captureAttribution(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  if (!readConsent()?.marketing || hasGlobalPrivacyControl()) {
    try {
      sessionStorage.removeItem(ATTRIBUTION_STORAGE_KEY);
    } catch {
      // Storage may be blocked.
    }
    return {};
  }
  const found: Record<string, string> = {};
  try {
    const stored = JSON.parse(sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY) ?? '{}');
    for (const key of ATTRIBUTION_KEYS) {
      if (typeof stored?.[key] === 'string') found[key] = stored[key];
    }
  } catch {
    /* noop */
  }
  const params = new URLSearchParams(window.location.search);
  for (const key of ATTRIBUTION_KEYS) {
    const val = params.get(key);
    if (val) found[key] = val;
  }
  if (Object.keys(found).length > 0) {
    try {
      sessionStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(found));
    } catch {
      /* noop */
    }
  }
  return found;
}

export function withAttribution(url: string): string {
  if (typeof window === 'undefined') return url;
  try {
    const found = captureAttribution();
    const keys = Object.keys(found);
    if (keys.length === 0) return url;
    const target = new URL(url, window.location.origin);
    for (const key of keys) {
      if (!target.searchParams.has(key)) target.searchParams.set(key, found[key]);
    }
    return target.toString();
  } catch {
    return url;
  }
}
