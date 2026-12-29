// Lets people with an access code use the app's Claude features on the owner's API key.
// Settings: ANTHROPIC_API_KEY and ACCESS_CODES are secrets; the rest are in wrangler.jsonc.
// Nothing people send is stored or logged. Only a daily request count per code is kept.

const SYSTEM = 'You are the assistant inside a personal calorie and nutrition tracker. Only help with food, nutrition, exercise, body weight goals and reading nutrition labels. If asked for anything else, decline in one sentence, using the reply format the message asks for.';
const MAX_BODY = 8_000_000, MAX_TEXT = 60_000, MAX_IMAGES = 4;

const tidy = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const hash = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');

// Returns the hash of the matching code, or null. Codes under 12 characters are ignored as too easy to guess.
async function whoIs(request, env) {
  const given = await hash(tidy((request.headers.get('authorization') || '').replace(/^Bearer /i, '')));
  for (const code of String(env.ACCESS_CODES || '').split(',').map(tidy)) if (code.length >= 12 && await hash(code) === given) return given;
  return null;
}

// Checks the request and builds the message list for Claude, or returns null if anything is off.
function readMessages(body) {
  const list = body?.messages, images = body?.images ?? [];
  if (!Array.isArray(list) || !list.length || list.length > 24 || !Array.isArray(images) || images.length > MAX_IMAGES) return null;
  if (!list.every(m => (m?.role === 'user' || m?.role === 'assistant') && typeof m.content === 'string' && m.content.trim())) return null;
  if (list[0].role !== 'user' || list.at(-1).role !== 'user' || list.reduce((n, m) => n + m.content.length, 0) > MAX_TEXT) return null;
  if (!images.every(i => /^image\/(jpeg|png|webp|gif)$/.test(i?.type) && typeof i.data === 'string' && i.data)) return null;
  const messages = list.map(m => ({ role: m.role, content: [{ type: 'text', text: m.content }] }));
  messages[0].content.unshift(...images.map(i => ({ type: 'image', source: { type: 'base64', media_type: i.type, data: i.data } })));
  return messages;
}

function errorCode(status, message, hasImages) {
  if (status === 402 || /credit balance|reached your .*usage limits/i.test(message)) return 'budget';
  if (status === 401 || status === 403) return 'server_setup';
  if (status === 429 || status === 529) return 'rate_limited';
  if (status === 413) return 'too_big';
  if (status === 400 && hasImages && /image/i.test(message)) return 'image_rejected';
  return 'unavailable';
}

async function askClaude(messages, env) {
  const hasImages = messages[0].content[0].type === 'image';
  let res, out;
  try {
    res = await fetch(env.CLAUDE_URL || 'https://api.anthropic.com/v1/messages', {
      method: 'POST',
      signal: AbortSignal.timeout(90_000),
      headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2026-10-21', 'anthropic-beta': 'server-side-fallback-2026-07-01' },
      body: JSON.stringify({ model: env.MODEL || 'claude-sonnet-5-6', max_tokens: 8000, output_config: { effort: 'medium' }, fallbacks: 'default', system: SYSTEM, messages }),
    });
    out = await res.json();
  } catch { return { code: 'unavailable' } }
  if (!res.ok) {
    console.error('Claude error', res.status, out?.error?.type);
    return { code: errorCode(res.status, String(out?.error?.message || ''), hasImages) };
  }
  if (out.stop_reason === 'refusal') return { code: 'refused', used: true };
  const text = (out.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
  if (out.stop_reason !== 'end_turn' || !text.trim()) return { code: 'invalid_json', used: true };
  return { text };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('origin'), allowed = origin === env.ALLOWED_ORIGIN;
    const headers = { 'content-type': 'application/json', 'cache-control': 'no-store', vary: 'Origin', ...(allowed ? { 'access-control-allow-origin': origin, 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'POST', 'access-control-max-age': '86400' } : {}) };
    const reply = (status, body) => new Response(body ? JSON.stringify(body) : null, { status, headers });
    if (!allowed) return reply(403, { code: 'forbidden' });
    if (request.method === 'OPTIONS') return reply(204);
    if (request.method !== 'POST') return reply(405, { code: 'forbidden' });

    const who = await whoIs(request, env);
    if (!who) return reply(401, { code: 'bad_code' });
    if (new URL(request.url).pathname === '/check') return reply(200, { ok: true });

    if (+request.headers.get('content-length') > MAX_BODY) return reply(413, { code: 'too_big' });
    const raw = await request.text();
    if (raw.length > MAX_BODY) return reply(413, { code: 'too_big' });
    let body = null; try { body = JSON.parse(raw) } catch {}
    const messages = readMessages(body);
    if (!messages) return reply(400, { code: 'bad_request' });

    const counter = env.COUNTER.get(env.COUNTER.idFromName('daily'));
    const count = add => counter.fetch('https://counter/', { method: 'POST', body: JSON.stringify({ who, add, limit: +env.DAILY_LIMIT || 30 }) }).then(r => r.json());
    if (!(await count(1)).ok) return reply(429, { code: 'daily_limit' });
    const { text, code, used } = await askClaude(messages, env);
    if (text) return reply(200, { text });
    if (!used) await count(-1); // a request Claude never answered does not use up the day's allowance
    return reply(502, { code });
  },
};

// Keeps today's request count for each code. Days change at midnight UTC.
export class Counter {
  constructor(state) { this.storage = state.storage }
  async fetch(request) {
    const { who, add, limit } = await request.json(), day = new Date().toISOString().slice(0, 10);
    const saved = await this.storage.get('today'), today = saved?.day === day ? saved : { day, used: {} };
    const next = (today.used[who] || 0) + add;
    if (next > limit) return Response.json({ ok: false });
    today.used[who] = Math.max(0, next);
    await this.storage.put('today', today);
    return Response.json({ ok: true });
  }
}
