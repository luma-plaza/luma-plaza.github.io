/* LUMA POKER — service worker: chơi được khi không có mạng.
 * Mã (html/js/css/json): lấy mạng trước, mất mạng thì dùng bản đã lưu (sửa code không bị kẹt bản cũ).
 * Ảnh, tiếng, phông: lấy bản đã lưu trước (nặng, ít đổi). Đổi BAN khi muốn xóa sạch bộ nhớ cũ. */
const BAN = 'lp-v52';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'kit/kit.css', 'game/game.css', 'game/plaza-bridge.css',
  'core/cards.js', 'core/table.js', 'core/equity.js', 'core/bot.js', 'core/coach.js', 'core/aitool.js', 'core/modes.js', 'core/names.js', 'core/economy.js',
  'kit/sync.js', 'kit/kit.js', 'kit/account.js', 'game/fx.js', 'game/depth.js', 'game/extra.js', 'game/extra2.js', 'game/skin.js', 'game/touch.js', 'game/hoso.js', 'game/nem.js', 'game/vang.js', 'game/thay.js', 'game/online.js', 'game/friends.js', 'game/pwa.js', 'game/app.js',
  'img/bg-casino.webp', 'img/dealer.webp', 'img/logo.webp', 'img/chip.webp', 'img/gold.webp', 'img/gem.webp', 'icons/icon-192.png', 'fonts/baloo2-var.woff2', 'fonts/bevietnam-Bold.woff2', 'fonts/bevietnam-Regular.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(BAN).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== BAN).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/api/')) return;
  const code = /\.(html|js|css|json|webmanifest)$/.test(u.pathname) || u.pathname.endsWith('/');
  const put = res => { if (res && res.ok && res.type === 'basic') { const c = res.clone(); caches.open(BAN).then(x => x.put(r, c)); } return res; };
  if (code) e.respondWith(fetch(r).then(put).catch(() => caches.match(r, { ignoreSearch: true })));
  else e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(put)));
});
