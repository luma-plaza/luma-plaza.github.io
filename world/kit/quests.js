/* LUMA World — NHIỆM VỤ CHUNG mọi game (thuần logic, chạy được trong Node để test).
   Nguồn số liệu: chính bộ lưu của từng game (không game nào phải tự báo tin):
     (lpWallet và lpRank của LUMA CARD chỉ còn đọc để giữ cấp Plaza đã có và trả việc Card làm xong trước khi tách app, xem chuyen())
     blocks → lpBlocksState (games, lines)        swim → lpSwimState (games, pearls)
     reef   → lpFishState (soldTotal, ordersDone, book, tanks), lpRanState (wins, sao), lpVuaState (van, thang)   bonbon → lpBonbonState (levels: màn → số sao)
     slice  → lpSliceState (van, qua, trum, cao, gio, dot)
     roe    → lpRoeState (games, no, best, man: màn → số sao, muc, wins)
     chế độ mới (đua cá, đấu đầu bếp, giờ vàng, hầm, tiệm, câu đố, ghép phép, Biển đêm…) đọc trong hàm cheDo; 'x.ngay' = số thứ tự ngày của lượt Thử thách ngày gần nhất, tăng khi chơi lượt hôm nay
     bạn bè → lpQuests.fr (Plaza ghi số bạn nhiều nhất từng có)
   Nhiệm vụ NGÀY: 5 việc, mỗi ngày chọn 5 trong 6 game (mỗi game một việc), tiến độ = số liệu hiện tại − ảnh chụp đầu ngày (snap). Mọi trang đều chụp khi mở (kit/guide.js gọi snap).
     Xong 3 việc và 5 việc có rương thêm (MOC), nên không bắt buộc chơi đủ mọi game.
   Nhiệm vụ TUẦN: 4 việc lớn, thứ Hai đổi (cùng nhịp với bảng Rank), tính như trên với ảnh chụp đầu tuần.
   Sang ngày hay tuần mới mà còn thưởng đã xong chưa nhận thì dồn vào `late`, không mất. Mức thưởng: docs/KINH-TE-VANG.md
   Thành tích: tiến độ = tổng từ trước tới nay, nhận một lần. Thưởng Vàng nhận ở bảng Nhiệm vụ của Plaza. */
