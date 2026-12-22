/* LUMA Plaza — NHIỆM VỤ CHUNG mọi game (thuần logic, chạy được trong Node để test).
   Nguồn số liệu: chính bộ lưu của từng game (không game nào phải tự báo tin):
     poker  → lpWallet.d.stats (hand, win, sd, allin, sng, sngTop, sngWin, throw, coach, cat5..cat8, bluff)
     blocks → lpBlocksState (games, lines)        swim → lpSwimState (games, pearls)
     reef   → lpFishState (soldTotal, ordersDone, book, tanks)   bonbon → lpBonbonState (levels: màn → số sao)
     rank   → lpRank.st.best (rank cao nhất, 1 là nhất)     bạn bè → lpQuests.fr (Plaza ghi số bạn nhiều nhất từng có)
   Nhiệm vụ NGÀY: tiến độ = số liệu hiện tại − ảnh chụp đầu ngày (snap). Mọi trang đều chụp khi mở (kit/guide.js gọi snap).
   Thành tích: tiến độ = tổng từ trước tới nay, nhận một lần. Thưởng Vàng (+ Chip với việc Poker) nhận ở bảng Nhiệm vụ của Plaza. */
(function (root) {
  'use strict';
  var KEY = 'lpQuests';
  function pj(v) { try { return JSON.parse(v); } catch (e) { return null; } }
  function n(v) { v = Math.floor(Number(v) || 0); return v > 0 ? v : 0; }

  function stats(store) {
    var out = {}, w = pj(store.getItem('lpWallet')), d = w && typeof w.d === 'string' ? pj(w.d) : null, s = (d && d.stats) || {};
    ['hand', 'win', 'sd', 'allin', 'sng', 'sngTop', 'sngWin', 'throw', 'coach', 'cat5', 'cat6', 'cat7', 'cat8', 'bluff'].forEach(function (k) { out['poker.' + k] = n(s[k]); });
    var b = pj(store.getItem('lpBlocksState')) || {}; out['blocks.games'] = n(b.games); out['blocks.lines'] = n(b.lines);
    var w2 = pj(store.getItem('lpSwimState')) || {}; out['swim.games'] = n(w2.games); out['swim.pearls'] = n(w2.pearls); out['swim.tut'] = w2.tutor === 1 ? 1 : 0; out['poker.tut'] = store.getItem('lpPokerTut') === '1' ? 1 : 0; out['swim.dist'] = n(w2.dist); out['swim.near'] = n(w2.near); out['swim.combo'] = n(w2.combo); out['swim.clean'] = n(w2.clean);
    var f = pj(store.getItem('lpFishState')) || {}; out['reef.sold'] = n(f.soldTotal); out['reef.orders'] = n(f.ordersDone);
    out['blocks.best'] = n(b.best); out['blocks.tetris'] = n(b.tetris); out['blocks.spins'] = n(b.spins); out['blocks.learned'] = n(b.learned);
    var rc = (b.records && n(b.records.sprint)) || 0; out['blocks.sprintfast'] = rc > 0 && rc <= 12000 ? 1 : 0;
    var vw = (b.vs && b.vs.w) || []; out['blocks.vswin1'] = n(vw[1]) + n(vw[2]) > 0 ? 1 : 0; out['blocks.vswin2'] = n(vw[2]) > 0 ? 1 : 0; out['swim.best'] = n(w2.best); out['reef.level'] = n(f.level) || 1;
    var ps = pj(store.getItem('lpPlazaState')) || {}, ck = ps.checkin || {}, pts = out['poker.hand'] + n(ck.streak) * 5;
    out['plaza.checkin'] = Array.isArray(ck.days) ? ck.days.length : 0; out['plaza.lv'] = Math.max(1, Math.floor(Math.sqrt(pts / 5)) + 1);
    out['swim.so'] = n(w2.so);
    var bk = f.book || {}, kinds = Object.keys(bk).filter(function (k) { var e = bk[k] || {}; return e.normal || e.gold || e.rainbow; });
    out['reef.kinds'] = kinds.length; out['reef.rare'] = kinds.some(function (k) { return bk[k].gold || bk[k].rainbow; }) ? 1 : 0;
    out['reef.tanks'] = Object.keys(f.tanks || {}).filter(function (k) { return f.tanks[k] && f.tanks[k].owned; }).length;
    var lv = (pj(store.getItem('lpBonbonState')) || {}).levels || {}, ids = Object.keys(lv).filter(function (k) { return n(lv[k]) > 0; });
    out['bonbon.lv'] = ids.length; out['bonbon.stars'] = ids.reduce(function (a, k) { return a + Math.min(3, n(lv[k])); }, 0);
    var rk = (pj(store.getItem('lpRank')) || {}).st || {}, best = n(rk.best) || n(rk.r); out['poker.rankup'] = best >= 1 && best <= 20 ? 20 - best : 0;   // số bậc đã leo từ rank 20
    out['plaza.friends'] = n(load(store).fr);
    out['plaza.games'] = [out['poker.hand'], out['blocks.games'], out['swim.games'], out['reef.sold'] + kinds.length, ids.length].filter(function (x) { return x > 0; }).length;
    return out;
  }

  /* mỗi ngày chọn 1 việc cho từng game (4 việc); làm đủ cả 4 thưởng thêm */
  var DAILY = {
    poker: [
      { id: 'p-hand', k: 'poker.hand', n: 15, t: 'Chơi 15 ván Poker', gold: 1, chips: 5000 },
      { id: 'p-win', k: 'poker.win', n: 5, t: 'Thắng 5 pot Poker', gold: 1, chips: 6000 },
      { id: 'p-sd', k: 'poker.sd', n: 2, t: 'Thắng 2 ván khi lật bài', gold: 1, chips: 6000 },
      { id: 'p-sng', k: 'poker.sng', n: 1, t: 'Chơi xong 1 Sit & Go', gold: 2, chips: 8000 },
      { id: 'p-top', k: 'poker.sngTop', n: 1, t: 'Vào top thưởng một Sit & Go', gold: 2, chips: 10000 },
      { id: 'p-allin', k: 'poker.allin', n: 1, t: 'Thắng một ván có all-in', gold: 1, chips: 6000 },
      { id: 'p-throw', k: 'poker.throw', n: 3, t: 'Ném đồ 3 lần ở bàn Poker', gold: 1, chips: 3000 },
      { id: 'p-coach', k: 'poker.coach', n: 1, t: 'Xem lại một ván cùng AI Tool', gold: 1, chips: 5000 },
      { id: 'p-flush', k: 'poker.cat5', n: 1, t: 'Thắng Poker bằng Thùng trở lên', gold: 2, chips: 8000 }],
    blocks: [
      { id: 'b-g2', k: 'blocks.games', n: 2, t: 'Chơi 2 ván LUMA BLOCKS', gold: 1 },
      { id: 'b-l20', k: 'blocks.lines', n: 20, t: 'Xóa 20 dòng ở LUMA BLOCKS', gold: 1 },
      { id: 'b-g4', k: 'blocks.games', n: 4, t: 'Chơi 4 ván LUMA BLOCKS', gold: 2 },
      { id: 'b-l60', k: 'blocks.lines', n: 60, t: 'Xóa 60 dòng ở LUMA BLOCKS', gold: 2 }],
    swim: [
      { id: 's-g2', k: 'swim.games', n: 2, t: 'Bơi 2 lượt ở LUMA SWIM', gold: 1 },
      { id: 's-p30', k: 'swim.pearls', n: 30, t: 'Nhặt 30 ngọc trai ở LUMA SWIM', gold: 1 },
      { id: 's-g4', k: 'swim.games', n: 4, t: 'Bơi 4 lượt ở LUMA SWIM', gold: 2 },
      { id: 's-p80', k: 'swim.pearls', n: 80, t: 'Nhặt 80 ngọc trai ở LUMA SWIM', gold: 2 }],
    reef: [
      { id: 'r-s1', k: 'reef.sold', n: 1, t: 'Bán 1 con cá ở LUMA REEF', gold: 1 },
      { id: 'r-o1', k: 'reef.orders', n: 1, t: 'Hoàn thành 1 đơn hàng ở LUMA REEF', gold: 2 },
      { id: 'r-s3', k: 'reef.sold', n: 3, t: 'Bán 3 con cá ở LUMA REEF', gold: 2 },
      { id: 'r-s2', k: 'reef.sold', n: 2, t: 'Bán 2 con cá ở LUMA REEF', gold: 1 }]
  };
  var GAMES = ['poker', 'blocks', 'swim', 'reef'];
  var GAME_NAME = { poker: 'LUMA CARD', blocks: 'LUMA BLOCKS', swim: 'LUMA SWIM', reef: 'LUMA REEF', bonbon: 'LUMA BONBON', plaza: 'LUMA PLAZA' };
  var DAILY_BONUS = 2;

  /* thành tích: nhận một lần. mirror = id nhiệm vụ cũ trong Poker (đã nhận bên đó thì coi như đã nhận, không trả lại) */
  var ACH = [
    { id: 'a-p1', g: 'poker', k: 'poker.hand', n: 1, t: 'Chơi ván Poker đầu tiên', gold: 2, mirror: 'm1' },
    { id: 'a-p2', g: 'poker', k: 'poker.win', n: 1, t: 'Thắng pot đầu tiên', gold: 2, mirror: 'm2' },
    { id: 'a-p3', g: 'poker', k: 'poker.coach', n: 1, t: 'Xem lại một ván cùng AI Tool', gold: 2, mirror: 'm3' },
    { id: 'a-p4', g: 'poker', k: 'poker.sng', n: 1, t: 'Chơi xong một Sit & Go', gold: 4, mirror: 'm4' },
    { id: 'a-p5', g: 'poker', k: 'poker.sd', n: 5, t: 'Thắng 5 ván khi lật bài', gold: 3, mirror: 'm5' },
    { id: 'a-p6', g: 'poker', k: 'poker.sngTop', n: 1, t: 'Vào top thưởng Sit & Go', gold: 6, mirror: 'm6' },
    { id: 'a-p7', g: 'poker', k: 'poker.throw', n: 1, t: 'Ném đồ vào một người chơi', gold: 2, mirror: 'm7' },
    { id: 'a-p8', g: 'poker', k: 'poker.sngWin', n: 1, t: 'Vô địch một Sit & Go', gold: 10, mirror: 'm8' },
    { id: 'a-p100', g: 'poker', k: 'poker.hand', n: 100, t: 'Chơi 100 ván Poker', gold: 4, mirror: 'a-hands100' },
    { id: 'a-p1000', g: 'poker', k: 'poker.hand', n: 1000, t: 'Chơi 1.000 ván Poker', gold: 12, mirror: 'a-hands1000' },
    { id: 'a-fh', g: 'poker', k: 'poker.cat6', n: 1, t: 'Thắng Poker bằng Cù lũ', gold: 4, mirror: 'a-fh' },
    { id: 'a-quads', g: 'poker', k: 'poker.cat7', n: 1, t: 'Thắng Poker bằng Tứ quý (mở khung Tứ quý)', gold: 8, mirror: 'win-quads' },
    { id: 'a-sf', g: 'poker', k: 'poker.cat8', n: 1, t: 'Thắng Poker bằng Thùng phá sảnh', gold: 20, mirror: 'a-sf' },
    { id: 'a-bluff', g: 'poker', k: 'poker.bluff', n: 3, t: 'Thắng 3 ván mà bài yếu hơn người bỏ', gold: 6, mirror: 'a-bluff' },
    { id: 'a-sng10', g: 'poker', k: 'poker.sngWin', n: 10, t: 'Vô địch 10 Sit & Go', gold: 15, mirror: 'a-sng10' },
    { id: 'a-b50', g: 'blocks', k: 'blocks.games', n: 50, t: 'Chơi 50 ván LUMA BLOCKS', gold: 3 },
    { id: 'a-b500', g: 'blocks', k: 'blocks.lines', n: 500, t: 'Xóa 500 dòng ở LUMA BLOCKS', gold: 6 },
    { id: 'a-blearn', g: 'blocks', k: 'blocks.learned', n: 4, t: 'Học xong 4 bài hướng dẫn LUMA BLOCKS', gold: 2 },
    { id: 'a-btet', g: 'blocks', k: 'blocks.tetris', n: 10, t: 'Ăn 10 lần Tetris (4 dòng) ở LUMA BLOCKS', gold: 4 },
    { id: 'a-bspin', g: 'blocks', k: 'blocks.spins', n: 5, t: 'Làm 5 T-spin ở LUMA BLOCKS', gold: 5 },
    { id: 'a-bsprint', g: 'blocks', k: 'blocks.sprintfast', n: 1, t: 'Sprint 40 hàng dưới 2 phút', gold: 6 },
    { id: 'a-bvs1', g: 'blocks', k: 'blocks.vswin1', n: 1, t: 'Thắng bot mức Vừa hoặc Khó ở LUMA BLOCKS', gold: 3 },
    { id: 'a-bvs2', g: 'blocks', k: 'blocks.vswin2', n: 1, t: 'Thắng bot mức Khó ở LUMA BLOCKS', gold: 6 },
    { id: 'a-s50', g: 'swim', k: 'swim.games', n: 50, t: 'Bơi 50 lượt ở LUMA SWIM', gold: 3 },
    { id: 'a-s1000', g: 'swim', k: 'swim.pearls', n: 1000, t: 'Nhặt 1.000 ngọc trai ở LUMA SWIM', gold: 6 },
    { id: 'a-r20', g: 'reef', k: 'reef.sold', n: 20, t: 'Bán 20 con cá ở LUMA REEF', gold: 3 },
    { id: 'a-r100', g: 'reef', k: 'reef.sold', n: 100, t: 'Bán 100 con cá ở LUMA REEF', gold: 8 },
    { id: 'a-ro25', g: 'reef', k: 'reef.orders', n: 25, t: 'Hoàn thành 25 đơn hàng ở LUMA REEF', gold: 6 },
    { id: 'a-bbest', g: 'blocks', k: 'blocks.best', n: 8000, t: 'Đạt 8.000 điểm một ván ở LUMA BLOCKS', gold: 4 },
    { id: 'a-ptut', g: 'poker', k: 'poker.tut', n: 1, t: 'Hoàn thành 4 bài hướng dẫn ở LUMA CARD', gold: 1 },
    { id: 'a-stut', g: 'swim', k: 'swim.tut', n: 1, t: 'Hoàn thành hướng dẫn nhanh ở LUMA SWIM', gold: 1 },
    { id: 'a-snear', g: 'swim', k: 'swim.near', n: 20, t: 'Né sát nút 20 lần ở LUMA SWIM', gold: 2 },
    { id: 'a-scombo', g: 'swim', k: 'swim.combo', n: 10, t: 'Ăn ngọc trai liên tiếp ×10 ở LUMA SWIM', gold: 2 },
    { id: 'a-sclean', g: 'swim', k: 'swim.clean', n: 1, t: 'Bơi 1.000 m mà không mất tim ở LUMA SWIM', gold: 4 },
    { id: 'a-sdist', g: 'swim', k: 'swim.dist', n: 20000, t: 'Tổng cộng bơi 20.000 m ở LUMA SWIM', gold: 4 },
    { id: 'a-sbest', g: 'swim', k: 'swim.best', n: 2500, t: 'Đạt kỷ lục 2.500 ở LUMA SWIM', gold: 4 },
    { id: 'a-rlv5', g: 'reef', k: 'reef.level', n: 5, t: 'Đạt cấp 5 ở LUMA REEF', gold: 4 },
    { id: 'a-ci7', g: 'plaza', k: 'plaza.checkin', n: 7, t: 'Điểm danh đủ 7 ngày trong một tháng', gold: 3 },
    { id: 'a-ci14', g: 'plaza', k: 'plaza.checkin', n: 14, t: 'Điểm danh đủ 14 ngày trong một tháng', gold: 5 },
    { id: 'a-ci21', g: 'plaza', k: 'plaza.checkin', n: 21, t: 'Điểm danh đủ 21 ngày trong một tháng', gold: 8 },
    { id: 'a-lv5', g: 'plaza', k: 'plaza.lv', n: 5, t: 'Đạt cấp Plaza 5', gold: 3 },
    { id: 'a-lv10', g: 'plaza', k: 'plaza.lv', n: 10, t: 'Đạt cấp Plaza 10', gold: 8 },
    { id: 'a-lv20', g: 'plaza', k: 'plaza.lv', n: 20, t: 'Đạt cấp Plaza 20', gold: 15 },
    { id: 'a-n1', g: 'bonbon', k: 'bonbon.lv', n: 1, t: 'Qua màn đầu tiên ở LUMA BONBON', gold: 1 },
    { id: 'a-n10', g: 'bonbon', k: 'bonbon.lv', n: 10, t: 'Qua 10 màn ở LUMA BONBON', gold: 3 },
    { id: 'a-n20', g: 'bonbon', k: 'bonbon.lv', n: 20, t: 'Qua 20 màn ở LUMA BONBON', gold: 5 },
    { id: 'a-n40', g: 'bonbon', k: 'bonbon.lv', n: 40, t: 'Qua 40 màn ở LUMA BONBON', gold: 10 },
    { id: 'a-ns60', g: 'bonbon', k: 'bonbon.stars', n: 60, t: 'Gom 60 sao ở LUMA BONBON', gold: 5 },
    { id: 'a-ns120', g: 'bonbon', k: 'bonbon.stars', n: 120, t: 'Gom 120 sao ở LUMA BONBON', gold: 15 },
    { id: 'a-rk16', g: 'poker', k: 'poker.rankup', n: 4, t: 'Lên rank 16 (bậc Bạc) ở LUMA CARD', gold: 4 },
    { id: 'a-rk12', g: 'poker', k: 'poker.rankup', n: 8, t: 'Lên rank 12 (bậc Vàng) ở LUMA CARD', gold: 8 },
    { id: 'a-rk8', g: 'poker', k: 'poker.rankup', n: 12, t: 'Lên rank 8 (bậc Bạch kim) ở LUMA CARD', gold: 12 },
    { id: 'a-rk4', g: 'poker', k: 'poker.rankup', n: 16, t: 'Lên rank 4 (bậc Kim cương) ở LUMA CARD', gold: 20 },
    { id: 'a-rk1', g: 'poker', k: 'poker.rankup', n: 19, t: 'Lên rank 1 ở LUMA CARD', gold: 40 },
    { id: 'a-sso8', g: 'swim', k: 'swim.so', n: 8, t: 'Xong 8 mục trong sổ ở LUMA SWIM', gold: 3 },
    { id: 'a-sso24', g: 'swim', k: 'swim.so', n: 24, t: 'Xong cả 24 mục trong sổ ở LUMA SWIM', gold: 10 },
    { id: 'a-rk4s', g: 'reef', k: 'reef.kinds', n: 4, t: 'Nuôi được 4 loài cá ở LUMA REEF', gold: 3 },
    { id: 'a-rk8s', g: 'reef', k: 'reef.kinds', n: 8, t: 'Nuôi được đủ 8 loài cá ở LUMA REEF', gold: 10 },
    { id: 'a-rvar', g: 'reef', k: 'reef.rare', n: 1, t: 'Có một con cá biến dị ở LUMA REEF', gold: 4 },
    { id: 'a-rtank', g: 'reef', k: 'reef.tanks', n: 3, t: 'Mở đủ 3 bể ở LUMA REEF', gold: 6 },
    { id: 'a-rlv10', g: 'reef', k: 'reef.level', n: 10, t: 'Đạt cấp 10 ở LUMA REEF', gold: 8 },
    { id: 'a-all5', g: 'plaza', k: 'plaza.games', n: 5, t: 'Chơi thử đủ 5 game của Plaza', gold: 3 },
    { id: 'a-fr1', g: 'plaza', k: 'plaza.friends', n: 1, t: 'Kết bạn với một người ở Plaza', gold: 2 },
    { id: 'a-fr5', g: 'plaza', k: 'plaza.friends', n: 5, t: 'Có 5 người bạn ở Plaza', gold: 5 }
  ];

  function dayNum(day) { var p = String(day).split('-'); return Math.floor(Date.UTC(+p[0], (+p[1] || 1) - 1, +p[2] || 1) / 864e5); }
  function dailyOf(day) {
    var d = dayNum(day);
    return GAMES.map(function (g, gi) { var pool = DAILY[g]; var q = pool[(d * 3 + gi * 5) % pool.length]; return Object.assign({ g: g }, q); });
  }
  function load(store) { var o = pj(store.getItem(KEY)); return o && typeof o === 'object' ? o : {}; }
  function save(store, o) { try { store.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  /* chụp số liệu đầu ngày (nếu chưa có) — gọi ở mọi trang */
  function snap(store, day) {
    var o = load(store);
    if (o.day !== day || !o.base) { o = { day: day, base: stats(store), claimed: {}, bonus: 0, ach: o.ach || {}, fr: n(o.fr) }; save(store, o); }
    return o;
  }
  /* số bạn bè nhiều nhất từng có (Plaza gọi khi máy chủ trả danh sách) */
  function friends(store, c) { var o = load(store); if (n(c) > n(o.fr)) { o.fr = n(c); save(store, o); } }
  /* ảnh chụp thành tích đã nhận bên Poker cũ */
  function pokerOld(store) {
    var w = pj(store.getItem('lpWallet')), d = w && typeof w.d === 'string' ? pj(w.d) : null, out = {};
    if (!d) return out;
    var mainI = d.main && d.main.i || 0, ids = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8'];
    for (var i = 0; i < mainI && i < ids.length; i++) out[ids[i]] = 1;
    var sc = d.side && d.side.claimed || {}; Object.keys(sc).forEach(function (k) { if (sc[k]) out[k] = 1; });
    return out;
  }
  function view(store, day) {
    var o = snap(store, day), cur = stats(store), old = pokerOld(store);
    var daily = dailyOf(day).map(function (q) {
      var prog = Math.min(q.n, Math.max(0, cur[q.k] - (o.base[q.k] || 0)));
      return { id: q.id, g: q.g, game: GAME_NAME[q.g], t: q.t, n: q.n, prog: prog, gold: q.gold, chips: q.chips || 0, done: prog >= q.n, claimed: !!o.claimed[q.id] };
    });
    var all = daily.every(function (q) { return q.claimed; });
    var ach = ACH.map(function (a) {
      var claimed = !!(o.ach && o.ach[a.id]) || !!(a.mirror && old[a.mirror]);
      var prog = Math.min(a.n, cur[a.k] || 0);
      return { id: a.id, g: a.g, game: GAME_NAME[a.g], t: a.t, n: a.n, prog: prog, gold: a.gold, done: prog >= a.n, claimed: claimed };
    });
    return { day: day, daily: daily, bonus: { gold: DAILY_BONUS, ready: all && !o.bonus, claimed: !!o.bonus }, ach: ach };
  }
  /* nhận thưởng: kind 'daily' | 'bonus' | 'ach'. Trả {gold,chips} hoặc null (chưa đủ / đã nhận) */
  function claim(store, day, kind, id) {
    var v = view(store, day), o = load(store);
    if (kind === 'daily') {
      var q = v.daily.filter(function (x) { return x.id === id; })[0]; if (!q || !q.done || q.claimed) return null;
      o.claimed = o.claimed || {}; o.claimed[id] = 1; save(store, o); return { gold: q.gold, chips: q.chips };
    }
    if (kind === 'bonus') { if (!v.bonus.ready) return null; o.bonus = 1; save(store, o); return { gold: DAILY_BONUS, chips: 0 }; }
    if (kind === 'ach') {
      var a = v.ach.filter(function (x) { return x.id === id; })[0]; if (!a || !a.done || a.claimed) return null;
      o.ach = o.ach || {}; o.ach[id] = 1; save(store, o); return { gold: a.gold, chips: 0 };
    }
    return null;
  }
  /* số việc đã xong mà chưa nhận (chấm đỏ) */
  function ready(store, day) {
    var v = view(store, day), c = 0;
    v.daily.forEach(function (q) { if (q.done && !q.claimed) c++; });
    v.ach.forEach(function (a) { if (a.done && !a.claimed) c++; });
    if (v.bonus.ready) c++;
    return c;
  }
  /* "đã xem": nhóm 'quest' / 'ach'. Chấm đỏ = có việc đã xong mà người chơi CHƯA từng thấy trong bảng; mở bảng là tắt, việc mới xong lại bật. */
  function readyIds(store, day, group, extra) {
    var v = view(store, day), out = [];
    if (group === 'quest') { v.daily.forEach(function (q) { if (q.done && !q.claimed) out.push(q.id); }); if (v.bonus.ready) out.push('bonus'); (extra || []).forEach(function (x) { out.push(x); }); }
    else v.ach.forEach(function (a) { if (a.done && !a.claimed) out.push(a.id); });
    return out;
  }
  function unseen(store, day, group, extra) {
    var o = load(store), seen = (o.seen && o.seen[group]) || [], ids = readyIds(store, day, group, extra);
    return ids.filter(function (id) { return seen.indexOf(id) < 0; }).length;
  }
  function markSeen(store, day, group, extra) {
    var o = load(store); o.seen = o.seen || {}; o.seen[group] = readyIds(store, day, group, extra); save(store, o);
  }
  /* hồ sơ: tổng tiến trình + từng game */
  function profile(store, day) {
    var v = view(store, day), cur = stats(store), per = {}, tot = { done: 0, all: 0, gold: 0, goldAll: 0 };
    v.ach.forEach(function (a) { var p = per[a.g] = per[a.g] || { done: 0, all: 0 }; p.all++; tot.all++; tot.goldAll += a.gold; if (a.claimed) { p.done++; tot.done++; tot.gold += a.gold; } });
    return { ach: tot, per: per, cur: cur, pct: tot.all ? Math.round(100 * tot.done / tot.all) : 0 };
  }
  function localDay(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  var API = { friends: friends, readyIds: readyIds, unseen: unseen, markSeen: markSeen, profile: profile, stats: stats, dailyOf: dailyOf, snap: snap, view: view, claim: claim, ready: ready, localDay: localDay, DAILY: DAILY, ACH: ACH, DAILY_BONUS: DAILY_BONUS, GAME_NAME: GAME_NAME };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.LumaQuests = API;
})(typeof window !== 'undefined' ? window : globalThis);
