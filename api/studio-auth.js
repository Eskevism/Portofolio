const crypto = require('crypto');

const COOKIE_NAME = 'dkv_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24; // 24 jam

function sha256Buffer(value) {
  return crypto.createHash('sha256').update(String(value)).digest();
}

function safeEqual(a, b) {
  return crypto.timingSafeEqual(sha256Buffer(a), sha256Buffer(b));
}

function signToken(payload, secret) {
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token, secret) {
  if (!token || !token.includes('.')) return false;
  const [encoded, sig] = token.split('.');
  const expectedSig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  if (!safeEqual(sig, expectedSig)) return false;

  try {
    const data = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    return typeof data.exp === 'number' && data.exp > Date.now();
  } catch {
    return false;
  }
}

function parseCookies(cookieHeader = '') {
  const out = {};
  cookieHeader.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx === -1) return;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  });
  return out;
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  try {
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  const adminPassword = process.env.ADMIN_PASSWORD;
  const sessionSecret = process.env.SESSION_SECRET || adminPassword || '';
  const isHttps = req.headers['x-forwarded-proto'] === 'https';

  // Jika ADMIN_PASSWORD belum diset di Vercel, kunci total Studio Editor di server publik
  if (!adminPassword) {
    if (req.method === 'GET') {
      res.statusCode = 200;
      res.end(JSON.stringify({ mode: 'disabled', authenticated: false }));
      return;
    }
    res.statusCode = 403;
    res.end(
      JSON.stringify({
        mode: 'disabled',
        authenticated: false,
        error: 'Studio Editor is locked on public servers. Set ADMIN_PASSWORD in Vercel Environment Variables.',
      }),
    );
    return;
  }

  if (req.method === 'GET') {
    const cookies = parseCookies(req.headers.cookie);
    const authenticated = verifyToken(cookies[COOKIE_NAME], sessionSecret);
    res.statusCode = 200;
    res.end(JSON.stringify({ mode: 'password', authenticated }));
    return;
  }

  if (req.method === 'POST') {
    const body = await readJsonBody(req);
    const submitted = typeof body.password === 'string' ? body.password : '';

    if (!submitted || !safeEqual(submitted, adminPassword)) {
      res.statusCode = 401;
      res.end(JSON.stringify({ authenticated: false, error: 'Incorrect admin password.' }));
      return;
    }

    const token = signToken(
      { role: 'admin', exp: Date.now() + SESSION_TTL_SECONDS * 1000 },
      sessionSecret,
    );
    const cookieParts = [
      `${COOKIE_NAME}=${encodeURIComponent(token)}`,
      'HttpOnly',
      'Path=/',
      'SameSite=Strict',
      `Max-Age=${SESSION_TTL_SECONDS}`,
    ];
    if (isHttps) cookieParts.push('Secure');

    res.setHeader('Set-Cookie', cookieParts.join('; '));
    res.statusCode = 200;
    res.end(JSON.stringify({ authenticated: true }));
    return;
  }

  if (req.method === 'DELETE') {
    const cookieParts = [
      `${COOKIE_NAME}=`,
      'HttpOnly',
      'Path=/',
      'SameSite=Strict',
      'Max-Age=0',
    ];
    if (isHttps) cookieParts.push('Secure');
    res.setHeader('Set-Cookie', cookieParts.join('; '));
    res.statusCode = 200;
    res.end(JSON.stringify({ authenticated: false }));
    return;
  }

  res.statusCode = 405;
  res.end(JSON.stringify({ error: 'Method not allowed' }));
};
