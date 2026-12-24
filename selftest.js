/* LUMA WORLD — tự kiểm tra lõi & tính toàn vẹn tệp (chạy bằng Node: node selftest.js) */
'use strict';
const D = require('./tools/duong.js');   // tệp của trang nằm ở world/, card/, chung/
const fs = require('fs');
const path = require('path');
const C = require(D.tep('core/plaza.js'));

let pass = 0, fail = 0;
function test(name, fn) {
  try { fn(); pass++; console.log('ok  ', name); }
  catch (e) { fail++; console.error('FAIL', name, e.message); }
}
function eq(a, b, msg) { if (a !== b) throw new Error((msg || '') + ' got=' + JSON.stringify(a) + ' want=' + JSON.stringify(b)); }

test('danh mục LUMA World có 6 game, không còn Card, Hồ Cá đang mở, game nào cũng kiếm được Vàng', () => {
  eq(C.GAMES.length, 6);
  eq(!!C.gameById('poker'), false);
  eq(C.gameById('fish').status, 'live');
  C.GAMES.forEach(g => eq(g.earnGold, true, g.id));
  const soon = C.GAMES.filter(g => g.status === 'soon');
  eq(soon.length, 0);
  eq(C.gameById('blocks').status, 'live');
});

test('đường dẫn mở Hồ Cá dùng đường dẫn tương đối chung 1 repo, game sắp mở trả null', () => {
  const fish = C.gameById('fish'), swim = C.gameById('swim'), blocks = C.gameById('blocks');
  eq(C.resolveUrl(fish, true), 'fish/index.html');
  eq(C.resolveUrl(blocks, true), 'blocks/index.html');
  eq(C.resolveUrl(swim, true), 'swim/index.html'); eq(C.resolveUrl(C.gameById('slice'), true), 'slice/index.html');
  if (!fs.existsSync(D.tep('fish/index.html'))) throw new Error('thiếu fish/index.html');
  if (!fs.existsSync(D.tep('blocks/index.html'))) throw new Error('thiếu blocks/index.html');
  if (!fs.existsSync(D.tep('swim/index.html'))) throw new Error('thiếu swim/index.html');
  if (!fs.existsSync(D.tep('server/wrangler.toml'))) throw new Error('thiếu server/wrangler.toml');
});

test('điểm danh theo lịch tháng, điểm danh bù, mốc tháng và sang tháng mới', () => {
  const st = C.freshState();
  // 2026-12 có 31 ngày, ngày 1/12/2026 là Thứ Ba (firstDow=1)
  const info = C.parseDay('2026-12-21');
  eq(info.daysInMonth, 31); eq(info.firstDow, 1); eq(info.d, 21);
  // Điểm danh ngày 21 (bội số 7 → +3 vàng), không nhận trùng
  const r1 = C.checkin(st, '2026-12-21'); eq(r1.day, 21); eq(r1.gold, 3); eq(r1.totalDays, 1);
  eq(C.checkin(st, '2026-12-21'), null);
  // Điểm danh bù ngày quá khứ (ngày 14: +3, ngày 7: +3, ngày 20: +1) → dùng hết 3 lượt miễn phí
  const m1 = C.makeupCheckin(st, '2026-12-21', 14, 0); eq(m1.ok, true); eq(m1.gold, 3); eq(m1.left, 2);
  const m2 = C.makeupCheckin(st, '2026-12-21', 7, 0); eq(m2.ok, true); eq(m2.gold, 3); eq(m2.left, 1);
  const m3 = C.makeupCheckin(st, '2026-12-21', 20, 0); eq(m3.ok, true); eq(m3.gold, 1); eq(m3.left, 0);
  // Hết lượt miễn phí khi chưa xong nhiệm vụ nào → bị chặn; không được bù ngày tương lai
  eq(C.makeupCheckin(st, '2026-12-21', 19, 0).ok, false);
  eq(C.makeupCheckin(st, '2026-12-21', 25, 20).ok, false);
  // Xong 15 nhiệm vụ ngày trong tháng (+3 lượt bù) → bù thêm 3 ngày để đủ 7 ngày và nhận mốc 7 ngày (+5 vàng)
  eq(C.makeupCheckin(st, '2026-12-21', 19, 15).ok, true);
  eq(C.makeupCheckin(st, '2026-12-21', 18, 15).ok, true);
  eq(C.makeupCheckin(st, '2026-12-21', 17, 15).ok, true);
  const ml = C.claimMilestone(st, '2026-12-21', 7); eq(ml.ok, true); eq(ml.gold, 5);
  eq(C.claimMilestone(st, '2026-12-21', 7).ok, false);
  eq(st.gold, 3 + 3 + 3 + 1 + 1 + 1 + 1 + 5);
  // Sang tháng mới (2027-01-01) → tự reset lịch tháng mới, không mất vàng cũ
  const n1 = C.checkin(st, '2027-01-01'); eq(n1.day, 1); eq(n1.totalDays, 1); eq(n1.month, '2027-01');
  eq(st.checkin.makeupUsed, 0);
});

