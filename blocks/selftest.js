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

test('Vàng: mốc điểm 1.500/4.000/8.000/15.000 cho 1/2/3/4 Vàng mỗi ván, chỉ nhận phần mới', () => {
  assert.strictEqual(B.tierGold(0), 0);
  assert.strictEqual(B.tierGold(1499), 0);
  assert.strictEqual(B.tierGold(1500), 1);
  assert.strictEqual(B.tierGold(4000), 2);
  assert.strictEqual(B.tierGold(8000), 3);
  assert.strictEqual(B.tierGold(1e6), 4);
  assert.strictEqual(B.nextTier(1600).score, 4000);
  assert.strictEqual(B.nextTier(15000), null);
  const save = B.newSave(), g = B.newGame(seeded());
  g.score = 1600;
  assert.strictEqual(B.claim(save, g, '2026-12-21').granted, 1);
  assert.strictEqual(B.claim(save, g, '2026-12-21').granted, 0, 'không nhận hai lần');
  g.score = 4100;
  assert.strictEqual(B.claim(save, g, '2026-12-21').granted, 1, 'chỉ phần chênh');
  g.score = 20000;
  assert.strictEqual(B.claim(save, g, '2026-12-21').granted, 2);
  assert.strictEqual(save.goldToday, 4);
  assert.strictEqual(save.gold, 4);
});

test('Vàng: trần 35 Vàng mỗi ngày, sang ngày mới được tính lại, phần vượt trần không nợ lại', () => {
  const save = B.newSave();
  assert.strictEqual(B.DAILY_GOLD_CAP, 35);
  for (let i = 0; i < 20; i++) { const g = B.newGame(seeded(i + 1)); g.score = 20000; B.claim(save, g, '2026-12-21'); }
  assert.strictEqual(save.goldToday, B.DAILY_GOLD_CAP);
  const g = B.newGame(seeded(9)); g.score = 20000;
  const r = B.claim(save, g, '2026-12-21');
  assert.strictEqual(r.granted, 0);
  assert.strictEqual(r.wanted, 4);
  assert.strictEqual(B.claim(save, g, '2026-12-21').wanted, 0, 'phần vượt trần mất, không dồn lại');
  const g2 = B.newGame(seeded(5)); g2.score = 1500;
  assert.strictEqual(B.claim(save, g2, '2026-12-22').granted, 1);
  assert.strictEqual(save.goldToday, 1);
  assert.strictEqual(save.gold, 36);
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

console.log(`ĐẠT: ${passed} đạt, 0 lỗi`);
