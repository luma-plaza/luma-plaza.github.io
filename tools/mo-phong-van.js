#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Vàng mỗi ván và mỗi phút của LUMA SWIM và LUMA BLOCKS, đo bằng máy tự chơi (ba tay: mới, vừa, giỏi). Chạy: node tools/mo-phong-van.js [số ván Swim] [che = mọi chế độ Swim, thay cho phần Bơi xa và Blocks]
   Dùng để so nhịp trả Vàng giữa các game, không thay người thật. Mỗi ván cộng 15 giây nghỉ và bấm nút. Hạt giống cố định nên chạy lại ra cùng số. */
'use strict';
const R = require(DUONG.tep('swim/core/swim.js')), B = require(DUONG.tep('blocks/core/tetris.js')), BOT = require(DUONG.tep('blocks/core/bot.js'));
const NGHI = 15, N = +process.argv[2] || 200, tb = a => a.reduce((x, y) => x + y, 0) / a.length;
// người chơi Swim: thấy hàng sau rt giây (lệch ngẫu nhiên), bỏ sót với xác suất miss — cùng cách với tools/xem-swim.js may
function swim(rt, miss, rnd) {
  const g = R.newGame(rnd), T = R.TYPES, seen = new Map(), tseen = new Map();
  while (!g.over && g.t < 600) {
    const v = R.speedNow(g);
    for (const t of g.turns) if (!t.done && g.dist >= t.s - R.turnWindow(g)) { if (!tseen.has(t)) tseen.set(t, g.t + (rnd() < miss ? 9 : rt * (.4 + rnd() * .8))); if (g.t >= tseen.get(t)) R.turnTry(g, t.fork ? 1 : t.dir); }
    const ob = g.obs.filter(o => !o.hit && (o.tier || 0) === g.tier && T[o.type] && o.z > g.dist - .5 && o.z - g.dist < v * (rt + .35));
    if (ob.length) {
      const z = Math.min(...ob.map(o => o.z)), row = ob.filter(o => o.z < z + 1), k = row[0].row; if (!seen.has(k)) seen.set(k, g.t + (rnd() < miss ? 9 : rt * (.5 + rnd() * .7)));
      if (g.t >= seen.get(k)) {
        const bl = new Set(row.map(o => o.dyn === 'shark' ? o.to : o.lane));
        if (bl.has(g.lane)) { const f = [-1, 0, 1].filter(l => !bl.has(l)).sort((a, b) => Math.abs(a - g.lane) - Math.abs(b - g.lane))[0]; if (f !== undefined) { if (g.moveT >= 1) R.laneMove(g, Math.sign(f - g.lane)); } else { const o = row.find(x => x.lane === g.lane); if (o && z - g.dist < v * .28) (T[o.type] === 'low' ? R.jump : R.dive)(g); } }
      }
    }
    R.step(g, 1 / 60); g.events.length = 0;
  }
  return { t: g.t, d: R.score(g), p: g.pearls, gold: R.tierGold(R.score(g)) + R.pearlGold(g.pearls) };
}
function blocks(lv, rnd) {
  const g = B.newGame(rnd), b = BOT.create(1, rnd); Object.assign(b, { level: lv }); Object.assign(BOT.LEVELS[1], lv);
  let t = 0; while (!g.over && t < 900) { B.tick(g, 1 / 30, false); b.update(g, 1 / 30); B.drain(g); t += 1 / 30; }
  return { t, d: g.score, p: g.lines, gold: B.REWARD_TIERS.reduce((a, x) => g.score >= x.score ? x.gold : a, 0) };
}
const dong = (ten, a) => { const s = k => a.map(x => x[k]).sort((x, y) => x - y)[a.length >> 1], v = tb(a.map(x => x.gold)), t = tb(a.map(x => x.t)); console.log(ten.padEnd(13), `điểm giữa ${String(Math.round(s('d'))).padStart(6)} · ngọc/hàng ${String(s('p')).padStart(4)} · ${Math.round(t)} giây/ván · ${v.toFixed(1)} Vàng/ván · ${(v * 60 / (t + NGHI)).toFixed(2)} Vàng/phút · hết trần ${R.DAILY_GOLD_CAP} sau ${Math.round(R.DAILY_GOLD_CAP / v * (t + NGHI) / 60)} phút`); };
module.exports = { swim, blocks };
/* mọi chế độ của Swim: Vàng một ván khi chơi lại (không tính sao mới của Hành trình), để thấy chế độ nào trả lệch */
function cacCheDo(n) {
  const D = require(DUONG.tep('swim/core/dua.js')), M = require(DUONG.tep('swim/core/man.js')), TAY = [['mới', { rt: .45, miss: .12, khon: 0 }], ['vừa', { rt: .35, miss: .05, khon: .3 }], ['giỏi', { rt: .28, miss: .015, khon: .6 }]];
  const in1 = (ten, a) => { const v = tb(a.map(x => x.gold)), t = tb(a.map(x => x.t)); console.log(`${ten.padEnd(22)} ${Math.round(t)} giây/ván · ${v.toFixed(1)} Vàng/ván · ${(v * 60 / (t + NGHI)).toFixed(2)} Vàng/phút`); };
  const dua = (o, tay, h) => { const d = D.tao(o), b = { ...tay }, r = R.mulberry(h); while (!d.g.xong && d.g.t < 200) { D.lai(d.g, b, r, d.ds); D.buoc(d, 1 / 60); } return { t: d.g.tDich, gold: D.ketThuc(R.newSave(), d, 'a').vang }; };
  const man = (g, tay, h) => { const b = { rt: tay.rt, miss: tay.miss }, r = R.mulberry(h); while (!g.xong && !g.over && g.t < 200) { M.lai(g, b, r); R.step(g, 1 / 60); g.events.length = 0; } const s = R.newSave(); if (!g.man.san) { s.man[g.man.id] = 7; s.manTra = 3; } return { t: g.t, gold: (g.man.san ? M.ketSan : M.ketMan)(s, g, 'a').vang }; };
  for (const [ten, tay] of TAY) {
    const day = f => [...Array(n)].map((_, i) => f(i)), rnd = R.mulberry(7);
    in1('Bơi xa ' + ten, day(() => swim(tay.rt, tay.miss, rnd)));
    ['Dễ', 'Vừa', 'Khó'].forEach((m, cap) => in1(`Đua cá ${m} ${ten}`, day(i => dua({ che: 'dua', cap, giong: i * 7919 + 3 }, tay, i * 13 + 1))));
    in1('Nước rút ' + ten, day(i => dua({ che: 'nr' }, tay, i * 13 + 1))); in1('Săn ngọc ' + ten, day(i => man(M.moSan(i * 77 + 5), tay, i * 13 + 7)));
    for (const [a, b] of [[1, 3], [4, 12], [13, 24], [25, 30]]) in1(`Hành trình ${a}-${b} ${ten}`, day(i => man(M.moVan(M.MAN[a - 1 + i % (b - a + 1)], 'none', 1), tay, i * 13 + 7)));
  }
}
if (require.main === module && process.argv[3] === 'che') cacCheDo(N);
else if (require.main === module) {
  for (const [ten, rt, miss] of [['mới', .45, .12], ['vừa', .35, .05], ['giỏi', .28, .015]]) { const rnd = B.seededRng ? B.seededRng(7) : Math.random; dong('Swim ' + ten, [...Array(N)].map(() => swim(rt, miss, rnd))); }
  for (const [ten, lv] of [['mới', { think: 1.1, step: .2, miss: .35, holeW: .2 }], ['vừa', { think: .7, step: .13, miss: .15, holeW: .36 }], ['giỏi', { think: .4, step: .08, miss: .04, holeW: .5 }]]) { const rnd = B.seededRng(7); dong('Blocks ' + ten, [...Array(12)].map(() => blocks(lv, rnd))); }
}
