/* LUMA POKER — Thầy chỉ bài (thuần logic).
 * CHỈ nhận Table.view(T, ghế người chơi): bài mình, bài chung, chip, cược. Không bao giờ thấy bài úp của người khác.
 *   advise(v, o)        → lời khuyên lúc tới lượt: tỉ lệ thắng, cần bao nhiêu %, lá ăn, nên làm gì, vì sao.
 *   grade(adv, action)  → chấm một quyết định đã làm (tốt / được / sai, mất khoảng bao nhiêu chip).
 *   review(steps, end)  → xem lại cả ván: từng quyết định, lỗi lớn nhất, vì sao thắng/thua.
 *   noteHand(book, h)   → sổ tay đối thủ: ghi cử chỉ, lối chơi (chỉ hành động ai cũng thấy) và bài đã lật ở showdown.
 *   readTell / style    → Thầy tự học ý nghĩa cử chỉ qua các lần lật bài, không biết trước tính cách bot.
 * Lời nói tiếng Việt dễ hiểu; thuật ngữ bọc trong [[...]] để giao diện cho chạm xem nghĩa (TERMS).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./cards.js'), require('./equity.js'));
  else root.LP_COACH = factory(root.LP_CARDS, root.LP_EQUITY);
})(typeof self !== 'undefined' ? self : this, function (K, EQ) {
  'use strict';
  var RN = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
  var pc = function (x) { return Math.round(x * 100) + '%'; };
  function fmt(n) {
    n = Math.round(n); var a = Math.abs(n);
    if (a >= 1e6) return +(n / 1e6).toFixed(a >= 1e7 ? 1 : 2) + 'M';
    if (a >= 1e4) return +(n / 1e3).toFixed(1) + 'K';
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, (typeof LpLang !== 'undefined' && LpLang.sep) || '.');
  }
  var ACT = { fold: 'Bỏ bài', check: 'Xem', call: 'Theo', raise: 'Tố' };

  // ---------- bài khởi đầu: điểm Chen (cách chấm phổ biến, dễ giải thích) ----------
  function chen(hole) {
    var r1 = hole[0] >> 2, r2 = hole[1] >> 2, hi = Math.max(r1, r2), lo = Math.min(r1, r2);
    var base = [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 7, 8, 10], s = base[hi];
    if (r1 === r2) return Math.max(5, s * 2);
    if ((hole[0] & 3) === (hole[1] & 3)) s += 2;
    var gap = hi - lo - 1; s -= gap <= 0 ? 0 : gap === 1 ? 1 : gap === 2 ? 2 : gap === 3 ? 4 : 5;
    if (gap <= 1 && hi < 10) s += 1; // hai lá liền nhau nhỏ hơn Q: dễ ra sảnh
    return Math.ceil(s);
  }
  function startName(hole) {
    var r1 = hole[0] >> 2, r2 = hole[1] >> 2, hi = Math.max(r1, r2), lo = Math.min(r1, r2), su = (hole[0] & 3) === (hole[1] & 3);
    if (r1 === r2) return 'Đôi ' + RN[hi];
    return RN[hi] + '-' + RN[lo] + (su ? ' cùng chất' : ' khác chất');
  }
  function startClass(c) {
    return c >= 12 ? 'bài rất mạnh' : c >= 10 ? 'bài mạnh' : c >= 8 ? 'bài khá' : c >= 6 ? 'bài tạm' : 'bài yếu';
  }

  // ---------- vị trí ----------
  // Trả về {key, name}: blind nhỏ/lớn, sớm, giữa, muộn, nút. Tính trên những người có bài trong ván này.
  function position(v) {
    var n = v.players.length, order = [];
    for (var k = 1; k <= n; k++) { var j = (v.button + k) % n, p = v.players[j]; if (p && p.inHand) order.push(j); }
    var cnt = order.length, idx = order.indexOf(v.seat); // 0 = SB … cnt-1 = nút
    if (cnt === 2) return idx === 1 ? { key: 'btn', name: 'nút (D)', late: true } : { key: 'bb', name: 'blind lớn' };
    if (idx === cnt - 1) return { key: 'btn', name: 'nút (D)', late: true };
    if (idx === 0) return { key: 'sb', name: 'blind nhỏ' };
    if (idx === 1) return { key: 'bb', name: 'blind lớn' };
    var fromBtn = cnt - 1 - idx; // 1 = ngay trước nút
    if (fromBtn === 1) return { key: 'late', name: 'muộn', late: true };
    if (fromBtn <= Math.max(2, Math.floor((cnt - 2) / 2))) return { key: 'mid', name: 'giữa' };
    return { key: 'early', name: 'sớm', early: true };
  }

  // ---------- lá ăn ----------
  function outsOf(hole, board) {
    var d = EQ.draws(hole, board); if (!d.length) return { n: 0, list: [] };
    var now = K.category(K.evaluate(hole.concat(board))), seen = {}, n = 0, list = [];
    d.forEach(function (x) {
      if (x.cat < 3 || x.cat <= now) return; // chỉ tính lá lên Sám cô trở lên: đôi/thú thường chưa đủ thắng
      var fresh = x.cards.filter(function (c) { return !seen[c]; });
      fresh.forEach(function (c) { seen[c] = 1; }); n += fresh.length;
      if (fresh.length) list.push({ name: x.name, outs: fresh.length, ranks: x.ranks.map(function (r) { return r === 'T' ? '10' : r; }) });
    });
    return { n: n, list: list };
  }

  // ---------- tỉ lệ thắng trước người vừa tố ----------
  // Người tố đầu tiên (đối thủ số 1) được rút bài theo dải: phần lớn là bài có gì (đôi trở lên dùng bài tay, hoặc đang chờ thùng/sảnh),
  // còn lại là tố lừa. strong = tỉ lệ bài thật trong dải. Những đối thủ khác vẫn ngẫu nhiên.
  function hasSomething(h, board, bScore) {
    if (!board.length) return chen(h) >= 7;
    var c = K.category(K.evaluate(h.concat(board)));
    if (c >= 1 && c > K.category(bScore)) return true;
    if (board.length < 5) { // chờ thùng: 4 lá cùng chất; chờ sảnh hai đầu: 4 lá liền
      var all = h.concat(board), su = [0, 0, 0, 0], m = 0; all.forEach(function (x) { su[x & 3]++; m |= 1 << (x >> 2); });
      if (su[h[0] & 3] >= 4 || su[h[1] & 3] >= 4) return true;
      for (var hi = 12; hi >= 3; hi--) if (((m >> (hi - 3)) & 15) === 15) return true;
    }
    return false;
  }
  function rangeEquity(hole, board, opp, iters, rng, strong) {
    rng = rng || Math.random; iters = Math.max(200, iters | 0);
    var used = {}; hole.concat(board).forEach(function (c) { used[c] = 1; });
    var rest = []; for (var i = 0; i < 52; i++) if (!used[i]) rest.push(i);
    var R = rest.length, need = 5 - board.length, eqs = 0, done = 0, take = need + opp * 2;
    var bScore = board.length >= 5 ? K.evaluate(board) : board.length >= 3 ? boardOnly(board) : 0;
    var shuffle = function () { for (var i = 0; i < take; i++) { var j = i + Math.floor(rng() * (R - i)); var t = rest[i]; rest[i] = rest[j]; rest[j] = t; } };
    while (done < iters) {
      // chọn trước lần này người tố có bài thật hay tố lừa, rồi rút tới khi khớp (tối đa 40 lần)
      var wantReal = rng() < strong;
      for (var k = 0; k < 40; k++) { shuffle(); if (hasSomething([rest[need], rest[need + 1]], board, bScore) === wantReal) break; }
      done++;
      var full = board.concat(rest.slice(0, need)), me = K.evaluate(hole.concat(full)), best = -1, nb = 0;
      for (var o = 0; o < opp; o++) { var sc = K.evaluate([rest[need + o * 2], rest[need + o * 2 + 1]].concat(full)); if (sc > best) { best = sc; nb = 1; } else if (sc === best) nb++; }
      if (me > best) eqs += 1; else if (me === best) eqs += 1 / (nb + 1);
    }
    return done ? eqs / done : 0;
  }
  // điểm của riêng bài chung 3–4 lá (để biết đối thủ có "dùng" bài tay không)
  function boardOnly(b) {
    var cnt = {}, mx = 0; b.forEach(function (c) { cnt[c >> 2] = (cnt[c >> 2] || 0) + 1; mx = Math.max(mx, cnt[c >> 2]); });
    var pairs = Object.keys(cnt).filter(function (r) { return cnt[r] === 2; }).length;
    return (mx >= 3 ? 3 : pairs >= 2 ? 2 : pairs ? 1 : 0) * 1048576;
  }

  // ---------- lời khuyên lúc tới lượt ----------
  // v: Table.view của người chơi (có v.legal).
  // o: {iters, rng, tells:[{name, text, means:'strong'|'bluff'|'mixed'|'unknown', n, k, seen}], notes:[câu về lối chơi đối thủ]}
  function advise(v, o) {
    o = o || {}; var L = v.legal; if (!L) return null;
    var me = v.players[v.seat], hole = me.cards, board = v.board, bb = v.bb;
    var opp = 0; v.players.forEach(function (p, i) { if (p && i !== v.seat && p.inHand && !p.folded) opp++; });
    opp = Math.max(1, opp);
    var pre = v.street === 'preflop', toCall = L.toCall, pot = L.pot;
    var eq = EQ.equity(hole, board, opp, o.iters || 900, o.rng).eq;
    // khi bị tố, bài người tố thường mạnh hơn bài ngẫu nhiên: tính lại với dải bài hợp lý của người tố
    var potBefore = Math.max(1, pot - toCall), frac = toCall / potBefore;
    // cử chỉ Thầy đã học được (qua các lần lật bài) làm dải bài người tố mạnh lên hoặc yếu đi
    var adj = 0; (o.tells || []).forEach(function (t) { adj += t.means === 'strong' ? .12 : t.means === 'bluff' ? -.25 : 0; });
    var strong = pre ? Math.min(.85, .55 + .03 * (L.highBet / bb)) : Math.min(.85, .55 + .25 * frac);
    strong = Math.max(.2, Math.min(.95, strong + adj));
    var eqA = toCall > 0 && (!pre || L.highBet > bb) ? rangeEquity(hole, board, opp, o.iters || 900, o.rng, strong) : eq;
    var need = toCall > 0 ? toCall / (pot + toCall) : 0;
    var cur = board.length >= 3 ? K.describe(K.evaluate(hole.concat(board))) : startName(hole);
    var curCat = board.length >= 3 ? K.category(K.evaluate(hole.concat(board))) : -1;
    var outs = board.length >= 3 && board.length <= 4 ? outsOf(hole, board) : { n: 0, list: [] };
    var pos = position(v), stack = L.stack + L.bet, rel = eqA * (opp + 1);
    var res = { street: v.street, eq: eq, eqA: eqA, need: need, toCall: toCall, pot: pot, bb: bb, opp: opp, pos: pos,
      hand: cur, cat: curCat, outs: outs, stack: stack, highBet: L.highBet, hole: hole.slice(), board: board.slice(), why: [], ok: [] };
    var why = res.why;
    var sizeTo = function (k) { // tố khoảng k × pot (pot sau khi theo)
      var t = Math.round(L.highBet + toCall + (pot + toCall) * k); var step = Math.max(1, Math.round(bb / 2));
      t = Math.round(t / step) * step; return Math.max(L.minTo, Math.min(L.maxTo, t));
    };
    var pick = function (best, ok, to) { res.best = best; res.ok = [best].concat(ok || []); if (to) res.to = to; };
    // dấu hiệu của bot (cử chỉ ai cũng thấy, ý nghĩa theo tính cách đã biết; không phải bài úp)
    (o.tells || []).forEach(function (t) { why.push(tellLine(t)); });
    (o.notes || []).forEach(function (t) { why.push(t); });

    if (pre) {
      var c = chen(hole), small = v.players.filter(function (p) { return p && p.inHand; }).length <= 6 ? 1 : 0;
      var thr = (pos.early ? 9 : pos.key === 'mid' ? 8 : pos.late ? 7 : 8) - small; // ngưỡng tố khi chưa ai tố
      res.chen = c;
      why.unshift('Bài của bạn: ' + startName(hole) + ', ' + startClass(c) + ' (điểm ' + c + '/20). Bạn ngồi ở vị trí [[' + pos.name + ']].');
      var raised = L.highBet > bb, bigBet = toCall >= .35 * stack;
      if (!raised) {
        if (toCall === 0) { // blind lớn, không ai tố
          if (c >= thr + 1 && L.canRaise) { pick('raise', ['check'], sizeTo(.75)); why.push('Không ai tố, bài bạn tốt: tố thêm để lấy pot lớn hơn.'); }
          else { pick('check'); why.push('Không ai tố, bạn được [[xem]] miễn phí lá chung. Không cần bỏ bài.'); }
        } else if (c >= thr && L.canRaise) {
          pick('raise', c < thr + 2 ? ['call'] : [], Math.min(L.maxTo, Math.max(L.minTo, 3 * bb)));
          why.push('Bài đủ mạnh ở vị trí này: nên [[tố]] (khoảng 3 lần [[blind]] lớn) thay vì chỉ theo.');
        } else if (c >= thr - 2 && (pos.late || pos.key === 'sb') && toCall <= bb) {
          pick('call', ['fold']); why.push('Bài tạm được, bạn ngồi gần cuối nên theo rẻ để xem lá chung là hợp lý.');
        } else {
          pick('fold'); why.push(pos.early ? 'Ngồi [[sớm]] thì phải nói trước nhiều người: chỉ nên chơi bài mạnh. Bài này nên bỏ.' : 'Bài này thắng ít hơn thua về lâu dài. Bỏ bài không mất gì thêm.');
        }
      } else { // đã có người tố
        var callThr = (bigBet ? 11 : 8) - small - (pos.late ? 1 : 0), reThr = 11 - small;
        if (c >= reThr && L.canRaise && !bigBet) { pick('raise', ['call'], sizeTo(.6)); why.push('Có người tố nhưng bài bạn thuộc nhóm mạnh nhất: [[tố lại]] để ép họ.'); }
        else if (c >= callThr) { pick('call', c >= reThr ? ['raise'] : []); why.push(bigBet ? 'Cược lớn so với chip của bạn, nhưng bài đủ mạnh để theo.' : 'Có người tố: bài bạn đủ khá để [[theo]].'); }
        else { pick('fold'); why.push('Người tố trước thường có bài khá. Bài bạn ' + startClass(c) + ', theo sẽ hay bị lép vế ở các vòng sau.'); }
      }
      res.say = ACT[res.best];
      return res;
    }

    // sau flop
    why.unshift('Bạn đang có ' + cur + '. Ước tính thắng khoảng [[' + pc(eqA) + ']] trước ' + opp + ' người còn lại' + (toCall > 0 ? ' (đã tính việc họ vừa tố).' : '.'));
    if (outs.n) why.push('[[Lá ăn]]: ' + outs.list.map(function (x) { return x.name + ' (' + x.outs + ' lá)'; }).join(', ') + '. Mẹo: số lá ăn × 2 ≈ % ra ở lá kế (' + outs.n + ' × 2 ≈ ' + outs.n * 2 + '%).');
    if (toCall === 0) {
      if ((rel >= 1.6 || eqA >= .7) && L.canRaise) { pick('raise', eqA >= .85 ? ['check'] : [], sizeTo(.6)); why.push('Bài bạn đang dẫn: nên [[tố]] khoảng 2/3 pot để người bài yếu hơn phải trả tiền.'); }
      else if (outs.n >= 8 && v.street === 'flop' && opp <= 2 && L.canRaise) { pick('check', ['raise'], sizeTo(.5)); why.push('Chưa có gì nhưng nhiều lá ăn: xem là an toàn, tố thử ([[tố lừa]] có lá ăn) cũng được.'); }
      else { pick('check'); why.push(rel >= 1 ? 'Bài trung bình: xem để giữ pot nhỏ.' : 'Bài chưa đủ mạnh để tố: xem miễn phí.'); }
    } else {
      why.push('Phải bỏ ' + fmt(toCall) + ' để tranh pot ' + fmt(pot + toCall) + ': cần thắng ít nhất [[' + pc(need) + ']] mới có lời.');
      var implied = v.street !== 'river' && outs.n >= 8 && toCall <= .15 * stack && eqA >= need * .7;
      if (rel >= 1.9 && eqA >= .62 && L.canRaise) { pick('raise', ['call'], sizeTo(.8)); why.push('Bài bạn mạnh hơn nhiều so với mức cần: [[tố lại]] để ăn nhiều hơn.'); }
      else if (eqA >= need) { pick('call', eqA - need < .05 ? ['fold'] : []); why.push(pc(eqA) + ' ≥ ' + pc(need) + ': theo có lời về lâu dài.'); }
      else if (implied) { pick('call', ['fold']); why.push('Hơi thiếu (' + pc(eqA) + ' < ' + pc(need) + '), nhưng nếu trúng lá ăn bạn thường ăn thêm được: theo được.'); }
      else { pick('fold'); why.push(pc(eqA) + ' < ' + pc(need) + ': theo sẽ lỗ về lâu dài. Bỏ bài là đúng, dù có thể lần này họ tố lừa.'); }
    }
    res.say = ACT[res.best];
    return res;
  }

  // ---------- chấm một quyết định ----------
  // action: {type:'fold'|'check'|'call'|'raise', to}
  function grade(a, action) {
    var t = action.type, bb = a.bb, eq = a.eqA, pot = a.pot, call = a.toCall, loss = 0;
    var ok = a.ok.indexOf(t) >= 0 || (t === 'call' && a.toCall === 0 && a.ok.indexOf('check') >= 0) || (t === 'check' && a.ok.indexOf('call') >= 0 && call === 0);
    if (!ok) {
      if (a.street === 'preflop') {
        // trước flop: ước theo khoảng cách điểm bài (thô nhưng dễ hiểu)
        loss = t === 'fold' ? (a.best === 'check' ? 1 : 1.5) * bb : t === 'call' ? Math.min(call, 3 * bb) * .5 + .5 * bb : t === 'raise' ? Math.min(a.stack, (action.to || 0)) * .25 : 0;
      } else if (t === 'fold') loss = Math.max(0, eq * (pot + call) - call);
      else if (t === 'call') loss = Math.max(0, call - eq * (pot + call));
      else if (t === 'check') loss = Math.max(0, (eq - .5) * pot * .5);
      else if (t === 'raise') { var put = Math.max(0, (action.to || 0) - (a.highBet || 0)) + call; loss = Math.max(0, put * (1 - eq) - eq * pot) * .5; }
    }
    if (t === 'fold' && call === 0) loss = Math.max(loss, eq * pot); // bỏ bài khi được xem miễn phí
    var lvl = ok ? 'tot' : loss < 2 * bb ? 'duoc' : 'sai';
    if (t === 'fold' && call === 0) lvl = 'sai';
    if (!ok && t === 'check' && a.best === 'raise') lvl = loss < 4 * bb ? 'duoc' : 'sai';
    return { ok: ok, level: lvl, loss: loss };
  }

  function line(a, action, g) {
    var t = action.type, st = { preflop: 'Trước flop', flop: 'Flop', turn: 'Turn', river: 'River' }[a.street] || a.street;
    var did = ACT[t] + (t === 'call' ? ' ' + fmt(a.toCall) : t === 'raise' && action.to ? ' lên ' + fmt(action.to) : '');
    var s;
    if (a.street === 'preflop') {
      s = did + ' với ' + startName(a.hole);
    } else if (t === 'fold' && a.toCall > 0) s = 'Bỏ bài khi có ' + pc(a.eqA) + ' mà chỉ cần ' + pc(a.need);
    else if (t === 'call') s = 'Theo ' + fmt(a.toCall) + ' khi có ' + pc(a.eqA) + ', cần ' + pc(a.need);
    else s = did + ' với ' + a.hand + ' (' + pc(a.eqA) + ')';
    if (t === 'fold' && a.toCall === 0) s = 'Bỏ bài khi được xem miễn phí';
    var tip = g.ok ? 'Đúng.' : 'Nên ' + ACT[a.best].toLowerCase() + (a.best === 'raise' && a.to ? ' khoảng ' + fmt(a.to) : '') + '.';
    if (!g.ok && g.loss >= 1) tip += ' Về lâu dài mất khoảng ' + fmt(g.loss) + ' chip mỗi lần.';
    return { street: st, text: s, tip: tip, level: g.level, loss: g.loss, why: a.why };
  }

  // ---------- xem lại cả ván ----------
  // steps: [{adv, action}] theo thứ tự; end: {net, folded, showdown:{name, winnerName, winnerHand}|null, won}
  function review(steps, end) {
    end = end || {};
    var items = steps.map(function (s) { var g = grade(s.adv, s.action); return line(s.adv, s.action, g); });
    var worst = null; items.forEach(function (it) { if (it.level !== 'tot' && (!worst || it.loss > worst.loss)) worst = it; });
    var good = items.filter(function (it) { return it.level === 'tot'; }).length;
    var sum;
    if (!items.length) sum = 'Ván này bạn không phải quyết định gì.';
    else if (end.net > 0) sum = worst && worst.level === 'sai' ? 'Bạn thắng, nhưng có chỗ chơi chưa chuẩn: thắng lần này nhờ may.' : 'Bạn thắng và chơi đúng. Cứ thế mà làm.';
    else if (end.folded) sum = worst && worst.level === 'sai' ? 'Lỗi lớn nhất là chỗ bên dưới.' : 'Bỏ bài đúng lúc: mất ít là thắng.';
    else if (!worst || worst.level !== 'sai') sum = 'Bạn chơi đúng nhưng vẫn thua' + (end.winnerHand ? ': ' + end.winnerName + ' có ' + end.winnerHand + '.' : '.') + ' Poker là vậy: quyết định đúng thì lâu dài sẽ lời, từng ván vẫn có xui.';
    else sum = 'Thua ván này có một phần do quyết định. Xem chỗ đánh dấu đỏ.';
    return { items: items, worst: worst, good: good, total: items.length, summary: sum, stars: items.length ? Math.max(1, Math.round(good / items.length * 3)) : 0 };
  }

  // ---------- sổ tay đối thủ (Thầy tự học, chỉ từ thứ ai cũng thấy) ----------
  // book: {[key]: {name, hands, vpip, pfr, agg, pas, tells:{[text]: {seen, sd:[1|0,...]}}}}
  // h: {seats:[{key,name}|null], acts:[{seat, kind, street}], tells:[{seat, text}], shown:{seat: [2 lá đã lật]}, board}
  function strongShown(hole, board) {
    if (board.length < 3) return null;
    var sc = K.evaluate(hole.concat(board)), cat = K.category(sc);
    if (cat >= 2) return 1;
    if (cat === 0) return 0;
    // một đôi: mạnh nếu là đôi lớn nhất (đôi tay lớn hơn mọi lá chung, hoặc ăn lá chung lớn nhất)
    var top = Math.max.apply(null, board.map(function (c) { return c >> 2; })), r0 = hole[0] >> 2, r1 = hole[1] >> 2;
    if (r0 === r1) return r0 >= top ? 1 : 0;
    return r0 === top || r1 === top ? 1 : 0;
  }
  function noteHand(book, h) {
    var seen = {};
    h.seats.forEach(function (s, i) {
      if (!s) return;
      var b = book[s.key] = book[s.key] || { name: s.name, hands: 0, vpip: 0, pfr: 0, agg: 0, pas: 0, tells: {} };
      b.name = s.name; b.hands++; seen[i] = { vp: 0, pr: 0 };
    });
    h.acts.forEach(function (a) {
      var b = h.seats[a.seat] && book[h.seats[a.seat].key], m = seen[a.seat]; if (!b) return;
      var agg = /raise|bet|allin/.test(a.kind);
      if (a.street === 'preflop') { if (agg || a.kind === 'call') m.vp = 1; if (agg) m.pr = 1; }
      else if (agg) b.agg++; else if (a.kind === 'call') b.pas++;
    });
    Object.keys(seen).forEach(function (i) { var b = book[h.seats[i].key]; b.vpip += seen[i].vp; b.pfr += seen[i].pr; });
    var once = {};
    (h.tells || []).forEach(function (t) {
      var s = h.seats[t.seat]; if (!s) return;
      var b = book[s.key], k = t.seat + '|' + t.text; if (once[k]) return; once[k] = 1;
      var x = b.tells[t.text] = b.tells[t.text] || { seen: 0, sd: [] };
      x.seen++;
      var cards = h.shown && h.shown[t.seat];
      if (cards && cards.length === 2) { var st = strongShown(cards, h.board || []); if (st !== null) { x.sd.push(st); if (x.sd.length > 12) x.sd.shift(); } }
    });
    return book;
  }
  // ý nghĩa cử chỉ theo những lần đã lật bài
  function readTell(book, key, text) {
    var b = book && book[key], x = b && b.tells[text];
    var n = x ? x.sd.length : 0, k = x ? x.sd.reduce(function (a, c) { return a + c; }, 0) : 0;
    var means = n >= 2 && k / n >= .75 ? 'strong' : n >= 2 && k / n <= .25 ? 'bluff' : n >= 3 ? 'mixed' : 'unknown';
    return { name: b ? b.name : '', text: text, means: means, n: n, k: k, seen: x ? x.seen : 0 };
  }
  function tellLine(t) {
    var who = t.name + ' vừa ' + t.text;
    if (t.means === 'strong') return who + '. AI đã thấy dấu hiệu này ' + t.n + ' lần lúc lật bài, ' + t.k + ' lần là [[bài mạnh]]: cẩn thận.';
    if (t.means === 'bluff') return who + '. AI đã thấy dấu hiệu này ' + t.n + ' lần lúc lật bài, ' + (t.n - t.k) + ' lần là bài yếu: có thể đang [[tố lừa]].';
    if (t.means === 'mixed') return who + '. Cử chỉ này của họ lúc mạnh lúc yếu (' + t.k + '/' + t.n + ' lần mạnh): không nên dựa vào.';
    return who + '. AI chưa đủ lần lật bài để biết nghĩa (' + t.n + ' lần). Nhớ lấy, đối chiếu khi họ lật bài.';
  }
  // lối chơi: cần ít nhất 8 ván
  function style(book, key) {
    var b = book && book[key]; if (!b || b.hands < 8) return null;
    var vp = b.vpip / b.hands, pr = b.pfr / b.hands, af = b.pas ? b.agg / b.pas : b.agg ? 3 : 1, tags = [];
    if (vp >= .5) tags.push('chơi rất nhiều tay'); else if (vp <= .25) tags.push('chỉ chơi bài mạnh');
    if (af >= 1.6 || pr >= .3) tags.push('hay tố'); else if (af <= .5) tags.push('hay theo, ít tố');
    return { name: b.name, hands: b.hands, vpip: vp, pfr: pr, af: af, tags: tags,
      say: tags.length ? b.name + ' ' + tags.join(', ') + ' (theo dõi ' + b.hands + ' ván, vào bài ' + pc(vp) + ').' : b.name + ' chơi cân bằng (theo dõi ' + b.hands + ' ván).' };
  }
  // một câu cho lời khuyên khi người này vừa tố
  function styleNote(st) {
    if (!st) return null;
    if (st.vpip >= .5 && st.af >= 1.6) return st.name + ' chơi nhiều tay và hay tố: lần tố này nhiều khi không phải bài mạnh.';
    if (st.vpip <= .25 && st.af >= .8) return st.name + ' chỉ chơi bài mạnh: người như vậy tố thường là có bài thật.';
    if (st.af <= .5) return st.name + ' ít khi tố: họ tố là đáng ngại.';
    return null;
  }

  // ---------- thuật ngữ và bài học ----------
  var TERMS = {
    'pot': 'Tổng chip mọi người đã bỏ vào ván này. Người thắng lấy hết.',
    'blind': 'Hai người sau nút D phải đặt sẵn chip trước khi chia (blind nhỏ và blind lớn) để ván nào cũng có cái để tranh.',
    'blind nhỏ': 'Người ngay sau nút D, đặt sẵn nửa mức cược. Sau flop phải nói trước: vị trí khó.',
    'blind lớn': 'Người thứ hai sau nút D, đặt sẵn đủ mức cược. Nếu không ai tố, được xem flop miễn phí.',
    'xem': 'Không bỏ thêm chip, nhường lượt (chỉ được khi chưa ai cược ở vòng này).',
    'theo': 'Bỏ chip bằng mức người trước vừa cược để chơi tiếp.',
    'tố': 'Cược thêm (hoặc cược trước), bắt người khác phải theo hoặc bỏ.',
    'tố lại': 'Có người tố rồi, bạn tố cao hơn nữa.',
    'tố lừa': 'Tố khi bài chưa mạnh để người khác sợ mà bỏ. Có lá ăn thì đỡ liều hơn vì vẫn có thể lên bài.',
    'bài mạnh': 'Bài nhiều khả năng đang thắng.',
    'lá ăn': 'Những lá còn trong bộ mà ra thì bài bạn lên mạnh hẳn (ví dụ thiếu 1 lá ra thùng: còn 9 lá cùng chất).',
    'sớm': 'Ngồi gần sau blind: phải nói trước nhiều người, chưa biết họ làm gì. Nên chơi chặt.',
    'giữa': 'Vị trí ở giữa: chơi vừa phải.',
    'muộn': 'Ngồi gần nút D: thấy nhiều người nói trước rồi mới quyết, được chơi rộng tay hơn.',
    'nút (D)': 'Vị trí tốt nhất: sau flop luôn nói cuối cùng.'
  };
  // [[x%]] là tỉ lệ: chạm để xem giải thích chung
  TERMS['%'] = 'Tỉ lệ thắng: AI chia thử hàng trăm lần các lá còn lại và bài đối thủ (không nhìn trộm bài ai) rồi đếm số lần bạn thắng. Khi bị tố, AI trừ bớt vì người tố thường có bài khá.';
  TERMS['cần'] = 'Mức cần để theo có lời = chip phải bỏ ÷ (pot + chip phải bỏ). Ví dụ bỏ 100 để tranh pot 400: cần thắng 1/4 = 25% số lần.';
  function term(k) { if (TERMS[k]) return TERMS[k]; if (/%$/.test(k)) return TERMS['%']; return null; }

  var LESSONS = [
    { id: 'hands', title: 'Thứ hạng tay', body: 'Từ mạnh tới yếu: Thùng phá sảnh, Tứ quý, Cù lũ, Thùng, Sảnh, Sám cô, Thú, Đôi, Mậu thầu. Mỗi người lấy 5 lá tốt nhất trong 2 lá tay + 5 lá chung. Bấm "Thứ hạng bài" trong bàn để xem ví dụ.' },
    { id: 'start', title: 'Chọn bài khởi đầu', body: 'Đa số ván nên bỏ ngay từ đầu. Bài tốt: đôi lớn (A, K, Q, J), A-K, A-Q, hai lá to cùng chất. Lá nhỏ lẻ khác chất (như 7-2, 9-3) gần như luôn bỏ. AI Tool chấm bài khởi đầu theo điểm 0–20: từ 10 trở lên là mạnh.' },
    { id: 'pos', title: 'Vị trí', body: 'Người nói sau có lợi vì thấy người khác làm gì trước. Ngồi sớm (ngay sau blind) chỉ chơi bài mạnh; ngồi gần nút D thì chơi rộng tay hơn.' },
    { id: 'odds', title: 'Cần bao nhiêu % để theo', body: 'Lấy chip phải bỏ chia cho (pot + chip phải bỏ). Bỏ 100 tranh pot 300 + 100 = 400 → cần thắng 25%. Nếu tỉ lệ thắng của bạn cao hơn mức cần, theo có lời về lâu dài, kể cả khi ván này thua.' },
    { id: 'outs', title: 'Đếm lá ăn', body: 'Lá ăn là những lá ra thì bài bạn lên mạnh. Thiếu 1 lá ra thùng: 9 lá ăn. Sảnh hở hai đầu: 8 lá. Mẹo nhanh: lá ăn × 2 ≈ % ra ở lá kế tiếp; ở flop mà đi tới river thì × 4.' },
    { id: 'tells', title: 'Đọc dấu hiệu', body: 'Người chơi online cũng lộ thói quen: người thì ngồi nghĩ rất lâu khi bài mạnh, người bấm ngay, người hay gửi 😏 khi tố lừa. Nhớ ai làm gì, lúc nào, rồi đối chiếu khi họ lật bài. AI Tool cũng ghi sổ như vậy: xem thẻ "Đối thủ" để biết AI đã học được gì về từng người.' },
    { id: 'tilt', title: 'Thua vẫn có thể là chơi đúng', body: 'Theo khi có 40% mà chỉ cần 25% là đúng, dù 60% số lần vẫn thua. Đánh giá mình bằng quyết định, không bằng kết quả một ván. AI Tool chấm từng quyết định sau mỗi ván để bạn thấy điều này.' }
  ];

  return { advise: advise, grade: grade, review: review, chen: chen, position: position, outsOf: outsOf, startName: startName, noteHand: noteHand, readTell: readTell, style: style, styleNote: styleNote, strongShown: strongShown, TERMS: TERMS, term: term, LESSONS: LESSONS };
});
