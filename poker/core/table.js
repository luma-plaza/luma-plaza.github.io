/* LUMA POKER — luật một ván No-Limit Texas Hold'em (thuần logic, dùng chung cho máy, Web Worker và máy chủ online).
 *
 * Dùng:
 *   var T = Table.create({ seats:[{id,name,stack}, null, …], sb:50, bb:100, ante:0, button:0 });
 *   Table.startHand(T, rng);            // trả về danh sách sự kiện
 *   Table.legal(T)                      // lượt hiện tại được làm gì
 *   Table.act(T, seat, {type:'fold'|'check'|'call'|'raise', to})   // "raise" cũng là "bet" khi chưa ai cược; to = tổng cược vòng này
 *   Table.view(T, seat)                 // thứ người ngồi ghế `seat` được thấy (bot chỉ nhận cái này: không nhìn trộm bài)
 *   Table.setMuck(T, seat, true)        // bật "úp bài thua": lúc so bài, đã thua bài vừa lật (và không còn pot nào khác) thì úp, không lật
 *   Table.show(T, seat)                 // hết ván: chủ động lật bài khoe cả bàn (thắng không ai theo, hoặc đã bỏ/úp) → sự kiện {t:'show'}
 *
 * Luật đã cài: blind + ante, đấu tay đôi (button là SB, nói trước preflop, nói sau các vòng sau),
 * mức tố tối thiểu = mức tố đủ gần nhất, all-in thiếu mức tố không mở lại quyền tố cho người đã nói,
 * pot phụ nhiều tầng, trả lại phần cược không ai theo, chia pot hòa (chip lẻ cho người gần bên trái button nhất),
 * hết người còn nói được thì lật nốt bài chung.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./cards.js'));
  else root.LP_TABLE = factory(root.LP_CARDS);
})(typeof self !== 'undefined' ? self : this, function (K) {
  'use strict';
  var STREET = ['preflop', 'flop', 'turn', 'river', 'showdown'];

  function create(o) {
    return { seats: o.seats.map(function (s) { return s ? { id: s.id, name: s.name, stack: s.stack, bot: !!s.bot, out: !!s.out } : null; }),
      sb: o.sb, bb: o.bb, ante: o.ante || 0, button: o.button == null ? -1 : o.button - 0, handNo: 0, hand: null, muck: {} };
  }
  function N(T) { return T.seats.length; }
  function seated(T, i) { var s = T.seats[i]; return !!(s && !s.out && s.stack > 0); }
  function nextFrom(T, i, ok) { var n = N(T); for (var k = 1; k <= n; k++) { var j = (i + k) % n; if (ok(j)) return j; } return -1; }
  function canAct(H, i) { var p = H.p[i]; return !!(p && p.in && !p.folded && !p.allin); }
  function live(H, i) { var p = H.p[i]; return !!(p && p.in && !p.folded); }
  function liveList(T) { var a = []; for (var i = 0; i < N(T); i++) if (live(T.hand, i)) a.push(i); return a; }
  function pot(T) { var H = T.hand, s = 0; H.p.forEach(function (p) { if (p) s += p.total; }); return s; }

  function put(T, i, amt) { // đặt thêm `amt` chip từ chồng chip ghế i (tự all-in nếu thiếu)
    var s = T.seats[i], p = T.hand.p[i], a = Math.min(amt, s.stack);
    s.stack -= a; p.bet += a; p.total += a; if (s.stack === 0) p.allin = true; return a;
  }

  // fixedDeck (tùy chọn, chỉ dùng cho bài hướng dẫn): bộ bài xếp sẵn, lá rút đầu tiên nằm cuối mảng.
  function startHand(T, rng, fixedDeck) {
    rng = rng || K.cryptoRng();
    var n = N(T), ready = []; for (var i = 0; i < n; i++) if (seated(T, i)) ready.push(i);
    if (ready.length < 2) throw new Error('cần ít nhất 2 người còn chip');
    // ván đầu: button ở ghế đã chọn (hoặc người đầu tiên); các ván sau: dời sang người còn chip kế tiếp
    if (T.handNo === 0) T.button = T.button >= 0 && seated(T, T.button) ? T.button : ready[0];
    else T.button = nextFrom(T, T.button, function (j) { return seated(T, j); });
    T.handNo++;
    var H = T.hand = { n: T.handNo, deck: fixedDeck ? fixedDeck.slice() : K.deck(rng), board: [], hole: {}, p: [], street: 0, highBet: 0, minRaise: T.bb, level: 0, toAct: -1,
      done: false, result: null, events: [], lastAggr: -1, aggrStreet: -1, mucked: {}, shown: {} };
    for (i = 0; i < n; i++) H.p.push(seated(T, i) ? { in: true, folded: false, allin: false, bet: 0, total: 0, acted: false, seen: 0 } : null);
    var ev = H.events, heads = ready.length === 2;
    ev.push({ t: 'hand', n: H.n, button: T.button });
    if (T.ante > 0) for (i = 0; i < n; i++) if (H.p[i]) { var a = put(T, i, T.ante); ev.push({ t: 'ante', seat: i, amt: a }); }
    // tiền ante không tính là cược của vòng: dồn vào tổng, xóa khỏi "bet" của vòng
    for (i = 0; i < n; i++) if (H.p[i]) H.p[i].bet = 0;
    var sbSeat = heads ? T.button : nextFrom(T, T.button, function (j) { return !!H.p[j]; });
    var bbSeat = nextFrom(T, sbSeat, function (j) { return !!H.p[j]; });
    H.sbSeat = sbSeat; H.bbSeat = bbSeat;
    ev.push({ t: 'blind', seat: sbSeat, amt: put(T, sbSeat, T.sb), kind: 'sb' });
    ev.push({ t: 'blind', seat: bbSeat, amt: put(T, bbSeat, T.bb), kind: 'bb' });
    H.highBet = T.bb; // người sau phải theo đủ BB dù BB thiếu chip
    // chia 2 lá, bắt đầu từ người bên trái button
    var order = []; var j = T.button; for (var k = 0; k < n; k++) { j = (j + 1) % n; if (H.p[j]) order.push(j); }
    order.forEach(function (s) { H.hole[s] = []; });
    for (var r = 0; r < 2; r++) order.forEach(function (s) { H.hole[s].push(H.deck.pop()); });
    ev.push({ t: 'deal', seats: order });
    H.toAct = bbSeat; // settle tìm người nói đầu tiên sau BB (BB nói cuối vòng preflop)
    return ev.concat(settle(T));
  }

  // Lượt hiện tại được làm gì
  function legal(T) {
    var H = T.hand; if (!H || H.done || H.toAct < 0) return null;
    var i = H.toAct, p = H.p[i], s = T.seats[i], toCall = Math.max(0, H.highBet - p.bet), maxTo = p.bet + s.stack;
    var others = 0; for (var k = 0; k < N(T); k++) if (k !== i && canAct(H, k)) others++;
    var reopened = !p.acted || p.seen < H.level;
    var minTo = H.highBet === 0 ? Math.min(T.bb, maxTo) : H.highBet + H.minRaise;
    // ai khác cũng all-in hết thì chỉ còn theo / bỏ
    var canRaise = s.stack > toCall && reopened && others > 0;
    return { seat: i, toCall: Math.min(toCall, s.stack), canCheck: toCall === 0, canCall: toCall > 0, canRaise: canRaise,
      minTo: Math.min(minTo, maxTo), maxTo: maxTo, pot: pot(T), bet: p.bet, stack: s.stack, highBet: H.highBet };
  }

  function act(T, seat, a) {
    var H = T.hand, L = legal(T);
    if (!L || seat !== L.seat) throw new Error('chưa tới lượt ghế ' + seat);
    var p = H.p[seat], s = T.seats[seat], ev = [];
    var type = a.type;
    if (type === 'check' && !L.canCheck) throw new Error('không xem được, phải theo hoặc bỏ'); // không tự đổi thành theo: tốn chip ngoài ý người chơi
    if (type === 'call' && !L.canCall) type = 'check';
    if (type === 'fold') { p.folded = true; ev.push({ t: 'act', seat: seat, kind: 'fold' }); }
    if (type === 'check') ev.push({ t: 'act', seat: seat, kind: 'check' });
    if (type === 'call') { var c = put(T, seat, L.toCall); ev.push({ t: 'act', seat: seat, kind: p.allin ? 'allin' : 'call', amt: c, to: p.bet }); }
    if (type === 'raise') {
      if (!L.canRaise) throw new Error('không được tố');
      var to = Math.floor(a.to); if (!(to > 0)) throw new Error('mức tố sai');
      if (to >= L.maxTo) to = L.maxTo;
      else if (to < L.minTo) throw new Error('tố thấp hơn mức tối thiểu ' + L.minTo);
      var inc = to - H.highBet, wasBet = H.highBet === 0;
      put(T, seat, to - p.bet);
      if (inc >= H.minRaise) { H.minRaise = inc; H.level++; }
      // all-in thiếu mức tố: người sau phải theo mức mới nhưng không mở lại quyền tố
      if (to > H.highBet) H.highBet = to;
      H.lastAggr = seat; H.aggrStreet = H.street;
      ev.push({ t: 'act', seat: seat, kind: p.allin ? 'allin' : wasBet ? 'bet' : 'raise', to: to });
    }
    p.acted = true; p.seen = H.level;
    H.events = H.events.concat(ev);
    var more = settle(T);
    return ev.concat(more);
  }

  // Sau mỗi hành động: tìm người nói tiếp, hoặc kết thúc vòng / ván
  function settle(T) {
    var H = T.hand, ev = [], n = N(T);
    var lv = liveList(T);
    if (lv.length === 1) return ev.concat(finish(T));
    var pending = function (i) { var p = H.p[i]; return canAct(H, i) && (!p.acted || p.bet < H.highBet); };
    var nx = nextFrom(T, H.toAct, pending); // quét hết vòng bàn, kể cả chính ghế vừa nói (bước cuối)
    if (nx >= 0) { H.toAct = nx; return ev; }
    // hết vòng
    var able = 0; for (var i = 0; i < n; i++) if (canAct(H, i)) able++;
    while (H.street < 3) {
      H.street++;
      for (i = 0; i < n; i++) if (H.p[i]) { H.p[i].bet = 0; H.p[i].acted = false; H.p[i].seen = 0; }
      H.highBet = 0; H.minRaise = T.bb; H.level = 0;
      H.deck.pop(); // đốt một lá
      var add = H.street === 1 ? 3 : 1; for (var k = 0; k < add; k++) H.board.push(H.deck.pop());
      var e = { t: 'street', street: STREET[H.street], board: H.board.slice() };
      // còn tối đa 1 người nói được: lật bài những người còn lại ngay (như truyền hình)
      if (able <= 1 && !H.revealed) { H.revealed = true; e.reveal = revealLive(T); }
      ev.push(e); H.events.push(e);
      if (able >= 2) { H.toAct = nextFrom(T, T.button, function (j) { return canAct(H, j); }); return ev; }
    }
    return ev.concat(finish(T));
  }
  function revealLive(T) { var o = {}; liveList(T).forEach(function (i) { o[i] = T.hand.hole[i].slice(); }); return o; }

  // Chia pot: tầng theo tổng đã góp, người bỏ bài vẫn góp nhưng không được nhận
  function pots(T) {
    var H = T.hand, n = N(T), levels = [], i;
    for (i = 0; i < n; i++) if (H.p[i] && H.p[i].total > 0 && levels.indexOf(H.p[i].total) < 0) levels.push(H.p[i].total);
    levels.sort(function (a, b) { return a - b; });
    var out = [], prev = 0;
    levels.forEach(function (lvl) {
      var amt = 0, elig = [], contrib = [];
      for (var j = 0; j < n; j++) { var p = H.p[j]; if (!p) continue; var c = Math.min(p.total, lvl) - Math.min(p.total, prev); if (c > 0) { amt += c; contrib.push(j); } if (!p.folded && p.total >= lvl) elig.push(j); }
      prev = lvl; if (!amt) return;
      if (!elig.length) { if (out.length) out[out.length - 1].amt += amt; else out.push({ amt: amt, elig: liveList(T), contrib: contrib, refund: false }); return; }
      // tầng chỉ một người góp và chỉ người đó nhận = cược không ai theo, trả lại (không gộp với pot thật)
      var refund = elig.length === 1 && contrib.length === 1 && contrib[0] === elig[0];
      var last = out[out.length - 1];
      if (last && last.refund === refund && last.elig.join() === elig.join()) { last.amt += amt; contrib.forEach(function (c) { if (last.contrib.indexOf(c) < 0) last.contrib.push(c); }); }
      else out.push({ amt: amt, elig: elig, contrib: contrib, refund: refund });
    });
    return out;
  }

  function finish(T) {
    var H = T.hand, n = N(T), ev = [], lv = liveList(T), scores = {};
    var showdown = lv.length > 1;
    if (showdown) {
      while (H.board.length < 5) H.board.push(H.deck.pop());
      lv.forEach(function (i) { scores[i] = K.evaluate(H.hole[i].concat(H.board)); });
      var sd = { t: 'showdown', board: H.board.slice(), hands: {}, mucked: [] };
      // thứ tự lật: người tố cuối ở river lật trước, không ai tố thì người còn bài đầu tiên bên trái button.
      // Ai bật "úp bài thua" mà đã thua một bài đã lật (người đó góp ít nhất bằng mình, tức tranh đủ mọi pot của mình) thì úp.
      // Đã lật hết lúc all-in (H.revealed) thì không úp được nữa.
      var first = H.aggrStreet === 3 && lv.indexOf(H.lastAggr) >= 0 ? H.lastAggr : nextFrom(T, T.button, function (j) { return live(H, j); });
      var ord = [], j0 = first; for (var q = 0; q < n; q++) { var jj = (j0 + q) % n; if (live(H, jj)) ord.push(jj); }
      var shownSeats = [];
      ord.forEach(function (i) {
        var beatenBy = shownSeats.some(function (w) { return scores[w] > scores[i] && H.p[w].total >= H.p[i].total; });
        if (!H.revealed && T.muck && T.muck[i] && beatenBy) { H.mucked[i] = true; sd.mucked.push(i); return; }
        shownSeats.push(i); sd.hands[i] = { cards: H.hole[i].slice(), score: scores[i], name: K.describe(scores[i]) };
      });
      ev.push(sd);
    }
    var won = {}, list = pots(T), order = [];
    for (var k = 1; k <= n; k++) order.push((T.button + k) % n);
    list.forEach(function (P, idx) {
      // tầng chỉ một người góp và chỉ người đó nhận: trả lại cược không ai theo
      if (P.refund) {
        T.seats[P.elig[0]].stack += P.amt; won[P.elig[0]] = (won[P.elig[0]] || 0) + P.amt;
        ev.push({ t: 'refund', seat: P.elig[0], amt: P.amt }); return;
      }
      var winners;
      if (P.elig.length === 1) winners = P.elig.slice();
      else { var best = -1; P.elig.forEach(function (i) { if (scores[i] > best) best = scores[i]; }); winners = P.elig.filter(function (i) { return scores[i] === best; }); }
      winners.sort(function (a, b) { return order.indexOf(a) - order.indexOf(b); });
      var share = Math.floor(P.amt / winners.length), odd = P.amt - share * winners.length;
      winners.forEach(function (w, wi) { var g = share + (wi < odd ? 1 : 0); T.seats[w].stack += g; won[w] = (won[w] || 0) + g; });
      ev.push({ t: 'win', pot: idx, main: idx === 0, amt: P.amt, seats: winners, split: winners.length > 1,
        name: showdown ? K.describe(scores[winners[0]]) : null });
    });
    H.done = true; H.street = 4; H.toAct = -1;
    H.result = { won: won, showdown: showdown, board: H.board.slice() };
    ev.push({ t: 'end', won: won });
    H.events = H.events.concat(ev);
    // người hết chip
    for (var i = 0; i < n; i++) if (T.seats[i] && T.seats[i].stack === 0 && H.p[i]) { T.seats[i].busted = T.handNo; }
    return ev;
  }

  // Thứ người chơi ghế `seat` được thấy. seat = -1: người xem (không thấy bài úp nào).
  function view(T, seat) {
    var H = T.hand, n = N(T), players = [];
    for (var i = 0; i < n; i++) {
      var s = T.seats[i]; if (!s) { players.push(null); continue; }
      var p = H && H.p[i];
      var showCards = H && p && (i === seat || (H.done && H.result.showdown && !p.folded && !H.mucked[i]) || (H.revealed && !p.folded) || (H.shown && H.shown[i]));
      players.push({ id: s.id, name: s.name, stack: s.stack, inHand: !!(p && p.in), folded: !!(p && p.folded), allin: !!(p && p.allin),
        bet: p ? p.bet : 0, total: p ? p.total : 0, cards: showCards ? H.hole[i].slice() : null, out: s.out });
    }
    return { seat: seat, button: T.button, sb: T.sb, bb: T.bb, ante: T.ante, handNo: T.handNo,
      street: H ? STREET[H.street] : null, board: H ? H.board.slice() : [], pot: H ? pot(T) : 0, highBet: H ? H.highBet : 0,
      toAct: H ? H.toAct : -1, players: players, legal: H && H.toAct === seat ? legal(T) : null, done: H ? H.done : true };
  }

  function setMuck(T, seat, on) { T.muck = T.muck || {}; if (on) T.muck[seat] = true; else delete T.muck[seat]; }
  // hết ván: lật bài khoe cả bàn (mỗi ghế một lần; bài đang hiện sẵn thì thôi)
  function show(T, seat) {
    var H = T.hand; if (!H || !H.done || !H.p[seat] || !H.hole[seat]) return null;
    var p = H.p[seat], visible = (H.result.showdown && !p.folded && !H.mucked[seat]) || (H.revealed && !p.folded);
    if (visible || H.shown[seat]) return null;
    H.shown[seat] = true;
    var e = { t: 'show', seat: seat, cards: H.hole[seat].slice() }; H.events.push(e); return e;
  }

  function totalChips(T) { var s = 0; T.seats.forEach(function (x) { if (x) s += x.stack; }); if (T.hand && !T.hand.done) s += pot(T); return s; }

  return { create: create, setMuck: setMuck, show: show, startHand: startHand, legal: legal, act: act, view: view, pots: pots, pot: pot, totalChips: totalChips, STREET: STREET };
});
