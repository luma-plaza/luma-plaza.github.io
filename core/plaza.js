/* LUMA PLAZA — lõi danh mục game con & ví chung (thuần logic, chạy được trong Node để test).
 * - Quản lý danh sách game con (Poker đang mở; Đấu trường, Phiêu lưu sắp mở).
 * - Quản lý quy đổi Vàng ↔ Chip (Chip → Vàng mất 10%, có trần ngày; khớp core/economy.js của LUMA POKER).
 * - Quà điểm danh Plaza (vàng) & đồng bộ số dư từ máy chủ VAULT.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PLAZA_CORE = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var API = {
    dev: 'http://127.0.0.1:8787',
    live: typeof LumaMay === 'object' ? LumaMay.that : ''   // kit/may-chu.js
  };
  var GOOGLE_CLIENT_ID = '965413648749-pacces0qq6btdtvhh2ji5jjd4t4iu9bu.apps.googleusercontent.com';

  // Gói đổi Vàng → Chip Poker (Vàng quý hiếm: 1 Vàng = 3.000 Chip)
  var EXCHANGE = [
    { id: 'x1', gold: 1, chips: 3000 },
    { id: 'x5', gold: 5, chips: 15000 },
    { id: 'x20', gold: 20, chips: 60000 }
  ];
  // đổi ngược Chip ra Vàng (Sếp chốt 23/12/2026): trả thêm phí 10%: 1 Vàng = 3.300 Chip, trong khi mua vào mọi gói đều 1 Vàng = 3.000 Chip.
  // Đổi giá EXCHANGE thì phải xem lại SELL (bài kiểm chặn vòng có lời). Trần SELL_DAY Vàng mỗi ngày (ngày UTC).
  var SELL = [
    { id: 's10', chips: 33000, gold: 10 },
    { id: 's50', chips: 165000, gold: 50 },
    { id: 's100', chips: 330000, gold: 100 }
  ];
  var SELL_DAY = 100;

  // Điểm danh theo lịch tháng + điểm danh bù + mốc tích lũy tháng (giữ Vàng quý giá)
  var CHECKIN_GOLD = [1, 1, 1, 2, 2, 3, 5]; // giữ tương thích cũ
  var MAKEUP_FREE = 3;
  var MAKEUP_MAX = 8;
  var MAKEUP_HANDS_PER = 5;
  var MILESTONE_GOLD = { 7: 5, 14: 10, 21: 15, full: 30 };

  var GAMES = [
    {
      id: 'poker',
      name: 'LUMA CARD',
      sub: "Texas Hold'em & Sit & Go",
      desc: 'Đấu trí trên bàn casino 9 ghế cùng bạn bè và đối thủ AI. Chơi bài, làm nhiệm vụ & thành tích để nhận cả Chip lẫn Vàng.',
      status: 'live',
      badge: 'Đang mở',
      accent: 'gold',
      currency: 'Chip & Vàng',
      earnGold: true,
      localPath: 'poker/index.html',
      liveUrl: 'poker/index.html'
    },
    {
      id: 'blocks',
      name: 'LUMA Blocks',
      sub: 'Xếp hình · Xóa dòng · Đổi Vàng',
      desc: 'Xếp khối rơi, xóa dòng liên tiếp, đạt mốc điểm là nhận ngay Vàng chung toàn Plaza (tối đa 100 Vàng mỗi ngày).',
      status: 'live',
      badge: 'Đang mở',
      accent: 'green',
      currency: 'Vàng',
      earnGold: true,
      localPath: 'blocks/index.html',
      liveUrl: 'blocks/index.html'
    },
    {
      id: 'swim',
      name: 'LUMA Swim',
      sub: 'Bơi vô tận · Né lưới · Đổi Vàng',
      desc: 'Điều khiển cá lao đi dưới đại dương, vuốt đổi làn, nhảy qua san hô, lặn dưới lưới. Cá nuôi trong Hồ Cá có kỹ năng riêng. Chế độ nào cũng có Vàng chung (tối đa 100 Vàng mỗi ngày).',
      status: 'live',
      badge: 'Đang mở',
      accent: 'blue',
      currency: 'Vàng',
      earnGold: true,
      localPath: 'swim/index.html',
      liveUrl: 'swim/index.html'
    },
    {
      id: 'slice',
      name: 'LUMA Slice',
      sub: 'Chém quả · Né gai · Đổi Vàng',
      desc: 'Vuốt chém quả bay, né cầu gai, chọn phép cho lưỡi dao sau mỗi đợt. Ba chế độ đều có Vàng chung (tối đa 100 Vàng mỗi ngày).',
      status: 'live',
      badge: 'Đang mở',
      accent: 'gold',
      currency: 'Vàng',
      earnGold: true,
      localPath: 'slice/index.html',
      liveUrl: 'slice/index.html'
    },
    {
      id: 'fish',
      name: 'LUMA Hồ Cá',
      sub: 'LUMA Reef · Nuôi cá · Săn biến dị',
      desc: 'Thả cá vào bể kính VIP, cho ăn, săn biến dị Hoàng kim / Cầu vồng và giao đơn mỗi ngày, hoặc xây đàn cá giữ rạn ở chế độ Giữ Rạn, để kiếm Vàng chung toàn Plaza.',
      status: 'live',
      badge: 'Đang mở',
      accent: 'plum',
      currency: 'Vàng',
      earnGold: true,
      localPath: 'fish/index.html',
      liveUrl: 'fish/index.html'
    },
    {
      id: 'bonbon',
      name: 'LUMA Bonbon',
      sub: 'Ghép kẹo · 80 màn · Đổi Vàng',
      desc: 'Đổi chỗ hai viên bonbon để ghép ba viên cùng màu, tạo viên xé, viên nổ và Cầu vồng, phá băng, hộp quà, sô-cô-la. Ngoài 80 màn còn có Thử thách ngày, Đấu đầu bếp, Giờ vàng, Hầm sô-cô-la, Tiệm đông khách và Khay câu đố (tối đa 100 Vàng mỗi ngày).',
      status: 'live',
      badge: 'Đang mở',
      accent: 'gold',
      currency: 'Vàng',
      earnGold: true,
      localPath: 'bonbon/index.html',
      liveUrl: 'bonbon/index.html'
    },
    {
      id: 'roe',
      name: 'LUMA ROE',
      sub: 'Bắn trứng cá · Biển sâu',
      desc: 'Bắn trứng cá dưới biển sâu: ghép ba trứng cùng màu cho nở, cắt chỗ bám cho rụng cả chùm. Vô tận, 30 màn giải đố, thử thách ngày và đấu bot (tối đa 100 Vàng mỗi ngày).',
      status: 'live',
      badge: 'Đang mở',
      accent: 'plum',
      currency: 'Vàng',
      earnGold: true,
      localPath: 'roe/index.html',
      liveUrl: 'roe/index.html'
    }
  ];

  function freshState() {
    return {
      v: 1,
      gold: 0,
      chips: 20000,
      cap: null,
      checkin: { month: '', days: [], makeupDays: [], makeupUsed: 0, milestones: [], day: '', streak: 0 },
      syncedAt: 0,
      walletAt: 0
    };
  }

  function parseDay(iso) {
    var p = String(iso || '').split('-');
    var y = +p[0] || 2026, m = +p[1] || 1, d = +p[2] || 1;
    var daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
    var jsDow = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(); // 0=CN..6=T7
    var firstDow = (jsDow + 6) % 7; // 0=T2..6=CN
    var ym = y + '-' + (m < 10 ? '0' + m : String(m));
    return { y: y, m: m, d: Math.min(Math.max(1, d), daysInMonth), ym: ym, daysInMonth: daysInMonth, firstDow: firstDow };
  }

  function dayReward(day, daysInMonth) {
    if (day === daysInMonth) return 5;
    if (day % 7 === 0) return 3;
    return 1;
  }

  function monthMilestones(daysInMonth) {
    return [
      { need: 7, gold: MILESTONE_GOLD[7] },
      { need: 14, gold: MILESTONE_GOLD[14] },
      { need: 21, gold: MILESTONE_GOLD[21] },
      { need: daysInMonth, gold: MILESTONE_GOLD.full }
    ];
  }

  function ensureCheckinMonth(st, today) {
    var info = parseDay(today);
    if (!st.checkin || typeof st.checkin !== 'object') {
      st.checkin = { month: info.ym, days: [], makeupDays: [], makeupUsed: 0, milestones: [], day: '', streak: 0 };
    }
    var c = st.checkin;
    if (c.month !== info.ym) {
      var days = [];
      // chuyển đổi dữ liệu điểm danh kiểu cũ nếu đã nhận trong cùng tháng này
      if (c.day && String(c.day).slice(0, 7) === info.ym) {
        var oldD = parseDay(c.day).d;
        if (oldD >= 1 && oldD <= info.daysInMonth) days.push(oldD);
      }
      st.checkin = {
        month: info.ym,
        days: days,
        makeupDays: [],
        makeupUsed: 0,
        milestones: [],
        day: days.length ? c.day : '',
        streak: days.length
      };
    } else {
      if (!Array.isArray(c.days)) c.days = [];
      if (!Array.isArray(c.makeupDays)) c.makeupDays = [];
      if (!Array.isArray(c.milestones)) c.milestones = [];
      if (typeof c.makeupUsed !== 'number') c.makeupUsed = c.makeupDays.length;
    }
    return info;
  }

  function makeupQuota(st, today, pokerHands) {
    ensureCheckinMonth(st, today);
    var bonus = Math.floor(Math.max(0, Number(pokerHands) || 0) / MAKEUP_HANDS_PER);
    var total = Math.min(MAKEUP_MAX, MAKEUP_FREE + bonus);
    var used = st.checkin.makeupUsed || 0;
    return { total: total, used: used, left: Math.max(0, total - used) };
  }

  function checkin(st, today) {
    if (!st || !today) return null;
    var info = ensureCheckinMonth(st, today);
    var c = st.checkin;
    if (c.days.indexOf(info.d) >= 0) return null;
    c.days.push(info.d);
    c.days.sort(function (a, b) { return a - b; });
    c.day = today;
    c.streak = c.days.length;
    var gold = dayReward(info.d, info.daysInMonth);
    st.gold = (st.gold || 0) + gold;
    return { day: info.d, gold: gold, totalDays: c.days.length, month: info.ym, daysInMonth: info.daysInMonth };
  }

  function makeupCheckin(st, today, targetDay, pokerHands) {
    if (!st || !today) return { ok: false, err: 'Thiếu thông tin ngày.' };
    var info = ensureCheckinMonth(st, today);
    var d = Math.floor(Number(targetDay));
    if (!(d >= 1 && d < info.d)) return { ok: false, err: 'Chỉ điểm danh bù được các ngày đã qua trong tháng.' };
    var c = st.checkin;
    if (c.days.indexOf(d) >= 0) return { ok: false, err: 'Ngày ' + d + ' đã điểm danh rồi.' };
    var q = makeupQuota(st, today, pokerHands);
    if (q.left <= 0) return { ok: false, err: 'Đã hết lượt điểm danh bù tháng này (chơi thêm 5 ván Poker để mở thêm lượt).' };
    c.days.push(d);
    c.days.sort(function (a, b) { return a - b; });
    if (c.makeupDays.indexOf(d) < 0) c.makeupDays.push(d);
    c.makeupUsed = (c.makeupUsed || 0) + 1;
    c.streak = c.days.length;
    var gold = dayReward(d, info.daysInMonth);
    st.gold = (st.gold || 0) + gold;
    return { ok: true, day: d, gold: gold, totalDays: c.days.length, left: Math.max(0, q.total - c.makeupUsed), month: info.ym };
  }

  function claimMilestone(st, today, need) {
    if (!st || !today) return { ok: false, err: 'Thiếu thông tin ngày.' };
    var info = ensureCheckinMonth(st, today);
    var list = monthMilestones(info.daysInMonth);
    var m = list.filter(function (x) { return x.need === need; })[0];
    if (!m) return { ok: false, err: 'Không có mốc này.' };
    var c = st.checkin;
    if (c.milestones.indexOf(need) >= 0) return { ok: false, err: 'Mốc này đã nhận rồi.' };
    if (c.days.length < need) return { ok: false, err: 'Cần đủ ' + need + ' ngày điểm danh trong tháng.' };
    c.milestones.push(need);
    st.gold = (st.gold || 0) + m.gold;
    return { ok: true, need: need, gold: m.gold };
  }

  function applyVault(st, v, now) {
    if (!st || !v || typeof v.chips !== 'number' || typeof v.gold !== 'number') return st;
    st.chips = Math.max(0, Math.floor(v.chips));
    st.gold = Math.max(0, Math.floor(v.gold));
    if (v.cap) st.cap = v.cap;
    st.syncedAt = now || Date.now();
    return st;
  }

  function exchangeLocal(st, packId) {
    var p = EXCHANGE.filter(function (x) { return x.id === packId; })[0];
    if (!p) return { ok: false, err: 'Không có gói này' };
    if ((st.gold || 0) < p.gold) return { ok: false, err: 'Thiếu ' + (p.gold - (st.gold || 0)) + ' vàng' };
    st.gold -= p.gold;
    st.chips = (st.chips || 0) + p.chips;
    return { ok: true, pack: p };
  }

  // used = số Vàng đã đổi từ Chip trong hôm nay
  function sellLocal(st, packId, used) {
    var p = SELL.filter(function (x) { return x.id === packId; })[0];
    if (!p) return { ok: false, err: 'Không có gói này' };
    if ((used || 0) + p.gold > SELL_DAY) return { ok: false, err: 'Hôm nay chỉ còn đổi được ' + Math.max(0, SELL_DAY - (used || 0)) + ' vàng' };
    if ((st.chips || 0) < p.chips) return { ok: false, err: 'Thiếu ' + (p.chips - (st.chips || 0)) + ' chip' };
    st.chips -= p.chips;
    st.gold = (st.gold || 0) + p.gold;
    return { ok: true, pack: p };
  }

  function gameById(id) {
    return GAMES.filter(function (g) { return g.id === id; })[0] || null;
  }

  function resolveUrl(game, isLocal) {
    if (!game || game.status !== 'live') return null;
    return isLocal ? game.localPath : game.liveUrl;
  }

  function fmt(n) {
    n = Math.floor(Number(n) || 0);
    var trim = function (x) { return x.replace(/\.?0+$/, ''); };
    if (n >= 1e9) return trim((n / 1e9).toFixed(2)) + 'B';
    if (n >= 1e6) return trim((n / 1e6).toFixed(2)) + 'M';
    if (n >= 1e3) return trim((n / 1e3).toFixed(2)) + 'K';
    return String(n);
  }

  return {
    API: API,
    GOOGLE_CLIENT_ID: GOOGLE_CLIENT_ID,
    EXCHANGE: EXCHANGE,
    SELL: SELL,
    SELL_DAY: SELL_DAY,
    CHECKIN_GOLD: CHECKIN_GOLD,
    MAKEUP_FREE: MAKEUP_FREE,
    MAKEUP_MAX: MAKEUP_MAX,
    MAKEUP_HANDS_PER: MAKEUP_HANDS_PER,
    GAMES: GAMES,
    freshState: freshState,
    parseDay: parseDay,
    dayReward: dayReward,
    monthMilestones: monthMilestones,
    ensureCheckinMonth: ensureCheckinMonth,
    makeupQuota: makeupQuota,
    checkin: checkin,
    makeupCheckin: makeupCheckin,
    claimMilestone: claimMilestone,
    applyVault: applyVault,
    exchangeLocal: exchangeLocal,
    sellLocal: sellLocal,
    gameById: gameById,
    resolveUrl: resolveUrl,
    fmt: fmt
  };
});
