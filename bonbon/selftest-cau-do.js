/* Tự kiểm "Khay câu đố" của LUMA BONBON (core/cau-do.js + core/cau-do-data.js) — chạy bằng Node */
'use strict';
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const C = require('./core/cau-do.js');
const M = require('./core/match3.js');
const DATA = require('./core/cau-do-data.js');
const T = require('./tools/tao-cau-do.js');
let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { console.log('  LỖI  ' + name + '\n       ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join('\n       ') : e)); process.exitCode = 1; }
}
const state = g => JSON.stringify([g.cells, g.moves, g.movesUsed, g.score, g.collected, g.over, g.won]);
const solSwap = (g, m) => C.swap(g, [m[0], m[1]], [m[2], m[3]]);
const cau = (map, o = {}) => Object.assign({id: 'T', tray: 1, n: 5, map, sp: []}, o);
const hasSpecial = l => l.sp.length > 0 || l.map.join('').includes('*');

test('60 câu, 5 khay × 12, N từ 2 tới 7 không giảm, khay không quá 6×6', () => {
  assert.strictEqual(DATA.length, 60);
  assert.strictEqual(new Set(DATA.map(l => l.id)).size, 60);
  DATA.forEach((l, i) => {
    assert.strictEqual(l.tray, Math.floor(i / 12) + 1, l.id);
    assert.ok(l.n >= 2 && l.n <= 7 && (!i || l.n >= DATA[i - 1].n), l.id);
    assert.ok(l.map.length <= 6 && l.map.every(r => r.length <= 6), l.id);
    assert.strictEqual(l.sol.length, l.n, l.id);
  });
  assert.strictEqual(DATA[0].n, 2); assert.strictEqual(DATA[59].n, 7);
});

test('mỗi khay có vài hình; viên đặc biệt đặt sẵn chỉ từ khay 3', () => {
  for (let t = 1; t <= 5; t++) {
    const list = DATA.filter(l => l.tray === t);
    assert.ok(new Set(list.map(l => l.map.map(r => r.replace(/[^ ]/g, '#')).join('/'))).size >= 3, 'khay ' + t);
    assert.strictEqual(list.some(hasSpecial), t >= 3, 'khay ' + t);
  }
});

test('không câu nào trùng, kể cả dịch chuyển, lật ngang, đổi màu', () => {
  assert.strictEqual(new Set(DATA.map(l => T.canon(C.newGame(l).cells))).size, 60);
  // cùng viên đặt ở chỗ khác trên bàn rộng hơn vẫn phải tính là một
  assert.strictEqual(T.canon(C.newGame(cau(['00 ', '1.1'])).cells), T.canon(C.newGame(cau(['....', '.22.', '.3.3'])).cells));
});

test('hai câu đứng cạnh nhau khác hình bàn và khác các nước giải', () => {
  for (let i = 1; i < DATA.length; i++) {
    assert.notStrictEqual(T.shapeOf(DATA[i]), T.shapeOf(DATA[i - 1]), DATA[i].id + ' hình');
    assert.notStrictEqual(T.relative(DATA[i].sol), T.relative(DATA[i - 1].sol), DATA[i].id + ' nước giải');
  }
});

test('khay cắt gọn: hàng và cột ngoài mép đều có viên', () => {
  for (const l of DATA) {
    const g = C.newGame(l), has = (xs, ys) => ys.some(y => xs.some(x => g.cells[y][x]));
    const X = Array.from({length: g.W}, (_, i) => i), Y = Array.from({length: g.H}, (_, i) => i);
    assert.ok(has(X, [0]) && has(X, [g.H - 1]) && has([0], Y) && has([g.W - 1], Y), l.id);
  }
});

test('câu 1: hai nhóm rời nhau, chỉ có 2 nước, đi nước nào trước cũng thắng', () => {
  const moves = C.legalMoves(C.newGame(DATA[0]));
  assert.strictEqual(moves.length, 2);
  for (const order of [moves, moves.slice().reverse()]) {
    const g = C.newGame(DATA[0]);
    for (const m of order) { const r = C.swap(g, m.a, m.b); assert.ok(r.ok); assert.strictEqual(r.steps.filter(s => s.t === 'clear').length, 1); }
    assert.ok(g.won);
  }
});

test('câu phải TẠO viên đặc biệt rồi dùng: khay 3 ≥ 3, khay 4 và 5 ≥ 5 (đúng với MỌI lời giải ngắn nhất)', () => {
  const count = [0, 0, 0, 0, 0];
  for (const l of DATA) {
    if (!T.makesAndUses(l, l.sol)) continue;
    const all = T.allSolutions(l);
    if (all && all.every(s => T.makesAndUses(l, s))) count[l.tray - 1]++;
  }
  console.log('       (theo khay: ' + count.join(' / ') + ')');
  assert.ok(count[2] >= 3 && count[3] >= 5 && count[4] >= 5);
});

test('khay mở đầu: không lơ lửng, không có hàng ghép sẵn', () => {
  for (const l of DATA) {
    const g = C.newGame(l);
    assert.strictEqual(M.findGroups(g).length, 0, l.id);
    for (let x = 0; x < g.W; x++) {
      let seen = false;
      for (let y = 0; y < g.H; y++) { if (g.cells[y][x]) seen = true; else if (g.mask[y][x]) assert.ok(!seen, l.id + ' cột ' + x); }
    }
  }
});

test('mọi câu giải được bằng lời giải đã lưu, đúng ở nước thứ N, không nước nào sinh viên mới', () => {
  for (const l of DATA) {
    const g = C.newGame(l);
    l.sol.forEach((m, i) => {
      const before = C.left(g), r = solSwap(g, m);
      assert.ok(r.ok, l.id + ' nước ' + (i + 1));
      assert.ok(C.left(g) < before, l.id);
      for (const s of r.steps.filter(s => s.t === 'fall')) {
        assert.strictEqual(s.spawned.length, 0, l.id);
        assert.ok(s.moves.every(mv => !mv.spawn && mv.tx === mv.fx && mv.ty > mv.fy), l.id);
      }
      assert.strictEqual(g.won, i === l.n - 1, l.id + ' nước ' + (i + 1));
    });
    assert.strictEqual(C.left(g), 0, l.id);
  }
});

test('N là ít nhất cho CẢ 60 câu (thử hết mọi nước tới N-1, không chạm giới hạn)', () => {
  const t0 = Date.now();
  for (const l of DATA) {
    const g = C.newGame(l), st = C.newSearch(), before = state(g);
    assert.strictEqual(C.solve(g, l.n - 1, st), null, l.id);
    assert.ok(!st.cut, l.id);
    assert.strictEqual(state(g), before, 'solve đã đổi ván ' + l.id);
  }
  console.log('       (' + ((Date.now() - t0) / 1000).toFixed(1) + ' giây)');
});

test('hoàn tác trả đúng trạng thái từng bước, kể cả sau khi thắng; restart về đầu', () => {
  for (const l of DATA) {
    const g = C.newGame(l), snaps = [state(g)];
    assert.strictEqual(C.undo(g), false);
    for (const m of l.sol) { solSwap(g, m); snaps.push(state(g)); }
    for (let i = l.n - 1; i >= 0; i--) { assert.ok(C.undo(g)); assert.strictEqual(state(g), snaps[i], l.id + ' về ' + i); }
    for (const m of l.sol) solSwap(g, m);
    assert.ok(g.won);
    assert.ok(C.restart(g)); assert.strictEqual(state(g), snaps[0], l.id);
  }
});

test('chơi theo hint từ đầu thì thắng đúng N nước', () => {
  for (const l of DATA) {
    const g = C.newGame(l);
    while (!g.over) { const h = C.hint(g); assert.ok(h, l.id); assert.ok(C.swap(g, h.a, h.b).ok, l.id); }
    assert.ok(g.won && g.movesUsed === l.n, l.id);
  }
});

test('đi lệch: hint hoặc dẫn tới thắng, hoặc null (không còn giải được trong số nước còn lại)', () => {
  let lech = 0, cut = 0, slow = 0;
  for (const l of DATA) {
    const first = C.legalMoves(C.newGame(l));
    for (const m of first) {
      const g = C.newGame(l);
      C.swap(g, m.a, m.b);
      if (g.over) continue;
      const t0 = Date.now(), h = C.hint(g);
      slow = Math.max(slow, Date.now() - t0);
      lech++;
      if (!h) { cut++; assert.strictEqual(C.solve(g, g.moves), null, l.id); continue; }
      while (!g.over) { const k = C.hint(g); assert.ok(k, l.id); C.swap(g, k.a, k.b); }
      assert.ok(g.won, l.id);
    }
  }
  console.log('       (' + lech + ' nhánh, ' + cut + ' nhánh cụt, hint lâu nhất ' + slow + ' ms)');
  assert.ok(cut > 0);
});

test('chạy hai lần ra cùng kết quả (mọi nước đầu của mọi câu)', () => {
  const run = () => DATA.map(l => C.legalMoves(C.newGame(l)).map(m => { const g = C.newGame(l); return JSON.stringify(C.swap(g, m.a, m.b)); }).join()).join();
  assert.strictEqual(run(), run());
});

test('Cầu vồng + viên xé: hướng xé không phụ thuộc ván đã đi gì trước', () => {
  const l = cau(['*0', '10', '01'], {sp: [[1, 0, 'h']]});
  const a = C.newGame(l), b = C.newGame(l);
  b.rs = 999999;
  assert.strictEqual(JSON.stringify(C.swap(a, [0, 0], [1, 0])), JSON.stringify(C.swap(b, [0, 0], [1, 0])));
});

test('Cầu vồng bị nổ lây: hai màu bằng nhau thì lấy màu số nhỏ', () => {
  // ghép 1-1-1 ở đáy, viên xé hàng trong đó quét trúng Cầu vồng; lúc đó còn hai viên màu 2, hai viên màu 3
  const g = C.newGame(cau(['3....', '231..', '112*1'], {sp: [[1, 2, 'h']]}));
  const st = C.swap(g, [2, 1], [2, 2]).steps.find(x => x.t === 'clear');
  assert.ok(st.fired.some(f => f.s === 'r'));
  assert.strictEqual(st.cleared.filter(c => c.c === 2).length, 2);
  assert.strictEqual(st.cleared.filter(c => c.c === 3).length, 0);
});

test('không có viên mới nhưng vẫn sinh viên đặc biệt: ghép 4 → viên xé ở ô vừa đổi', () => {
  const g = C.newGame(cau(['..0..', '00100'].map(r => r), {}));
  g.cells[1][4] = null;                                   // hàng đáy 0 0 1 0, viên 0 ở trên đổi xuống thành hàng 4
  const st = C.swap(g, [2, 0], [2, 1]).steps.find(x => x.t === 'clear');
  assert.deepStrictEqual(st.born.map(b => [b.s, b.x, b.y, b.c]), [['v', 2, 1, 0]]);
  assert.strictEqual(C.left(g), 2);                       // viên xé cột vừa sinh + viên 1 đã đổi lên, nay rơi quanh nó
});

test('hết nước và bí nước đều báo thua nhẹ, hoàn tác được', () => {
  const het = C.newGame(Object.assign({}, DATA[0], {n: 1})), m = DATA[0].sol[0];
  const r = solSwap(het, m);
  assert.deepStrictEqual([r.steps.at(-1).t, r.steps.at(-1).reason], ['lose', 'moves']);
  assert.strictEqual(C.swap(het, [0, 0], [1, 0]).reason, 'over');
  assert.strictEqual(C.hint(het), null);
  assert.ok(C.undo(het) && !het.over && het.moves === 1);
  const bi = C.newGame(cau(['..0..', '00145'], {n: 3}));
  const s = C.swap(bi, [2, 0], [2, 1]);
  assert.deepStrictEqual([s.steps.at(-1).t, s.steps.at(-1).reason, s.steps.at(-1).left], ['lose', 'stuck', 3]);
  assert.ok(C.undo(bi) && !bi.over);
});

test('dùng được trong trình duyệt (toàn cục BONBON_CAUDO, BONBON_CAUDO_DATA)', () => {
  const ctx = vm.createContext({});
  for (const f of ['match3', 'cau-do', 'cau-do-data']) vm.runInContext(fs.readFileSync(path.join(__dirname, 'core', f + '.js'), 'utf8'), ctx, {filename: f});
  assert.ok(vm.runInContext('(() => { const l = BONBON_CAUDO_DATA[0], g = BONBON_CAUDO.newGame(l); for (const m of l.sol) BONBON_CAUDO.swap(g, [m[0], m[1]], [m[2], m[3]]); return g.won; })()', ctx));
});

test('tệp dữ liệu khớp máy sinh (hạt giống cố định)', () => {
  const made = T.make().all.map(({id, tray, n, map, sp, sol}) => ({id, tray, n, map, sp, sol}));
  assert.deepStrictEqual(DATA, made);
});

console.log('\nKhay câu đố: ' + passed + ' bài đạt' + (process.exitCode ? ', CÓ LỖI' : ''));