(function (root) {
  'use strict';
  var KEY = 'lpQuests', BUOC = 5;
  function pj(v) { try { return JSON.parse(v); } catch (e) { return null; } }
  function n(v) { v = Math.floor(Number(v) || 0); return v > 0 ? v : 0; }

  function tong(a) { return (Array.isArray(a) ? a : []).reduce(function (x, y) { return x + n(y); }, 0); }
  function ngayCua(d) { return /^\d{4}-\d\d-\d\d$/.test(d || '') ? dayNum(d) : 0; }
  /* số liệu các chế độ thêm sau: b Blocks, w Swim, o Bonbon, l Slice, e ROE, r Giữ Rạn */
  function cheDo(out, b, w, o, l, e, r) {
    var bv = b.vs || {}, br = b.records || {}, bd = br.daily || {}, wd = w.daily || {}, dua = w.dua || {}, od = (o.dau || {}).w || [], ed = (e.dau || {}).w || [], rs = r.sao || {};
    out['blocks.vs'] = tong(bv.w) + tong(bv.l); out['blocks.vswin'] = tong(bv.w); out['blocks.duel'] = n((b.duel || {}).w); out['blocks.ultra'] = n(br.ultra); out['blocks.ngay'] = bd.done || bd.started ? ngayCua(bd.day) : 0;
    out['swim.dua'] = n(dua.tran); out['swim.duawin'] = tong(dua.thang); out['swim.duakho'] = n((dua.thang || [])[2]); out['swim.nrnhanh'] = n(w.nr) > 0 && n(w.nr) <= 38000 ? 1 : 0; out['swim.ngay'] = wd.done || wd.started ? ngayCua(wd.day) : 0;
    out['bonbon.dau'] = tong(od); out['bonbon.daukho'] = n(od[2]); out['bonbon.gio'] = n((o.gio || {}).best); out['bonbon.ham'] = n((o.ham || {}).best); out['bonbon.tiem'] = n((o.tiem || {}).best); out['bonbon.cd'] = Object.keys(o.cd || {}).length;
    out['slice.ghep'] = n(l.ghep); out['slice.ngay'] = ngayCua((l.ngay || {}).d);
    out['roe.dau'] = tong(ed); out['roe.daukho'] = n(ed[2]); out['roe.kn'] = n(e.kn); out['roe.ngay'] = (e.ngay || {}).done ? ngayCua(e.ngay.day) : 0;
    out['reef.ransao'] = Object.keys(rs).reduce(function (a, k) { var x = rs[k] | 0; return a + (x & 1) + (x >> 1 & 1) + (x >> 2 & 1); }, 0); out['reef.randem'] = Math.floor(n(r.bestT) / 60);
  }

  /* ĐIỂM CẤP PLAZA: game nào, chế độ nào cũng góp, khoảng 2 điểm mỗi phút chơi (1 ván Card = 1 điểm). Tính thẳng từ bản lưu nên những gì đã chơi trước đây cũng có điểm.
     Hệ số lấy từ thời gian ván của máy tự chơi, bảng ở docs/KINH-TE-VANG.md mục "Cấp Plaza". Thêm game hoặc chế độ mới thì thêm vào đây. */
  function expCua(out, o, rn, ck, mine) {
    var od = o.dau || {}, choi = o.choi === undefined ? out['bonbon.lv'] : n(o.choi);      // bản lưu cũ chưa đếm lượt chơi màn: tính theo số màn đã qua
    var p = {
      poker: mine.pk === undefined ? out['poker.hand'] : n(mine.pk),      // điểm đã có từ LUMA CARD, không tăng nữa
      blocks: out['blocks.games'] + out['blocks.lines'] / 10,
      swim: out['swim.games'] + out['swim.dist'] / 1000,
      reef: out['reef.sold'] + out['reef.orders'] * 2 + n(rn.games) * 2 + n(rn.ha) * .8 + out['reef.vua'] * 4 + out['reef.vuathang'] * 2 + out['reef.canh'] * 3,
      bonbon: choi * 4 + n((o.gio || {}).n) * 5 + n((o.ham || {}).n) * 8 + n((o.tiem || {}).n) * 8 + (tong(od.w) + tong(od.l)) * 5 + out['bonbon.cd'] * 2,
      slice: out['slice.games'] + out['slice.qua'] / 80,
      roe: out['roe.games'] + out['roe.no'] / 150,
      pho: out['pho.ca'] * .75,
      plaza: ngayDiemDanh(ck, mine) * 5
    };
    Object.keys(p).forEach(function (k) { p[k] = Math.floor(p[k]); }); return p;
  }
  /* tổng số ngày đã điểm danh: các tháng trước (mine.dd.t) + tháng này. Bản lưu điểm danh chỉ giữ một tháng, thiếu phần này thì sang tháng mới là tụt cấp */
  function ngayDiemDanh(ck, mine) { var d = Array.isArray(ck.days) ? ck.days.length : 0, x = gopThang(ck, mine); return x.t + Math.max(x.m === (ck.month || '') ? x.n : 0, d); }
  function gopThang(ck, mine) {
    var d = Array.isArray(ck.days) ? ck.days.length : 0, m = ck.month || '', x = mine.dd;
    if (!x) return { m: m, n: d, t: n(mine.ciM) > d ? n(mine.ciM) : 0 };      // lần đầu có sổ này: tháng nhiều nhất từng ghi lớn hơn tháng này thì đó là tháng cũ
    if (!m) return { m: x.m, n: n(x.n), t: n(x.t) };
    return x.m === m ? { m: m, n: Math.max(n(x.n), d), t: n(x.t) } : { m: m, n: d, t: n(x.t) + n(x.n) };
  }
  /* cấp từ điểm: cấp L cần 5 × (L − 1)² điểm */
  function capCua(pts) { var lv = Math.floor(Math.sqrt(n(pts) / 5)) + 1, a = 5 * (lv - 1) * (lv - 1), b = 5 * lv * lv; return { lv: lv, pts: n(pts), left: b - n(pts), pct: Math.round(100 * (n(pts) - a) / (b - a)) }; }
  function level(store) { return capCua(stats(store)['plaza.exp']); }

  function stats(store) {
    var out = {}, mine = load(store), w = pj(store.getItem('lpWallet')), d = w && typeof w.d === 'string' ? pj(w.d) : null, s = (d && d.stats) || {};
    ['hand', 'win', 'sd', 'allin', 'sng', 'sngTop', 'sngWin', 'throw', 'coach', 'cat5', 'cat6', 'cat7', 'cat8', 'bluff'].forEach(function (k) { out['poker.' + k] = n(s[k]); });
    var b = pj(store.getItem('lpBlocksState')) || {}; out['blocks.games'] = n(b.games); out['blocks.lines'] = n(b.lines);
    var w2 = pj(store.getItem('lpSwimState')) || {}; out['swim.games'] = n(w2.games); out['swim.pearls'] = n(w2.pearls); out['swim.tut'] = w2.tutor === 1 ? 1 : 0; out['poker.tut'] = store.getItem('lpPokerTut') === '1' ? 1 : 0; out['swim.dist'] = n(w2.dist); out['swim.near'] = n(w2.near); out['swim.combo'] = n(w2.combo); out['swim.clean'] = n(w2.clean);
    var f = pj(store.getItem('lpFishState')) || {}; out['reef.sold'] = n(f.soldTotal); out['reef.orders'] = n(f.ordersDone); var rn = pj(store.getItem('lpRanState')) || {}; out['reef.ran'] = n(rn.wins); var vr = pj(store.getItem('lpVuaState')) || {}; out['reef.vua'] = n(vr.van); out['reef.vuathang'] = n(vr.thang); out['reef.vuangoi'] = Math.max(0, n(vr.mo) - 1); out['reef.ranman'] = Object.keys(rn.sao || {}).filter(function (k) { return rn.sao[k] & 1; }).length;
    out['reef.canh'] = n((pj(store.getItem('lpCanhState')) || {}).ngay);
    out['pho.ca'] = n((pj(store.getItem('lpCauState')) || {}).ca);
    out['blocks.best'] = n(b.best); out['blocks.tetris'] = n(b.tetris); out['blocks.spins'] = n(b.spins); out['blocks.learned'] = n(b.learned);
    var rc = (b.records && n(b.records.sprint)) || 0; out['blocks.sprintfast'] = rc > 0 && rc <= 12000 ? 1 : 0;
    var vw = (b.vs && b.vs.w) || []; out['blocks.vswin1'] = n(vw[1]) + n(vw[2]) > 0 ? 1 : 0; out['blocks.vswin2'] = n(vw[2]) > 0 ? 1 : 0; out['swim.best'] = n(w2.best); out['reef.level'] = n(f.level) || 1;
    var ps = pj(store.getItem('lpPlazaState')) || {}, ck = ps.checkin || {};
    out['plaza.checkin'] = Array.isArray(ck.days) ? ck.days.length : 0;
    out['swim.so'] = n(w2.so); out['swim.ve'] = n(w2.ve); out['swim.san'] = n(w2.san); out['swim.nr'] = n(w2.nr);
    var mn = w2.man || {}, mk = Object.keys(mn); out['swim.man'] = mk.filter(function (k) { return mn[k] & 1; }).length; out['swim.sao'] = mk.reduce(function (a, k) { var b = mn[k] | 0; return a + (b & 1) + (b >> 1 & 1) + (b >> 2 & 1); }, 0);
    var bk = f.book || {}, kinds = Object.keys(bk).filter(function (k) { var e = bk[k] || {}; return e.normal || e.gold || e.rainbow; });
    out['reef.kinds'] = kinds.length; out['reef.rare'] = kinds.some(function (k) { return bk[k].gold || bk[k].rainbow; }) ? 1 : 0;
    out['reef.tanks'] = Object.keys(f.tanks || {}).filter(function (k) { return f.tanks[k] && f.tanks[k].owned; }).length;
    var lv = (pj(store.getItem('lpBonbonState')) || {}).levels || {}, ids = Object.keys(lv).filter(function (k) { return n(lv[k]) > 0; });
    out['bonbon.wins'] = n((pj(store.getItem('lpBonbonState')) || {}).wins); out['bonbon.lv'] = ids.length; out['bonbon.stars'] = ids.reduce(function (a, k) { return a + Math.min(3, n(lv[k])); }, 0);
    var rk = (pj(store.getItem('lpRank')) || {}).st || {}, best = n(rk.best) || n(rk.r); out['poker.rankup'] = best >= 1 && best <= 20 ? 20 - best : 0;   // số bậc đã leo từ rank 20
    out['plaza.friends'] = n(mine.fr); out['plaza.ciM'] = Math.max(out['plaza.checkin'], n(mine.ciM));   // tháng điểm danh nhiều nhất, sang tháng không mất
    var sl = pj(store.getItem('lpSliceState')) || {}; out['slice.games'] = n(sl.van); out['slice.qua'] = n(sl.qua); out['slice.trum'] = n(sl.trum); out['slice.best'] = n(sl.cao); out['slice.gio'] = n(sl.gio); out['slice.dot'] = n(sl.dot);
    var ro = pj(store.getItem('lpRoeState')) || {}, rm = ro.man || {};
    out['roe.games'] = n(ro.games); out['roe.no'] = n(ro.no); out['roe.best'] = n(ro.best); out['roe.muc'] = n(ro.muc); out['roe.wins'] = n(ro.wins); out['roe.sao'] = Object.keys(rm).reduce(function (a, k) { return a + Math.min(3, n(rm[k])); }, 0);
    var bo = pj(store.getItem('lpBonbonState')) || {}; cheDo(out, b, w2, bo, sl, ro, rn);
    var ex = expCua(out, bo, rn, ck, mine); Object.keys(ex).forEach(function (k) { out['khu.' + k] = ex[k]; });      /* từng khu: phố thắp đèn theo số này (pho/core/den.js) */ out['plaza.exp'] = Object.keys(ex).reduce(function (a, k) { return a + ex[k]; }, 0); out['plaza.lv'] = capCua(out['plaza.exp']).lv;
    out['plaza.games'] = [out['blocks.games'], out['swim.games'], out['reef.sold'] + kinds.length, ids.length, out['slice.games'], out['roe.games']].filter(function (x) { return x > 0; }).length;
    if (mine.pk === undefined) chuyen(store, out);
    return out;
  }

  /* mỗi ngày 5 việc: nghỉ lần lượt một trong 6 game, mỗi game còn lại một việc. Việc nhẹ 2 Vàng, việc dài hoặc khó 3 Vàng */
  var DAILY = {
    blocks: [
      { id: 'b-g2', k: 'blocks.games', n: 2, t: 'Chơi 2 ván LUMA BLOCKS', gold: 2 },
      { id: 'b-l20', k: 'blocks.lines', n: 20, t: 'Xóa 20 dòng ở LUMA BLOCKS', gold: 2 },
      { id: 'b-g4', k: 'blocks.games', n: 4, t: 'Chơi 4 ván LUMA BLOCKS', gold: 3 },
      { id: 'b-l60', k: 'blocks.lines', n: 60, t: 'Xóa 60 dòng ở LUMA BLOCKS', gold: 3 },
      { id: 'b-day', k: 'blocks.ngay', n: 1, t: 'Chơi Thử thách ngày ở LUMA BLOCKS', gold: 2 },
      { id: 'b-vs', k: 'blocks.vs', n: 1, t: 'Đấu 1 trận với bot ở LUMA BLOCKS', gold: 2 }],
    swim: [
      { id: 's-g2', k: 'swim.games', n: 2, t: 'Bơi 2 lượt ở LUMA SWIM', gold: 2 },
      { id: 's-p30', k: 'swim.pearls', n: 30, t: 'Nhặt 30 ngọc trai ở LUMA SWIM', gold: 2 },
      { id: 's-g4', k: 'swim.games', n: 4, t: 'Bơi 4 lượt ở LUMA SWIM', gold: 3 },
      { id: 's-p80', k: 'swim.pearls', n: 80, t: 'Nhặt 80 ngọc trai ở LUMA SWIM', gold: 3 },
      { id: 's-v2', k: 'swim.ve', n: 2, t: 'Về đích 2 lần ở Hành trình LUMA SWIM', gold: 2 },
      { id: 's-day', k: 'swim.ngay', n: 1, t: 'Chơi Thử thách ngày ở LUMA SWIM', gold: 2 },
      { id: 's-dua', k: 'swim.dua', n: 1, t: 'Bơi xong 1 cuộc Đua cá ở LUMA SWIM', gold: 2 }],
    reef: [
      { id: 'r-s1', k: 'reef.sold', n: 1, t: 'Bán 1 con cá ở LUMA REEF', gold: 2 },
      { id: 'r-o1', k: 'reef.orders', n: 1, t: 'Hoàn thành 1 đơn hàng ở LUMA REEF', gold: 3 },
      { id: 'r-s3', k: 'reef.sold', n: 3, t: 'Bán 3 con cá ở LUMA REEF', gold: 3 },
      { id: 'r-s2', k: 'reef.sold', n: 2, t: 'Bán 2 con cá ở LUMA REEF', gold: 2 },
      { id: 'r-g1', k: 'reef.ran', n: 1, t: 'Thắng 1 màn Giữ Rạn ở LUMA REEF', gold: 2 },
      { id: 'r-v1', k: 'reef.vua', n: 2, t: 'Chơi 2 ván Vua Rạn ở LUMA REEF', gold: 2 }],
    bonbon: [
      { id: 'n-w1', k: 'bonbon.wins', n: 1, t: 'Thắng 1 màn ở LUMA BONBON', gold: 2 },
      { id: 'n-w3', k: 'bonbon.wins', n: 3, t: 'Thắng 3 màn ở LUMA BONBON', gold: 3 },
      { id: 'n-w2', k: 'bonbon.wins', n: 2, t: 'Thắng 2 màn ở LUMA BONBON', gold: 2 }],
    slice: [
      { id: 'l-g2', k: 'slice.games', n: 2, t: 'Chơi 2 ván LUMA SLICE', gold: 2 },
      { id: 'l-q80', k: 'slice.qua', n: 80, t: 'Chém 80 quả ở LUMA SLICE', gold: 2 },
      { id: 'l-g4', k: 'slice.games', n: 4, t: 'Chơi 4 ván LUMA SLICE', gold: 3 },
      { id: 'l-q200', k: 'slice.qua', n: 200, t: 'Chém 200 quả ở LUMA SLICE', gold: 3 },
      { id: 'l-day', k: 'slice.ngay', n: 1, t: 'Chơi Thử thách ngày ở LUMA SLICE', gold: 2 },
      { id: 'l-t1', k: 'slice.trum', n: 1, t: 'Hạ 1 trùm quả ở LUMA SLICE', gold: 2 }],
    roe: [
      { id: 'e-g2', k: 'roe.games', n: 2, t: 'Chơi 2 ván LUMA ROE', gold: 2 },
      { id: 'e-n200', k: 'roe.no', n: 200, t: 'Làm nở 200 trứng ở LUMA ROE', gold: 2 },
      { id: 'e-g4', k: 'roe.games', n: 4, t: 'Chơi 4 ván LUMA ROE', gold: 3 },
      { id: 'e-m3', k: 'roe.muc', n: 3, t: 'Bắn trúng 3 mực con ở LUMA ROE', gold: 3 },
      { id: 'e-day', k: 'roe.ngay', n: 1, t: 'Chơi Thử thách ngày ở LUMA ROE', gold: 2 },
      { id: 'e-w1', k: 'roe.wins', n: 1, t: 'Thắng 1 ván Giải đố hoặc Đấu bot ở LUMA ROE', gold: 2 }]
  };
  var GAMES = ['blocks', 'swim', 'reef', 'bonbon', 'slice', 'roe'];
  var GAME_NAME = { blocks: 'LUMA BLOCKS', swim: 'LUMA SWIM', reef: 'LUMA REEF', bonbon: 'LUMA BONBON', slice: 'LUMA SLICE', roe: 'LUMA ROE', plaza: 'LUMA WORLD' };
  var MOC = [{ id: 'm3', need: 3, gold: 2 }, { id: 'm5', need: 5, gold: 3 }];      // rương khi xong 3 và 5 việc trong ngày
  /* mỗi tuần 4 việc: việc chung + mỗi nhóm một việc */
  var WEEKLY = [
    [{ id: 'w-q', g: 'plaza', k: 'quest.done', n: 12, t: 'Xong 12 nhiệm vụ ngày', gold: 8 }],
    // nhóm thay việc Card: lệch nhịp với nhóm dưới nên một tuần không ra hai việc cùng game
    [{ id: 'w-bg', g: 'blocks', k: 'blocks.games', n: 15, t: 'Chơi 15 ván LUMA BLOCKS', gold: 6 },
      { id: 'w-lg', g: 'slice', k: 'slice.games', n: 15, t: 'Chơi 15 ván LUMA SLICE', gold: 6 },
      { id: 'w-sg', g: 'swim', k: 'swim.games', n: 15, t: 'Bơi 15 lượt ở LUMA SWIM', gold: 6 }],
    [{ id: 'w-sd', g: 'swim', k: 'swim.dist', n: 15000, t: 'Bơi 15.000 m ở LUMA SWIM', gold: 5 },      // thứ tự giữ nguyên việc của tuần 21/12/2026, để người đang làm dở không bị đổi việc
      { id: 'w-bl', g: 'blocks', k: 'blocks.lines', n: 200, t: 'Xóa 200 dòng ở LUMA BLOCKS', gold: 5 },
      { id: 'w-lq', g: 'slice', k: 'slice.qua', n: 800, t: 'Chém 800 quả ở LUMA SLICE', gold: 5 }],
    [{ id: 'w-nw', g: 'bonbon', k: 'bonbon.wins', n: 10, t: 'Thắng 10 màn ở LUMA BONBON', gold: 5 },
      { id: 'w-ro', g: 'reef', k: 'reef.orders', n: 6, t: 'Hoàn thành 6 đơn hàng ở LUMA REEF', gold: 5 },
      { id: 'w-en', g: 'roe', k: 'roe.no', n: 1000, t: 'Làm nở 1.000 trứng ở LUMA ROE', gold: 5 },
      { id: 'w-rg', g: 'reef', k: 'reef.ran', n: 6, t: 'Thắng 6 màn Giữ Rạn ở LUMA REEF', gold: 5 }]
  ];

  /* thành tích: nhận một lần */
  var ACH = [
    { id: 'a-b50', g: 'blocks', k: 'blocks.games', n: 50, t: 'Chơi 50 ván LUMA BLOCKS', gold: 10 },
    { id: 'a-b500', g: 'blocks', k: 'blocks.lines', n: 500, t: 'Xóa 500 dòng ở LUMA BLOCKS', gold: 10 },
    { id: 'a-blearn', g: 'blocks', k: 'blocks.learned', n: 4, t: 'Học xong 4 bài hướng dẫn LUMA BLOCKS', gold: 5 },
    { id: 'a-btet', g: 'blocks', k: 'blocks.tetris', n: 10, t: 'Ăn 10 lần Tetris (4 dòng) ở LUMA BLOCKS', gold: 5 },
    { id: 'a-bspin', g: 'blocks', k: 'blocks.spins', n: 5, t: 'Làm 5 T-spin ở LUMA BLOCKS', gold: 10 },
    { id: 'a-bsprint', g: 'blocks', k: 'blocks.sprintfast', n: 1, t: 'Sprint 40 hàng dưới 2 phút', gold: 10 },
    { id: 'a-bvs1', g: 'blocks', k: 'blocks.vswin1', n: 1, t: 'Thắng bot mức Vừa hoặc Khó ở LUMA BLOCKS', gold: 5 },
    { id: 'a-bvs2', g: 'blocks', k: 'blocks.vswin2', n: 1, t: 'Thắng bot mức Khó ở LUMA BLOCKS', gold: 10 },
    { id: 'a-s50', g: 'swim', k: 'swim.games', n: 50, t: 'Bơi 50 lượt ở LUMA SWIM', gold: 10 },
    { id: 'a-s1000', g: 'swim', k: 'swim.pearls', n: 1000, t: 'Nhặt 1.000 ngọc trai ở LUMA SWIM', gold: 10 },
    { id: 'a-sm10', g: 'swim', k: 'swim.man', n: 10, t: 'Qua 10 màn Hành trình ở LUMA SWIM', gold: 5 },
    { id: 'a-sm30', g: 'swim', k: 'swim.man', n: 30, t: 'Qua đủ 30 màn Hành trình ở LUMA SWIM', gold: 10 },
    { id: 'a-ss60', g: 'swim', k: 'swim.sao', n: 60, t: 'Đủ 60 sao Hành trình ở LUMA SWIM', gold: 10 },
    { id: 'a-ssan', g: 'swim', k: 'swim.san', n: 800, t: 'Đạt 800 điểm Săn ngọc ở LUMA SWIM', gold: 5 },
    { id: 'a-r20', g: 'reef', k: 'reef.sold', n: 20, t: 'Bán 20 con cá ở LUMA REEF', gold: 5 },
    { id: 'a-r100', g: 'reef', k: 'reef.sold', n: 100, t: 'Bán 100 con cá ở LUMA REEF', gold: 20 },
    { id: 'a-ro25', g: 'reef', k: 'reef.orders', n: 25, t: 'Hoàn thành 25 đơn hàng ở LUMA REEF', gold: 10 },
    { id: 'a-rg5', g: 'reef', k: 'reef.ranman', n: 5, t: 'Qua 5 màn Giữ Rạn ở LUMA REEF', gold: 5 },
    { id: 'a-rg15', g: 'reef', k: 'reef.ranman', n: 15, t: 'Qua đủ 15 màn Giữ Rạn ở LUMA REEF', gold: 10 },
    { id: 'a-rv1', g: 'reef', k: 'reef.vuathang', n: 1, t: 'Hạ Chúa vực, lên ngôi Vua Rạn ở LUMA REEF', gold: 5 },
    { id: 'a-rv10', g: 'reef', k: 'reef.vuathang', n: 10, t: 'Lên ngôi Vua Rạn 10 lần ở LUMA REEF', gold: 10 },
    { id: 'a-rvn2', g: 'reef', k: 'reef.vuangoi', n: 2, t: 'Hạ Chúa vực ở Ngôi 2 trong LUMA REEF', gold: 10 },
    { id: 'a-rvn3', g: 'reef', k: 'reef.vuangoi', n: 3, t: 'Hạ Chúa vực ở Ngôi 3 trong LUMA REEF', gold: 20 },
    { id: 'a-bbest', g: 'blocks', k: 'blocks.best', n: 8000, t: 'Đạt 8.000 điểm một ván ở LUMA BLOCKS', gold: 5 },
    { id: 'a-stut', g: 'swim', k: 'swim.tut', n: 1, t: 'Hoàn thành hướng dẫn nhanh ở LUMA SWIM', gold: 2 },
    { id: 'a-snear', g: 'swim', k: 'swim.near', n: 20, t: 'Né sát nút 20 lần ở LUMA SWIM', gold: 5 },
    { id: 'a-scombo', g: 'swim', k: 'swim.combo', n: 10, t: 'Ăn ngọc trai liên tiếp ×10 ở LUMA SWIM', gold: 5 },
    { id: 'a-sclean', g: 'swim', k: 'swim.clean', n: 1, t: 'Bơi 1.000 m mà không mất tim ở LUMA SWIM', gold: 10 },
    { id: 'a-sdist', g: 'swim', k: 'swim.dist', n: 20000, t: 'Tổng cộng bơi 20.000 m ở LUMA SWIM', gold: 10 },
    { id: 'a-sbest', g: 'swim', k: 'swim.best', n: 2500, t: 'Đạt kỷ lục 2.500 ở LUMA SWIM', gold: 5 },
    { id: 'a-rlv5', g: 'reef', k: 'reef.level', n: 5, t: 'Đạt cấp 5 ở LUMA REEF', gold: 5 },
    { id: 'a-ci7', g: 'plaza', k: 'plaza.ciM', n: 7, t: 'Điểm danh đủ 7 ngày trong một tháng', gold: 5 },
    { id: 'a-ci14', g: 'plaza', k: 'plaza.ciM', n: 14, t: 'Điểm danh đủ 14 ngày trong một tháng', gold: 5 },
    { id: 'a-ci21', g: 'plaza', k: 'plaza.ciM', n: 21, t: 'Điểm danh đủ 21 ngày trong một tháng', gold: 10 },
    { id: 'a-lv5', g: 'plaza', k: 'plaza.lv', n: 5, t: 'Đạt cấp 5', gold: 5 },
    { id: 'a-lv10', g: 'plaza', k: 'plaza.lv', n: 10, t: 'Đạt cấp 10', gold: 10 },
    { id: 'a-lv20', g: 'plaza', k: 'plaza.lv', n: 20, t: 'Đạt cấp 20', gold: 20 },
    { id: 'a-n1', g: 'bonbon', k: 'bonbon.lv', n: 1, t: 'Qua màn đầu tiên ở LUMA BONBON', gold: 2 },
    { id: 'a-n10', g: 'bonbon', k: 'bonbon.lv', n: 10, t: 'Qua 10 màn ở LUMA BONBON', gold: 5 },
    { id: 'a-n20', g: 'bonbon', k: 'bonbon.lv', n: 20, t: 'Qua 20 màn ở LUMA BONBON', gold: 10 },
    { id: 'a-n40', g: 'bonbon', k: 'bonbon.lv', n: 40, t: 'Qua 40 màn ở LUMA BONBON', gold: 20 },
    { id: 'a-n80', g: 'bonbon', k: 'bonbon.lv', n: 80, t: 'Qua 80 màn ở LUMA BONBON', gold: 20 },
    { id: 'a-ns60', g: 'bonbon', k: 'bonbon.stars', n: 60, t: 'Gom 60 sao ở LUMA BONBON', gold: 10 },
    { id: 'a-ns120', g: 'bonbon', k: 'bonbon.stars', n: 120, t: 'Gom 120 sao ở LUMA BONBON', gold: 40 },
    { id: 'a-ns240', g: 'bonbon', k: 'bonbon.stars', n: 240, t: 'Gom 240 sao ở LUMA BONBON', gold: 40 },
    { id: 'a-e1', g: 'roe', k: 'roe.games', n: 1, t: 'Chơi ván đầu tiên ở LUMA ROE', gold: 2 },
    { id: 'a-en', g: 'roe', k: 'roe.no', n: 2000, t: 'Làm nở 2.000 trứng ở LUMA ROE', gold: 5 },
    { id: 'a-em', g: 'roe', k: 'roe.muc', n: 50, t: 'Bắn trúng 50 mực con ở LUMA ROE', gold: 10 },
    { id: 'a-es30', g: 'roe', k: 'roe.sao', n: 30, t: 'Gom 30 sao Giải đố ở LUMA ROE', gold: 10 },
    { id: 'a-eb', g: 'roe', k: 'roe.best', n: 40000, t: 'Đạt 40.000 điểm Vô tận ở LUMA ROE', gold: 20 },
    { id: 'a-es90', g: 'roe', k: 'roe.sao', n: 90, t: 'Đủ 90 sao Giải đố ở LUMA ROE', gold: 30 },
    { id: 'a-sso8', g: 'swim', k: 'swim.so', n: 8, t: 'Xong 8 mục trong sổ ở LUMA SWIM', gold: 5 },
    { id: 'a-sso24', g: 'swim', k: 'swim.so', n: 24, t: 'Xong cả 24 mục trong sổ ở LUMA SWIM', gold: 20 },
    { id: 'a-rk4s', g: 'reef', k: 'reef.kinds', n: 4, t: 'Nuôi được 4 loài cá ở LUMA REEF', gold: 5 },
    { id: 'a-rk8s', g: 'reef', k: 'reef.kinds', n: 8, t: 'Nuôi được đủ 8 loài cá ở LUMA REEF', gold: 20 },
    { id: 'a-rvar', g: 'reef', k: 'reef.rare', n: 1, t: 'Có một con cá biến dị ở LUMA REEF', gold: 5 },
    { id: 'a-rtank', g: 'reef', k: 'reef.tanks', n: 3, t: 'Mở đủ 3 hồ ở LUMA REEF', gold: 10 },
    { id: 'a-rlv10', g: 'reef', k: 'reef.level', n: 10, t: 'Đạt cấp 10 ở LUMA REEF', gold: 20 },
    { id: 'a-l50', g: 'slice', k: 'slice.games', n: 50, t: 'Chơi 50 ván LUMA SLICE', gold: 10 },
    { id: 'a-lq1000', g: 'slice', k: 'slice.qua', n: 1000, t: 'Chém 1.000 quả ở LUMA SLICE', gold: 5 },
    { id: 'a-lq5000', g: 'slice', k: 'slice.qua', n: 5000, t: 'Chém 5.000 quả ở LUMA SLICE', gold: 10 },
    { id: 'a-lt1', g: 'slice', k: 'slice.trum', n: 1, t: 'Hạ trùm quả đầu tiên ở LUMA SLICE', gold: 5 },
    { id: 'a-lt20', g: 'slice', k: 'slice.trum', n: 20, t: 'Hạ 20 trùm quả ở LUMA SLICE', gold: 10 },
    { id: 'a-ld10', g: 'slice', k: 'slice.dot', n: 10, t: 'Tới đợt 10 ở LUMA SLICE', gold: 5 },
    { id: 'a-lb12', g: 'slice', k: 'slice.best', n: 12000, t: 'Đạt 12.000 điểm Vô tận ở LUMA SLICE', gold: 5 },
    { id: 'a-lg5', g: 'slice', k: 'slice.gio', n: 5000, t: 'Đạt 5.000 điểm 60 giây ở LUMA SLICE', gold: 5 },
    // các chế độ mới (23/12)
    { id: 'a-bult', g: 'blocks', k: 'blocks.ultra', n: 20000, t: 'Đạt 20.000 điểm Ultra ở LUMA BLOCKS', gold: 5 },
    { id: 'a-bvs20', g: 'blocks', k: 'blocks.vswin', n: 20, t: 'Thắng bot 20 trận ở LUMA BLOCKS', gold: 10 },
    { id: 'a-bduel', g: 'blocks', k: 'blocks.duel', n: 1, t: 'Thắng bạn một trận ở LUMA BLOCKS', gold: 5 },
    { id: 'a-sdua1', g: 'swim', k: 'swim.duawin', n: 1, t: 'Về nhất một cuộc Đua cá ở LUMA SWIM', gold: 5 },
    { id: 'a-sdua3', g: 'swim', k: 'swim.duakho', n: 1, t: 'Về nhất Đua cá mức Khó ở LUMA SWIM', gold: 10 },
    { id: 'a-snr', g: 'swim', k: 'swim.nrnhanh', n: 1, t: 'Bơi Nước rút trong 38 giây ở LUMA SWIM', gold: 10 },
    { id: 'a-ndau', g: 'bonbon', k: 'bonbon.dau', n: 1, t: 'Thắng một trận Đấu đầu bếp ở LUMA BONBON', gold: 5 },
    { id: 'a-ndauk', g: 'bonbon', k: 'bonbon.daukho', n: 1, t: 'Thắng Bếp trưởng ở Đấu đầu bếp LUMA BONBON', gold: 10 },
    { id: 'a-ngio', g: 'bonbon', k: 'bonbon.gio', n: 30000, t: 'Đạt 30.000 điểm Giờ vàng ở LUMA BONBON', gold: 5 },
    { id: 'a-nham', g: 'bonbon', k: 'bonbon.ham', n: 18, t: 'Đào sâu 18 m ở Hầm sô-cô-la LUMA BONBON', gold: 5 },
    { id: 'a-ntiem', g: 'bonbon', k: 'bonbon.tiem', n: 16, t: 'Phục vụ 16 khách một ván Tiệm ở LUMA BONBON', gold: 5 },
    { id: 'a-ncd20', g: 'bonbon', k: 'bonbon.cd', n: 20, t: 'Giải 20 Khay câu đố ở LUMA BONBON', gold: 5 },
    { id: 'a-ncd60', g: 'bonbon', k: 'bonbon.cd', n: 60, t: 'Giải đủ 60 Khay câu đố ở LUMA BONBON', gold: 20 },
    { id: 'a-lgh1', g: 'slice', k: 'slice.ghep', n: 1, t: 'Ghép ra một đôi phép ở LUMA SLICE', gold: 2 },
    { id: 'a-lgh20', g: 'slice', k: 'slice.ghep', n: 20, t: 'Ghép ra 20 đôi phép ở LUMA SLICE', gold: 5 },
    { id: 'a-ld20', g: 'slice', k: 'slice.dot', n: 20, t: 'Tới đợt 20 ở LUMA SLICE', gold: 10 },
    { id: 'a-lb45', g: 'slice', k: 'slice.best', n: 45000, t: 'Đạt 45.000 điểm Vô tận ở LUMA SLICE', gold: 10 },
    { id: 'a-edau', g: 'roe', k: 'roe.dau', n: 1, t: 'Thắng bot một trận ở LUMA ROE', gold: 5 },
    { id: 'a-edauk', g: 'roe', k: 'roe.daukho', n: 1, t: 'Thắng bot mức Khó ở LUMA ROE', gold: 10 },
    { id: 'a-ekn', g: 'roe', k: 'roe.kn', n: 100, t: 'Dùng kỹ năng cá 100 lần ở LUMA ROE', gold: 5 },
    { id: 'a-rgsao', g: 'reef', k: 'reef.ransao', n: 45, t: 'Đủ 45 sao Giữ Rạn ở LUMA REEF', gold: 20 },
    { id: 'a-rgdem', g: 'reef', k: 'reef.randem', n: 5, t: 'Trụ 5 phút ở Biển đêm của Giữ Rạn', gold: 5 },
    { id: 'a-all7', g: 'plaza', k: 'plaza.games', n: 6, t: 'Chơi thử đủ 6 game', gold: 5 },
    { id: 'a-all5', g: 'plaza', k: 'plaza.games', n: 5, t: 'Chơi thử 5 game', gold: 5 },
    { id: 'a-fr1', g: 'plaza', k: 'plaza.friends', n: 1, t: 'Kết bạn với một người', gold: 2 },
    { id: 'a-fr5', g: 'plaza', k: 'plaza.friends', n: 5, t: 'Có 5 người bạn', gold: 10 }
  ];

  function dayNum(day) { var p = String(day).split('-'); return Math.floor(Date.UTC(+p[0], (+p[1] || 1) - 1, +p[2] || 1) / 864e5); }
  function dailyOf(day) {
    var d = dayNum(day), nghi = d % GAMES.length, buoc = d + BUOC * Math.floor(d / GAMES.length);     // bước 1 mỗi ngày: nhóm nào cũng đi hết mọi việc; thêm BUOC mỗi vòng nghỉ (hệ số đã dò cho 6 game: mọi việc đều có lượt ra) để việc trùng ngày nghỉ không mất hẳn
    return GAMES.map(function (g, gi) { var pool = DAILY[g]; var q = pool[(buoc + gi * 5) % pool.length]; return Object.assign({ g: g }, q); }).filter(function (q, gi) { return gi !== nghi; });
  }
  function load(store) { var o = pj(store.getItem(KEY)); return o && typeof o === 'object' ? o : {}; }
  function save(store, o) { try { store.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function weekNo(day) { return Math.floor((dayNum(day) + 3) / 7); }             // tuần bắt đầu thứ Hai
  function weeklyOf(day) { var w = weekNo(day); return WEEKLY.map(function (p) { return p[w % p.length]; }); }
  function mocOf(o) { return o.mb || (o.bonus ? { m3: 1, m5: 1 } : {}); }      // bản cũ: quà "đủ 4 việc" đã nhận thì coi như xong cả hai rương
  function rows(list, base, claimed, cur) {
    return list.map(function (q) {
      var b = base[q.k], prog = Math.min(q.n, Math.max(0, (cur[q.k] || 0) - (b === undefined ? cur[q.k] || 0 : b)));
      return { id: q.id, g: q.g, game: GAME_NAME[q.g], t: q.t, n: q.n, prog: prog, gold: q.gold, done: prog >= q.n, claimed: !!(claimed && claimed[q.id]) };
    });
  }
  /* mọi thứ của ngày và tuần đang lưu trong o, tính với số liệu cur */
  function calc(o, cur) {
    var daily = rows(dailyOf(o.day), o.base, o.claimed, cur), done = daily.filter(function (q) { return q.done || q.claimed; }).length, mb = mocOf(o);
    var c2 = Object.assign({}, cur, { 'quest.done': n(o.qn) + done });
    return { daily: daily, done: done, moc: MOC.map(function (m) { return { id: m.id, need: m.need, gold: m.gold, done: done >= m.need, claimed: !!mb[m.id] }; }),
      weekly: o.wbase ? rows(weeklyOf(o.wday), o.wbase, o.wclaimed, c2) : [] };
  }
  function no(o, gold) { o.late = o.late || { n: 0, gold: 0 }; o.late.n++; o.late.gold += gold; }
  function owe(o, list) { list.forEach(function (q) { if (q.done && !q.claimed) no(o, q.gold); }); }
  /* số việc ngày đã xong theo tháng (lượt điểm danh bù) */
  function congThang(o, ngay, so) { var m = String(ngay).slice(0, 7); o.qm = { m: m, n: (o.qm && o.qm.m === m ? n(o.qm.n) : 0) + so }; }
  /* chụp số liệu đầu ngày và đầu tuần (nếu chưa có) — gọi ở mọi trang */
  function snap(store, day) {
    var cur = stats(store), o = load(store), s0 = JSON.stringify(o), v;      // stats() trước: lần đầu nó ghi sổ (chuyen)
    if (o.day !== day || !o.base) {
      if (o.day && o.base) { v = calc(o, cur); owe(o, v.daily); owe(o, v.moc); o.qn = n(o.qn) + v.done; congThang(o, o.day, v.done); }
      o.day = day; o.base = Object.assign({}, cur); o.claimed = {}; o.mb = {}; delete o.bonus; if (o.seen) delete o.seen.quest;
    }
    if (!o.wbase || weekNo(o.wday) !== weekNo(day)) {
      if (o.wbase) owe(o, calc(o, cur).weekly);
      o.wday = day; o.wbase = Object.assign({}, cur, { 'quest.done': n(o.qn) }); o.wclaimed = {};
    }
    Object.keys(cur).forEach(function (k) { if (o.base[k] === undefined) o.base[k] = cur[k]; if (o.wbase[k] === undefined) o.wbase[k] = cur[k]; });   // số liệu mới thêm ở bản sau
    o.ach = o.ach || {}; o.dd = gopThang((pj(store.getItem('lpPlazaState')) || {}).checkin || {}, o); o.ciM = Math.max(n(o.ciM), cur['plaza.checkin']);      // dd tính trước ciM
    if (JSON.stringify(o) !== s0) save(store, o);
    return o;
  }
  /* số bạn bè nhiều nhất từng có (Plaza gọi khi máy chủ trả danh sách) */
  function friends(store, c) { var o = load(store); if (n(c) > n(o.fr)) { o.fr = n(c); save(store, o); } }
  /* số việc ngày đã xong trong tháng của `day`, tính cả hôm nay */
  function monthDone(store, day) {
    var o = snap(store, day), m = String(day).slice(0, 7);
    return (o.qm && o.qm.m === m ? n(o.qm.n) : 0) + calc(o, stats(store)).done;
  }
  /* ---- tách app (24/12/2026, docs/KE-HOACH-TACH-APP.md): LUMA CARD không còn trong World.
     Chạy một lần khi sổ chưa có `pk`: chốt điểm cấp Plaza lấy từ Card; việc Card (ngày, tuần, thành tích) đã xong mà chưa nhận thì trả Vàng vào `late`;
     việc ngày của game khác không còn trong danh sách hôm nay (vì đổi vòng xoay) cũng trả luôn. Bảng dưới là việc Card và vòng xoay cũ, chỉ để tính lần này. */
  var CU_NGAY = [['p-hand', 'poker.hand', 15, 2], ['p-win', 'poker.win', 5, 2], ['p-sd', 'poker.sd', 2, 2], ['p-sng', 'poker.sng', 1, 3], ['p-top', 'poker.sngTop', 1, 3], ['p-allin', 'poker.allin', 1, 2], ['p-throw', 'poker.throw', 3, 2], ['p-coach', 'poker.coach', 1, 2], ['p-flush', 'poker.cat5', 1, 3]];
  var CU_TUAN = [['w-p100', 'poker.hand', 100, 6], ['w-psng', 'poker.sng', 4, 6], ['w-pwin', 'poker.win', 25, 6]];
  var CU_TICH = [['a-p1', 'poker.hand', 1, 2, 'm1'], ['a-p2', 'poker.win', 1, 2, 'm2'], ['a-p3', 'poker.coach', 1, 2, 'm3'], ['a-p4', 'poker.sng', 1, 5, 'm4'], ['a-p5', 'poker.sd', 5, 5, 'm5'], ['a-p6', 'poker.sngTop', 1, 5, 'm6'], ['a-p7', 'poker.throw', 1, 2, 'm7'], ['a-p8', 'poker.sngWin', 1, 10, 'm8'],
    ['a-p100', 'poker.hand', 100, 5, 'a-hands100'], ['a-p1000', 'poker.hand', 1000, 20, 'a-hands1000'], ['a-fh', 'poker.cat6', 1, 5, 'a-fh'], ['a-quads', 'poker.cat7', 1, 10, 'win-quads'], ['a-sf', 'poker.cat8', 1, 40, 'a-sf'], ['a-bluff', 'poker.bluff', 3, 5, 'a-bluff'], ['a-sng10', 'poker.sngWin', 10, 20, 'a-sng10'],
    ['a-ptut', 'poker.tut', 1, 2], ['a-rk16', 'poker.rankup', 4, 10], ['a-rk12', 'poker.rankup', 8, 20], ['a-rk8', 'poker.rankup', 12, 30], ['a-rk4', 'poker.rankup', 16, 40], ['a-rk1', 'poker.rankup', 19, 60]];
  function viecCuaNgayCu(day) {      // vòng xoay 7 game trước ngày tách: Card đứng đầu, nghỉ hai game mỗi ngày
    var d = dayNum(day), nghi = d % 7, buoc = d + 4 * Math.floor(d / 7);
    return [null].concat(GAMES).map(function (g, gi) {
      if (gi === nghi || gi === (nghi + 3) % 7) return null;
      if (!g) { var c = CU_NGAY[buoc % CU_NGAY.length]; return { id: c[0], k: c[1], n: c[2], gold: c[3] }; }
      var pool = DAILY[g]; return pool[(buoc + gi * 5) % pool.length];
    }).filter(Boolean);
  }
  function chuyen(store, cur) {
    var o = load(store); if (o.pk !== undefined) return;
    o.pk = n(cur['poker.hand']);
    var old = pokerOld(store), dat = {};
    if (o.day && o.base) {
      var cu = rows(viecCuaNgayCu(o.day), o.base, o.claimed, cur), moi = {}, them = 0;
      var homNay = rows(dailyOf(o.day), o.base, o.claimed, cur), xong = function (l) { return l.filter(function (q) { return q.done || q.claimed; }).length; };
      homNay.forEach(function (q) { moi[q.id] = 1; });
      cu.forEach(function (q) { if (!moi[q.id] && (q.done || q.claimed)) { them++; if (!q.claimed) { no(o, q.gold); o.claimed = o.claimed || {}; o.claimed[q.id] = 1; } } });
      var mb = mocOf(o), a = xong(cu), b = xong(homNay);
      MOC.forEach(function (m) { if (a >= m.need && b < m.need && !mb[m.id]) { no(o, m.gold); mb[m.id] = 1; } });
      o.mb = mb; delete o.bonus;
      o.qn = n(o.qn) + them; congThang(o, o.day, them);       // việc đã xong không mất khỏi "xong 12 nhiệm vụ" và lượt bù
    }
    if (o.wbase && o.wday) {
      var t = CU_TUAN[weekNo(o.wday) % CU_TUAN.length], goc = o.wbase[t[1]], da = !!(o.wclaimed && o.wclaimed[t[0]]);
      if (!da && goc !== undefined && n(cur[t[1]]) - goc >= t[2]) { no(o, t[3]); da = true; }
      if (da) { o.wclaimed = o.wclaimed || {}; o.wclaimed[weeklyOf(o.wday)[1].id] = 1; }      // đã lĩnh phần này của tuần thì việc thay vào coi như đã nhận
    }
    CU_TICH.forEach(function (a) {
      var id = a[0]; if (n(cur[a[1]]) < a[2]) return; dat[id] = 1;
      if (o.ach && o.ach[id] || a[4] && old[a[4]]) return;
      no(o, a[3]); o.ach = o.ach || {}; o.ach[id] = 1;
    });
    // "chơi thử N game" trước đây tính cả Card
    [['a-all7', 7, 6], ['a-all5', 5, 5]].forEach(function (a) {
      if (o.ach && o.ach[a[0]] || cur['plaza.games'] >= a[2] || cur['plaza.games'] + (o.pk > 0 ? 1 : 0) < a[1]) return;
      no(o, 5); o.ach = o.ach || {}; o.ach[a[0]] = 1;
    });
    o.cd = dat; save(store, o);
  }
  /* thành tích Card đã đạt trước khi tách: Shop trao món mở bằng thành tích đó (plaza/shop.js) */
  function cardDone(store) { stats(store); return load(store).cd || {}; }
  /* thành tích đã nhận bên Poker cũ, hồi đó có trả Vàng. Từ 22/12 trang Thành tích của Poker chỉ trả Chip và ghi 2 */
  function pokerOld(store) {
    var w = pj(store.getItem('lpWallet')), d = w && typeof w.d === 'string' ? pj(w.d) : null, out = {};
    if (!d) return out;
    var mainI = d.main && d.main.i || 0, ids = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8'];
    for (var i = 0; i < mainI && i < ids.length; i++) out[ids[i]] = 1;
    var sc = d.side && d.side.claimed || {}; Object.keys(sc).forEach(function (k) { if (sc[k] === 1) out[k] = 1; });
    return out;
  }
  function view(store, day) {
    var o = snap(store, day), cur = stats(store);
    var c = calc(o, cur);
    var ach = ACH.map(function (a) {
      var claimed = !!(o.ach && o.ach[a.id]);
      var prog = Math.min(a.n, cur[a.k] || 0);
      return { id: a.id, g: a.g, game: GAME_NAME[a.g], t: a.t, n: a.n, prog: prog, gold: a.gold, done: prog >= a.n, claimed: claimed };
    });
    return { day: day, daily: c.daily, done: c.done, moc: c.moc, weekly: c.weekly, daysLeft: 7 - (dayNum(day) + 3) % 7, late: o.late || null, ach: ach };
  }
  /* nhận thưởng: kind 'daily' | 'moc' (rương 3/5 việc) | 'weekly' | 'late' (thưởng cũ chưa nhận) | 'ach'. Trả {gold} hoặc null (chưa đủ / đã nhận) */
  function claim(store, day, kind, id) {
    var v = view(store, day), o = load(store), noi = { daily: 'claimed', moc: 'mb', weekly: 'wclaimed' }[kind];
    if (noi) {
      var q = v[kind].filter(function (x) { return x.id === id; })[0]; if (!q || !q.done || q.claimed) return null;
      if (kind === 'moc') { o.mb = mocOf(o); delete o.bonus; }
      o[noi] = o[noi] || {}; o[noi][id] = 1; save(store, o); return { gold: q.gold };
    }
    if (kind === 'late') { if (!o.late) return null; var l = o.late; delete o.late; if (l.chips) o.cc = n(o.cc) + n(l.chips); save(store, o); return { gold: n(l.gold) }; }      // Chip còn nợ từ việc Card: cất ở cc
    if (kind === 'ach') {
      var a = v.ach.filter(function (x) { return x.id === id; })[0]; if (!a || !a.done || a.claimed) return null;
      o.ach = o.ach || {}; o.ach[id] = 1; save(store, o); return { gold: a.gold };
    }
    return null;
  }
  /* phần thưởng đang chờ của tab Nhiệm vụ, theo thứ tự nhận: [{kind, id, gold}] */
  function waiting(v) {
    var out = v.late ? [{ kind: 'late', id: 'late', gold: v.late.gold }] : [];
    ['daily', 'moc', 'weekly'].forEach(function (k) { v[k].forEach(function (q) { if (q.done && !q.claimed) out.push({ kind: k, id: q.id, gold: q.gold }); }); });
    return out;
  }
  /* số việc đã xong mà chưa nhận (chấm đỏ) */
  function ready(store, day) { var v = view(store, day); return waiting(v).length + v.ach.filter(function (a) { return a.done && !a.claimed; }).length; }
  /* "đã xem": nhóm 'quest' / 'ach'. Chấm đỏ = có việc đã xong mà người chơi CHƯA từng thấy trong bảng; mở bảng là tắt, việc mới xong lại bật. */
  function readyIds(store, day, group, extra) {
    var v = view(store, day), out = [];
    if (group === 'quest') { waiting(v).forEach(function (q) { out.push(q.id); }); (extra || []).forEach(function (x) { out.push(x); }); }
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

  var API = { monthDone: monthDone, cardDone: cardDone, CARD_ACH: CU_TICH.map(function (a) { return a[0]; }), level: level, capCua: capCua, friends: friends, readyIds: readyIds, unseen: unseen, markSeen: markSeen, profile: profile, stats: stats, dailyOf: dailyOf, snap: snap, view: view, claim: claim, ready: ready, localDay: localDay, weeklyOf: weeklyOf, waiting: waiting, DAILY: DAILY, WEEKLY: WEEKLY, MOC: MOC, ACH: ACH, GAME_NAME: GAME_NAME };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.LumaQuests = API;
})(typeof window !== 'undefined' ? window : globalThis);
