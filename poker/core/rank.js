/* LUMA CARD — luật hệ Rank (thuần logic, dùng chung cho trình duyệt, máy chủ và Node). Kế hoạch: docs/KE-HOACH-RANK.md
 * 20 rank, 1 cao nhất. Mỗi rank mỗi tuần một bảng, ít nhất BOARD người (thiếu người thật thì người máy lấp).
 * Hết tuần: 20% đầu lên, 30% cuối tụt, còn lại giữ; top 10 nhận Chip và Vàng.
 * "Rank" = 1–20. "Hạng" = vị trí trong bảng. Tuần từ 00:00 thứ Hai giờ Việt Nam, mã tuần = ngày thứ Hai (yyyy-mm-dd).
 *
 * Trạng thái một người (st): {r rank, wk tuần, p điểm, n số ván trong tuần, d ngày, dn số ván hôm nay, od điểm cộng ở bàn mời bạn hôm nay, idle số tuần nghỉ liền, best rank cao nhất, fw 1 = đã có một tuần đủ ván}
 * Lượt ghi điểm (e): {t lúc nào, m: 'h' ván | 's' giải | 'o' ván ở bàn online, b: lãi lỗ tính theo big blind ('s': theo số lần phí vào), c: bậc phòng 0–4, n: số ván của giải, x: 1 nếu hết giờ tự bỏ, o: 1 nếu là giải ở bàn online} */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./names.js'));
  else root.LP_RANK = factory(root.LP_NAMES);
})(typeof self !== 'undefined' ? self : this, function (NAMES) {
  'use strict';
  var MAX = 20, BOARD = 50, UP = .2, DOWN = .3, TOP = 10, MIN_HANDS = 30, BASE = 1000, JUMP_FROM = 11, JUMP_TOP = 3;
  var CAP = 50, DAY_HANDS = 150, SNG_MUL = 10, SNG_CAP = 100, SNG_LOSS = 10, ONLINE_DAY = 50;
  var SEASON0 = '2026-12-28';                  // tuần đầu tính lên, tụt, thưởng. Trước đó là tuần chạy thử: chơi có điểm nhưng không chốt
  var DAY = 864e5, TZ = 7 * 3600e3;
  var TIERS = [{ k: 'dong', name: 'Đồng' }, { k: 'bac', name: 'Bạc' }, { k: 'vang', name: 'Vàng' }, { k: 'bachkim', name: 'Bạch kim' }, { k: 'kimcuong', name: 'Kim cương' }];
  var CHIPS = [3000000, 2350000, 1850000, 1450000, 1150000, 890000, 700000, 550000, 430000, 340000, 265000, 210000, 165000, 130000, 100000, 79000, 62000, 49000, 38000, 30000];
  var GOLD = [120, 102, 86, 73, 62, 52, 44, 37, 35, 33, 31, 29, 27, 25, 23, 21, 19, 17, 16, 15], GOLD_MIN = 3;   // rank 20–9 nâng 22/12 cho người mới thấy đáng công; ai trong top 10 cũng được ít nhất GOLD_MIN
  var GOLD_CHIPS = 3000;   // trùng GOLD_CHIPS ở economy.js
  var SHARE = [1, .7, .5, .35, .3, .25, .2, .16, .13, .1];
  var OLD = [20, 18, 16, 14, 12];              // hạng cũ Đồng → Kim cương

  var clampR = function (r) { r = Math.floor(Number(r)); return r >= 1 && r <= MAX ? r : MAX; };
  var r1 = function (x) { return Math.round(x * 10) / 10; };
  var clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
  function iso(dayNo) { return new Date(dayNo * DAY).toISOString().slice(0, 10); }
  function dayNo(now) { return Math.floor((now + TZ) / DAY); }
  function day(now) { return iso(dayNo(now)); }
  function week(now) { var d = dayNo(now); return iso(d - (d + 3) % 7); }
  function weekStart(wk) { return Date.parse(wk + 'T00:00:00Z') - TZ; }
  function weekEnd(wk) { return weekStart(wk) + 7 * DAY; }
  function addWeek(wk, n) { return iso(Date.parse(wk + 'T00:00:00Z') / DAY + 7 * n); }
  function frac(wk, now) { return clamp((now - weekStart(wk)) / (7 * DAY), 0, 1); }

  function tier(r) { return Math.floor((MAX - clampR(r)) / 4); }          // 0 Đồng … 4 Kim cương
  function sub(r) { return (MAX - clampR(r)) % 4; }                        // 0 thấp nhất trong bậc … 3 cao nhất
  function minRoom(r) { return r >= 13 ? 0 : r >= 7 ? 1 : r >= 3 ? 2 : 3; }

  function fresh(r, now) { r = clampR(r); return { r: r, wk: week(now), p: BASE, n: 0, d: day(now), dn: 0, od: 0, idle: 0, best: r }; }
  // cộng một lượt vào st, trả số điểm thay đổi
  function score(st, e) {
    var d = day(e.t); if (st.d !== d) { st.d = d; st.dn = 0; st.od = 0; }
    var b = Number(e.b); if (!isFinite(b)) b = 0;
    var hands = e.m === 's' ? clamp(Math.floor(e.n) || 1, 1, 200) : 1;
    var g = e.m === 's' ? clamp(b * SNG_MUL, -SNG_LOSS, SNG_CAP) : (e.x ? 0 : 1) + clamp(b, -CAP, CAP);
    if (g > 0 && (e.c | 0) < minRoom(st.r)) g /= 2;
    if (st.dn >= DAY_HANDS) g = 0;                                             // đủ ván trong ngày: không tính cả thắng lẫn thua (Sếp chốt 22/12)
    if (g > 0 && (e.m === 'o' || e.o)) { g = Math.min(g, Math.max(0, ONLINE_DAY - st.od)); st.od = r1(st.od + g); }
    var p0 = st.p; st.p = Math.max(0, r1(st.p + g)); st.n += hands; st.dn += hands;
    return r1(st.p - p0);
  }

  function cut(n) { return { up: Math.round(n * UP), down: Math.round(n * DOWN) }; }
  // vùng của một hạng trong bảng n người: 1 lên, 0 giữ, -1 tụt
  function zone(r, pos, n) { var c = cut(n); return pos <= c.up && r > 1 ? 1 : pos > n - c.down && r < MAX ? -1 : 0; }
  function next(r, pos, n) { var z = zone(r, pos, n); return z > 0 ? r - (r >= JUMP_FROM && pos <= JUMP_TOP ? 2 : 1) : z < 0 ? r + 1 : r; }
  function reward(r, pos) {
    if (!(pos >= 1 && pos <= TOP)) return null;
    var k = SHARE[pos - 1], c = CHIPS[clampR(r) - 1] * k, u = Math.pow(10, Math.max(2, Math.floor(Math.log(c + .5) / Math.LN10) - 1));
    return { chips: Math.round(c / u) * u + Math.max(GOLD_MIN, Math.round(GOLD[clampR(r) - 1] * k)) * GOLD_CHIPS, gold: 0 };   // phần từng trả bằng Vàng nay quy ra Chip (tách hai app 24/12)
  }
  /* Đưa st sang tuần hiện tại. fin = {pos, n} hạng cuối của tuần st.wk, hoặc null nếu tuần đó không vào bảng (chưa đủ ván).
     Trả {wk, r, nr, pos, n, p, chips, gold, idle} của tuần vừa chốt, hoặc null nếu chưa sang tuần / tuần chạy thử. */
  function roll(st, fin, now) {
    var wk = week(now); if (!(st.wk < wk)) return null;
    var out = null, w = st.wk, k = 0, r0 = st.r;
    if (w >= SEASON0) {
      if (fin && st.n >= MIN_HANDS) {
        var g = reward(st.r, fin.pos) || { chips: 0, gold: 0 };
        out = { wk: w, r: st.r, nr: next(st.r, fin.pos, fin.n), pos: fin.pos, n: fin.n, p: st.p, chips: g.chips, gold: g.gold };
        st.r = out.nr; st.idle = 0; st.fw = 1;
      } else idle();
    }
    for (w = addWeek(w, 1); w < wk && k++ < 60; w = addWeek(w, 1)) if (w >= SEASON0) idle();
    function idle() { st.idle = (st.idle || 0) + 1; if (st.idle >= 2) st.r = Math.min(MAX, st.r + 1); }
    if (!out && st.r !== r0) out = { wk: st.wk, r: r0, nr: st.r, pos: 0, n: 0, p: st.p, chips: 0, gold: 0, idle: st.idle };
    else if (out && st.r !== out.nr) out.nr = st.r;
    st.wk = wk; st.p = BASE; st.n = 0; st.best = Math.min(st.best || MAX, st.r);
    return out;
  }

  // khung ảnh được thưởng: sau tuần đầu đủ ván, mỗi bậc đã từng tới một khung. Khung Quán quân tính riêng (đeo một tuần)
  function frames(st) { var a = []; if (st.fw) for (var t = 0; t <= tier(st.best || MAX); t++) a.push('frame-rk' + t); return a; }

  // ---------- người lấp bảng: cùng tuần + rank thì luôn ra cùng một nhóm, điểm chạy dần theo thời gian ----------
  function seeded(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } var a = h >>> 0;
    return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var ARTS = ['p1', 'p2', 'p3', 'p4', 'hung', 'ba', 'khang', 'phu', 'long', 'tuan', 'bin', 'vy', 'linh', 'mai'];
  function gauss(r) { return Math.sqrt(-2 * Math.log(1 - r() * .999999)) * Math.cos(6.283185 * r()); }
  // số ván và mức giỏi tăng dần theo rank; độ rung 14 điểm mỗi ván đo từ ván bot thật
  function bots(wk, r, count, now) {
    var f = Math.max(.004, frac(wk, now)), q = (MAX - clampR(r)) / (MAX - 1), H = 55 * Math.pow(11.8, q), mu = .35 + .75 * q, out = [], used = {};
    for (var i = 0; i < count; i++) {
      var g = seeded('rk:' + wk + ':' + r + ':' + i), art = ARTS[Math.floor(g() * ARTS.length)], h = Math.max(MIN_HANDS, H * Math.exp(.45 * gauss(g))), z = gauss(g), sh = .8 + g() * .5, m = mu + .35 * gauss(g), nm = '';
      for (var t = 0; t < 6; t++) { nm = NAMES.make(art, g); if (!used[nm]) break; }
      used[nm] = 1; var done = h * Math.pow(f, sh);
      out.push({ name: nm, av: art, p: Math.max(0, Math.round(BASE + m * done + z * 14 * Math.sqrt(done))) });
    }
    return out;
  }
  // gộp người thật (rows: {id, name, av, p, n, t}) với người lấp, xếp hạng. Bằng điểm: ai đạt trước đứng trên, người thật trên người lấp
  function board(wk, r, rows, now) {
    var a = rows.map(function (x) { return { id: x.id, name: x.name, av: x.av, p: Math.round(x.p), t: x.t || 0 }; });
    a = a.concat(bots(wk, r, Math.max(0, BOARD - a.length), now).map(function (b) { b.t = 9e15; return b; }));
    a.sort(function (x, y) { return y.p - x.p || x.t - y.t || (x.name < y.name ? -1 : x.name > y.name ? 1 : 0); });
    a.forEach(function (x, i) { x.pos = i + 1; });
    return a;
  }
  // phần bảng gửi cho máy khách: hết nếu bảng nhỏ, bảng to thì đầu bảng, hai vạch và quanh mình
  function slice(a, me) {
    var n = a.length, c = cut(n), k = -1; for (var i = 0; i < n; i++) if (me && a[i].id === me) k = i;
    return a.filter(function (x, i) { return n <= 60 || i < 30 || Math.abs(i - k) <= 5 && k >= 0 || Math.abs(i - c.up) <= 2 || Math.abs(i - (n - c.down)) <= 2; })
      .map(function (x) { var o = { pos: x.pos, name: x.name, av: x.av, p: x.p }; if (me && x.id === me) o.me = 1; return o; });
  }
  return { MAX: MAX, BOARD: BOARD, TOP: TOP, MIN_HANDS: MIN_HANDS, BASE: BASE, DAY_HANDS: DAY_HANDS, ONLINE_DAY: ONLINE_DAY, SEASON0: SEASON0, TIERS: TIERS, OLD: OLD, clampR: clampR, day: day, week: week, weekStart: weekStart, weekEnd: weekEnd, addWeek: addWeek, frac: frac,
    tier: tier, sub: sub, minRoom: minRoom, fresh: fresh, score: score, cut: cut, zone: zone, next: next, reward: reward, roll: roll, frames: frames, bots: bots, board: board, slice: slice };
});
