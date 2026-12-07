const origin = 'https://tools.nornia.top';
const tools = new Set(['uuid', 'url-codec', 'text-code-diff']);
const uuidV4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const reply = (status) => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });

async function readEvent(request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  let length = 0;
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let text = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.length;
      if (length > 256) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } catch {
    return null;
  }
}

const localDay = (time) => new Date(time + 8 * 3600000).toISOString().slice(0, 10);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.origin !== origin || url.pathname !== '/api/usage') return reply(404);
    if (request.method !== 'POST') return reply(405);
    if (request.headers.get('Origin') !== origin ||
        request.headers.get('Sec-Fetch-Site') !== 'same-origin') return reply(403);
    if (request.headers.get('Sec-GPC') === '1' || request.headers.get('DNT') === '1') return reply(204);
    if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') return reply(415);
    const ip = request.headers.get('CF-Connecting-IP');
    if (!ip || ip.length > 45 || !/^[0-9A-Fa-f:.]+$/.test(ip)) return reply(400);
    const event = await readEvent(request);
    if (!event || Object.keys(event).length !== 2 || !tools.has(event.tool) ||
        typeof event.browser !== 'string' || !uuidV4.test(event.browser)) return reply(400);
    await env.USAGE.prepare(
      'INSERT INTO tool_usage (day, tool, browser, ip) VALUES (?, ?, ?, ?) ' +
      'ON CONFLICT (day, tool, browser, ip) DO UPDATE SET uses = min(uses + 1, 120)'
    ).bind(localDay(Date.now()), event.tool, event.browser, ip).run();
    return reply(204);
  },
  async scheduled(controller, env) {
    await env.USAGE.prepare('DELETE FROM tool_usage WHERE day < ?')
      .bind(localDay(controller.scheduledTime - 29 * 86400000)).run();
  },
};
