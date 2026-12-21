/* LUMA PLAZA — lõi danh mục game con & ví chung (thuần logic, chạy được trong Node để test).
 * - Quản lý danh sách game con (Poker đang mở; Nông trại, Đấu trường, Phiêu lưu sắp mở).
 * - Quản lý quy đổi Vàng → Chip (một chiều, khớp core/economy.js của LUMA POKER).
 * - Quà điểm danh Plaza (vàng) & đồng bộ số dư từ máy chủ VAULT.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PLAZA_CORE = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var API = {
    dev: 'http://127.0.0.1:8787',
    live: 'https://luma-poker.haiduy2405.workers.dev'
  };
  var GOOGLE_CLIENT_ID = '965413648749-pacces0qq6btdtvhh2ji5jjd4t4iu9bu.apps.googleusercontent.com';

  // Gói đổi Vàng → Chip Poker (một chiều, khớp LUMA-POKER core/economy.js)
  var EXCHANGE = [
    { id: 'x5', gold: 5, chips: 10000 },
    { id: 'x20', gold: 20, chips: 45000 },
    { id: 'x50', gold: 50, chips: 125000 }
  ];

  // Quà điểm danh Plaza (vàng theo chuỗi 7 ngày, khớp giá tạm LUMA-POKER)
  var CHECKIN_GOLD = [5, 5, 8, 8, 10, 12, 20];

  var GAMES = [
    {
      id: 'poker',
      name: 'LUMA POKER',
      sub: "Texas Hold'em & Sit & Go",
      desc: 'Đấu trí trên bàn casino 9 ghế cùng bạn bè và đối thủ AI. Chơi bài, làm nhiệm vụ & thành tích để nhận cả Chip lẫn Vàng.',
      status: 'live',
      badge: 'Đang mở',
      accent: 'gold',
      currency: 'Chip & Vàng',
      earnGold: true,
      localPath: '../LUMA-POKER/index.html',
      liveUrl: 'https://duynh2405.github.io/luma-poker/'
    },
    {
      id: 'farm',
      name: 'Nông trại',
      sub: 'Trồng trọt · Thu hoạch · Giao đơn',
      desc: 'Gieo hạt, nuôi thú và hoàn thành đơn hàng mỗi ngày để thu Vàng mang về toàn Plaza.',
      status: 'soon',
      badge: 'Sắp mở',
      accent: 'green',
      currency: 'Vàng',
      earnGold: true
    },
    {
      id: 'arena',
      name: 'Đấu trường',
      sub: 'Đối kháng nhanh · Xếp hạng',
      desc: 'Trận đấu 2–3 phút căng thẳng, leo hạng theo mùa và rinh thưởng Vàng mỗi tuần.',
      status: 'soon',
      badge: 'Sắp mở',
      accent: 'red',
      currency: 'Vàng',
      earnGold: true
    },
    {
      id: 'adventure',
      name: 'Phiêu lưu',
      sub: 'Vượt ải · Săn kho báu',
      desc: 'Khám phá bản đồ, hạ trùm và mở rương kho báu chứa Vàng cùng đồ trang trí hiếm.',
      status: 'soon',
      badge: 'Sắp mở',
      accent: 'plum',
      currency: 'Vàng',
      earnGold: true
    }
  ];

  function freshState() {
    return {
      v: 1,
      gold: 0,
      chips: 20000,
      cap: null,
      checkin: { day: '', streak: 0 },
      syncedAt: 0,
      walletAt: 0
    };
  }

  function dayNum(d) {
    var p = String(d).split('-');
    return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5);
  }

  function checkin(st, today) {
    if (!st || !today) return null;
    if (!st.checkin) st.checkin = { day: '', streak: 0 };
    if (st.checkin.day === today) return null;
    var cont = st.checkin.day && dayNum(today) - dayNum(st.checkin.day) === 1;
    var streak = cont ? st.checkin.streak + 1 : 1;
    var gold = CHECKIN_GOLD[(streak - 1) % CHECKIN_GOLD.length];
    st.checkin = { day: today, streak: streak };
    st.gold = (st.gold || 0) + gold;
    return { day: streak, gold: gold };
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
    CHECKIN_GOLD: CHECKIN_GOLD,
    GAMES: GAMES,
    freshState: freshState,
    checkin: checkin,
    applyVault: applyVault,
    exchangeLocal: exchangeLocal,
    gameById: gameById,
    resolveUrl: resolveUrl,
    fmt: fmt
  };
});