test('hai app: World không có đường đổi Chip, chỉ nhận và chỉ gửi Vàng', () => {
  eq('EXCHANGE' in C || 'SELL' in C || 'exchangeLocal' in C || 'sellLocal' in C, false);
  const st = C.freshState(); st.chips = 777;
  C.applyVault(st, { chips: 125000, gold: 88, cap: { day: '2026-12-21', goldLeft: 990, maxGold: 1000 } }, 12345);
  eq(st.chips, 777); eq(st.gold, 88); eq(st.cap.maxGold, 1000); eq(st.syncedAt, 12345);
  C.applyVault(st, { gold: 90 }); eq(st.gold, 90);
  eq(JSON.stringify(C.goiVi({ chips: 500000, gold: 90 }, 95)), JSON.stringify({ op: 'sync', app: 'world', dGold: 5 }));
  eq(C.goiVi({ gold: 90 }, 90), null); eq(C.goiVi({ chips: 5 }, 90), null); eq(C.goiVi(null, 90), null);
});

test('định dạng số fmt khớp chuẩn K/M/B', () => {
  eq(C.fmt(950), '950'); eq(C.fmt(10000), '10K'); eq(C.fmt(1250000), '1.25M'); eq(C.fmt(100000000), '100M');
});

test('mọi tệp khai báo trong sw.js đều tồn tại thật', () => {
  const sw = fs.readFileSync(D.tep('sw.js'), 'utf8');
  const m = sw.match(/const CORE = \[([\s\S]*?)\];/);
  if (!m) throw new Error('không thấy CORE');
  const files = [...m[1].matchAll(/'([^']+)'/g)].map(x => x[1]).filter(f => f !== './');
  files.forEach(f => {
    if (!fs.existsSync(D.tep(f))) throw new Error('thiếu tệp ' + f);
  });
});

test('Nhiệm vụ chung: tiến độ ngày = số liệu hiện tại − ảnh chụp đầu ngày, nhận một lần, xong 3 và 5 việc có rương, thành tích đã nhận bên Poker cũ không trả lại', () => {
  const Q = require(D.tep('kit/quests.js'));
  const mem = {}; const store = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } };
  store.setItem('lpQuests', JSON.stringify({ ach: { 'a-lv5': 1 } }));      // số liệu dưới đây đã đủ cấp Plaza 5
  store.setItem('lpBlocksState', JSON.stringify({ games: 10, lines: 200 }));
  store.setItem('lpSwimState', JSON.stringify({ games: 3, pearls: 50 }));
  store.setItem('lpFishState', JSON.stringify({ soldTotal: 5, ordersDone: 1 })); store.setItem('lpRanState', JSON.stringify({ wins: 2, sao: {} })); store.setItem('lpVuaState', JSON.stringify({ van: 3 })); store.setItem('lpBonbonState', JSON.stringify({ levels: {}, wins: 7 }));
  store.setItem('lpSliceState', JSON.stringify({ v: 2, van: 0, qua: 90 }));
  store.setItem('lpRoeState', JSON.stringify({ games: 0, no: 0, muc: 0, wins: 0, man: {} }));
  const day = '2026-12-21', v0 = Q.view(store, day);
  eq(v0.daily.length, 5); v0.daily.forEach(q => { eq(q.prog, 0, q.id); eq(q.done, false); });
  eq(Q.ready(store, day), 0);
  // chơi thêm: mỗi việc ngày đạt đủ
  const need = {}; v0.daily.forEach(q => { need[q.k] = 0; });
  const d = Q.dailyOf(day); d.forEach(q => { const [g, k] = q.k.split('.'); const src = q.k === 'reef.ran' ? 'lpRanState' : q.k === 'reef.vua' ? 'lpVuaState' : { blocks: 'lpBlocksState', swim: 'lpSwimState', reef: 'lpFishState', bonbon: 'lpBonbonState', slice: 'lpSliceState', roe: 'lpRoeState' }[g];
    { const o = JSON.parse(store.getItem(src)); const key = { 'blocks.games': 'games', 'blocks.lines': 'lines', 'swim.games': 'games', 'swim.pearls': 'pearls', 'swim.ve': 've', 'reef.sold': 'soldTotal', 'reef.orders': 'ordersDone', 'reef.ran': 'wins', 'reef.vua': 'van', 'roe.wins': 'wins', 'slice.trum': 'trum', 'bonbon.wins': 'wins', 'slice.games': 'van', 'slice.qua': 'qua', 'roe.games': 'games', 'roe.no': 'no', 'roe.muc': 'muc' }[q.k]; o[key] = (o[key] || 0) + q.n; store.setItem(src, JSON.stringify(o)); } });
  const v1 = Q.view(store, day); v1.daily.forEach(q => { eq(q.done, true, q.id); });
  let gold = 0; v1.daily.forEach(q => { const r = Q.claim(store, day, 'daily', q.id); gold += r.gold; eq(Q.claim(store, day, 'daily', q.id), null, 'không nhận hai lần'); });
  if (gold < 10 || gold > 15) throw new Error('tổng Vàng ngày bất thường ' + gold);
  Q.MOC.forEach(m => { eq(Q.claim(store, day, 'moc', m.id).gold, m.gold); eq(Q.claim(store, day, 'moc', m.id), null); });
  // sang ngày mới: ảnh chụp mới, tiến độ về 0
  const v2 = Q.view(store, '2026-12-22'); v2.daily.forEach(q => eq(q.prog, 0, q.id));
  // thành tích chưa đủ thì không nhận được; World không còn thành tích nào của LUMA CARD
  const ach = Q.view(store, '2026-12-22').ach;
  eq(ach.some(a => a.g === 'poker' || /^a-(p\d|p100|p1000|ptut|rk\d+$)/.test(a.id)), false);
  eq(Q.claim(store, '2026-12-22', 'ach', 'a-b50'), null);
});

