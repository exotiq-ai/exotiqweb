/**
 * Durable, non-throwing consent store (cookie -> localStorage -> memory).
 * Preserves Global Privacy Control (GPC) compliance across all pages.
 */

export interface CookiePreferences {
  essential: boolean;
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
  timestamp: number | null;
}

export const CONSENT_COOKIE = 'exotiq_consent';
export const CONSENT_STORAGE_KEY = 'exotiq_cookie_preferences';
export const CONSENT_EVENT = 'exotiq:consent';
export const OPEN_COOKIE_SETTINGS_EVENT = 'exotiq:open-cookie-settings';
const MAX_AGE_SECONDS = 60 * 60 * 24 * 180; // 180 days

let memoryConsent: CookiePreferences | null = null;

export function hasGlobalPrivacyControl(): boolean {
  try {
    return (
      typeof navigator !== 'undefined' &&
      (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true
    );
  } catch {
    return false;
  }
}

export function effectiveConsent<T extends { marketing: boolean }>(prefs: T): T {
  return hasGlobalPrivacyControl() && prefs.marketing ? { ...prefs, marketing: false } : prefs;
}

export function openCookieSettings(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_COOKIE_SETTINGS_EVENT));
  }
}

function isValid(value: unknown): value is CookiePreferences {
  if (!value || typeof value !== 'object') return false;
  const p = value as Record<string, unknown>;
  return (
    typeof p.essential === 'boolean' &&
    typeof p.functional === 'boolean' &&
    typeof p.analytics === 'boolean' &&
    typeof p.marketing === 'boolean'
  );
}

function readCookie(): CookiePreferences | null {
  if (typeof document === 'undefined') return null;
  try {
    const match = document.cookie
      .split(';')
      .map((c) => c.trim())
      .find((c) => c.startsWith(`${CONSENT_COOKIE}=`));
    if (!match) return null;
    const parsed = JSON.parse(decodeURIComponent(match.slice(CONSENT_COOKIE.length + 1)));
    return isValid(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeCookie(prefs: CookiePreferences): void {
  if (typeof document === 'undefined') return;
  try {
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie =
      `${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify(prefs))}` +
      `; Max-Age=${MAX_AGE_SECONDS}; Path=/; SameSite=Lax${secure}`;
  } catch {
    /* noop */
  }
}

function readStorage(): CookiePreferences | null {
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return isValid(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeStorage(prefs: CookiePreferences): void {
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    /* noop */
  }
}

export function readConsent(): CookiePreferences | null {
  const found = readCookie() ?? readStorage() ?? memoryConsent;
  if (found) memoryConsent = found;
  return found;
}

export function writeConsent(prefs: CookiePreferences): CookiePreferences {
  const record: CookiePreferences = { ...prefs, timestamp: Date.now() };
  memoryConsent = record;
  writeCookie(record);
  writeStorage(record);
  if (typeof window !== 'undefined') {
    try {
      window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: record }));
    } catch {
      /* noop */
    }
  }
  return record;
}
