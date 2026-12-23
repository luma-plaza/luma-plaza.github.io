/* LUMA PLAZA — tự kiểm tra lõi & tính toàn vẹn tệp (chạy bằng Node: node selftest.js) */
'use strict';
const fs = require('fs');
const path = require('path');
const C = require('./core/plaza.js');

let pass = 0, fail = 0;
function test(name, fn) {
  try { fn(); pass++; console.log('ok  ', name); }
  catch (e) { fail++; console.error('FAIL', name, e.message); }
}
function eq(a, b, msg) { if (a !== b) throw new Error((msg || '') + ' got=' + JSON.stringify(a) + ' want=' + JSON.stringify(b)); }

test('danh mục có 7 game chung Sảnh Game, Poker & Hồ Cá đang mở, game nào cũng kiếm được Vàng', () => {
  eq(C.GAMES.length, 7);
  eq(C.gameById('poker').status, 'live');
  eq(C.gameById('fish').status, 'live');
  C.GAMES.forEach(g => eq(g.earnGold, true, g.id));
  const soon = C.GAMES.filter(g => g.status === 'soon');
  eq(soon.length, 0);
  eq(C.gameById('blocks').status, 'live');
});

test('đường dẫn mở Poker & Hồ Cá dùng đường dẫn tương đối chung 1 repo, game sắp mở trả null', () => {
  const poker = C.gameById('poker'), fish = C.gameById('fish'), swim = C.gameById('swim'), blocks = C.gameById('blocks');
  eq(C.resolveUrl(poker, true), 'poker/index.html');
  eq(C.resolveUrl(poker, false), 'poker/index.html');
  eq(C.resolveUrl(fish, true), 'fish/index.html');
  eq(C.resolveUrl(blocks, true), 'blocks/index.html');
  eq(C.resolveUrl(swim, true), 'swim/index.html'); eq(C.resolveUrl(C.gameById('slice'), true), 'slice/index.html');
  if (!fs.existsSync(path.join(__dirname, 'poker', 'index.html'))) throw new Error('thiếu poker/index.html');
  if (!fs.existsSync(path.join(__dirname, 'fish', 'index.html'))) throw new Error('thiếu fish/index.html');
  if (!fs.existsSync(path.join(__dirname, 'blocks', 'index.html'))) throw new Error('thiếu blocks/index.html');
  if (!fs.existsSync(path.join(__dirname, 'swim', 'index.html'))) throw new Error('thiếu swim/index.html');
  if (!fs.existsSync(path.join(__dirname, 'server', 'wrangler.toml'))) throw new Error('thiếu server/wrangler.toml');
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
  // Hết lượt miễn phí khi chưa chơi ván nào → bị chặn; không được bù ngày tương lai
  eq(C.makeupCheckin(st, '2026-12-21', 19, 0).ok, false);
  eq(C.makeupCheckin(st, '2026-12-21', 25, 20).ok, false);
  // Chơi 15 ván Poker (+3 lượt bù) → bù thêm 3 ngày để đủ 7 ngày và nhận mốc 7 ngày (+5 vàng)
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

test('Poker và Plaza cùng gói đổi Vàng, 1 Vàng = 3.000 Chip', () => {
  const poker = require('./poker/core/economy.js');
  eq(JSON.stringify(poker.EXCHANGE), JSON.stringify(C.EXCHANGE));
  eq(JSON.stringify(poker.SELL), JSON.stringify(C.SELL)); eq(poker.SELL_DAY, C.SELL_DAY);
  const pack = C.EXCHANGE.find(p => p.id === 'x1');
  eq(pack.gold, 1); eq(pack.chips, 3000);
});

test('đổi Vàng → Chip đúng tỉ giá và chặn khi thiếu Vàng', () => {
  const st = C.freshState(); st.gold = 10;
  const ok = C.exchangeLocal(st, 'x5');
  eq(ok.ok, true); eq(st.gold, 5); eq(st.chips, 35000);
  const bad = C.exchangeLocal(st, 'x20');
  eq(bad.ok, false); eq(st.gold, 5); eq(st.chips, 35000);
});

test('đổi Chip → Vàng mất 10%, chặn khi thiếu Chip hoặc quá trần ngày', () => {
  const st = C.freshState(); st.gold = 0; st.chips = 400000;
  eq(C.sellLocal(st, 's50', 60).ok, false); eq(st.chips, 400000);
  eq(C.sellLocal(st, 's100', 0).ok, true); eq(st.gold, 100); eq(st.chips, 70000); st.chips = 10000;
  eq(C.sellLocal(st, 's10', 0).ok, false); eq(st.gold, 100); eq(st.chips, 10000);
});

test('applyVault nhận số dư và hạn mức từ máy chủ VAULT', () => {
  const st = C.freshState();
  C.applyVault(st, { chips: 125000, gold: 88, cap: { day: '2026-12-21', chipsLeft: 99000000, goldLeft: 990, maxChips: 100000000, maxGold: 1000 } }, 12345);
  eq(st.chips, 125000); eq(st.gold, 88); eq(st.cap.maxGold, 1000); eq(st.syncedAt, 12345);
});

test('định dạng số fmt khớp chuẩn K/M/B', () => {
  eq(C.fmt(950), '950'); eq(C.fmt(10000), '10K'); eq(C.fmt(1250000), '1.25M'); eq(C.fmt(100000000), '100M');
});

test('mọi tệp khai báo trong sw.js đều tồn tại thật', () => {
  const sw = fs.readFileSync(path.join(__dirname, 'sw.js'), 'utf8');
  const m = sw.match(/const CORE = \[([\s\S]*?)\];/);
  if (!m) throw new Error('không thấy CORE');
  const files = [...m[1].matchAll(/'([^']+)'/g)].map(x => x[1]).filter(f => f !== './');
  files.forEach(f => {
    if (!fs.existsSync(path.join(__dirname, f))) throw new Error('thiếu tệp ' + f);
  });
});

test('Nhiệm vụ chung: tiến độ ngày = số liệu hiện tại − ảnh chụp đầu ngày, nhận một lần, xong 3 và 5 việc có rương, thành tích đã nhận bên Poker cũ không trả lại', () => {
  const Q = require('./kit/quests.js');
  const mem = {}; const store = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } };
  const setPoker = (stats, extra) => { store.setItem('lpWallet', JSON.stringify({ d: JSON.stringify(Object.assign({ stats }, extra || {})) })); };
  setPoker({ hand: 40, win: 10 }, { main: { i: 2, prog: 0 }, side: { claimed: { 'a-hands100': 1 } } });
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
  const d = Q.dailyOf(day); d.forEach(q => { const [g, k] = q.k.split('.'); const src = q.k === 'reef.ran' ? 'lpRanState' : q.k === 'reef.vua' ? 'lpVuaState' : { poker: 'lpWallet', blocks: 'lpBlocksState', swim: 'lpSwimState', reef: 'lpFishState', bonbon: 'lpBonbonState', slice: 'lpSliceState', roe: 'lpRoeState' }[g];
    if (g === 'poker') { const w = JSON.parse(JSON.parse(store.getItem('lpWallet')).d); w.stats[k] = (w.stats[k] || 0) + q.n; store.setItem('lpWallet', JSON.stringify({ d: JSON.stringify(w) })); }
    else { const o = JSON.parse(store.getItem(src)); const key = { 'blocks.games': 'games', 'blocks.lines': 'lines', 'swim.games': 'games', 'swim.pearls': 'pearls', 'swim.ve': 've', 'reef.sold': 'soldTotal', 'reef.orders': 'ordersDone', 'reef.ran': 'wins', 'reef.vua': 'van', 'bonbon.wins': 'wins', 'slice.games': 'van', 'slice.qua': 'qua', 'roe.games': 'games', 'roe.no': 'no', 'roe.muc': 'muc' }[q.k]; o[key] = (o[key] || 0) + q.n; store.setItem(src, JSON.stringify(o)); } });
  const v1 = Q.view(store, day); v1.daily.forEach(q => { eq(q.done, true, q.id); });
  let gold = 0; v1.daily.forEach(q => { const r = Q.claim(store, day, 'daily', q.id); gold += r.gold; eq(Q.claim(store, day, 'daily', q.id), null, 'không nhận hai lần'); });
  if (gold < 10 || gold > 15) throw new Error('tổng Vàng ngày bất thường ' + gold);
  Q.MOC.forEach(m => { eq(Q.claim(store, day, 'moc', m.id).gold, m.gold); eq(Q.claim(store, day, 'moc', m.id), null); });
  // sang ngày mới: ảnh chụp mới, tiến độ về 0
  const v2 = Q.view(store, '2026-12-22'); v2.daily.forEach(q => eq(q.prog, 0, q.id));
  // thành tích: nhiệm vụ cũ trong Poker đã nhận thì coi như đã nhận; chưa đủ thì không nhận được
  const ach = Q.view(store, '2026-12-22').ach, g = id => ach.filter(a => a.id === id)[0];
  eq(g('a-p1').claimed, true); eq(g('a-p2').claimed, true); eq(g('a-p3').claimed, false); eq(g('a-p100').claimed, true);
  eq(g('a-p4').done, false); eq(Q.claim(store, '2026-12-22', 'ach', 'a-p4'), null);
  eq(Q.claim(store, '2026-12-22', 'ach', 'a-b50'), null);
});