test('Nhiệm vụ ngày: 5 trong 6 game, xoay vòng đều, việc nào cũng có lượt ra', () => {
  const Q = require(D.tep('kit/quests.js')), dem = {}; let max = 0;
  for (let i = 0; i < 420; i++) { const d = Q.dailyOf(new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10)); eq(d.length, 5); eq(JSON.stringify(Q.dailyOf(new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10))), JSON.stringify(d), 'ổn định trong ngày'); eq(new Set(d.map(q => q.g)).size, 5); d.forEach(q => { dem[q.g] = (dem[q.g] || 0) + 1; dem[q.id] = 1; }); max = Math.max(max, d.reduce((a, q) => a + q.gold, 0)); }
  eq(!!Q.DAILY.poker, false); ['blocks', 'swim', 'reef', 'bonbon', 'slice', 'roe'].forEach(g => eq(dem[g], 350, g)); if (max > 15) throw new Error('quá nhiều Vàng: ' + max);
  Object.values(Q.DAILY).flat().forEach(q => eq(dem[q.id], 1, 'việc ' + q.id + ' không bao giờ ra'));
});

test('Nhiệm vụ chung: chấm đỏ "chưa xem" chỉ bật cho việc mới xong, mở xem là tắt, hồ sơ tính tổng tiến trình', () => {
  const Q = require(D.tep('kit/quests.js'));
  const mem = {}; const store = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } };
  const day = '2026-12-21';
  store.setItem('lpBlocksState', JSON.stringify({ games: 0, lines: 0, best: 0 }));
  eq(Q.unseen(store, day, 'ach'), 0);
  store.setItem('lpBlocksState', JSON.stringify({ games: 60, lines: 10, best: 9000 }));   // xong 'a-b50' và 'a-bbest'
  eq(Q.unseen(store, day, 'ach'), 2); eq(Q.unseen(store, day, 'quest'), 1, 'việc tuần 15 ván BLOCKS cũng vừa xong');
  Q.markSeen(store, day, 'ach'); eq(Q.unseen(store, day, 'ach'), 0, 'xem xong thì tắt');
  store.setItem('lpBlocksState', JSON.stringify({ games: 60, lines: 600, best: 9000 }));  // thêm 'a-b500' và lên cấp Plaza 5
  eq(Q.unseen(store, day, 'ach'), 2, 'việc mới xong thì bật lại');
  eq(Q.claim(store, day, 'ach', 'a-b50').gold, 10);
  const P = Q.profile(store, day); eq(P.ach.done, 1); eq(P.per.blocks.all, 12); eq(P.per.plaza.all, 10); eq(P.per.bonbon.all, 15); eq(P.per.roe.all, 9);
  if (P.pct < 1) throw new Error('tổng tiến trình phải > 0');
});

