import type { MouseEvent } from 'react';

export type Locale = 'ru' | 'kk';

const DEFAULT_KASPI_URL = 'https://ks86lywq.mobz.market/iy03q';
export const MOBZIO_URL = DEFAULT_KASPI_URL;
const HUB_EVENTS_URL = 'https://topmarket8-tracking-hub.pages.dev/api/events';
const DEFAULT_PRODUCT = 'patches';

const FBCLID_STORAGE_KEY = 'topmarket8_fbclid';
const LEGACY_FBCLID_STORAGE_KEY = 'tm8_fbclid';
const FBP_STORAGE_KEY = 'topmarket8_fbp';
const FBC_STORAGE_KEY = 'topmarket8_fbc';
const UTM_STORAGE_KEY = 'topmarket8_utm_params';
const LOCALE_STORAGE_KEY = 'topmarket8_locale';

const FORWARDED_UTM_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'utm_id',
] as const;

type ForwardedUtmKey = (typeof FORWARDED_UTM_KEYS)[number];
type UtmMap = Partial<Record<ForwardedUtmKey, string>>;

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

function getSearchParamCaseInsensitive(
  params: URLSearchParams,
  targetKey: string,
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

function readStorage(key: string): string | null {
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

function writeStorage(key: string, value: string): void {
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

function getCookie(name: string): string | null {
  if (typeof document === 'undefined' || !document.cookie) return null;
  const escaped = name.replace(/([.$?*|{}()[\]\\/+^])/g, '\\$1');
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${escaped}=([^;]+)`));
  return match?.[1] ? decodeURIComponent(match[1]).trim() : null;
}

function setCookie(name: string, value: string, days = 90): void {
  if (typeof document === 'undefined' || !value.trim()) return;
  const maxAge = days * 24 * 60 * 60;
  document.cookie = `${name}=${encodeURIComponent(value.trim())}; max-age=${maxAge}; path=/; SameSite=Lax`;
}

function getFbclidFromFbcCookie(): string | null {
  const fbc = getCookie('_fbc');
  if (!fbc) return null;

  const parts = fbc.split('.');
  const fbclidPart = parts.slice(3).join('.').trim();
  return fbclidPart || null;
}

export function getStoredFbclid(): string | null {
  if (typeof window !== 'undefined') {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromUrl = getSearchParamCaseInsensitive(params, 'fbclid');
      if (fromUrl) {
        writeStorage(FBCLID_STORAGE_KEY, fromUrl);
        writeStorage(LEGACY_FBCLID_STORAGE_KEY, fromUrl);
        return fromUrl;
      }
    } catch {
      // Ignore URL parsing errors
    }
  }

  const stored =
    readStorage(FBCLID_STORAGE_KEY) || readStorage(LEGACY_FBCLID_STORAGE_KEY);
  if (stored) return stored;

  const fromCookie = getFbclidFromFbcCookie();
  if (fromCookie) {
    writeStorage(FBCLID_STORAGE_KEY, fromCookie);
    return fromCookie;
  }

  return null;
}

export function getStoredFbp(): string | null {
  if (typeof window === 'undefined') return null;

  const fromCookie = getCookie('_fbp');
  if (fromCookie) {
    writeStorage(FBP_STORAGE_KEY, fromCookie);
    return fromCookie;
  }

  const stored = readStorage(FBP_STORAGE_KEY);
  if (stored) {
    setCookie('_fbp', stored);
    return stored;
  }

  const rand = Math.floor(1000000000 + Math.random() * 9000000000);
  const generated = `fb.1.${Date.now()}.${rand}`;
  writeStorage(FBP_STORAGE_KEY, generated);
  setCookie('_fbp', generated);
  return generated;
}

export function getStoredFbc(): string | null {
  if (typeof window === 'undefined') return null;

  const fromCookie = getCookie('_fbc');
  if (fromCookie) {
    writeStorage(FBC_STORAGE_KEY, fromCookie);
    return fromCookie;
  }

  const fbclid = getStoredFbclid();
  if (fbclid) {
    const stored = readStorage(FBC_STORAGE_KEY);
    if (stored && stored.endsWith(`.${fbclid}`)) {
      setCookie('_fbc', stored);
      return stored;
    }
    const generated = `fb.1.${Date.now()}.${fbclid}`;
    writeStorage(FBC_STORAGE_KEY, generated);
    setCookie('_fbc', generated);
    return generated;
  }

  return readStorage(FBC_STORAGE_KEY);
}

function readStoredUtmParams(): UtmMap {
  const raw = readStorage(UTM_STORAGE_KEY);
  if (!raw) return {};

  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const result: UtmMap = {};
    for (const key of FORWARDED_UTM_KEYS) {
      const val = parsed?.[key];
      if (typeof val === 'string' && val.trim()) {
        result[key] = val.trim();
      }
    }
    return result;
  } catch {
    return {};
  }
}

export function persistTrackingParams(): void {
  if (typeof window === 'undefined') return;

  getStoredFbclid();
  getStoredFbp();
  getStoredFbc();

  const merged: UtmMap = readStoredUtmParams();

  try {
    const params = new URLSearchParams(window.location.search);
    for (const key of FORWARDED_UTM_KEYS) {
      const val = getSearchParamCaseInsensitive(params, key);
      if (val) {
        merged[key] = val;
      }
    }
  } catch {
    // Ignore URL parsing errors
  }

  if (Object.keys(merged).length > 0) {
    writeStorage(UTM_STORAGE_KEY, JSON.stringify(merged));
  }
}

export const captureTrackingParams = persistTrackingParams;

export function getForwardedUtmParams(): UtmMap {
  persistTrackingParams();
  return readStoredUtmParams();
}

export function trackHubEvent(
  eventName: string,
  extra: Record<string, unknown> = {},
): void {
  if (typeof window === 'undefined') return;

  try {
    const utmParams = getForwardedUtmParams();
    const fbclid = getStoredFbclid();
    const fbp = getStoredFbp();
    const fbc = getStoredFbc();

    const payload = JSON.stringify({
      event: eventName,
      event_name: eventName,
      product: DEFAULT_PRODUCT,
      ts: new Date().toISOString(),
      page_url: window.location.href,
      referrer: document.referrer || '',
      fbclid: fbclid || '',
      fbp: fbp || '',
      fbc: fbc || '',
      ...utmParams,
      ...extra,
    });

    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([payload], { type: 'application/json' });
      navigator.sendBeacon(HUB_EVENTS_URL, blob);
    } else {
      fetch(HUB_EVENTS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // Ignore telemetry errors
  }
}

function resolveLangParam(locale?: Locale): 'kz' | 'ru' {
  if (locale === 'kk') return 'kz';
  if (locale === 'ru') return 'ru';

  if (typeof window !== 'undefined') {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlLang = getSearchParamCaseInsensitive(params, 'lang')?.toLowerCase();
      if (urlLang === 'kz' || urlLang === 'kk') return 'kz';
      if (urlLang === 'ru') return 'ru';

      const stored = readStorage(LOCALE_STORAGE_KEY)?.toLowerCase();
      if (stored === 'kz' || stored === 'kk') return 'kz';
      if (stored === 'ru') return 'ru';
    } catch {
      // Ignore storage/URL errors
    }

    if (document.documentElement.lang?.toLowerCase() === 'kk') {
      return 'kz';
    }
  }

  return 'ru';
}

export function buildMobzioUrl(locale?: Locale): string {
  const langValue = resolveLangParam(locale);

  if (typeof window === 'undefined') {
    return `${MOBZIO_URL}?utm_source=landing&utm_medium=site&utm_content=${langValue}&lang=${langValue}`;
  }

  persistTrackingParams();

  try {
    const url = new URL(MOBZIO_URL);

    const fbclid = getStoredFbclid();
    const fbp = getStoredFbp();
    const fbc = getStoredFbc();

    if (fbclid) url.searchParams.set('fbclid', fbclid);
    if (fbp) url.searchParams.set('fbp', fbp);
    if (fbc) url.searchParams.set('fbc', fbc);

    const utmParams: UtmMap = { ...getForwardedUtmParams() };

    const utmSource = utmParams.utm_source?.trim();
    const utmMedium = utmParams.utm_medium?.trim();

    utmParams.utm_source = utmSource || 'landing';
    utmParams.utm_medium = utmMedium || 'site';

    if (!utmParams.utm_content?.trim()) {
      utmParams.utm_content = langValue;
    }

    for (const key of FORWARDED_UTM_KEYS) {
      const val = utmParams[key]?.trim();
      if (val) {
        url.searchParams.set(key, val);
      }
    }

    url.searchParams.set('lang', langValue);

    return url.toString();
  } catch {
    return MOBZIO_URL;
  }
}

export const buildKaspiUrl = buildMobzioUrl;

export function trackInitiateCheckout(
  locale?: Locale,
  product: string = DEFAULT_PRODUCT,
): void {
  try {
    const utmParams = getForwardedUtmParams();
    const langValue = resolveLangParam(locale);
    const resolvedProduct = product.trim() || DEFAULT_PRODUCT;
    const eventId = `ic_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
      window.fbq(
        'track',
        'InitiateCheckout',
        {
          content_category: 'kaspi_deeplink',
          content_name: utmParams.utm_campaign || 'topmarket8_pathes',
          content_ids: [resolvedProduct],
          currency: 'KZT',
          lang: langValue,
        },
        { eventID: eventId },
      );
    }

    trackHubEvent('InitiateCheckout', {
      event_id: eventId,
      product: resolvedProduct,
      lang: langValue,
    });
  } catch {
    // Ignore tracking errors in restricted contexts
  }
}

export const trackMetaInitiateCheckout = trackInitiateCheckout;

export function handleMobzioClick(
  event?: MouseEvent<HTMLAnchorElement>,
  locale?: Locale,
  product: string = DEFAULT_PRODUCT,
): void {
  const targetUrl = buildMobzioUrl(locale);
  const resolvedProduct = product.trim() || DEFAULT_PRODUCT;

  if (event?.currentTarget) {
    event.currentTarget.href = targetUrl;
  }

  trackInitiateCheckout(locale, resolvedProduct);

  trackHubEvent('mobzio_click', {
    product: resolvedProduct,
    target_url: targetUrl,
    lang: resolveLangParam(locale),
  });

  if (
    event &&
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey &&
    event.currentTarget.target !== '_blank'
  ) {
    event.preventDefault();
    window.setTimeout(() => {
      window.location.assign(targetUrl);
    }, 120);
  }
}
