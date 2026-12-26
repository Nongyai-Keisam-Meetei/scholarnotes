// Google Drive access with the app owner's credentials. Server-only.
const APP_TAG = 'scholar-notes';
const FILES = 'https://www.googleapis.com/drive/v3/files';

let cached: { token: string; expires: number } | undefined;

function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set. See "File uploads" in README.md.`);
  return value;
}

async function accessToken(): Promise<string> {
  if (cached && cached.expires > Date.now() + 60_000) return cached.token;
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      client_id: env('GOOGLE_CLIENT_ID'),
      client_secret: env('GOOGLE_CLIENT_SECRET'),
      refresh_token: env('GOOGLE_REFRESH_TOKEN'),
      grant_type: 'refresh_token',
    }),
  });
  if (!res.ok) throw new Error(`Google token refresh failed (${res.status}): ${await res.text()}`);
  const body = (await res.json()) as { access_token: string; expires_in: number };
  cached = { token: body.access_token, expires: Date.now() + body.expires_in * 1000 };
  return body.access_token;
}

async function auth() {
  return { Authorization: `Bearer ${await accessToken()}` };
}

/**
 * Opens a one-file upload session. The browser sends the bytes to the returned URL itself,
 * so they never pass through our server. `origin` is what makes Google allow that via CORS.
 */
export async function driveStartUpload(
  file: { name: string; size: number; mimeType: string },
  uploaderId: string,
  origin: string
): Promise<string> {
  const res = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id',
    {
      method: 'POST',
      headers: {
        ...(await auth()),
        origin,
        'content-type': 'application/json; charset=UTF-8',
        'X-Upload-Content-Type': file.mimeType,
        'X-Upload-Content-Length': String(file.size),
      },
      body: JSON.stringify({
        name: file.name,
        parents: [env('GOOGLE_DRIVE_FOLDER_ID')],
        appProperties: { app: APP_TAG, uploader: uploaderId },
      }),
    }
  );
  const location = res.headers.get('location');
  if (!res.ok || !location) throw new Error(`Drive upload failed to start (${res.status}): ${await res.text()}`);
  return location;
}

/** The file's tags, or null if it is gone. */
export async function driveFileInfo(id: string) {
  if (!/^[\w-]+$/.test(id)) return null;
  const res = await fetch(`${FILES}/${id}?fields=name,size,trashed,appProperties`, { headers: await auth() });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Drive lookup failed (${res.status}): ${await res.text()}`);
  const body = (await res.json()) as { name?: string; size?: string; trashed?: boolean; appProperties?: { app?: string; uploader?: string } };
  if (body.trashed) return null;
  return {
    name: body.name ?? '',
    size: Number(body.size ?? 0),
    ours: body.appProperties?.app === APP_TAG,
    uploader: body.appProperties?.uploader,
  };
}

/**
 * Lets anyone who has the link view the file, which Drive's own viewer needs: uploads are
 * otherwise private to the account that owns the folder. Safe to call more than once.
 */
export async function driveShareByLink(id: string): Promise<void> {
  const res = await fetch(`${FILES}/${id}/permissions`, {
    method: 'POST',
    headers: { ...(await auth()), 'content-type': 'application/json' },
    body: JSON.stringify({ role: 'reader', type: 'anyone' }),
  });
  if (!res.ok) throw new Error(`Drive sharing failed (${res.status}): ${await res.text()}`);
}

export async function driveDownload(id: string, start: number, end: number): Promise<ArrayBuffer> {
  const res = await fetch(`${FILES}/${id}?alt=media`, {
    headers: { ...(await auth()), range: `bytes=${start}-${end}` },
  });
  if (res.status !== 206 && !(res.ok && start === 0)) throw new Error(`Drive download failed (${res.status}): ${await res.text()}`);
  return res.arrayBuffer();
}

export async function driveDelete(id: string): Promise<void> {
  const res = await fetch(`${FILES}/${id}`, { method: 'DELETE', headers: await auth() });
  if (!res.ok && res.status !== 404) throw new Error(`Drive delete failed (${res.status}): ${await res.text()}`);
}
