type Tool = 'uuid' | 'url-codec' | 'text-code-diff';

// Respect browser exclusions saved before the footer control was removed.
const excludedUsageKey = 'nornia:usage:excluded';
const browserKey = 'nornia:usage:browser';
const last = new Map<Tool, number>();

export function trackUsage(tool: Tool) {
  try {
    if (location.hostname !== 'tools.nornia.top' ||
      localStorage.getItem(excludedUsageKey) === '1' ||
      navigator.doNotTrack === '1' ||
      (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl) return;
    const now = Date.now();
    if (now - (last.get(tool) ?? 0) < 5000) return;
    const existing = JSON.parse(localStorage.getItem(browserKey) ?? 'null');
    const browser = existing?.expires > now && typeof existing.id === 'string'
      ? existing.id : crypto.randomUUID();
    if (browser !== existing?.id) {
      localStorage.setItem(browserKey, JSON.stringify({ id: browser, expires: now + 30 * 86400000 }));
    }
    last.set(tool, now);
    void fetch('/api/usage', {
      method: 'POST',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      keepalive: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tool, browser }),
    }).catch(() => {});
  } catch {
    // Analytics must not interfere with locally processed inputs.
  }
}