test('Nhiệm vụ ngày: 5 trong 7 game, xoay vòng đều, tổng Vàng không tăng khi thêm LUMA SLICE', () => {
  const Q = require('./kit/quests.js'), dem = {}; let max = 0;
  for (let i = 0; i < 420; i++) { const d = Q.dailyOf(new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10)); eq(d.length, 5); eq(JSON.stringify(Q.dailyOf(new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10))), JSON.stringify(d), 'ổn định trong ngày'); eq(new Set(d.map(q => q.g)).size, 5); d.forEach(q => { dem[q.g] = (dem[q.g] || 0) + 1; dem[q.id] = 1; }); max = Math.max(max, d.reduce((a, q) => a + q.gold, 0)); }
  ['poker', 'blocks', 'swim', 'reef', 'bonbon', 'slice', 'roe'].forEach(g => eq(dem[g], 300, g)); if (max > 15) throw new Error('quá nhiều Vàng: ' + max);
  Q.DAILY.slice.forEach(q => eq(dem[q.id], 1, 'việc ' + q.id + ' không bao giờ ra'));
  Q.DAILY.roe.forEach(q => eq(dem[q.id], 1, 'việc ' + q.id + ' không bao giờ ra'));
});

test('Nhiệm vụ chung: chấm đỏ "chưa xem" chỉ bật cho việc mới xong, mở xem là tắt, hồ sơ tính tổng tiến trình', () => {
  const Q = require('./kit/quests.js');
  const mem = {}; const store = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } };
  const day = '2026-12-21';
  store.setItem('lpBlocksState', JSON.stringify({ games: 0, lines: 0, best: 0 }));
  eq(Q.unseen(store, day, 'ach'), 0);
  store.setItem('lpBlocksState', JSON.stringify({ games: 60, lines: 10, best: 9000 }));   // xong 'a-b50' và 'a-bbest'
  eq(Q.unseen(store, day, 'ach'), 2); eq(Q.unseen(store, day, 'quest'), 0);
  Q.markSeen(store, day, 'ach'); eq(Q.unseen(store, day, 'ach'), 0, 'xem xong thì tắt');
  store.setItem('lpBlocksState', JSON.stringify({ games: 60, lines: 600, best: 9000 }));  // thêm 'a-b500'
  eq(Q.unseen(store, day, 'ach'), 1, 'việc mới xong thì bật lại');
  eq(Q.claim(store, day, 'ach', 'a-b50').gold, 10);
  const P = Q.profile(store, day); eq(P.ach.done, 1); eq(P.per.blocks.all, 9); eq(P.per.plaza.all, 9); eq(P.per.bonbon.all, 8); eq(P.per.roe.all, 6);
  if (P.pct < 1) throw new Error('tổng tiến trình phải > 0');
});

