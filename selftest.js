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

test('danh mục có 4 game chung Sảnh Game, Poker đang mở, game nào cũng kiếm được Vàng', () => {
  eq(C.GAMES.length, 4);
  const poker = C.gameById('poker');
  eq(poker.status, 'live');
  C.GAMES.forEach(g => eq(g.earnGold, true, g.id));
  const soon = C.GAMES.filter(g => g.status === 'soon');
  eq(soon.length, 3);
});

test('đường dẫn mở Poker dùng đường dẫn tương đối chung 1 repo, game sắp mở trả null', () => {
  const poker = C.gameById('poker'), farm = C.gameById('farm');
  eq(C.resolveUrl(poker, true), 'poker/index.html');
  eq(C.resolveUrl(poker, false), 'poker/index.html');
  eq(C.resolveUrl(farm, true), null);
  if (!fs.existsSync(path.join(__dirname, 'poker', 'index.html'))) throw new Error('thiếu poker/index.html');
  if (!fs.existsSync(path.join(__dirname, 'server', 'wrangler.toml'))) throw new Error('thiếu server/wrangler.toml');
});

test('điểm danh 7 ngày liên tiếp cộng đúng Vàng và không nhận trùng ngày', () => {
  const st = C.freshState();
  const r1 = C.checkin(st, '2026-12-21'); eq(r1.day, 1); eq(r1.gold, 5);
  eq(C.checkin(st, '2026-12-21'), null);
  const r2 = C.checkin(st, '2026-12-22'); eq(r2.day, 2); eq(r2.gold, 5);
  const r3 = C.checkin(st, '2026-12-23'); eq(r3.day, 3); eq(r3.gold, 8);
  // đứt chuỗi → quay về ngày 1
  const r4 = C.checkin(st, '2026-12-26'); eq(r4.day, 1); eq(r4.gold, 5);
  eq(st.gold, 23);
});

test('đổi Vàng → Chip một chiều đúng tỉ giá và chặn khi thiếu Vàng', () => {
  const st = C.freshState(); st.gold = 10;
  const ok = C.exchangeLocal(st, 'x5');
  eq(ok.ok, true); eq(st.gold, 5); eq(st.chips, 30000);
  const bad = C.exchangeLocal(st, 'x20');
  eq(bad.ok, false); eq(st.gold, 5); eq(st.chips, 30000);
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

console.log(`\nĐẠT: ${pass} đạt, ${fail} lỗi`);
if (fail) process.exit(1);
