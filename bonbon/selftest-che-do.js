/* Kiểm luật Giờ vàng (bonbon/core/gio.js) và Hầm sô-cô-la (bonbon/core/ham.js). Chạy: node bonbon/selftest-che-do.js */
'use strict';
const assert = require('assert');
const M = require('./core/match3.js'), B = require('./core/bot.js'), G = require('./core/gio.js'), H = require('./core/ham.js'), LEVELS = require('./core/levels.js');
let dem = 0;
const test = (ten, fn) => { try { fn(); dem++; console.log('  ✓ ' + ten); } catch (e) { console.error('  ✗ ' + ten + '\n' + e.stack); process.exitCode = 1; } };
const DAY = '2026-12-24', ngau = s => () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
const di = (L, g, r) => { const m = B.choose(g, .75, r), x = L.swap(g, m.a, m.b); assert.ok(x.ok); return x.steps; };
const dayDu = g => { assert.ok(g.cells.every(h => h.length === 8 && h.every(Boolean)), 'bàn có ô trống'); assert.strictEqual(M.findGroups(g).length, 0, 'còn hàng chưa nổ'); };

console.log('GIỜ VÀNG');
test('viên đặc biệt cộng giây, cả ván có trần, bước diễn ghi đúng số được cộng', () => {
  let day = 0; for (let s = 1; s <= 12; s++) {
    const g = G.newGame(s), r = ngau(s); let cong = 0;
    for (let i = 0; i < 90; i++) { const cu = g.gio.con, st = di(G, g, r); const them = st.reduce((t, x) => t + (x.giay || 0), 0); cong += them; assert.strictEqual(g.gio.con, cu + them); assert.ok(st.every(x => !x.giay || x.born.length)); dayDu(g); assert.ok(!g.over); }
    assert.strictEqual(cong, g.gio.them); assert.ok(cong <= G.THEM_MAX); if (cong === G.THEM_MAX) day++;
  }
  assert.ok(day > 0, 'chưa ván nào chạm trần');
});
test('hết giờ: báo đúng một lần, viên đặc biệt tự nổ, sau đó không đi được nữa', () => {
  let no = 0; for (let s = 1; s <= 10; s++) {
    const g = G.newGame(s), r = ngau(s); for (let i = 0; i < 6; i++) di(G, g, r);
    assert.ok(!G.tru(g, 100)); assert.ok(!G.tru(g, -5)); assert.ok(!G.tru(g, NaN)); assert.ok(G.tru(g, 1e6)); assert.strictEqual(g.gio.con, 0);
    const m = M.findMove(g); assert.ok(!G.swap(g, m.a, m.b).ok); const cu = g.score, st = G.het(g);
    assert.ok(g.over && !g.won); assert.strictEqual(st[st.length - 1].t, 'lose'); assert.strictEqual(st.filter(x => x.t === 'lose').length, 1); assert.ok(g.cells.every(h => h.every(c => c && !c.s))); if (g.score > cu) no++;
    assert.deepStrictEqual(G.het(g), []); assert.ok(!G.tru(g, 50)); assert.ok(!M.canRescue(g));
  }
  assert.ok(no > 0);
});
test('lưu rồi mở lại đúng ván và đúng giờ còn lại, bản lưu bị sửa thì bỏ', () => {
  const g = G.newGame(4), r = ngau(4); for (let i = 0; i < 9; i++) { di(G, g, r); G.tru(g, 1234.5); }
  const o = JSON.parse(JSON.stringify(G.pack(g))), h = G.load(o); assert.ok(h); assert.deepStrictEqual([h.cells, h.score, h.gio, h.rs, h.movesUsed], [g.cells, g.score, g.gio, g.rs, 9]);
  const sai = f => { const x = M.clone(o); f(x); assert.strictEqual(G.load(x), null); };
  sai(x => { x.gio.con = 999999; }); sai(x => { x.gio.con = 0; }); sai(x => { x.gio.them = -1; }); sai(x => { x.score = -5; }); sai(x => { delete x.gio; }); sai(x => { x.cells[1][1] = null; }); assert.strictEqual(G.load(null), null);
});
test('Vàng theo mốc điểm, kỷ lục, trần ngày', () => {
  const s = M.newSave(), van = d => ({score: d}); assert.deepStrictEqual([0, ...G.MOC].map(d => G.nhan(s, van(d), DAY).gold), [0, 1, 2, 3, 4]); assert.strictEqual(G.vang(G.MOC[0] - 1), 0);
  assert.strictEqual(s.gio.best, G.MOC[3]); assert.ok(!G.nhan(s, van(5), DAY).kyLuc); assert.strictEqual(s.gio.n, 6);
  s.goldToday = M.DAILY_GOLD_CAP - 1; assert.strictEqual(G.nhan(s, van(1e6), DAY).gold, 1); assert.strictEqual(G.nhan(s, van(1e6), DAY).gold, 0); assert.strictEqual(G.nhan(s, van(1e6), '2026-12-25').gold, 4);
  assert.deepStrictEqual(M.normalizeSave(JSON.parse(JSON.stringify(s))).gio, s.gio); assert.deepStrictEqual(G.chuan('rác'), {best: 0, n: 0});
});