test('Nhiệm vụ tuần, thưởng dồn khi quên nhận, nâng từ bản lưu cũ', () => {
  const Q = require(D.tep('kit/quests.js')), mem = {}, store = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } }, set = (k, o) => store.setItem(k, JSON.stringify(o));
  const choi = t => { set('lpWallet', { d: JSON.stringify({ stats: { hand: 200 * t, win: 60 * t, sd: 9 * t, allin: 9 * t, sng: 9 * t, sngTop: 9 * t, throw: 9 * t, coach: 9 * t, cat5: 9 * t } }) }); set('lpBlocksState', { games: 20 * t, lines: 300 * t }); set('lpSwimState', { games: 20 * t, pearls: 99 * t, dist: 2e4 * t }); set('lpFishState', { soldTotal: 9 * t, ordersDone: 9 * t }); set('lpVuaState', { van: 9 * t }); set('lpRanState', { wins: 9 * t }); set('lpBonbonState', { levels: {}, wins: 20 * t }); set('lpSliceState', { v: 2, van: 20 * t, qua: 900 * t }); set('lpRoeState', { games: 9 * t, no: 2000 * t, muc: 9 * t }); };
  choi(1); eq(Q.view(store, '2026-12-22').weekly.every(q => q.prog === 0), true, 'tính từ lúc chụp'); choi(2);
  let v = Q.view(store, '2026-12-22'); eq(v.done, 5); eq(v.moc.every(m => m.done), true); eq(v.weekly.length, 4); eq(v.weekly.filter(q => q.done).length, 3); eq(v.weekly[0].prog, 5); eq(v.daysLeft, 6);
  const nay = Q.waiting(v), tong = nay.reduce((a, q) => a + q.gold, 0), w0 = v.weekly[1]; eq(Q.claim(store, '2026-12-22', 'weekly', w0.id).gold, w0.gold); eq(Q.claim(store, '2026-12-22', 'weekly', w0.id), null);
  v = Q.view(store, '2026-12-23'); eq(v.late.gold, tong - v.weekly.filter(q => q.done).reduce((a, q) => a + q.gold, 0), 'việc ngày quên nhận thì dồn'); eq(v.done, 0); eq(v.weekly[0].prog, 5, 'việc tuần giữ qua ngày');
  v = Q.view(store, '2026-12-28'); eq(v.weekly.every(q => q.prog === 0 && !q.claimed), true, 'thứ Hai sang tuần mới'); eq(v.late.gold, tong - w0.gold); eq(v.daysLeft, 7);
  eq(Q.claim(store, '2026-12-28', 'late').gold, tong - w0.gold); eq(Q.claim(store, '2026-12-28', 'late'), null);
  // bản lưu cũ: đã nhận quà "đủ 4 việc" hôm nay thì không nhận lại qua rương
  const cu = {}; Object.keys(Q.stats(store)).filter(k => !/^bonbon|ciM/.test(k)).forEach(k => { cu[k] = Q.stats(store)[k]; }); set('lpQuests', { day: '2026-12-28', base: cu, claimed: {}, bonus: 1, ach: { 'a-b50': 1 } });
  v = Q.view(store, '2026-12-28'); eq(v.moc.every(m => m.claimed), true); eq(v.daily.every(q => q.prog === 0), true); eq(v.ach.find(a => a.id === 'a-b50').claimed, true); eq(Q.waiting(v).every(q => q.kind === 'late'), true, 'chỉ còn phần trả việc Card làm xong từ trước');
});

test('Kho ngoại tuyến: bản cũ trả lời sau khi kho đã bị dọn thì không tạo lại kho; chỉ dọn kho cũ hơn', () => {
  const vm = require('vm'), fs = require('fs'), path = require('path');
  for (const [f, me, kia] of [['sw.js', 'lpz-v', 'lp-v'], ['poker/sw.js', 'lp-v', 'lpz-v']]) {
    let tre; const kho = new Map(), nghe = {}, P = v => { const q = { then: g => { const r = g ? g(v) : v; return r && r.then ? r : P(r); }, catch: () => q }; return q; };      // lời hứa chạy ngay, để kiểm không cần chờ
    const mo = k => { if (!kho.has(k)) kho.set(k, new Map()); const m = kho.get(k); return { put: (r, v) => P(m.set(r.url, v)), match: r => P(m.get(r.url)), addAll: () => P() }; };
    const caches = { open: k => P(mo(k)), has: k => P(kho.has(k)), delete: k => P(kho.delete(k)), keys: () => P([...kho.keys()]), match: (r, o) => P(o && o.cacheName ? (kho.get(o.cacheName) || new Map()).get(r.url) : [...kho.values()].map(m => m.get(r.url)).find(Boolean)) };
    const PA = { all: () => P() }, res = { ok: true, type: 'basic', clone: () => 'bản sao' };
    const self = { addEventListener: (k, g) => { nghe[k] = g; }, skipWaiting: () => {}, clients: { claim: () => {} } };
    const BAN = vm.runInNewContext(fs.readFileSync(D.tep(f), 'utf8') + ';BAN', { self, caches, Promise: PA, URL, setTimeout: g => { tre = g; }, location: { origin: 'https://a.b' }, fetch: () => P(res), Response: { error: () => 'lỗi' } });
    const xin = (u, mode) => { let ra; nghe.fetch({ request: { url: 'https://a.b/' + u, method: 'GET', mode, headers: { has: () => false } }, respondWith: p => { p.then(v => { ra = v; }); }, waitUntil: () => {} }); return ra; };
    eq(xin('x/a.js'), res); eq(xin('x/a.webp'), res); eq([...kho.keys()].join(), '', f + ': kho đã bị dọn mà tạo lại');
    mo(BAN); xin('x/a.webp'); eq(kho.get(BAN).get('https://a.b/x/a.webp'), 'bản sao', f + ': còn kho thì vẫn lưu'); eq(xin('x/a.webp'), 'bản sao', f + ': đọc từ kho');
    mo(me + '1'); mo(me + '99999'); mo(kia + '1'); xin('index.html', 'navigate'); eq([...kho.keys()].sort().join(), [BAN, me + '99999', kia + '1'].sort().join(), f + ': dọn');
    nghe.activate({ waitUntil: () => {} }); mo(me + '1'); tre(); eq(kho.has(me + '1'), false, f + ': kho bị mở lại lúc lên bản phải được dọn sau vài giây');
  }
});

