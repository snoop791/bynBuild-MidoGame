// Serverseitige Session (HMAC-signiert, HttpOnly-Cookie). Secret NUR als Netlify-Env (SESSION_SECRET).
import { createHmac, timingSafeEqual } from 'node:crypto';

const COOKIE = 'mgv_session';
const STATE_COOKIE = 'mgv_oauth_state';
const MAX_AGE = 8 * 60 * 60;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error('SESSION_SECRET fehlt oder zu kurz (mind. 32 Zeichen)');
  return s;
}
const b64url = (buf) => Buffer.from(buf).toString('base64url');

export function signSession(login) {
  const payload = b64url(JSON.stringify({ login, exp: Math.floor(Date.now() / 1000) + MAX_AGE }));
  const sig = b64url(createHmac('sha256', secret()).update(payload).digest());
  return payload + '.' + sig;
}

export function verifySession(token) {
  if (!token) return null;
  const parts = token.split('.');
  const payload = parts[0];
  const sig = parts[1];
  if (!payload || !sig) return null;
  let expected;
  try { expected = createHmac('sha256', secret()).update(payload).digest(); } catch { return null; }
  const given = Buffer.from(sig, 'base64url');
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data.login || !data.exp || data.exp < Math.floor(Date.now() / 1000)) return null;
    return String(data.login);
  } catch { return null; }
}

export function parseCookies(event) {
  const raw = (event.headers && (event.headers.cookie || event.headers.Cookie)) || '';
  const out = {};
  for (const part of raw.split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

export function getSessionLogin(event) {
  return verifySession(parseCookies(event)[COOKIE]);
}

export function sessionCookieHeader(login) {
  return COOKIE + '=' + signSession(login) + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=' + MAX_AGE;
}
export function clearCookieHeader() {
  return COOKIE + '=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0';
}
export function stateCookieHeader(state) {
  return STATE_COOKIE + '=' + state + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600';
}
export function clearStateCookieHeader() {
  return STATE_COOKIE + '=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0';
}
export function readStateCookie(event) {
  return parseCookies(event)[STATE_COOKIE];
}
