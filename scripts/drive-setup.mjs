// One-time: signs you in to Google, creates the "Scholar Notes" folder and saves the credentials to .env
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { randomBytes, createHash } from 'node:crypto';

const read = () => readFileSync('.env', 'utf8');
const get = (name) =>
  read().match(new RegExp(`^${name}=(.*)$`, 'm'))?.[1].trim().replace(/^["']|["']$/g, '') || '';
const set = (name, value) => {
  const s = read();
  const line = `${name}=${value}`;
  const re = new RegExp(`^${name}=.*$`, 'm');
  writeFileSync('.env', re.test(s) ? s.replace(re, () => line) : `${s.trimEnd()}\n${line}\n`);
};

const id = get('GOOGLE_CLIENT_ID');
const secret = get('GOOGLE_CLIENT_SECRET');
if (!id || !secret) {
  console.error('Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env first.');
  process.exit(1);
}

const state = randomBytes(16).toString('hex');
const verifier = randomBytes(32).toString('base64url');
const server = createServer();
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const redirect = `http://127.0.0.1:${server.address().port}`;

const url = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
  client_id: id, redirect_uri: redirect, response_type: 'code',
  scope: 'https://www.googleapis.com/auth/drive.file',
  access_type: 'offline', prompt: 'consent', state,
  code_challenge: createHash('sha256').update(verifier).digest('base64url'),
  code_challenge_method: 'S256',
});
console.log('\nOpen this link in your browser and sign in with the Google account that will store the files:\n\n' + url + '\n');

const code = await new Promise((resolve, reject) => {
  server.on('request', (req, res) => {
    const q = new URL(req.url, redirect).searchParams;
    if (q.get('state') !== state) return res.writeHead(400).end();
    res.end('Done. You can close this tab and go back to the terminal.');
    q.get('code') ? resolve(q.get('code')) : reject(new Error(q.get('error') || 'No code returned'));
  });
});
server.close();

const post = async (url, init) => {
  const res = await fetch(url, { method: 'POST', ...init });
  if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
  return res.json();
};
const tokens = await post('https://oauth2.googleapis.com/token', {
  body: new URLSearchParams({
    client_id: id, client_secret: secret, code, code_verifier: verifier,
    redirect_uri: redirect, grant_type: 'authorization_code',
  }),
});
set('GOOGLE_REFRESH_TOKEN', tokens.refresh_token);

if (!get('GOOGLE_DRIVE_FOLDER_ID')) {
  const folder = await post('https://www.googleapis.com/drive/v3/files?fields=id', {
    headers: { Authorization: `Bearer ${tokens.access_token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'Scholar Notes', mimeType: 'application/vnd.google-apps.folder' }),
  });
  set('GOOGLE_DRIVE_FOLDER_ID', folder.id);
}
console.log('All set. Credentials saved to .env. Restart `npm run dev`.');
