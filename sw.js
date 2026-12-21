/* LUMA PLAZA — service worker cơ bản (mạng trước cho mã, bộ nhớ đệm trước cho ảnh/phông). */
const BAN = 'lpz-v10';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'kit/kit.css', 'plaza/plaza.css', 'core/plaza.js', 'plaza/plaza.js',
  'fonts/baloo2-var.woff2', 'fonts/bevietnam-Regular.woff2', 'fonts/bevietnam-SemiBold.woff2', 'fonts/bevietnam-Bold.woff2',
  'img/bg-plaza.webp', 'img/bg-lobby.webp', 'img/bg-casino.webp', 'img/nu-banner.webp', 'img/nu-lounge.webp', 'img/nu-host.webp',
  'img/logo.webp', 'img/chip.webp', 'img/gold.webp', 'img/av-p1.webp',
  'img/zone-farm.webp', 'img/zone-arena.webp', 'img/zone-adventure.webp',
  'img/i6-chest.webp', 'img/i6-calendar.webp', 'img/i6-gift.webp', 'img/i6-gear.webp', 'img/i6-profile.webp', 'img/i6-lobby.webp', 'img/i6-crown.webp'];
self.addEventListener('install', e => { e.waitUntil(caches.open(BAN).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== BAN).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  const code = /\.(html|js|css|json|webmanifest)$/.test(u.pathname) || u.pathname.endsWith('/');
  const put = res => { if (res && res.ok && res.type === 'basic') { const c = res.clone(); caches.open(BAN).then(x => x.put(r, c)); } return res; };
  if (code) e.respondWith(fetch(r).then(put).catch(() => caches.match(r, { ignoreSearch: true })));
  else e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(put)));
});
