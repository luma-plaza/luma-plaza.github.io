/* So sức từng loài cá ở Vô tận, chạy song song. Chạy: node roe/tools/do-ca.js [số ván = 80] [tay = 1] ['{"koi":{"need":45}}' thử số khác] */
const { fork } = require('child_process'), C = require('../core/roe.js'), B = require('../core/bot.js');
if (process.send) process.on('message', ({ ca, pw, N, tay, thu }) => {
  for (const k in thu) Object.assign(C.PERKS[k], thu[k]); const rng = s => () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; let t = 0, v = 0, d = 0, kn = 0;
  for (let k = 0; k < N; k++) { const g = C.make({ mode: 'vt', seed: 'c' + k, ca, pw }), nb = B.nguoi(g, tay, rng(k * 77 + 5)); while (!g.over && g.t < 1200) { nb.buoc(1 / 60); C.step(g, 1 / 60); g.ev.length = 0; } t += g.t; v += C.goldOf(g.score); d += g.score; kn += g.dungKn; }
  process.send({ ca, pw, t: t / N, v: v / N, vp: v / t * 60, d: d / N, kn: kn / N }); process.disconnect();
}); else {
  const N = +process.argv[2] || 80, tay = process.argv[3] === undefined ? 1 : +process.argv[3], thu = JSON.parse(process.argv[4] || '{}'), viec = []; for (const ca of Object.keys(C.PERKS)) for (const pw of ca === 'none' ? [1] : [1, 2.2]) viec.push({ ca, pw, N, tay, thu });
  const ra = [], het = viec.length; const chay = () => { const j = viec.shift(); if (!j) return; const p = fork(__filename); p.send(j); p.on('message', r => { ra.push(r); if (ra.length === het) { const g0 = ra.find(r => r.ca === 'none'); ra.sort((a, b) => a.pw - b.pw || b.d - a.d).forEach(r => console.log(`${r.ca.padEnd(9)} ×${r.pw} giây ${r.t.toFixed(0)} · điểm ${r.d.toFixed(0)} (${(r.d / g0.d).toFixed(2)} lần) · Vàng/ván ${r.v.toFixed(2)} · Vàng/phút ${r.vp.toFixed(2)} · dùng ${r.kn.toFixed(1)}`)); } }); p.on('exit', chay); };
  for (let i = 0; i < Math.max(2, require('os').cpus().length - 4); i++) chay();
}
