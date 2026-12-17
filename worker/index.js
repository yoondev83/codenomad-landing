/* global HTMLRewriter */ // provided by the Workers runtime
// Cloudflare Worker in front of the static site (see wrangler.jsonc).
// - Sends http:// and www. requests to https://yoondev.com
// - Adds a Content-Security-Policy with a fresh nonce to every HTML page
//   (CSP_MODE "report-only" only reports; "enforce" blocks)
// - POST /api/contact → Telegram message (validated, rate limited)
// - POST /api/csp-report → CSP violation reports, logged to Workers Logs
// - Everything else → the built files in dist/

const CANONICAL_HOST = 'yoondev.com';
const LIMITS = { name: 100, email: 200, company: 150, message: 5000 };
const MAX_BODY_BYTES = 20000;
const MIN_FILL_MS = 3000; // a person takes longer than this to fill the form

const SECURITY_HEADERS = {
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
};

// Sources the pages actually use: Google Fonts, GA4 (gtag.js — it also sends
// hits to www.google.com, per Google's tag CSP guide), Cloudflare Web Analytics. Scripts are allowed by nonce; 'strict-dynamic' lets the
// nonced scripts load gtag.js. Cloudflare adds the same nonce to the scripts
// it injects (JavaScript detections) by reading this header.
function cspHeader(nonce, origin) {
  return [
    "default-src 'self'",
    `script-src 'nonce-${nonce}' 'strict-dynamic' https: 'unsafe-inline'`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https://*.google-analytics.com https://*.googletagmanager.com https://*.google.com https://*.g.doubleclick.net",
    "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.google.com https://*.g.doubleclick.net https://cloudflareinsights.com",
    "frame-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
    `report-uri ${origin}/api/csp-report`,
    'report-to csp',
  ].join('; ');
}

function makeNonce() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes));
}

function wantsHtml(request, url) {
  return (
    url.pathname.endsWith('/') ||
    url.pathname.endsWith('.html') ||
    (request.headers.get('Accept') || '').includes('text/html')
  );
}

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
      const res = withSecurityHeaders(await handleContact(request, env));
      // Shows whether the rate-limit binding is attached (no request data in it).
      res.headers.set('X-Contact-Limiter', env.CONTACT_LIMITER ? 'on' : 'off');
      return res;
    }
    if (url.pathname === '/api/csp-report') {
      return handleCspReport(request);
    }

    // Pages get a new nonce on every request, so never answer them with a 304:
    // a cached page body would carry an old nonce under a new header.
    let assetRequest = request;
    if (wantsHtml(request, url)) {
      assetRequest = new Request(request);
      assetRequest.headers.delete('If-None-Match');
      assetRequest.headers.delete('If-Modified-Since');
    }

    const response = await env.ASSETS.fetch(assetRequest);
    const type = response.headers.get('Content-Type') || '';
    if (!type.includes('text/html')) return withSecurityHeaders(response);

    const nonce = makeNonce();
    const page = new HTMLRewriter()
      .on('script', { element: (el) => el.setAttribute('nonce', nonce) })
      .transform(response);

    const res = withSecurityHeaders(page);
    const headerName = env.CSP_MODE === 'enforce' ? 'Content-Security-Policy' : 'Content-Security-Policy-Report-Only';
    res.headers.set(headerName, cspHeader(nonce, url.origin));
    res.headers.set('Reporting-Endpoints', `csp="${url.origin}/api/csp-report"`);
    res.headers.set('Cache-Control', 'no-cache');
    res.headers.delete('ETag');
    res.headers.delete('Last-Modified');
    return res;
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

async function readBody(request) {
  const declared = Number(request.headers.get('Content-Length') || 0);
  if (declared > MAX_BODY_BYTES) return { tooLarge: true };
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) return { tooLarge: true };
  return { text };
}

async function handleContact(request, env) {
  if (request.method !== 'POST') return json(405, { error: 'method_not_allowed' });

  // Only the site's own pages may post here.
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return json(403, { error: 'forbidden' });

  if (!(request.headers.get('Content-Type') || '').includes('application/json')) {
    return json(415, { error: 'unsupported_media_type' });
  }

  // At most 3 submissions per minute from one IP (binding in wrangler.jsonc).
  if (env.CONTACT_LIMITER) {
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const { success } = await env.CONTACT_LIMITER.limit({ key: `contact:${ip}` });
    if (!success) return json(429, { error: 'rate_limited' });
  }

  const { text: raw, tooLarge } = await readBody(request);
  if (tooLarge) return json(413, { error: 'too_large' });

  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return json(400, { error: 'invalid_json' });
  }
  if (!body || typeof body !== 'object') return json(400, { error: 'invalid_json' });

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

// Logs what a CSP blocked (or would block): directive, blocked resource and
// page path only. No IP, no user agent.
async function handleCspReport(request) {
  if (request.method !== 'POST') return new Response(null, { status: 405 });
  const { text, tooLarge } = await readBody(request);
  if (tooLarge || !text) return new Response(null, { status: 204 });
  try {
    const data = JSON.parse(text);
    const reports = Array.isArray(data) ? data.map((r) => r.body || {}) : [data['csp-report'] || {}];
    for (const r of reports.slice(0, 10)) {
      const doc = r.documentURL || r['document-uri'] || '';
      console.log(JSON.stringify({
        type: 'csp_violation',
        directive: r.effectiveDirective || r['effective-directive'] || r['violated-directive'],
        blocked: r.blockedURL || r['blocked-uri'],
        page: doc ? new URL(doc).pathname : '',
        disposition: r.disposition || '',
        sample: (r.sample || r['script-sample'] || '').slice(0, 60),
      }));
    }
  } catch {
    // malformed report: ignore
  }
  return new Response(null, { status: 204 });
}
