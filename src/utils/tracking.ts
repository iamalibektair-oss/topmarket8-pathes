import { LANDING_CONFIG } from '../config/landingConfig';

const TRACKING_STORAGE_KEY = 'topmarket8_utm_tracking_params';
const FBCLID_STORAGE_KEY = 'topmarket8_fbclid';

export type TrackingParams = Partial<
  Record<(typeof LANDING_CONFIG.TRACKING_KEYS)[number], string>
>;

declare global {
  interface Window {
    fbq?: (
      command: string,
      eventName: string,
      params?: Record<string, unknown>,
      options?: { eventID?: string }
    ) => void;
  }
}

function getSearchParamCaseInsensitive(
  params: URLSearchParams,
  targetKey: string
): string | null {
  const lowerTarget = targetKey.toLowerCase();
  for (const [key, value] of params.entries()) {
    if (key.toLowerCase() === lowerTarget) {
      const trimmed = value.trim();
      if (trimmed) return trimmed;
    }
  }
  return null;
}

function readFromStorage(key: string): string | null {
  if (typeof window === 'undefined') return null;

  try {
    const localVal = window.localStorage.getItem(key)?.trim();
    if (localVal) return localVal;
  } catch {
    // Ignore localStorage restrictions
  }

  try {
    const sessionVal = window.sessionStorage.getItem(key)?.trim();
    if (sessionVal) return sessionVal;
  } catch {
    // Ignore sessionStorage restrictions
  }

  return null;
}

function writeToStorage(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  const cleaned = value.trim();
  if (!cleaned) return;

  try {
    window.localStorage.setItem(key, cleaned);
  } catch {
    // Ignore localStorage restrictions
  }

  try {
    window.sessionStorage.setItem(key, cleaned);
  } catch {
    // Ignore sessionStorage restrictions
  }
}

function getFbclidFromFbcCookie(): string | null {
  if (typeof document === 'undefined' || !document.cookie) return null;

  const match = document.cookie.match(/(?:^|;\s*)_fbc=([^;]+)/);
  if (!match?.[1]) return null;

  // Формат _fbc в Meta: fb.1.<timestamp>.<fbclid>
  const parts = decodeURIComponent(match[1]).split('.');
  const fbclidPart = parts.slice(3).join('.').trim();
  return fbclidPart || null;
}

function readStoredParams(): TrackingParams {
  const raw = readFromStorage(TRACKING_STORAGE_KEY);
  if (!raw) return {};

  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const result: TrackingParams = {};
    for (const key of LANDING_CONFIG.TRACKING_KEYS) {
      const val = parsed?.[key];
      if (typeof val === 'string' && val.trim().length > 0) {
        result[key] = val.trim();
      }
    }
    return result;
  } catch {
    return {};
  }
}

/**
 * Captures fbclid and UTM parameters from the current URL into storage
 * so attribution persists across language changes and page reloads.
 */
export function captureTrackingParams(): TrackingParams {
  if (typeof window === 'undefined') {
    return {};
  }

  const merged: TrackingParams = readStoredParams();

  try {
    const searchParams = new URLSearchParams(window.location.search);
    let updated = false;

    for (const key of LANDING_CONFIG.TRACKING_KEYS) {
      const value = getSearchParamCaseInsensitive(searchParams, key);
      if (value) {
        merged[key] = value;
        updated = true;
      }
    }

    if (!merged.fbclid) {
      const fromCookie = getFbclidFromFbcCookie() || readFromStorage(FBCLID_STORAGE_KEY);
      if (fromCookie) {
        merged.fbclid = fromCookie;
        updated = true;
      }
    }

    if (merged.fbclid) {
      writeToStorage(FBCLID_STORAGE_KEY, merged.fbclid);
    }

    if (updated || Object.keys(merged).length > 0) {
      writeToStorage(TRACKING_STORAGE_KEY, JSON.stringify(merged));
    }
  } catch {
    // Ignore storage/URL errors in restricted webviews
  }

  return merged;
}

export function getEffectiveTrackingParams(): TrackingParams {
  return captureTrackingParams();
}

/**
 * Builds the Mobzio Kaspi deep link via URL:
 * - Transfers tracking keys from URL, _fbc cookie, or storage
 * - Sets utm_source='landing' and utm_medium='site' independently when missing
 * - Appends current active language (lang=ru or lang=kz)
 */
export function buildKaspiUrl(lang: 'ru' | 'kz'): string {
  try {
    const url = new URL(LANDING_CONFIG.KASPI_MOBZIO_URL);
    const tracking = getEffectiveTrackingParams();

    for (const key of LANDING_CONFIG.TRACKING_KEYS) {
      const value = tracking[key]?.trim();
      if (value) {
        url.searchParams.set(key, value);
      }
    }

    if (tracking.fbclid?.trim()) {
      url.searchParams.set('fbclid', tracking.fbclid.trim());
    }

    const currentSource = url.searchParams.get('utm_source')?.trim();
    const currentMedium = url.searchParams.get('utm_medium')?.trim();

    url.searchParams.set('utm_source', currentSource || 'landing');
    url.searchParams.set('utm_medium', currentMedium || 'site');
    url.searchParams.set('lang', lang);

    return url.toString();
  } catch {
    return LANDING_CONFIG.KASPI_MOBZIO_URL;
  }
}

/**
 * Fires Meta Pixel InitiateCheckout event safely before navigating to Kaspi.kz.
 */
export function trackMetaInitiateCheckout(): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    if (typeof window.fbq === 'function') {
      const tracking = getEffectiveTrackingParams();
      const eventId = `ic_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

      window.fbq(
        'track',
        'InitiateCheckout',
        {
          content_name: LANDING_CONFIG.CONTENT_NAME,
          content_category: 'Skincare',
          currency: LANDING_CONFIG.CURRENCY,
          value: LANDING_CONFIG.PRICE_NUMERIC,
          utm_campaign: tracking.utm_campaign || undefined,
          utm_content: tracking.utm_content || undefined,
        },
        { eventID: eventId }
      );
    }
  } catch {
    // Never block checkout navigation if pixel is blocked
  }
}
  } catch {
    // Never block checkout navigation if pixel is blocked
  }
}
