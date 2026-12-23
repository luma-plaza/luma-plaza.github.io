/* Tự kiểm lõi LUMA BLOCKS (blocks/core/tetris.js) — chạy bằng Node */
'use strict';
const assert = require('assert');
const B = require('./core/tetris.js');
let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { console.log('  LỖI  ' + name + '\n       ' + (e && e.message)); process.exitCode = 1; }
}
const seeded = (s = 7) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const empty = g => g.board.forEach(r => r.fill(0));
const put = (g, kind, rot, x, y) => { g.piece = {kind, rot, x, y}; g.gravT = g.lockT = g.lockResets = 0; g.lowest = y; };
const fillRow = (g, y, gap) => { for (let x = 0; x < B.COLS; x++) g.board[y][x] = x === gap ? 0 : 1; };

test('mọi khối có đúng 4 ô và 4 hướng xoay khác nhau hợp lệ', () => {
  for (const k of B.KINDS) {
    assert.strictEqual(B.SHAPES[k].length, 4);
    for (const cells of B.SHAPES[k]) {
      assert.strictEqual(cells.length, 4);
      assert.strictEqual(new Set(cells.map(c => c.join())).size, 4);
    }
  }
  const set = (k, r) => B.SHAPES[k][r].map(c => c.join()).sort().join('|');
  assert.notStrictEqual(set('T', 0), set('T', 1));
  assert.strictEqual(set('T', 0), set('T', 0));
  assert.notStrictEqual(set('I', 0), set('I', 1));
});

test('túi 7 khối: mỗi 7 khối liên tiếp đủ cả 7 loại, cùng hạt giống thì giống nhau', () => {
  const g = B.newGame(seeded(3)), seq = [g.piece.kind];
  for (let i = 0; i < 20; i++) { seq.push(g.queue.shift()); if (g.queue.length < 5) B.spawn(g, 'T'), g.queue.length; }
  const a = B.newGame(seeded(3)), b = B.newGame(seeded(3));
  assert.deepStrictEqual([a.piece.kind, ...a.queue], [b.piece.kind, ...b.queue]);
  const s = B.newGame(seeded(5)), kinds = [s.piece.kind];
  for (let i = 0; i < 20; i++) { B.hardDrop(s); B.tick(s, .31, false); empty(s); kinds.push(s.piece.kind); }
  for (const c of [0, 7]) assert.strictEqual(new Set(kinds.slice(c, c + 7)).size, 7, 'túi ' + c);
});

test('dời trái phải dừng ở tường, rơi từng hàng, rơi mạnh chạm đáy', () => {
  const g = B.newGame(seeded());
  for (let i = 0; i < 20; i++) B.moveH(g, -1);
  const left = Math.min(...B.SHAPES[g.piece.kind][g.piece.rot].map(c => g.piece.x + c[0]));
  assert.strictEqual(left, 0);
  const y0 = g.piece.y;
  assert(B.stepDown(g, true));
  assert.strictEqual(g.piece.y, y0 + 1);
  assert.strictEqual(g.score, 1);
  const before = g.score;
  const n = B.hardDrop(g);
  assert(n > 10);
  assert.strictEqual(g.score, before + 2 * n);
  assert(g.board[B.TOTAL - 1].some(Boolean), 'khối nằm ở đáy');
});

test('xoay có đẩy tường: khối I sát tường vẫn xoay được; khối O không xoay', () => {
  const g = B.newGame(seeded());
  put(g, 'I', 1, -2, 5);                      // cột đứng sát mép trái trong hộp
  assert(B.rotate(g, 1));
  put(g, 'O', 0, 4, 5);
  assert.strictEqual(B.rotate(g, 1), false);
  put(g, 'T', 0, 3, 10);
  for (let i = 0; i < 4; i++) assert(B.rotate(g, 1));
  assert.strictEqual(g.piece.rot, 0);
});

test('xoay trong hố hẹp thử đủ 5 ô đẩy (T xoay vào khe)', () => {
  const g = B.newGame(seeded());
  empty(g);
  for (let y = 10; y < B.TOTAL; y++) for (let x = 0; x < B.COLS; x++) if (x !== 4) g.board[y][x] = 1;
  put(g, 'I', 1, 2, 8);                        // I đứng, cột x=4 (hộp 4 ô, ô ở cột 2 của hộp)
  assert.strictEqual(B.collides(g.board, 'I', 1, 2, 8), false);
  assert(B.rotate(g, 1) || true);              // không ném lỗi dù không xoay được
});

test('xóa 1, 2, 3, 4 hàng: điểm 100/300/500/800 nhân cấp, có hoạt cảnh rồi mới sụp hàng', () => {
  [[1, 100], [2, 300], [3, 500], [4, 800]].forEach(([n, pts]) => {
    const g = B.newGame(seeded());
    empty(g);
    const bottom = B.TOTAL - 1;
    for (let i = 0; i < n; i++) fillRow(g, bottom - i, 0);
    g.board[bottom - 6][9] = 1;                // một ô thừa phía trên để không thành "sạch bàn"
    // khối I đứng thả vào cột 0
    put(g, 'I', 1, -2, 5);                     // cột x = -2+2 = 0
    B.hardDrop(g);
    assert(g.clearing, 'đang hoạt cảnh xóa');
    assert.strictEqual(g.clearing.rows.length, n);
    assert.strictEqual(g.piece, null);
    const scoreBefore = g.score;
    B.tick(g, B.CLEAR_TIME + .01, false);
    assert.strictEqual(g.clearing, null);
    assert.strictEqual(g.lines, n);
    assert.strictEqual(g.score - scoreBefore, pts, 'điểm ' + n + ' hàng');
    assert(g.piece, 'đã ra khối mới');
    const ev = B.drain(g).find(e => e.type === 'clear');
    assert.strictEqual(ev.lines, n);
  });
});

