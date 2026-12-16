/**
 * Consent-gated tracking & campaign attribution (GA4, Meta Pixel, PostHog).
 * Zero framework dependency. Loads third-party trackers lazily only when consented.
 */

import {
  effectiveConsent,
  hasGlobalPrivacyControl,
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
let posthogEnabled = false;
let consentApplied = false;

export type ConversionType = 'contact_form' | 'calendar_booking' | 'demo_booked' | 'investor_form';

const META_EVENT: Record<ConversionType, { name: string; custom?: boolean }> = {
  contact_form: { name: 'Lead' },
  investor_form: { name: 'Lead' },
  calendar_booking: { name: 'ScheduleClick', custom: true },
  demo_booked: { name: 'Schedule' },
};

const pendingConversions: Array<[ConversionType, Record<string, unknown> | undefined]> = [];

function gtag(...args: unknown[]): void {
  if (typeof window === 'undefined') return;
  if (typeof window.gtag === 'function') {
    window.gtag(...args);
    return;
  }
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(args);
}

export function loadGoogleAnalytics(): void {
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
        posthog.init(POSTHOG_KEY, {
          api_host: POSTHOG_HOST,
          opt_out_capturing_by_default: true,
          persistence: 'localStorage+cookie',
          autocapture: true,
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
  const mod = await import('posthog-js').catch(() => null);
  return mod?.default ?? null;
}

async function optInPostHog(): Promise<void> {
  const posthog = await ensurePostHog();
  if (!posthog || posthogOptedIn) return;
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
  if (!posthog) return;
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
  if (!posthogEnabled) return;
  void optInPostHog()
    .then(() => ensurePostHog())
    .then((ph) => {
      if (ph) fn(ph);
    })
    .catch(() => {
      /* noop */
    });
}

export function trackEngagement(name: string, props?: Record<string, unknown>): void {
  if (ga4Loaded) {
    try {
      gtag('event', name, props);
    } catch {
      /* noop */
    }
  }
  withPostHog((ph) => ph.capture(name, props));
}

export function trackConversion(type: ConversionType, props?: Record<string, unknown>): void {
  if (ga4Loaded) {
    try {
      gtag('event', type, props);
    } catch {
      /* noop */
    }
  }
  if (!consentApplied) {
    pendingConversions.push([type, props]);
    return;
  }
  const meta = META_EVENT[type];
  if (metaPixelLoaded) {
    try {
      if (meta.custom) window.fbq?.('trackCustom', meta.name, props);
      else window.fbq?.('track', meta.name, props);
    } catch {
      /* noop */
    }
  }
  withPostHog((ph) => ph.capture(type, props));
}

export function applyTrackingConsent(chosen: CookiePreferences): void {
  const prefs = effectiveConsent(chosen);
  applyGoogleConsent(prefs);
  loadGoogleAnalytics();

  posthogEnabled = prefs.analytics;
  if (prefs.analytics) void optInPostHog();
  else void optOutPostHog();

  if (prefs.marketing) loadMetaPixel();

  consentApplied = true;
  const queued = pendingConversions.splice(0, pendingConversions.length);
  for (const [type, props] of queued) {
    const meta = META_EVENT[type];
    if (metaPixelLoaded) {
      if (meta.custom) window.fbq?.('trackCustom', meta.name, props);
      else window.fbq?.('track', meta.name, props);
    }
    withPostHog((ph) => ph.capture(type, props));
  }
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
      if (readConsent()?.marketing && !hasGlobalPrivacyControl()) {
        sessionStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(found));
      }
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
