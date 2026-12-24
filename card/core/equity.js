/* LUMA POKER — tỉ lệ thắng (Monte Carlo) và "bài có thể lên" (lá nào ra thì tay mạnh hơn).
 * Dùng cho bot và cho Thầy chỉ bài. Không bao giờ nhận bài úp của người khác: chỉ bài mình + bài chung.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./cards.js'));
  else root.LP_EQUITY = factory(root.LP_CARDS);
})(typeof self !== 'undefined' ? self : this, function (K) {
  'use strict';
  // hole: 2 lá, board: 0–5 lá, opp: số đối thủ còn trong ván. Trả về {win, tie, eq} (eq = win + tie chia đều).
  function equity(hole, board, opp, iters, rng) {
    rng = rng || Math.random; iters = iters || 600; opp = Math.max(1, opp | 0);
    var used = {}, i; hole.concat(board).forEach(function (c) { used[c] = 1; });
    var rest = []; for (i = 0; i < 52; i++) if (!used[i]) rest.push(i);
    var need = 5 - board.length, win = 0, tie = 0, eqs = 0, R = rest.length;
    var b = board.slice(), mine = hole.concat(b);
    for (var it = 0; it < iters; it++) {
      // rút ngẫu nhiên không lặp: hoán đổi đầu mảng
      var take = need + opp * 2;
      for (i = 0; i < take; i++) { var j = i + Math.floor(rng() * (R - i)); var t = rest[i]; rest[i] = rest[j]; rest[j] = t; }
      var full = board.concat(rest.slice(0, need));
      var me = K.evaluate(hole.concat(full)), best = -1, nBest = 0;
      for (var o = 0; o < opp; o++) {
        var s = K.evaluate([rest[need + o * 2], rest[need + o * 2 + 1]].concat(full));
        if (s > best) { best = s; nBest = 1; } else if (s === best) nBest++;
      }
      if (me > best) { win++; eqs += 1; } else if (me === best) { tie++; eqs += 1 / (nBest + 1); }
    }
    void mine;
    return { win: win / iters, tie: tie / iters, eq: eqs / iters };
  }
  // Với flop/turn: mỗi lá còn lại nếu ra ở lá kế tiếp thì tay mình thành gì. Gom theo hạng tay mới cao hơn hiện tại.
  // Trả về [{cat, name, cards:[...], ranks:'K' …}] xếp từ mạnh tới yếu — dùng cho ô "Có thể lên: Tứ quý (bất kỳ K)".
  function draws(hole, board) {
    if (board.length < 3 || board.length > 4) return [];
    var used = {}; hole.concat(board).forEach(function (c) { used[c] = 1; });
    var now = K.category(K.evaluate(hole.concat(board))), by = {};
    for (var c = 0; c < 52; c++) {
      if (used[c]) continue;
      var after = K.evaluate(hole.concat(board, [c])), cat = K.category(after);
      if (cat <= now) continue;
      // chỉ tính khi lá mới thật sự dùng tới bài tay mình (không phải bài chung tự lên)
      var boardOnly = board.length + 1 >= 5 ? K.category(K.evaluate(board.concat([c]))) : -1;
      if (boardOnly >= cat) continue;
      (by[cat] = by[cat] || []).push(c);
    }
    return Object.keys(by).map(Number).sort(function (a, b) { return b - a; }).map(function (cat) {
      var cs = by[cat], ranks = [];
      cs.forEach(function (x) { var r = K.RANKS[x >> 2]; if (ranks.indexOf(r) < 0) ranks.push(r); });
      return { cat: cat, name: K.CAT[cat], cards: cs, outs: cs.length, ranks: ranks };
    });
  }
  // Như equity nhưng đọc bài: ks[o] = độ mạnh phỏng đoán của đối thủ o (1 = bài bất kỳ; 3 = bài tốt nhất trong 3 tay rút ngẫu nhiên).
  // Vẫn chỉ rút từ những lá CHƯA THẤY, không biết bài thật của ai.
  function suc(a, b) { var r = a >> 2, q = b >> 2, hi = Math.max(r, q), lo = Math.min(r, q); return hi === lo ? 30 + hi * 2 : hi * 1.6 + lo * .9 + ((a & 3) === (b & 3) ? 3 : 0) - Math.min(5, hi - lo) * .6; }   // sức hai lá trước flop, chỉ để so với nhau
  function equityRead(hole, board, ks, iters, rng) {
    rng = rng || Math.random; var used = {}, i, rest = []; hole.concat(board).forEach(function (c) { used[c] = 1; }); for (i = 0; i < 52; i++) if (!used[i]) rest.push(i);
    var need = 5 - board.length, R = rest.length, eqs = 0;
    for (var it = 0; it < iters; it++) {
      var at = 0, rut = function () { var j = at + Math.floor(rng() * (R - at)), t = rest[at]; rest[at] = rest[j]; rest[j] = t; return rest[at++]; }, tay = [];
      for (var o = 0; o < ks.length; o++) {
        var n = Math.floor(ks[o]) + (rng() < ks[o] % 1 ? 1 : 0), bs = -1, b0 = 0, b1 = 0;
        for (var q = 0; q < n; q++) { var x = rut(), y = rut(), s = board.length ? K.evaluate([x, y].concat(board)) : suc(x, y); if (s > bs) { bs = s; b0 = x; b1 = y; } }
        tay.push([b0, b1]);
      }
      var full = board.slice(); for (i = 0; i < need; i++) full.push(rut());
      var me = K.evaluate(hole.concat(full)), best = -1, nb = 0;
      tay.forEach(function (h) { var z = K.evaluate(h.concat(full)); if (z > best) { best = z; nb = 1; } else if (z === best) nb++; });
      if (me > best) eqs += 1; else if (me === best) eqs += 1 / (nb + 1);
    }
    return eqs / iters;
  }
  // Đã lật hết bài: hands {ghế: [2 lá]}, tỉ lệ thắng của từng người (hòa thì chia). Từ flop trở đi tính đủ mọi cách ra lá, trước flop thì thử ngẫu nhiên.
  function known(hands, board, iters, rng) {
    rng = rng || Math.random; var ks = Object.keys(hands), used = {}, rest = [], i, out = {}, n = 0;
    board.forEach(function (c) { used[c] = 1; }); ks.forEach(function (k) { out[k] = 0; hands[k].forEach(function (c) { used[c] = 1; }); });
    for (i = 0; i < 52; i++) if (!used[i]) rest.push(i);
    var tinh = function (them) {
      var full = board.concat(them), best = -1, w = [];
      ks.forEach(function (k) { var s = K.evaluate(hands[k].concat(full)); if (s > best) { best = s; w = [k]; } else if (s === best) w.push(k); });
      w.forEach(function (k) { out[k] += 1 / w.length; }); n++;
    };
    var need = 5 - board.length, a, b;
    if (need <= 0) tinh([]);
    else if (need === 1) rest.forEach(function (c) { tinh([c]); });
    else if (need === 2) { for (a = 0; a < rest.length; a++) for (b = a + 1; b < rest.length; b++) tinh([rest[a], rest[b]]); }
    else for (var t = 0; t < (iters || 1500); t++) { for (i = 0; i < need; i++) { var j = i + Math.floor(rng() * (rest.length - i)), x = rest[i]; rest[i] = rest[j]; rest[j] = x; } tinh(rest.slice(0, need)); }
    ks.forEach(function (k) { out[k] /= n; }); return out;
  }
  // Sức mạnh 0–100 để vẽ thanh (như ảnh mẫu): tỉ lệ thắng trước 1 đối thủ ngẫu nhiên, giãn cho dễ đọc.
  function meter(hole, board, iters, rng) { var e = equity(hole, board, 1, iters || 400, rng).eq; return Math.round(Math.max(0, Math.min(1, (e - .2) / .75)) * 100); }
  return { equity: equity, known: known, equityRead: equityRead, draws: draws, meter: meter };
});