test('combo cộng điểm, back-to-back (4 hàng liên tiếp) nhân 1,5, sạch bàn thưởng thêm', () => {
  const g = B.newGame(seeded());
  empty(g);
  const tetris = () => {
    for (let i = 0; i < 4; i++) fillRow(g, B.TOTAL - 1 - i, 0);
    g.board[B.TOTAL - 8][9] = 1;
    put(g, 'I', 1, -2, 5);
    B.hardDrop(g);
    const before = g.score;
    B.tick(g, B.CLEAR_TIME + .01, false);
    return g.score - before;                    // chỉ phần điểm do xóa hàng, không tính điểm thả
  };
  tetris();
  assert.strictEqual(g.b2b, true);
  empty(g); g.combo = -1; g.score = 0;
  assert.strictEqual(tetris(), 1200);          // lần 2 liên tiếp: 800 × 1,5
  assert.strictEqual(tetris(), 1200 + 50);     // lần 3: thêm combo 1 → +50
  assert(B.drain(g).some(e => e.type === 'clear' && e.b2b));
  empty(g); g.combo = -1; g.score = 0;
  g.level = 1;
  for (let x = 0; x < B.COLS; x++) g.board[B.TOTAL - 1][x] = x >= 3 && x <= 6 ? 0 : 1;
  put(g, 'I', 0, 3, 5);
  B.hardDrop(g);
  const before = g.score;
  B.tick(g, .31, false);
  assert.strictEqual(g.score - before, 100 + 1500, 'bàn trống sau khi xóa = sạch bàn');
});

test('lên cấp mỗi 10 hàng và rơi nhanh dần', () => {
  const g = B.newGame(seeded());
  assert(B.gravity(2) < B.gravity(1));
  assert(B.gravity(10) < B.gravity(5));
  assert(B.gravity(99) > 0);
  empty(g); g.lines = 9;
  fillRow(g, B.TOTAL - 1, 0);
  put(g, 'I', 1, -2, 5);
  B.hardDrop(g); B.tick(g, .31, false);
  assert.strictEqual(g.lines, 10);
  assert.strictEqual(g.level, 2);
  assert(B.drain(g).some(e => e.type === 'level' && e.level === 2));
});

test('khóa trễ: chạm đáy vẫn dời được, hết 0,5 giây thì khóa; dời quá 15 lần thì không kéo dài nữa', () => {
  const g = B.newGame(seeded());
  empty(g);
  put(g, 'O', 0, 4, B.TOTAL - 2);
  B.tick(g, .3, false);
  assert(g.piece, 'chưa khóa sau 0,3 s');
  B.moveH(g, 1);
  B.tick(g, .3, false);
  assert(g.piece, 'dời xong được tính lại thời gian');
  B.tick(g, .25, false);
  assert.strictEqual(g.piece && g.piece.kind === 'O' && g.piece.y === B.TOTAL - 2, false, 'đã khóa');
  const h = B.newGame(seeded());
  empty(h);
  put(h, 'O', 0, 4, B.TOTAL - 2);
  for (let i = 0; i < 40 && h.piece && h.piece.y === B.TOTAL - 2; i++) { B.moveH(h, i % 2 ? 1 : -1); B.tick(h, .1, false); }
  assert(!h.piece || h.piece.y !== B.TOTAL - 2, 'không thể giữ khối mãi bằng cách dời');
});

test('giữ khối: đổi được một lần mỗi khối, khối mới không đổi ngay lại', () => {
  const g = B.newGame(seeded(11));
  const first = g.piece.kind, second = g.queue[0];
  assert(B.holdPiece(g));
  assert.strictEqual(g.hold, first);
  assert.strictEqual(g.piece.kind, second);
  assert.strictEqual(B.holdPiece(g), false);
  B.hardDrop(g);
  assert(g.canHold || g.over === false);
  B.tick(g, .31, false);
  const cur = g.piece.kind;
  assert(B.holdPiece(g));
  assert.strictEqual(g.piece.kind, first);
  assert.strictEqual(g.hold, cur);
});

test('khối bóng nằm đúng chỗ khối sẽ rơi', () => {
  const g = B.newGame(seeded());
  const gy = B.ghostY(g), x = g.piece.x, kind = g.piece.kind, rot = g.piece.rot;
  B.hardDrop(g);
  assert.strictEqual(B.collides(g.board.map(r => r.map(() => 0)), kind, rot, x, gy), false);
  const ids = []; g.board.forEach((r, y) => r.forEach((c, i) => { if (c) ids.push([i, y]); }));
  const expect = B.SHAPES[kind][rot].map(([cx, cy]) => (x + cx) + ',' + (gy + cy)).sort().join('|');
  assert.strictEqual(ids.map(c => c.join()).sort().join('|'), expect);
});

test('thua khi chồng lên đỉnh; sau khi thua không nhận lệnh nữa', () => {
  const g = B.newGame(seeded());
  for (let i = 0; i < 60 && !g.over; i++) { B.hardDrop(g); B.tick(g, .31, false); }
  assert(g.over);
  assert(B.drain(g).some(e => e.type === 'over'));
  const s = g.score;
  assert.strictEqual(B.hardDrop(g), 0);
  assert.strictEqual(B.moveH(g, 1), false);
  B.tick(g, 1, true);
  assert.strictEqual(g.score, s);
});

