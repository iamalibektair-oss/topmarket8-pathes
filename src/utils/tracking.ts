import { LANDING_CONFIG } from '../config/landingConfig';

const STORAGE_KEY = 'topmarket8_utm_tracking_params';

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

/**
 * Captures UTM parameters and fbclid from the current URL into sessionStorage
 * so attribution survives language toggles or page interactions.
 */
export function captureTrackingParams(): TrackingParams {
  if (typeof window === 'undefined') {
    return {};
  }

  let stored: TrackingParams = {};
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      stored = JSON.parse(raw) as TrackingParams;
    }
  } catch {
    stored = {};
  }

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
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    }
  } catch {
    // Ignore storage/URL access errors in restricted webviews
  }

  return stored;
}

export function getStoredTrackingParams(): TrackingParams {
  if (typeof window === 'undefined') {
    return {};
  }

  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as TrackingParams) : {};
  } catch {
    return {};
  }
}

/**
 * Appends saved UTM/fbclid parameters safely onto the Kaspi Mobzio URL
 * without breaking existing query strings or deep link structure.
 */
export function buildKaspiUrl(): string {
  const baseUrl = LANDING_CONFIG.KASPI_MOBZIO_URL;
  const params = getStoredTrackingParams();
  const entries = Object.entries(params).filter(
    (entry): entry is [string, string] => Boolean(entry[1])
  );

  if (entries.length === 0) {
    return baseUrl;
  }

  try {
    const url = new URL(baseUrl);
    for (const [key, value] of entries) {
      if (!url.searchParams.has(key)) {
        url.searchParams.set(key, value);
      }
    }
    return url.toString();
  } catch {
    return baseUrl;
  }
}

/**
 * Fires Meta Pixel InitiateCheckout event safely without price values
 * before redirecting to the Mobzio Kaspi deep link.
 */
export function trackMetaInitiateCheckout(): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    if (typeof window.fbq === 'function') {
      const tracking = getStoredTrackingParams();
      window.fbq('track', 'InitiateCheckout', {
        content_name: LANDING_CONFIG.CONTENT_NAME,
        content_category: 'Skincare',
        currency: LANDING_CONFIG.CURRENCY,
        value: LANDING_CONFIG.PRICE_NUMERIC,
        ...tracking,
      });
    }
  } catch {
    // Never block checkout redirect if Meta Pixel is blocked by adblockers
  }
}
