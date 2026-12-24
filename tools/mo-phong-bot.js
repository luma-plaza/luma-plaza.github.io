#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Đấu mô phỏng bot Card: bản đang có với một bản cũ, bài úp chia giống nhau hai lượt rồi đổi bên cho công bằng.
   Chạy: node tools/mo-phong-bot.js <bot-cũ.js> [số ván=20000] [số tiến trình=8]
   Bot cũ lấy từ git: git show <mã>:poker/core/bot.js > bot-cu.js (sửa đường dẫn require equity.js). In BB lãi trên 100 ván và nét chơi của mười tính cách. */
'use strict';
const path = require('path'), { fork } = require('child_process'), GOC = DUONG.join('poker', 'core');
if (process.send) {
  const T = require(GOC + '/table.js'), K = require(GOC + '/cards.js'), M = require(GOC + '/bot.js'), C = require(process.argv[2]), n = +process.argv[3], rng = K.seeded(+process.argv[4]), so = [], net = {};
  for (const b of ['m', 'c']) net[b] = {}; let dem = 0, minds = {}, ps = [];
  const van = (deck, ben, nut, hat) => {
    const r = K.seeded(hat), ids = ps.map(p => p.id), t = T.create({ seats: ids.map((id, i) => ({ id: id + i, name: id, stack: 10000 })), sb: 50, bb: 100, button: nut }), md = minds[ben], idx = ids.map((id, i) => id + i);
    const bot = i => (i % 2 === ben ? M : C), nghe = ev => ev.forEach(e => { if (/^(hand|act|street|blind|ante|showdown)$/.test(e.t)) md.forEach((m, k) => bot(k).mindSee(m, e, idx, k)); });
    nghe(T.startHand(t, r, deck.slice())); let pre = true; const vp = {};
    while (!t.hand.done) { const L = T.legal(t), i = L.seat, d = bot(i).decide(T.view(t, i), ps[i], r, 'normal', md[i]); const s = net[i % 2 === ben ? 'm' : 'c'][ps[i].id] || (net[i % 2 === ben ? 'm' : 'c'][ps[i].id] = { h: 0, vp: 0, ag: 0, ca: 0, fo: 0, net: 0 });
      if (t.hand.street === 0 && (d.type === 'call' || d.type === 'raise') && !vp[i]) { vp[i] = 1; s.vp++; } if (d.type === 'raise') s.ag++; else if (d.type === 'call') s.ca++; else if (d.type === 'fold') s.fo++; nghe(T.act(t, i, d)); }
    let tong = 0; t.seats.forEach((x, i) => { const g = (x.stack - 10000) / 100, k = i % 2 === ben ? 'm' : 'c', s = net[k][ps[i].id] || (net[k][ps[i].id] = { h: 0, vp: 0, ag: 0, ca: 0, fo: 0, net: 0 }); s.h++; s.net += g; if (k === 'm') tong += g; }); return tong;
  };
  while (dem < n) {
    if (dem % 80 === 0) { const ds = M.PERSONAS.slice(); ps = []; for (let i = 0; i < 6; i++) ps.push(ds.splice(Math.floor(rng() * ds.length), 1)[0]); const ds2 = []; for (let i = 0; i < 6; i += 2) { ds2.push(ps[i]); } minds = { 0: ps.map((_, i) => (i % 2 === 0 ? M : C).mindNew(rng)), 1: ps.map((_, i) => (i % 2 === 1 ? M : C).mindNew(rng)) }; }
    const deck = K.deck(rng), nut = Math.floor(rng() * 6), h = Math.floor(rng() * 1e9); so.push((van(deck, 0, nut, h) + van(deck, 1, nut, h)) / 2); dem += 2;
  }
  process.send({ so, net }); process.disconnect();
} else {
  const cu = path.resolve(process.argv[2]), N = +process.argv[3] || 20000, P = +process.argv[4] || 8, kq = [];
  for (let i = 0; i < P; i++) fork(__filename, [cu, Math.ceil(N / P), 100 + i]).on('message', m => { kq.push(m); if (kq.length < P) return;
    const so = kq.flatMap(x => x.so), tb = so.reduce((a, b) => a + b, 0) / so.length, sd = Math.sqrt(so.reduce((a, b) => a + (b - tb) ** 2, 0) / so.length / so.length);
    console.log(`${so.length * 2} ván: ba bot mới lãi ${(tb * 100).toFixed(0)} BB/100 ván (sai số ±${(sd * 196).toFixed(0)}) → ${tb > 1.96 * sd ? 'ĐẠT: mới thắng cũ' : 'CHƯA chắc hơn'}`);
    const g = b => { const o = {}; kq.forEach(x => Object.entries(x.net[b]).forEach(([k, v]) => { o[k] = o[k] || {}; Object.keys(v).forEach(q => { o[k][q] = (o[k][q] || 0) + v[q]; }); })); return o; }, moi = g('m'), c = g('c');
    console.log('tính cách  vào pot mới/cũ   tố:theo mới/cũ   lãi mới/cũ (BB/100)'); Object.keys(moi).forEach(k => { const f = o => [(o.vp / o.h * 100).toFixed(0) + '%', (o.ag / Math.max(1, o.ca)).toFixed(2), (o.net / o.h * 100).toFixed(0)], a = f(moi[k]), b = f(c[k]); console.log(k.padEnd(10), (a[0] + ' / ' + b[0]).padEnd(16), (a[1] + ' / ' + b[1]).padEnd(16), a[2] + ' / ' + b[2]); });
  });
}
