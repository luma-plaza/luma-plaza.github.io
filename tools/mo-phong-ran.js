#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Cân màn chế độ Giữ Rạn (LUMA Reef) bằng máy tự chơi ba mức tay: moi (mới), vua (vừa), gioi (giỏi).
   Chạy: node tools/mo-phong-ran.js [số ván mỗi ô = 16] [màn: 1-15, 0 = Biển đêm, bỏ trống = tất cả] */
const R = require(DUONG.tep('fish/core/ran.js'));
// nhip: giây giữa hai việc (một ngón tay chỉ làm một việc một lúc) · sot: tỉ lệ bỏ lỡ · canh: tỉ lệ biết chờ đúng lúc (sứa tối, đèn Chúa vực) · dan: số cá muốn nuôi · sung: mức giáo muốn mua trước khi mua mảnh
const TAY = {moi: {nhip: .55, sot: .3, canh: .3, dan: 5, sung: 0}, vua: {nhip: .36, sot: .12, canh: .7, dan: 7, sung: 1}, gioi: {nhip: .25, sot: .04, canh: .95, dan: 9, sung: 1}};
function choi(id, tay, seed) {
  const T = TAY[tay], m = R.manOf(id), mo = Object.keys(R.BAO).filter(k => id === 0 || id >= R.BAO[k].mo), n = id === 0 || id >= 8 ? 2 : id >= 2 ? 1 : 0;
  const g = R.moVan(m, {top: +process.env.TREN || 64, bot: +process.env.DAY || 770, seed, bao: mo.slice(-n || mo.length).slice(0, n)}); let r = seed * 7 % 997, cho = 1; const rd = () => (r = (r * 16807 + 11) % 2147483647) / 2147483647, dt = 1 / 24;
  while (g.st === 'play' && g.t < 900) {
    R.step(g, dt); g.ev.length = 0; if ((cho -= dt) > 0) continue; cho = T.nhip * (.8 + rd() * .4); if (rd() < T.sot) continue;
    const thu = g.thu.filter(b => b.di === 0 && b.x > -30 && b.x < R.W + 30), la = g.ca.find(c => c.la > 0 && !R.LOAI[c.sp].san);
    const doi = g.ca.filter(c => !R.LOAI[c.sp].san && c.la <= 0 && c.no < 50 && !g.moi.some(f => Math.hypot(f.x - c.x, f.y - c.y) < 90)).sort((a, b) => a.no - b.no)[0];
    if (la && rd() < .7) { R.tha(g, la.x, la.y - 14); continue; }
    if (thu.length) { const b = thu.sort((a, b) => (b.ha > 0 || b.nham > 0) - (a.ha > 0 || a.nham > 0) || a.mau - b.mau)[0], ngung = b.k === 'sua' && b.sang > 0 && rd() < T.canh;
      if (!ngung && !(doi && doi.no < 16) && rd() < .8) { const q = b.k === 'vuc' && b.tat <= 0 && rd() < T.canh ? R.denCua(b) : b; for (let t = 0; t < T.nhip * 1.6; t += dt) { R.ban(g, q.x, q.y); R.step(g, dt); g.ev.length = 0; } cho = .05; continue; } }
    if (doi && (doi.no < 30 || !g.ngoc.length)) { R.tha(g, doi.x + (rd() - .5) * 30, doi.y - 50); continue; }
    if (g.ngoc.length) { const a = g.ngoc.reduce((p, q) => q.y > p.y ? q : p), b = g.ngoc.filter(q => q !== a).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0] || a; R.vuot(g, a.x, a.y, b.x, b.y); continue; }
    if (doi) { R.tha(g, doi.x, doi.y - 50); continue; }
    const muon = g.manh === 0 ? T.dan : Math.max(4, T.dan - 2), du = 20;
    const mua = k => { const q = R.o(g, k); if (q.het || q.day || g.tien < q.gia + du) return false; return R.mua(g, k).ok; };
    if (g.ca.length < muon) { const ds = m.ca.filter(k => !R.LOAI[k].san || g.ca.filter(c => R.LOAI[c.sp].nho).length > 3), k = ds[Math.floor(rd() * ds.length)]; if (g.ca.length < 3 || rd() < .3) mua(m.ca[0]); else mua(k); continue; }
    if (g.giao < T.sung || (id >= 9 && g.giao < 1 + T.sung) || (id === 0 && g.t > g.giao * 70 + 60)) { if (!R.o(g, 'giao').het) { mua('giao'); continue; } }
    if (g.ca.length >= 6 && !g.an) { mua('an'); continue; }
    mua('manh');
  }
  return g;
}
if (require.main === module) {
  const N = +process.argv[2] || 16, ds = process.argv[3] ? process.argv[3].split(',').map(Number) : [...R.MAN.map(m => m.id), 0];
  console.log('màn'.padEnd(24) + Object.keys(TAY).map(t => (t + ': thắng% giây mất đúng-giờ% đủ-cá% Vàng/phút').padEnd(48)).join(''));
  for (const id of ds) { let s = (id + ' ' + R.manOf(id).ten).padEnd(24);
    for (const t in TAY) { const v = []; for (let i = 0; i < N; i++) v.push(choi(id, t, i * 31 + 7)); const tb = f => v.reduce((a, g) => a + f(g), 0) / N, w = v.filter(g => g.st === 'thang');
      const vang = tb(g => id ? g.st === 'thang' ? R.VANG_BE[R.manOf(id).vung] : g.t >= 90 ? 1 : 0 : Math.min(10, Math.floor(g.t / 50))) / (tb(g => g.t) / 60);
      s += (id ? Math.round(w.length / N * 100) + '%' : 'đ' + Math.round(tb(g => g.diem))).padEnd(9) + String(Math.round(w.length ? w.reduce((a, g) => a + g.t, 0) / w.length : tb(g => g.t))).padEnd(6) + tb(g => g.mat).toFixed(1).padEnd(6) + String(Math.round(w.filter(g => R.saoCua(g) & 2).length / N * 100)).padEnd(6) + String(Math.round(w.filter(g => R.saoCua(g) & 4).length / N * 100)).padEnd(6) + vang.toFixed(1).padEnd(15); }
    console.log(s); }
}
module.exports = {choi, TAY};
