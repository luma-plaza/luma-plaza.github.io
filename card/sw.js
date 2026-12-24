/* LUMA POKER — service worker: chơi được khi không có mạng.
 * Mã (html/js/css/json): lấy mạng trước, mất mạng thì dùng bản đã lưu (sửa code không bị kẹt bản cũ).
 * Ảnh, tiếng, phông: lấy bản đã lưu trước (nặng, ít đổi). Đổi BAN khi muốn xóa sạch bộ nhớ cũ. */
const BAN = 'lp-v206';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'kit/kit.css', 'game/game.css', 'game/rank.css', 'game/ban.css', 'game/plaza-bridge.css', 'game/rieng.css', 'privacy.html', 'xem.html', '../kit/xem.js', '../kit/live.css', 'sanh/vo.glb', 'img/sanh-cho.webp', 'img/man-cho.webp', 'img/mc-phinh-0.webp', 'img/mc-phinh-1.webp', 'img/mc-phinh-2.webp', 'img/bg-mini.webp', 'img/felt-nebula.webp', 'img/felt-marble.webp', 'img/felt-midnight.webp',
  'core/cards.js', 'core/table.js', 'core/equity.js', 'core/bot.js', 'core/coach.js', 'core/aitool.js', 'core/modes.js', 'core/hd.js', 'core/hu.js', 'core/luyen.js', 'core/tinhhuong.js', 'core/names.js', 'core/rank.js', 'core/nguoi.js', 'core/economy.js', 'core/tientrinh.js', 'core/sukien.js',
  'lang/en-ui.js', 'lang/en-dai.js', 'kit/sync.js', 'kit/kit.js', 'kit/account.js', 'game/fx.js', 'game/chi.js', 'game/nan.js', 'game/vao-vi.js', 'img/tay-chi.webp', 'img/dia-goc.webp', 'img/dia-trang.webp', 'img/dia-davu.webp', 'game/depth.js', 'game/rank.js', 'game/xem-lai.js', 'game/bao.js', 'game/nguoi-ban.js', 'game/extra.js', 'game/shop.js', 'game/extra2.js', 'game/mini.js', 'game/mini.css', 'game/skin.js', 'game/touch.js', 'game/hoso.js', 'game/nem.js', 'game/vang.js', 'game/thay.js', 'game/online.js', 'game/friends.js', 'game/chat.js', 'game/tinhhuong.js', 'game/pwa.js', 'game/rieng.js', 'game/sukien.js', 'game/sukien.css', 'game/sanh.js', 'game/sanh.css', 'game/man-cho.css', 'game/man-cho.js', 'core/do-nhanh.js', 'sanh/sanh.js', 'sanh/phong.js', 'game/app.js',
  'icons/icon-32.png', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png',
  'fonts/baloo2-var.woff2', 'fonts/bevietnam-Regular.woff2', 'fonts/bevietnam-SemiBold.woff2', 'fonts/bevietnam-Bold.woff2',
  'img/bg-casino.webp', 'img/bg-lobby.webp', 'img/bg-plaza.webp', 'img/dealer.webp', 'img/logo.webp', 'img/ai-tool.webp', 'img/chip.webp', 'img/gold.webp', 'img/gem.webp',
  'img/nu-banner.webp', 'img/nu-lounge.webp', 'img/nu-host.webp', 'img/banner-event.webp', 'img/card-sng.webp', 'img/ribbon.webp',
  'img/mini-slot.webp', 'img/mini-guess.webp', 'img/slot-bg.webp', 'img/slot-top.webp', 'img/guess-bg.webp', 'img/card-joker.webp',
  'img/room-c1.webp', 'img/room-c2.webp', 'img/room-c3.webp', 'img/room-c4.webp', 'img/room-c5.webp',
  'img/back-classic.webp', 'img/back-royal.webp', 'img/back-neon.webp', 'img/ni.webp', 'img/felt-velvet.webp', 'img/felt-emerald.webp', 'img/felt-onyx.webp',
  'img/i6-cards.webp', 'img/i6-shop.webp', 'img/i6-scroll.webp', 'img/i6-lobby.webp', 'img/i6-rank.webp', 'img/i6-mini.webp', 'img/i6-chest.webp',
  'img/i6-crown.webp', 'img/i6-gear.webp', 'img/i6-chat.webp', 'img/i6-gift.webp', 'img/i6-calendar.webp', 'img/i6-profile.webp', 'img/i6-history.webp',
  'img/av-p1.webp', 'img/av-p2.webp', 'img/av-p3.webp', 'img/av-p4.webp', 'img/av-hung.webp', 'img/av-vy.webp', 'img/av-khang.webp', 'img/av-phu.webp',
  'img/av-linh.webp', 'img/av-ba.webp', 'img/av-tuan.webp', 'img/av-mai.webp', 'img/av-long.webp', 'img/av-bin.webp',
  'img/sy3-cherry.webp', 'img/sy3-bell.webp', 'img/sy3-star.webp', 'img/sy3-seven.webp', 'img/sy3-diamond.webp', 'img/sy3-chip.webp', 'img/sy3-luma.webp', 'img/xeng-may.webp', 'img/xeng-nam.webp', 'img/doan-ban.webp',
  'img/throw-rose.webp', 'img/throw-tomato.webp', 'img/throw-egg.webp', 'img/throw-kiss.webp', 'img/throw-beer.webp', 'img/throw-champagne.webp', 'img/throw-bomb.webp', 'img/throw-cake.webp',
  'img/rk-20-s.webp', 'img/rk-19-s.webp', 'img/rk-18-s.webp', 'img/rk-17-s.webp', 'img/rk-16-s.webp', 'img/rk-15-s.webp', 'img/rk-14-s.webp', 'img/rk-13-s.webp', 'img/rk-12-s.webp', 'img/rk-11-s.webp', 'img/rk-10-s.webp', 'img/rk-9-s.webp', 'img/rk-8-s.webp', 'img/rk-7-s.webp', 'img/rk-6-s.webp', 'img/rk-5-s.webp', 'img/rk-4-s.webp', 'img/rk-3-s.webp', 'img/rk-2-s.webp', 'img/rk-1-s.webp', 'img/rk-nho-0.webp', 'img/rk-nho-1.webp', 'img/rk-nho-2.webp', 'img/rk-nho-3.webp', 'img/rk-nho-4.webp', 'img/rk-ruong-1-dong.webp', 'img/rk-ruong-1-mo.webp', 'img/rk-ruong-2-dong.webp', 'img/rk-ruong-2-mo.webp', 'img/rk-ruong-3-dong.webp', 'img/rk-ruong-3-mo.webp', 'img/rk-buc.webp', 'img/rk-hao.webp', 'img/rk-len.webp', 'img/rk-giu.webp', 'img/rk-tut.webp', 'img/bg-rank.webp', 'img/bg-rank-tk.webp'];
