/* LUMA PLAZA — service worker cơ bản (mạng trước cho mã, dự phòng bộ nhớ đệm). */
const BAN = 'lpz-v1';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'kit/kit.css', 'plaza/plaza.css', 'core/plaza.js', 'plaza/plaza.js',
  'fonts/bevietnam-Regular.woff2', 'fonts/bevietnam-SemiBold.woff2', 'fonts/bevietnam-Bold.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(BAN).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== BAN).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  const put = res => { if (res && res.ok && res.type === 'basic') { const c = res.clone(); caches.open(BAN).then(x => x.put(r, c)); } return res; };
  e.respondWith(fetch(r).then(put).catch(() => caches.match(r, { ignoreSearch: true })));
});
