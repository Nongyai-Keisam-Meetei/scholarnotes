// Service worker: keeps the app's own files for offline use, and shows push notifications.
// Student data is never cached here.
const CACHE = 'scholar-app-v1';
const PAGES = ['/', '/subject-notes', '/calendar', '/notice-board', '/profile', '/syllabus'];
const ICONS = ['/icon-192.png', '/manifest.webmanifest'];
const FONTS = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];

function isAppFile(url) {
  if (FONTS.includes(url.origin)) return true;
  return url.origin === self.location.origin && (url.pathname.startsWith('/assets/') || ICONS.includes(url.pathname));
}

async function save(key, response) {
  const cache = await caches.open(CACHE);
  await cache.put(key, response);
}

// Downloads every app file listed by the build. Files already saved are skipped, and files
// from older builds are removed only once all the new ones have arrived.
async function sync() {
  const listed = await fetch('/asset-list.json', { cache: 'no-store' });
  if (!listed.ok) return;
  const files = await listed.json();
  const cache = await caches.open(CACHE);
  const saved = new Set((await cache.keys()).map((k) => new URL(k.url).pathname));
  const missing = files.filter((path) => !saved.has(path));
  const results = await Promise.allSettled(missing.map((path) => cache.add(path)));
  const complete = results.every((r) => r.status === 'fulfilled');
  // A new build also means new page HTML.
  await Promise.allSettled(
    [...PAGES, ...ICONS]
      .filter((path) => missing.length > 0 || !saved.has(path))
      .map((path) => cache.add(path))
  );
  if (!complete) return;
  const keep = new Set(files);
  const old = (await cache.keys()).filter((k) => {
    const { pathname } = new URL(k.url);
    return pathname.startsWith('/assets/') && !keep.has(pathname);
  });
  await Promise.all(old.map((k) => cache.delete(k)));
}

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE).then((cache) => Promise.allSettled([...PAGES, ...ICONS].map((path) => cache.add(path))))
  );
});
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // Pages: a saved copy opens at once and is renewed in the background; without one, the network.
  if (request.mode === 'navigate' && url.origin === self.location.origin) {
    const fresh = fetch(request).then((response) => {
      if (response.ok && !response.redirected && PAGES.includes(url.pathname)) {
        event.waitUntil(save(url.pathname, response.clone()));
      }
      return response;
    });
    event.waitUntil(fresh.catch(() => {}));
    event.respondWith(
      (async () => {
        const saved = PAGES.includes(url.pathname) && (await caches.match(url.pathname));
        if (saved) return saved;
        return fresh.catch(async () => (await caches.match('/')) || Response.error());
      })()
    );
    return;
  }

  // Scripts, styles and fonts never change under the same name, so the saved copy is used first.
  if (isAppFile(url)) {
    event.respondWith(
      caches.match(request).then(
        (hit) =>
          hit ||
          fetch(request).then((response) => {
            if (response.ok) event.waitUntil(save(request, response.clone()));
            return response;
          })
      )
    );
  }
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'sync') return event.waitUntil(sync());
  if (event.data?.type !== 'cache' || !Array.isArray(event.data.urls)) return;
  event.waitUntil(
    Promise.allSettled(
      event.data.urls
        .filter((url) => isAppFile(new URL(url, self.location.origin)))
        .map(async (url) => {
          if (await caches.match(url)) return;
          const response = await fetch(url);
          if (response.ok) await save(url, response);
        })
    )
  );
});

self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data?.json() ?? {};
  } catch {
    data = { body: event.data?.text() };
  }
  event.waitUntil(
    self.registration.showNotification(data.title || 'Scholar Notes', {
      body: data.body || '',
      icon: '/icon-192.png',
      tag: data.tag,
      data: { url: data.url || '/', session: data.session },
      // Only a class reminder has buttons. Browsers without them still show the notification.
      actions: data.session && !data.session.endsWith('|before')
        ? [
            { action: 'attended', title: 'Attended' },
            { action: 'not-held', title: 'Class didn’t happen' },
          ]
        : [],
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || '/', self.location.origin);
  const session = event.notification.data?.session;
  // The app applies the button that was pressed once it has the student's data.
  if (event.action && session) {
    url.searchParams.set('mark', event.action);
    url.searchParams.set('session', session);
  }
  // Only ever open pages of this site.
  if (url.origin !== self.location.origin) return;
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const open = windows.find((client) => 'navigate' in client);
      if (open) {
        try {
          await open.focus();
          await open.navigate(url.href);
          return;
        } catch {
          // A tab this worker doesn't control can't be navigated: open a new one instead.
        }
      }
      await self.clients.openWindow(url.href);
    })()
  );
});