self.addEventListener('install', e => { e.waitUntil(caches.open(BAN).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
// Plaza (lpz-v…) và Card (lp-v…) chung một địa chỉ web nên chung chỗ lưu: chỉ dọn bản cũ của mình; đọc kho của mình trước, mất mạng mới mượn kho bên kia (Card dùng chung kit/)
// Chỉ lúc cài mới được tạo kho. caches.open tự tạo kho nếu thiếu: bản cũ còn trả lời vài yêu cầu sau khi bản mới đã dọn thì sẽ sót lại một kho rỗng
const tim = (r, o) => caches.match(r, Object.assign({ cacheName: BAN }, o)), muon = r => tim(r, { ignoreSearch: true }).then(h => h || caches.match(r, { ignoreSearch: true })).then(h => h || Response.error());
// mở trang thì dọn kho của các bản CŨ HƠN; kho số lớn hơn là bản mới đang cài, không được đụng
const so = k => +((/^lp-v(\d+)$/.exec(k) || [])[1] || NaN), don = () => caches.keys().then(ks => Promise.all(ks.filter(k => so(k) < so(BAN)).map(k => caches.delete(k)))).catch(() => {});
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== BAN && !k.startsWith('lpz-v')).map(k => caches.delete(k)))).then(() => self.clients.claim())); setTimeout(don, 4000); });      // dọn thêm một lượt: bản cũ có thể vừa kịp mở lại kho đúng lúc bị xóa
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/api/')) return;
  const code = /\.(html|js|css|json|webmanifest)$/.test(u.pathname) || u.pathname.endsWith('/');
  const put = res => { if (res && res.ok && res.type === 'basic') { const c = res.clone(); caches.has(BAN).then(y => y && caches.open(BAN).then(x => x.put(r, c))).catch(() => {}); } return res; };
  if (r.mode === 'navigate') e.waitUntil(don());
  if (code) e.respondWith(fetch(r).then(put).catch(() => muon(r)));
  else e.respondWith(tim(r).then(hit => hit || fetch(r).then(put).catch(() => muon(r))));
});