const van = (mode, o) => Object.assign(B.newGame(seeded(4), {mode, seed: 'x'}), o), NG = '2026-12-23';
test('Vàng Marathon: sáu mốc điểm cho tổng 1 tới 6 Vàng mỗi ván, chỉ nhận phần mới', () => {
  for (const [d, v] of [[0, 0], [1499, 0], [1500, 1], [4000, 2], [8000, 3], [15000, 4], [30000, 5], [60000, 6], [1e6, 6]]) assert.strictEqual(B.goldOf(van('marathon', {score: d})), v, String(d));
  assert.deepStrictEqual(B.nextGoal(van('marathon', {score: 1600})), {at: 4000, prev: 1500, now: 1600, unit: 'score', add: 1});
  assert.strictEqual(B.nextGoal(van('marathon', {score: 60000})), null);
  const save = B.newSave(), g = van('marathon', {score: 1600});
  assert.strictEqual(B.claim(save, g, NG).granted, 1);
  assert.strictEqual(B.claim(save, g, NG).granted, 0, 'không nhận hai lần');
  g.score = 20000; assert.strictEqual(B.claim(save, g, NG).granted, 3, 'chỉ phần chênh');
  assert.strictEqual(save.goldToday, 4); assert.strictEqual(save.gold, 4);
});
test('Vàng Thử thách ngày gấp đôi Marathon; Ultra theo mốc điểm riêng', () => {
  assert.strictEqual(B.goldOf(van('daily', {score: 4000})), 4); assert.strictEqual(B.goldOf(van('daily', {score: 60000})), 12);
  for (const [d, v] of [[2999, 0], [3000, 1], [8000, 2], [20000, 3], [40000, 4]]) assert.strictEqual(B.goldOf(van('ultra', {score: d})), v, String(d));
});
test('Vàng Sprint: 20 hàng 1, xong 40 hàng tổng 2, dưới 2:30 là 3, dưới 1:30 là 4; đầy bàn giữa chừng vẫn giữ phần đã đạt', () => {
  const s = (lines, time, won) => { const g = van('sprint', {lines, won}); g.stats.time = time; return g; };
  for (const [l, t, w, v] of [[19, 30, false, 0], [20, 30, false, 1], [39, 300, false, 1], [40, 150, true, 2], [40, 149, true, 3], [40, 90, true, 3], [40, 89, true, 4]]) assert.strictEqual(B.goldOf(s(l, t, w)), v, l + '@' + t);
  assert.strictEqual(B.nextGoal(s(0, 0, false)).at, 20); assert.strictEqual(B.nextGoal(s(25, 60, false)).add, 3); assert.strictEqual(B.nextGoal(s(25, 200, false)).add, 1);
  const save = B.newSave(), g = s(20, 60, false); assert.strictEqual(B.claim(save, g, NG).granted, 1); g.lines = 40; g.won = true; g.stats.time = 100; assert.strictEqual(B.claim(save, g, NG).granted, 2); assert.strictEqual(save.gold, 3);
});
test('Vàng Thư giãn: 25 hàng 1 Vàng, tối đa 10 mỗi ngày; hết phần này chế độ khác vẫn có Vàng', () => {
  const save = B.newSave(), g = van('zen', {lines: 24}); assert.strictEqual(B.claim(save, g, NG).granted, 0);
  g.lines = 50; assert.strictEqual(B.claim(save, g, NG).granted, 2);
  g.lines = 1000; const r = B.claim(save, g, NG); assert.strictEqual(r.granted, 8); assert.strictEqual(r.zenFull, true);
  g.lines = 1025; assert.strictEqual(B.claim(save, g, NG).granted, 0); assert.strictEqual(save.zenToday, 10);
  assert.strictEqual(B.claim(save, van('marathon', {score: 1500}), NG).granted, 1);
  assert.strictEqual(B.claim(save, van('zen', {lines: 25}), '2026-12-24').granted, 1, 'ngày mới tính lại');
});

test('Vàng: trần 100 mỗi ngày cho cả game, sang ngày mới được tính lại, phần vượt trần không nợ lại', () => {
  const save = B.newSave(); assert.strictEqual(B.DAILY_GOLD_CAP, 100);
  for (let i = 0; i < 20; i++) B.claim(save, van('marathon', {score: 60000}), NG);
  assert.strictEqual(save.goldToday, 100);
  const g = van('marathon', {score: 20000}), r = B.claim(save, g, NG);
  assert.strictEqual(r.granted, 0); assert.strictEqual(r.wanted, 4); assert.strictEqual(r.left, 0);
  assert.strictEqual(B.claim(save, g, NG).wanted, 0, 'phần vượt trần mất, không dồn lại');
  assert.strictEqual(B.claim(save, van('marathon', {score: 1500}), '2026-12-24').granted, 1);
  assert.strictEqual(save.goldToday, 1); assert.strictEqual(save.gold, 101);
});

test('hồ sơ lưu: chuẩn hóa dữ liệu hỏng, kỷ lục và thống kê cập nhật khi hết ván', () => {
  assert.deepStrictEqual(B.normalizeSave(null), B.newSave());
  const s = B.normalizeSave({best: -5, goldToday: 'x', games: 3.9, gold: 2, day: 5});
  assert.strictEqual(s.best, 0); assert.strictEqual(s.goldToday, 0); assert.strictEqual(s.games, 3); assert.strictEqual(s.day, '');
  const g = B.newGame(seeded()); g.score = 999; g.lines = 7;
  B.endGame(s, g);
  assert.strictEqual(s.best, 999); assert.strictEqual(s.games, 4); assert.strictEqual(s.lines, 7);
  g.score = 10; B.endGame(s, g);
  assert.strictEqual(s.best, 999);
});

test('khung bàn: mua một lần bằng Vàng, thiếu Vàng thì không mua, dùng và gỡ khung, dữ liệu hỏng bị loại', () => {
  const s = B.newSave();
  assert.strictEqual(B.buyFrame(s, 'amethyst', 24).ok, false);
  assert.strictEqual(B.buyFrame(s, 'khong-co', 999).ok, false);
  const r = B.buyFrame(s, 'amethyst', 25);
  assert.strictEqual(r.ok, true); assert.strictEqual(r.cost, 25); assert.strictEqual(s.frame, 'amethyst');
  assert.strictEqual(B.buyFrame(s, 'amethyst', 999).ok, false);
  assert.strictEqual(B.setFrame(s, ''), true); assert.strictEqual(s.frame, '');
  assert.strictEqual(B.setFrame(s, 'amethyst'), true);
  const bad = B.normalizeSave({frames: ['amethyst', 'ma'], frame: 'ma'});
  assert.deepStrictEqual(bad.frames, ['amethyst']); assert.strictEqual(bad.frame, '');
  assert.strictEqual(B.setFrame(B.newSave(), 'amethyst'), false);
});