test('Nhiệm vụ tuần, thưởng dồn khi quên nhận, nâng từ bản lưu cũ', () => {
  const Q = require('./kit/quests.js'), mem = {}, store = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } }, set = (k, o) => store.setItem(k, JSON.stringify(o));
  const choi = t => { set('lpWallet', { d: JSON.stringify({ stats: { hand: 200 * t, win: 60 * t, sd: 9 * t, allin: 9 * t, sng: 9 * t, sngTop: 9 * t, throw: 9 * t, coach: 9 * t, cat5: 9 * t } }) }); set('lpBlocksState', { games: 9 * t, lines: 300 * t }); set('lpSwimState', { games: 9 * t, pearls: 99 * t, dist: 2e4 * t }); set('lpFishState', { soldTotal: 9 * t, ordersDone: 9 * t }); set('lpBonbonState', { levels: {}, wins: 20 * t }); set('lpSliceState', { v: 2, van: 9 * t, qua: 900 * t }); set('lpRoeState', { games: 9 * t, no: 2000 * t, muc: 9 * t }); };
  choi(1); eq(Q.view(store, '2026-12-22').weekly.every(q => q.prog === 0), true, 'tính từ lúc chụp'); choi(2);
  let v = Q.view(store, '2026-12-22'); eq(v.done, 5); eq(v.moc.every(m => m.done), true); eq(v.weekly.length, 4); eq(v.weekly.filter(q => q.done).length, 3); eq(v.weekly[0].prog, 5); eq(v.daysLeft, 6);
  const nay = Q.waiting(v), tong = nay.reduce((a, q) => a + q.gold, 0), w0 = v.weekly[1]; eq(Q.claim(store, '2026-12-22', 'weekly', w0.id).gold, w0.gold); eq(Q.claim(store, '2026-12-22', 'weekly', w0.id), null);
  v = Q.view(store, '2026-12-23'); eq(v.late.gold, tong - v.weekly.filter(q => q.done).reduce((a, q) => a + q.gold, 0), 'việc ngày quên nhận thì dồn'); eq(v.done, 0); eq(v.weekly[0].prog, 5, 'việc tuần giữ qua ngày');
  v = Q.view(store, '2026-12-28'); eq(v.weekly.every(q => q.prog === 0 && !q.claimed), true, 'thứ Hai sang tuần mới'); eq(v.late.gold, tong - w0.gold); eq(v.daysLeft, 7);
  eq(Q.claim(store, '2026-12-28', 'late').gold, tong - w0.gold); eq(Q.claim(store, '2026-12-28', 'late'), null);
  // bản lưu cũ: đã nhận quà "đủ 4 việc" hôm nay thì không nhận lại qua rương
  const cu = {}; Object.keys(Q.stats(store)).filter(k => !/^bonbon|ciM/.test(k)).forEach(k => { cu[k] = Q.stats(store)[k]; }); set('lpQuests', { day: '2026-12-28', base: cu, claimed: {}, bonus: 1, ach: { 'a-b50': 1 } });
  v = Q.view(store, '2026-12-28'); eq(v.moc.every(m => m.claimed), true); eq(v.daily.every(q => q.prog === 0), true); eq(v.ach.find(a => a.id === 'a-b50').claimed, true); eq(Q.waiting(v).length, 0);
  // Card nhận bản mới chỉ trả Chip (ghi 2): Vàng vẫn nhận ở Plaza; bản cũ (ghi 1) đã trả Vàng rồi
  const E = require('./poker/core/economy.js'), w = E.fresh(); w.stats.hand = 100; w.side.prog['a-hands100'] = 100; eq(E.claim(w, '2026-12-28', 'side', 'a-hands100').gold, 0); set('lpWallet', { d: JSON.stringify(w) });
  eq(Q.view(store, '2026-12-28').ach.find(a => a.id === 'a-p100').claimed, false); w.side.claimed['a-hands100'] = 1; set('lpWallet', { d: JSON.stringify(w) }); eq(Q.view(store, '2026-12-28').ach.find(a => a.id === 'a-p100').claimed, true);
});

