/* Kiểm lõi đi lại của Phố LUMA. Chạy: node pho/selftest.js */
const P = require('./core/di.js'); let dat = 0, hong = 0;
const la = (ten, ok, them) => { ok ? dat++ : (hong++, console.log('HỎNG ' + ten + (them === undefined ? '' : ' → ' + JSON.stringify(them)))); };
const B = P.BAN, moi = (x, z) => ({ x, z, h: 0, vx: 0, vz: 0 });
let hat = 7; const rnd = () => (hat = (hat * 16807) % 2147483647) / 2147483647;

la('chỗ vào phố không vướng', P.trong(B.vao.x, B.vao.z, P.R));
for (const n of B.noi) la('điểm đứng ' + n.id + ' không vướng', P.trong(n.dung[0], n.dung[1], P.R), n.dung);
B.nguoi.forEach((d, i) => d.forEach(p => la('mốc khách dạo ' + i, P.trong(p[0], p[1], P.R), p)));

{ const a = moi(0, 17); let v = 0; for (let i = 0; i < 60; i++) v = P.buoc(a, { x: 0, z: -1 }, 1 / 60); la('chạy đạt tốc độ tối đa', Math.abs(v - P.CHAY) < .05, v); for (let i = 0; i < 30; i++) v = P.buoc(a, { x: 0, z: 0 }, 1 / 60); la('thả tay thì dừng gọn', v < .05, v); }
{ const a = moi(0, 17); let v = 0; for (let i = 0; i < 60; i++) v = P.buoc(a, { x: 0, z: -.5 }, 1 / 60); la('đẩy nhẹ thì đi bộ', v > 1.5 && v <= P.DI + .01, v); }
{ const a = moi(-7, 2); a.h = 0; for (let i = 0; i < 60; i++) P.buoc(a, { x: 1, z: 0 }, 1 / 60); la('đi sang phải thì quay phải', Math.abs(P.goc(a.h + Math.PI / 2)) < .05, a.h); }
// đi bừa 20 phút với khung hình giật: không bao giờ lọt vào tường, ra ngoài phố hay thành NaN
{ const a = moi(0, 17); let x = 0, z = -1, xau = 0; for (let i = 0; i < 40000; i++) { if (i % 40 === 0) { const g = rnd() * 6.283; x = Math.cos(g); z = Math.sin(g); } P.buoc(a, { x, z }, i % 97 ? 1 / 33 : .25); const p = P.day(a.x, a.z, P.R); if (!(Math.abs(p[0] - a.x) + Math.abs(p[1] - a.z) < .03)) xau++; } la('đi bừa không xuyên tường', xau === 0, xau); }
// từ mọi nơi tới mọi nơi: có đường, đi hết đường, không kẹt
let lau = 0;
for (let i = 0; i < 160; i++) {
  let x, z; do { x = B.dat.x0 + rnd() * 21; z = B.dat.z0 + rnd() * 60; } while (!P.trong(x, z, P.R));
  const n = B.noi[i % B.noi.length], a = moi(x, z), d = P.duong(x, z, n.dung[0], n.dung[1]); if (!d) { la('có đường tới ' + n.id, false, [x, z]); continue; }
  const lo = { duong: d, i: 0, nhanh: 1 }; let t = 0; while (!lo.xong && t < 40) { P.buoc(a, P.theo(a, lo), 1 / 30); t += 1 / 30; } lau = Math.max(lau, t);
  la('đi tới ' + n.id, lo.xong && Math.hypot(a.x - n.dung[0], a.z - n.dung[1]) < .5, [x, z, a.x, a.z]);
}
la('không chuyến nào quá 20 giây', lau < 20, lau);
{ const a = moi(B.vao.x, B.vao.z), lo = { duong: P.duong(a.x, a.z, 0, -33.2), i: 0, nhanh: 1 }; let t = 0; while (!P.daVao(a) && t < 40) { P.buoc(a, P.theo(a, lo), 1 / 60); t += 1 / 60; } la('từ đầu phố vào khách sạn dưới 12 giây', t < 12, t); console.log('Từ đầu phố tới cửa khách sạn: ' + t.toFixed(1) + ' giây'); }
la('chạm vào trong nhà thì tới mép nhà', !!P.duong(0, 17, -15, 0));
la('camera bị nhà chặn', P.thoang(-6, 0, -12, 0, .2) < .4); la('camera thoáng giữa phố', P.thoang(0, 0, 0, 9, .2) === 1);
la('thềm cao dần', P.cao(0, -20) === 0 && P.cao(0, -30.4) > .2 && Math.abs(P.cao(0, -33) - .54) < 1e-9);
{ const t0 = process.hrtime.bigint(); for (let i = 0; i < 20; i++) P.duong(-9, 5 - i, 6.6, -1 - i); const ms = Number(process.hrtime.bigint() - t0) / 2e7; la('tìm đường nhanh', ms < 12, ms); }
console.log(hong ? hong + ' HỎNG, ' + dat + ' đạt' : 'ĐẠT ' + dat + ' bài'); process.exit(hong ? 1 : 0);
