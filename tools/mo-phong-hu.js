#!/usr/bin/env node
/* Cân giải Card (Hũ tham lam và Sit & Go): bỏ bài suốt có ăn được không, chơi tốt được bao nhiêu, giải dài mấy ván.
   Chạy: node tools/mo-phong-hu.js [giây=40]            hai lối chơi ở cả 8 giải
         node tools/mo-phong-hu.js that                 số người còn lại theo ván: core/hu.js so với giải toàn bot đánh thật
   "Bỏ hết" = chỉ xem khi miễn phí. "Theo AI" = làm đúng lời khuyên AI Tool. Cách dồn bàn và tính hạng phải giống poker/game/app.js (vòng lặp giải). */
'use strict';
const { fork } = require('child_process'), os = require('os'), C = '../poker/core/', T = require(C + 'table.js'), K = require(C + 'cards.js'), B = require(C + 'bot.js'), CO = require(C + 'coach.js'), M = require(C + 'modes.js'), HU = require(C + 'hu.js');
const GIAI = M.GREED.map((r, k) => ({ ten: r.name, n: r.players, st: r.stack, thu: M.greedPrizes(r).map(x => x / r.fee), k: r.bac, hu: 1 })).concat(...[6, 9].map(n => M.SNG.map((r, k) => ({ ten: r.name + ' ' + n + ' người', n, st: r.stack, thu: M.prizes(n, r.fee).map(x => x / r.fee), k })).filter((_, k) => k % 3 === 0)));
const see = (t, minds, ev) => { const ids = t.seats.map(x => x && x.id); ev.forEach(e => { if (/^(hand|act|street|blind|ante|showdown)$/.test(e.t)) minds.forEach((m, i) => B.mindSee(m, e, ids, i)); }); };
const van = (t, ps, minds, r, minh) => { const s0 = t.seats.map(x => x.stack); see(t, minds, T.startHand(t, r)); let n = 0; while (!t.hand.done && n++ < 500) { const L = T.legal(t), i = L.seat, v = T.view(t, i); see(t, minds, T.act(t, i, i === 0 && minh ? minh(v, r) : B.decide(v, ps[i], r, 0, minds[i]))); } minds.forEach((m, i) => B.mindHandEnd(m, (s0[i] - t.seats[i].stack) / t.bb, r)); };
const LOI = { bo: v => ({ type: v.legal.toCall ? 'fold' : 'check' }), ai: (v, r) => { const a = CO.advise(v, { iters: 220, rng: r }); return { type: a.best, to: a.to }; } };
if (process.send) {
  const [, , kieu, a, b, c] = process.argv;
  if (kieu === 'that') {
    const x = GIAI[+a], r = K.seeded(+b * 977 + 5), kq = []; let P = []; for (let i = 0; i < x.n; i++) P.push({ s: x.st, p: B.chon(r, x.k), m: B.mindNew(r, x.k, true) });
    for (let h = 0; h < 160 && P.length > 1; h++) {
      kq.push(P.length); const L = M.level(h), nt = Math.ceil(P.length / 9); if (h % 6 === 0) P.sort(() => r() - .5);
      for (let q = 0; q < nt; q++) { const g = P.filter((_, i) => i % nt === q); if (g.length < 2) continue; const t = T.create({ seats: g.map((y, i) => ({ id: 'x' + i, name: 'x', stack: y.s })), sb: L.sb, bb: L.bb, ante: L.ante, button: h % g.length }); van(t, g.map(y => y.p), g.map(y => y.m), r); g.forEach((y, i) => y.s = t.seats[i].stack); }
      P = P.filter(y => y.s > 0);
    }
    process.send(kq, () => process.exit());
  } else {
    const x = GIAI[+a], r = K.seeded(+c * 131 + +a), het = Date.now() + b * 1000, o = { g: 0, an: 0, thu: 0, van: 0, nhat: 0, ck: 0 };
    while (Date.now() < het) {
      const G = Math.min(9, x.n), ps = [], minds = [], moi = i => { ps[i] = B.chon(r, x.k, id => ps.some((p, j) => p && j !== i && p.id === id)); minds[i] = B.mindNew(r, x.k, true); }; for (let i = 0; i < G; i++) moi(i);
      const t = T.create({ seats: ps.map((p, i) => ({ id: 'x' + i, name: 'x', stack: x.st })), sb: 10, bb: 20, button: 0 }), f = HU.create(x.n, x.st, G); let h = 0, hang = 0;
      while (!hang && h < 400) {
        const L = M.level(h++); t.sb = L.sb; t.bb = L.bb; t.ante = L.ante; const kho = f.kho.length; van(t, ps, minds, r, LOI[kieu]);
        const ngoi = () => t.seats.filter(y => y.stack > 0).length; if (!t.seats[0].stack) { hang = ngoi() + kho + 1; break; }
        HU.van(f, L.bb, r); let them = HU.them(f, ngoi()); for (let i = 1; i < G && them > 0; i++) if (!t.seats[i].stack) { t.seats[i] = { id: 'n' + h + i, name: 'n', stack: HU.lay(f, r), bot: true, out: false }; moi(i); them--; }
        if (ngoi() + f.kho.length <= 1) hang = 1;
      }
      if (!hang) continue; const p = x.thu[hang - 1] || 0; o.g++; o.van += h; o.thu += p; if (p) o.an++; if (hang === 1) o.nhat++;
    }
    process.send(o, () => process.exit());
  }
} else if (process.argv[2] === 'that') {
  for (let k = 0; k < 4; k++) Promise.all([1, 2, 3].map(s => new Promise(ok => { const c = fork(__filename, ['that', k, s]); let m; c.on('message', x => m = x).on('exit', () => ok(m)); }))).then(a => {
    const x = GIAI[k], r = K.seeded(3), L = [], H = []; let hu = []; for (let q = 0; q < 200; q++) { const f = HU.create(x.n, x.st, 0), kq = []; for (let h = 0; h < 160; h++) { kq.push(f.kho.length); HU.van(f, M.level(h).bb, r); } hu.push(kq); }
    for (let h = 0; h <= 120; h += 10) { L.push((a.reduce((y, q) => y + (q[h] || 1), 0) / a.length).toFixed(0).padStart(3)); H.push((hu.reduce((y, q) => y + q[h], 0) / hu.length).toFixed(0).padStart(3)); }
    console.log(`${x.ten}\n  đánh thật ${L.join(' ')}  dài ${a.map(q => q.length).join('/')}\n  hu.js     ${H.join(' ')}`);
  });
} else {
  const giay = +process.argv[2] || 40, viec = []; ['bo', 'ai'].forEach(l => GIAI.forEach((x, k) => viec.push([l, k]))); let song = 0; const kq = [];
  Promise.all(viec.map(([l, k]) => new Promise(ok => { const c = fork(__filename, [l, k, giay, 1]); let m; c.on('message', x => m = x).on('exit', () => ok(m && { l, k, m })); }))).then(a => a.forEach(x => {
    if (!x || !x.m.g) return console.log('không có số liệu'); const { m } = x, tb = m.thu / m.g; console.log((x.l === 'bo' ? 'bỏ hết ' : 'theo AI') + ' ' + GIAI[x.k].ten.padEnd(26) + String(m.g).padStart(5) + ' giải · có thưởng ' + String(Math.round(100 * m.an / m.g)).padStart(3) + '% · nhất ' + String(Math.round(100 * m.nhat / m.g)).padStart(3) + '% · thu/phí ' + tb.toFixed(2) + ' · ' + (m.van / m.g).toFixed(0) + ' ván');
  }));
}