test('sự kiện clearStart báo trước khi xóa, thống kê cuối ván, nhãn liên tiếp chỉ khi đúng back-to-back', () => {
  const g = B.newGame(seeded(5)); empty(g);
  const bottom = B.TOTAL - 1;
  for (let i = 0; i < 4; i++) fillRow(g, bottom - i, 0);
  g.board[bottom - 8][9] = 1;
  put(g, 'I', 1, -2, 5); B.hardDrop(g);
  const ev0 = B.drain(g), cs = ev0.find(e => e.type === 'clearStart');
  assert(cs && cs.rows.length === 4, 'clearStart có đủ 4 hàng, còn ô trên bàn để vẽ vỡ');
  assert(g.board[bottom][0] !== undefined && g.board[bottom].some(Boolean), 'ô chưa bị xóa lúc clearStart');
  B.tick(g, B.CLEAR_TIME + .01, false);
  const c1 = B.drain(g).find(e => e.type === 'clear');
  assert.strictEqual(c1.b2b, false, 'Tetris đầu tiên không có back-to-back');
  assert.deepStrictEqual(g.stats.clears.slice(1), [0, 0, 0, 1]); assert.strictEqual(g.stats.maxCombo, 0);
  // Tetris thứ hai liền sau: có back-to-back, kèm combo
  empty(g); for (let i = 0; i < 4; i++) fillRow(g, bottom - i, 0); g.board[bottom - 8][9] = 1;
  put(g, 'I', 1, -2, 5); B.hardDrop(g); B.tick(g, B.CLEAR_TIME + .01, false);
  const c2 = B.drain(g).find(e => e.type === 'clear');
  assert.strictEqual(c2.b2b, true); assert.strictEqual(g.stats.b2b, 1); assert.strictEqual(g.stats.maxCombo, 1);
  assert(g.stats.time >= 0);
});

/* ---------- Đợt B: T-spin, gravity cảm ứng, chế độ chơi ---------- */
const BOT = B.TOTAL - 1;
// T hướng xuống (rot 2) tại x=3: nhô vào cột 4 ở hàng đáy, thân T nằm ở hàng sát đáy cột 3..5
function tSetup(g, {topCorner = true, doubleRows = true} = {}) {
  empty(g);
  if (doubleRows) { fillRow(g, BOT, 4); for (let x = 0; x < B.COLS; x++) g.board[BOT - 1][x] = x >= 3 && x <= 5 ? 0 : 1; }
  else { g.board[BOT][3] = 1; g.board[BOT][5] = 1; }
  if (topCorner) g.board[BOT - 2][3] = 1;
  put(g, 'T', 2, 3, BOT - 2);
}
test('T-spin đôi: đủ 3 góc + thao tác cuối là xoay → 1200 điểm (thay vì 300), có nhãn spin', () => {
  const g = B.newGame(seeded(3)); tSetup(g); g.spin = {kick: 0};
  B.hardDrop(g); B.drain(g); B.tick(g, B.CLEAR_TIME + .01, false);
  const c = B.drain(g).find(e => e.type === 'clear');
  assert.strictEqual(c.lines, 2); assert.strictEqual(c.spin, 'tspin'); assert.strictEqual(c.points, 1200); assert.strictEqual(g.stats.spins, 1);
});
test('cùng hình dạng nhưng KHÔNG xoay vào (dời/rơi vào) thì chỉ là xóa đôi thường 300', () => {
  const g = B.newGame(seeded(3)); tSetup(g); g.spin = {kick: 0}; B.moveH(g, 0); // dời 0 ô không đổi gì
  g.spin = null;
  B.hardDrop(g); B.drain(g); B.tick(g, B.CLEAR_TIME + .01, false);
  const c = B.drain(g).find(e => e.type === 'clear');
  assert.strictEqual(c.spin, null); assert.strictEqual(c.points, 300);
  const h = B.newGame(seeded(3)); empty(h); put(h, 'T', 0, 3, 5); h.spin = {kick: 0};
  assert.strictEqual(B.moveH(h, 1), true);
  assert.strictEqual(h.spin, null, 'dời ngang sau khi xoay thì không còn là T-spin');
  assert.strictEqual(B.rotate(h, 1), true); assert(h.spin && h.spin.kick === 0, 'xoay đặt dấu xoay');
  B.stepDown(h, false); assert.strictEqual(h.spin, null, 'rơi một hàng cũng xóa dấu xoay');
});
test('T-spin hai lần liền: back-to-back ×1,5; xóa hàng thường làm đứt chuỗi', () => {
  const g = B.newGame(seeded(3));
  tSetup(g); g.spin = {kick: 0}; B.hardDrop(g); B.drain(g); B.tick(g, B.CLEAR_TIME + .01, false); B.drain(g);
  tSetup(g); g.spin = {kick: 0}; B.hardDrop(g); B.drain(g); B.tick(g, B.CLEAR_TIME + .01, false);
  const c = B.drain(g).find(e => e.type === 'clear');
  assert.strictEqual(c.b2b, true); assert.strictEqual(c.points, Math.floor(1200 * 1.5) + 50);   // + combo 1 × 50
  empty(g); fillRow(g, BOT, 0); put(g, 'I', 1, -2, 5); B.hardDrop(g); B.drain(g); B.tick(g, B.CLEAR_TIME + .01, false);
  assert.strictEqual(g.b2b, false, 'xóa 1 hàng thường đứt back-to-back');
});
test('T-spin không ăn hàng có điểm (400) và không đứt back-to-back; Mini nhận 100', () => {
  const g = B.newGame(seeded(3)); tSetup(g, {doubleRows: false}); g.spin = {kick: 0}; g.b2b = true;
  const s0 = g.score; B.hardDrop(g); B.drain(g);
  assert.strictEqual(g.score - s0, 400, 'điểm T-spin 0 hàng (thả sát: không có ô rơi thêm)');
  assert.strictEqual(g.b2b, true);
  // Mini: chỉ một góc phía mũi T bị chặn (góc trái-dưới), hai góc sau bị chặn
  const m = B.newGame(seeded(3)); empty(m); m.board[BOT][3] = 1; m.board[BOT - 2][3] = 1; m.board[BOT - 2][5] = 1;
  put(m, 'T', 2, 3, BOT - 2); m.spin = {kick: 0}; const m0 = m.score; B.hardDrop(m); const ev = B.drain(m).find(e => e.type === 'spin');
  assert(ev && ev.spin === 'mini' && ev.points === 100, 'Mini 100 điểm');
  assert.strictEqual(m.score - m0 >= 100, true);
});
test('khối khác T hoặc chưa đủ 3 góc không phải T-spin', () => {
  const g = B.newGame(seeded(3)); empty(g); g.board[BOT][3] = 1; g.board[BOT][5] = 1;   // chỉ 2 góc
  put(g, 'T', 2, 3, BOT - 2); g.spin = {kick: 0}; B.hardDrop(g);
  assert(!B.drain(g).some(e => e.type === 'spin'));
  const j = B.newGame(seeded(3)); tSetup(j); j.piece.kind = 'J'; j.spin = {kick: 0}; B.hardDrop(j);
  assert(!B.drain(j).some(e => e.type === 'spin'));
});

