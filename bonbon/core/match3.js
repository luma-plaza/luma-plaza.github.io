/* LUMA BONBON — lõi luật ghép 3 (thuần logic, không chạm DOM, chạy được trong Node).
 * Bàn W×H có thể khoét hình (ô trống ' '), 3–6 màu bonbon. Đổi chỗ 2 viên cạnh nhau, chỉ hợp lệ khi tạo hàng ≥3
 * (hoặc khi đổi 2 viên đặc biệt / viên Cầu vồng). Viên đặc biệt: 'h' xé hàng ngang, 'v' xé cột, 'b' nổ 3×3, 'r' Cầu vồng.
 * Ghép 4 → xé (vuông góc với hàng ghép), chữ L/T → nổ, 5 thẳng → Cầu vồng. Kết hợp 2 viên đặc biệt → hiệu ứng lớn.
 * Chướng ngại: băng khóa viên (i), hộp nhiều lớp (box), sô-cô-la lan (choc); lớp kem dưới nền (cream); hạt cacao đưa xuống đáy (drop).
 * Hũ mứt (hu, có màu c): đứng yên, chỉ mở khi ghép đúng màu ngay cạnh hoặc bị viên đặc biệt đánh. Bánh quy (quy, 1–2 lớp): rơi như kẹo, không đổi chỗ được, ghép ngay cạnh thì vỡ.
 * Mọi ngẫu nhiên đi qua hạt giống của ván (g.rs) → cùng màn + cùng hạt giống thì cùng diễn biến (so điểm công bằng, xem lại ván).
 * Mỗi nước đi trả về danh sách bước (steps) kèm ảnh chụp bàn sau từng bước để phần vẽ diễn hoạt.
 * Bước 'fall': moves theo đúng thứ tự xảy ra; viên mới thả vào là {spawn:true, tx, ty} (pop = hiện tại chỗ vì ô bị vây kín).
 * "Nước cứu": mỗi màn 1 lần hoàn tác nước vừa đi. "Mưa Bonbon": thắng còn lượt thì lượt dư biến thành viên xé và tự nổ. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BONBON_CORE = factory();
})(this, function () {
  'use strict';
  const MAX_COLORS = 6;
  const DAILY_GOLD_CAP = 100;
  const LAI_NGAY = 10;                            // thắng lại màn cũ mà không thêm sao: 1 Vàng, tối đa từng này lần mỗi ngày
  const DAILY_REWARD = 6, DAILY_UNLOCK = 5;      // thử thách ngày: thắng lần đầu trong ngày = 6 Vàng; mở sau khi qua màn 5
  const PTS = {piece: 20, blast: 30, line: 100, bomb: 200, rainbow: 400, ice: 20, box: 50, choc: 50, hu: 80, quy: 50, cream: 100, drop: 1000, bonus: 500};

  /* ---------- ngẫu nhiên có hạt giống (mulberry32) ---------- */
  function rnd(g) {
    let t = (g.rs = (g.rs + 0x6D2B79F5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const rint = (g, n) => Math.floor(rnd(g) * n);

  /* ---------- ô ---------- */
  const piece = (c, s = '', i = 0) => ({k: 'p', c, s, i});
  const isPiece = c => !!c && c.k === 'p';
  const movable = c => !!c && ((c.k === 'p' && !c.i) || c.k === 'd');   // đổi chỗ được
  const falls = c => !!c && (c.k === 'p' || c.k === 'd' || c.k === 'quy');                  // rơi được (viên bị băng vẫn rơi, chỉ không đổi được)
  const colorAt = (g, x, y) => {
    if (x < 0 || y < 0 || x >= g.W || y >= g.H) return -1;
    const c = g.cells[y][x];
    return isPiece(c) && c.s !== 'r' ? c.c : -1;
  };
  const HU = 'mnopst';                                                     // ký hiệu hũ mứt trên bản đồ, theo thứ tự màu
  const inside = (g, x, y) => x >= 0 && y >= 0 && x < g.W && y < g.H && g.mask[y][x];
  const clone = o => JSON.parse(JSON.stringify(o));
  const snap = g => g.cells.map(r => r.map(c => (c ? Object.assign({}, c) : null)));

  /* ---------- tạo ván ----------
   * level.map: mỗi dòng một chuỗi. ' ' ô không thuộc bàn · '.' bonbon ngẫu nhiên · '0'–'5' bonbon màu cố định
   * 'i'/'I' bonbon bị băng 1/2 lớp · 'b'/'B' hộp 1/2 lớp · 'x' sô-cô-la · 'd' hạt cacao · 'mnopst' hũ mứt màu 0–5 · 'q'/'Q' bánh quy 1/2 lớp.
   * level.floor (tùy chọn): '1'/'2' lớp kem dưới ô. */
  function newGame(level, seed) {
    const H = level.map.length, W = Math.max(...level.map.map(r => r.length));
    const g = {
      lv: level, W, H, colors: Math.min(MAX_COLORS, level.colors || 5),
      mask: [], cells: [], cream: [],
      moves: level.moves, movesUsed: 0, score: 0, rs: (seed >>> 0) || 1,
      collected: {}, dropsDone: 0, dropsSpawned: 0,
      over: false, won: false, stars: 0, undoLeft: 1, undo: null, chocHit: false
    };
    const fillAt = [];
    for (let y = 0; y < H; y++) {
      g.mask.push([]); g.cells.push([]); g.cream.push([]);
      const row = level.map[y], fl = (level.floor && level.floor[y]) || '';
      for (let x = 0; x < W; x++) {
        const ch = row[x] || ' ';
        g.mask[y].push(ch !== ' ');
        g.cream[y].push(ch !== ' ' && /[12]/.test(fl[x] || '') ? +fl[x] : 0);
        let cell = null;
        if (ch === '.' || ch === 'i' || ch === 'I') { fillAt.push([x, y]); cell = piece(-1, '', ch === 'i' ? 1 : ch === 'I' ? 2 : 0); }
        else if (/[0-5]/.test(ch)) cell = piece(+ch);
        else if (ch === 'b' || ch === 'B') cell = {k: 'box', hp: ch === 'b' ? 1 : 2};
        else if (ch === 'x') cell = {k: 'choc'};
        else if (HU.includes(ch)) cell = {k: 'hu', c: HU.indexOf(ch)};
        else if (ch === 'q' || ch === 'Q') cell = {k: 'quy', hp: ch === 'q' ? 1 : 2};
        else if (ch === 'd') { cell = {k: 'd'}; g.dropsSpawned++; }
        g.cells[y].push(cell);
      }
    }
    for (let tries = 0; tries < 60; tries++) {
      for (const [x, y] of fillAt) g.cells[y][x].c = -1;
      for (const [x, y] of fillAt) g.cells[y][x].c = safeColor(g, x, y);
      if (!findGroups(g).length && findMove(g)) break;
    }
    return g;
  }

  // Màu không tạo hàng 3 với các viên đã có xung quanh (dùng lúc rải bàn và xáo bàn).
  function safeColor(g, x, y) {
    const bad = new Set();
    const same = (x1, y1, x2, y2) => { const a = colorAt(g, x1, y1); if (a >= 0 && a === colorAt(g, x2, y2)) bad.add(a); };
    same(x - 1, y, x - 2, y); same(x + 1, y, x + 2, y); same(x - 1, y, x + 1, y);
    same(x, y - 1, x, y - 2); same(x, y + 1, x, y + 2); same(x, y - 1, x, y + 1);
    const ok = [];
    for (let c = 0; c < g.colors; c++) if (!bad.has(c)) ok.push(c);
    return ok.length ? ok[rint(g, ok.length)] : rint(g, g.colors);
  }

  /* ---------- tìm hàng ghép ---------- */
  function findGroups(g) {
    const runs = [];
    for (let y = 0; y < g.H; y++) for (let x = 0; x < g.W;) {
      const c = colorAt(g, x, y); let n = 1;
      if (c >= 0) while (colorAt(g, x + n, y) === c) n++;
      if (c >= 0 && n >= 3) runs.push({dir: 'h', color: c, cells: Array.from({length: n}, (_, i) => [x + i, y])});
      x += n;
    }
    for (let x = 0; x < g.W; x++) for (let y = 0; y < g.H;) {
      const c = colorAt(g, x, y); let n = 1;
      if (c >= 0) while (colorAt(g, x, y + n) === c) n++;
      if (c >= 0 && n >= 3) runs.push({dir: 'v', color: c, cells: Array.from({length: n}, (_, i) => [x, y + i])});
      y += n;
    }
    // gộp các hàng có chung ô (chữ L/T/+) thành một nhóm
    const parent = runs.map((_, i) => i);
    const find = i => (parent[i] === i ? i : (parent[i] = find(parent[i])));
    const owner = new Map();
    runs.forEach((r, i) => r.cells.forEach(([x, y]) => {
      const k = y * g.W + x;
      if (owner.has(k)) parent[find(i)] = find(owner.get(k)); else owner.set(k, i);
    }));
    const by = new Map();
    runs.forEach((r, i) => { const p = find(i); if (!by.has(p)) by.set(p, []); by.get(p).push(r); });
    return [...by.values()].map(rs => {
      const keys = new Map();
      rs.forEach(r => r.cells.forEach(([x, y]) => keys.set(y * g.W + x, [x, y])));
      return {color: rs[0].color, runs: rs, cells: [...keys.values()]};
    });
  }

  // Viên đặc biệt sinh ra từ một nhóm, và chỗ đặt nó (ưu tiên ô người chơi vừa đổi).
  function classify(g, group, prefer) {
    const maxLen = Math.max(...group.runs.map(r => r.cells.length));
    const dirs = new Set(group.runs.map(r => r.dir));
    let s = '';
    if (maxLen >= 5) s = 'r';
    else if (dirs.size > 1) s = 'b';
    else if (maxLen === 4) s = group.runs[0].dir === 'h' ? 'v' : 'h';
    if (!s) return null;
    const has = ([x, y]) => group.cells.some(([a, b]) => a === x && b === y);
    let pos = (prefer || []).find(has);
    if (!pos && s === 'b') {
      const cnt = new Map();
      group.runs.forEach(r => r.cells.forEach(([x, y]) => { const k = y * g.W + x; cnt.set(k, (cnt.get(k) || 0) + 1); }));
      for (const [k, n] of cnt) if (n > 1) { pos = [k % g.W, Math.floor(k / g.W)]; break; }
    }
    if (!pos) { const r = group.runs.reduce((a, b) => (b.cells.length > a.cells.length ? b : a)); pos = r.cells[Math.floor((r.cells.length - 1) / 2)]; }
    return {s, x: pos[0], y: pos[1], c: s === 'r' ? -1 : group.color};
  }

  /* ---------- nổ ---------- */
  function newCtx() { return {cleared: [], fired: [], hits: [], score: 0, cream: 0}; }

  function removeAt(g, x, y, ctx) {
    g.cells[y][x] = null;
    if (g.cream[y][x] > 0) { g.cream[y][x]--; ctx.cream++; ctx.score += PTS.cream; }
  }

  // Đánh một ô: viên thường biến mất (băng thì mất một lớp), hộp mất một lớp, sô-cô-la vỡ. Viên đặc biệt bị đánh thì kích nổ.
  function hit(g, x, y, ctx, queue, pts) {
    if (!inside(g, x, y)) return;
    const c = g.cells[y][x];
    if (!c) return;
    if (c.k === 'p') {
      if (c.i > 0) { c.i--; ctx.score += PTS.ice; ctx.hits.push({x, y, k: 'ice'}); return; }
      removeAt(g, x, y, ctx);
      ctx.cleared.push({x, y, c: c.c, s: c.s});
      ctx.score += pts;
      if (c.c >= 0) g.collected[c.c] = (g.collected[c.c] || 0) + 1;
      if (c.s) fire(g, x, y, c, ctx, queue);
    } else if (c.k === 'box') {
      c.hp--; ctx.score += PTS.box; ctx.hits.push({x, y, k: 'box'});
      if (c.hp <= 0) removeAt(g, x, y, ctx);
    } else if (c.k === 'choc') {
      removeAt(g, x, y, ctx); g.chocHit = true; ctx.score += PTS.choc; ctx.hits.push({x, y, k: 'choc'});
    } else if (c.k === 'hu') {
      ctx.score += PTS.hu; ctx.hits.push({x, y, k: 'hu', c: c.c}); removeAt(g, x, y, ctx);
    } else if (c.k === 'quy') {
      c.hp--; ctx.score += PTS.quy; ctx.hits.push({x, y, k: 'quy', con: c.hp});
      if (c.hp <= 0) removeAt(g, x, y, ctx);
    }
  }

  function mostColor(g) {
    const n = new Array(g.colors).fill(0);
    eachCell(g, (c) => { if (isPiece(c) && c.c >= 0) n[c.c]++; });
    let best = 0;
    n.forEach((v, i) => { if (v > n[best]) best = i; });
    return best;
  }

  function fire(g, x, y, c, ctx, queue) {
    ctx.fired.push({x, y, s: c.s, c: c.c});
    if (c.s === 'h') for (let i = 0; i < g.W; i++) queue.push([i, y]);
    else if (c.s === 'v') for (let j = 0; j < g.H; j++) queue.push([x, j]);
    else if (c.s === 'b') area(g, x, y, 1, queue);
    else if (c.s === 'r') { const col = mostColor(g); eachCell(g, (o, i, j) => { if (isPiece(o) && o.c === col) queue.push([i, j]); }); }
  }

  function area(g, x, y, r, queue) {
    for (let j = y - r; j <= y + r; j++) for (let i = x - r; i <= x + r; i++) queue.push([i, j]);
  }

  function eachCell(g, fn) {
    for (let y = 0; y < g.H; y++) for (let x = 0; x < g.W; x++) if (g.mask[y][x]) fn(g.cells[y][x], x, y);
  }

  // Chạy hàng đợi nổ tới khi hết (viên đặc biệt bị đánh đẩy thêm ô vào hàng đợi). Mỗi ô chỉ bị đánh một lần mỗi đợt.
  function blast(g, queue, ctx, pts) {
    const done = new Set();
    while (queue.length) {
      const [x, y] = queue.shift();
      const k = y * g.W + x;
      if (!inside(g, x, y) || done.has(k)) continue;
      done.add(k);
      hit(g, x, y, ctx, queue, pts);
    }
  }

  /* ---------- rơi và bổ sung ---------- */
  function wantDrop(g) {
    const need = (g.lv.goals && g.lv.goals.drops) || 0;
    if (g.dropsSpawned >= need) return false;
    let on = 0;
    eachCell(g, c => { if (c && c.k === 'd') on++; });
    return on < (g.lv.dropsOnBoard || 1) && rnd(g) < 0.3;
  }

  function newFallCell(g) {
    if (wantDrop(g)) { g.dropsSpawned++; return {k: 'd'}; }
    return piece(rint(g, g.colors));
  }

  function bottomOf(g, x) { for (let y = g.H - 1; y >= 0; y--) if (g.mask[y][x]) return y; return -1; }

  // Ô (x,y) có được cấp viên từ phía trên không (thẳng lên đỉnh hoặc tới một viên rơi được), không bị chướng ngại chặn.
  function fed(g, x, y) {
    let j = y - 1;
    while (j >= 0 && (!g.mask[j][x] || !g.cells[j][x])) { if (g.mask[j][x] && !g.cells[j][x]) return true; j--; }
    return j < 0 || falls(g.cells[j][x]);
  }

  function settle(g, steps) {
    const moves = [], spawned = [], outs = [];
    for (let guard = 0; guard < 500; guard++) {
      let changed = false;
      // 1) rơi thẳng theo cột (đi xuyên ô không thuộc bàn), cột thông lên đỉnh thì thả viên mới
      for (let x = 0; x < g.W; x++) for (let y = g.H - 1; y >= 0; y--) {
        if (!g.mask[y][x] || g.cells[y][x]) continue;
        let y2 = y - 1;
        while (y2 >= 0 && (!g.mask[y2][x] || !g.cells[y2][x])) y2--;
        if (y2 >= 0) {
          const src = g.cells[y2][x];
          if (falls(src)) { g.cells[y][x] = src; g.cells[y2][x] = null; moves.push({fx: x, fy: y2, tx: x, ty: y}); changed = true; }
        } else {
          const cell = newFallCell(g);
          g.cells[y][x] = cell; spawned.push({x, y, cell: Object.assign({}, cell)}); moves.push({spawn: true, tx: x, ty: y}); changed = true;
        }
      }
      // 2) hạt cacao chạm đáy thì thu về
      for (let x = 0; x < g.W; x++) {
        const y = bottomOf(g, x);
        if (y >= 0 && g.cells[y][x] && g.cells[y][x].k === 'd') { g.cells[y][x] = null; g.dropsDone++; g.score += PTS.drop; outs.push({x, y}); changed = true; }
      }
      if (changed) continue;
      // 3) ô kẹt dưới chướng ngại: trượt chéo từ ô bên trên-trái/phải (viên đó không thể rơi thẳng)
      outer: for (let y = g.H - 1; y > 0; y--) for (let x = 0; x < g.W; x++) {
        if (!g.mask[y][x] || g.cells[y][x]) continue;
        for (const dx of [-1, 1]) {
          const sx = x + dx, sy = y - 1;
          if (!inside(g, sx, sy) || !falls(g.cells[sy][sx])) continue;
          const below = inside(g, sx, y) ? g.cells[y][sx] : 'void';
          if (below === null) continue;           // nó còn rơi thẳng được
          g.cells[y][x] = g.cells[sy][sx]; g.cells[sy][sx] = null;
          moves.push({fx: sx, fy: sy, tx: x, ty: y}); changed = true;
          break outer;
        }
      }
      if (changed) continue;
      // 4) ô bị bịt kín (trên và hai chéo trên đều là chướng ngại): dồn ngang dãy viên liền kề về phía lỗ,
      //    tới viên gần nhất còn được cấp từ trên; lỗ chuyển sang cột đó và được lấp ở vòng sau.
      side: for (let y = g.H - 1; y >= 0; y--) for (let x = 0; x < g.W; x++) {
        if (!g.mask[y][x] || g.cells[y][x] || fed(g, x, y)) continue;
        for (let d = 1; d < g.W; d++) for (const dx of [-d, d]) {
          const sx = x + dx, step = dx > 0 ? 1 : -1;
          if (!inside(g, sx, y) || !falls(g.cells[y][sx]) || !fed(g, sx, y)) continue;
          let ok = true;
          for (let i = x + step; i !== sx; i += step) if (!inside(g, i, y) || !falls(g.cells[y][i])) { ok = false; break; }
          if (!ok) continue;
          for (let i = x; i !== sx; i += step) {
            g.cells[y][i] = g.cells[y][i + step]; g.cells[y][i + step] = null;
            moves.push({fx: i + step, fy: y, tx: i, ty: y});
          }
          changed = true;
          break side;
        }
      }
      if (changed) continue;
      // 5) ô bị vây kín hoàn toàn (ví dụ sô-cô-la lan quanh): viên mới hiện ngay tại chỗ
      eachCell(g, (c, x, y) => {
        if (c) return;
        const cell = newFallCell(g);
        g.cells[y][x] = cell; spawned.push({x, y, cell: Object.assign({}, cell), pop: true}); moves.push({spawn: true, pop: true, tx: x, ty: y}); changed = true;
      });
      if (!changed) break;
    }
    if (moves.length || spawned.length || outs.length) steps.push({t: 'fall', moves, spawned, outs, board: snap(g), cream: g.cream.map(r => r.slice())});
  }

  /* ---------- nước đi ---------- */
  const adjacent = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;

  function swapCells(g, a, b) {
    const t = g.cells[a[1]][a[0]]; g.cells[a[1]][a[0]] = g.cells[b[1]][b[0]]; g.cells[b[1]][b[0]] = t;
  }

  // Hai viên vừa đổi có tạo thành kết hợp đặc biệt không (không cần hàng ghép).
  function isCombo(ca, cb) {
    if (!isPiece(ca) || !isPiece(cb)) return false;
    return (ca.s && cb.s) || ca.s === 'r' || cb.s === 'r';
  }

  function trySwapValid(g, a, b) {
    if (!inside(g, a[0], a[1]) || !inside(g, b[0], b[1]) || !adjacent(a, b)) return false;
    const ca = g.cells[a[1]][a[0]], cb = g.cells[b[1]][b[0]];
    if (!movable(ca) || !movable(cb)) return false;
    if (isCombo(ca, cb)) return true;
    swapCells(g, a, b);
    const ok = matchAt(g, a[0], a[1]) || matchAt(g, b[0], b[1]);
    swapCells(g, a, b);
    return ok;
  }

  function matchAt(g, x, y) {
    const c = colorAt(g, x, y);
    if (c < 0) return false;
    let h = 1, v = 1;
    for (let i = x - 1; colorAt(g, i, y) === c; i--) h++;
    for (let i = x + 1; colorAt(g, i, y) === c; i++) h++;
    for (let j = y - 1; colorAt(g, x, j) === c; j--) v++;
    for (let j = y + 1; colorAt(g, x, j) === c; j++) v++;
    return h >= 3 || v >= 3;
  }

  function findMove(g) {
    for (let y = 0; y < g.H; y++) for (let x = 0; x < g.W; x++) {
      if (trySwapValid(g, [x, y], [x + 1, y])) return {a: [x, y], b: [x + 1, y]};
      if (trySwapValid(g, [x, y], [x, y + 1])) return {a: [x, y], b: [x, y + 1]};
    }
    return null;
  }

  // Gợi ý: nước tốt nhất theo số viên bị phá ngay lập tức (+ thưởng nếu sinh viên đặc biệt / kết hợp).
  function hint(g) {
    let best = null, bestV = -1;
    for (let y = 0; y < g.H; y++) for (let x = 0; x < g.W; x++) for (const b of [[x + 1, y], [x, y + 1]]) {
      const a = [x, y];
      if (!trySwapValid(g, a, b)) continue;
      const ca = g.cells[a[1]][a[0]], cb = g.cells[b[1]][b[0]];
      let v;
      if (isCombo(ca, cb)) v = 100;
      else {
        swapCells(g, a, b);
        const gs = findGroups(g);
        v = gs.reduce((s, gr) => s + gr.cells.length + (classify(g, gr, [a, b]) ? 10 : 0), 0);
        swapCells(g, a, b);
      }
      if (v > bestV) { bestV = v; best = {a, b, value: v}; }
    }
    return best;
  }

  function saveUndo(g) {
    g.undo = JSON.stringify({cells: g.cells, cream: g.cream, moves: g.moves, movesUsed: g.movesUsed, score: g.score, rs: g.rs,
      collected: g.collected, dropsDone: g.dropsDone, dropsSpawned: g.dropsSpawned});
  }

  // Hết lượt mà chưa dùng Nước cứu thì vẫn đi lại được nước cuối. Ván thắng thì không: sao và Vàng đã nhận.
  const canRescue = g => !!g.over && !g.won && !!g.undo && g.undoLeft > 0;
  function undo(g) {
    if ((g.over && g.won) || !g.undo || g.undoLeft <= 0) return false;
    Object.assign(g, JSON.parse(g.undo)); g.over = false;
    g.undo = null; g.undoLeft--;
    return true;
  }

  // Kết hợp 2 viên đặc biệt (hoặc Cầu vồng với viên thường). Viên ở b là tâm.
  function combo(g, a, b, ctx) {
    const ca = g.cells[a[1]][a[0]], cb = g.cells[b[1]][b[0]];
    removeAt(g, a[0], a[1], ctx); removeAt(g, b[0], b[1], ctx);
    ctx.cleared.push({x: a[0], y: a[1], c: ca.c, s: ca.s}, {x: b[0], y: b[1], c: cb.c, s: cb.s});
    ctx.fired.push({x: b[0], y: b[1], s: ca.s + cb.s, combo: true});
    const [x, y] = b, q = [];
    const S = [ca.s, cb.s].sort().join('');           // 'bb','bh','br','bv','hh','hr','hv','rr','rv','r' (r + viên thường)
    const other = ca.s === 'r' ? cb : ca;
    if (S === 'rr') { eachCell(g, (o, i, j) => q.push([i, j])); ctx.score += PTS.rainbow * 5; }
    else if (S === 'r') { eachCell(g, (o, i, j) => { if (isPiece(o) && o.c === other.c && o.s !== 'r') q.push([i, j]); }); ctx.score += PTS.rainbow; }
    else if (S === 'hr' || S === 'rv' || S === 'br') {
      eachCell(g, (o, i, j) => {
        if (!isPiece(o) || o.c !== other.c || o.s === 'r') return;
        o.s = other.s === 'b' ? 'b' : (rnd(g) < .5 ? 'h' : 'v');
        q.push([i, j]);
      });
      ctx.score += PTS.rainbow * 2;
    } else if (S === 'hh' || S === 'vv' || S === 'hv') {
      for (let i = 0; i < g.W; i++) q.push([i, y]);
      for (let j = 0; j < g.H; j++) q.push([x, j]);
      ctx.score += PTS.line * 2;
    } else if (S === 'bh' || S === 'bv') {
      for (let d = -1; d <= 1; d++) { for (let i = 0; i < g.W; i++) q.push([i, y + d]); for (let j = 0; j < g.H; j++) q.push([x + d, j]); }
      ctx.score += PTS.bomb * 2;
    } else if (S === 'bb') { area(g, x, y, 2, q); ctx.score += PTS.bomb * 3; }
    blast(g, q, ctx, PTS.blast);
  }

  // Phá các nhóm ghép đang có trên bàn, sinh viên đặc biệt, rơi; lặp tới khi bàn yên.
  function cascade(g, steps, prefer) {
    let chain = 0;
    for (;;) {
      const groups = findGroups(g);
      if (!groups.length) break;
      chain++;
      const mult = Math.min(chain, 6), ctx = newCtx(), born = [], q = [], near = [];
      for (const gr of groups) {
        const sp = classify(g, gr, chain === 1 ? prefer : null);
        if (sp) born.push(sp);
        gr.cells.forEach(p => { q.push(p); near.push([p[0], p[1], gr.color]); });
      }
      blast(g, q, ctx, PTS.piece * mult);
      // chướng ngại cạnh hàng ghép bị đánh một lần
      const touched = new Set();
      for (const [x, y, mau] of near) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const i = x + dx, j = y + dy, k = j * g.W + i;
        if (!inside(g, i, j) || touched.has(k)) continue;
        const c = g.cells[j][i];
        if (c && (c.k === 'box' || c.k === 'choc' || c.k === 'quy' || (c.k === 'hu' && c.c === mau))) { touched.add(k); hit(g, i, j, ctx, [], 0); }
      }
      for (const sp of born) {
        let at = [sp.x, sp.y];
        if (g.cells[at[1]][at[0]]) {   // ô đó còn viên (băng): đặt sang ô trống gần nhất của nhóm
          const free = ctx.cleared.find(c => !g.cells[c.y][c.x]);
          if (!free) continue;
          at = [free.x, free.y];
        }
        g.cells[at[1]][at[0]] = piece(sp.c, sp.s);
        ctx.score += sp.s === 'r' ? PTS.rainbow : sp.s === 'b' ? PTS.bomb : PTS.line;
      }
      g.score += ctx.score;
      steps.push({t: 'clear', chain, cleared: ctx.cleared, fired: ctx.fired, hits: ctx.hits, born, score: ctx.score, board: snap(g), cream: g.cream.map(r => r.slice())});
      settle(g, steps);
    }
    return chain;
  }

  // Sô-cô-la lan: hết một nước mà không phá được miếng nào thì một viên thường cạnh nó hóa sô-cô-la.
  function spreadChoc(g, steps) {
    if (g.chocHit || g.lv.yen) return;           // yen: chế độ Hầm, sô-cô-la nằm yên
    const opts = [];
    eachCell(g, (c, x, y) => {
      if (!c || c.k !== 'choc') return;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const o = inside(g, x + dx, y + dy) && g.cells[y + dy][x + dx];
        if (isPiece(o) && !o.s && !o.i) opts.push([x + dx, y + dy]);
      }
    });
    if (!opts.length) return;
    const [x, y] = opts[rint(g, opts.length)];
    g.cells[y][x] = {k: 'choc'};
    steps.push({t: 'choc', x, y, board: snap(g), cream: g.cream.map(r => r.slice())});
  }

  function shuffle(g, steps) {
    const pos = [];
    eachCell(g, (c, x, y) => { if (isPiece(c) && !c.s) pos.push([x, y]); });
    for (let tries = 0; tries < 80; tries++) {
      const cols = pos.map(([x, y]) => g.cells[y][x].c);
      for (let i = cols.length - 1; i > 0; i--) { const j = rint(g, i + 1); [cols[i], cols[j]] = [cols[j], cols[i]]; }
      pos.forEach(([x, y], i) => { g.cells[y][x].c = cols[i]; });
      // sửa các hàng lỡ tạo ra bằng cách đổi màu với một viên khác màu ở chỗ khác (giữ nguyên số viên mỗi màu)
      for (let fix = 0; fix < 300; fix++) {
        const gs = findGroups(g);
        if (!gs.length) break;
        const [x, y] = gs[0].cells[rint(g, gs[0].cells.length)], me = g.cells[y][x];
        const [x2, y2] = pos[rint(g, pos.length)], other = g.cells[y2][x2];
        if (other.c !== me.c) [me.c, other.c] = [other.c, me.c];
      }
      if (tries > 60) pos.forEach(([x, y]) => { g.cells[y][x].c = -1; }), pos.forEach(([x, y]) => { g.cells[y][x].c = safeColor(g, x, y); });
      if (!findGroups(g).length && findMove(g)) break;
    }
    if (steps) steps.push({t: 'shuffle', board: snap(g), cream: g.cream.map(r => r.slice())});
  }

  /* ---------- mục tiêu ---------- */
  function creamLeft(g) { let n = 0; eachCell(g, (c, x, y) => { n += g.cream[y][x]; }); return n; }
  const conVat = (g, k) => { let n = 0; eachCell(g, c => { if (c && c.k === k) n++; }); return n; };
  const chocLeft = g => conVat(g, 'choc');

  // Tiến độ từng mục tiêu: [{k, need, have, done}]
  function goals(g) {
    const G = g.lv.goals || {}, out = [];
    if (G.score) out.push({k: 'score', need: G.score, have: g.score, done: g.score >= G.score});
    if (G.cream) { const left = creamLeft(g); out.push({k: 'cream', need: 0, have: left, done: left === 0}); }
    if (G.collect) for (const c in G.collect) { const have = g.collected[c] || 0; out.push({k: 'collect', c: +c, need: G.collect[c], have: Math.min(have, G.collect[c]), done: have >= G.collect[c]}); }
    if (G.drops) out.push({k: 'drops', need: G.drops, have: Math.min(g.dropsDone, G.drops), done: g.dropsDone >= G.drops});
    if (G.choc) { const left = chocLeft(g); out.push({k: 'choc', need: 0, have: left, done: left === 0}); }
    for (const k of ['hu', 'quy']) if (G[k]) { const left = conVat(g, k); out.push({k, need: 0, have: left, done: left === 0}); }
    return out;
  }

  const allDone = g => goals(g).every(o => o.done);
  const starsOf = (g) => (g.lv.stars || []).filter(s => g.score >= s).length;

  // "Mưa Bonbon": mỗi lượt dư biến một viên thường thành viên xé, rồi nổ hết mọi viên đặc biệt còn trên bàn.
  function bonusRain(g, steps) {
    const turned = [];
    while (g.moves > 0) {
      const opts = [];
      eachCell(g, (c, x, y) => { if (isPiece(c) && !c.s && !c.i) opts.push([x, y]); });
      g.moves--;
      g.score += PTS.bonus;
      if (!opts.length) continue;
      const [x, y] = opts[rint(g, opts.length)];
      g.cells[y][x].s = rnd(g) < .5 ? 'h' : 'v';
      turned.push({x, y, s: g.cells[y][x].s});
    }
    if (turned.length) steps.push({t: 'bonus', turned, board: snap(g), cream: g.cream.map(r => r.slice())});
    for (let guard = 0; guard < 40; guard++) {
      const q = [];
      eachCell(g, (c, x, y) => { if (isPiece(c) && c.s) q.push([x, y]); });
      if (!q.length) break;
      const ctx = newCtx();
      blast(g, q, ctx, PTS.blast);
      g.score += ctx.score;
      steps.push({t: 'clear', chain: 0, bonus: true, cleared: ctx.cleared, fired: ctx.fired, hits: ctx.hits, born: [], score: ctx.score, board: snap(g), cream: g.cream.map(r => r.slice())});
      settle(g, steps);
      cascade(g, steps, null);
    }
  }

  // Màn chỉ có mục tiêu điểm: chơi hết lượt rồi mới chấm (đạt điểm sớm không kết thúc màn). Màn có mục tiêu khác: xong là thắng ngay.
  const scoreOnly = g => { const G = g.lv.goals || {}; return Object.keys(G).every(k => k === 'score'); };

  function finish(g, steps) {
    if (allDone(g) && (!scoreOnly(g) || g.moves <= 0)) {
      g.won = true;
      g.movesLeftAtWin = g.moves;
      bonusRain(g, steps);
      g.over = true;
      g.stars = Math.max(1, starsOf(g));
      steps.push({t: 'win', stars: g.stars, score: g.score});
    } else if (g.moves <= 0) {
      g.over = true;
      steps.push({t: 'lose', score: g.score});
    } else if (!findMove(g)) {
      shuffle(g, steps);
    }
  }

  /* Người chơi đổi a ↔ b ([x, y]). Trả {ok, steps} hoặc {ok:false, reason}. */
  function swap(g, a, b) {
    if (g.over) return {ok: false, reason: 'over'};
    if (!trySwapValid(g, a, b)) return {ok: false, reason: 'invalid'};
    saveUndo(g);
    g.moves--; g.movesUsed++; g.chocHit = false;
    const steps = [{t: 'swap', a, b}];
    swapCells(g, a, b);
    const ca = g.cells[a[1]][a[0]], cb = g.cells[b[1]][b[0]];
    if (isCombo(ca, cb)) {
      const ctx = newCtx();
      combo(g, a, b, ctx);
      g.score += ctx.score;
      steps.push({t: 'clear', chain: 1, combo: true, cleared: ctx.cleared, fired: ctx.fired, hits: ctx.hits, born: [], score: ctx.score, board: snap(g), cream: g.cream.map(r => r.slice())});
      settle(g, steps);
      cascade(g, steps, null);
    } else {
      cascade(g, steps, [b, a]);
    }
    spreadChoc(g, steps);
    finish(g, steps);
    return {ok: true, steps};
  }

  /* ---------- lưu tiến độ + Vàng ----------
   * Vàng theo SAO MỚI: lần đầu đạt mỗi sao của một màn được 1 Vàng. Thắng lại mà không thêm sao: 1 Vàng, tối đa LAI_NGAY lần/ngày. Trần DAILY_GOLD_CAP/ngày. */
  function newSave() { return {v: 1, levels: {}, day: '', goldToday: 0, wins: 0, choi: 0}; }   // wins: tổng số màn đã thắng, kể cả chơi lại (nhiệm vụ Plaza đọc)

  function normalizeSave(s) {
    const n = newSave();
    if (!s || typeof s !== 'object') return n;
    if (s.levels && typeof s.levels === 'object') for (const k in s.levels) { const v = +s.levels[k]; if (v >= 1 && v <= 3) n.levels[k] = Math.floor(v); }
    if (typeof s.day === 'string') n.day = s.day;
    n.goldToday = Math.max(0, Math.min(DAILY_GOLD_CAP, Math.floor(+s.goldToday || 0)));
    n.wins = Math.max(0, Math.floor(+s.wins || 0));
    n.choi = s.choi === undefined ? Object.keys(n.levels).length : Math.max(0, Math.floor(+s.choi || 0));      // số ván Hành trình và Thử thách ngày đã chơi xong, thắng hay thua (điểm cấp Plaza)
    if (s.tiem && typeof s.tiem === 'object') n.tiem = clone(s.tiem);          // Tiệm đông khách: tiem.js tự kiểm từng số
    if (s.dau && typeof s.dau === 'object') n.dau = clone(s.dau);              // Đấu đầu bếp: dau.js tự kiểm từng số
    if (s.gio && typeof s.gio === 'object') n.gio = clone(s.gio);              // Giờ vàng, Hầm sô-cô-la: gio.js, ham.js tự kiểm từng số
    if (s.ham && typeof s.ham === 'object') n.ham = clone(s.ham);
    if (s.lai && typeof s.lai.day === 'string') n.lai = {day: s.lai.day, n: Math.max(0, Math.min(LAI_NGAY, Math.floor(+s.lai.n || 0)))};
    if (s.cd && typeof s.cd === 'object') { n.cd = {}; for (const k in s.cd) if (/^k[1-9]-\d\d$/.test(k) && (s.cd[k] === 1 || s.cd[k] === 2)) n.cd[k] = s.cd[k]; }      // Khay câu đố: 1 đã trả Vàng, 2 giải rồi nhưng hôm đó hết trần
    const d = s.daily;
    if (d && typeof d === 'object' && typeof d.day === 'string')
      n.daily = {day: d.day, best: Math.max(0, Math.floor(+d.best || 0)), won: !!d.won, claimed: !!d.claimed, tries: Math.max(0, Math.floor(+d.tries || 0))};
    return n;
  }

  function claimLevel(save, id, stars, day) {
    if (save.day !== day) { save.day = day; save.goldToday = 0; }
    save.wins = (save.wins || 0) + 1;
    const before = save.levels[id] || 0, after = Math.max(before, Math.min(3, stars | 0));
    save.levels[id] = after;
    const want = after - before, lai = save.lai && save.lai.day === day ? save.lai.n : 0, tra = want || (lai < LAI_NGAY ? 1 : 0), gold = Math.max(0, Math.min(tra, DAILY_GOLD_CAP - save.goldToday));
    if (!want && gold) save.lai = {day, n: lai + 1};
    save.goldToday += gold;
    return {gold, newStars: want, best: after};
  }

  /* ---------- thử thách ngày: một màn chung cho mọi người mỗi ngày ----------
   * Cùng ngày → cùng màn gốc + cùng hạt giống → cùng bàn và cùng viên rơi xuống, nên điểm so được với nhau.
   * Chọn trong các màn sau phần làm quen (từ màn DAILY_UNLOCK+1) mà bot thắng ≥68%, thêm 3 lượt cho dễ thở. */
  function hashStr(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function dailyLevel(levels, day) {
    const h = hashStr('bonbon-daily-' + day), pool = levels.slice(DAILY_UNLOCK, day < '2027-01-01' ? 40 : undefined)      // màn 41 trở đi vào thử thách ngày từ năm mới: đổi giữa chừng thì bạn bè dùng bản cũ và bản mới chơi hai màn khác nhau
      .filter(l => !(l.t < .68));   // bỏ màn KHÓ: thử thách ngày phải vừa sức
    const base = pool[h % pool.length];
    const lv = JSON.parse(JSON.stringify(base));
    lv.id = 'D-' + day; lv.daily = day; lv.baseId = base.id; lv.moves = base.moves + 3;
    return {level: lv, seed: hashStr('seed-' + day) || 1};
  }
  function dailyOpen(save, levels) { return !!save.levels[levels[DAILY_UNLOCK - 1].id]; }
  function dailyState(save, day) { return save.daily && save.daily.day === day ? save.daily : {day, best: 0, won: false, claimed: false, tries: 0}; }
  // Ghi một lượt chơi thử thách ngày. Thắng lần đầu trong ngày = DAILY_REWARD Vàng (vẫn chịu trần Vàng ngày).
  function claimDaily(save, day, score, won) {
    if (save.day !== day) { save.day = day; save.goldToday = 0; }
    const d = save.daily = dailyState(save, day);
    d.tries++;
    const newBest = score > d.best; if (newBest) d.best = Math.floor(score);
    let gold = 0;
    if (won) { save.wins = (save.wins || 0) + 1; d.won = true; if (!d.claimed) { d.claimed = true; gold = Math.max(0, Math.min(DAILY_REWARD, DAILY_GOLD_CAP - save.goldToday)); save.goldToday += gold; } }
    return {gold, best: d.best, newBest};
  }

  /* ---------- ván đang chơi dở ----------
   * packGame: phần cần để dựng lại đúng ván (cả hạt giống đang chạy và Nước cứu). loadGame: đọc lại, sai một chỗ là trả null.
   * Màn lấy từ danh sách màn theo id, không tin bản lưu; Thử thách ngày chỉ nhận của đúng hôm nay. */
  const PLAY = ['cells', 'cream', 'moves', 'movesUsed', 'score', 'rs', 'collected', 'dropsDone', 'dropsSpawned'];
  function packGame(g) {
    const o = {v: 1, id: g.lv.id, daily: g.lv.daily || '', undoLeft: g.undoLeft, undo: g.undo ? JSON.parse(g.undo) : null};
    for (const k of PLAY) o[k] = clone(g[k]);
    return o;
  }
  const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
  function cellOk(g, c) {
    if (!c || typeof c !== 'object') return false;
    if (c.k === 'p') return ['', 'h', 'v', 'b', 'r'].includes(c.s) && int(c.i, 0, 2) && int(c.c, c.s === 'r' ? -1 : 0, MAX_COLORS - 1);
    return c.k === 'box' || c.k === 'quy' ? int(c.hp, 1, 2) : c.k === 'hu' ? int(c.c, 0, MAX_COLORS - 1) : c.k === 'choc' || c.k === 'd';
  }
  function stateOk(g, o, min) {
    const grid = a => Array.isArray(a) && a.length === g.H && a.every(r => Array.isArray(r) && r.length === g.W);
    if (!o || typeof o !== 'object' || !grid(o.cells) || !grid(o.cream)) return false;
    for (let y = 0; y < g.H; y++) for (let x = 0; x < g.W; x++) {
      if (g.mask[y][x] ? !cellOk(g, o.cells[y][x]) : o.cells[y][x] !== null) return false;
      if (!int(o.cream[y][x], 0, g.mask[y][x] ? 2 : 0)) return false;
    }
    if (!int(o.moves, min, g.lv.moves) || o.movesUsed !== g.lv.moves - o.moves) return false;
    if (!int(o.score, 0, 1e9) || !int(o.rs, 0, 4294967295) || !int(o.dropsDone, 0, 99) || !int(o.dropsSpawned, 0, 99)) return false;
    return !!o.collected && typeof o.collected === 'object' && Object.keys(o.collected).every(k => /^[0-5]$/.test(k) && int(o.collected[k], 0, 1e6));
  }
  function loadGame(o, levels, day) {
    try {
      if (!o || o.v !== 1) return null;
      const lv = o.daily ? (o.daily === day ? dailyLevel(levels, day).level : null) : levels.find(l => l.id === o.id);
      if (!lv || lv.id !== o.id) return null;
      const g = newGame(lv, 1);
      const cho = o.moves === 0 && !!o.undo && o.undoLeft === 1;                 // ván thua đang chờ Nước cứu
      if (!stateOk(g, o, cho ? 0 : 1) || !int(o.undoLeft, 0, 1) || (o.undo && !stateOk(g, o.undo, 1))) return null;
      for (const k of PLAY) g[k] = clone(o[k]);
      g.undoLeft = o.undoLeft; g.undo = o.undo ? JSON.stringify(Object.fromEntries(PLAY.map(k => [k, o.undo[k]]))) : null;
      if (cho) { g.over = true; return allDone(g) || findGroups(g).length ? null : g; }
      return allDone(g) && !scoreOnly(g) || findGroups(g).length || !findMove(g) ? null : g;
    } catch (e) { return null; }
  }

  // Màn mở khóa: màn 1 luôn mở, màn n mở khi màn n-1 đã có sao.
  function unlocked(save, levels, index) { return index === 0 || !!save.levels[levels[index - 1].id]; }

  return {
    MAX_COLORS, DAILY_GOLD_CAP, PTS,
    newGame, swap, undo, canRescue, hint, findMove, findGroups, classify, shuffle, goals, starsOf, snap, clone,
    newSave, normalizeSave, claimLevel, unlocked, creamLeft, chocLeft,
    packGame, loadGame, LAI_NGAY, DAILY_REWARD, DAILY_UNLOCK, dailyLevel, dailyOpen, dailyState, claimDaily,
    _internal: {piece, settle, cascade, trySwapValid, isCombo, rnd, stateOk, PLAY, swapCells, combo, blast, newCtx, bonusRain}
  };
});
