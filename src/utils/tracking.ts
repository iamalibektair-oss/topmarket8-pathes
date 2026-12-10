const TRACKING_HUB_URL = 'https://topmarket8-tracking-hub.pages.dev/api/events';
const VISITOR_STORAGE_KEY = 'topmarket8_visitor_id';
const SESSION_STORAGE_KEY = 'topmarket8_session_id';

function getOrCreateId(storageKey: string, useSession = false): string {
  if (typeof window === 'undefined') return 'server';
  const storage = useSession ? window.sessionStorage : window.localStorage;

  try {
    const existing = storage.getItem(storageKey)?.trim();
    if (existing) return existing;
    const generated = `${useSession ? 's' : 'v'}_${Date.now().toString(36)}_${Math.random()
      .toString(36)
      .slice(2, 8)}`;
    storage.setItem(storageKey, generated);
    return generated;
  } catch {
    return `tmp_${Date.now().toString(36)}`;
  }
}

export function trackHubEvent(
  eventName: 'page_view' | 'kaspi_click',
  extra: { product?: string; lang?: 'ru' | 'kz'; href?: string } = {}
): void {
  if (typeof window === 'undefined') return;

  try {
    const tracking = getEffectiveTrackingParams();
    const payload = {
      event: eventName,
      product: extra.product || 'patches',
      lang: extra.lang || 'ru',
      visitor_id: getOrCreateId(VISITOR_STORAGE_KEY, false),
      session_id: getOrCreateId(SESSION_STORAGE_KEY, true),
      page_url: window.location.href,
      target_url: extra.href || '',
      referrer: document.referrer || '',
      fbclid: tracking.fbclid || '',
      utm_source: tracking.utm_source || '',
      utm_medium: tracking.utm_medium || '',
      utm_campaign: tracking.utm_campaign || '',
      utm_content: tracking.utm_content || '',
      utm_term: tracking.utm_term || '',
      ts: new Date().toISOString(),
    };

    fetch(TRACKING_HUB_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {
      // Не блокируем переход пользователя при сетевых ошибках
    });
  } catch {
    // Игнорируем ошибки окружения
  }
}
