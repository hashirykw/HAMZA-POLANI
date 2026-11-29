/* Sir Hamza Ali Polani — service worker
   Pages: network first, cached copy when offline, offline.html as the last resort.
   Own files: served from cache, refreshed in the background.
   Libraries and fonts from CDNs: cached on first use (their URLs are versioned).
   Everything else (the AI checker API, WhatsApp, past-paper PDFs, YouTube) goes straight to the network. */
const VERSION = 'hma-6';
const CORE = ['./', 'index.html', 'offline.html', 'manifest.webmanifest', 'assets/img/hma-mark.webp', 'assets/fonts/im-fell-italic.woff2', 'assets/fonts/bodoni-moda.woff2', 'assets/fonts/instrument-sans.woff2',
  'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];
const CDN = /^https:\/\/(cdnjs\.cloudflare\.com|unpkg\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const timeout = (ms, p) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('timeout')), ms))]);

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      const cache = await caches.open(VERSION);
      try {
        const res = await timeout(5000, fetch(req));
        if (res.ok && url.origin === location.origin) cache.put(req, res.clone());
        return res;
      } catch (err) {
        return (await cache.match(req, { ignoreSearch: true })) || (await cache.match('./')) || cache.match('offline.html');
      }
    })());
    return;
  }

  if (url.origin === location.origin) {
    // code (css/js/json) is network-first so a deploy shows at once; images and fonts are cache-first
    const code = /\.(css|js|mjs|json)$/.test(url.pathname);
    e.respondWith((async () => {
      const cache = await caches.open(VERSION);
      if (code) {
        try { const res = await timeout(4000, fetch(req)); if (res.ok) cache.put(req, res.clone()); return res; }
        catch (err) { return (await cache.match(req)) || (await cache.match(req, { ignoreSearch: true })) || Response.error(); }
      }
      const hit = await cache.match(req);
      const fresh = fetch(req).then(res => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || fresh;
    })());
    return;
  }

  if (CDN.test(req.url)) {
    e.respondWith((async () => {
      const cache = await caches.open(VERSION);
      const hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
      return res;
    })());
  }
});
