/* LUMA WORLD — service worker cơ bản (mạng trước cho mã, bộ nhớ đệm trước cho ảnh/phông). */
const BAN = 'lpz-v400';
const CORE = ['./', 'index.html', 'sanh3d/index.html', 'sanh3d/sanh3d.js', 'sanh3d/phong.js', 'sanh3d/do-vat.js', 'sanh3d/be-canh.js', 'sanh3d/bien-hieu.js', 'sanh3d/thu.js', 'vendor/three.module.min.js', 'vendor/three.core.min.js', 'vendor/addons/loaders/GLTFLoader.js', 'vendor/addons/utils/BufferGeometryUtils.js', 'sanh3d/room/room.glb', 'sanh3d/img/mat-tien-2.webp', 'swim/index.html', 'swim/core/swim.js', 'swim/core/dua.js', 'swim/core/man.js', 'swim/game/dua.js', 'swim/game/man.js', 'swim/img/cd-xa.webp', 'swim/img/cd-dua.webp', 'swim/img/cd-nr.webp', 'swim/img/cd-ngay.webp', 'swim/img/cd-man.webp', 'swim/img/cd-san.webp', 'swim/game/swim.js', 'swim/game/xem.js', 'swim/game/chung.js', 'swim/game/do.js', 'swim/game/moc-ban.js', 'swim/game/nuoc.js', 'swim/game/ca-loai.js', 'fish/sprites/hd/guppy-normal.webp', 'swim/game/mo-hinh.js', 'swim/game/canh.js', 'swim/game/vat.js', 'swim/game/duong.js', 'swim/game/ca.js', 'swim/game/hieu-ung.js', 'swim/game/giao-dien.js', 'swim/game/dieu-khien.js', 'swim/game/sound.js', 'swim/audio/tieng.js', 'swim/audio/tieng.m4a', 'swim/game/swim.css', 'swim/models/the-gioi.glb', 'swim/models/bien-sau.glb', 'swim/models/road.glb', 'swim/img/road_bake.webp', 'swim/img/road_bake_sd.webp', 'swim/img/road_detail.webp', 'swim/img/road_normal.webp', 'sanh3d/room/bake_shell.webp', 'sanh3d/room/env.webp', 'sanh3d/room/bake_props.webp', 'manifest.webmanifest', 'privacy.html', 'cai-dat.html', 'icons/icon-512.png', 'icons/favicon-32.png', 'kit/i18n.js', 'kit/lang/en-chung.js', 'kit/lang/en-plaza.js', 'blocks/lang/en.js', 'swim/lang/en.js', 'fish/lang/en.js', 'kit/kit.css', 'kit/aaa.css', 'kit/ready.css', 'kit/icons.js', 'kit/goiy.js', 'kit/friends-live.js', 'kit/may-chu.js', 'kit/bao-loi.js', 'kit/cau.js', 'kit/bang.js', 'kit/live.js', 'kit/live.css', 'kit/xem.js', 'xem.html', 'kit/confirm.js', 'kit/bao-xau.js', 'kit/tuoi.js', 'kit/back.js', 'kit/fullscreen.js', 'kit/guide.js', 'kit/quests.js', 'kit/sound.js', 'kit/goldfx.js', 'kit/dragscroll.js', 'plaza/plaza.css', 'core/plaza.js', 'plaza/plaza.js', 'kit/vol.js',
  'img/reef-hall-portrait.webp', 'img/reef-hall-wide.webp',
  'img/reef-depth.webp', 'fish/core/shoal.js', 'fish/game/scene.js', 'fish/game/water.js', 'fish/game/ca-hinh.js', 'fish/game/ca3d.js', 'fish/game/sound.js', 'fish/audio/tieng.js', 'fish/audio/tieng.m4a', 'fish/img/be-ngot.webp', 'fish/img/be-thuysinh.webp', 'fish/img/be-hoanggia.webp',
  'fish/decor/bridge.webp',
  'fish/decor/chest.webp',
  'fish/decor/coral.webp',
  'fish/decor/crystal.webp',
  'fish/decor/lamp.webp',
  'fish/decor/shell.webp',
  'kit/phone.js', 'kit/cao.js', 'kit/ngoai.js', 'plaza/shop.js', 'core/economy.js', 'img/frame-rk0.webp', 'img/frame-rk1.webp', 'img/frame-rk2.webp', 'img/frame-rk3.webp', 'img/frame-rk4.webp', 'kit/huy.js', 'kit/deo.js', 'img/rk-nho-0.webp', 'img/rk-nho-1.webp', 'img/rk-nho-2.webp', 'img/rk-nho-3.webp', 'img/rk-nho-4.webp', 'img/rk-3-s.webp', 'img/rk-2-s.webp', 'img/rk-1-s.webp', 'kit/hold-tip.js', 'kit/gfx.js', 'kit/scene.js', 'kit/look.js', 'kit/look.css', 'kit/hoang-hon.css', 'blocks/img/cho.webp', 'plaza/webbar.js', 'plaza/nhan-tin.js', 'img/logo-world.webp', 'fish/img/logo.webp', 'fish/img/frame.webp', 'fish/img/nav-tank.webp', 'fish/img/nav-shop.webp', 'fish/img/nav-orders.webp', 'fish/img/nav-book.webp', 'fish/img/nav-gear.webp', 'blocks/img/logo.webp', 'blocks/img/frame.webp', 'icons/icon-192.png', 'icons/apple-touch-icon.png', 'blocks/img/gems.webp', 'fish/food/algae.webp', 'fish/food/worm.webp', 'fish/food/meat.webp', 'blocks/img/bg.webp', 'blocks/img/menu-hero.webp', 'blocks/index.html', 'blocks/core/tetris.js', 'blocks/core/bot.js', 'blocks/game/blocks.js', 'blocks/game/dau.js', 'blocks/game/sound.js', 'blocks/game/blocks.css', 'blocks/game/menu.css', 'blocks/game/mode-art.js',
  'fish/canh.html', 'fish/core/canh.js', 'fish/game/canh.js', 'fish/game/canh-ve.js', 'fish/game/canh.css', 'fish/lang/en-canh.js', 'fish/cua/canh.webp', 'fish/cua/o-canh.webp',
  'fish/vua.html', 'fish/core/vua.js', 'fish/game/vua.js', 'fish/game/vua-ve.js', 'fish/game/vua.css', 'fish/vua/nen-1.webp', 'fish/vua/nen-2.webp', 'fish/vua/nen-3.webp', 'fish/vua/nen-4.webp', 'fish/vua/vach-1.webp', 'fish/vua/vach-2.webp', 'fish/vua/vach-3.webp', 'fish/vua/vach-4.webp', 'fish/vua/mom-1.webp', 'fish/vua/mom-2.webp', 'fish/vua/mom-3.webp', 'fish/vua/mom-4.webp', 'fish/vua/day.webp', 'fish/vua/hero.webp', 'fish/game/cua.js', 'fish/game/cua.css', 'fish/game/bang.css', 'fish/game/cam-xuc.js', 'fish/cua/o-nuoi.webp', 'fish/cua/o-vua.webp', 'fish/cua/o-ran.webp', 'fish/vua/tep.webp', 'fish/vua/trich.webp', 'fish/vua/he.webp', 'fish/vua/thia.webp', 'fish/vua/ngu.webp', 'fish/vua/mu.webp', 'fish/vua/mu-can.webp', 'fish/vua/chinh.webp', 'fish/vua/chinh-can.webp', 'fish/vua/nhong-can.webp', 'fish/vua/toi-nhong.webp', 'fish/vua/toi-nhong-can.webp', 'fish/vua/toi-map.webp', 'fish/vua/toi-map-can.webp', 'fish/vua/tao.webp',
  'fish/ran.html', 'fish/core/ran.js', 'fish/game/ran.js', 'fish/game/ran-ve.js', 'fish/game/ran.css', 'fish/game/ran-tieng.js', 'fish/audio/tieng-ran.js', 'fish/audio/tieng-ran.m4a', 'fish/ran/giao.webp', 'fish/ran/map-can.webp', 'fish/ran/map.webp', 'fish/ran/muc.webp', 'fish/ran/ngoc-1.webp', 'fish/ran/nhong.webp', 'fish/ran/ran-hero.webp', 'fish/ran/sua.webp', 'fish/ran/trieu.webp', 'fish/ran/vuc-can.webp', 'fish/ran/vuc.webp', 'fish/ran/ngoc-dong.webp',
  'fish/index.html', 'fish/core/aquarium.js', 'fish/game/fish.css', 'fish/game/fish.js',
  'fish/sprites/angel-silver.webp', 'fish/sprites/angel-crystal.webp', 'fish/sprites/angel-gold.webp',
  'fish/sprites/angel-normal.webp',
  'fish/sprites/angel-rainbow.webp',
  'fish/sprites/arowana-silver.webp', 'fish/sprites/arowana-crystal.webp', 'fish/sprites/arowana-gold.webp',
  'fish/sprites/arowana-normal.webp',
  'fish/sprites/arowana-rainbow.webp',
  'fish/sprites/betta-silver.webp', 'fish/sprites/betta-crystal.webp', 'fish/sprites/betta-gold.webp',
  'fish/sprites/betta-normal.webp',
  'fish/sprites/betta-rainbow.webp',
  'fish/sprites/discus-silver.webp', 'fish/sprites/discus-crystal.webp', 'fish/sprites/discus-gold.webp',
  'fish/sprites/discus-normal.webp',
  'fish/sprites/discus-rainbow.webp',
  'fish/sprites/goldfish-silver.webp', 'fish/sprites/goldfish-crystal.webp', 'fish/sprites/goldfish-gold.webp',
  'fish/sprites/goldfish-normal.webp',
  'fish/sprites/goldfish-rainbow.webp',
  'fish/sprites/guppy-silver.webp', 'fish/sprites/guppy-crystal.webp', 'fish/sprites/guppy-gold.webp',
  'fish/sprites/guppy-normal.webp',
  'fish/sprites/guppy-rainbow.webp',
  'fish/sprites/koi-silver.webp', 'fish/sprites/koi-crystal.webp', 'fish/sprites/koi-gold.webp',
  'fish/sprites/koi-normal.webp',
  'fish/sprites/koi-rainbow.webp',
  'fish/sprites/neon-silver.webp', 'fish/sprites/neon-crystal.webp', 'fish/sprites/neon-gold.webp',
  'fish/sprites/neon-normal.webp',
  'fish/sprites/neon-rainbow.webp',
  'img/hero-reef.jpg', 'img/bg-reef-tank.jpg',
  'fonts/baloo2-var.woff2', 'fonts/bevietnam-Regular.woff2', 'fonts/bevietnam-SemiBold.woff2', 'fonts/bevietnam-Bold.woff2',
  'img/bg-plaza.webp', 'img/bg-world.webp', 'img/bg-lobby.webp', 'img/nu-banner.webp', 'img/nu-lounge.webp',
  'img/logo.webp', 'img/chip.webp', 'img/gold.webp',
  'img/av-p1.webp', 'img/av-p2.webp', 'img/av-p3.webp', 'img/av-p4.webp',
  'img/av-linh.webp', 'img/av-mai.webp', 'img/av-tuan.webp', 'img/av-khang.webp',
  'img/av-vy.webp', 'img/av-long.webp', 'img/av-hung.webp', 'img/av-ba.webp',
  'img/zone-blocks.webp', 'img/shop-san.webp', 'img/zone-reef.webp', 'img/kho-vang.webp', 'img/vong-vien.webp', 'img/vong-num.webp', 'img/vong-kim.webp', 'img/ruong-lam-dong.webp', 'img/ruong-lam-mo.webp', 'img/ruong-hong-dong.webp', 'img/ruong-hong-mo.webp', 'img/ruong-vang-dong.webp', 'img/ruong-vang-mo.webp', 'img/game-card.webp', 'img/game-blocks.webp', 'img/game-swim.webp', 'img/game-reef.webp', 'img/game-bonbon.webp', 'img/game-plaza.webp', 'img/qua-1.webp', 'img/qua-2.webp', 'img/qua-3.webp', 'img/qua-4.webp', 'img/zone-swim.webp', 'img/zone-adventure.webp', 'img/zone-bonbon.webp', 'img/zone-slice.webp', 'img/game-slice.webp',
  'slice/index.html', 'slice/core/slice.js', 'slice/game/slice.js', 'slice/game/slice.css', 'slice/game/giao-dien.js', 'slice/game/giao-dien.css', 'slice/game/canh.js', 'slice/game/cat.js', 'slice/game/dao.js', 'slice/game/qua.js', 'slice/game/tieng.js', 'slice/game/xem.js', 'slice/lang/en.js', 'slice/audio/tieng.js', 'slice/audio/tieng.m4a', 'slice/img/logo.webp', 'slice/img/nen.webp', 'slice/img/nen-cho.webp', 'slice/img/phep-rong.webp', 'slice/img/phep-song.webp', 'slice/img/phep-hut.webp', 'slice/img/phep-bang.webp', 'slice/img/phep-lua.webp', 'slice/img/phep-set.webp', 'slice/img/phep-khien.webp', 'slice/img/phep-luoi.webp', 'slice/img/phep-mua.webp', 'slice/img/phep-phale.webp', 'slice/img/phep-trum.webp', 'slice/img/phep-lieu.webp',
  'bonbon/index.html', 'bonbon/core/match3.js', 'bonbon/core/levels.js', 'bonbon/core/tiem.js', 'bonbon/core/bot.js', 'bonbon/core/dau.js', 'bonbon/core/gio.js', 'bonbon/core/ham.js', 'bonbon/core/cau-do.js', 'bonbon/core/cau-do-data.js', 'bonbon/game/bonbon.js', 'bonbon/game/sound.js', 'bonbon/game/juice.js', 'bonbon/audio/tieng.js', 'bonbon/audio/tieng.m4a', 'bonbon/game/bonbon.css', 'bonbon/lang/en.js', 'bonbon/img/bonbons.webp', 'bonbon/img/bg.webp', 'bonbon/img/quay.webp', 'bonbon/img/hop.webp', 'bonbon/img/hop-to.webp', 'bonbon/img/khay.webp', 'bonbon/img/banh.webp', 'bonbon/img/gian-1.webp', 'bonbon/img/things.webp', 'bonbon/img/vat-moi.webp', 'bonbon/img/logo.webp', 'bonbon/img/menu-hero.webp', 'bonbon/img/cho.webp',
  'roe/index.html', 'roe/core/roe.js', 'roe/core/bot.js', 'roe/core/man.js', 'roe/game/roe.js', 'roe/game/ve.js', 'roe/game/sound.js', 'roe/game/roe.css', 'roe/lang/en.js', 'roe/img/bg.webp', 'roe/img/bg1.webp', 'roe/img/bg3.webp', 'roe/img/bg4.webp', 'roe/img/ca-me.webp', 'roe/img/cd-dau.webp', 'roe/img/cd-gd.webp', 'roe/img/cd-ngay.webp', 'roe/img/cd-vt.webp', 'roe/img/duoi.webp', 'roe/img/logo.webp', 'roe/img/mam.webp', 'roe/img/menu.webp', 'roe/img/muc.webp', 'roe/img/na.webp', 'roe/img/trung.webp', 'img/game-roe.webp', 'img/zone-roe.webp',
  'img/i6-chest.webp', 'img/i6-vault.webp', 'img/i6-friends.webp', 'swim/img/logo.webp', 'img/i6-calendar.webp', 'img/i6-gift.webp', 'img/i6-gear.webp', 'img/i6-profile.webp', 'img/i6-lobby.webp'];
