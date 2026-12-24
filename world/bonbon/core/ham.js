/* LUMA BONBON — chế độ "Hầm sô-cô-la" (thuần logic, không chạm DOM). Bọc quanh match3.js, không đổi luật ghép.
 * Nửa dưới bàn là lớp sô-cô-la (ở đây không lan) lẫn hộp quà. Khi chỉ còn GIU hàng cuối có vật cản thì hầm sụt: các hàng trên trôi mất,
 * hàng mới hiện ra từ dưới. Mỗi hàng là 1 mét, càng sâu càng nhiều vật cản. Mỗi mét được thêm 1 lượt, mở một hộp quà được thêm QUA lượt. Hết lượt là dừng.
 * Ván là g của match3 thêm g.ham = {sau: mét đã đào, them: lượt đã được thưởng}.
 * swap trả thêm {t:'dao', k: số hàng sụt, sau, luot, board, cream}; bước 'clear' mở được hộp kèm qua (lượt được thưởng). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./match3.js'));
  else root.BONBON_HAM = factory(root.BONBON_CORE);
})(this, function (M) {
  'use strict';
  const I = M._internal, clone = M.clone;
  const W = 8, H = 8, DAT = 4, GIU = 3, LUOT = 24, QUA = 2, MAU = 5, MO = 5;       // DAT: số hàng đất lúc đầu và sau mỗi lần sụt
  const MOC = [3, 6, 9, 13, 18, 25];                  // mốc mét trả 1–6 Vàng; cân bằng tools/mo-phong-che-do.js

  // hàng đất ở độ sâu d: tỉ lệ vật cản tăng dần, từ 12 m có hộp hai lớp và kẹo đóng băng
  const day = d => Math.min(.92, .35 + d * .03), hop2 = d => d < 12 ? 0 : Math.min(.6, (d - 12) * .03 + .15), bang = d => d < 12 ? 0 : Math.min(.5, (d - 12) * .02 + .12);
  function hangDat(g, y, d) {
    const u = () => I.rnd(g), r = []; for (let x = 0; x < W; x++) r.push(u() < day(d) ? {k: 'choc'} : {k: 'p', c: -1, s: '', i: u() < bang(d) ? 1 : 0});
    if (u() < .4) r[Math.floor(u() * W)] = {k: 'box', hp: u() < hop2(d) ? 2 : 1};
    if (r.every(c => c.k === 'p')) r[Math.floor(u() * W)] = {k: 'choc'};           // hàng nào cũng có việc để làm
    g.cells[y] = r;
  }
  function toMau(g, tu) {                              // tô màu các viên mới sao cho không tự thành hàng
    const la = (x, y, c) => { const o = g.cells[y] && g.cells[y][x]; return !!o && o.k === 'p' && o.c === c; };
    for (let y = tu; y < H; y++) for (let x = 0; x < W; x++) {
      const o = g.cells[y][x]; if (o.k !== 'p' || o.c !== -1 || o.s === 'r') continue; const ds = [];
      for (let c = 0; c < MAU; c++) if (!(la(x - 1, y, c) && la(x - 2, y, c)) && !(la(x + 1, y, c) && la(x + 2, y, c)) && !(la(x - 1, y, c) && la(x + 1, y, c)) && !(la(x, y - 1, c) && la(x, y - 2, c))) ds.push(c);
      o.c = ds[Math.floor(I.rnd(g) * ds.length)];
    }
  }
  const level = them => ({id: 'HAM', yen: 1, map: Array(H).fill('.'.repeat(W)), colors: MAU, moves: LUOT + (them || 0), goals: {score: 1e12}, stars: [1e12, 1e12, 1e12]});
  function newGame(seed) {
    const g = M.newGame(level(), seed); g.undoLeft = 0; g.ham = {sau: 0, them: 0};
    for (let y = H - DAT; y < H; y++) hangDat(g, y, y - (H - DAT)); toMau(g, H - DAT);
    if (!M.findMove(g)) M.shuffle(g, null);
    return g;
  }
  const can = c => !!c && (c.k === 'choc' || c.k === 'box');
  function sut(g) {                                    // số hàng được sụt lúc này
    let y = 0; while (y < H && !g.cells[y].some(can)) y++;
    return y < H - GIU ? 0 : y - (H - DAT);
  }
    function swap(g, a, b) {
    const r = M.swap(g, a, b); if (!r.ok) return r; g.undo = null;
    const steps = [], xao = r.steps.find(s => s.t === 'shuffle'), h = g.ham, them = n => { h.them += n; g.moves += n; g.lv.moves += n; };
    for (const s of r.steps) {
      if (s.t === 'lose' || s.t === 'shuffle') continue; steps.push(s);
      if (s.t !== 'clear') continue;
      const n = s.hits.filter(q => q.k === 'box' && !(s.board[q.y][q.x] && s.board[q.y][q.x].k === 'box')).length; if (n) { s.qua = n * QUA; them(s.qua); }
    }
    const k = sut(g);
    if (k > 0) {
      g.cells.splice(0, k); for (let i = 0; i < k; i++) { g.cells.push([]); hangDat(g, H - k + i, h.sau + DAT + i); }
      toMau(g, H - k); h.sau += k; const luot = k; them(luot);
      steps.push({t: 'dao', k, sau: h.sau, luot, board: M.snap(g), cream: clone(g.cream)});
    } else if (xao) steps.push(xao);
    if (g.moves > 0) { g.over = false; if (!M.findMove(g)) M.shuffle(g, steps); } else steps.push({t: 'lose', score: g.score});
    return {ok: true, steps};
  }

  function pack(g) { const o = M.packGame(g); o.ham = clone(g.ham); return o; }
  function load(o) {
    try {
      const n = (v, m) => Number.isInteger(v) && v >= 0 && v <= m, t = o && o.ham;
      if (!o || o.v !== 1 || o.id !== 'HAM' || !t || !n(t.sau, 9999) || !n(t.them, (t.sau + DAT + 1) * 6)) return null;
      const g = newGame(1); g.lv = level(t.them); if (!I.stateOk(g, o, 1)) return null;
      I.PLAY.forEach(k => { g[k] = clone(o[k]); }); g.ham = {sau: t.sau, them: t.them};
      return M.findGroups(g).length || !M.findMove(g) ? null : g;
    } catch (e) { return null; }
  }

  const vang = m => MOC.filter(x => m >= x).length;
  function chuan(s) { const o = s && typeof s === 'object' ? s : {}, so = v => Math.max(0, Math.min(1e9, Math.floor(+v || 0))); return {best: so(o.best), n: so(o.n)}; }
  // save.ham = {best: mét sâu nhất, n: số ván}; Vàng trả mỗi ván, chung trần ngày của Bonbon
  function nhan(save, g, day) {
    if (save.day !== day) { save.day = day; save.goldToday = 0; }
    const t = save.ham = chuan(save.ham), sau = g.ham.sau, v = vang(sau), gold = Math.max(0, Math.min(v, M.DAILY_GOLD_CAP - save.goldToday)), kyLuc = sau > t.best;
    save.goldToday += gold; t.best = Math.max(t.best, sau); t.n++; if (v) save.wins = (save.wins || 0) + 1;
    return {gold, v, kyLuc, best: t.best};
  }
  const open = (save, levels) => !!save.levels[levels[MO - 1].id];
  return {LUOT, QUA, MOC, MO, DAT, level, newGame, swap, pack, load, chuan, vang, nhan, open};
});