test('Kho ngoại tuyến: bản cũ trả lời sau khi kho đã bị dọn thì không tạo lại kho; chỉ dọn kho cũ hơn', () => {
  const vm = require('vm'), fs = require('fs'), path = require('path');
  for (const [f, me, kia] of [['sw.js', 'lpz-v', 'lp-v'], ['poker/sw.js', 'lp-v', 'lpz-v']]) {
    let tre; const kho = new Map(), nghe = {}, P = v => { const q = { then: g => { const r = g ? g(v) : v; return r && r.then ? r : P(r); }, catch: () => q }; return q; };      // lời hứa chạy ngay, để kiểm không cần chờ
    const mo = k => { if (!kho.has(k)) kho.set(k, new Map()); const m = kho.get(k); return { put: (r, v) => P(m.set(r.url, v)), match: r => P(m.get(r.url)), addAll: () => P() }; };
    const caches = { open: k => P(mo(k)), has: k => P(kho.has(k)), delete: k => P(kho.delete(k)), keys: () => P([...kho.keys()]), match: (r, o) => P(o && o.cacheName ? (kho.get(o.cacheName) || new Map()).get(r.url) : [...kho.values()].map(m => m.get(r.url)).find(Boolean)) };
    const PA = { all: () => P() }, res = { ok: true, type: 'basic', clone: () => 'bản sao' };
    const self = { addEventListener: (k, g) => { nghe[k] = g; }, skipWaiting: () => {}, clients: { claim: () => {} } };
    const BAN = vm.runInNewContext(fs.readFileSync(path.join(__dirname, f), 'utf8') + ';BAN', { self, caches, Promise: PA, URL, setTimeout: g => { tre = g; }, location: { origin: 'https://a.b' }, fetch: () => P(res), Response: { error: () => 'lỗi' } });
    const xin = (u, mode) => { let ra; nghe.fetch({ request: { url: 'https://a.b/' + u, method: 'GET', mode, headers: { has: () => false } }, respondWith: p => { p.then(v => { ra = v; }); }, waitUntil: () => {} }); return ra; };
    eq(xin('x/a.js'), res); eq(xin('x/a.webp'), res); eq([...kho.keys()].join(), '', f + ': kho đã bị dọn mà tạo lại');
    mo(BAN); xin('x/a.webp'); eq(kho.get(BAN).get('https://a.b/x/a.webp'), 'bản sao', f + ': còn kho thì vẫn lưu'); eq(xin('x/a.webp'), 'bản sao', f + ': đọc từ kho');
    mo(me + '1'); mo(me + '99999'); mo(kia + '1'); xin('index.html', 'navigate'); eq([...kho.keys()].sort().join(), [BAN, me + '99999', kia + '1'].sort().join(), f + ': dọn');
    nghe.activate({ waitUntil: () => {} }); mo(me + '1'); tre(); eq(kho.has(me + '1'), false, f + ': kho bị mở lại lúc lên bản phải được dọn sau vài giây');
  }
});

