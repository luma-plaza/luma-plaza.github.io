/* Tự kiểm lõi LUMA BONBON (bonbon/core/match3.js) — chạy bằng Node */
'use strict';
const assert = require('assert');
const M = require('./core/match3.js');
const LEVELS = require('./core/levels.js');
let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { console.log('  LỖI  ' + name + '\n       ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join('\n       ') : e)); process.exitCode = 1; }
}

/* Bàn thử: '.' = nền xen kẽ 4 màu 2–5 (không bao giờ có hàng 3), chữ số = màu cố định, chữ khác giữ nguyên (b, B, x, d, ' '). */
const fill = (x, y) => String(2 + (x % 2) + 2 * (y % 2));
function mk(spec, o = {}) {
  const map = spec.map((r, y) => r.split('').map((ch, x) => (ch === '.' ? fill(x, y) : ch)).join(''));
  const lv = {id: 'T', colors: 6, moves: o.moves || 20, map, floor: o.floor, goals: o.goals || {score: 1e9}, stars: o.stars || [1e9, 2e9, 3e9], dropsOnBoard: 1};
  return M.newGame(lv, o.seed || 7);
}
const E = ['........', '........', '........', '........', '........', '........', '........', '........'];
const rows = (over) => E.map((r, y) => over[y] || r);
const firstClear = res => res.steps.find(s => s.t === 'clear');
const key = (x, y) => x + ',' + y;
const clearedSet = st => new Set(st.cleared.map(c => key(c.x, c.y)));
const sp = (c, s) => M._internal.piece(c, s);
const fullBoard = g => g.mask.every((r, y) => r.every((m, x) => !m || g.cells[y][x]));

/* ---------- tạo ván ---------- */
test('cùng hạt giống → cùng bàn; khác hạt giống → khác bàn', () => {
  const a = M.newGame(LEVELS[0], 42), b = M.newGame(LEVELS[0], 42), c = M.newGame(LEVELS[0], 43);
  assert.deepStrictEqual(a.cells, b.cells);
  assert.notDeepStrictEqual(a.cells, c.cells);
});

test('bàn mở đầu của mọi màn mẫu: không có hàng ghép sẵn và luôn có nước đi (mọi màn × 25 hạt giống)', () => {
  for (const lv of LEVELS) for (let s = 1; s <= 25; s++) {
    const g = M.newGame(lv, s);
    assert.strictEqual(M.findGroups(g).length, 0, lv.id + ' seed ' + s);
    assert.ok(M.findMove(g), lv.id + ' không có nước, seed ' + s);
    assert.ok(fullBoard(g));
  }
});

test('ô khoét (dấu cách) không thuộc bàn và luôn trống', () => {
  const g = M.newGame(LEVELS.find(l => l.map[0][0] === ' ' && l.map[7][7] === ' ' && l.map[3][3] !== ' '), 5);
  assert.strictEqual(g.mask[0][0], false); assert.strictEqual(g.cells[0][0], null);
  assert.strictEqual(g.mask[7][7], false); assert.strictEqual(g.mask[3][3], true);
});

test('đọc map: băng, hộp, sô-cô-la, hạt cacao, lớp kem', () => {
  const g = mk(rows({0: 'iIbBxd..'}), {floor: ['12......']});
  assert.strictEqual(g.cells[0][0].i, 1); assert.strictEqual(g.cells[0][1].i, 2);
  assert.strictEqual(g.cells[0][2].hp, 1); assert.strictEqual(g.cells[0][3].hp, 2);
  assert.strictEqual(g.cells[0][4].k, 'choc'); assert.strictEqual(g.cells[0][5].k, 'd');
  assert.strictEqual(g.cream[0][0], 1); assert.strictEqual(g.cream[0][1], 2); assert.strictEqual(g.cream[0][2], 0);
});

/* ---------- nước đi hợp lệ ---------- */
test('đổi 2 ô không cạnh nhau bị từ chối, không mất lượt', () => {
  const g = mk(E);
  assert.strictEqual(M.swap(g, [0, 0], [2, 0]).ok, false);
  assert.strictEqual(M.swap(g, [0, 0], [1, 1]).ok, false);
  assert.strictEqual(g.moves, 20);
});

test('đổi không tạo hàng bị từ chối, bàn giữ nguyên', () => {
  const g = mk(E), before = JSON.stringify(g.cells);
  const r = M.swap(g, [0, 0], [1, 0]);
  assert.strictEqual(r.ok, false); assert.strictEqual(r.reason, 'invalid');
  assert.strictEqual(JSON.stringify(g.cells), before); assert.strictEqual(g.moves, 20);
});

test('ghép 3: mất 1 lượt, phá đúng 3 viên, có điểm, bàn đầy lại', () => {
  const g = mk(rows({0: '001.....', 1: '..0.....'}));
  const r = M.swap(g, [2, 1], [2, 0]);
  assert.ok(r.ok); assert.strictEqual(g.moves, 19);
  const st = firstClear(r);
  assert.deepStrictEqual([...clearedSet(st)].sort(), ['0,0', '1,0', '2,0']);
  assert.ok(g.score >= 60);
  assert.ok(fullBoard(g));
  assert.strictEqual(M.findGroups(g).length, 0);
});

/* ---------- sinh viên đặc biệt ---------- */
test('ghép 4 ngang → viên xé cột (v) đặt ở ô vừa đổi', () => {
  const g = mk(rows({0: '0010....', 1: '..0.....'}));
  const st = firstClear(M.swap(g, [2, 1], [2, 0]));
  assert.deepStrictEqual(st.born.map(b => [b.s, b.x, b.y, b.c]), [['v', 2, 0, 0]]);
  assert.strictEqual(st.board[0][2].s, 'v');
});

test('ghép 4 dọc → viên xé hàng (h)', () => {
  const g = mk(rows({0: '0.......', 1: '0.......', 2: '10......', 3: '0.......'}));
  const st = firstClear(M.swap(g, [1, 2], [0, 2]));
  assert.deepStrictEqual(st.born.map(b => [b.s, b.x, b.y]), [['h', 0, 2]]);
});

test('ghép chữ L → viên nổ (b) ở góc', () => {
  const g = mk(rows({0: '..0.....', 1: '..0.....', 2: '0010....'}));
  const st = firstClear(M.swap(g, [3, 2], [2, 2]));
  assert.deepStrictEqual(st.born.map(b => [b.s, b.x, b.y]), [['b', 2, 2]]);
  assert.strictEqual(st.cleared.length, 5);
});

test('ghép chữ T → viên nổ (b)', () => {
  const g = mk(rows({1: '..0.....', 2: '.010....', 3: '..0.....', 4: '..0.....'}));
  const st = firstClear(M.swap(g, [2, 1], [2, 2]));
  assert.deepStrictEqual(st.born.map(b => b.s), ['b']);
});

test('ghép 5 thẳng → viên Cầu vồng (r, không màu)', () => {
  const g = mk(rows({0: '00100...', 1: '..0.....'}));
  const st = firstClear(M.swap(g, [2, 1], [2, 0]));
  assert.deepStrictEqual(st.born.map(b => [b.s, b.c]), [['r', -1]]);
});

/* ---------- viên đặc biệt nổ ---------- */
function fireCase(s) {
  const g = mk(rows({3: '001.....'}));
  g.cells[4][2] = sp(0, s);
  return firstClear(M.swap(g, [2, 4], [2, 3]));
}
test('viên xé hàng bị ghép → phá cả hàng', () => {
  const set = clearedSet(fireCase('h'));
  for (let x = 0; x < 8; x++) assert.ok(set.has(key(x, 3)), 'thiếu ' + x);
});
test('viên xé cột bị ghép → phá cả cột', () => {
  const set = clearedSet(fireCase('v'));
  for (let y = 0; y < 8; y++) assert.ok(set.has(key(2, y)), 'thiếu ' + y);
});
test('viên nổ bị ghép → phá vùng 3×3', () => {
  const set = clearedSet(fireCase('b'));
  for (let y = 2; y <= 4; y++) for (let x = 1; x <= 3; x++) assert.ok(set.has(key(x, y)));
  assert.ok(!set.has(key(5, 3)));
});

/* ---------- kết hợp ---------- */
function comboCase(sa, sb, ca = 0, cb = 1) {
  const g = mk(E);
  g.cells[3][3] = sp(ca, sa); g.cells[3][4] = sp(cb, sb);
  const r = M.swap(g, [3, 3], [4, 3]);
  assert.ok(r.ok, 'kết hợp phải hợp lệ dù không có hàng ghép');
  return {g, st: firstClear(r)};
}
test('Cầu vồng + viên thường → phá mọi viên cùng màu', () => {
  const g = mk(E);
  g.cells[3][3] = sp(-1, 'r');            // đổi với viên màu nền ở (4,3)
  const col = g.cells[3][4].c;
  let n = 0; g.cells.forEach(r => r.forEach(c => { if (c && c.c === col) n++; }));
  const st = firstClear(M.swap(g, [3, 3], [4, 3]));
  assert.strictEqual(st.cleared.filter(c => c.c === col).length, n);
});
test('xé + xé → phá cả hàng lẫn cột ở tâm', () => {
  const set = clearedSet(comboCase('h', 'v').st);
  for (let i = 0; i < 8; i++) { assert.ok(set.has(key(i, 3))); assert.ok(set.has(key(4, i))); }
});
test('xé + nổ → 3 hàng và 3 cột', () => {
  const set = clearedSet(comboCase('h', 'b').st);
  for (let i = 0; i < 8; i++) for (const d of [-1, 0, 1]) { assert.ok(set.has(key(i, 3 + d))); assert.ok(set.has(key(4 + d, i))); }
});
test('nổ + nổ → vùng 5×5', () => {
  const set = clearedSet(comboCase('b', 'b').st);
  for (let y = 1; y <= 5; y++) for (let x = 2; x <= 6; x++) assert.ok(set.has(key(x, y)));
  assert.ok(!set.has(key(0, 0)));
});
test('Cầu vồng + xé → mọi viên cùng màu hóa viên xé và nổ', () => {
  const {st} = comboCase('r', 'h', -1, 2);
  assert.ok(st.fired.filter(f => f.s === 'h' || f.s === 'v').length >= 8);
});
test('Cầu vồng + Cầu vồng → phá sạch bàn', () => {
  const {st} = comboCase('r', 'r', -1, -1);
  assert.strictEqual(st.cleared.length, 64);
});

/* ---------- chướng ngại ---------- */
test('băng: viên bị băng không đổi được; ghép thì mất lớp băng, viên ở lại', () => {
  const g = mk(rows({0: '001.....', 1: '..0.....'}));
  g.cells[0][1].i = 1;
  assert.strictEqual(M.swap(g, [1, 0], [1, 1]).ok, false);
  const st = firstClear(M.swap(g, [2, 1], [2, 0]));
  assert.ok(!clearedSet(st).has('1,0'));
  assert.strictEqual(st.board[0][1].i, 0); assert.strictEqual(st.board[0][1].c, 0);
});
test('hộp 1 lớp cạnh hàng ghép vỡ; hộp 2 lớp còn 1', () => {
  const g = mk(rows({0: '001.....', 1: 'bB0.....'}));
  const st = firstClear(M.swap(g, [2, 1], [2, 0]));
  assert.strictEqual(st.board[1][0], null);
  assert.strictEqual(st.board[1][1].hp, 1);
});
test('sô-cô-la: vỡ khi cạnh hàng ghép; nước không phá miếng nào thì lan thêm 1 ô', () => {
  const g = mk(rows({0: '001.....', 1: 'x.0.....', 7: '.......x'}));
  M.swap(g, [2, 1], [2, 0]);
  assert.strictEqual(M.chocLeft(g), 1);
  const g2 = mk(rows({0: '001.....', 1: '..0.....', 7: '.......x'}));
  const r = M.swap(g2, [2, 1], [2, 0]);
  assert.strictEqual(M.chocLeft(g2), 2);
  assert.ok(r.steps.some(s => s.t === 'choc'));
});
test('lớp kem giảm khi viên phía trên bị phá; hết kem là thắng', () => {
  const g = mk(rows({0: '001.....', 1: '..0.....'}), {floor: ['111.....'], goals: {cream: true}, stars: [1, 1e9, 2e9]});
  assert.strictEqual(M.creamLeft(g), 3);
  M.swap(g, [2, 1], [2, 0]);
  assert.strictEqual(M.creamLeft(g), 0);
  assert.ok(g.won);
});

/* ---------- rơi ---------- */
test('viên rơi xuyên qua ô khoét', () => {
  const g = mk(rows({2: ' .......', 3: '001.....', 4: '..0.....'}));
  const fall = M.swap(g, [2, 4], [2, 3]).steps.find(s => s.t === 'fall');
  assert.ok(fall.moves.some(m => !m.spawn && m.fx === 0 && m.fy === 1 && m.tx === 0 && m.ty === 3), JSON.stringify(fall.moves));
  assert.strictEqual(g.cells[2][0], null);
  assert.ok(fullBoard(g));
});
test('ô kẹt dưới hộp được lấp bằng trượt chéo', () => {
  const g = mk(rows({0: '...B....', 1: '..010...', 2: '...0....'}));
  const r = M.swap(g, [3, 2], [3, 1]);
  assert.ok(r.ok);
  assert.ok(fullBoard(g));
  assert.ok(r.steps.some(s => s.t === 'fall' && s.moves.some(m => !m.spawn && m.fx !== m.tx)), 'phải có nước trượt chéo');
});
test('hạt cacao chạm đáy được thu, đủ mục tiêu là thắng', () => {
  const g = mk(rows({6: 'd.......', 7: '001.....'}).concat([]), {goals: {drops: 1}, stars: [1, 1e9, 2e9]});
  g.cells[6][2] = sp(0);                   // (2,6) màu 0 để đổi xuống (2,7)
  const r = M.swap(g, [2, 6], [2, 7]);
  assert.ok(r.ok);
  assert.strictEqual(g.dropsDone, 1);
  assert.ok(g.won);
});

/* ---------- mục tiêu, thắng thua ---------- */
test('mục tiêu thu thập đếm đúng màu', () => {
  const g = mk(rows({0: '001.....', 1: '..0.....'}), {goals: {collect: {0: 3}}, stars: [1, 1e9, 2e9]});
  M.swap(g, [2, 1], [2, 0]);
  assert.ok(M.goals(g)[0].done); assert.ok(g.won);
});
test('hết lượt chưa đạt mục tiêu → thua', () => {
  const g = mk(rows({0: '001.....', 1: '..0.....'}), {moves: 1});
  const r = M.swap(g, [2, 1], [2, 0]);
  assert.ok(g.over); assert.ok(!g.won);
  assert.strictEqual(r.steps[r.steps.length - 1].t, 'lose');
  assert.strictEqual(M.swap(g, [0, 0], [1, 0]).reason, 'over');
});
test('thắng còn lượt → Mưa Bonbon dùng hết lượt dư, cộng điểm, có sao', () => {
  const g = mk(rows({0: '001.....', 1: '..0.....'}), {moves: 6, goals: {collect: {0: 3}}, stars: [1, 3000, 1e9]});
  const r = M.swap(g, [2, 1], [2, 0]);
  assert.ok(g.won); assert.strictEqual(g.moves, 0);
  const bonus = r.steps.find(s => s.t === 'bonus');
  assert.strictEqual(bonus.turned.length, 5);
  assert.ok(g.score >= 5 * M.PTS.bonus);
  assert.ok(g.stars >= 2);
});

test('màn chỉ có mục tiêu điểm: đạt điểm sớm vẫn chơi tiếp, hết lượt mới chấm thắng', () => {
  const g = mk(rows({0: '001.....', 1: '..0.....', 4: '110.....', 5: '..1.....'}), {moves: 2, goals: {score: 1}, stars: [1, 1e9, 2e9]});
  M.swap(g, [2, 1], [2, 0]);
  assert.ok(!g.over, 'chưa được kết thúc khi còn lượt');
  const h = M.hint(g); M.swap(g, h.a, h.b);
  assert.ok(g.over && g.won);
});

/* ---------- Nước cứu, gợi ý, xáo ---------- */
test('Nước cứu: hoàn tác 1 lần trả lại bàn, lượt, điểm; lần 2 bị từ chối', () => {
  const g = mk(rows({0: '001.....', 1: '..0.....'}));
  const before = JSON.stringify(g.cells);
  M.swap(g, [2, 1], [2, 0]);
  assert.ok(M.undo(g));
  assert.strictEqual(JSON.stringify(g.cells), before);
  assert.strictEqual(g.moves, 20); assert.strictEqual(g.score, 0);
  M.swap(g, [2, 1], [2, 0]);
  assert.strictEqual(M.undo(g), false);
});
test('cùng hạt giống + cùng chuỗi nước → cùng kết quả (so điểm công bằng)', () => {
  const play = () => { const g = M.newGame(LEVELS[2], 99); for (let i = 0; i < 12 && !g.over; i++) { const h = M.hint(g); M.swap(g, h.a, h.b); } return [g.score, JSON.stringify(g.cells)]; };
  assert.deepStrictEqual(play(), play());
});
test('gợi ý luôn là nước hợp lệ và ưu tiên nước sinh viên đặc biệt', () => {
  const g = mk(rows({0: '0010....', 1: '..0.....', 5: '11.1....'}));
  const h = M.hint(g);
  assert.deepStrictEqual([h.a, h.b].map(String).sort(), ['2,0', '2,1']);
});
test('xáo bàn: sau khi xáo không có hàng sẵn và có nước đi, giữ nguyên số viên mỗi màu', () => {
  const g = M.newGame(LEVELS[0], 3);
  const count = () => { const n = {}; g.cells.forEach(r => r.forEach(c => { if (c) n[c.c] = (n[c.c] || 0) + 1; })); return n; };
  const before = count();
  M.shuffle(g, []);
  assert.strictEqual(M.findGroups(g).length, 0); assert.ok(M.findMove(g));
  assert.deepStrictEqual(count(), before);
});

/* ---------- hũ mứt, bánh quy (màn 41 trở đi) ---------- */
// bàn 5 cột không có hàng sẵn; ghép ba viên màu 0 ở hàng dưới cùng bằng cách đổi (2,3) ↔ (2,4)
const banVat = (o, them) => { const g = M.newGame({id: 't', colors: 6, moves: 9, stars: [1, 2, 3], goals: them || {hu: true}, map: Array(5).fill('.....')}, 5);
  ['12345', '34512', '51234', '23045', '00100'].forEach((r, y) => r.split('').forEach((c, x) => { g.cells[y][x] = M._internal.piece(+c); })); o(g); return g; };
test('hũ mứt: ghép khác màu ở cạnh thì không mở, đúng màu thì mở; viên đặc biệt mở mọi màu', () => {
  const chay = c => { const g = banVat(g => { g.cells[3][1] = {k: 'hu', c}; }), r = M.swap(g, [2, 3], [2, 4]); assert.ok(r.ok); return r.steps.find(s => s.t === 'clear').hits; };
  assert.deepStrictEqual(chay(0), [{x: 1, y: 3, k: 'hu', c: 0}]); assert.deepStrictEqual(chay(3), []);
  const g = banVat(g => { g.cells[4][4] = {k: 'hu', c: 5}; g.cells[4][3] = M._internal.piece(4); g.cells[4][0] = M._internal.piece(1, 'h'); g.cells[4][1] = M._internal.piece(2, 'h'); });
  const r = M.swap(g, [0, 4], [1, 4]); assert.ok(r.steps[1].hits.some(h => h.k === 'hu' && h.c === 5));
});
test('hũ mứt đứng yên, không đổi chỗ được; mở hết hũ là xong mục tiêu', () => {
  const g = banVat(g => { g.cells[3][1] = {k: 'hu', c: 0}; });
  assert.strictEqual(M.goals(g)[0].have, 1); assert.strictEqual(M.swap(g, [1, 3], [1, 4]).ok, false); M.swap(g, [2, 3], [2, 4]); assert.ok(g.won);
});
test('bánh quy: ghép cạnh thì vỡ một lớp, rơi theo kẹo, không đổi chỗ được', () => {
  const g = banVat(g => { g.cells[3][0] = {k: 'quy', hp: 2}; }, {quy: true}); assert.strictEqual(M.swap(g, [0, 3], [0, 4]).ok, false);
  const r = M.swap(g, [2, 3], [2, 4]), h = r.steps.find(s => s.t === 'clear').hits; assert.deepStrictEqual(h, [{x: 0, y: 3, k: 'quy', con: 1}]);
  const roi = r.steps.find(s => s.t === 'fall').board; assert.deepStrictEqual(roi[4][0], {k: 'quy', hp: 1}, 'rơi xuống đáy');
});
test('ván dở có hũ và bánh mở lại đúng; hũ sai màu hay bánh sai lớp thì bỏ', () => {
  const lv = LEVELS.find(l => l.goals.hu && l.goals.quy), g = M.newGame(lv, 9), m = M.hint(g); M.swap(g, m.a, m.b);
  const o = M.packGame(g), l = M.loadGame(JSON.parse(JSON.stringify(o)), LEVELS, ''); assert.ok(l); assert.deepStrictEqual(l.cells, g.cells);
  for (const [k, f] of [['hu', c => { c.c = 9; }], ['quy', c => { c.hp = 3; }]]) { const x = JSON.parse(JSON.stringify(o)), c = x.cells.flat().find(c => c && c.k === k); if (c) { f(c); assert.strictEqual(M.loadGame(x, LEVELS, ''), null); } }
});
test('màn mới: hũ đúng màu có trong bàn; thử thách ngày năm 2026 vẫn lấy trong 40 màn đầu', () => {
  LEVELS.slice(40).forEach(l => l.map.join('').split('').forEach(c => { const i = 'mnopst'.indexOf(c); if (i >= 0) assert.ok(i < l.colors, l.id); }));
  const so = d => +M.dailyLevel(LEVELS, d).level.baseId.slice(1); for (let i = 23; i < 32; i++) assert.ok(so('2026-12-' + i) <= 40);
  let qua = 0; for (let i = 10; i < 29; i++) if (so('2027-01-' + i) > 40) qua++; assert.ok(qua > 3);
});

/* ---------- chơi thử hàng loạt ---------- */
test('bot chơi mọi màn × 30 hạt giống: không lỗi, bàn luôn đầy, không còn hàng sẵn, chưa hết thì còn nước', () => {
  let wins = 0, games = 0;
  for (const lv of LEVELS) for (let s = 1; s <= 30; s++) {
    const g = M.newGame(lv, s * 7919); games++;
    for (let i = 0; i < 80 && !g.over; i++) {
      const h = (s % 3 === 0) ? M.findMove(g) : M.hint(g);
      assert.ok(h, lv.id + ' hết nước khi chưa xong');
      const r = M.swap(g, h.a, h.b);
      assert.ok(r.ok);
      assert.ok(fullBoard(g), lv.id + ' bàn thủng');
      assert.strictEqual(M.findGroups(g).length, 0, lv.id + ' còn hàng chưa nổ');
      if (!g.over) assert.ok(M.findMove(g), lv.id + ' kẹt không có nước');
    }
    assert.ok(g.over, lv.id + ' không kết thúc');
    if (g.won) wins++;
  }
  console.log('       (bot thắng ' + wins + '/' + games + ' ván)');
});

/* ---------- lưu + Vàng ---------- */
test('80 màn: đủ số, mã không trùng, mốc sao tăng dần, độ khó vừa sức bot (bonbon/core/bot.js)', () => {
  const B = require('./core/bot.js');
  assert.strictEqual(LEVELS.length, 80);
  assert.strictEqual(new Set(LEVELS.map(l => l.id)).size, 80);
  for (const lv of LEVELS) {
    assert.ok(lv.stars[0] < lv.stars[1] && lv.stars[1] < lv.stars[2], lv.id + ' mốc sao');
    assert.ok(lv.moves >= 12 && lv.moves <= 45, lv.id + ' số lượt');
    const r = B.winRate(lv, 24, .75, 31337);
    assert.ok(r.rate >= lv.t - .25, lv.id + ' khó hơn dự tính: ' + r.rate + ' < ' + lv.t);
  }
});

test('thử thách ngày: cùng ngày cùng màn và cùng bàn, khác ngày khác; chỉ mở sau màn 5', () => {
  const a = M.dailyLevel(LEVELS, '2026-12-22'), b = M.dailyLevel(LEVELS, '2026-12-22'), c = M.dailyLevel(LEVELS, '2026-12-23');
  assert.deepStrictEqual(a, b);
  assert.ok(a.level.id !== c.level.id && a.seed !== c.seed);
  assert.ok(LEVELS.slice(0, M.DAILY_UNLOCK).every(l => l.id !== a.level.baseId), 'không lấy màn làm quen');
  const g1 = M.newGame(a.level, a.seed), g2 = M.newGame(b.level, b.seed);
  assert.strictEqual(JSON.stringify(g1.cells), JSON.stringify(g2.cells));
  const days = new Set(); for (let d = 1; d <= 28; d++) days.add(M.dailyLevel(LEVELS, '2027-02-' + String(d).padStart(2, '0')).level.baseId);
  assert.ok(days.size >= 12, 'đủ đa dạng: ' + days.size);
  const sv = M.newSave(); assert.ok(!M.dailyOpen(sv, LEVELS));
  for (let i = 0; i < M.DAILY_UNLOCK; i++) sv.levels[LEVELS[i].id] = 1;
  assert.ok(M.dailyOpen(sv, LEVELS));
});

test('thử thách ngày: thắng lần đầu +3 Vàng, chơi lại chỉ giữ điểm cao nhất, sang ngày mới làm lại; chịu trần Vàng', () => {
  const sv = M.newSave(), day = '2026-12-22';
  let r = M.claimDaily(sv, day, 9000, false); assert.strictEqual(r.gold, 0); assert.strictEqual(r.best, 9000);
  r = M.claimDaily(sv, day, 12000, true); assert.strictEqual(r.gold, M.DAILY_REWARD); assert.ok(r.newBest);
  r = M.claimDaily(sv, day, 8000, true); assert.strictEqual(r.gold, 0); assert.strictEqual(r.best, 12000); assert.ok(!r.newBest);
  assert.strictEqual(M.dailyState(sv, day).tries, 3);
  assert.strictEqual(M.dailyState(sv, '2026-12-23').best, 0);
  r = M.claimDaily(sv, '2026-12-23', 5000, true); assert.strictEqual(r.gold, M.DAILY_REWARD);
  const full = M.newSave(); full.day = day; full.goldToday = M.DAILY_GOLD_CAP - 1;
  assert.strictEqual(M.claimDaily(full, day, 1, true).gold, 1);
  const n = M.normalizeSave(JSON.parse(JSON.stringify(sv))); assert.deepStrictEqual(n.daily, sv.daily);
  assert.strictEqual(M.normalizeSave({daily: 'rác'}).daily, undefined);
});

test('Vàng theo sao mới: 3 sao lần đầu = 3 Vàng, chơi lại tính sao tăng hoặc 1 Vàng, trần 100/ngày', () => {
  const s = M.newSave();
  assert.strictEqual(M.claimLevel(s, 'L1', 2, 'd1').gold, 2);
  assert.strictEqual(M.claimLevel(s, 'L1', 1, 'd1').gold, 1);         // không thêm sao: 1 Vàng thắng lại
  assert.strictEqual(M.claimLevel(s, 'L1', 3, 'd1').gold, 1);
  s.goldToday = 99;
  assert.strictEqual(M.claimLevel(s, 'L2', 3, 'd1').gold, 1);
  assert.strictEqual(s.levels.L2, 3);
  assert.strictEqual(M.claimLevel(s, 'L3', 3, 'd2').gold, 3);
});
test('normalizeSave lọc dữ liệu hỏng; màn mở khóa theo thứ tự', () => {
  const s = M.normalizeSave({levels: {L1: 9, L2: 2, L3: 'x'}, goldToday: 999, day: 5});
  assert.deepStrictEqual(s.levels, {L2: 2}); assert.strictEqual(s.goldToday, 100); assert.strictEqual(s.day, '');
  assert.ok(M.unlocked(s, LEVELS, 0)); assert.ok(!M.unlocked(s, LEVELS, 1)); assert.ok(M.unlocked(s, LEVELS, 2));
});


/* ---------- ván dở ---------- */
test('ván dở: lưu rồi mở lại thì đi tiếp ra đúng kết quả như không tắt (mọi màn, kể cả Nước cứu)', () => {
  for (let i = 0; i < LEVELS.length; i++) {
    const a = M.newGame(LEVELS[i], 100 + i);
    for (let n = 0; n < 4 && !a.over; n++) {
      const h = M.hint(a); M.swap(a, h.a, h.b);
      if (n === 1 && !a.over) assert.ok(M.undo(a));
      if (a.over) break;
      const b = M.loadGame(JSON.parse(JSON.stringify(M.packGame(a))), LEVELS, '2026-12-22');
      assert.ok(b, LEVELS[i].id + ' nước ' + n);
      const c = M.clone(a), h2 = M.hint(a), ra = M.swap(c, h2.a, h2.b), rb = M.swap(b, h2.a, h2.b);
      assert.deepStrictEqual(rb.steps, ra.steps); assert.strictEqual(b.score, c.score); assert.strictEqual(b.undoLeft, c.undoLeft);
    }
  }
});

test('ván dở: Thử thách ngày hôm trước, màn lạ, dữ liệu hỏng thì bỏ', () => {
  const d = M.dailyLevel(LEVELS, '2026-12-22'), g = M.newGame(d.level, d.seed), h = M.hint(g); M.swap(g, h.a, h.b);
  const o = M.packGame(g), L = (f, day) => { const x = M.clone(o); if (f) f(x); return M.loadGame(x, LEVELS, day || '2026-12-22'); };
  assert.ok(L()); assert.strictEqual(L(null, '2026-12-23'), null);
  for (const f of [x => { x.id = 'la'; }, x => { x.moves++; }, x => { x.cells.pop(); }, x => { x.score = -5; }, x => { x.rs = 'a'; }, x => { x.undoLeft = 9; }, x => { x.undo.moves = 0; }, x => { x.collected = {9: 1}; }, x => { x.cells = x.cells.map(r => r.map(c => c && {k: 'p', c: 99, s: '', i: 0})); }]) assert.strictEqual(L(f), null, String(f));
  for (const x of [null, 1, 'a', {}, {v: 1}]) assert.strictEqual(M.loadGame(x, LEVELS, '2026-12-22'), null);
});

test('Nước cứu ở lượt cuối: thua thì đi lại được đúng một lần, lưu rồi mở lại vẫn còn mời; thắng thì không', () => {
  let thua = 0, thang = 0;
  for (let i = 0; i < LEVELS.length; i++) {
    const a = M.newGame(LEVELS[i], 900 + i);
    while (!a.over) { const h = M.findMove(a); M.swap(a, h.a || h[0], h.b || h[1]); }
    if (a.won) { thang++; assert.ok(!M.canRescue(a)); assert.strictEqual(M.undo(a), false); assert.ok(a.over); continue; }
    thua++; assert.ok(M.canRescue(a));
    const b = M.loadGame(JSON.parse(JSON.stringify(M.packGame(a))), LEVELS, '2026-12-22');
    assert.ok(b && b.over && M.canRescue(b), LEVELS[i].id);
    for (const g of [a, b]) { assert.ok(M.undo(g)); assert.ok(!g.over); assert.strictEqual(g.moves, 1); }
    assert.deepStrictEqual(b.cells, a.cells); assert.strictEqual(b.score, a.score);
    const h = M.hint(a); M.swap(a, h.a, h.b); assert.ok(a.over); assert.ok(!M.canRescue(a)); assert.strictEqual(M.undo(a), false);
    if (!a.won) assert.strictEqual(M.loadGame(M.packGame(a), LEVELS, '2026-12-22'), null);
  }
  assert.ok(thua > 5, 'thua ' + thua + ', thắng ' + thang);
});

console.log((process.exitCode ? 'BONBON: CÓ LỖI' : 'BONBON: ĐẠT') + ' — ' + passed + ' ca');