test('Thành tựu mới: BONBON, sách cá, sổ Swim, bạn bè tính từ dữ liệu đã lưu', () => {
  const Q = require(D.tep('kit/quests.js')), mem = {}, store = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } }, set = (k, o) => store.setItem(k, JSON.stringify(o)), day = '2026-12-22';
  const xong = d => Q.view(store, d || day).ach.filter(a => a.done).map(a => a.id).sort().join();
  eq(xong(), '', 'máy mới chưa có gì');
  eq(new Set(Q.ACH.map(a => a.id)).size, Q.ACH.length, 'mã không trùng');
  Q.ACH.forEach(a => { if (!(a.k in Q.stats(store))) throw new Error('thiếu số liệu ' + a.k); });
  const lv = {}; for (let i = 1; i <= 20; i++) lv['L' + i] = 3; set('lpBonbonState', { levels: lv }); eq(xong(), 'a-lv5,a-n1,a-n10,a-n20,a-ns60');
  set('lpBonbonState', {}); set('lpRank', { st: { r: 1, best: 1 } }); eq(xong(), '', 'rank Card không còn là thành tựu của World'); set('lpRank', {});
  set('lpFishState', { book: { guppy: { normal: 1 }, koi: { gold: 1 }, neon: {} }, tanks: { a: { owned: true }, b: { owned: false } } }); eq(Q.stats(store)['reef.kinds'], 2); eq(xong(), 'a-rvar'); set('lpFishState', {});
  set('lpSwimState', { so: 24 }); eq(xong(), 'a-sso24,a-sso8'); set('lpSwimState', {});
  Q.friends(store, 5); Q.friends(store, 2); eq(xong(), 'a-fr1,a-fr5', 'bớt bạn không mất'); eq(xong('2026-12-23'), 'a-fr1,a-fr5', 'sang ngày vẫn giữ');
});

test('Cấp Plaza: mọi game, mọi chế độ đều góp điểm; sang tháng mới không tụt', () => {
  const Q = require(D.tep('kit/quests.js')), mem = {}, store = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } }, set = (k, o) => store.setItem(k, JSON.stringify(o)), diem = () => Q.level(store).pts;
  const B = require(D.tep('blocks/core/tetris.js')), W = require(D.tep('swim/core/swim.js')), N = require(D.tep('bonbon/core/match3.js')), S = require(D.tep('slice/core/slice.js')), O = require(D.tep('roe/core/roe.js')), F = require(D.tep('fish/core/ran.js')), V = require(D.tep('fish/core/vua.js'));
  eq(diem(), 0); eq(Q.level(store).lv, 1);
  // khoảng 10 phút chơi mỗi chế độ (đi qua normalizeSave thật): điểm phải gần nhau, không chế độ nào bằng 0
  const luot = { blocks: ['lpBlocksState', B.normalizeSave({ games: 3, lines: 105 })], 'swim xa': ['lpSwimState', W.normalizeSave({ games: 6, dist: 14000 })], 'giữ rạn': ['lpRanState', F.docLuu({ games: 4, ha: 14 })], 'vua rạn': ['lpVuaState', V.docLuu({ van: 3, thang: 2 })],
    'bonbon màn': ['lpBonbonState', N.normalizeSave({ choi: 5 })], 'giờ vàng': ['lpBonbonState', N.normalizeSave({ gio: { n: 4 } })], 'hầm': ['lpBonbonState', N.normalizeSave({ ham: { n: 2.5 | 0 } })], 'tiệm': ['lpBonbonState', N.normalizeSave({ tiem: { n: 2 } })], 'đấu bếp': ['lpBonbonState', N.normalizeSave({ dau: { w: [1, 1, 0], l: [0, 1, 1] } })],
    slice: ['lpSliceState', S.normalizeSave({ van: 2, qua: 1200 })], roe: ['lpRoeState', O.normalizeSave({ games: 3, no: 2790 })], 'bến câu': ['lpCauState', require(D.tep('pho/core/cau.js')).docLuu({ ca: 26 })] };
  for (const [ten, [k, o]] of Object.entries(luot)) { set(k, o); const d = diem(); if (d < 12 || d > 28) throw new Error(ten + ': ' + d + ' điểm'); delete mem[k]; }
  set('lpCanhState', require(D.tep('fish/core/canh.js')).docLuu({ ngay: 4 })); eq(diem(), 12, 'Bể Cảnh: 3 điểm mỗi ngày có chăm'); delete mem.lpCanhState;
  set('lpFishState', { soldTotal: 3, ordersDone: 1 }); eq(diem(), 5); delete mem.lpFishState;
  set('lpBonbonState', { levels: { L1: 3, L2: 1 } }); eq(diem(), 8, 'bản lưu cũ tính theo màn đã qua'); set('lpBonbonState', N.normalizeSave({ levels: { L1: 3, L2: 1 } })); eq(diem(), 8, 'mở game một lần điểm không đổi'); delete mem.lpBonbonState;
  // điểm danh cộng dồn qua tháng, kể cả tháng có ít ngày hơn
  const dd = (month, k) => set('lpPlazaState', { checkin: { month, days: Array.from({ length: k }, (_, i) => i + 1), streak: k } });
  dd('2026-12', 9); eq(diem(), 45); Q.snap(store, '2026-12-31'); dd('2027-01', 0); eq(diem(), 45); Q.snap(store, '2027-01-01'); eq(diem(), 45); dd('2027-01', 2); Q.snap(store, '2027-01-02'); Q.snap(store, '2027-01-02'); eq(diem(), 55); dd('2027-02', 1); eq(diem(), 60);
  delete mem.lpQuests; set('lpQuests', { ciM: 9 }); eq(diem(), 50, 'lần đầu có sổ: tháng cũ lấy từ ciM');
  const c = Q.capCua(44); eq([c.lv, c.left].join(), '3,1'); eq(Q.capCua(45).lv, 4); eq(Q.capCua(45).pct, 0);
});

