/* LUMA POKER — bot có tính cách.
 * Bot CHỈ nhận Table.view(T, ghế của nó): bài mình, bài chung, chip, cược. Không thấy bài người khác, không biết bộ bài.
 * Mỗi bot có lối chơi riêng (chặt/lỏng, hiền/hung, hay bluff, lì đòn) và một dấu hiệu lộ bài (tell) để người chơi học đọc.
 * Dấu hiệu là thứ người chơi online thật cũng có (Sếp 22/12, bỏ chữ cử chỉ kiểu "vuốt cằm"): nghĩ rất lâu (slow), bấm ngay (fast), gửi emoji (emo).
 * Đọc bài: mind.cur.ap[ghế] cộng dồn hành động công khai trong ván (tố, theo, xem) thành độ mạnh phỏng đoán, tính tỉ lệ thắng trước dải bài đó (EQ.equityRead).
 *   Ai cũng đọc được phần nào, bot khôn đọc kỹ hơn. Không có mind thì quyết theo tỉ lệ thắng trước bài bất kỳ.
 * Giả người (Sếp 21/12): đa số bot giữ một lối chơi rõ (chơi vài ván là đoán được); vài bot "khôn" (smart) nhớ lối chơi từng đối thủ
 * qua các hành động công khai (mind) và đổi cách chơi theo; bot nào cũng có lúc cay cú sau khi thua pot lớn (tilt).
 * Thời gian nghĩ như người: thinkMs (quyết dễ thì nhanh, khó thì lâu, thỉnh thoảng ngồi suy nghĩ rất lâu).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./equity.js'));
  else root.LP_BOT = factory(root.LP_EQUITY);
})(typeof self !== 'undefined' ? self : this, function (EQ) {
  'use strict';
  // tight: chặt (bỏ nhiều), aggr: hung (hay tố), bluff: hay tố láo, sticky: lì (khó bỏ), tell: dấu hiệu lộ (slow/fast/emo) + khi nào lộ + tần suất
  var PERSONAS = [
    { id: 'hung', name: 'Lão Hùng', tag: 'Tảng đá', pace: 1.3, tight: .85, aggr: .35, bluff: .05, sticky: .2, tell: { kind: 'slow', when: 'strong', rate: .6, text: 'nghĩ rất lâu' } },
    { id: 'vy', name: 'Vy Liều', tag: 'Liều mạng', pace: .6, tight: .15, aggr: .9, bluff: .55, sticky: .4, tell: { kind: 'emo', emo: '😏', when: 'bluff', rate: .55, text: 'gửi 😏' } },
    { id: 'khang', name: 'Giáo sư Khang', tag: 'Chuẩn mực', pace: 1.2, smart: .9, tight: .6, aggr: .65, bluff: .15, sticky: .3, tell: { kind: 'slow', when: 'strong', rate: .2, text: 'nghĩ lâu' } },
    { id: 'phu', name: 'Mập Phú', tag: 'Theo tới cùng', pace: .8, tight: .3, aggr: .2, bluff: .05, sticky: .9, tell: { kind: 'fast', when: 'strong', rate: .5, text: 'bấm ngay' } },
    { id: 'linh', name: 'Linh Cáo', tag: 'Gài bẫy', pace: 1, smart: .7, tight: .5, aggr: .55, bluff: .35, sticky: .35, slow: .35, tell: { kind: 'emo', emo: '😇', when: 'bluff', rate: .3, text: 'gửi 😇' } },
    { id: 'ba', name: 'Bác Ba', tag: 'Cẩn thận', pace: 1.5, tight: .95, aggr: .25, bluff: .02, sticky: .1, tell: { kind: 'emo', emo: '😅', when: 'bluff', rate: .8, text: 'gửi 😅' } },
    { id: 'tuan', name: 'Tuấn Sói', tag: 'Săn mồi', pace: .9, tight: .35, aggr: .8, bluff: .3, sticky: .3, tell: { kind: 'fast', when: 'bluff', rate: .35, text: 'tố ngay' } },
    { id: 'mai', name: 'Cô Mai', tag: 'Cân bằng', pace: 1.1, smart: .5, tight: .55, aggr: .5, bluff: .18, sticky: .35, tell: { kind: 'emo', emo: '🤔', when: 'strong', rate: .3, text: 'gửi 🤔' } },
    { id: 'long', name: 'Đại ca Long', tag: 'Ép người', pace: .7, tight: .4, aggr: .75, bluff: .25, sticky: .25, bully: 1, tell: { kind: 'fast', when: 'strong', rate: .4, text: 'bấm ngay' } },
    { id: 'bin', name: 'Nhóc Bin', tag: 'Tay mơ', pace: 1.2, tight: .25, aggr: .3, bluff: .1, sticky: .6, noise: .35, tell: { kind: 'emo', emo: '😬', when: 'any', rate: .5, text: 'gửi 😬' } }
  ];
  function persona(id) { for (var i = 0; i < PERSONAS.length; i++) if (PERSONAS[i].id === id) return PERSONAS[i]; return PERSONAS[7]; }
  var LEVEL = { easy: { iters: 150, err: .18 }, normal: { iters: 350, err: .07 }, hard: { iters: 700, err: 0 } };

  // v: Table.view(T, seat) của chính bot. Trả về {type, to?, tell?, eq}
  function decide(v, p, rng, level, mind) {
    rng = rng || Math.random; p = p || PERSONAS[7]; var lv = LEVEL[level] || LEVEL.normal;
    var L = v.legal; if (!L) return null;
    p = adapt(p, v, mind, rng);
    var me = v.players[v.seat], opp = v.players.filter(function (x, i) { return x && i !== v.seat && x.inHand && !x.folded; }).length;
    var e = EQ.equity(me.cards, v.board, opp, lv.iters, rng).eq;
    var doc = docBai(v, mind, p);
    if (doc) e += (EQ.equityRead(me.cards, v.board, doc.ks, Math.round(lv.iters * .7), rng) - e) * doc.w;
    e += (rng() - .5) * 2 * (lv.err + (p.noise || 0) * .3);           // sai số theo mức bot và độ "tay mơ"
    var rel = e * (opp + 1);                                           // 1 = sức bình thường so với số người còn lại
    var pot = L.pot, toCall = L.toCall, bb = v.bb, stackBB = (L.stack + L.bet) / bb;
    var odds = toCall / (pot + toCall || 1), pre = v.street === 'preflop';
    var bully = p.bully && me.stack > 1.5 * avgStack(v) ? .15 : 0;
    var res = function (type, to, kind) { return { type: type, to: to, eq: e, tell: tellFor(p, kind, rng) }; };
    var raiseTo = function (frac) {
      var t = Math.round(L.highBet + Math.max(L.minTo - L.highBet, (pot + toCall) * frac));
      t = Math.max(L.minTo, Math.min(L.maxTo, roundTo(t, bb / 2)));
      return t;
    };
    // chồng ngắn (≤ 10 BB): tất tay hoặc bỏ
    if (stackBB <= 10 && L.canRaise) {
      if (rel > 1.15 - p.aggr * .3 - bully) return res('raise', L.maxTo, rel > 1.4 ? 'strong' : 'bluff');
      return toCall === 0 ? res('check') : (e > odds * 1.05 ? res('call', 0, 'strong') : res('fold'));
    }
    if (toCall === 0) {
      var thr = 1.2 + p.tight * .45 - bully;
      if (rel > thr && L.canRaise) {
        if (p.slow && rel > 1.9 && !pre && rng() < p.slow) return res('check', 0, 'strong'); // gài: mạnh mà vẫn xem
        if (rng() < .35 + p.aggr * .6) return res('raise', raiseTo(.45 + p.aggr * .4 + Math.min(.4, (rel - thr) * .3)), 'strong');
      }
      if (!pre && L.canRaise && rel < .9 && rng() < p.bluff * .3) return res('raise', raiseTo(.5 + rng() * .3), 'bluff');
      return res('check');
    }
    // preflop: so sức tay với mức trung bình của số người còn lại (pot odds preflop gây hiểu nhầm vì pot còn lớn thêm)
    if (pre) {
      var play = .78 + p.tight * .55 - p.sticky * .15 - bully + Math.min(.6, Math.max(0, toCall / bb - 1) * .06);
      if (L.canRaise && rel > play + .45 && rng() < .3 + p.aggr * .6) return res('raise', raiseTo(.7 + p.aggr * .4), 'strong');
      if (L.canRaise && rel < play && toCall <= bb && rng() < p.bluff * .1) return res('raise', raiseTo(.8), 'bluff');
      if (rel >= play) return res('call', 0, rel > play + .4 ? 'strong' : null);
      return res('fold');
    }
    // phải bỏ chip ra để theo
    var big = toCall > .4 * (L.stack + L.bet);
    var callNeed = odds * (1.05 + p.tight * .5 - p.sticky * .55);
    if (big && !doc) callNeed = Math.max(callNeed, (pre ? .45 : .4) + p.tight * .1 - p.sticky * .12);
    if (doc) callNeed = odds * (1 + p.tight * .22 - p.sticky * .35);   // đã trừ hao theo dải bài thì không cần đòi dư nhiều
    if (L.canRaise && rel > 1.55 + p.tight * .35 - bully && rng() < .25 + p.aggr * .7) return res('raise', raiseTo(.6 + p.aggr * .5), 'strong');
    if (L.canRaise && !big && rel < .8 && rng() < p.bluff * .12) return res('raise', raiseTo(.7), 'bluff');
    if (e >= callNeed) return res('call', 0, rel > 1.4 ? 'strong' : null);
    return res('fold');
  }
  // độ mạnh phỏng đoán của từng đối thủ còn trong ván, từ hành động công khai ván này và lối chơi đã nhớ
  function docBai(v, m, p) {
    if (!m || !m.cur || !m.cur.ap) return null; var ks = [], co = false;
    v.players.forEach(function (x, i) {
      if (!x || i === v.seat || !x.inHand || x.folded) return;
      var d = m.cur.ap[i] || 0, a = profile(m, x.id); if (d > 0 && a) d *= a.aggr > .45 || a.pfr > .3 ? .6 : a.aggr < .18 || a.pfr < .08 ? 1.35 : 1;   // người hay tố: tin ít hơn
      d = Math.max(0, Math.min(3.5, d)); if (d > .2) co = true; ks.push(1 + d);
    });
    return co ? { ks: ks, w: Math.min(.95, (p.noise ? .3 : .55) + .4 * Math.max(p.smart || 0, m.sm || 0)) } : null;
  }
  // ---------- giả người: lối chơi đổi theo trí nhớ và cảm xúc ----------
  // mind: {opp: {id: {h, vp, pf, ag, ca, fo, fb, fbN}}, tilt, me, cur:{…}} — chỉ ghi hành động công khai (sự kiện bàn), không có bài úp.
  // Mỗi bot ngồi vào bàn là "một người" riêng: lệch nhẹ quanh lối chơi gốc, có người dễ cay có người không, đôi khi khôn hơn lối gốc.
  // Không có luật nào đúng 100% (Sếp 21/12): kể cả người làm game cũng không đoán chắc được.
  function mindNew(rng) {
    rng = rng || Math.random;
    var j = function () { return (rng() - .5) * .2; };
    return { opp: {}, tilt: 0, cur: null,
      j: { tight: j(), aggr: j(), bluff: j() * .6, sticky: j() },   // lệch ±0,1 so với lối chơi gốc
      tp: .1 + rng() * .75,                                        // khả năng cay khi thua đau (10–85%)
      ti: .5 + rng() * .8,                                         // cay mạnh hay nhẹ
      sm: rng() < .12 ? .35 + rng() * .4 : 0,                      // thỉnh thoảng bot thường cũng khôn
      pace: .8 + rng() * .45 };                                    // nhanh chậm riêng
  }
  function stat(m, id) { return m.opp[id] || (m.opp[id] = { h: 0, vp: 0, pf: 0, ag: 0, ca: 0, fo: 0, fb: 0, fbN: 0 }); }
  // e: sự kiện của core/table.js; ids: mảng id theo ghế (players[i].id); meSeat: ghế của bot
  function mindSee(m, e, ids, meSeat) {
    if (!m || !e) return m;
    if (e.t === 'hand') { m.cur = { ap: {}, pre: true, vp: {}, pf: {}, facing: false, stack0: null }; ids.forEach(function (id, i) { if (id && i !== meSeat) stat(m, id).h++; }); if (m.tilt > 0 && Math.random() < .8) m.tilt = Math.max(0, m.tilt - 1); if (m.hurry) m.hurry = Math.max(0, m.hurry - .2); return m; } // nguôi dần, có ván chưa nguôi
    var c = m.cur; if (!c) return m;
    if (e.t === 'street') { c.pre = false; c.facing = false; return m; }
    if (e.t === 'act' && e.seat !== meSeat && ids[e.seat]) {
      var o = stat(m, ids[e.seat]), k = e.kind, ap = c.ap || (c.ap = {});
      ap[e.seat] = Math.max(-.3, (ap[e.seat] || 0) + (k === 'allin' ? 1.5 : k === 'raise' ? 1.1 : k === 'bet' ? .8 : k === 'call' ? (c.pre ? .3 : .45) : k === 'check' ? -.25 : 0));
      if (c.facing) { o.fbN++; if (k === 'fold') o.fb++; }
      if (k === 'raise' || k === 'bet' || k === 'allin') { o.ag++; c.facing = true; if (c.pre && !c.pf[e.seat]) { c.pf[e.seat] = 1; o.pf++; } if (c.pre && !c.vp[e.seat]) { c.vp[e.seat] = 1; o.vp++; } }
      else if (k === 'call') { o.ca++; if (c.pre && !c.vp[e.seat]) { c.vp[e.seat] = 1; o.vp++; } }
      else if (k === 'fold') o.fo++;
      return m;
    }
    if (e.t === 'act' && e.seat === meSeat && (e.kind === 'raise' || e.kind === 'bet' || e.kind === 'allin')) c.facing = true;
    return m;
  }
  // sau ván: bot thua một pot lớn (so với chồng chip) thì cay vài ván
  function mindHandEnd(m, lostBB, rng) {
    rng = rng || Math.random;
    if (!m || !(lostBB >= 20)) return m;
    var tp = m.tp == null ? .5 : m.tp, chance = Math.min(.95, tp * (lostBB >= 60 ? 1.3 : lostBB >= 35 ? 1 : .6));
    if (rng() < chance) m.tilt = Math.min(6, m.tilt + 1 + Math.floor(rng() * (lostBB >= 60 ? 5 : 3)));
    return m;
  }
  function profile(m, id) {
    var o = m && m.opp[id]; if (!o || o.h < 6) return null;
    var acts = o.ag + o.ca + o.fo || 1;
    return { vpip: o.vp / o.h, pfr: o.pf / o.h, af: o.ag / Math.max(1, o.ca), foldBet: o.fbN >= 4 ? o.fb / o.fbN : null, n: o.h, aggr: o.ag / acts };
  }
  function adapt(p, v, m, rng) {
    if (!m) return p;
    var q = null, set = function (k, x) { if (!q) q = Object.assign({}, p); q[k] = Math.max(0, Math.min(1, x)); };
    if (m.j) { set('tight', p.tight + m.j.tight); set('aggr', p.aggr + m.j.aggr); set('bluff', p.bluff + m.j.bluff); set('sticky', p.sticky + m.j.sticky); }
    if (m.tilt > 0) { var t = m.tilt / 6 * (m.ti || 1), b = q || p; set('tight', b.tight - .35 * t); set('aggr', b.aggr + .3 * t); set('bluff', b.bluff + .2 * t); set('sticky', b.sticky + .2 * t); }
    var sm = Math.max(p.smart || 0, m.sm || 0);
    if (!sm) return q || p;
    var P = q || p;
    // đối thủ đang tố (người có cược cao nhất) và những người còn trong ván
    var L = v.legal, agg = null, others = [];
    v.players.forEach(function (x, i) { if (x && i !== v.seat && x.inHand && !x.folded) { others.push(x); if (L && L.toCall > 0 && x.bet === v.highBet) agg = x; } });
    if (agg) {
      var a = profile(m, agg.id);
      if (a) {
        if (a.aggr < .18 || a.pfr < .08) set('tight', P.tight + .25 * sm);          // người hiếm khi tố mà tố: tin là mạnh, bỏ nhiều hơn
        else if (a.aggr > .45 || a.pfr > .3) { set('sticky', P.sticky + .3 * sm); set('tight', P.tight - .15 * sm); } // người hay tố láo: theo rộng hơn
      }
    }
    var folders = others.map(function (x) { return profile(m, x.id); }).filter(function (a) { return a && a.foldBet != null; });
    if (folders.length && folders.every(function (a) { return a.foldBet > .55; })) set('bluff', P.bluff + .3 * sm);   // cả bàn dễ bỏ: tố láo nhiều hơn
    if (folders.length && folders.some(function (a) { return a.foldBet < .25; })) set('bluff', P.bluff * (1 - .7 * sm)); // gặp người lì: thôi tố láo
    // khôn thì không lộ: đổi nhịp, ít cử chỉ
    if (rng() < .25 * sm) { set('aggr', P.aggr + (rng() - .5) * .4); }
    if (q && p.tell) q.tell = Object.assign({}, p.tell, { rate: p.tell.rate * (1 - .6 * sm) });
    return q || P;
  }
  // thời gian nghĩ (ms) như người: d là quyết định, v là view lúc quyết
  // Ngoài đời đa số bấm nhanh, không bắt cả bàn chờ (Sếp 21/12). Nghĩ lâu là hiếm, và ai nghĩ lâu bị giục (HECKLE_MS) thì lần sau nhanh hơn (m.hurry).
  var HECKLE_MS = 7000, HECKLE = ['Nhanh lên bạn ơi!', 'Nghĩ gì lâu thế…', 'Ngủ quên rồi à?', 'Đánh đi chứ!', 'Cả bàn chờ đấy', 'Lẹ lên nào', 'Tính toán gì mà lâu vậy', 'Zzz…'];
  function thinkMs(v, d, p, rng, m) {
    rng = rng || Math.random; p = p || PERSONAS[7];
    var L = v.legal || {}, pre = v.street === 'preflop', pace = (p.pace || 1) * (m && m.pace || 1), t;
    var big = L.stack != null && ((d.type === 'raise' && d.to >= L.maxTo) || (d.type === 'call' && L.toCall > .35 * (L.stack + L.bet)));
    if (d.type === 'fold') t = pre && L.toCall <= v.bb ? 400 + rng() * 900 : 700 + rng() * 1500;
    else if (d.type === 'check') t = 500 + rng() * 1100;
    else if (d.type === 'call') t = 800 + rng() * 1800;
    else t = 1000 + rng() * 2000;
    if (big) t += 1200 + rng() * 2800;                    // quyết định lớn: nghĩ lâu hơn chút
    if (v.street === 'river' && d.type !== 'check') t += rng() * 1000;
    t *= pace;
    var hurry = m && m.hurry || 0, r = rng();
    if (r < .035 && !hurry) t = 6000 + rng() * 6000;      // hiếm: ngồi nghĩ rất lâu (sẽ bị cả bàn giục)
    else if (r < .2 && !big) t = 300 + rng() * 450;       // có lúc bấm ngay
    t *= 1 - .55 * hurry;                                  // vừa bị giục: nhanh tay hơn
    if (d.tell && d.tell.kind === 'slow') t = Math.max(t, 4200 + rng() * 2600);   // dấu hiệu: bài mạnh thì ngồi nghĩ rất lâu
    if (d.tell && d.tell.kind === 'fast') t = 250 + rng() * 300;                    // dấu hiệu: bấm ngay
    return Math.round(Math.min(12500, Math.max(280, t)));
  }
  // bị cả bàn giục: mấy ván sau đánh nhanh hơn (nguôi dần)
  function mindHeckled(m) { if (m) m.hurry = Math.min(1, (m.hurry || 0) + .6); return m; }
  // ai giục: mỗi người khác ngồi bàn có khả năng lên tiếng (người nóng tính hay giục hơn)
  function heckleText(rng) { rng = rng || Math.random; return HECKLE[Math.floor(rng() * HECKLE.length)]; }
  function avgStack(v) { var s = 0, n = 0; v.players.forEach(function (x) { if (x && !x.out) { s += x.stack; n++; } }); return n ? s / n : 1; }
  function roundTo(x, step) { step = Math.max(1, Math.round(step)); return Math.round(x / step) * step; }
  function tellFor(p, kind, rng) {
    var t = p.tell; if (!t || !kind) return null;
    if (t.when !== 'any' && t.when !== kind) return null;
    return rng() < t.rate ? { kind: t.kind, text: t.text, emo: t.emo || null } : null;
  }
  return { PERSONAS: PERSONAS, persona: persona, decide: decide, LEVEL: LEVEL, thinkMs: thinkMs, HECKLE_MS: HECKLE_MS, mindHeckled: mindHeckled, heckleText: heckleText, mindNew: mindNew, mindSee: mindSee, mindHandEnd: mindHandEnd, profile: profile };
});