self.addEventListener('install', e => { e.waitUntil(caches.open(BAN).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
// Plaza (lpz-v…) và Card (lp-v…) chung một địa chỉ web nên chung chỗ lưu: chỉ dọn bản cũ của mình; đọc kho của mình trước, mất mạng mới mượn kho bên kia (Card dùng chung kit/)
// Chỉ lúc cài mới được tạo kho. caches.open tự tạo kho nếu thiếu: bản cũ còn trả lời vài yêu cầu sau khi bản mới đã dọn thì sẽ sót lại một kho rỗng
const tim = (r, o) => caches.match(r, Object.assign({ cacheName: BAN }, o)), muon = r => tim(r, { ignoreSearch: true }).then(h => h || caches.match(r, { ignoreSearch: true })).then(h => h || Response.error());
// mở trang thì dọn kho của các bản CŨ HƠN; kho số lớn hơn là bản mới đang cài, không được đụng
const so = k => +((/^lpz-v(\d+)$/.exec(k) || [])[1] || NaN), don = () => caches.keys().then(ks => Promise.all(ks.filter(k => so(k) < so(BAN)).map(k => caches.delete(k)))).catch(() => {});
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== BAN && !k.startsWith('lp-v')).map(k => caches.delete(k)))).then(() => self.clients.claim())); setTimeout(don, 4000); });      // dọn thêm một lượt: bản cũ có thể vừa kịp mở lại kho đúng lúc bị xóa
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range')) return;   // nhạc/video xin từng đoạn (Range): để trình duyệt tự lấy
  const code = /\.(html|js|css|json|webmanifest)$/.test(u.pathname) || u.pathname.endsWith('/');
  const put = res => { if (res && res.ok && res.type === 'basic') { const c = res.clone(); caches.has(BAN).then(y => y && caches.open(BAN).then(x => x.put(r, c))).catch(() => {}); } return res; };
  if (r.mode === 'navigate') e.waitUntil(don());
  if (code) e.respondWith(fetch(r).then(put).catch(() => muon(r)));
  else e.respondWith(tim(r).then(hit => hit || fetch(r).then(put).catch(() => muon(r))));
});