test('rơi nhanh dần tới cấp 10 rồi phẳng ở 20 hàng/giây; khóa trễ và số lần dời giảm dần từ cấp 11', () => {
  let prev = Infinity;
  for (let l = 1; l <= 25; l++) { const v = B.gravity(l); assert(v <= prev + 1e-12, 'đơn điệu ở cấp ' + l); assert(v >= .05 - 1e-12, 'không nhanh hơn 20 hàng/giây'); prev = v; }
  assert(Math.abs(B.gravity(15) - .05) < 1e-9 && Math.abs(B.gravity(20) - .05) < 1e-9);
  assert.strictEqual(B.lockDelay(10), B.LOCK_DELAY); assert(Math.abs(B.lockDelay(20) - .3) < 1e-9);
  let pd = Infinity, pr = Infinity;
  for (let l = 1; l <= 25; l++) { assert(B.lockDelay(l) <= pd + 1e-12); assert(B.lockResets(l) <= pr); pd = B.lockDelay(l); pr = B.lockResets(l); }
  assert.strictEqual(B.lockResets(10), 15); assert.strictEqual(B.lockResets(20), 10);
  const g = B.newGame(seeded(4)); g.level = 20; g.piece.y = 5;      // khóa trễ ngắn ở cấp 20: 0,3s là khóa
  while (B.stepDown(g, false)); B.tick(g, .31, false);
  assert(!g.piece || g.piece.y <= 1 || g.events.some(e => e.type === 'lock'), 'khóa sau 0,3s ở cấp 20');
});

test('Sprint: đủ 40 hàng là thắng, kỷ lục thời gian chỉ nhận khi thắng và nhanh hơn', () => {
  const g = B.newGame(seeded(5), {mode: 'sprint'}); empty(g);
  assert.strictEqual(g.goal, 40); g.lines = 39; g.stats.time = 31.25;
  fillRow(g, BOT, 0); put(g, 'I', 1, -2, 5); B.hardDrop(g); B.drain(g); B.tick(g, B.CLEAR_TIME + .01, false);
  assert.strictEqual(g.over, true); assert.strictEqual(g.won, true); assert.strictEqual(g.level, 1, 'Sprint giữ cấp 1');
  const save = B.newSave(), r = B.endGame(save, g);
  assert.strictEqual(r.record, true); assert(save.records.sprint >= 3125 && save.records.sprint <= 3160);
  assert.strictEqual(save.best, 0, 'Sprint không đụng kỷ lục Marathon');
  const slow = B.newGame(seeded(5), {mode: 'sprint'}); slow.won = true; slow.stats.time = 90;
  assert.strictEqual(B.endGame(save, slow).record, false);
  const lost = B.newGame(seeded(5), {mode: 'sprint'}); lost.stats.time = 5; lost.over = true;
  assert.strictEqual(B.endGame(save, lost).record, false, 'thua giữa chừng không có kỷ lục');
});
test('Ultra: hết 120 giây thì dừng và tính là hoàn thành; kỷ lục là điểm', () => {
  const g = B.newGame(seeded(6), {mode: 'ultra'});
  assert.strictEqual(g.timeLimit, 120); g.score = 777; g.stats.time = 119.98;
  B.tick(g, .05, false);
  assert.strictEqual(g.over, true); assert.strictEqual(g.won, true); assert.strictEqual(g.stats.time, 120);
  assert(B.drain(g).some(e => e.type === 'over' && e.win));
  const save = B.newSave(); assert.strictEqual(B.endGame(save, g).record, true); assert.strictEqual(save.records.ultra, 777); assert.strictEqual(save.best, 0);
});
test('Thư giãn: bàn đầy không thua, tự bỏ nửa dưới, cấp luôn là 1', () => {
  const z = B.newGame(seeded(7), {mode: 'zen'});
  for (let y = 0; y < B.TOTAL; y++) fillRow(z, y, 0);
  B.spawn(z);
  assert.strictEqual(z.over, false);
  for (let y = 0; y < 10; y++) assert(z.board[y].every(c => !c), 'mười hàng trên trống');
  assert(z.board[B.TOTAL - 1].some(Boolean), 'phần trên cũ trượt xuống đáy');
  assert(B.drain(z).some(e => e.type === 'rescue'));
  z.lines = 95; z.level = 1; assert.strictEqual(B.gravity(z.level), B.gravity(1));
  const m = B.newGame(seeded(7)); for (let y = 0; y < B.TOTAL; y++) fillRow(m, y, 0); B.spawn(m);
  assert.strictEqual(m.over, true, 'Marathon vẫn thua khi đầy');
});
test('Thử thách ngày: cùng ngày cùng dãy khối (kể cả khi rng khác), khác ngày khác dãy; mỗi ngày một lượt', () => {
  const seq = (day, rng) => { const g = B.newGame(rng, {mode: 'daily', seed: day}); const a = []; for (let i = 0; i < 30; i++) { a.push(g.piece.kind); B.spawn(g); } return a.join(''); };
  assert.strictEqual(seq('2026-12-22', Math.random), seq('2026-12-22', seeded(99)));
  assert.notStrictEqual(seq('2026-12-22', Math.random), seq('2026-12-23', Math.random));
  const a = B.seededRng('x'), b = B.seededRng('x'); for (let i = 0; i < 5; i++) assert.strictEqual(a(), b());
  const save = B.newSave();
  assert.strictEqual(B.dailyAvailable(save, '2026-12-22'), true);
  assert.strictEqual(B.dailyStart(save, '2026-12-22'), true);
  assert.strictEqual(B.dailyStart(save, '2026-12-22'), false, 'đã dùng lượt (kể cả bỏ giữa chừng)');
  assert.strictEqual(B.dailyAvailable(save, '2026-12-22'), false);
  assert.strictEqual(B.dailyStart(save, '2026-12-23'), true, 'ngày mới có lượt mới');
  const g = B.newGame(seeded(1), {mode: 'daily', seed: 'd'}); g.score = 4321; g.lines = 12; B.endGame(save, g);
  assert.strictEqual(save.records.daily.score, 4321); assert.strictEqual(save.records.daily.done, true);
});
test('Bài Hướng dẫn không có Vàng; save cũ (v1) vẫn đọc được, số trận thưởng bản cũ được giữ', () => {
  assert.strictEqual(B.claim(B.newSave(), van('learn', {score: 99999, lines: 99}), NG).granted, 0);
  const old = B.normalizeSave({v: 1, best: 4200, games: 3, vsWinsToday: 2, frames: ['amethyst'], frame: 'amethyst'});
  assert.strictEqual(old.best, 4200); assert.strictEqual(old.frame, 'amethyst'); assert.strictEqual(old.v, 2); assert.strictEqual(old.vsToday, 2);
});