test('Chế độ mới: thành tựu đọc đúng bản lưu thật của từng game, Thử thách ngày chỉ tính lượt chơi hôm nay', () => {
  const Q = require(D.tep('kit/quests.js')), mem = {}, store = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } }, set = (k, o) => store.setItem(k, JSON.stringify(o)), day = '2026-12-22';
  const co = id => Q.view(store, day).ach.find(a => a.id === id).done, dat = (k, o, ids) => { ids.forEach(i => eq(co(i), false, i + ' chưa')); set(k, o); ids.forEach(i => eq(co(i), true, i)); };
  const B = require(D.tep('blocks/core/tetris.js')), W = require(D.tep('swim/core/swim.js')), N = require(D.tep('bonbon/core/match3.js')), S = require(D.tep('slice/core/slice.js')), O = require(D.tep('roe/core/roe.js')), F = require(D.tep('fish/core/ran.js'));       // đi qua normalizeSave thật: đổi tên khóa trong game là hỏng bài này
  dat('lpBlocksState', B.normalizeSave({ vs: { w: [15, 4, 1] }, duel: { w: 1 }, records: { ultra: 20000 } }), ['a-bult', 'a-bvs20', 'a-bduel']);
  dat('lpSwimState', W.normalizeSave({ dua: { thang: [0, 0, 1], tran: 3 }, nr: 37500 }), ['a-sdua1', 'a-sdua3', 'a-snr']);
  const cd = {}; for (let i = 0; i < 60; i++) cd['k' + (1 + Math.floor(i / 10)) + '-' + String(i % 10 + 1).padStart(2, '0')] = 1;
  dat('lpBonbonState', N.normalizeSave({ dau: { w: [0, 0, 1] }, gio: { best: 30000 }, ham: { best: 18 }, tiem: { best: 16 }, cd }), ['a-ndau', 'a-ndauk', 'a-ngio', 'a-nham', 'a-ntiem', 'a-ncd20', 'a-ncd60']);
  const sv = S.normalizeSave(), g = S.newGame({ seed: 1 }), doi = Object.keys(S.GHEP)[0]; S.GHEP[doi].can.forEach(p => { g.phep[p] = 1; }); for (let i = 0; i < 20; i++) S.chot(sv, Object.assign(g, { w: 20, diem: 45000 }), day); eq(sv.ghep, 20);
  dat('lpSliceState', S.normalizeSave(sv), ['a-lgh1', 'a-lgh20', 'a-ld20', 'a-lb45']);
  dat('lpRoeState', O.normalizeSave({ dau: { w: [0, 0, 1] }, kn: 100 }), ['a-edau', 'a-edauk', 'a-ekn']);
  const sao = {}; F.MAN.forEach(m => { sao[m.id] = 7; }); dat('lpRanState', F.docLuu({ sao, bestT: 300 }), ['a-rgsao', 'a-rgdem']);
  // Thử thách ngày: chơi hôm qua không tính cho hôm nay
  [['lpBlocksState', 'blocks.ngay', d => B.normalizeSave({ records: { daily: { day: d, started: true } } })], ['lpSwimState', 'swim.ngay', d => W.normalizeSave({ daily: { day: d, started: true } })], ['lpSliceState', 'slice.ngay', d => S.normalizeSave({ ngay: { d } })], ['lpRoeState', 'roe.ngay', d => O.normalizeSave({ ngay: { day: d, done: true } })]].forEach(([k, s, luu]) => {
    const ngay = Array.from({ length: 60 }, (_, i) => new Date(Date.UTC(2027, 0, 2 + i)).toISOString().slice(0, 10)).find(d => Q.dailyOf(d).some(q => q.k === s)), truoc = new Date(Date.parse(ngay) - 864e5).toISOString().slice(0, 10), viec = () => Q.view(store, ngay).daily.find(q => q.id === Q.dailyOf(ngay).find(x => x.k === s).id);
    set(k, luu(truoc)); store.setItem('lpQuests', '{}'); eq(viec().done, false, s + ' hôm qua'); set(k, luu(ngay)); eq(viec().done, true, s + ' hôm nay');
  });
});

