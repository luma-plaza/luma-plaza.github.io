/* LUMA BONBON — chế độ "Đấu đầu bếp" (thuần logic, không chạm DOM). Bọc quanh match3.js, không đổi luật ghép.
 * Người chơi (phe 0) và máy (phe 1) thay phiên đi trên CÙNG một bàn, mỗi bên LUOT nước, người chơi đi trước. Điểm của nước nào vào người đi nước đó.
 * Hết nước: điểm cao hơn thì thắng, bằng điểm tính người chơi thắng. Không có Nước cứu.
 * Ván là g của match3 thêm g.dau = {muc: 0 dễ | 1 vừa | 2 khó, diem: [người, máy]}. Lượt của ai suy ra từ số nước đã đi (phe).
 * Máy không biết kẹo sắp rơi: mức khó tính thử bằng hạt giống GIẢ, không dùng g.rs. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./match3.js'), require('./bot.js'));
  else root.BONBON_DAU = factory(root.BONBON_CORE, root.BONBON_BOT);
})(this, function (M, B) {
  'use strict';
  const I = M._internal, clone = M.clone;
  const LUOT = 12, MAU = 5, MO = 5;                    // mở sau khi qua màn 5
  const VANG = [2, 3, 5], VANG_THUA = 1, TRAN = 5;     // thắng Dễ/Vừa/Khó, thua, số trận có thưởng mỗi ngày (bằng Đấu bot của Blocks)

  const level = muc => ({id: 'DAU', dau: muc, map: Array(8).fill('........'), colors: MAU, moves: LUOT * 2, goals: {score: 1e12}, stars: [1e12, 1e12, 1e12]});
  function newGame(muc, seed) {
    const g = M.newGame(level(muc), seed);
    g.dau = {muc, diem: [0, 0]}; g.undoLeft = 0;
    return g;
  }
  const phe = g => g.movesUsed % 2;                    // ai đi nước kế
  const con = (g, p) => Math.ceil((g.moves - (p === phe(g) ? 0 : 1)) / 2);      // số nước còn lại của phe p
  const thang = g => g.over && g.dau.diem[0] >= g.dau.diem[1];

  function swap(g, a, b) {
    const p = phe(g), cu = g.score, r = M.swap(g, a, b);
    if (!r.ok) return r;
    g.undo = null; g.dau.diem[p] += g.score - cu;
    return {ok: true, steps: r.steps, phe: p};
  }

  /* ---------- máy ----------
   * Dễ: hay chọn nước thường. Vừa: nhìn nước ăn nhiều nhất. Khó: gần nửa số nước tính thử từng nước với vài cách rơi giả định, trừ đi nước ngon để lại cho người chơi. */
  const giaHat = (g, j) => (Math.imul(g.movesUsed + 1, 2654435761) ^ Math.imul(j + 1, 40503) ^ (g.score | 0)) >>> 0 || 1;
  function thu(g, m, hat) {                            // điểm nước m ăn được nếu kẹo rơi theo hạt giống giả
    const h = {lv: g.lv, W: g.W, H: g.H, mask: g.mask}; for (const k of Object.keys(g)) if (!(k in h) && k !== 'undo' && k !== 'dau') h[k] = clone(g[k]);
    h.rs = hat; h.undo = null; const cu = h.score; return M.swap(h, m.a, m.b).ok ? {h, d: h.score - cu} : null;
  }
  function chonMay(g) {
    let s = giaHat(g, 99); const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    const muc = g.dau.muc, ds = B.moves(g); if (!ds.length) return null;
    if (muc === 0) return r() < .6 ? ds[Math.floor(r() * ds.length)] : B.choose(g, .2, r);
    if (muc === 1 || r() < .55) return B.choose(g, muc === 1 ? .6 : .85, r);
    const cuoi = g.moves <= 1; let tot = null;
    for (const m of ds) {
      let v = 0; const N = 3;
      for (let j = 0; j < N; j++) {
        const t = thu(g, m, giaHat(g, j)); if (!t) { v = -1e9; break; }
        v += t.d; if (!cuoi && !t.h.over) { let hon = 0; for (const q of B.moves(t.h)) { const u = uoc(t.h, q); if (u > hon) hon = u; } v -= hon * .6; }
      }
      if (!tot || v > tot.v) tot = {a: m.a, b: m.b, v};
    }
    return tot;
  }
  // ước lượng nhanh điểm một nước (không tính nổ dây chuyền), đủ để biết nước đó có ngon không
  function uoc(g, q) {
    const a = g.cells[q.a[1]][q.a[0]], b = g.cells[q.b[1]][q.b[0]]; if (I.isCombo(a, b)) return a.s && b.s ? 2200 : 1200;
    I.swapCells(g, q.a, q.b); let v = 0;
    for (const gr of M.findGroups(g)) { v += gr.cells.length * M.PTS.piece; for (const [x, y] of gr.cells) { const c = g.cells[y][x]; if (c && c.s) v += c.s === 'b' ? 450 : 330; } if (gr.cells.length > 3) v += 100; }
    I.swapCells(g, q.a, q.b); return v;
  }

  /* ---------- lưu ván dở ---------- */
  function pack(g) { const o = M.packGame(g); o.dau = clone(g.dau); return o; }
  function load(o) {
    try {
      const n = v => Number.isInteger(v) && v >= 0, d = o && o.dau;
      if (!o || o.v !== 1 || o.id !== 'DAU' || !d || ![0, 1, 2].includes(d.muc) || !Array.isArray(d.diem) || d.diem.length !== 2 || !d.diem.every(n) || d.diem[0] + d.diem[1] !== o.score) return null;
      const g = newGame(d.muc, 1); if (!I.stateOk(g, o, 1)) return null;
      I.PLAY.forEach(k => { g[k] = clone(o[k]); }); g.dau.diem = d.diem.slice();
      return M.findGroups(g).length || !M.findMove(g) ? null : g;
    } catch (e) { return null; }
  }

  /* ---------- Vàng (nằm trong bản lưu của Bonbon, chung trần ngày) ----------
   * save.dau = {day, tran: số trận đã có thưởng hôm nay, w: [thắng dễ, vừa, khó], l: [thua…], muc: mức chọn gần nhất} */
  function chuan(s) {
    const o = s && typeof s === 'object' ? s : {}, so = v => Math.max(0, Math.min(1e9, Math.floor(+v || 0))), ba = a => [0, 1, 2].map(i => so(Array.isArray(a) ? a[i] : 0));
    return {day: typeof o.day === 'string' ? o.day : '', tran: Math.min(TRAN, so(o.tran)), w: ba(o.w), l: ba(o.l), muc: Math.min(2, so(o.muc))};
  }
  const conTran = (save, day) => { const t = chuan(save.dau); return t.day === day ? TRAN - t.tran : TRAN; };
  function nhan(save, g, day) {
    if (save.day !== day) { save.day = day; save.goldToday = 0; }
    const t = save.dau = chuan(save.dau); if (t.day !== day) { t.day = day; t.tran = 0; }
    const w = thang(g), muc = g.dau.muc, duoc = t.tran < TRAN, gold = duoc ? Math.max(0, Math.min(w ? VANG[muc] : VANG_THUA, M.DAILY_GOLD_CAP - save.goldToday)) : 0;
    if (gold) t.tran++; save.goldToday += gold; (w ? t.w : t.l)[muc]++; t.muc = muc; if (w) save.wins = (save.wins || 0) + 1;
    return {gold, w, con: TRAN - t.tran, het: !duoc};
  }
  const open = (save, levels) => !!save.levels[levels[MO - 1].id];

  return {LUOT, MO, VANG, VANG_THUA, TRAN, level, newGame, phe, con, thang, swap, chonMay, pack, load, chuan, conTran, nhan, open};
});
