/* LUMA BLOCKS — bot đấu (thuần logic, chạy được trong Node). Bot chỉ nhìn bàn CỦA MÌNH (không biết bàn người chơi, không biết khối sắp tới
 * của đối thủ), chọn chỗ đặt khối theo điểm số bàn cờ (độ cao, lỗ hổng, độ gồ ghề, số hàng xóa), rồi thao tác từng bước như người: xoay, dời, thả.
 * Ba mức: Dễ (chậm, hay chọn sai), Vừa, Khó (nhanh, hầu như không sai). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./tetris.js'));
  else root.BLOCKS_BOT = factory(root.BLOCKS_CORE);
})(this, function (B) {
  'use strict';
  const LEVELS = [
    {name: 'Dễ', think: .9, step: .16, miss: .3, holeW: .18},
    {name: 'Vừa', think: .45, step: .09, miss: .1, holeW: .36},
    {name: 'Khó', think: .18, step: .045, miss: .01, holeW: .5}
  ];

  function evaluate(board, lv) {
    const R = B.TOTAL, C = B.COLS;
    let lines = 0;
    const rows = board.filter(r => { if (r.every(Boolean)) { lines++; return false; } return true; });
    while (rows.length < R) rows.unshift(new Array(C).fill(0));
    let agg = 0, holes = 0, bump = 0, prev = -1, maxH = 0;
    for (let x = 0; x < C; x++) {
      let h = 0, seen = false;
      for (let y = 0; y < R; y++) {
        if (rows[y][x]) { if (!seen) { seen = true; h = R - y; } } else if (seen) holes++;
      }
      agg += h; maxH = Math.max(maxH, h);
      if (prev >= 0) bump += Math.abs(h - prev);
      prev = h;
    }
    return -0.51 * agg + 0.76 * lines + (lines === 4 && maxH < 12 ? .9 : 0) - lv.holeW * 2 * holes - 0.18 * bump - (maxH > 14 ? (maxH - 14) * .8 : 0);
  }

  /* Mọi chỗ đặt khả dĩ cho khối hiện tại: {rot, x, score}, tốt nhất trước. */
  function plan(g, lv) {
    const p = g.piece, out = [];
    const rots = p.kind === 'O' ? [0] : [0, 1, 2, 3];
    for (const rot of rots) {
      for (let x = -2; x < B.COLS; x++) {
        if (B.collides(g.board, p.kind, rot, x, p.y)) continue;
        let y = p.y;
        while (!B.collides(g.board, p.kind, rot, x, y + 1)) y++;
        const b = g.board.map(r => r.slice());
        for (const [cx, cy] of B.SHAPES[p.kind][rot]) b[y + cy][x + cx] = 1;
        out.push({rot, x, score: evaluate(b, lv)});
      }
    }
    return out.sort((a, b) => b.score - a.score);
  }

  function create(level, rng) {
    const lv = LEVELS[Math.max(0, Math.min(2, level | 0))], rnd = rng || Math.random;
    let key = '', target = null, wait = 0;
    return {
      level: lv, name: lv.name,
      /* gọi mỗi khung hình SAU B.tick; thao tác trên g của chính bot */
      update(g, dt) {
        if (g.over || g.clearing || !g.piece) return;
        const k = g.stats.pieces + g.piece.kind;
        if (k !== key) {
          key = k; wait = lv.think * (.8 + rnd() * .4);
          const opts = plan(g, lv);
          target = !opts.length ? null : rnd() < lv.miss ? opts[Math.min(opts.length - 1, Math.floor(rnd() * Math.min(5, opts.length)))] : opts[0];
          return;
        }
        wait -= dt;
        if (wait > 0) return;
        wait = lv.step;
        const p = g.piece;
        if (!target) { B.hardDrop(g); return; }
        if (p.rot !== target.rot) { if (!B.rotate(g, 1)) B.hardDrop(g); return; }
        if (p.x < target.x) { if (!B.moveH(g, 1)) B.hardDrop(g); return; }
        if (p.x > target.x) { if (!B.moveH(g, -1)) B.hardDrop(g); return; }
        B.hardDrop(g);
      }
    };
  }
  return {LEVELS, create, plan, evaluate};
});
