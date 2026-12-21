/* LUMA POKER — lá bài, bộ bài, xáo, đánh giá tay 7 lá (thuần logic, chạy được trong Node và Web Worker).
 * Mã lá: 0..51, hạng = c >> 2 (0 = 2 … 12 = A), chất = c & 3 (0 ♠, 1 ♥, 2 ♦, 3 ♣).
 * Điểm tay: số nguyên, càng lớn càng mạnh: hạng tay << 20 | 5 lá quyết định (mỗi lá 4 bit).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LP_CARDS = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var RANKS = '23456789TJQKA', SUITS = '♠♥♦♣', SUIT_ASCII = 'shdc';
  var CAT = ['Mậu thầu', 'Đôi', 'Thú', 'Sám cô', 'Sảnh', 'Thùng', 'Cù lũ', 'Tứ quý', 'Thùng phá sảnh'];
  var CAT_EN = ['High Card', 'One Pair', 'Two Pair', 'Three of a Kind', 'Straight', 'Flush', 'Full House', 'Four of a Kind', 'Straight Flush'];
  var rank = function (c) { return c >> 2; }, suit = function (c) { return c & 3; };
  function name(c) { return RANKS[c >> 2] + SUITS[c & 3]; }
  function parse(s) { // "As", "Td", "9♥"
    var r = RANKS.indexOf(s[0].toUpperCase()), u = SUIT_ASCII.indexOf(s[1]); if (u < 0) u = SUITS.indexOf(s[1]);
    if (r < 0 || u < 0) throw new Error('lá sai: ' + s); return r * 4 + u;
  }
  // Số ngẫu nhiên an toàn (crypto) cho xáo bài thật; test truyền rng có hạt giống.
  function cryptoRng() {
    var c = (typeof crypto !== 'undefined' && crypto.getRandomValues) ? crypto : null;
    if (!c) { try { c = require('crypto').webcrypto; } catch (e) {} }
    var buf = new Uint32Array(64), i = 64;
    return function () { if (i >= 64) { c.getRandomValues(buf); i = 0; } return buf[i++] / 4294967296; };
  }
  function seeded(seed) { // mulberry32, chỉ để test và tái hiện ván
    var a = seed >>> 0;
    return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function deck(rng) { // Fisher–Yates
    var d = []; for (var i = 0; i < 52; i++) d.push(i);
    for (var j = 51; j > 0; j--) { var k = Math.floor(rng() * (j + 1)); var t = d[j]; d[j] = d[k]; d[k] = t; }
    return d;
  }
  // lá cao nhất của sảnh trong mặt nạ hạng (13 bit), -1 nếu không có. Sảnh A-2-3-4-5 trả 3 (lá 5).
  function straightHigh(mask) {
    var m = mask | ((mask >> 12) & 1 ? 0 : 0);
    for (var hi = 12; hi >= 4; hi--) { var need = 31 << (hi - 4); if ((mask & need) === need) return hi; }
    if ((mask & 0x100F) === 0x100F) return 3; // A2345
    return -1;
  }
  function pack(cat, ks) { var s = cat; for (var i = 0; i < 5; i++) s = s * 16 + (ks[i] || 0); return s; }
  // Đánh giá 5–7 lá. Trả về điểm (số). Nhanh: không cấp phát mảng lớn.
  function evaluate(cards) {
    var cnt = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], sc = [0, 0, 0, 0], sm = [0, 0, 0, 0], mask = 0, i, c, r;
    for (i = 0; i < cards.length; i++) { c = cards[i]; r = c >> 2; cnt[r]++; sc[c & 3]++; sm[c & 3] |= 1 << r; mask |= 1 << r; }
    var fs = -1; for (i = 0; i < 4; i++) if (sc[i] >= 5) fs = i;
    if (fs >= 0) {
      var sh = straightHigh(sm[fs]); if (sh >= 0) return pack(8, [sh]);
    }
    var quad = -1, trips = [], pairs = [], singles = [];
    for (r = 12; r >= 0; r--) {
      if (cnt[r] === 4) quad = r; else if (cnt[r] === 3) trips.push(r); else if (cnt[r] === 2) pairs.push(r); else if (cnt[r] === 1) singles.push(r);
    }
    if (quad >= 0) { var k4 = -1; for (r = 12; r >= 0; r--) if (r !== quad && cnt[r]) { k4 = r; break; } return pack(7, [quad, k4]); }
    if (trips.length && (trips.length > 1 || pairs.length)) { var p2 = trips.length > 1 ? trips[1] : -1; if (pairs.length && pairs[0] > p2) p2 = pairs[0]; return pack(6, [trips[0], p2]); }
    if (fs >= 0) { var ks = []; for (r = 12; r >= 0 && ks.length < 5; r--) if (sm[fs] & (1 << r)) ks.push(r); return pack(5, ks); }
    var st = straightHigh(mask); if (st >= 0) return pack(4, [st]);
    if (trips.length) return pack(3, [trips[0]].concat(singles.slice(0, 2)));
    if (pairs.length >= 2) { var kk = -1; for (r = 12; r >= 0; r--) if (cnt[r] && r !== pairs[0] && r !== pairs[1]) { kk = r; break; } return pack(2, [pairs[0], pairs[1], kk]); }
    if (pairs.length) return pack(1, [pairs[0]].concat(singles.slice(0, 3)));
    return pack(0, singles.slice(0, 5));
  }
  function category(score) { return Math.floor(score / 1048576); }
  // 5 lá tạo nên tay mạnh nhất (để tô sáng trên bàn). Chậm hơn evaluate, chỉ gọi khi cần hiển thị.
  function best5(cards) {
    var best = -1, pick = null, n = cards.length;
    for (var a = 0; a < n; a++) for (var b = a + 1; b < n; b++) for (var c = b + 1; c < n; c++) for (var d = c + 1; d < n; d++) for (var e = d + 1; e < n; e++) {
      var h = [cards[a], cards[b], cards[c], cards[d], cards[e]], s = evaluate(h); if (s > best) { best = s; pick = h; }
    }
    return { score: best, cards: pick, cat: category(best), name: CAT[category(best)] };
  }
  // tên đầy đủ kiểu "Cù lũ K đầy 8"
  var RN = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
  function describe(score) {
    var cat = category(score), k = []; for (var i = 4; i >= 0; i--) k.push(Math.floor(score / Math.pow(16, i)) % 16);
    switch (cat) {
      case 8: return k[0] === 12 ? 'Thùng phá sảnh lớn' : 'Thùng phá sảnh ' + RN[k[0]];
      case 7: return 'Tứ quý ' + RN[k[0]];
      case 6: return 'Cù lũ ' + RN[k[0]] + ' đầy ' + RN[k[1]];
      case 5: return 'Thùng ' + RN[k[0]];
      case 4: return 'Sảnh ' + RN[k[0]];
      case 3: return 'Sám cô ' + RN[k[0]];
      case 2: return 'Thú ' + RN[k[0]] + ' và ' + RN[k[1]];
      case 1: return 'Đôi ' + RN[k[0]];
      default: return 'Mậu thầu ' + RN[k[0]];
    }
  }
  return { RANKS: RANKS, SUITS: SUITS, CAT: CAT, CAT_EN: CAT_EN, rank: rank, suit: suit, name: name, parse: parse,
    cryptoRng: cryptoRng, seeded: seeded, deck: deck, evaluate: evaluate, category: category, best5: best5, describe: describe, straightHigh: straightHigh };
});
