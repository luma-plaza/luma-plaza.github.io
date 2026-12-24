#!/usr/bin/env node
/* Máy tự chơi "Tiệm đông khách" để cân số lượt thưởng và mốc Vàng. node bonbon/tools/mo-phong-tiem.js [số ván mỗi tay] */
const M = require('../core/match3.js'), T = require('../core/tiem.js'), B = require('../core/bot.js'), N = +process.argv[2] || 150;
// tay chơi: skill như bot 40 màn; nhìn đơn = tỉ lệ nước có để ý tới đơn
function van(ngay, seed, skill, nhin) {
  const g = T.newGame(ngay, seed); let s = seed; const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  let n = 0; for (; n < 500 && !g.over; n++) {
    const goc = g.lv.goals, can = {}; if (r() < nhin) g.tiem.don.forEach(d => d.mon.forEach(m => { if (m.k === 'mau' && m.d < m.n) can[m.c] = (g.collected[m.c] || 0) + m.n - m.d; }));
    g.lv.goals = Object.assign({collect: can}, goc); const m = B.choose(g, skill, r); g.lv.goals = goc; if (!m) throw new Error('kẹt'); T.swap(g, m.a, m.b);
  }
  return {so: g.tiem.so, n};
}
module.exports = {van};
if (process.env.CO) Object.assign(T.CO, JSON.parse(process.env.CO));
if (require.main === module) for (const [ten, k, nh] of [['mới', .2, .4], ['vừa', .55, .8], ['giỏi', .95, 1]]) {
  const v = Array.from({length: N}, (_, i) => van('2026-12-' + String(1 + i % 28).padStart(2, '0'), 1000 + i * 7919, k, nh)), q = (a, p) => a.sort((x, y) => x - y)[Math.floor(a.length * p)], so = v.map(x => x.so), n = v.map(x => x.n);
  console.log(ten.padEnd(5), 'khách 10/50/90%:', q(so, .1), q(so, .5), q(so, .9), '| nước 50/90%:', q(n, .5), q(n, .9), '≈ phút', (q(n, .5) * 4.2 / 60).toFixed(1), '| đạt mốc', T.MOC.map(m => Math.round(100 * so.filter(x => x >= m).length / N) + '%').join(' '));
}
