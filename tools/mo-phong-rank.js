#!/usr/bin/env node
/* Mô phỏng luật điểm Rank bằng bot thật của game: node tools/mo-phong-rank.js [giây=45] [số tiến trình=8]
   Mỗi ván: 3–7 bot trong 10 kiểu chơi, chồng chip 40–100 BB, ghi lãi lỗ theo BB. Rồi ghép thành các tuần 300 ván và chấm bằng đúng core/rank.js.
   "Đúng người giỏi" = tỉ lệ cặp mà một trong 3 kiểu lãi nhất có điểm tuần cao hơn một trong 3 kiểu lỗ nhất. */
const { fork } = require('child_process'), P = '../poker/core/', R = require(P + 'rank.js'), BOT = require(P + 'bot.js'), T = require(P + 'table.js'), K = require(P + 'cards.js');
const GIAY = +process.argv[2] || 45, SO = +process.argv[3] || 8, PS = BOT.PERSONAS, n = PS.length;
if (process.argv[4]) {
  const rng = K.seeded(+process.argv[4] * 7919), kq = PS.map(() => []), het = Date.now() + GIAY * 1000;
  while (Date.now() < het) {
    const ai = PS.map((_, i) => i).sort(() => rng() - .5).slice(0, 3 + Math.floor(rng() * 5)), st = ai.map(() => Math.round(40 + rng() * 60) * 100);
    const t = T.create({ seats: ai.map((p, i) => ({ id: 'p' + p, name: PS[p].name, stack: st[i] })), sb: 50, bb: 100, button: Math.floor(rng() * ai.length) });
    T.startHand(t, rng); while (!t.hand.done) { const L = T.legal(t); T.act(t, L.seat, BOT.decide(T.view(t, L.seat), PS[ai[L.seat]], rng, 'normal')); }
    ai.forEach((p, i) => kq[p].push((t.seats[i].stack - st[i]) / 100));
  }
  process.send(kq, () => process.exit(0));
} else Promise.all([...Array(SO)].map((_, i) => new Promise((r, j) => { const c = fork(__filename, [GIAY, SO, i + 1]); let m; c.on('message', x => m = x).on('exit', () => m ? r(m) : j(new Error('tiến trình hỏng'))); }))).then(ds => {
  const kq = PS.map((_, p) => ds.flatMap(d => d[p])), tb = kq.map(a => a.reduce((x, y) => x + y, 0) / a.length), rng = K.seeded(11);
  console.log('Lượt chơi:', kq.reduce((a, x) => a + x.length, 0)); const thu = PS.map((_, i) => i).sort((a, b) => tb[b] - tb[a]);
  console.log('Lãi BB/100 ván:', thu.map(i => PS[i].name + ' ' + (tb[i] * 100).toFixed(0)).join(', '));
  const gioi = thu.slice(0, 3), kem = thu.slice(-3), T0 = R.weekStart('2026-12-28') + 36e5, LAN = 1500;
  const boc = p => kq[p][Math.floor(rng() * kq[p].length)];
  // một tuần: van ván chia đều cho ngay ngày, ở phòng bậc c, người đang rank r
  const tuan = (p, { van = 300, ngay = 5, c = 4, r = 20 } = {}) => { const s = R.fresh(r, T0), moi = Math.ceil(van / ngay); for (let i = 0; i < van; i++) R.score(s, { m: 'h', t: T0 + Math.floor(i / moi) * 864e5 + (i % moi) * 3e4, b: boc(p), c }); return s.p; };
  const cu = p => { let s = 0; for (let i = 0; i < 300; i++) s += Math.max(0, boc(p)); return s; };
  const dung = (fa, fb = fa) => { let d = 0, m = 0; for (const a of gioi) for (const b of kem) for (let i = 0; i < LAN; i++) { const x = fa(a), y = fb(b); d += x > y ? 1 : x === y ? .5 : 0; m++; } return (100 * d / m).toFixed(0) + '%'; };
  const tbinh = (p, o) => { let s = 0; for (let i = 0; i < 600; i++) s += tuan(p, o) - 1000; return Math.round(s / 600); };
  const thap = { c: 0, r: 10 }, ngay1 = { ngay: 1 };
  console.log('Đúng người giỏi sau 300 ván:');
  console.log('  cách cũ, chỉ cộng thắng        ', dung(cu));
  console.log('  luật mới, 60 ván một ngày      ', dung(p => tuan(p)));
  console.log('  luật mới, dồn 300 ván một ngày ', dung(p => tuan(p, ngay1)));
  console.log('  cả hai chơi phòng thấp hơn rank', dung(p => tuan(p, thap)));
  console.log('  người giỏi phòng thấp, người kém đúng phòng', dung(p => tuan(p, thap), p => tuan(p, { r: 10 })));
  console.log('Điểm tuần trung bình (so với 1.000):');
  for (const [ten, p] of [['giỏi nhất', thu[0]], ['hạng giữa', thu[Math.floor(n / 2)]], ['kém nhất', thu[n - 1]]]) console.log('  ' + ten + ': 60 ván × 5 ngày', tbinh(p), '· 300 ván/1 ngày', tbinh(p, ngay1), '· 1.050 ván (150 × 7)', tbinh(p, { van: 1050, ngay: 7 }), '· 2.100 ván (300 × 7)', tbinh(p, { van: 2100, ngay: 7 }), '· 300 ván phòng thấp', tbinh(p, thap));
});
