const crypto = require('crypto');

const SECRET = process.env.SESSION_SECRET || 'dev-only-insecure-secret';

function sign(payloadObj) {
  const payload = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verify(token) {
  if (!token) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expected = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

function getCookie(req, name) {
  const header = req.headers.cookie;
  if (!header) return null;
  const match = header.split(';').map((p) => p.trim()).find((p) => p.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split('=').slice(1).join('=')) : null;
}

function setSessionCookie(res, data) {
  const token = sign(data);
  res.setHeader(
    'Set-Cookie',
    `fx_session=${encodeURIComponent(token)}; HttpOnly; Path=/; Max-Age=${60 * 60 * 24 * 30}; SameSite=Lax; Secure`
  );
}

function clearSessionCookie(res) {
  res.setHeader('Set-Cookie', 'fx_session=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax; Secure');
}

function readSession(req) {
  return verify(getCookie(req, 'fx_session'));
}

module.exports = { setSessionCookie, clearSessionCookie, readSession };