test('Thành tựu mới: BONBON, rank Card, sách cá, sổ Swim, bạn bè tính từ dữ liệu đã lưu', () => {
  const Q = require('./kit/quests.js'), mem = {}, store = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } }, set = (k, o) => store.setItem(k, JSON.stringify(o)), day = '2026-12-22';
  const xong = d => Q.view(store, d || day).ach.filter(a => a.done).map(a => a.id).sort().join();
  eq(xong(), '', 'máy mới chưa có gì');
  eq(new Set(Q.ACH.map(a => a.id)).size, Q.ACH.length, 'mã không trùng');
  Q.ACH.forEach(a => { if (!(a.k in Q.stats(store))) throw new Error('thiếu số liệu ' + a.k); });
  const lv = {}; for (let i = 1; i <= 20; i++) lv['L' + i] = 3; set('lpBonbonState', { levels: lv }); eq(xong(), 'a-n1,a-n10,a-n20,a-ns60');
  set('lpBonbonState', {}); set('lpRank', { st: { r: 14, best: 12 } }); eq(xong(), 'a-rk12,a-rk16'); set('lpRank', { st: { r: 1, best: 1 } }); eq(xong(), 'a-rk1,a-rk12,a-rk16,a-rk4,a-rk8'); set('lpRank', {});
  set('lpFishState', { book: { guppy: { normal: 1 }, koi: { gold: 1 }, neon: {} }, tanks: { a: { owned: true }, b: { owned: false } } }); eq(Q.stats(store)['reef.kinds'], 2); eq(xong(), 'a-rvar'); set('lpFishState', {});
  set('lpSwimState', { so: 24 }); eq(xong(), 'a-sso24,a-sso8'); set('lpSwimState', {});
  Q.friends(store, 5); Q.friends(store, 2); eq(xong(), 'a-fr1,a-fr5', 'bớt bạn không mất'); eq(xong('2026-12-23'), 'a-fr1,a-fr5', 'sang ngày vẫn giữ');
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

console.log(`\nĐẠT: ${pass} đạt, ${fail} lỗi`);
if (fail) process.exit(1);