test('Hành trình tân thủ: đủ game, việc của game không nạp guide.js đọc từ bản lưu; ai đã nhận hết bộ cũ thì không bật lại', () => {
  const vm = require('vm'), fs = require('fs'), path = require('path'), ma = fs.readFileSync(D.tep('kit/guide.js'), 'utf8');
  const mo = d => { const c = { localStorage: { getItem: k => (k in d ? d[k] : null), setItem: (k, v) => { d[k] = String(v); } }, location: { pathname: '/index.html' }, document: { dispatchEvent() {}, addEventListener() {} }, CustomEvent: function () {}, setTimeout() {}, clearInterval() {}, removeEventListener() {} }; c.window = c; vm.runInNewContext(ma, c); return c.LumaGuide; };
  const G = mo({}); eq(G.TASKS.some(t => t.id === 'card'), false); eq(['blocks', 'swim', 'reef', 'bonbon', 'slice', 'roe'].every(g => G.TASKS.some(t => t.id === g)), true); eq(G.TASKS.reduce((a, t) => a + t.gold, 0) + G.BONUS, 12); eq(G.isDone('slice'), false); eq(G.claim('slice'), 0);
  const H = mo({ lpSliceState: JSON.stringify({ van: 1 }) }); eq(H.isDone('slice'), true); eq(H.isDone('roe'), false); eq(H.claim('slice'), 1); eq(H.claim('slice'), 0);
  const cu = mo({ lpGuide: JSON.stringify({ bonus: 1, claimed: { checkin: 1, vault: 1, blocks: 1, reef: 1, swim: 1, card: 1 } }), lpRoeState: JSON.stringify({ games: 3 }) }), p = cu.progress(); eq(p.done, p.total); eq(p.bonus, true); eq(cu.next(), null); eq(cu.claim('roe'), 0);
});

// ---------- tách app 24/12/2026: LUMA World chỉ còn Vàng (docs/KE-HOACH-TACH-APP.md, việc số 4) ----------
const khoMoi = () => { const mem = {}; return { mem, getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } }; };
const viCard = (stats, extra) => JSON.stringify({ d: JSON.stringify(Object.assign({ stats }, extra || {})) });

test('Vòng quay và rương chỉ ra Vàng, trung bình một lượt không tăng quá 10% so với phần Vàng cũ', () => {
  const src = fs.readFileSync(D.tep('plaza/plaza.js'), 'utf8');
  const quay = new Function('return ' + src.match(/const EV_SPIN_PRIZES = (\[[\s\S]*?\]);/)[1])();
  eq(quay.length, 6); quay.forEach(p => { eq(p.gold > 0, true); eq(p.label, '+' + p.gold + ' Vàng'); eq('chip' in p, false); });
  const tbQuay = quay.reduce((a, p) => a + p.gold * p.w, 0) / quay.reduce((a, p) => a + p.w, 0);
  const CU_QUAY = 1.71;           // +1 (30%), +5K Chip (28%), +2 (20%), +3 (12%), +5 (7%), +10 (3%)
  if (tbQuay < CU_QUAY || tbQuay > CU_QUAY * 1.1) throw new Error('vòng quay trung bình ' + tbQuay);
  const ruong = src.match(/const ruongHomNay = (.*);$/m)[1], mo = x => new Function('Math', 'return (' + ruong + ')()')({ random: () => x });
  eq(mo(.1).map(p => p.gold).sort().join(), '1,1,2'); eq(mo(.9).map(p => p.gold).join(), '1,1,1');
  const tbRuong = .25 * 4 / 3 + .75, CU_RUONG = 1;     // cũ: +1, +2, +8K Chip → Vàng trung bình (1 + 2 + 0) / 3
  if (tbRuong < CU_RUONG || tbRuong > CU_RUONG * 1.1) throw new Error('rương trung bình ' + tbRuong);
  eq(/JACKPOT|nổ hũ|chipSm|prize\.chip/.test(src), false);
});

test('Tách app: việc Card đã xong mà chưa nhận thì trả Vàng một lần; đã nhận rồi thì không trả lại', () => {
  const Q = require(D.tep('kit/quests.js')), day = '2026-12-24', goc = Q.stats(khoMoi()), s = khoMoi();
  s.setItem('lpWallet', viCard({ hand: 200, win: 60, sd: 9, allin: 9, sng: 9, sngTop: 9, throw: 9, coach: 9, cat5: 9, bluff: 3 }, { main: { i: 2 }, side: { claimed: { 'a-hands100': 1 } } }));
  s.setItem('lpRank', JSON.stringify({ st: { r: 14, best: 12 } }));
  s.setItem('lpQuests', JSON.stringify({ day, base: goc, claimed: {}, wday: day, wbase: Object.assign({}, goc), wclaimed: {}, ach: { 'a-p4': 1 } }));
  // thành tích: a-p3 2, a-p5 5, a-p6 5, a-p7 2, a-bluff 5, a-rk16 10, a-rk12 20 = 49 (a-p1, a-p2, a-p100 đã trả bên Card cũ; a-p4 đã nhận ở Plaza); việc tuần Card 6
  const v = Q.view(s, day), ngay = v.late.gold - 49 - 6;
  if (![0, 2, 3].includes(ngay)) throw new Error('phần việc ngày lạ: ' + v.late.gold);
  eq(v.weekly[1].claimed, true, 'việc thay chỗ việc tuần Card coi như đã nhận'); eq(v.weekly.length, 4);
  eq('chips' in v.late, false); v.daily.concat(v.weekly).forEach(q => eq('chips' in q, false));
  eq(Q.view(s, day).late.gold, v.late.gold, 'mở lại không cộng thêm');
  eq(Q.claim(s, day, 'late').gold, v.late.gold); eq(Q.claim(s, day, 'late'), null); eq(Q.view(s, day).late, null);
  eq(Q.cardDone(s)['a-bluff'], 1); eq(Q.cardDone(s)['a-p4'], 1); eq(!!Q.cardDone(s)['a-sng10'], false);
  eq(Q.ACH.some(a => a.g === 'poker'), false); eq(Q.WEEKLY.flat().some(q => q.g === 'poker'), false); eq(Q.WEEKLY.length, 4);
  eq(Q.ACH.find(a => a.id === 'a-all7').n, 6);
  const m = khoMoi(); eq(Q.view(m, day).late, null, 'máy mới không có gì để trả');
});

