// Cloudflare Worker in front of the static site (see wrangler.jsonc).
// - Sends http:// and www. requests to https://yoondev.com
// - POST /api/contact → Telegram message
// - Everything else → the built files in dist/

const CANONICAL_HOST = 'yoondev.com';
const LIMITS = { name: 100, email: 200, company: 150, message: 5000 };
const MIN_FILL_MS = 3000; // a person takes longer than this to fill the form

const SECURITY_HEADERS = {
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    const isOurHost = url.hostname === CANONICAL_HOST || url.hostname === `www.${CANONICAL_HOST}`;
    if (isOurHost && (url.protocol === 'http:' || url.hostname !== CANONICAL_HOST)) {
      url.protocol = 'https:';
      url.hostname = CANONICAL_HOST;
      url.port = '';
      return Response.redirect(url.toString(), 301);
    }

    if (url.pathname === '/api/contact') {
      return withSecurityHeaders(await handleContact(request, env));
    }

    return withSecurityHeaders(await env.ASSETS.fetch(request));
  },
};

function withSecurityHeaders(response) {
  const res = new Response(response.body, response);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
    if (!res.headers.has(k)) res.headers.set(k, v);
  }
  return res;
}

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

function clean(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

async function handleContact(request, env) {
  if (request.method !== 'POST') return json(405, { error: 'method_not_allowed' });

  // Only the site's own pages may post here.
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return json(403, { error: 'forbidden' });

  let body;
  try {
    body = await request.json();
  } catch {
    return json(400, { error: 'invalid_json' });
  }

  // Bots: honeypot filled or submitted too fast. Pretend it worked.
  if (clean(body.website, 200) || Number(body.elapsed) < MIN_FILL_MS) {
    return json(200, { ok: true });
  }

  const name = clean(body.name, LIMITS.name);
  const email = clean(body.email, LIMITS.email);
  const company = clean(body.company, LIMITS.company);
  const message = clean(body.message, LIMITS.message);
  const lang = body.lang === 'ko' ? 'ko' : 'en';

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 10) {
    return json(422, { error: 'invalid_fields' });
  }

  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
    return json(503, { error: 'not_configured' });
  }

  const country = request.headers.get('CF-IPCountry') || '?';
  const header = [
    '📩 yoondev.com 문의',
    `이름: ${name}`,
    `이메일: ${email}`,
    company ? `회사: ${company}` : null,
    `언어: ${lang.toUpperCase()} · 국가: ${country}`,
  ].filter(Boolean).join('\n');
  const text = `${header}\n\n${message}`;

  const apiBase = env.TELEGRAM_API_BASE || 'https://api.telegram.org';
  const res = await fetch(`${apiBase}/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: env.TELEGRAM_CHAT_ID,
      text,
      disable_web_page_preview: true,
    }),
  });

  if (!res.ok) return json(502, { error: 'delivery_failed' });
  return json(200, { ok: true });
}
