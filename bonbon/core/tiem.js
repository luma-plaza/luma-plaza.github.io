/* LUMA BONBON — chế độ "Tiệm đông khách" (thuần logic, không chạm DOM). Bọc quanh match3.js, không đổi luật ghép.
 * Hai khách cùng lúc, mỗi người một đơn 1–2 món. Viên nổ và viên đặc biệt vừa làm ra được cộng vào đơn ĐANG CHỌN trước, đơn đó không cần thì sang đơn kia.
 * Giao xong đơn: thêm lượt, hết nước đi thì khách mới bước vào (phần nổ dư của nước đó không tính cho khách mới). Hết lượt là đóng cửa; kết quả = số khách.
 * Dãy khách theo ngày: cùng ngày ai cũng gặp cùng dãy đơn; bàn kẹo thì mỗi ván một khác.
 * Món trong đơn: {k, c?, n, d}  k: 'mau' viên màu c · 'xe' làm ra viên xé · 'no' viên nổ · 'cv' Cầu vồng · 'hop' kết hợp hai viên đặc biệt; n cần, d đã giao.
 * Ván là g của match3 thêm g.tiem = {ngay, so: khách đã phục vụ, toi: số thứ tự khách kế, chon: 0|1, don: [đơn, đơn], them: lượt đã được thưởng}.
 * swap trả thêm bước {t:'giao', i, don, luot} (chèn ngay sau bước nổ làm xong đơn) và {t:'khach', i, don, vat, board, cream}; mỗi bước 'clear' có giao: [{i, j, n}]. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./match3.js'));
  else root.BONBON_TIEM = factory(root.BONBON_CORE);
})(this, function (M) {
  'use strict';
  const I = M._internal, clone = M.clone;
  const LUOT = 20, MAU = 5, MOC = [5, 10, 16], TRA = [2, 3, 5], KHACH = 6;   // MOC: mốc khách trả TRA Vàng, mỗi mốc một lần mỗi ngày; ván không có mốc mới thì mỗi mốc đạt được trả 1
  const CO = {mot: 14, hai: 9, lon: 1.2, l1: 3, l2: 4};               // cỡ đơn một món, hai món, mỗi khách sau đơn lớn thêm bao nhiêu, lượt thưởng; cân bằng tools/mo-phong-tiem.js
  const MO = 5;                                                       // mở sau khi qua màn 5

  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  // khách thứ n (từ 0) của một ngày: {ai: hình khách 0–5, mon, luot: lượt được thưởng, vat: vật cản mang theo}
  function khach(ngay, n) {
    const r = {rs: hash('tiem-' + ngay + '-' + n) || 1}, u = () => I.rnd(r), tu = (a, b) => a + Math.floor(u() * (b - a + 1)); u();
    const mon = [], c = mauCua(ngay, n), lon = Math.floor(n * CO.lon);
    const dacBiet = n >= 3 && u() < Math.min(.75, .25 + n * .03), hai = !dacBiet && n >= 2 && u() < .6;
    if (dacBiet) {
      mon.push({k: 'mau', c, n: tu(CO.hai, CO.hai + 2) + lon});
      const x = u(); mon.push(n >= 10 && x < .2 ? {k: 'cv', n: 1} : n >= 7 && x < .45 ? {k: 'hop', n: 1} : x < .7 ? {k: 'xe', n: n >= 12 ? 2 : 1} : {k: 'no', n: 1});
    } else if (hai) mon.push({k: 'mau', c, n: tu(CO.hai, CO.hai + 2) + lon}, {k: 'mau', c: (c + tu(1, MAU - 1)) % MAU, n: tu(CO.hai, CO.hai + 2) + lon});
    else mon.push({k: 'mau', c, n: tu(CO.mot, CO.mot + 3) + Math.floor(lon * 1.5)});
    mon.forEach(m => { m.d = 0; });
    const vat = n >= 15 ? (u() < .5 ? 'hop' : 'bang') : '';
    return {ai: khachAi(ngay, n), mon, luot: mon.length > 1 ? CO.l2 : CO.l1, vat};
  }
  function mauCua(ngay, n) { let c = hash('mau-' + ngay) % MAU; for (let i = 1; i <= n; i++) c = (c + 1 + hash('mau-' + ngay + i) % (MAU - 1)) % MAU; return c; }      // khách liền nhau không bao giờ xin cùng màu chính
  function khachAi(ngay, n) { const g = hash('ai-' + ngay) % KHACH; return (g + n * 5 + Math.floor(n / KHACH) * 2) % KHACH; }   // sáu người lần lượt

  const level = (ngay, them) => ({id: 'TIEM', tiem: ngay, map: Array(8).fill('........'), colors: MAU, moves: LUOT + (them || 0), goals: {score: 1e12}, stars: [1e12, 1e12, 1e12]});
  function newGame(ngay, seed) {
    const g = M.newGame(level(ngay), seed);
    g.tiem = {ngay, so: 0, toi: 2, chon: 0, don: [khach(ngay, 0), khach(ngay, 1)], them: 0, undo: null};
    return g;
  }
  const xong = d => d.mon.every(m => m.d >= m.n);
  function chon(g, i) { if (g.over || (i !== 0 && i !== 1)) return false; g.tiem.chon = i; return true; }

  // cộng n đơn vị loại (k, c) vào đơn đang chọn trước rồi tới đơn kia; ghi lại phần nào vào đâu để phần vẽ cho kẹo bay
  function giao(t, k, c, n, ra) {
    for (const i of [t.chon, 1 - t.chon]) t.don[i].mon.forEach((m, j) => {
      if (n <= 0 || m.k !== k || (k === 'mau' && m.c !== c)) return;
      const x = Math.min(n, m.n - m.d); if (x <= 0) return; m.d += x; n -= x; ra.push({i, j, n: x});
    });
  }
  function dem(t, s) {
    const ra = [], mau = {};
    s.cleared.forEach((c, j) => { if (c.c >= 0 && !(s.combo && j < 2)) mau[c.c] = (mau[c.c] || 0) + 1; });
    for (const c in mau) giao(t, 'mau', +c, mau[c], ra);
    for (const b of s.born) giao(t, b.s === 'r' ? 'cv' : b.s === 'b' ? 'no' : 'xe', 0, 1, ra);
    if (s.combo && s.cleared[0].s && s.cleared[1].s) giao(t, 'hop', 0, 1, ra);
    return ra;
  }
  // khách khó mang vật cản: hai viên bị băng hoặc một hộp quà, đặt ở nửa trên để rơi xuống dần và không khóa đáy bàn
  function datVat(g, vat) {
    const ds = []; for (let y = 0; y < 5; y++) for (let x = 0; x < g.W; x++) { const c = g.cells[y][x]; if (c && c.k === 'p' && !c.s && !c.i) ds.push([x, y]); }
    let hop = 0; g.cells.forEach(r => r.forEach(c => { if (c && (c.k === 'box' || c.i)) hop++; })); if (hop >= 8) return false;
    for (let n = vat === 'hop' ? 1 : 2; n > 0 && ds.length; n--) { const [x, y] = ds.splice(Math.floor(I.rnd(g) * ds.length), 1)[0]; if (vat === 'hop') g.cells[y][x] = {k: 'box', hp: 1}; else g.cells[y][x].i = 1; }
    return true;
  }

  function swap(g, a, b) {
    const t = g.tiem, luu = JSON.stringify({so: t.so, toi: t.toi, chon: t.chon, don: t.don, them: t.them}), r = M.swap(g, a, b);
    if (!r.ok) return r;
    t.undo = luu; const steps = [], moi = [];
    for (const s of r.steps) {
      if (s.t === 'lose' || s.t === 'shuffle') continue;             // tính lại ở dưới, sau khi cộng lượt thưởng
      steps.push(s); if (s.t !== 'clear') continue;
      s.giao = dem(t, s);
      t.don.forEach((d, i) => {
        if (!xong(d) || moi.includes(i)) return; moi.push(i); t.so++; t.them += d.luot; g.moves += d.luot; g.lv.moves += d.luot;
        steps.push({t: 'giao', i, don: clone(d), luot: d.luot, so: t.so});
      });
    }
    if (g.moves > 0) {
      g.over = false;
      const cu = r.steps.find(s => s.t === 'shuffle'); if (cu) steps.push(cu);
      for (const i of moi) { const d = t.don[i] = khach(t.ngay, t.toi++); if (d.ai === t.don[1 - i].ai) d.ai = (d.ai + 1) % KHACH;      // không để một người đứng hai chỗ
        const vat = d.vat && datVat(g, d.vat) ? d.vat : ''; steps.push({t: 'khach', i, don: clone(d), vat, board: M.snap(g), cream: clone(g.cream)}); }
      if (moi.length === 1) t.chon = 1 - moi[0];                     // khách còn lại đợi lâu hơn: chọn sẵn đơn đó
      if (!M.findMove(g)) M.shuffle(g, steps);
    } else steps.push({t: 'lose', score: g.score});
    return {ok: true, steps};
  }

  const canRescue = M.canRescue;
  function undo(g) {
    const t = g.tiem, u = t.undo; if (!u || !M.undo(g)) return false;
    Object.assign(t, JSON.parse(u)); t.undo = null; g.lv.moves = LUOT + t.them; return true;
  }

  /* ---------- lưu ván dở ---------- */
  function pack(g) { const o = M.packGame(g); o.tiem = clone(g.tiem); return o; }
  // đơn chỉ tin phần ĐÃ GIAO, còn nội dung đơn dựng lại từ dãy khách của ngày
  function docTiem(o, ngay) {
    const n = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
    if (!o || o.ngay !== ngay && o.ngay !== undefined || !n(o.so, 0, 9999) || o.toi !== o.so + 2 || !n(o.chon, 0, 1) || !Array.isArray(o.don) || o.don.length !== 2) return null;
    let them = 0; const mo = []; for (let i = 0; i < o.toi; i++) mo.push(khach(ngay, i));
    const con = []; const don = o.don.map(d => { const j = mo.findIndex((k, x) => !con.includes(x) && JSON.stringify(k.mon.map(m => [m.k, m.c, m.n])) === JSON.stringify((d && d.mon || []).map(m => [m.k, m.c, m.n])) && n(d.ai, 0, KHACH - 1)); if (j < 0) return null; con.push(j);
      const k = mo[j]; for (let x = 0; x < k.mon.length; x++) { if (!n(d.mon[x].d, 0, k.mon[x].n)) return null; k.mon[x].d = d.mon[x].d; } k.ai = d.ai; return k; });
    if (don.some(d => !d)) return null; mo.forEach((k, i) => { if (!con.includes(i)) them += k.luot; });
    don.forEach(d => { if (xong(d)) them += d.luot; }); if (them !== o.them) return null;
    return {ngay, so: o.so, toi: o.toi, chon: o.chon, don, them, undo: null};
  }
  function load(o, ngay) {
    try {
      if (!o || o.v !== 1 || o.id !== 'TIEM' || !o.tiem || o.tiem.ngay !== ngay) return null;
      const t = docTiem(o.tiem, ngay); if (!t) return null;
      const g = M.newGame(level(ngay, t.them), 1), cho = o.moves === 0 && !!o.undo && o.undoLeft === 1;
      if (!I.stateOk(g, o, cho ? 0 : 1) || (o.undoLeft !== 0 && o.undoLeft !== 1)) return null;
      I.PLAY.forEach(k => { g[k] = clone(o[k]); }); g.undoLeft = o.undoLeft; g.undo = null; g.tiem = t;
      if (o.undo && o.tiem.undo) {
        const tu = docTiem(Object.assign({ngay}, JSON.parse(o.tiem.undo)), ngay); if (!tu || !I.stateOk({W: g.W, H: g.H, mask: g.mask, lv: level(ngay, tu.them)}, o.undo, 1)) return null;
        g.undo = JSON.stringify(Object.fromEntries(I.PLAY.map(k => [k, o.undo[k]]))); t.undo = JSON.stringify({so: tu.so, toi: tu.toi, chon: tu.chon, don: tu.don, them: tu.them});
      } else if (cho) return null;
      if (cho) { g.over = true; return g; }
      return M.findGroups(g).length || !M.findMove(g) ? null : g;
    } catch (e) { return null; }
  }

  /* ---------- Vàng, kỷ lục (nằm trong bản lưu của Bonbon, chung trần ngày) ----------
   * save.tiem = {day, moc: số mốc đã nhận hôm nay, best: kỷ lục cả đời, wk: tuần, wbest: kỷ lục tuần, n: số ván} */
  function chuan(s) {
    const o = s && typeof s === 'object' ? s : {}, so = (v, m) => Math.max(0, Math.min(m, Math.floor(+v || 0)));
    return {day: typeof o.day === 'string' ? o.day : '', moc: so(o.moc, MOC.length), best: so(o.best, 9999), wk: typeof o.wk === 'string' ? o.wk : '', wbest: so(o.wbest, 9999), n: so(o.n, 1e9)};
  }
  function tuan(day) { const d = new Date(day + 'T00:00:00Z'), k = (d.getUTCDay() + 6) % 7; return new Date(d - k * 864e5).toISOString().slice(0, 10); }
  function nhan(save, so, day) {
    if (save.day !== day) { save.day = day; save.goldToday = 0; }
    const t = save.tiem = chuan(save.tiem), wk = tuan(day); if (t.day !== day) { t.day = day; t.moc = 0; } if (t.wk !== wk) { t.wk = wk; t.wbest = 0; }
    const cu = t.moc; let v = 0; while (t.moc < MOC.length && so >= MOC[t.moc]) v += TRA[t.moc++];
    if (t.moc === cu) v = MOC.filter(m => so >= m).length;                       // hôm nay không còn mốc mới ở ván này
    const gold = Math.max(0, Math.min(v, M.DAILY_GOLD_CAP - save.goldToday)), kyLuc = so > t.best;
    save.goldToday += gold; t.best = Math.max(t.best, so); t.wbest = Math.max(t.wbest, so); t.n++; if (so >= MOC[0]) save.wins = (save.wins || 0) + 1;
    return {gold, so, best: t.best, kyLuc, moc: t.moc};
  }
  const open = (save, levels) => !!save.levels[levels[MO - 1].id];

  return {CO, LUOT, MOC, TRA, MO, KHACH, khach, level, newGame, chon, swap, undo, canRescue, pack, load, chuan, tuan, nhan, open, xong};
});
