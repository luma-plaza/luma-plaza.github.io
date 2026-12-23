/* LUMA BONBON — chế độ "Giờ vàng" (thuần logic, không chạm DOM). Bọc quanh match3.js, không đổi luật ghép.
 * Có DAU ms để nghĩ. Đồng hồ CHỈ chạy lúc bàn yên (phần vẽ gọi tru), kẹo đang nổ thì dừng. Tạo viên đặc biệt được cộng giây, cả ván cộng nhiều nhất THEM_MAX.
 * Hết giờ (het): mọi viên đặc biệt còn trên bàn tự nổ, rồi tính Vàng theo điểm. Không đếm lượt, không có Nước cứu.
 * Ván là g của match3 thêm g.gio = {con: ms còn lại, them: ms đã được cộng}. Bước 'clear' có viên đặc biệt mới kèm giay (ms được cộng). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./match3.js'));
  else root.BONBON_GIO = factory(root.BONBON_CORE);
})(this, function (M) {
  'use strict';
  const I = M._internal, clone = M.clone;
  const DAU = 60000, THEM = {h: 2000, v: 2000, b: 3000, r: 5000}, THEM_MAX = 30000, MAU = 5, LUOT = 9999, MO = 5;
  const MOC = [10000, 20000, 30000, 45000];            // mốc điểm trả 1, 2, 3, 4 Vàng; cân bằng tools/mo-phong-che-do.js

  const level = () => ({id: 'GIO', map: Array(8).fill('........'), colors: MAU, moves: LUOT, goals: {score: 1e12}, stars: [1e12, 1e12, 1e12]});
  function newGame(seed) { const g = M.newGame(level(), seed); g.gio = {con: DAU, them: 0}; g.undoLeft = 0; return g; }

  function swap(g, a, b) {
    if (g.gio.con <= 0) return {ok: false, reason: 'over'};
    const r = M.swap(g, a, b); if (!r.ok) return r; g.undo = null;
    for (const s of r.steps) if (s.t === 'clear' && s.born.length) {
      const n = Math.min(THEM_MAX - g.gio.them, s.born.reduce((t, c) => t + THEM[c.s], 0)); if (n > 0) { s.giay = n; g.gio.them += n; g.gio.con += n; }
    }
    return r;
  }
  // bớt ms lúc người chơi đang nghĩ; true = vừa hết giờ, phải gọi het
  function tru(g, ms) { if (g.over || !(ms > 0)) return false; g.gio.con = Math.max(0, g.gio.con - ms); return g.gio.con <= 0; }
  function het(g) {
    if (g.over) return []; const steps = []; g.gio.con = 0; g.moves = 0; I.bonusRain(g, steps); g.over = true; steps.push({t: 'lose', score: g.score});
    return steps;
  }

  function pack(g) { const o = M.packGame(g); o.gio = clone(g.gio); return o; }
  function load(o) {
    try {
      const n = (v, m) => typeof v === 'number' && v >= 0 && v <= m, t = o && o.gio;
      if (!o || o.v !== 1 || o.id !== 'GIO' || !t || !n(t.them, THEM_MAX) || !n(t.con, DAU + t.them) || t.con <= 0) return null;
      const g = newGame(1); if (!I.stateOk(g, o, 1)) return null;
      I.PLAY.forEach(k => { g[k] = clone(o[k]); }); g.gio = {con: t.con, them: t.them};
      return M.findGroups(g).length || !M.findMove(g) ? null : g;
    } catch (e) { return null; }
  }

  const vang = diem => MOC.filter(m => diem >= m).length;
  function chuan(s) { const o = s && typeof s === 'object' ? s : {}, so = v => Math.max(0, Math.min(1e9, Math.floor(+v || 0))); return {best: so(o.best), n: so(o.n)}; }
  // save.gio = {best: kỷ lục điểm, n: số ván}; Vàng trả mỗi ván, chung trần ngày của Bonbon
  function nhan(save, g, day) {
    if (save.day !== day) { save.day = day; save.goldToday = 0; }
    const t = save.gio = chuan(save.gio), v = vang(g.score), gold = Math.max(0, Math.min(v, M.DAILY_GOLD_CAP - save.goldToday)), kyLuc = g.score > t.best;
    save.goldToday += gold; t.best = Math.max(t.best, g.score); t.n++; if (v) save.wins = (save.wins || 0) + 1;
    return {gold, v, kyLuc, best: t.best};
  }
  const open = (save, levels) => !!save.levels[levels[MO - 1].id];
  return {DAU, THEM, THEM_MAX, MOC, MO, level, newGame, swap, tru, het, pack, load, chuan, vang, nhan, open};
});