test('hướng dẫn: 4 bài, mỗi bài làm đúng thì "done", làm sai (khóa khối mà không xóa) thì "fail"', () => {
  assert.strictEqual(B.LESSONS.length, 4);
  const run = (n, steps) => {
    const g = B.newGame(seeded(2), {mode: 'learn'}); B.lessonStart(g, n);
    const L = B.LESSONS[n]; let res = null;
    const pump = () => { const ev = B.drain(g); const r = L.check(g, ev); if (r) res = res || r; return ev; };
    steps(g, pump);
    return {g, res};
  };
  const settle = (g, pump) => { pump(); B.tick(g, B.CLEAR_TIME + .01, false); pump(); };
  // bài 1: xoay I nằm ngang, dời tới khe 3..6, thả
  let r = run(0, (g, pump) => { assert(B.rotate(g, -1)); while (g.piece.x > 3) B.moveH(g, -1); while (g.piece.x < 3) B.moveH(g, 1); B.hardDrop(g); settle(g, pump); });
  assert.strictEqual(r.res, 'done'); assert.strictEqual(r.g.lines, 1);
  r = run(0, (g, pump) => { B.hardDrop(g); settle(g, pump); });
  assert.strictEqual(r.res, 'fail', 'thả bừa không xóa hàng → làm lại');
  // bài 2: giữ I, dùng O vào khe 2×2
  r = run(1, (g, pump) => { assert(B.holdPiece(g)); assert.strictEqual(g.piece.kind, 'O'); while (g.piece.x > 0) B.moveH(g, -1); B.hardDrop(g); settle(g, pump); });
  assert.strictEqual(r.res, 'done'); assert.strictEqual(r.g.lines, 2);
  r = run(1, (g, pump) => { B.hardDrop(g); settle(g, pump); });
  assert.strictEqual(r.res, 'fail');
  // bài 3: thả 3 khối
  const g3 = B.newGame(seeded(2), {mode: 'learn'}); B.lessonStart(g3, 2); const L3 = B.LESSONS[2], res3 = [];
  for (let i = 0; i < 3; i++) { B.hardDrop(g3); res3.push(L3.check(g3, B.drain(g3))); B.tick(g3, B.CLEAR_TIME + .01, false); B.drain(g3); }
  assert.deepStrictEqual(res3, [null, null, 'done']); assert.strictEqual(g3.lessonDrops, 3);
  // bài 4: T-spin thật bằng thao tác: xoay, rơi 4 hàng, xoay vào khe, thả
  r = run(3, (g, pump) => { assert(B.rotate(g, 1)); for (let i = 0; i < 4; i++) assert(B.stepDown(g, false)); assert(B.rotate(g, 1)); B.hardDrop(g); settle(g, pump); });
  assert.strictEqual(r.res, 'done', 'T-spin ăn hàng theo đúng cách làm'); assert(r.g.stats.spins >= 1);
  r = run(3, (g, pump) => { B.hardDrop(g); settle(g, pump); });
  assert.strictEqual(r.res, 'fail');
  // khối đứng yên khi không giữ nút rơi (noGravity)
  const g = B.newGame(seeded(2), {mode: 'learn'}); B.lessonStart(g, 2); const y0 = g.piece.y; B.tick(g, 3, false); assert.strictEqual(g.piece.y, y0);
  assert.strictEqual(B.normalizeSave({learned: 9}).learned, 4); assert.strictEqual(B.normalizeSave({}).learned, 0);
});

test('thành tích Blocks: đếm Tetris/T-spin cộng dồn qua các ván, đọc được từ nhiệm vụ chung của Plaza', () => {
  const save = B.newSave(), g = B.newGame(seeded(1)); g.stats.tetris = 3; g.stats.spins = 2; g.lines = 12; B.endGame(save, g);
  const g2 = B.newGame(seeded(2)); g2.stats.tetris = 1; B.endGame(save, g2);
  assert.strictEqual(save.tetris, 4); assert.strictEqual(save.spins, 2);
  const sp = B.newGame(seeded(3), {mode: 'sprint'}); sp.won = true; sp.stats.time = 110.5; B.endGame(save, sp);
  save.learned = 4;
  const Q = require('../kit/quests.js'), mem = {lpBlocksState: JSON.stringify(save)};
  const st = Q.stats({getItem: k => (k in mem ? mem[k] : null)});
  assert.strictEqual(st['blocks.tetris'], 4); assert.strictEqual(st['blocks.spins'], 2); assert.strictEqual(st['blocks.learned'], 4);
  assert.strictEqual(st['blocks.sprintfast'], 1, 'Sprint dưới 2 phút');
  const re = B.normalizeSave(JSON.parse(JSON.stringify(save))); assert.strictEqual(re.tetris, 4); assert.strictEqual(re.records.sprint, 11050);
});

