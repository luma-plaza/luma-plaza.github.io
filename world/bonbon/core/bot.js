/* LUMA BONBON — bot chơi thử để kiểm độ khó màn (chạy trong Node, không chạm DOM).
 * Bot nhìn một nước (không nhìn trước cascade), chấm điểm từng nước hợp lệ theo mục tiêu màn:
 * số viên phá, viên đặc biệt sinh ra, kết hợp đặc biệt, lớp kem bên dưới, màu cần thu, chướng ngại cạnh bên, hạt cacao rơi xuống.
 * skill 0..1: xác suất chọn nước tốt nhất; còn lại chọn ngẫu nhiên trong vài nước tốt (giống người chơi bình thường). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./match3.js'));
  else root.BONBON_BOT = factory(root.BONBON_CORE);
})(this, function (M) {
  'use strict';
  const I = M._internal;
  const swapCells = (g, a, b) => { const t = g.cells[a[1]][a[0]]; g.cells[a[1]][a[0]] = g.cells[b[1]][b[0]]; g.cells[b[1]][b[0]] = t; };

  function rng(seed) { let s = (seed >>> 0) || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function moves(g) {
    const out = [];
    for (let y = 0; y < g.H; y++) for (let x = 0; x < g.W; x++) for (const b of [[x + 1, y], [x, y + 1]]) if (I.trySwapValid(g, [x, y], b)) out.push({a: [x, y], b});
    return out;
  }

  function value(g, m) {
    const G = g.lv.goals || {}, ca = g.cells[m.a[1]][m.a[0]], cb = g.cells[m.b[1]][m.b[0]];
    if (I.isCombo(ca, cb)) {
      const both = ca.s && cb.s;
      return both ? 120 : 70;
    }
    swapCells(g, m.a, m.b);
    const groups = M.findGroups(g);
    let v = 0;
    const want = G.collect || {};
    for (const gr of groups) {
      v += gr.cells.length;
      const sp = M.classify(g, gr, [m.b, m.a]);
      if (sp) v += sp.s === 'r' ? 40 : sp.s === 'b' ? 18 : 12;
      for (const [x, y] of gr.cells) {
        const c = g.cells[y][x];
        if (c && c.s) v += 10;                                  // kích nổ viên đặc biệt có sẵn
        if (G.cream && g.cream[y][x]) v += 6 * g.cream[y][x];
        if (want[gr.color] && (g.collected[gr.color] || 0) < want[gr.color]) v += 3;
        if (c && c.i) v += 4;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const o = g.cells[y + dy] && g.cells[y + dy][x + dx];
          if (o && (o.k === 'box' || o.k === 'choc' || o.k === 'quy')) v += 4;
          if (o && o.k === 'hu' && o.c === gr.color) v += 9;
        }
        if (G.drops) for (let j = y - 1; j >= 0; j--) { const o = g.cells[j][x]; if (o && o.k === 'd') { v += 5 + (g.H - j); break; } }
      }
    }
    // ghép ở thấp làm bàn đảo nhiều hơn (nhiều cascade): thưởng nhẹ
    const low = groups.reduce((s, gr) => s + gr.cells.reduce((t, c) => t + c[1], 0) / gr.cells.length, 0);
    v += low * .15;
    swapCells(g, m.a, m.b);
    return v;
  }

  function choose(g, skill, r) {
    const ms = moves(g);
    if (!ms.length) return null;
    ms.forEach(m => { m.v = value(g, m); });
    ms.sort((p, q) => q.v - p.v);
    if (r() < skill) return ms[0];
    return ms[Math.floor(r() * Math.min(4, ms.length))];
  }

  // Chơi trọn một ván. Trả {won, score, stars, movesLeft}.
  function playGame(level, seed, skill) {
    const g = M.newGame(level, seed), r = rng(seed ^ 0x9e3779b9);
    for (let guard = 0; guard < 400 && !g.over; guard++) {
      const m = choose(g, skill === undefined ? .75 : skill, r);
      if (!m) break;
      M.swap(g, m.a, m.b);
    }
    return {won: g.won, score: g.score, stars: g.stars, movesLeft: g.won ? g.movesLeftAtWin : 0};
  }

  // Tỉ lệ thắng trên n ván (hạt giống cố định → kết quả lặp lại được).
  function winRate(level, n, skill, base) {
    let w = 0; const scores = [];
    for (let i = 0; i < n; i++) { const res = playGame(level, (base || 1) + i * 7919, skill); if (res.won) w++; scores.push(res.score); }
    scores.sort((a, b) => a - b);
    return {rate: w / n, scores};
  }

  return {choose, playGame, winRate, moves};
});
