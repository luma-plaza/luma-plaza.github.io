/* Tự kiểm chế độ Tiệm đông khách (bonbon/core/tiem.js) — chạy bằng Node */
'use strict';
const assert = require('assert');
const M = require('./core/match3.js'), T = require('./core/tiem.js'), LEVELS = require('./core/levels.js'), {van} = require('./tools/mo-phong-tiem.js');
let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { console.log('  LỖI  ' + name + '\n       ' + (e && e.stack ? e.stack.split('\n').slice(0, 4).join('\n       ') : e)); process.exitCode = 1; }
}
const D = '2026-12-23', J = x => JSON.parse(JSON.stringify(x));
const di = g => { const h = M.hint(g); return T.swap(g, h.a, h.b); };

test('Dãy khách cùng ngày giống nhau, khác ngày khác nhau; đơn đúng luật', () => {
  const a = Array.from({length: 60}, (_, i) => T.khach(D, i)); assert.deepStrictEqual(a, Array.from({length: 60}, (_, i) => T.khach(D, i)));
  assert.notDeepStrictEqual(a, Array.from({length: 60}, (_, i) => T.khach('2026-12-24', i)));
  a.forEach((k, i) => {
    assert.ok(k.mon.length >= 1 && k.mon.length <= 2 && k.ai >= 0 && k.ai < T.KHACH); k.mon.forEach(m => assert.ok(m.n > 0 && m.d === 0));
    if (k.mon.length === 2) assert.notDeepStrictEqual([k.mon[0].k, k.mon[0].c], [k.mon[1].k, k.mon[1].c]);
    if (i < 3) k.mon.forEach(m => assert.strictEqual(m.k, 'mau')); if (i < 15) assert.strictEqual(k.vat, '');
  });
});
test('Đơn đang chọn được giao trước, dư mới sang đơn kia', () => {
  for (const chon of [0, 1]) {
    const g = T.newGame(D, 5); g.tiem.don = [0, 1].map(() => ({ai: 0, mon: [{k: 'mau', c: 0, n: 3, d: 0}], luot: 3, vat: ''}));
    g.tiem.don[1].ai = 1; T.chon(g, chon); let r; for (let i = 0; i < 40 && !(g.tiem.don[0].mon[0].d + g.tiem.don[1].mon[0].d) && !g.tiem.so; i++) { r = di(g); }
    const ds = r.steps.filter(s => s.t === 'clear').flatMap(s => s.giao); assert.ok(ds.length); assert.strictEqual(ds[0].i, chon);
  }
});
test('Số giao khớp số viên nổ ở mọi bước; đơn xong thì thêm lượt và có khách mới', () => {
  let giao = 0, khach = 0;
  for (let s = 0; s < 40; s++) {
    const g = T.newGame(D, 100 + s);
    for (let n = 0; n < 300 && !g.over; n++) {
      const truoc = J(g.tiem), m0 = g.moves, r = di(g), don = J(truoc.don); let them = 0;
      for (const st of r.steps) {
        if (st.t === 'clear') { const mau = {}; st.cleared.forEach((c, j) => { if (c.c >= 0 && !(st.combo && j < 2)) mau[c.c] = (mau[c.c] || 0) + 1; });
          for (const q of st.giao) { const m = don[q.i].mon[q.j]; m.d += q.n; assert.ok(m.d <= m.n); if (m.k === 'mau') { mau[m.c] -= q.n; assert.ok(mau[m.c] >= 0); } } }
        if (st.t === 'giao') { giao++; them += st.luot; assert.ok(T.xong(don[st.i])); }
        if (st.t === 'khach') { khach++; don[st.i] = st.don; }
      }
      assert.strictEqual(g.moves, m0 - 1 + them); assert.deepStrictEqual(don, J(g.tiem.don)); assert.ok(g.tiem.don.every(d => !T.xong(d))); assert.notStrictEqual(g.tiem.don[0].ai, g.tiem.don[1].ai);
      assert.strictEqual(g.over, g.moves <= 0); if (!g.over) assert.ok(M.findMove(g) && !M.findGroups(g).length);
    }
  }
  assert.ok(giao > 100 && giao === khach, giao + ' ' + khach);
});
test('Lưu ván dở rồi mở lại y nguyên, đi tiếp ra cùng kết quả; dữ liệu sửa tay bị bỏ', () => {
  for (let s = 0; s < 20; s++) {
    const g = T.newGame(D, 900 + s); for (let n = 0; n < 5 + s * 2 && !g.over; n++) di(g); if (g.over) continue;
    const o = J(T.pack(g)), b = T.load(o, D); assert.ok(b, 'hạt ' + s); assert.deepStrictEqual(J(b.cells), J(g.cells)); assert.deepStrictEqual(J(b.tiem), J(g.tiem));
    const h = M.hint(g); assert.deepStrictEqual(J(T.swap(g, h.a, h.b).steps), J(T.swap(b, h.a, h.b).steps));
    assert.strictEqual(T.load(o, '2026-12-24'), null);
    for (const f of [x => { x.tiem.so += 5; }, x => { x.tiem.don[0].mon[0].n = 1; }, x => { x.tiem.don[0].mon[0].d = 99; }, x => { x.moves += 9; }, x => { x.tiem.them += 9; x.moves += 9; }]) { const x = J(o); f(x); assert.strictEqual(T.load(x, D), null); }
  }
});
test('Nước cứu trả lại cả bàn, đơn và số khách; hết lượt vẫn cứu được, lưu cả lúc chờ', () => {
  let thu = 0;
  for (let s = 0; s < 30; s++) {
    const g = T.newGame(D, 40 + s); let c = null; for (let n = 0; n < 400 && !g.over; n++) { c = J({cells: g.cells, tiem: Object.assign({}, g.tiem, {undo: 0}), moves: g.moves, l: g.lv.moves}); di(g); }
    assert.ok(g.over && T.canRescue(g)); const b = T.load(J(T.pack(g)), D); assert.ok(b && b.over); thu++;
    for (const x of [g, b]) { assert.ok(T.undo(x)); assert.deepStrictEqual(J({cells: x.cells, tiem: Object.assign({}, x.tiem, {undo: 0}), moves: x.moves, l: x.lv.moves}), c); assert.strictEqual(T.undo(x), false); }
  }
  assert.strictEqual(thu, 30);
});
test('Vàng: ba mốc mỗi ngày một lần, sau đó 1 Vàng từ 10 khách, trong trần chung', () => {
  const s = M.newSave(); assert.strictEqual(T.nhan(s, 4, D).gold, 0); assert.strictEqual(T.nhan(s, 10, D).gold, 5); assert.strictEqual(T.nhan(s, 9, D).gold, 1); assert.strictEqual(T.nhan(s, 12, D).gold, 2);
  assert.strictEqual(T.nhan(s, 16, D).gold, 5); assert.strictEqual(T.nhan(s, 40, D).gold, 3); assert.strictEqual(s.goldToday, 16);
  s.goldToday = M.DAILY_GOLD_CAP; assert.strictEqual(T.nhan(s, 40, D).gold, 0); assert.strictEqual(T.nhan(s, 5, '2026-12-24').gold, 2); assert.strictEqual(s.tiem.best, 40);
  const n = M.normalizeSave(J(s)); assert.deepStrictEqual(T.chuan(n.tiem), s.tiem); assert.strictEqual(T.nhan(n, 3, '2026-12-28').best, 40); assert.strictEqual(n.tiem.wbest, 3);
  assert.strictEqual(T.chuan({best: 'x', moc: 9}).best, 0); assert.ok(!T.open(M.newSave(), LEVELS));
});
test('1.000 ván máy chơi: không kẹt, luôn kết thúc', () => {
  let dai = 0, tong = 0; for (let i = 0; i < 1000; i++) { const v = van('2027-01-' + String(1 + i % 28).padStart(2, '0'), 1 + i * 7919, .55, .8); dai = Math.max(dai, v.n); tong += v.so; }
  assert.ok(dai < 400, 'dài nhất ' + dai); console.log('       dài nhất ' + dai + ' nước, trung bình ' + (tong / 1000).toFixed(1) + ' khách');
});
console.log((process.exitCode ? 'TIỆM: CÓ LỖI' : 'TIỆM: ĐẠT') + ' — ' + passed + ' ca');