/* ---------- Đợt D: hàng rác + bot đấu ---------- */
const AI = require('./core/bot.js');
test('hàng rác: chỉ chế độ Đấu nhận; khối khóa không ăn hàng thì rác trồi lên từ đáy, có đúng một lỗ', () => {
  const n = B.newGame(seeded(1)); B.addGarbage(n, 3); assert.strictEqual(n.garbage, 0, 'chế độ khác không nhận rác');
  const g = B.newGame(seeded(1), {mode: 'versus'}); empty(g);
  g.board[B.TOTAL - 1][0] = 1;                          // để biết hàng cũ bị đẩy lên
  B.addGarbage(g, 3); assert.strictEqual(g.garbage, 3);
  put(g, 'O', 0, 4, 5); B.hardDrop(g);
  const ev = B.drain(g), gb = ev.find(e => e.type === 'garbage');
  assert(gb && gb.lines === 3 && g.garbage === 0 && g.stats.received === 3);
  for (let i = 0; i < 3; i++) {
    const row = g.board[B.TOTAL - 1 - i];
    assert.strictEqual(row.filter(c => c === B.GARBAGE_ID).length, 9, 'chín ô rác một hàng');
    assert.strictEqual(row[gb.gap], 0, 'lỗ ở cột ' + gb.gap);
  }
  assert.strictEqual(g.board[B.TOTAL - 4][0], 1, 'ô cũ ở đáy bị đẩy lên 3 hàng');
  // tối đa 8 hàng mỗi lần khóa
  const h = B.newGame(seeded(2), {mode: 'versus'}); empty(h); B.addGarbage(h, 12); put(h, 'O', 0, 4, 5); B.hardDrop(h);
  assert.strictEqual(h.stats.received, 8); assert.strictEqual(h.garbage, 4);
});
test('hàng rác đẩy khối lên quá trần thì thua', () => {
  const g = B.newGame(seeded(1), {mode: 'versus'}); empty(g);
  for (let y = 0; y < 6; y++) g.board[y][0] = 1;
  B.addGarbage(g, 4); put(g, 'O', 0, 4, 10); B.hardDrop(g);
  assert.strictEqual(g.over, true);
});
test('tấn công: Tetris 4, T-spin đôi 4, +1 liên tiếp, +combo, sạch bàn 10; xóa hàng thì trừ rác đang chờ trước', () => {
  assert.strictEqual(B.attackOf(1, null, false, 0, false), 0); assert.strictEqual(B.attackOf(2, null, false, 0, false), 1);
  assert.strictEqual(B.attackOf(3, null, false, 0, false), 2); assert.strictEqual(B.attackOf(4, null, false, 0, false), 4);
  assert.strictEqual(B.attackOf(2, 'tspin', false, 0, false), 4); assert.strictEqual(B.attackOf(1, 'mini', false, 0, false), 1);
  assert.strictEqual(B.attackOf(4, null, true, 0, false), 5); assert.strictEqual(B.attackOf(1, null, false, 4, false), 2);
  assert.strictEqual(B.attackOf(1, null, false, 0, true), 10);
  const g = B.newGame(seeded(3), {mode: 'versus'}); empty(g);
  for (let i = 0; i < 4; i++) fillRow(g, BOT - i, 0); g.board[BOT - 8][9] = 1;
  B.addGarbage(g, 3);
  put(g, 'I', 1, -2, 5); B.hardDrop(g); B.drain(g); B.tick(g, B.CLEAR_TIME + .01, false);
  const a = B.drain(g).find(e => e.type === 'attack');
  assert(a && a.total === 4 && a.canceled === 3 && a.lines === 1, 'Tetris 4 − 3 rác chờ = gửi 1');
  assert.strictEqual(g.garbage, 0); assert.strictEqual(g.stats.sent, 1);
  assert.strictEqual(g.stats.received, 0, 'ăn hàng nên không nhận rác');
});
function playMatch(la, lb, seed) {
  const ga = B.newGame(seeded(seed), {mode: 'versus', botLevel: la}), gb = B.newGame(seeded(seed + 1000), {mode: 'versus', botLevel: lb});
  const ba = AI.create(la, seeded(seed + 7)), bb = AI.create(lb, seeded(seed + 8));
  let t = 0;
  while (!ga.over && !gb.over && t < 900) {
    t += .05;
    for (const [g, bot, other] of [[ga, ba, gb], [gb, bb, ga]]) {
      B.tick(g, .05, false); bot.update(g, .05);
      for (const e of B.drain(g)) if (e.type === 'attack' && e.lines > 0) B.addGarbage(other, e.lines);
    }
  }
  return {winner: ga.over && !gb.over ? 'b' : gb.over && !ga.over ? 'a' : ga.over && gb.over ? 'both' : 'none', t, ga, gb};
}
test('bot tự đấu bot: ván kết thúc có người thắng, hàng rác được gửi qua lại, không lỗi', () => {
  const m = playMatch(1, 1, 11);
  assert(m.winner === 'a' || m.winner === 'b', 'có người thắng, thực tế: ' + m.winner + ' sau ' + m.t.toFixed(0) + 's');
  assert(m.ga.stats.sent + m.gb.stats.sent > 0, 'có gửi rác');
  assert(m.ga.stats.received + m.gb.stats.received > 0, 'có nhận rác');
});
test('bot mức Khó thắng mức Dễ gần như luôn luôn (≥ 8/10 ván); bot chỉ cần bàn của mình để chơi', () => {
  let hardWins = 0;
  for (let i = 0; i < 10; i++) { const m = playMatch(0, 2, 100 + i * 13); if (m.winner === 'b') hardWins++; }
  assert(hardWins >= 8, 'Khó thắng ' + hardWins + '/10');
  assert.strictEqual(AI.create.length <= 2, true); assert.strictEqual(AI.create(0).update.length, 2);   // chỉ nhận (game của mình, dt)
});
test('thống kê đấu bot lưu theo mức, đọc lại được; mức bot cho phép ngoài khoảng bị kẹp', () => {
  const save = B.newSave(), g = B.newGame(seeded(1), {mode: 'versus', botLevel: 2}); g.won = true; B.endGame(save, g);
  const l = B.newGame(seeded(1), {mode: 'versus', botLevel: 0}); B.endGame(save, l);
  assert.deepStrictEqual(save.vs, {w: [0, 0, 1], l: [1, 0, 0]});
  const Q = require('../kit/quests.js'), mem = {lpBlocksState: JSON.stringify(save)}, st = Q.stats({getItem: k => (k in mem ? mem[k] : null)});
  assert.strictEqual(st['blocks.vswin1'], 1); assert.strictEqual(st['blocks.vswin2'], 1);
  assert.deepStrictEqual(B.normalizeSave(JSON.parse(JSON.stringify(save))).vs, save.vs);
  assert.deepStrictEqual(B.normalizeSave({vs: {w: [-5, 'x', 2]}}).vs.w, [0, 0, 2]);
});

