/* Service Worker زیسان — همیشه نسخه تازه را می‌گیرد و کش قدیمی را پاک می‌کند */
const CACHE = 'zisun-__VERSION__';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

const isCode = request =>
  request.mode === 'navigate' || ['document', 'script', 'style'].includes(request.destination);

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== location.origin) return;
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // فایل نسخه هرگز کش نشود
  if (url.pathname.endsWith('/version.txt')) {
    event.respondWith(fetch(request, { cache: 'no-store' }));
    return;
  }

  if (isCode(request)) {
    // شبکه اول: HTML/CSS/JS همیشه تازه باشند، کش فقط برای حالت آفلاین
    event.respondWith((async () => {
      try {
        const fresh = await fetch(request, { cache: 'no-store' });
        if (fresh && fresh.ok) {
          const cache = await caches.open(CACHE);
          cache.put(request, fresh.clone());
        }
        return fresh;
      } catch (err) {
        const cached = await caches.match(request);
        if (cached) return cached;
        throw err;
      }
    })());
    return;
  }

  // تصاویر و فونت‌ها: ابتدا کش (سریع)، و اگر نبود از شبکه
  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    const fresh = await fetch(request);
    if (fresh && fresh.ok) {
      const cache = await caches.open(CACHE);
      cache.put(request, fresh.clone());
    }
    return fresh;
  })());
});