console.log('HẦM SÔ-CÔ-LA');
test('bàn đầu: nửa trên kẹo, nửa dưới có đất, không hàng nào nổ sẵn, luôn có nước đi', () => {
  for (let s = 1; s <= 200; s++) { const g = H.newGame(s); dayDu(g); assert.ok(M.findMove(g)); assert.ok(g.cells.slice(0, 4).every(h => h.every(c => c.k === 'p'))); assert.ok(g.cells.slice(4).every(h => h.some(c => c.k !== 'p'))); }
});
test('đào: mét, lượt thưởng và ảnh bàn khớp từng bước; sô-cô-la không lan', () => {
  let sut = 0, qua = 0; for (let s = 1; s <= 60; s++) {
    const g = H.newGame(s), r = ngau(s);
    while (!g.over) {
      const cu = {m: g.moves, sau: g.ham.sau}, st = di(H, g, r), dao = st.filter(x => x.t === 'dao'); dayDu(g); assert.ok(dao.length <= 1); assert.ok(!st.some(x => x.t === 'choc' || x.t === 'win'));
      const luot = st.reduce((t, x) => t + (x.qua || 0) + (x.t === 'dao' ? x.luot : 0), 0); assert.strictEqual(g.moves, cu.m - 1 + luot); assert.strictEqual(g.lv.moves, H.LUOT + g.ham.them); assert.strictEqual(g.movesUsed, g.lv.moves - g.moves);
      if (dao[0]) { sut++; const i = st.indexOf(dao[0]), t = [...st.slice(0, i)].reverse().find(x => x.board).board; assert.deepStrictEqual(dao[0].board.slice(0, 8 - dao[0].k), t.slice(dao[0].k)); assert.strictEqual(g.ham.sau, cu.sau + dao[0].k); } else assert.strictEqual(g.ham.sau, cu.sau);
      qua += st.reduce((t, x) => t + (x.qua || 0), 0); assert.strictEqual(g.over, g.moves <= 0); if (!g.over) assert.ok(M.findMove(g)); assert.ok(g.movesUsed < 2000);
    }
  }
  assert.ok(sut > 100 && qua > 20, sut + ' ' + qua);
});
test('lưu rồi mở lại đúng ván, bản lưu bị sửa thì bỏ', () => {
  let n = 0; for (let s = 1; s <= 25; s++) {
    const g = H.newGame(s), r = ngau(s); for (let i = 0; i < 14 && !g.over; i++) di(H, g, r); if (g.over) continue; n++;
    const o = JSON.parse(JSON.stringify(H.pack(g))), h = H.load(o); assert.ok(h, 'hạt ' + s); assert.deepStrictEqual([h.cells, h.moves, h.score, h.ham, h.rs, h.lv.moves], [g.cells, g.moves, g.score, g.ham, g.rs, g.lv.moves]);
    const m = M.findMove(g); H.swap(g, m.a, m.b); H.swap(h, m.a, m.b); assert.deepStrictEqual(h.cells, g.cells);
    const sai = f => { const x = M.clone(o); f(x); assert.strictEqual(H.load(x), null); }; sai(x => { x.moves += 5; }); sai(x => { x.ham.them += 1; }); sai(x => { x.ham.sau = -1; }); sai(x => { x.ham.them = 1e6; }); sai(x => { delete x.ham; });
  }
  assert.ok(n > 15);
});
test('Vàng theo mét, kỷ lục, trần ngày; hai chế độ mở sau màn 5', () => {
  const s = M.newSave(), van = d => ({ham: {sau: d}}); assert.deepStrictEqual([0, ...H.MOC].map(d => H.nhan(s, van(d), DAY).gold), [0, 1, 2, 3, 4, 5, 6]); assert.strictEqual(s.ham.best, H.MOC[5]);
  s.goldToday = M.DAILY_GOLD_CAP - 2; assert.strictEqual(H.nhan(s, van(999), DAY).gold, 2); assert.deepStrictEqual(M.normalizeSave(JSON.parse(JSON.stringify(s))).ham, s.ham);
  for (const L of [G, H]) { const t = M.newSave(); assert.ok(!L.open(t, LEVELS)); t.levels[LEVELS[4].id] = 1; assert.ok(L.open(t, LEVELS)); }
});
test('thắng lại màn cũ: 1 Vàng, tối đa 10 lần mỗi ngày, sao mới không tính vào lượt đó', () => {
  const s = M.newSave(); assert.strictEqual(M.claimLevel(s, 'L1', 2, DAY).gold, 2); let v = 0; for (let i = 0; i < 14; i++) v += M.claimLevel(s, 'L1', 2, DAY).gold; assert.strictEqual(v, M.LAI_NGAY);
  assert.strictEqual(M.claimLevel(s, 'L1', 3, DAY).gold, 1); const t = M.normalizeSave(JSON.parse(JSON.stringify(s))); assert.strictEqual(M.claimLevel(t, 'L1', 3, DAY).gold, 0); assert.strictEqual(M.claimLevel(t, 'L1', 1, '2026-12-25').gold, 1);
});
console.log(dem + ' bài đạt');
