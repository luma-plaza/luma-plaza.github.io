/* LUMA POKER — Thử thách ngày "Tình huống": mỗi ngày 5 tình huống bài cho sẵn (hạt giống theo ngày),
 * người chơi chọn Bỏ / Theo / Tố; đáp án chấm bằng xác suất thắng (equity) so với mức cần theo (pot odds).
 * Thuần logic (chạy được trong Node), không chạm DOM. Mọi số tiền tính theo BB.
 *   make('2026-12-22') → { day, items:[{ n, street, hole, board, opp, pot, toCall, eq, need, best, ok:[..] }] }  (cùng ngày → cùng kết quả)
 *   grade(item, 'fold'|'call'|'raise') → { score:0|1|2, best, ok, eq, need }
 *   total(scores) / gold(total) → Vàng thưởng theo mốc điểm (tối đa 3/ngày)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./cards.js'), require('./equity.js'));
  else root.LP_SCEN = factory(root.LP_CARDS, root.LP_EQUITY);
})(typeof self !== 'undefined' ? self : this, function (K, EQ) {
  'use strict';
  var STREETS = ['preflop', 'flop', 'flop', 'turn', 'river'], BOARD_N = { preflop: 0, flop: 3, turn: 4, river: 5 };
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function solve(it) {
    var eq = EQ.equity(it.hole, it.board, it.opp, 1500, rng(hash('eq' + it.n + it.hole.join(',') + it.board.join(',')))).eq;
    var need = it.toCall / (it.pot + it.toCall), d = eq - need, best, ok;
    if (d >= .18 && eq * (it.opp + 1) >= 1.6) best = 'raise'; else if (d >= 0) best = 'call'; else best = 'fold';
    ok = [best];
    if (best === 'call' && d < .06) ok.push('fold');
    if (best === 'fold' && d > -.06) ok.push('call');
    if (best === 'raise' && d < .28) ok.push('call');
    if (best === 'call' && d > .12) ok.push('raise');
    it.eq = eq; it.need = need; it.best = best; it.ok = ok; return it;
  }
  function build(day, salt) {
    var r = rng(hash('luma-tinh-huong|' + day + '|' + salt)), items = [];
    STREETS.forEach(function (street, n) {
      var deck = []; for (var c = 0; c < 52; c++) deck.push(c);
      for (var i = 51; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = deck[i]; deck[i] = deck[j]; deck[j] = t; }
      var opp = 1 + Math.floor(r() * 3), pre = street === 'preflop';
      var pot = pre ? 3 + Math.floor(r() * 5) : 6 + Math.floor(r() * 24);
      var frac = [.33, .5, .66, .75, 1, 1.5][Math.floor(r() * 6)];
      var toCall = Math.max(1, Math.round(pre ? 2 + r() * 4 : pot * frac));
      items.push(solve({ n: n, street: street, hole: deck.slice(0, 2), board: deck.slice(2, 2 + BOARD_N[street]), opp: opp, pot: pot, toCall: toCall }));
    });
    return items;
  }
  // chọn bộ có đủ đáp án khác nhau (không để cả 5 câu cùng một đáp án), vẫn cố định theo ngày
  function make(day) {
    var items, ok = false;
    for (var salt = 0; salt < 30 && !ok; salt++) {
      items = build(day, salt); var cnt = {}; items.forEach(function (x) { cnt[x.best] = (cnt[x.best] || 0) + 1; });
      var kinds = Object.keys(cnt); ok = kinds.length >= 2 && Math.max.apply(null, kinds.map(function (k) { return cnt[k]; })) <= 3;
    }
    return { day: day, items: items };
  }
  function grade(it, action) { var score = it.best === action ? 2 : it.ok.indexOf(action) >= 0 ? 1 : 0; return { score: score, best: it.best, ok: score > 0, eq: it.eq, need: it.need }; }
  function total(scores) { return scores.reduce(function (a, b) { return a + (b || 0); }, 0); }
  // mốc thưởng 0–3; mỗi mốc trả GOLD_CHIPS Chip (trước khi tách hai app là 1 Vàng)
  function gold(t) { return t >= 9 ? 3 : t >= 7 ? 2 : t >= 5 ? 1 : 0; }
  return { make: make, grade: grade, total: total, gold: gold, MAX: 10 };
});
