// GitHub OAuth (serverseitig) + Admin-Allowlist + Session-Cookie.
// Env (Netlify, NIE im Repo): GITHUB_OAUTH_CLIENT_ID, GITHUB_OAUTH_CLIENT_SECRET, SESSION_SECRET, ADMIN_GITHUB_LOGINS (Komma-Liste)
import { randomBytes } from 'node:crypto';
import { clearCookieHeader, clearStateCookieHeader, getSessionLogin, readStateCookie, sessionCookieHeader, stateCookieHeader } from '../_lib/session.mjs';

function json(statusCode, obj, extraHeaders) {
  return { statusCode, headers: Object.assign({ 'Content-Type': 'application/json' }, extraHeaders || {}), body: JSON.stringify(obj) };
}
function redirect(location, headers) {
  return { statusCode: 302, headers: Object.assign({ Location: location }, headers || {}), body: '' };
}
function originOf(event) {
  const proto = (event.headers && event.headers['x-forwarded-proto']) || 'https';
  const host = (event.headers && event.headers.host) || '';
  return proto + '://' + host;
}
function configured() {
  return Boolean(process.env.GITHUB_OAUTH_CLIENT_ID && process.env.GITHUB_OAUTH_CLIENT_SECRET && process.env.SESSION_SECRET);
}

export async function handler(event) {
  const params = event.queryStringParameters || {};
  const action = params.action || 'me';
  if (!configured()) return json(503, { error: 'GitHub-OAuth nicht konfiguriert. Siehe CONFIGURATION.md.', configured: false });
  try {
    if (action === 'me') {
      const login = getSessionLogin(event);
      return login ? json(200, { login }) : json(401, { error: 'Nicht angemeldet' });
    }
    if (action === 'logout') {
      return redirect('/admin', { 'Set-Cookie': clearCookieHeader() + ', ' + clearStateCookieHeader() });
    }
    if (action === 'login') {
      const state = randomBytes(24).toString('hex');
      const qs = new URLSearchParams({
        client_id: process.env.GITHUB_OAUTH_CLIENT_ID,
        redirect_uri: originOf(event) + '/.netlify/functions/github-auth?action=callback',
        scope: 'read:user',
        state: state,
        allow_signup: 'false',
      });
      return redirect('https://github.com/login/oauth/authorize?' + qs.toString(), { 'Set-Cookie': stateCookieHeader(state) });
    }
    if (action === 'callback') {
      const expected = readStateCookie(event);
      if (!params.code || !expected || params.state !== expected) return json(400, { error: 'Ungueltiger OAuth-State' });
      const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: process.env.GITHUB_OAUTH_CLIENT_ID,
          client_secret: process.env.GITHUB_OAUTH_CLIENT_SECRET,
          code: params.code,
          redirect_uri: originOf(event) + '/.netlify/functions/github-auth?action=callback',
        }),
      });
      const tokenData = await tokenRes.json();
      if (!tokenData.access_token) return json(401, { error: 'Code-Austausch fehlgeschlagen' });
      const userRes = await fetch('https://api.github.com/user', { headers: { Authorization: 'Bearer ' + tokenData.access_token, 'User-Agent': 'MidoGameVerse-Netlify' } });
      if (!userRes.ok) return json(401, { error: 'GitHub-User nicht ladbar' });
      const user = await userRes.json();
      const allow = (process.env.ADMIN_GITHUB_LOGINS || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
      if (!allow.length || allow.indexOf(String(user.login).toLowerCase()) === -1) {
        return json(403, { error: 'GitHub-Account @' + user.login + ' ist nicht in ADMIN_GITHUB_LOGINS (Allowlist).' });
      }
      return redirect('/admin', { 'Set-Cookie': sessionCookieHeader(String(user.login)) + ', ' + clearStateCookieHeader() });
    }
    return json(400, { error: 'Unbekannte Aktion' });
  } catch (e) {
    return json(500, { error: (e && e.message) || 'Serverfehler' });
  }
}
