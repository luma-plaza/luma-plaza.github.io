/* LUMA BLOCKS — lõi luật xếp hình (thuần logic, không chạm DOM, chạy được trong Node).
 * Bàn 10 cột × 20 hàng nhìn thấy + 2 hàng ẩn phía trên. Xoay kiểu SRS có đẩy tường (kick), túi 7 khối,
 * giữ khối, khối bóng, khóa trễ 0,5 giây (tối đa 15 lần dời để khỏi kéo dài vô hạn), điểm theo cấp, combo, back-to-back.
 * Vàng: đạt mốc điểm trong một ván thì nhận Vàng ngay, trần theo ngày (DAILY_GOLD_CAP) vì Vàng là tiền quý chung cả Plaza. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BLOCKS_CORE = factory();
})(this, function () {
  'use strict';
  const COLS = 10, ROWS = 20, HIDDEN = 2, TOTAL = ROWS + HIDDEN;
  const KINDS = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];
  const BOX = {I: 4, O: 2, T: 3, S: 3, Z: 3, J: 3, L: 3};
  const BASE = {
    I: [[0,1],[1,1],[2,1],[3,1]],
    O: [[0,0],[1,0],[0,1],[1,1]],
    T: [[1,0],[0,1],[1,1],[2,1]],
    S: [[1,0],[2,0],[0,1],[1,1]],
    Z: [[0,0],[1,0],[1,1],[2,1]],
    J: [[0,0],[0,1],[1,1],[2,1]],
    L: [[2,0],[0,1],[1,1],[2,1]]
  };
  // SHAPES[kind][rot] = 4 ô [x,y] trong hộp của khối; xoay phải 90° quanh tâm hộp.
  const SHAPES = {};
  for (const k of KINDS) {
    SHAPES[k] = [BASE[k]];
    for (let r = 1; r < 4; r++) SHAPES[k].push(SHAPES[k][r - 1].map(([x, y]) => [BOX[k] - 1 - y, x]));
  }
  // Bảng đẩy tường SRS (trục y hướng lên); đổi dấu y khi dùng vì bàn tính y hướng xuống.
  const KICK_JLSTZ = {
    '01': [[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]], '10': [[0,0],[1,0],[1,-1],[0,2],[1,2]],
    '12': [[0,0],[1,0],[1,-1],[0,2],[1,2]],     '21': [[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],
    '23': [[0,0],[1,0],[1,1],[0,-2],[1,-2]],    '32': [[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],
    '30': [[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],  '03': [[0,0],[1,0],[1,1],[0,-2],[1,-2]]
  };
  const KICK_I = {
    '01': [[0,0],[-2,0],[1,0],[-2,-1],[1,2]],   '10': [[0,0],[2,0],[-1,0],[2,1],[-1,-2]],
    '12': [[0,0],[-1,0],[2,0],[-1,2],[2,-1]],   '21': [[0,0],[1,0],[-2,0],[1,-2],[-2,1]],
    '23': [[0,0],[2,0],[-1,0],[2,1],[-1,-2]],   '32': [[0,0],[-2,0],[1,0],[-2,-1],[1,2]],
    '30': [[0,0],[1,0],[-2,0],[1,-2],[-2,1]],   '03': [[0,0],[-1,0],[2,0],[-1,2],[2,-1]]
  };

  const LOCK_DELAY = 0.5, LOCK_RESETS = 15, CLEAR_TIME = .3, QUEUE = 5;
  const LINE_POINTS = [0, 100, 300, 500, 800];
  const SPIN_POINTS = [400, 800, 1200, 1600];       // T-spin 0/1/2/3 hàng (nhân cấp)
  const MINI_POINTS = [100, 200, 400, 400];         // T-spin Mini
  const PERFECT_CLEAR = 1500;
  /* Chế độ chơi. gold: trả Vàng ngay khi đạt mốc trong ván (goldOf). Đấu bot, đấu bạn trả khi xong ván (claimMatch). Hướng dẫn không có Vàng. */
  const SPRINT_LINES = 40, ULTRA_TIME = 120, ZEN_RESCUE_ROWS = 10;
  const MODES = {
    marathon: {name: 'Marathon', gold: true},
    sprint: {name: 'Sprint 40 hàng', goal: SPRINT_LINES, fixedLevel: true, gold: true},
    ultra: {name: 'Ultra 2 phút', time: ULTRA_TIME, gold: true},
    zen: {name: 'Thư giãn', fixedLevel: true, noLose: true, gold: true},
    daily: {name: 'Thử thách ngày', gold: true},
    learn: {name: 'Hướng dẫn', fixedLevel: true},
    versus: {name: 'Đấu bot'},
    duel: {name: 'Đấu bạn'}                              // hai người online (game/dau.js)
  };
  /* Vàng trận đấu (Sếp duyệt 23/12/2026): thắng bot Dễ/Vừa/Khó, thắng bạn; thua vẫn có an ủi. Trần trận mỗi ngày và số hàng tối thiểu để không cày bằng cách vào rồi thua. */
  const VS_GOLD = [2, 3, 5], VS_PER_DAY = 5, DUEL_GOLD = 3, DUEL_PER_DAY = 3, LOSE_GOLD = 1, MATCH_MIN_LINES = 10;
  const DUEL_LEVEL_SEC = 20;                           // đấu bạn: cứ 20 giây lên ít nhất một cấp, để ván không kéo dài mãi
  const GARBAGE_ID = 8, GARBAGE_MAX_PER_LOCK = 8;
  /* Bộ sinh số ngẫu nhiên theo hạt giống (chỉ dùng số nguyên: hai máy cho cùng một dãy khối). */
  function seededRng(seed) {
    let h = 1779033703 ^ String(seed).length;
    for (const ch of String(seed)) { h = Math.imul(h ^ ch.charCodeAt(0), 3432918353); h = (h << 13) | (h >>> 19); }
    let a = (h ^ (h >>> 16)) >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Vàng: mốc điểm tính trong MỘT ván, giá trị là tổng Vàng của ván khi đạt mốc đó.
  const REWARD_TIERS = [
    {score: 1500, gold: 1},
    {score: 4000, gold: 2},
    {score: 8000, gold: 3},
    {score: 15000, gold: 4},
    {score: 30000, gold: 5},
    {score: 60000, gold: 6}
  ];
  const DAILY_TIERS = REWARD_TIERS.map(t => ({score: t.score, gold: t.gold * 2}));      // Thử thách ngày: một lượt mỗi ngày nên gấp đôi
  const ULTRA_TIERS = [{score: 3000, gold: 1}, {score: 8000, gold: 2}, {score: 20000, gold: 3}, {score: 40000, gold: 4}];
  const SPRINT_HALF = 20, SPRINT_HALF_GOLD = 1, SPRINT_DONE = 2, SPRINT_FAST = [{under: 150, gold: 3}, {under: 90, gold: 4}];      // giây
  const ZEN_LINES = 25, ZEN_GOLD_PER_DAY = 10;       // Thư giãn không thua được nên trả chậm và có trần riêng
  const DAILY_GOLD_CAP = 100;                        // Sếp nâng từ 35 ngày 23/12/2026

  function collides(board, kind, rot, x, y) {
    for (const [cx, cy] of SHAPES[kind][rot]) {
      const bx = x + cx, by = y + cy;
      if (bx < 0 || bx >= COLS || by < 0 || by >= TOTAL) return true;
      if (board[by][bx]) return true;
    }
    return false;
  }
  const hits = (g, dx, dy, rot) => collides(g.board, g.piece.kind, rot === undefined ? g.piece.rot : rot, g.piece.x + dx, g.piece.y + dy);

  /* Giây cho mỗi hàng rơi. Công thức chuẩn cho cấp 1–10; từ cấp 11 làm phẳng ở 20 hàng/giây
   * (trên cảm ứng nhanh hơn thế gần như không chơi nổi) và bù bằng khóa trễ ngắn dần (lockDelay). */
  const MAX_FALL = .05;
  function gravity(level) {
    const l = Math.min(Math.max(1, level), 20);
    return Math.max(MAX_FALL, Math.pow(.8 - (l - 1) * .007, l - 1));
  }
  const lockDelay = level => level <= 10 ? LOCK_DELAY : Math.max(.3, LOCK_DELAY - (Math.min(level, 20) - 10) * .02);
  const lockResets = level => level <= 10 ? LOCK_RESETS : Math.max(10, LOCK_RESETS - Math.floor((Math.min(level, 20) - 10) / 2));

  function drawKind(g) {
    if (!g.bag.length) {
      g.bag = KINDS.slice();
      for (let i = g.bag.length - 1; i > 0; i--) {
        const j = Math.floor(g.rng() * (i + 1));
        [g.bag[i], g.bag[j]] = [g.bag[j], g.bag[i]];
      }
    }
    return g.bag.pop();
  }

  function newGame(rng, opts) {
    const mode = opts && MODES[opts.mode] ? opts.mode : 'marathon', cfg = MODES[mode];
    if (mode === 'daily') rng = seededRng('luma-blocks-' + ((opts && opts.seed) || ''));
    if (mode === 'duel') rng = seededRng('luma-duel-' + ((opts && opts.seed) || ''));
    const g = {
      mode, goal: cfg.goal || 0, timeLimit: cfg.time || 0, fixedLevel: !!cfg.fixedLevel, noLose: !!cfg.noLose, won: false, spin: null, noGravity: mode === 'learn', lesson: null, lessonDrops: 0, vs: mode === 'versus' || mode === 'duel', duel: mode === 'duel', garbage: 0, gapCol: -1, botLevel: (opts && opts.botLevel) || 0,
      rng: rng || Math.random,
      board: Array.from({length: TOTAL}, () => new Array(COLS).fill(0)),
      bag: [], queue: [], hold: null, canHold: true, piece: null,
      score: 0, lines: 0, level: 1, combo: -1, b2b: false, over: false,
      gravT: 0, lockT: 0, lockResets: 0, lowest: 0, clearing: null, claimed: 0,
      events: [], stats: {pieces: 0, tetris: 0, spins: 0, sent: 0, received: 0, clears: [0, 0, 0, 0, 0], maxCombo: 0, b2b: 0, perfect: 0, time: 0}
    };
    spawn(g);
    return g;
  }

  function spawn(g, kind) {
    while (g.queue.length < QUEUE) g.queue.push(drawKind(g));
    if (!kind) { kind = g.queue.shift(); g.queue.push(drawKind(g)); }
    g.piece = {kind, rot: 0, x: Math.floor((COLS - BOX[kind]) / 2), y: 1};
    g.gravT = 0; g.lockT = 0; g.lockResets = 0; g.lowest = g.piece.y;
    g.stats.pieces++; g.spin = null;
    if (hits(g, 0, 0)) { if (g.noLose) rescue(g); else finish(g); }
  }
  function finish(g, win) {
    g.over = true;
    if (win) g.won = true;
    g.events.push({type: 'over', win: !!win, mode: g.mode});
  }
  /* Thư giãn: bàn đầy thì bỏ nửa dưới thay vì thua. */
  function rescue(g) {
    g.board.splice(TOTAL - ZEN_RESCUE_ROWS, ZEN_RESCUE_ROWS);
    for (let i = 0; i < ZEN_RESCUE_ROWS; i++) g.board.unshift(new Array(COLS).fill(0));
    g.events.push({type: 'rescue'});
  }

  const grounded = g => hits(g, 0, 1);
  function touched(g) {                 // vừa dời/xoay thành công: nếu đang chạm đáy thì cho thêm thời gian
    if (grounded(g) && g.lockResets < lockResets(g.level)) { g.lockT = 0; g.lockResets++; }
  }
  const live = g => !g.over && !g.clearing && g.piece;

  function moveH(g, dx) {
    if (!live(g) || hits(g, dx, 0)) return false;
    g.piece.x += dx; g.spin = null; touched(g);
    return true;
  }
  function rotate(g, dir) {
    if (!live(g)) return false;
    const p = g.piece, to = (p.rot + (dir < 0 ? 3 : 1)) % 4;
    if (p.kind === 'O') return false;
    const kicks = (p.kind === 'I' ? KICK_I : KICK_JLSTZ)['' + p.rot + to];
    for (let ki = 0; ki < kicks.length; ki++) {
      const [dx, dy] = kicks[ki];
      if (hits(g, dx, -dy, to)) continue;
      p.rot = to; p.x += dx; p.y -= dy; g.spin = {kick: ki};
      if (p.y > g.lowest) { g.lowest = p.y; g.lockResets = 0; }
      touched(g);
      return true;
    }
    return false;
  }
  function stepDown(g, soft) {
    if (!live(g) || hits(g, 0, 1)) return false;
    g.piece.y++; g.spin = null;
    if (soft) g.score += 1;
    if (g.piece.y > g.lowest) { g.lowest = g.piece.y; g.lockResets = 0; g.lockT = 0; }
    return true;
  }
  function ghostY(g) {
    if (!g.piece) return 0;
    let d = 0;
    while (!hits(g, 0, d + 1)) d++;
    return g.piece.y + d;
  }
  function hardDrop(g) {
    if (!live(g)) return 0;
    let n = 0;
    while (stepDown(g, false)) n++;
    g.score += 2 * n;
    g.events.push({type: 'drop', cells: n});
    lock(g);
    return n;
  }
  function holdPiece(g) {
    if (!live(g) || !g.canHold) return false;
    const kind = g.piece.kind, back = g.hold;
    g.hold = kind;
    g.stats.pieces--;                    // đổi khối không tính khối mới
    spawn(g, back || undefined);
    g.canHold = false;
    g.events.push({type: 'hold'});
    return true;
  }

  /* ---------- Đấu: hàng rác ---------- */
  function addGarbage(g, n) {
    if (!g.vs || g.over || n <= 0) return;
    g.garbage += n;
    g.events.push({type: 'garbageIn', lines: n, pending: g.garbage});
  }
  /* Khối khóa mà không ăn hàng thì hàng rác chờ trồi lên từ đáy (tối đa 8 hàng mỗi lần), có một lỗ hổng. */
  function applyGarbage(g) {
    const n = Math.min(g.garbage, GARBAGE_MAX_PER_LOCK);
    if (!n) return;
    g.garbage -= n; g.stats.received += n;
    const rd = g.duel ? Math.random : g.rng;                                      // đấu bạn: lỗ rác không được làm lệch dãy khối chung
    if (g.gapCol < 0 || rd() < .3) g.gapCol = Math.floor(rd() * COLS);      // phần lớn các đợt cùng một cột để dễ dọn
    const overflow = g.board.slice(0, n).some(r => r.some(Boolean));
    g.board.splice(0, n);
    for (let i = 0; i < n; i++) g.board.push(Array.from({length: COLS}, (_, x) => x === g.gapCol ? 0 : GARBAGE_ID));
    g.events.push({type: 'garbage', lines: n, gap: g.gapCol, pending: g.garbage});
    if (overflow) finish(g);
  }
  /* Số hàng rác gửi đi: Tetris 4, T-spin 2/4/6 (Mini 1/2/3), 2–3 hàng 1–2; +1 nếu liên tiếp, +combo, sạch bàn 10. */
  function attackOf(n, spin, b2bHit, combo, perfect) {
    if (perfect) return 10;
    let a = spin ? (spin === 'mini' ? [0, 1, 2, 3] : [0, 2, 4, 6])[Math.min(n, 3)] : [0, 0, 1, 2, 4][n];
    if (b2bHit) a += 1;
    if (combo >= 2) a += Math.min(4, Math.floor(combo / 2));
    return a;
  }

  /* T-spin theo luật 3 góc: khối T, thao tác cuối là xoay, ít nhất 3 trong 4 góc quanh tâm bị chặn.
   * Mini: chỉ một góc phía mũi T bị chặn và không phải cú đẩy tường thứ 5. Gọi TRƯỚC khi ghi khối lên bàn. */
  const FRONT = [[0, 1], [1, 3], [2, 3], [0, 2]];    // chỉ số góc (0 TL,1 TR,2 BL,3 BR) phía mũi T theo hướng xoay 0..3
  function tspinKind(g) {
    const p = g.piece;
    if (p.kind !== 'T' || !g.spin) return null;
    const corners = [[0, 0], [2, 0], [0, 2], [2, 2]].map(([cx, cy]) => {
      const x = p.x + cx, y = p.y + cy;
      return x < 0 || x >= COLS || y >= TOTAL || (y >= 0 && !!g.board[y][x]);
    });
    if (corners.filter(Boolean).length < 3) return null;
    const front = FRONT[p.rot].filter(i => corners[i]).length;
    return front === 2 || g.spin.kick === 4 ? 'tspin' : 'mini';
  }

  function lock(g) {
    const p = g.piece, id = KINDS.indexOf(p.kind) + 1, spin = tspinKind(g);
    let above = true;
    for (const [cx, cy] of SHAPES[p.kind][p.rot]) {
      g.board[p.y + cy][p.x + cx] = id;
      if (p.y + cy >= HIDDEN) above = false;
    }
    g.piece = null;
    g.events.push({type: 'lock', kind: p.kind, cells: SHAPES[p.kind][p.rot].map(([cx, cy]) => [p.x + cx, p.y + cy])});
    if (above) { if (!g.noLose) return finish(g); rescue(g); }
    const rows = [];
    for (let y = 0; y < TOTAL; y++) if (g.board[y].every(Boolean)) rows.push(y);
    if (!rows.length) {
      g.combo = -1;
      g.canHold = true;
      if (g.vs) { applyGarbage(g); if (g.over) return; }
      if (spin) {                                   // T-spin không ăn hàng: có điểm, không đứt back-to-back
        const points = (spin === 'mini' ? MINI_POINTS[0] : SPIN_POINTS[0]) * g.level;
        g.score += points; g.stats.spins++;
        g.events.push({type: 'spin', spin, lines: 0, points});
      }
      return spawn(g);
    }
    g.clearing = {rows, t: 0, spin};
    g.events.push({type: 'clearStart', rows: rows.slice()});   // giao diện cho ngọc vỡ ngay lúc bắt đầu xóa (ô còn nguyên trên bàn)
  }

  function finishClear(g) {
    const rows = g.clearing.rows, n = rows.length;
    g.board = g.board.filter((_, y) => !rows.includes(y));
    while (g.board.length < TOTAL) g.board.unshift(new Array(COLS).fill(0));
    const spin = g.clearing.spin;
    g.clearing = null;
    let points = (spin ? (spin === 'mini' ? MINI_POINTS : SPIN_POINTS)[Math.min(n, 3)] : LINE_POINTS[n]) * g.level, b2bHit = false;
    if (spin) g.stats.spins++;
    if (n === 4 || spin) {                     // "khó": Tetris hoặc T-spin ăn hàng — liên tiếp thì ×1,5
      if (n === 4) g.stats.tetris++;
      if (g.b2b) { points = Math.floor(points * 1.5); b2bHit = true; }
      g.b2b = true;
    } else g.b2b = false;
    g.combo++;
    g.stats.clears[n]++; g.stats.maxCombo = Math.max(g.stats.maxCombo, g.combo); if (b2bHit) g.stats.b2b++;
    if (g.combo > 0) points += 50 * g.combo * g.level;
    const perfect = g.board.every(r => r.every(c => !c));
    if (perfect) { points += PERFECT_CLEAR * g.level; g.stats.perfect++; }
    g.score += points;
    g.lines += n;
    const level = g.fixedLevel ? 1 : 1 + Math.floor(g.lines / 10);
    g.events.push({type: 'clear', lines: n, rows, combo: g.combo, b2b: b2bHit, perfect, points, spin});
    if (g.vs) {
      const total = attackOf(n, spin, b2bHit, g.combo, perfect), cancel = Math.min(g.garbage, total), sent = total - cancel;
      g.garbage -= cancel; g.stats.sent += sent;
      if (total) g.events.push({type: 'attack', lines: sent, canceled: cancel, total});
    }
    if (level > g.level) { g.level = level; g.events.push({type: 'level', level}); }
    if (g.goal && g.lines >= g.goal) return finish(g, true);     // Sprint: đủ số hàng là thắng
    g.canHold = true;
    spawn(g);
  }

  /* Cập nhật theo thời gian. soft = đang giữ nút rơi nhanh. dt tính bằng giây (nên ≤ 0,05). */
  function tick(g, dt, soft) {
    if (g.over) return;
    g.stats.time += dt;
    if (g.duel) { const lv = 1 + Math.floor(g.stats.time / DUEL_LEVEL_SEC); if (lv > g.level) { g.level = lv; g.events.push({type: 'level', level: lv}); } }
    if (g.clearing) {
      g.clearing.t += dt;
      if (g.clearing.t >= CLEAR_TIME) finishClear(g);
      return;
    }
    if (!g.piece) return;
    if (g.timeLimit && g.stats.time >= g.timeLimit) { g.stats.time = g.timeLimit; return finish(g, true); }   // Ultra: hết giờ
    if (g.noGravity && !soft) return;                 // bài hướng dẫn: khối đứng yên cho tới khi người chơi thả
    const interval = soft ? Math.min(gravity(g.level), .05) : gravity(g.level);
    g.gravT += dt;
    while (g.gravT >= interval) {
      if (!stepDown(g, soft)) { g.gravT = 0; break; }
      g.gravT -= interval;
    }
    if (grounded(g)) {
      g.lockT += dt;
      if (g.lockT >= lockDelay(g.level)) lock(g);
    } else g.lockT = 0;
  }

  const drain = g => g.events.splice(0);

  /* ---------- Hướng dẫn: 4 bài, mỗi bài một bàn dựng sẵn ---------- */
  const LB = TOTAL - 1;
  const fillBottom = (g, y, gapFrom, gapTo) => { for (let x = 0; x < COLS; x++) g.board[y][x] = x >= gapFrom && x <= gapTo ? 0 : 1; };
  function lessonBase(g, queue) {
    g.board.forEach(r => r.fill(0)); g.queue = queue.slice(); g.hold = null; g.canHold = true; g.clearing = null; g.over = false;
    g.lines = 0; g.score = 0; g.combo = -1; g.b2b = false; g.spin = null; g.events.length = 0; g.lessonDrops = 0; g.stats.pieces = 0;
  }
  function lessonPiece(g, kind, rot, x, y) {
    g.piece = {kind, rot, x, y}; g.gravT = 0; g.lockT = 0; g.lockResets = 0; g.lowest = y; g.spin = null; g.stats.pieces++;
  }
  /* check(g, events) → 'done' | 'fail' | null. Thua = khối khóa mà không đang xóa hàng. */
  const clearOrFail = (g, ev, ok) => {
    const c = ev.find(e => e.type === 'clear');
    if (c) return ok(c) ? 'done' : 'fail';
    return ev.some(e => e.type === 'lock') && !g.clearing ? 'fail' : null;
  };
  const LESSONS = [
    {title: 'Dời và xoay', text: 'Xoay khối I nằm ngang, kéo sang đúng khe rồi thả để xóa hàng.', goal: 'Xóa 1 hàng',
     setup(g) { lessonBase(g, ['O', 'O', 'O', 'O', 'O']); fillBottom(g, LB, 3, 6); lessonPiece(g, 'I', 1, 4, 5); },
     check: (g, ev) => clearOrFail(g, ev, c => c.lines >= 1)},
    {title: 'Giữ khối', text: 'Khối I không vừa khe 2×2. Bấm GIỮ để đổi sang khối kế tiếp.', goal: 'Xóa 2 hàng',
     setup(g) { lessonBase(g, ['O', 'I', 'O', 'I', 'O']); fillBottom(g, LB, 0, 1); fillBottom(g, LB - 1, 0, 1); lessonPiece(g, 'I', 0, 3, 1); },
     check: (g, ev) => clearOrFail(g, ev, c => c.lines >= 2)},
    {title: 'Thả nhanh', text: 'Vuốt nhanh xuống (hoặc bấm THẢ) để khối rơi ngay xuống đáy.', goal: 'Thả 3 khối',
     setup(g) { lessonBase(g, ['O', 'T', 'L', 'J', 'S']); lessonPiece(g, 'O', 0, 4, 1); },
     check(g, ev) { for (const e of ev) if (e.type === 'drop') g.lessonDrops++; return g.lessonDrops >= 3 ? 'done' : null; }},
    {title: 'T-spin', text: 'Thả T xuống sát khe, rồi xoay để chui vào dưới gờ bên trái.', goal: 'Làm 1 T-spin ăn hàng',
     setup(g) {
       lessonBase(g, ['I', 'I', 'I', 'I', 'I']);
       for (let x = 0; x < COLS; x++) { g.board[LB][x] = x === 1 ? 0 : 1; g.board[LB - 1][x] = x <= 2 ? 0 : 1; }
       g.board[LB - 2][0] = 1;
       lessonPiece(g, 'T', 0, 0, LB - 6);
     },
     check: (g, ev) => clearOrFail(g, ev, c => c.spin === 'tspin' && c.lines >= 1)}
  ];
  function lessonStart(g, n) { g.lesson = n; LESSONS[n].setup(g); g.noGravity = true; return g; }

  /* ---------- Vàng ---------- */
  /* Khung bàn: đồ trang trí mua một lần bằng Vàng (giá tạm, chờ Sếp chốt). active = '' là bàn gọn mặc định. */
  const FRAMES = [{id: 'amethyst', name: 'Khung Thạch Anh Tím', cost: 25}];
  /* Bộ ngọc: đồ trang trí mua một lần bằng Vàng; skin '' là ngọc mặc định miễn phí. */
  const SKINS = [{id: 'neon', name: 'Ngọc Neon', cost: 30}, {id: 'metal', name: 'Ngọc Kim Loại', cost: 40}];
  const newSave = () => ({v: 2, skins: [], skin: '', learned: 0, tetris: 0, spins: 0, vs: {w: [0, 0, 0], l: [0, 0, 0]}, duel: {w: 0, l: 0}, records: {sprint: 0, ultra: 0, daily: {day: '', score: 0, lines: 0, done: false, started: false}}, best: 0, day: '', goldToday: 0, vsToday: 0, duelToday: 0, zenToday: 0, games: 0, lines: 0, gold: 0, frames: [], frame: ''});
  function normalizeSave(o) {
    const s = newSave(), n = v => Math.max(0, Math.floor(Number(v) || 0));
    if (o && typeof o === 'object') {
      s.best = n(o.best); s.goldToday = n(o.goldToday); s.vsToday = n(o.vsToday === undefined ? o.vsWinsToday : o.vsToday); s.duelToday = n(o.duelToday); s.zenToday = n(o.zenToday); s.games = n(o.games); s.lines = n(o.lines); s.gold = n(o.gold);
      s.day = typeof o.day === 'string' ? o.day : '';
      s.frames = FRAMES.map(f => f.id).filter(id => Array.isArray(o.frames) && o.frames.includes(id));
      s.frame = s.frames.includes(o.frame) ? o.frame : '';
      s.skins = SKINS.map(f => f.id).filter(id => Array.isArray(o.skins) && o.skins.includes(id));
      s.skin = s.skins.includes(o.skin) ? o.skin : '';
      s.learned = Math.min(LESSONS.length, n(o.learned)); s.tetris = n(o.tetris); s.spins = n(o.spins);
      const vs = o.vs || {}; for (let i = 0; i < 3; i++) { s.vs.w[i] = n(vs.w && vs.w[i]); s.vs.l[i] = n(vs.l && vs.l[i]); }
      const du = o.duel || {}; s.duel = {w: n(du.w), l: n(du.l)};
      const r = o.records || {}, d = r.daily || {};
      s.records.sprint = n(r.sprint); s.records.ultra = n(r.ultra);
      s.records.daily = {day: typeof d.day === 'string' ? d.day : '', score: n(d.score), lines: n(d.lines), done: !!d.done, started: !!(d.started || d.done)};
    }
    return s;
  }
  /* Mua khung: trả {ok, cost}; không trừ ví ở đây (giao diện trừ). Dùng khung đã có: setFrame(save, id) hoặc '' để gỡ. */
  function buyFrame(save, id, goldHave) {
    const f = FRAMES.find(x => x.id === id);
    if (!f || save.frames.includes(id) || !Number.isFinite(goldHave) || goldHave < f.cost) return {ok: false};
    save.frames.push(id); save.frame = id;
    return {ok: true, cost: f.cost};
  }
  function buySkin(save, id, goldHave) {
    const f = SKINS.find(x => x.id === id);
    if (!f || save.skins.includes(id) || !Number.isFinite(goldHave) || goldHave < f.cost) return {ok: false};
    save.skins.push(id); save.skin = id;
    return {ok: true, cost: f.cost};
  }
  function setSkin(save, id) {
    if (id && !save.skins.includes(id)) return false;
    save.skin = id || '';
    return true;
  }
  function setFrame(save, id) {
    if (id && !save.frames.includes(id)) return false;
    save.frame = id || '';
    return true;
  }
  function rollDay(save, day) {
    if (save.day !== day) { save.day = day; save.goldToday = 0; save.vsToday = 0; save.duelToday = 0; save.zenToday = 0; }
    return save;
  }
  const tierOf = (tiers, v) => tiers.reduce((best, t) => v >= t.score ? t.gold : best, 0);
  const tiersOf = mode => mode === 'marathon' ? REWARD_TIERS : mode === 'daily' ? DAILY_TIERS : mode === 'ultra' ? ULTRA_TIERS : null;
  const sprintGold = time => SPRINT_FAST.reduce((best, t) => time < t.under ? Math.max(best, t.gold) : best, SPRINT_DONE);
  /* Tổng Vàng ván này đã đạt (chưa xét trần ngày). Đấu bot, đấu bạn trả một lần khi xong ván: claimMatch. */
  function goldOf(g) {
    const tiers = tiersOf(g.mode);
    if (tiers) return tierOf(tiers, g.score);
    if (g.mode === 'sprint') return g.won ? sprintGold(g.stats.time) : g.lines >= SPRINT_HALF ? SPRINT_HALF_GOLD : 0;
    if (g.mode === 'zen') return Math.floor(g.lines / ZEN_LINES);
    return 0;
  }
  /* Mốc kế tiếp cho giao diện: {at, prev, now, unit, add} hoặc null (hết mốc, hoặc chế độ trả một lần). */
  function nextGoal(g) {
    const tiers = tiersOf(g.mode), have = goldOf(g);
    if (tiers) {
      const k = tiers.findIndex(t => g.score < t.score);
      return k < 0 ? null : {at: tiers[k].score, prev: k ? tiers[k - 1].score : 0, now: g.score, unit: 'score', add: tiers[k].gold - have};
    }
    if (g.mode === 'sprint') {
      if (g.won) return null;
      return g.lines < SPRINT_HALF ? {at: SPRINT_HALF, prev: 0, now: g.lines, unit: 'lines', add: SPRINT_HALF_GOLD}
        : {at: SPRINT_LINES, prev: SPRINT_HALF, now: g.lines, unit: 'lines', add: sprintGold(g.stats.time) - SPRINT_HALF_GOLD};
    }
    if (g.mode === 'zen') return {at: (have + 1) * ZEN_LINES, prev: have * ZEN_LINES, now: g.lines, unit: 'lines', add: 1};
    return null;
  }
  const capLeft = save => Math.max(0, DAILY_GOLD_CAP - save.goldToday);
  function pay(save, want, room) {
    const granted = Math.max(0, Math.min(want, room));
    save.goldToday += granted; save.gold += granted;
    return granted;
  }
  /* Gọi sau mỗi lần khối khóa và lúc hết ván: trả số Vàng được cộng thêm ngay (có thể 0). */
  function claim(save, g, day) {
    rollDay(save, day);
    const want = MODES[g.mode].gold ? goldOf(g) - g.claimed : 0;
    if (want <= 0) return {granted: 0, wanted: 0, left: capLeft(save)};
    g.claimed += want;
    const zen = g.mode === 'zen', granted = pay(save, want, zen ? Math.min(capLeft(save), ZEN_GOLD_PER_DAY - save.zenToday) : capLeft(save));
    if (zen) save.zenToday += granted;
    return {granted, wanted: want, left: capLeft(save), zenFull: zen && save.zenToday >= ZEN_GOLD_PER_DAY};
  }
  /* Đấu bot, đấu bạn: gọi MỘT lần khi ván kết thúc. Thắng theo mức, thua được an ủi; phải tự xóa đủ MATCH_MIN_LINES hàng (few) và còn trận thưởng trong ngày (full). */
  const matchKind = mode => mode === 'versus' ? {key: 'vsToday', max: VS_PER_DAY} : mode === 'duel' ? {key: 'duelToday', max: DUEL_PER_DAY} : null;
  const matchLeft = (save, mode) => { const k = matchKind(mode); return k ? Math.max(0, k.max - save[k.key]) : 0; };
  const matchWin = (mode, botLevel) => mode === 'duel' ? DUEL_GOLD : VS_GOLD[Math.max(0, Math.min(2, botLevel | 0))];
  function claimMatch(save, g, day) {
    rollDay(save, day);
    const k = matchKind(g.mode), none = {granted: 0, wanted: 0, left: capLeft(save)};
    if (!k) return none;
    if (!matchLeft(save, g.mode)) return Object.assign(none, {full: true});
    if (g.lines < MATCH_MIN_LINES) return Object.assign(none, {few: true});
    const want = g.won ? matchWin(g.mode, g.botLevel) : LOSE_GOLD;
    save[k.key]++;
    return {granted: pay(save, want, capLeft(save)), wanted: want, left: capLeft(save)};
  }
  /* Cập nhật kỷ lục theo chế độ; trả {record} cho giao diện báo "Kỷ lục mới". */
  function endGame(save, g) {
    let record = false;
    if (g.mode === 'marathon') { record = g.score > save.best; save.best = Math.max(save.best, g.score); }
    else if (g.mode === 'ultra') { record = g.score > save.records.ultra; save.records.ultra = Math.max(save.records.ultra, g.score); }
    else if (g.mode === 'sprint' && g.won) {
      const t = Math.round(g.stats.time * 100);                       // phần trăm giây, số nguyên
      record = !save.records.sprint || t < save.records.sprint;
      if (record) save.records.sprint = t;
    } else if (g.mode === 'versus') {
      const i = Math.max(0, Math.min(2, g.botLevel | 0)); (g.won ? save.vs.w : save.vs.l)[i]++;
    } else if (g.mode === 'duel') save.duel[g.won ? 'w' : 'l']++;
    else if (g.mode === 'daily') {
      const d = save.records.daily; d.score = g.score; d.lines = g.lines; d.done = true;
    }
    save.games++; save.lines += g.lines; save.tetris += g.stats.tetris; save.spins += g.stats.spins;
    return {save, record};
  }
  /* Thử thách ngày: mỗi ngày một ván. Gọi khi BẮT ĐẦU (đánh dấu đã dùng lượt, bỏ giữa chừng là mất lượt). */
  function dailyAvailable(save, day) { const d = save.records.daily; return d.day !== day || !d.done && !d.started; }
  function dailyStart(save, day) {
    const d = save.records.daily;
    if (d.day !== day) { d.day = day; d.score = 0; d.lines = 0; d.done = false; d.started = false; }
    if (d.started || d.done) return false;
    d.started = true;
    return true;
  }

  return {
    COLS, ROWS, HIDDEN, TOTAL, KINDS, SHAPES, LOCK_DELAY, LOCK_RESETS, CLEAR_TIME, REWARD_TIERS, DAILY_GOLD_CAP,
    newGame, spawn, moveH, rotate, stepDown, hardDrop, holdPiece, tick, ghostY, gravity, drain, collides,
    GARBAGE_ID, addGarbage, attackOf, VS_GOLD, VS_PER_DAY, DUEL_GOLD, DUEL_PER_DAY, LOSE_GOLD, MATCH_MIN_LINES, matchLeft, matchWin, claimMatch, LESSONS, lessonStart, MODES, SPRINT_LINES, ULTRA_TIME, seededRng, lockDelay, lockResets, dailyAvailable, dailyStart,
    DAILY_TIERS, ULTRA_TIERS, SPRINT_HALF, SPRINT_HALF_GOLD, SPRINT_DONE, SPRINT_FAST, ZEN_LINES, ZEN_GOLD_PER_DAY, tiersOf, goldOf, nextGoal, newSave, normalizeSave, rollDay, claim, endGame, FRAMES, buyFrame, setFrame, SKINS, buySkin, setSkin
  };
});
