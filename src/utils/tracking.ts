import { LANDING_CONFIG } from '../config/landingConfig';

const TRACKING_STORAGE_KEY = 'topmarket8_utm_tracking_params';

export type TrackingParams = Partial<
  Record<(typeof LANDING_CONFIG.TRACKING_KEYS)[number], string>
>;

declare global {
  interface Window {
    fbq?: (
      command: string,
      eventName: string,
      params?: Record<string, unknown>
    ) => void;
  }
}

function readStoredParams(): TrackingParams {
  if (typeof window === 'undefined') {
    return {};
  }

  try {
    const fromLocal = window.localStorage.getItem(TRACKING_STORAGE_KEY);
    if (fromLocal) {
      return JSON.parse(fromLocal) as TrackingParams;
    }
    const fromSession = window.sessionStorage.getItem(TRACKING_STORAGE_KEY);
    return fromSession ? (JSON.parse(fromSession) as TrackingParams) : {};
  } catch {
    return {};
  }
}

/**
 * Captures fbclid and UTM parameters from the current URL into localStorage
 * so attribution persists across language changes and page reloads.
 */
export function captureTrackingParams(): TrackingParams {
  if (typeof window === 'undefined') {
    return {};
  }

  const stored = readStoredParams();

  try {
    const searchParams = new URLSearchParams(window.location.search);
    let updated = false;

    for (const key of LANDING_CONFIG.TRACKING_KEYS) {
      const value = searchParams.get(key);
      if (value && value.trim().length > 0) {
        stored[key] = value.trim();
        updated = true;
      }
    }

    if (updated) {
      window.localStorage.setItem(TRACKING_STORAGE_KEY, JSON.stringify(stored));
    }
  } catch {
    // Ignore storage/URL errors in restricted webviews
  }

  return stored;
}

export function getEffectiveTrackingParams(): TrackingParams {
  const merged = readStoredParams();

  if (typeof window !== 'undefined') {
    try {
      const searchParams = new URLSearchParams(window.location.search);
      for (const key of LANDING_CONFIG.TRACKING_KEYS) {
        const value = searchParams.get(key);
        if (value && value.trim().length > 0) {
          merged[key] = value.trim();
        }
      }
    } catch {
      // Ignore URL access issues
    }
  }

  return merged;
}

/**
 * Builds the Mobzio Kaspi deep link via URL:
 * - Transfers fbclid, utm_source, utm_medium, utm_campaign, utm_content, utm_term from URL or localStorage
 * - Automatically sets utm_source=landing and utm_medium=site when utm_source is empty
 * - Appends current active language (lang=ru or lang=kz)
 */
export function buildKaspiUrl(lang: 'ru' | 'kz'): string {
  const url = new URL(LANDING_CONFIG.KASPI_MOBZIO_URL);
  const tracking = getEffectiveTrackingParams();

  for (const key of LANDING_CONFIG.TRACKING_KEYS) {
    const value = tracking[key];
    if (value && value.trim().length > 0) {
      url.searchParams.set(key, value.trim());
    }
  }

  const currentSource = url.searchParams.get('utm_source');
  if (!currentSource || currentSource.trim().length === 0) {
    url.searchParams.set('utm_source', 'landing');
    url.searchParams.set('utm_medium', 'site');
  }

  url.searchParams.set('lang', lang);

  return url.toString();
}

/**
 * Fires Meta Pixel InitiateCheckout event safely before navigating to Kaspi.kz.
 */
export function trackMetaInitiateCheckout(): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    if (typeof window.fbq !== 'undefined') {
      const tracking = getEffectiveTrackingParams();
      window.fbq('track', 'InitiateCheckout', {
        content_name: LANDING_CONFIG.CONTENT_NAME,
        content_category: 'Skincare',
        currency: LANDING_CONFIG.CURRENCY,
        value: LANDING_CONFIG.PRICE_NUMERIC,
        ...tracking,
      });
    }
  } catch {
    // Never block checkout navigation if pixel is blocked
  }
}
