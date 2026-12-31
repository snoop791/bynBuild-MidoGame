// Geschuetzter Schreibzugriff auf data/*.json via GitHub App (serverseitig).
// POST {path, content, message} / GET ?path=data/games.json — nur Allowlist-Pfade, nur mit gueltiger Session.
import { getSessionLogin } from '../_lib/session.mjs';
import { getFile, putFile } from '../_lib/github.mjs';

const ALLOWED = new Set([
  'data/games.json', 'data/settings.json', 'data/homepage.json', 'data/categories.json', 'data/translations.json',
]);
const MAX_BYTES = 2 * 1024 * 1024;
const json = (statusCode, obj) => ({ statusCode, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(obj) });

export async function handler(event) {
  const login = getSessionLogin(event);
  if (!login) return json(401, { error: 'Nicht angemeldet (Admin-Session erforderlich)' });
  try {
    if (event.httpMethod === 'GET') {
      const path = ((event.queryStringParameters || {}).path) || '';
      if (!ALLOWED.has(path)) return json(400, { error: 'Pfad nicht erlaubt' });
      const file = await getFile(path);
      if (!file) return json(404, { error: 'Datei nicht gefunden' });
      return json(200, file.content);
    }
    if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });
    const body = JSON.parse(event.body || '{}');
    const path = String(body.path || '');
    if (!ALLOWED.has(path)) return json(400, { error: 'Pfad nicht erlaubt: ' + path });
    if (body.content === undefined) return json(400, { error: 'content fehlt' });
    const serialized = JSON.stringify(body.content);
    if (Buffer.byteLength(serialized, 'utf8') > MAX_BYTES) return json(413, { error: 'Datei zu gross (max. 2 MB)' });
    const message = String(body.message || ('Admin-Update ' + path)).slice(0, 200);
    const sha = await putFile(path, body.content, message);
    return json(200, { ok: true, commit: sha, by: login });
  } catch (e) {
    return json(500, { error: (e && e.message) || 'Serverfehler' });
  }
}
