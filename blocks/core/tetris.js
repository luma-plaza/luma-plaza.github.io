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
  const PERFECT_CLEAR = 1500;

  // Vàng: mốc điểm tính trong MỘT ván, giá trị là tổng Vàng của ván khi đạt mốc đó.
  const REWARD_TIERS = [
    {score: 1500, gold: 1},
    {score: 4000, gold: 2},
    {score: 8000, gold: 3},
    {score: 15000, gold: 4}
  ];
  const DAILY_GOLD_CAP = 35;

  function collides(board, kind, rot, x, y) {
    for (const [cx, cy] of SHAPES[kind][rot]) {
      const bx = x + cx, by = y + cy;
      if (bx < 0 || bx >= COLS || by < 0 || by >= TOTAL) return true;
      if (board[by][bx]) return true;
    }
    return false;
  }
  const hits = (g, dx, dy, rot) => collides(g.board, g.piece.kind, rot === undefined ? g.piece.rot : rot, g.piece.x + dx, g.piece.y + dy);

  function gravity(level) {
    const l = Math.min(Math.max(1, level), 20);
    return Math.pow(.8 - (l - 1) * .007, l - 1);   // giây cho mỗi hàng rơi
  }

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

  function newGame(rng) {
    const g = {
      rng: rng || Math.random,
      board: Array.from({length: TOTAL}, () => new Array(COLS).fill(0)),
      bag: [], queue: [], hold: null, canHold: true, piece: null,
      score: 0, lines: 0, level: 1, combo: -1, b2b: false, over: false,
      gravT: 0, lockT: 0, lockResets: 0, lowest: 0, clearing: null, claimed: 0,
      events: [], stats: {pieces: 0, tetris: 0, clears: [0, 0, 0, 0, 0], maxCombo: 0, b2b: 0, perfect: 0, time: 0}
    };
    spawn(g);
    return g;
  }

  function spawn(g, kind) {
    while (g.queue.length < QUEUE) g.queue.push(drawKind(g));
    if (!kind) { kind = g.queue.shift(); g.queue.push(drawKind(g)); }
    g.piece = {kind, rot: 0, x: Math.floor((COLS - BOX[kind]) / 2), y: 1};
    g.gravT = 0; g.lockT = 0; g.lockResets = 0; g.lowest = g.piece.y;
    g.stats.pieces++;
    if (hits(g, 0, 0)) finish(g);
  }
  function finish(g) {
    g.over = true;
    g.events.push({type: 'over'});
  }

  const grounded = g => hits(g, 0, 1);
  function touched(g) {                 // vừa dời/xoay thành công: nếu đang chạm đáy thì cho thêm thời gian
    if (grounded(g) && g.lockResets < LOCK_RESETS) { g.lockT = 0; g.lockResets++; }
  }
  const live = g => !g.over && !g.clearing && g.piece;

  function moveH(g, dx) {
    if (!live(g) || hits(g, dx, 0)) return false;
    g.piece.x += dx; touched(g);
    return true;
  }
  function rotate(g, dir) {
    if (!live(g)) return false;
    const p = g.piece, to = (p.rot + (dir < 0 ? 3 : 1)) % 4;
    if (p.kind === 'O') return false;
    const kicks = (p.kind === 'I' ? KICK_I : KICK_JLSTZ)['' + p.rot + to];
    for (const [dx, dy] of kicks) {
      if (hits(g, dx, -dy, to)) continue;
      p.rot = to; p.x += dx; p.y -= dy;
      if (p.y > g.lowest) { g.lowest = p.y; g.lockResets = 0; }
      touched(g);
      return true;
    }
    return false;
  }
  function stepDown(g, soft) {
    if (!live(g) || hits(g, 0, 1)) return false;
    g.piece.y++;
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

  function lock(g) {
    const p = g.piece, id = KINDS.indexOf(p.kind) + 1;
    let above = true;
    for (const [cx, cy] of SHAPES[p.kind][p.rot]) {
      g.board[p.y + cy][p.x + cx] = id;
      if (p.y + cy >= HIDDEN) above = false;
    }
    g.piece = null;
    g.events.push({type: 'lock', kind: p.kind, cells: SHAPES[p.kind][p.rot].map(([cx, cy]) => [p.x + cx, p.y + cy])});
    if (above) return finish(g);
    const rows = [];
    for (let y = 0; y < TOTAL; y++) if (g.board[y].every(Boolean)) rows.push(y);
    if (!rows.length) {
      g.combo = -1;
      g.canHold = true;
      return spawn(g);
    }
    g.clearing = {rows, t: 0};
    g.events.push({type: 'clearStart', rows: rows.slice()});   // giao diện cho ngọc vỡ ngay lúc bắt đầu xóa (ô còn nguyên trên bàn)
  }

  function finishClear(g) {
    const rows = g.clearing.rows, n = rows.length;
    g.board = g.board.filter((_, y) => !rows.includes(y));
    while (g.board.length < TOTAL) g.board.unshift(new Array(COLS).fill(0));
    g.clearing = null;
    let points = LINE_POINTS[n] * g.level, b2bHit = false;
    if (n === 4) {
      g.stats.tetris++;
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
    const level = 1 + Math.floor(g.lines / 10);
    g.events.push({type: 'clear', lines: n, rows, combo: g.combo, b2b: b2bHit, perfect, points});
    if (level > g.level) { g.level = level; g.events.push({type: 'level', level}); }
    g.canHold = true;
    spawn(g);
  }

  /* Cập nhật theo thời gian. soft = đang giữ nút rơi nhanh. dt tính bằng giây (nên ≤ 0,05). */
  function tick(g, dt, soft) {
    if (g.over) return;
    g.stats.time += dt;
    if (g.clearing) {
      g.clearing.t += dt;
      if (g.clearing.t >= CLEAR_TIME) finishClear(g);
      return;
    }
    if (!g.piece) return;
    const interval = soft ? Math.min(gravity(g.level), .05) : gravity(g.level);
    g.gravT += dt;
    while (g.gravT >= interval) {
      if (!stepDown(g, soft)) { g.gravT = 0; break; }
      g.gravT -= interval;
    }
    if (grounded(g)) {
      g.lockT += dt;
      if (g.lockT >= LOCK_DELAY) lock(g);
    } else g.lockT = 0;
  }

  const drain = g => g.events.splice(0);

  /* ---------- Vàng ---------- */
  const tierGold = score => REWARD_TIERS.reduce((best, t) => score >= t.score ? t.gold : best, 0);
  const nextTier = score => REWARD_TIERS.find(t => score < t.score) || null;
  /* Khung bàn: đồ trang trí mua một lần bằng Vàng (giá tạm, chờ Sếp chốt). active = '' là bàn gọn mặc định. */
  const FRAMES = [{id: 'amethyst', name: 'Khung Thạch Anh Tím', cost: 25}];
  const newSave = () => ({v: 1, best: 0, day: '', goldToday: 0, games: 0, lines: 0, gold: 0, frames: [], frame: ''});
  function normalizeSave(o) {
    const s = newSave(), n = v => Math.max(0, Math.floor(Number(v) || 0));
    if (o && typeof o === 'object') {
      s.best = n(o.best); s.goldToday = n(o.goldToday); s.games = n(o.games); s.lines = n(o.lines); s.gold = n(o.gold);
      s.day = typeof o.day === 'string' ? o.day : '';
      s.frames = FRAMES.map(f => f.id).filter(id => Array.isArray(o.frames) && o.frames.includes(id));
      s.frame = s.frames.includes(o.frame) ? o.frame : '';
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
  function setFrame(save, id) {
    if (id && !save.frames.includes(id)) return false;
    save.frame = id || '';
    return true;
  }
  function rollDay(save, day) {
    if (save.day !== day) { save.day = day; save.goldToday = 0; }
    return save;
  }
  /* Gọi sau mỗi lần khối khóa: trả số Vàng được cộng thêm ngay (có thể 0). */
  function claim(save, g, day) {
    rollDay(save, day);
    const want = tierGold(g.score) - g.claimed;
    if (want <= 0) return {granted: 0, wanted: 0, left: Math.max(0, DAILY_GOLD_CAP - save.goldToday)};
    g.claimed += want;
    const granted = Math.max(0, Math.min(want, DAILY_GOLD_CAP - save.goldToday));
    save.goldToday += granted; save.gold += granted;
    return {granted, wanted: want, left: DAILY_GOLD_CAP - save.goldToday};
  }
  function endGame(save, g) {
    save.best = Math.max(save.best, g.score);
    save.games++; save.lines += g.lines;
    return save;
  }

  return {
    COLS, ROWS, HIDDEN, TOTAL, KINDS, SHAPES, LOCK_DELAY, LOCK_RESETS, CLEAR_TIME, REWARD_TIERS, DAILY_GOLD_CAP,
    newGame, spawn, moveH, rotate, stepDown, hardDrop, holdPiece, tick, ghostY, gravity, drain, collides,
    tierGold, nextTier, newSave, normalizeSave, rollDay, claim, endGame, FRAMES, buyFrame, setFrame
  };
});
