#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Cân Giờ vàng và Hầm sô-cô-la bằng máy tự chơi: phân bố điểm / độ sâu, Vàng mỗi ván, Vàng mỗi phút.
   Chạy: node tools/mo-phong-che-do.js [số ván mỗi tay = 200]. NO = giây kẹo nổ mỗi nước, đo trên máy thật bằng tools/thu-bonbon.js. */
const G = require(DUONG.tep('bonbon/core/gio.js')), H = require(DUONG.tep('bonbon/core/ham.js')), B = require(DUONG.tep('bonbon/core/bot.js')), { execFile } = require('child_process');
const N = +process.argv[2] || 200, NO = +process.env.NO || 1.4;
// tên, độ khéo, giây nghĩ mỗi nước ở Giờ vàng, giây nghĩ ở Hầm
const TAY = [['mới', .3, 2.6, 4], ['vừa', .75, 1.8, 3.2], ['giỏi', .95, 1.2, 2.6]];
if (process.env.TAY) {
  const [, kheo, nghi, nghiH] = TAY[+process.env.TAY], ra = [];
  for (let i = 0; i < N; i++) {
    let s = 77 + i * 7919; const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    const g = G.newGame(1000 + i * 101); for (;;) { if (G.tru(g, nghi * 1000 * (.6 + .8 * r()))) { G.het(g); break; } const m = B.choose(g, kheo, r); G.swap(g, m.a, m.b); }
    const h = H.newGame(5000 + i * 103); for (let k = 0; k < 2000 && !h.over; k++) { const m = B.choose(h, kheo, r); H.swap(h, m.a, m.b); }
    ra.push([g.score, g.movesUsed, (60 + g.gio.them / 1000 + g.movesUsed * NO) / 60, h.ham.sau, h.movesUsed, h.movesUsed * (nghiH + NO) / 60]);
  }
  console.log(JSON.stringify(ra)); process.exit();
}
Promise.all(TAY.map((_, i) => new Promise(ok => execFile(process.execPath, [__filename, N], { env: { ...process.env, TAY: i }, maxBuffer: 1e8 }, (e, o) => { if (e) throw e; ok(JSON.parse(o)); })))).then(kq => kq.forEach((a, i) => {
  const pv = (j, p) => a.map(x => x[j]).sort((x, y) => x - y)[Math.floor((a.length - 1) * p)], tb = f => a.reduce((s, x) => s + f(x), 0) / a.length;
  const vG = tb(x => G.vang(x[0])), vH = tb(x => H.vang(x[3]));
  console.log(`tay ${TAY[i][0]}`);
  console.log(`  Giờ vàng: điểm ${[.1, .25, .5, .75, .9].map(p => pv(0, p)).join('/')} · ${tb(x => x[1]).toFixed(0)} nước · ${tb(x => x[2]).toFixed(1)} phút · ${vG.toFixed(2)} Vàng · ${(vG / tb(x => x[2])).toFixed(2)}/phút`);
  console.log(`  Hầm:      mét ${[.1, .25, .5, .75, .9].map(p => pv(3, p)).join('/')} · ${tb(x => x[4]).toFixed(0)} nước · ${tb(x => x[5]).toFixed(1)} phút · ${vH.toFixed(2)} Vàng · ${(vH / tb(x => x[5])).toFixed(2)}/phút`);
}));
