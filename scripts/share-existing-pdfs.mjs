// One-off: lets anyone with the link view the PDFs this app has already uploaded, so that View
// can open them in Google Drive immediately. Safe to run again.
//   node --env-file=.env scripts/share-existing-pdfs.mjs
const FILES = 'https://www.googleapis.com/drive/v3/files';

function env(name) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set in .env`);
  return value;
}

async function json(res, what) {
  if (!res.ok) throw new Error(`${what} failed (${res.status}): ${await res.text()}`);
  return res.json();
}

const { access_token } = await json(
  await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      client_id: env('GOOGLE_CLIENT_ID'),
      client_secret: env('GOOGLE_CLIENT_SECRET'),
      refresh_token: env('GOOGLE_REFRESH_TOKEN'),
      grant_type: 'refresh_token',
    }),
  }),
  'Signing in to Google',
);
const headers = { Authorization: `Bearer ${access_token}` };

let shared = 0;
let failed = 0;
let pageToken = '';
do {
  // Only files tagged by this app: nothing else in the Drive account is touched.
  const query = new URLSearchParams({
    q: "appProperties has { key='app' and value='scholar-notes' } and trashed=false",
    fields: 'nextPageToken,files(id,name)',
    pageSize: '1000',
    ...(pageToken && { pageToken }),
  });
  const page = await json(await fetch(`${FILES}?${query}`, { headers }), 'Listing files');
  for (const file of page.files.filter((f) => /\.pdf$/i.test(f.name))) {
    const res = await fetch(`${FILES}/${file.id}/permissions`, {
      method: 'POST',
      headers: { ...headers, 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'reader', type: 'anyone' }),
    });
    if (res.ok) shared++;
    else {
      failed++;
      console.error(`Couldn't share ${file.name} (${res.status}): ${await res.text()}`);
    }
  }
  pageToken = page.nextPageToken ?? '';
} while (pageToken);

console.log(`Shared ${shared} PDF(s)${failed ? `, ${failed} failed` : ''}.`);
