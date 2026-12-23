/* Kiểm luật Đấu đầu bếp (bonbon/core/dau.js). Chạy: node bonbon/selftest-dau.js */
'use strict';
const assert = require('assert');
const M = require('./core/match3.js'), B = require('./core/bot.js'), D = require('./core/dau.js'), LEVELS = require('./core/levels.js');
let dem = 0;
const test = (ten, fn) => { try { fn(); dem++; console.log('  ✓ ' + ten); } catch (e) { console.error('  ✗ ' + ten + '\n' + e.stack); process.exitCode = 1; } };
const DAY = '2026-12-24';
const choi = (muc, seed, moi) => {
  const g = D.newGame(muc, seed), r = (() => { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; })();
  while (!g.over) { const m = D.phe(g) ? D.chonMay(g) : B.choose(g, .75, r), x = D.swap(g, m.a, m.b); assert.ok(x.ok); if (moi) moi(g, x); }
  return g;
};

test('thay phiên, mỗi bên 12 nước, điểm vào đúng người đi', () => {
  let n = [0, 0], truoc = [0, 0];
  const g = choi(1, 7, (h, x) => { assert.strictEqual(x.phe, (h.movesUsed - 1) % 2); n[x.phe]++; assert.ok(h.dau.diem[x.phe] > truoc[x.phe]); assert.strictEqual(h.dau.diem[1 - x.phe], truoc[1 - x.phe]); truoc = h.dau.diem.slice(); assert.strictEqual(h.dau.diem[0] + h.dau.diem[1], h.score); });
  assert.deepStrictEqual(n, [D.LUOT, D.LUOT]); assert.ok(g.over); assert.strictEqual(D.thang(g), g.dau.diem[0] >= g.dau.diem[1]);
});
test('số nước còn lại của từng bên', () => {
  const g = D.newGame(0, 3); assert.deepStrictEqual([D.con(g, 0), D.con(g, 1)], [12, 12]);
  let m = M.findMove(g); D.swap(g, m.a || m[0], m.b || m[1]); assert.deepStrictEqual([D.con(g, 0), D.con(g, 1)], [11, 12]);
  m = D.chonMay(g); D.swap(g, m.a, m.b); assert.deepStrictEqual([D.con(g, 0), D.con(g, 1)], [11, 11]);
});
test('nước sai không mất lượt, không có Nước cứu', () => {
  const g = D.newGame(1, 5); assert.ok(!D.swap(g, [0, 0], [5, 5]).ok); assert.strictEqual(g.movesUsed, 0);
  const m = B.moves(g)[0]; D.swap(g, m.a, m.b); assert.ok(!M.undo(g)); assert.ok(!M.canRescue(g));
});
test('máy không nhìn trộm: đổi hạt giống kẹo sắp rơi thì máy vẫn chọn y nước đó, và không sửa bàn', () => {
  for (const muc of [0, 1, 2]) for (let s = 1; s < 6; s++) {
    const g = D.newGame(muc, s); let m = B.moves(g)[0]; D.swap(g, m.a, m.b);
    const h = M.clone(g); h.rs = 12345 + s; const truoc = JSON.stringify(g), a = D.chonMay(g), b = D.chonMay(h);
    assert.strictEqual(JSON.stringify(g), truoc); assert.deepStrictEqual([a.a, a.b], [b.a, b.b]);
  }
});
test('lưu rồi mở lại đúng ván, bản lưu bị sửa thì bỏ', () => {
  const g = D.newGame(2, 11); for (let i = 0; i < 5; i++) { const m = D.chonMay(g); D.swap(g, m.a, m.b); }
  const o = JSON.parse(JSON.stringify(D.pack(g))), h = D.load(o); assert.ok(h);
  assert.deepStrictEqual([h.cells, h.moves, h.score, h.dau, h.rs, D.phe(h)], [g.cells, g.moves, g.score, g.dau, g.rs, 1]);
  const sai = f => { const x = M.clone(o); f(x); assert.strictEqual(D.load(x), null); };
  sai(x => { x.dau.diem[0] += 500; }); sai(x => { x.dau.muc = 5; }); sai(x => { x.moves++; }); sai(x => { x.cells[0][0] = {k: 'la'}; }); sai(x => { delete x.dau; }); assert.strictEqual(D.load(null), null);
});
test('Vàng: thắng 2/3/5, thua 1, 5 trận mỗi ngày, chịu trần ngày, sang ngày tính lại', () => {
  const van = (muc, w) => ({over: true, dau: {muc, diem: w ? [2, 1] : [1, 2]}}), s = M.newSave();
  assert.deepStrictEqual([0, 1, 2].map(m => D.nhan(s, van(m, true), DAY).gold), [2, 3, 5]);
  assert.strictEqual(D.nhan(s, van(2, false), DAY).gold, 1); assert.strictEqual(D.conTran(s, DAY), 1);
  assert.strictEqual(D.nhan(s, van(2, true), DAY).gold, 5); const r = D.nhan(s, van(2, true), DAY); assert.strictEqual(r.gold, 0); assert.ok(r.het);
  assert.strictEqual(s.goldToday, 16); assert.deepStrictEqual(s.dau.w, [1, 1, 3]); assert.deepStrictEqual(s.dau.l, [0, 0, 1]);
  assert.strictEqual(D.nhan(s, van(0, true), '2026-12-25').gold, 2);
  s.goldToday = M.DAILY_GOLD_CAP - 1; assert.strictEqual(D.nhan(s, van(2, true), '2026-12-25').gold, 1); assert.strictEqual(s.goldToday, M.DAILY_GOLD_CAP);
  const n = M.normalizeSave(JSON.parse(JSON.stringify(s))); assert.deepStrictEqual(n.dau, s.dau, 'bản lưu giữ phần đấu'); assert.deepStrictEqual(D.chuan('rác'), D.chuan(null));
});
test('mở sau màn 5; hòa điểm tính người chơi thắng', () => {
  const s = M.newSave(); assert.ok(!D.open(s, LEVELS)); s.levels[LEVELS[4].id] = 1; assert.ok(D.open(s, LEVELS)); assert.ok(D.thang({over: true, dau: {diem: [5, 5]}}));
});
test('ba mức khó dần với cùng một tay chơi vừa', () => {
  const N = 60, w = [0, 1, 2].map(muc => { let k = 0; for (let i = 0; i < N; i++) if (D.thang(choi(muc, 100 + i * 7919))) k++; return k / N; });
  console.log('    tay vừa thắng ' + w.map(x => Math.round(x * 100) + '%').join(' / ')); assert.ok(w[0] > w[1] && w[1] > w[2] && w[0] >= .65 && w[2] >= .15, w.join());
});
console.log(dem + ' bài đạt');