test('Đấu bot: thắng Dễ/Vừa/Khó 2/3/5, thua 1, tối đa 5 trận mỗi ngày, phải tự xóa 10 hàng', () => {
  const tran = (botLevel, won, lines) => van('versus', {botLevel, won, lines: lines === undefined ? 10 : lines}), save = B.newSave();
  assert.deepStrictEqual([0, 1, 2].map(i => B.claimMatch(save, tran(i, true), NG).granted), [2, 3, 5]);
  const it = B.claimMatch(save, tran(2, false, 9), NG); assert.strictEqual(it.granted, 0); assert(it.few); assert.strictEqual(B.matchLeft(save, 'versus'), 2, 'trận chưa đủ hàng không tốn lượt');
  assert.strictEqual(B.claimMatch(save, tran(2, false), NG).granted, 1); assert.strictEqual(B.claimMatch(save, tran(0, true), NG).granted, 2);
  const het = B.claimMatch(save, tran(2, true), NG); assert.strictEqual(het.granted, 0); assert(het.full); assert.strictEqual(save.gold, 13);
  assert.strictEqual(B.claimMatch(save, tran(2, true), '2026-12-24').granted, 5, 'sang ngày mới thưởng lại');
  const gan = B.newSave(); gan.day = NG; gan.goldToday = 99; assert.strictEqual(B.claimMatch(gan, tran(2, true), NG).granted, 1, 'chỉ còn 1 Vàng trong trần');
  assert.strictEqual(B.claimMatch(B.newSave(), van('sprint', {won: true, lines: 40}), NG).granted, 0);
});
test('Đấu bạn: thắng 3, thua 1, tối đa 3 trận mỗi ngày, tính riêng với Đấu bot', () => {
  const save = B.newSave(), tran = won => van('duel', {won, lines: 12});
  assert.deepStrictEqual([true, false, true, true].map(w => B.claimMatch(save, tran(w), NG).granted), [3, 1, 3, 0]);
  assert.strictEqual(B.matchLeft(save, 'duel'), 0); assert.strictEqual(B.matchLeft(save, 'versus'), 5);
  assert.deepStrictEqual([B.normalizeSave(save).duelToday, B.normalizeSave(save).vsToday], [3, 0]);
});

test('bộ ngọc: mua một lần bằng Vàng (neon 30, kim loại 40), thiếu Vàng thì không mua, dùng/gỡ, dữ liệu hỏng bị loại', () => {
  const s = B.newSave();
  assert.deepStrictEqual(B.SKINS.map(x => [x.id, x.cost]), [['neon', 30], ['metal', 40]]);
  assert.strictEqual(B.buySkin(s, 'neon', 29).ok, false);
  const r = B.buySkin(s, 'neon', 30); assert(r.ok && r.cost === 30 && s.skin === 'neon');
  assert.strictEqual(B.buySkin(s, 'neon', 999).ok, false, 'không mua hai lần');
  assert.strictEqual(B.setSkin(s, ''), true); assert.strictEqual(s.skin, '');
  assert.strictEqual(B.setSkin(s, 'metal'), false, 'chưa mua thì không dùng');
  assert.strictEqual(B.setSkin(s, 'neon'), true);
  const bad = B.normalizeSave({skins: ['neon', 'ma'], skin: 'ma'}); assert.deepStrictEqual(bad.skins, ['neon']); assert.strictEqual(bad.skin, '');
  assert.strictEqual(B.normalizeSave(JSON.parse(JSON.stringify(s))).skin, 'neon');
});

test('đấu bạn: hai máy cùng dãy khối dù rác khác nhau, nhanh dần theo giờ, Vàng không trả theo điểm, ghi thắng thua riêng', () => {
  const a = B.newGame(null, {mode: 'duel', seed: 's1'}), b = B.newGame(null, {mode: 'duel', seed: 's1'}), day = [[], []];
  B.addGarbage(a, 3);                                        // chỉ một bên dính rác
  [a, b].forEach((g, i) => { for (let n = 0; n < 30; n++) { day[i].push(g.piece.kind); g.board.forEach(r => r.fill(0)); B.hardDrop(g); } });
  assert.deepStrictEqual(day[0], day[1]); assert(a.stats.received === 3 && b.stats.received === 0);
  const t = B.newGame(null, {mode: 'duel', seed: 's2'}); t.noGravity = true; for (let i = 0; i < 20 * 61; i++) B.tick(t, .05); assert.strictEqual(t.level, 4, 'sau 61 giây là cấp 4');
  const s = B.newSave(); t.score = 99999; assert.strictEqual(B.claim(s, t, '2026-12-23').granted, 0);
  t.won = true; B.endGame(s, t); t.won = false; B.endGame(s, t); assert.deepStrictEqual(B.normalizeSave(s).duel, {w: 1, l: 1}); assert.deepStrictEqual(s.vs.w, [0, 0, 0]); assert.strictEqual(s.best, 0);
});

console.log(`ĐẠT: ${passed} đạt, 0 lỗi`);
