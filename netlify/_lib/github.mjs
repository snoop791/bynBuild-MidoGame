// GitHub-API-Zugriff ausschliesslich serverseitig (Netlify Env).
// Bevorzugt: GitHub App (Installation-Token, RS256-JWT). Fallback: fein granuliertter PAT (GITHUB_TOKEN, trotzdem nur serverseitig).
import { createSign } from 'node:crypto';

const API = 'https://api.github.com';
const owner = () => process.env.GITHUB_OWNER || '';
const repo = () => process.env.GITHUB_REPO || 'MidoGameVerse';
const branch = () => process.env.GITHUB_BRANCH || 'main';

let cached = null;

const b64url = (input) => Buffer.from(input).toString('base64url');

async function appInstallationToken() {
  const appId = process.env.GITHUB_APP_ID;
  const installationId = process.env.GITHUB_APP_INSTALLATION_ID;
  const pemRaw = process.env.GITHUB_APP_PRIVATE_KEY;
  if (!appId || !installationId || !pemRaw) throw new Error('GitHub App nicht konfiguriert (GITHUB_APP_ID/_INSTALLATION_ID/_PRIVATE_KEY)');
  if (cached && cached.expiresAt > Date.now() + 60000) return cached.token;
  const pem = pemRaw.includes('\\n') ? pemRaw.replace(/\\n/g, '\n') : pemRaw;
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payload = b64url(JSON.stringify({ iat: now - 60, exp: now + 540, iss: appId }));
  const unsigned = header + '.' + payload;
  const signer = createSign('RSA-SHA256');
  signer.update(unsigned);
  signer.end();
  const signature = b64url(signer.sign(pem));
  const jwt = unsigned + '.' + signature;
  const res = await fetch(API + '/app/installations/' + installationId + '/access_tokens', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + jwt, Accept: 'application/vnd.github+json', 'User-Agent': 'MidoGameVerse-Netlify' },
  });
  if (!res.ok) throw new Error('GitHub App Token fehlgeschlagen: ' + res.status + ' ' + (await res.text()));
  const data = await res.json();
  cached = { token: data.token, expiresAt: new Date(data.expires_at).getTime() };
  return cached.token;
}

export async function writeToken() {
  try { return await appInstallationToken(); }
  catch (e) {
    if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
    throw e;
  }
}

async function gh(path, init) {
  const token = init.token;
  const headers = Object.assign({}, init.headers || {}, {
    Authorization: 'Bearer ' + token,
    Accept: 'application/vnd.github+json',
    'User-Agent': 'MidoGameVerse-Netlify',
    'X-GitHub-Api-Version': '2022-11-28',
  });
  const rest = Object.assign({}, init);
  delete rest.token;
  rest.headers = headers;
  return fetch(API + path, rest);
}

export async function getFile(path) {
  if (!owner()) throw new Error('GITHUB_OWNER fehlt');
  const token = await writeToken();
  const res = await gh('/repos/' + owner() + '/' + repo() + '/contents/' + encodeURIComponent(path) + '?ref=' + branch(), { token, method: 'GET' });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('GitHub GET ' + path + ': ' + res.status);
  const data = await res.json();
  const text = Buffer.from(data.content, 'base64').toString('utf8');
  return { content: JSON.parse(text), sha: data.sha };
}

export async function putFile(path, content, message) {
  if (!owner()) throw new Error('GITHUB_OWNER fehlt');
  const token = await writeToken();
  const existing = await getFile(path).catch(() => null);
  const body = {
    message: message,
    content: Buffer.from(JSON.stringify(content, null, 2) + '\n', 'utf8').toString('base64'),
    branch: branch(),
  };
  if (existing && existing.sha) body.sha = existing.sha;
  const res = await gh('/repos/' + owner() + '/' + repo() + '/contents/' + encodeURIComponent(path), {
    token, method: 'PUT', body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error('GitHub PUT ' + path + ': ' + res.status + ' ' + (await res.text()));
  const data = await res.json();
  return (data.commit && data.commit.sha) || '';
}
