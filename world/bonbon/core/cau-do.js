/* LUMA BONBON — luật "Khay câu đố" (thuần logic, không chạm DOM, chạy được trong Node và trình duyệt).
 *
 * Trình duyệt: nạp core/match3.js TRƯỚC, rồi tệp này → toàn cục BONBON_CAUDO. Câu đố ở core/cau-do-data.js (BONBON_CAUDO_DATA).
 *
 * LUẬT
 *  - Bàn tối đa 6×6, có thể khoét hình. Kẹo rơi thẳng xuống (xuyên qua ô khoét), KHÔNG bao giờ có viên mới.
 *  - Đổi chỗ, hàng ghép, dây chuyền, viên đặc biệt 'h' 'v' 'b' 'r' và kết hợp: đúng như match3.js. Không đổi được vào ô trống.
 *  - Không ngẫu nhiên: Cầu vồng bị nổ lây lấy màu còn nhiều viên nhất, hòa thì màu số nhỏ; Cầu vồng + viên xé thì hướng
 *    xé của từng viên theo một dãy cố định (cùng bàn, cùng nước → cùng kết quả, không phụ thuộc đã đi gì trước đó).
 *  - Viên đổi ĐẾN (b) là tâm khi kết hợp: swap(a, b) và swap(b, a) có thể khác nhau.
 *  - Thắng: khay sạch. Thua nhẹ: hết số nước (reason 'moves') hoặc không còn nước hợp lệ (reason 'stuck'); hoàn tác được.
 *
 * CÂU ĐỐ: {id, tray (1–5), n (số nước), map: [chuỗi], sp: [[x, y, 'h'|'v'|'b']], sol: [[ax, ay, bx, by], ...]}
 *  map: ' ' ô không thuộc bàn · '.' ô trống của bàn · '0'–'5' viên theo màu · '*' Cầu vồng.
 *
 * HÀM (toạ độ là [x, y])
 *  newGame(cau)        → g. Đọc được: g.W, g.H, g.mask[y][x], g.cells[y][x] (null hoặc {k:'p', c, s, i}), g.cream (toàn 0,
 *                        để phần vẽ dùng chung), g.moves (còn lại), g.movesUsed, g.score, g.over, g.won, g.lv (câu).
 *  swap(g, a, b)       → {ok:true, steps} hoặc {ok:false, reason:'over'|'invalid'} (không mất nước).
 *                        steps cùng dạng match3.js: {t:'swap',a,b} · {t:'clear',chain,combo?,cleared,fired,hits,born,score,board,cream}
 *                        · {t:'fall',moves,spawned:[],outs:[],board,cream} · cuối ván {t:'win',score} hoặc {t:'lose',reason,left,score}.
 *  undo(g)             → true/false. Không giới hạn, dùng được cả sau khi thua hoặc thắng. canUndo(g) để bật/tắt nút.
 *                        Sau undo, vẽ lại từ g.cells (không có steps).
 *  restart(g)          → đưa khay về lúc đầu (xóa lịch sử).
 *  hint(g, opt)        → {a, b} là nước đúng tiếp theo nếu còn dọn sạch được trong g.moves nước; null nếu không (nên hoàn tác)
 *                        hoặc ván đã xong. Theo lời giải lưu sẵn khi còn đúng đường; lệch thì tìm lại (opt.limit: số nút tối đa).
 *  left(g)             → số viên còn trên khay.
 *  legalMoves(g)       → [{a, b}] mọi nước hợp lệ (nước kết hợp có cả hai chiều).
 *  solve(g, depth, st) → [{a, b}, ...] ít nước nhất (≤ depth) để dọn sạch, hoặc null. st = newSearch(limit): st.nodes, st.cut
 *                        (true = chạm giới hạn, null lúc đó KHÔNG chứng minh là vô nghiệm). Không đổi g. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./match3.js'));
  else root.BONBON_CAUDO = factory(root.BONBON_CORE);
})(this, function (M) {
  'use strict';
  const I = M._internal;
  const SIZE = 6;

  const isPiece = c => !!c && c.k === 'p';
  const copyCells = cells => cells.map(r => r.map(c => (c ? {k: c.k, c: c.c, s: c.s, i: c.i} : null)));
  const creamCopy = g => g.cream.map(r => r.slice());

  /* ---------- tạo ván ---------- */
  function newGame(cau) {
    const H = cau.map.length, W = Math.max(...cau.map.map(r => r.length));
    if (W > SIZE || H > SIZE) throw new Error('tray > ' + SIZE + 'x' + SIZE);
    const g = {lv: cau, W, H, colors: M.MAX_COLORS, mask: [], cells: [], cream: [], rs: 1,
      moves: cau.n, movesUsed: 0, score: 0, collected: {}, over: false, won: false, history: []};
    for (let y = 0; y < H; y++) {
      const row = cau.map[y];
      g.mask.push([]); g.cells.push([]); g.cream.push([]);
      for (let x = 0; x < W; x++) {
        const ch = row[x] || ' ';
        g.mask[y].push(ch !== ' ');
        g.cream[y].push(0);
        g.cells[y].push(ch === '*' ? I.piece(-1, 'r') : /[0-5]/.test(ch) ? I.piece(+ch) : null);
      }
    }
    for (const [x, y, s] of cau.sp || []) g.cells[y][x].s = s;
    return g;
  }

  function left(g) {
    let n = 0;
    for (const r of g.cells) for (const c of r) if (c) n++;
    return n;
  }

  /* ---------- rơi (không có viên mới) ---------- */
  function settle(g, steps) {
    const moves = [];
    for (let x = 0; x < g.W; x++) for (let y = g.H - 1; y >= 0; y--) {
      if (!g.mask[y][x] || g.cells[y][x]) continue;
      let y2 = y - 1;
      while (y2 >= 0 && !g.cells[y2][x]) y2--;
      if (y2 < 0) break;
      g.cells[y][x] = g.cells[y2][x]; g.cells[y2][x] = null;
      moves.push({fx: x, fy: y2, tx: x, ty: y});
    }
    if (steps && moves.length) steps.push({t: 'fall', moves, spawned: [], outs: [], board: M.snap(g), cream: creamCopy(g)});
  }

  function cascade(g, steps, prefer) {
    for (let chain = 1; ; chain++) {
      const groups = M.findGroups(g);
      if (!groups.length) return;
      const ctx = I.newCtx(), born = [], q = [];
      for (const gr of groups) {
        const sp = M.classify(g, gr, chain === 1 ? prefer : null);
        if (sp) born.push(sp);
        for (const p of gr.cells) q.push(p);
      }
      I.blast(g, q, ctx, M.PTS.piece * Math.min(chain, 6));
      for (const sp of born) {
        g.cells[sp.y][sp.x] = I.piece(sp.c, sp.s);
        ctx.score += sp.s === 'r' ? M.PTS.rainbow : sp.s === 'b' ? M.PTS.bomb : M.PTS.line;
      }
      g.score += ctx.score;
      if (steps) steps.push({t: 'clear', chain, cleared: ctx.cleared, fired: ctx.fired, hits: ctx.hits, born, score: ctx.score, board: M.snap(g), cream: creamCopy(g)});
      settle(g, steps);
    }
  }

  // Diễn một nước đã biết là hợp lệ lên g. steps = null khi chỉ cần kết quả (bộ giải).
  function play(g, a, b, steps) {
    g.rs = 1;
    I.swapCells(g, a, b);
    if (I.isCombo(g.cells[a[1]][a[0]], g.cells[b[1]][b[0]])) {
      const ctx = I.newCtx();
      I.combo(g, a, b, ctx);
      g.score += ctx.score;
      if (steps) steps.push({t: 'clear', chain: 1, combo: true, cleared: ctx.cleared, fired: ctx.fired, hits: ctx.hits, born: [], score: ctx.score, board: M.snap(g), cream: creamCopy(g)});
      settle(g, steps);
      cascade(g, steps, null);
    } else cascade(g, steps, [b, a]);
  }

  /* ---------- nước đi ---------- */
  function legalMoves(g) {
    const out = [];
    for (let y = 0; y < g.H; y++) for (let x = 0; x < g.W; x++) {
      if (!g.cells[y][x]) continue;
      for (const b of [[x + 1, y], [x, y + 1]]) {
        const a = [x, y];
        if (!I.trySwapValid(g, a, b)) continue;
        out.push({a, b});
        const ca = g.cells[y][x], cb = g.cells[b[1]][b[0]];
        if (I.isCombo(ca, cb)) out.push({a: b, b: a});
      }
    }
    return out;
  }

  function swap(g, a, b) {
    if (g.over) return {ok: false, reason: 'over'};
    if (!I.trySwapValid(g, a, b)) return {ok: false, reason: 'invalid'};
    g.history.push(JSON.stringify({cells: g.cells, moves: g.moves, movesUsed: g.movesUsed, score: g.score, collected: g.collected}));
    g.moves--; g.movesUsed++;
    const steps = [{t: 'swap', a, b}];
    play(g, a, b, steps);
    const n = left(g);
    if (!n) { g.over = g.won = true; steps.push({t: 'win', score: g.score}); }
    else {
      const stuck = !legalMoves(g).length;
      if (stuck || g.moves <= 0) { g.over = true; steps.push({t: 'lose', reason: stuck ? 'stuck' : 'moves', left: n, score: g.score}); }
    }
    return {ok: true, steps};
  }

  const canUndo = g => g.history.length > 0;

  function undo(g) {
    if (!canUndo(g)) return false;
    Object.assign(g, JSON.parse(g.history.pop()));
    g.over = g.won = false;
    return true;
  }

  function restart(g) {
    if (!canUndo(g)) return false;
    g.history.length = 1;
    return undo(g);
  }

  /* ---------- bộ giải: thử hết mọi nước, nhớ trạng thái đã xét ---------- */
  const SP = {'': 0, h: 1, v: 2, b: 3, r: 4};
  function key(g) {
    let s = '';
    for (let y = 0; y < g.H; y++) for (let x = 0; x < g.W; x++) {
      const c = g.cells[y][x];
      s += c ? String.fromCharCode(48 + (c.c + 1) * 5 + SP[c.s]) : '.';
    }
    return s;
  }

  // Chắc chắn vô nghiệm: không còn viên đặc biệt, không màu nào đủ 4 viên để sinh ra nó, mà có màu chỉ còn 1–2 viên.
  function hopeless(g) {
    const n = [0, 0, 0, 0, 0, 0];
    for (const r of g.cells) for (const c of r) if (c) { if (c.s) return false; n[c.c]++; }
    let few = false;
    for (const v of n) { if (v >= 4) return false; if (v === 1 || v === 2) few = true; }
    return few;
  }

  const newSearch = limit => ({limit: limit || Infinity, nodes: 0, cut: false, fail: new Map()});

  // Tìm lời giải dài không quá depth nước (không nhất thiết ngắn nhất).
  function dfs(g, depth, st) {
    if (!left(g)) return [];
    if (depth <= 0 || hopeless(g)) return null;
    const k = key(g);
    if (st.fail.get(k) >= depth) return null;
    const cells = g.cells, score = g.score, collected = g.collected;
    for (const m of legalMoves(g)) {
      if (++st.nodes > st.limit) { st.cut = true; return null; }
      g.cells = copyCells(cells); g.collected = {};
      play(g, m.a, m.b, null);
      const rest = dfs(g, depth - 1, st);
      g.cells = cells; g.score = score; g.collected = collected;
      if (rest) { rest.unshift(m); return rest; }
      if (st.cut) return null;
    }
    st.fail.set(k, depth);
    return null;
  }

  function solve(g, depth, st) {
    st = st || newSearch();
    for (let d = 0; d <= depth; d++) {          // sâu dần: lời giải trả về là ngắn nhất
      const r = dfs(g, d, st);
      if (r) return r;
      if (st.cut) break;
    }
    return null;
  }

  // Trạng thái này có nằm trên đường lời giải lưu sẵn không → nước kế tiếp.
  function onPath(g) {
    const sol = g.lv.sol;
    if (!sol) return null;
    const want = key(g), t = newGame(g.lv);
    for (let i = 0; i < sol.length; i++) {
      const [ax, ay, bx, by] = sol[i];
      if (key(t) === want) return sol.length - i <= g.moves ? {a: [ax, ay], b: [bx, by]} : null;
      play(t, [ax, ay], [bx, by], null);
    }
    return null;
  }

  function hint(g, opt) {
    if (g.over || !left(g)) return null;
    const p = onPath(g);
    if (p) return p;
    const r = dfs(g, g.moves, newSearch(opt && opt.limit));
    return r && r.length ? r[0] : null;
  }

  return {SIZE, newGame, swap, undo, canUndo, restart, hint, left, legalMoves, solve, newSearch,
    _internal: {play, key, copyCells}};
});