test('Tách app: cấp Plaza giữ nguyên khi nâng cấp, chơi thêm Card không tăng cấp', () => {
  const Q = require(D.tep('kit/quests.js')), s = khoMoi();
  s.setItem('lpWallet', viCard({ hand: 500 })); s.setItem('lpBlocksState', JSON.stringify({ games: 7, lines: 30 }));
  const truoc = Q.capCua(500 + 7 + 3).lv;                   // bản cũ: 1 ván Card = 1 điểm, cộng điểm Blocks
  eq(Q.level(s).lv, truoc); eq(Q.level(s).pts, 510); eq(JSON.parse(s.getItem('lpQuests')).pk, 500);
  s.setItem('lpWallet', viCard({ hand: 9000 })); eq(Q.level(s).pts, 510); eq(Q.level(s).lv, truoc);
  Q.snap(s, '2026-12-25'); eq(Q.level(s).pts, 510);
  s.setItem('lpBlocksState', JSON.stringify({ games: 17, lines: 30 })); eq(Q.level(s).pts, 520, 'game còn lại vẫn góp điểm');
});

test('Điểm danh bù: mỗi 5 nhiệm vụ ngày xong trong tháng thêm 1 lượt, lượt đã dùng giữ nguyên', () => {
  const Q = require(D.tep('kit/quests.js')), s = khoMoi(), xong = d => { const o = JSON.parse(s.getItem('lpQuests')); Q.dailyOf(d).forEach(q => { o.base[q.k] = -999999; }); s.setItem('lpQuests', JSON.stringify(o)); };
  eq(C.MAKEUP_QUESTS_PER, 5); eq(Q.monthDone(s, '2026-12-10'), 0);
  xong('2026-12-10'); eq(Q.monthDone(s, '2026-12-10'), 5, 'việc hôm nay tính ngay');
  Q.snap(s, '2026-12-11'); eq(Q.monthDone(s, '2026-12-11'), 5, 'sang ngày vẫn giữ');
  xong('2026-12-11'); eq(Q.monthDone(s, '2026-12-11'), 10);
  Q.snap(s, '2027-01-01'); eq(Q.monthDone(s, '2027-01-01'), 0, 'tháng mới đếm lại');
  const st = C.freshState(); C.checkin(st, '2026-12-21');
  const het = C.makeupQuota(st, '2026-12-21', 0).left; st.checkin.makeupUsed = het;
  eq(C.makeupQuota(st, '2026-12-21', 4).left, 0); eq(C.makeupQuota(st, '2026-12-21', 5).left, 1); eq(C.makeupQuota(st, '2026-12-21', 12).left, 2);
  eq(st.checkin.makeupUsed, het);
});

test('Không dùng dải màu cắt theo chữ (background-clip:text): một số máy Android vẽ thành chữ đen', () => {
  const fs = require('fs'), path = require('path'), loi = [];
  (function di(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (/^(node_modules|vendor|docs|nguon|tools|\..*)$/.test(e.name) || e.name === 'selftest.js') continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) di(p);
      else if (/\.(css|html|js)$/.test(e.name) && /background-clip\s*:\s*text|backgroundClip\s*=\s*['"]text/i.test(fs.readFileSync(p, 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''))) loi.push(path.relative(__dirname, p));
    }
  })(__dirname);
  eq(loi.join(', '), '', 'dùng color đặc + text-shadow');
});

test('Hỏi tuổi: đúng ranh giới 13 và 18 xếp xuống nhóm nhỏ hơn; min 13 và 18', () => {
  const T = require(D.tep('kit/tuoi.js'));
  eq([14, 13, 12, 0].map(t => T.xep(2026 - t, 2026)).join(), 'thieu,nho,nho,nho');
  eq([17, 18, 19, 90].map(t => T.xep(2026 - t, 2026)).join(), 'thieu,thieu,lon,lon');
  eq([T.xep(2027, 2026), T.xep(1900, 2026), T.xep(0, 2026), T.xep(NaN, 2026), T.xep('2000', 2026)].join('|'), '||||');
  eq(['', 'nho', 'thieu', 'lon'].map(n => +T.du(n, 13) + '' + +T.du(n, 18)).join(), '00,00,10,11');
});

console.log(`\nĐẠT: ${pass} đạt, ${fail} lỗi`);
if (fail) process.exit(1);
