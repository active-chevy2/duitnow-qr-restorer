'use strict';

/*
 * DuitNow QR Restorer: static file server and rating relay.
 * Uses only Node's built-in modules at runtime.
 */

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const PUBLIC_DIR = path.join(__dirname, 'public');
const WEBHOOK_URL = (process.env.DISCORD_RATING_WEBHOOK_URL || '').trim();
const TRUST_PROXY = process.env.TRUST_PROXY === 'true';
const EXTRA_ORIGINS = new Set(
  (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)
);

const MAX_BODY_BYTES = 4 * 1024;
const MAX_FEEDBACK_CHARS = 500;
const RATE_LIMIT = 5;                   // ratings per IP address
const RATE_WINDOW_MS = 60 * 60 * 1000;  // per hour
const rateBuckets = new Map();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.jpg': 'image/jpeg',
};

const NO_CACHE_PATHS = new Set(['sw.js', 'manifest.webmanifest', 'robots.txt', 'sitemap.xml']);

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(self), clipboard-read=(self), clipboard-write=(self)',
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self' 'wasm-unsafe-eval'",
    "style-src 'self'",
    "img-src 'self' data: blob:",
    "connect-src 'self'",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; '),
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, { ...SECURITY_HEADERS, ...headers });
  res.end(body);
}

function sendJson(res, status, data) {
  send(res, status, JSON.stringify(data), {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
}

function notFound(res) {
  send(res, 404, 'Not found', { 'Content-Type': 'text/plain; charset=utf-8' });
}

function clientIp(req) {
  if (TRUST_PROXY) {
    const forwarded = req.headers['x-forwarded-for'];
    if (typeof forwarded === 'string' && forwarded.length > 0) {
      return forwarded.split(',')[0].trim();
    }
  }
  return req.socket.remoteAddress || 'unknown';
}

function isRateLimited(ip) {
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || bucket.reset <= now) {
    rateBuckets.set(ip, { count: 1, reset: now + RATE_WINDOW_MS });
    return false;
  }
  bucket.count += 1;
  return bucket.count > RATE_LIMIT;
}

setInterval(() => {
  const now = Date.now();
  for (const [ip, bucket] of rateBuckets) {
    if (bucket.reset <= now) rateBuckets.delete(ip);
  }
}, RATE_WINDOW_MS).unref();

function isSameSiteOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return false;
  if (EXTRA_ORIGINS.has(origin)) return true;
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(new Error('too_large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function parseRating(input) {
  if (!input || typeof input !== 'object') return { error: 'invalid_body' };

  const value = input.value;
  if (!Number.isInteger(value) || value < 1 || value > 5) {
    return { error: 'invalid_value' };
  }

  let feedback = '';
  if (input.feedback !== undefined && input.feedback !== null) {
    if (typeof input.feedback !== 'string') return { error: 'invalid_feedback' };
    feedback = input.feedback.trim();
    if (feedback.length > MAX_FEEDBACK_CHARS) return { error: 'feedback_too_long' };
  }

  const locale = typeof input.locale === 'string' && /^[a-z]{2}$/.test(input.locale)
    ? input.locale
    : 'en';

  return { value, feedback, locale };
}

function buildDiscordPayload({ value, feedback, locale }) {
  const stars = '★'.repeat(value) + '☆'.repeat(5 - value);
  const lines = [`**Rating:** ${stars} (${value}/5)`, `**Locale:** \`${locale}\``];
  if (feedback) lines.push('', '**Feedback:**', feedback);
  return {
    embeds: [
      {
        title: 'DuitNow QR Restorer rating',
        description: lines.join('\n').slice(0, 4000),
        color: 0xec4899,
      },
    ],
  };
}

async function handleRating(req, res) {
  if (!WEBHOOK_URL) {
    return sendJson(res, 503, { ok: false, error: 'not_configured' });
  }
  if (!isSameSiteOrigin(req)) {
    return sendJson(res, 403, { ok: false, error: 'forbidden' });
  }
  if (isRateLimited(clientIp(req))) {
    return sendJson(res, 429, { ok: false, error: 'rate_limited' });
  }

  let body;
  try {
    body = JSON.parse(await readBody(req, MAX_BODY_BYTES));
  } catch (err) {
    const tooLarge = err && err.message === 'too_large';
    return sendJson(res, tooLarge ? 413 : 400, {
      ok: false,
      error: tooLarge ? 'too_large' : 'invalid_body',
    });
  }

  const parsed = parseRating(body);
  if (parsed.error) {
    return sendJson(res, 400, { ok: false, error: parsed.error });
  }

  try {
    const upstream = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(buildDiscordPayload(parsed)),
      signal: AbortSignal.timeout(8000),
    });
    if (!upstream.ok) {
      console.error('webhook responded with status', upstream.status);
      return sendJson(res, 502, { ok: false, error: 'upstream' });
    }
  } catch (err) {
    console.error('webhook request failed', err.name);
    return sendJson(res, 502, { ok: false, error: 'upstream' });
  }

  return sendJson(res, 200, { ok: true });
}

function serveStatic(req, res, pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return notFound(res);
  }
  if (decoded.includes('\0')) return notFound(res);

  const relative = decoded.endsWith('/') ? `${decoded}index.html` : decoded;
  const filePath = path.join(PUBLIC_DIR, path.normalize(relative));
  if (!filePath.startsWith(PUBLIC_DIR + path.sep)) return notFound(res);

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) return notFound(res);

    const ext = path.extname(filePath).toLowerCase();
    const webPath = path.relative(PUBLIC_DIR, filePath).split(path.sep).join('/');
    // The service worker and manifest must be revalidated, so updates reach installed apps.
    const revalidate = ext === '.html' || NO_CACHE_PATHS.has(webPath);
    res.writeHead(200, {
      ...SECURITY_HEADERS,
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Content-Length': stats.size,
      'Cache-Control': revalidate ? 'no-cache' : 'public, max-age=86400',
    });

    if (req.method === 'HEAD') return res.end();

    const stream = fs.createReadStream(filePath);
    stream.on('error', () => res.destroy());
    stream.pipe(res);
  });
}

const server = http.createServer((req, res) => {
  let pathname;
  try {
    pathname = new URL(req.url || '/', 'http://localhost').pathname;
  } catch {
    return send(res, 400, 'Bad request', { 'Content-Type': 'text/plain; charset=utf-8' });
  }

  if (pathname === '/healthz') {
    return send(res, 200, 'ok', { 'Content-Type': 'text/plain; charset=utf-8' });
  }

  if (pathname === '/ms') {
    return send(res, 301, '', { Location: '/ms/' });
  }

  if (pathname === '/api/rating') {
    if (req.method !== 'POST') {
      return sendJson(res, 405, { ok: false, error: 'method_not_allowed' });
    }
    handleRating(req, res).catch((err) => {
      console.error('rating handler error', err);
      if (!res.headersSent) sendJson(res, 500, { ok: false, error: 'server_error' });
    });
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return send(res, 405, 'Method not allowed', {
      Allow: 'GET, HEAD, POST',
      'Content-Type': 'text/plain; charset=utf-8',
    });
  }

  return serveStatic(req, res, pathname);
});

server.listen(PORT, HOST, () => {
  console.log(`DuitNow QR Restorer listening on http://${HOST}:${PORT}`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
