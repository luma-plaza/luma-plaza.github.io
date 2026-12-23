#!/usr/bin/env node
/* Năm phòng Card khó dần tới đâu: cùng một tay chơi ngồi với bot từng bậc phòng, bàn 6 người, chồng 100 BB, đổi bàn sau mỗi 60 ván.
   Chạy: node tools/mo-phong-phong.js [giây=45]. ai = làm đúng lời AI Tool; vua = Cô Mai bậc 2 (người chơi khá); to = theo AI nhưng cược gấp đôi pot khi tố (thử bot có đọc cỡ cược). */
'use strict';
const { fork } = require('child_process'), C = '../poker/core/', T = require(C + 'table.js'), K = require(C + 'cards.js'), B = require(C + 'bot.js'), CO = require(C + 'coach.js');
const loi = { ai: (v, r) => { const a = CO.advise(v, { iters: 220, rng: r }); return { type: a.best, to: a.to }; }, vua: (v, r, m) => B.decide(v, B.persona('mai'), r, 0, m),
  to: (v, r) => { const a = CO.advise(v, { iters: 220, rng: r }), L = v.legal; return { type: a.best, to: a.best === 'raise' && v.street !== 'preflop' ? Math.max(L.minTo, Math.min(L.maxTo, L.highBet + 2 * (L.pot + L.toCall))) : a.to }; } };
if (process.send) {
  const [, , l, b, giay, sd] = process.argv, r = K.seeded(+sd * 733 + +b), het = Date.now() + giay * 1000, o = { n: 0, s: 0, q: 0, bo: 0, act: 0 };
  while (Date.now() < het) {
    const ps = [null], ms = [B.mindNew(r, 2)]; for (let i = 1; i < 6; i++) { ps.push(B.chon(r, +b, id => ps.some(p => p && p.id === id))); ms.push(B.mindNew(r, +b)); }
    const ids = ps.map((_, i) => 'x' + i), see = ev => ev.forEach(e => { if (/^(hand|act|street|blind|ante|showdown)$/.test(e.t)) ms.forEach((m, i) => B.mindSee(m, e, ids, i)); });
    for (let h = 0; h < 60 && Date.now() < het; h++) {
      const t = T.create({ seats: ids.map(id => ({ id, name: id, stack: 10000 })), sb: 50, bb: 100, button: h % 6 }); see(T.startHand(t, r));
      while (!t.hand.done) { const L = T.legal(t), i = L.seat, v = T.view(t, i), d = i ? B.decide(v, ps[i], r, 0, ms[i]) : loi[l](v, r, ms[0]); if (i) { o.act++; if (d.type === 'fold') o.bo++; } see(T.act(t, i, d)); }
      ms.forEach((m, i) => B.mindHandEnd(m, (10000 - t.seats[i].stack) / 100, r)); const g = (t.seats[0].stack - 10000) / 100; o.n++; o.s += g; o.q += g * g;
    }
  }
  process.send(o, () => process.exit());
} else ['ai', 'vua', 'to'].forEach(l => Promise.all([0, 1, 2, 3, 4].map(b => new Promise(ok => { const c = fork(__filename, [l, b, +process.argv[2] || 45, 1]); let m; c.on('message', x => m = x).on('exit', () => ok(m)); }))).then(a => console.log(l.padEnd(4) + a.map((o, b) => { const m = o.s / o.n; return ['Đồng', 'Bạc', 'Vàng', 'Kim Cương', 'Hoàng Gia'][b] + ' ' + (m * 100).toFixed(0) + '±' + (196 * Math.sqrt((o.q / o.n - m * m) / o.n)).toFixed(0); }).join(' · ') + ' (BB/100, ' + a.reduce((x, o) => x + o.n, 0) + ' ván)')));
