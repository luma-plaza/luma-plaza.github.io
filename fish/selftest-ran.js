/* Tự kiểm luật chế độ Giữ Rạn (fish/core/ran.js) — chạy bằng Node */
'use strict';
const T = require('assert'), R = require('./core/ran.js'); let n = 0; const test = (t, f) => { f(); n++; console.log('  ok  ', t); };
const van = (id, o) => R.moVan(id, Object.assign({seed: 5}, o)), chay = (g, s, f) => { for (let i = 0; i < s * 30 && g.st === 'play'; i++) { R.step(g, 1 / 30); if (f) f(g); } }, e = (g, k) => g.ev.filter(x => x.e === k).length;
console.log('Tự kiểm Giữ Rạn:');
test('15 màn: loài bán, thú dữ, bảo vật đều có thật; giá mảnh và độ dài hợp lệ', () => {
  T.strictEqual(R.MAN.length, 15); for (const m of R.MAN) { T(m.ca.length >= 1 && m.ca.length <= 3 && m.ca.every(k => R.LOAI[k]) && m.dau.every(k => R.LOAI[k])); T(m.dot.every(d => R.THU[d[1]] && d[2] >= 1)); T(m.manh > 0 && m.gio > 60); }
  for (const k in R.LOAI) T(R.MAN.some(m => m.ca.includes(k)), k + ' chưa màn nào bán'); for (const k in R.THU) T(R.MAN.some(m => m.dot.some(d => d[1] === k)), k);
});
test('Rắc mồi tốn Ngọc, có trần số mồi; cá đói ăn mồi, đủ bữa thì lớn và nhả ngọc', () => {
  const g = van(1), t0 = g.tien; for (let i = 0; i < 6; i++) R.tha(g, 200, 300); T.strictEqual(g.moi.length, 3); T.strictEqual(g.tien, t0 - 15); T(e(g, 'dayMoi') === 3);
  chay(g, 45, g => { if (g.ca.some(c => c.no < 50) && !g.moi.length) { const c = g.ca.find(c => c.no < 50); R.tha(g, c.x, c.y - 30); } }); T(g.ca.every(c => c.co >= 1)); T(e(g, 'nha') > 0);
});
test('Bỏ đói: cá lả đi rồi mới mất; thả mồi kịp là cứu được', () => {
  const g = van(1); g.ke = 1e9; chay(g, 40, g => { if (g.ca.some(c => c.la)) g.st = 'x'; }); g.st = 'play'; const c = g.ca.find(c => c.la); T(c && g.mat === 0); R.tha(g, c.x, c.y - 10); chay(g, 1.5); T(!c.la && g.ca.includes(c));
  const h = van(1); h.ke = 1e9; chay(h, 60); T.strictEqual(h.ca.length, 0); T.strictEqual(h.mat, 3); T.strictEqual(h.st, 'play', 'còn 150 Ngọc, vẫn mua được cá');
});
test('Hết cá và không đủ Ngọc mua con mới là thua; ngọc đang rơi vẫn được tính', () => {
  const g = van(1); g.tien = 90; g.ca = []; g.ngoc.push({id: 9, x: 200, y: 300, k: 1, v: 15, vy: 0, nam: 0}); R.step(g, .03); T.strictEqual(g.st, 'play'); g.ngoc = []; R.step(g, .03); T.strictEqual(g.st, 'thua');
});
test('Vuốt nhặt cả chuỗi, thưởng chuỗi tối đa 50%; ngọc bỏ quên thì mất, Rương cổ tự gom', () => {
  const g = van(1), t0 = g.tien; for (let i = 0; i < 20; i++) g.ngoc.push({id: i + 50, x: 20 + i * 20, y: 300, k: 1, v: 15, vy: 0, nam: 0}); T.strictEqual(R.vuot(g, 0, 300, 450, 300), 20); T(g.tien - t0 > 300 && g.tien - t0 <= 450); T.strictEqual(Math.max(...g.ev.filter(x => x.v).map(x => x.v)), 23);
  for (const [bao, them] of [[[], 0], [['chest'], 15]]) { const h = van(1, {bao}); h.ca = []; h.ke = 1e9; const t = h.tien; h.ngoc.push({id: 99, x: 200, y: h.bot, k: 1, v: 15, vy: 0, nam: 0}); chay(h, 7); T.strictEqual(h.ngoc.length, 0); T.strictEqual(h.tien - t, them); }
});
test('Cửa hàng: thiếu tiền, đầy bể, hết cấp; Neon mua một được ba', () => {
  const g = van(6); g.tien = 100; T.strictEqual(R.mua(g, 'neon').vi, 'tien'); g.tien = 99999; const c = g.ca.length; T(R.mua(g, 'neon').ok); T.strictEqual(g.ca.length, c + 3); while (R.mua(g, 'guppy').ok); T.strictEqual(R.mua(g, 'guppy').vi, 'day'); T(g.ca.length <= R.TOI_DA + 1);
  T(R.mua(g, 'an').ok && R.mua(g, 'an').ok); T.strictEqual(R.mua(g, 'an').vi, 'het'); for (let i = 0; i < 3; i++) T(R.mua(g, 'giao').ok); T.strictEqual(R.mua(g, 'giao').vi, 'het');
});
test('Mảnh Ngọc Triều: đánh thú dữ, cứu cá lả, đủ ba mảnh là thắng; Biển đêm thì mua mãi, giá tăng', () => {
  const g = van(3); g.tien = 9999; const b = R.themThu(g, 'map', -1, 300, 1); b.x = 200; g.ca[0].la = 3; R.mua(g, 'manh'); T(b.mau < b.mau0 && !g.ca[0].la && g.st === 'play'); R.mua(g, 'manh'); R.mua(g, 'manh'); T.strictEqual(g.st, 'thang');
  const h = van(0); h.tien = 1e6; const p = R.o(h, 'manh').gia; for (let i = 0; i < 5; i++) T(R.mua(h, 'manh').ok); T(h.st === 'play' && R.o(h, 'manh').gia > p * 3);
});
test('Cá mập: báo trước 4 giây, có ăn cá; bắn lúc há miệng được ×3 và cắt cú đớp', () => {
  const g = van(1); g.ke = 6; let bao = 0, vao = 0; chay(g, 25, g => { g.ca.forEach(c => c.no = 70); if (!bao && e(g, 'bao')) bao = g.t; if (!vao && e(g, 'vao')) vao = g.t; }); T(Math.abs(vao - bao - 4) < .1); T(g.mat > 0);
  const h = van(3), b = R.themThu(h, 'map', -1, 300, 1); b.x = 200; b.ha = .8; T.strictEqual(R.ban(h, 200, 300), 'chi'); T.strictEqual(b.mau0 - b.mau, 3); T.strictEqual(R.ban(h, 200, 300), 'cho'); chay(h, .2); b.ha = .5; T.strictEqual(R.ban(h, b.x, b.y), 'chi'); T(b.ha === 0 && b.choang > 0);
});
test('Cá nhồng choáng khi bị bắn lúc nhắm; Mực trộm trả ngọc gấp rưỡi; Sứa sáng thì giật', () => {
  const g = van(3); g.ca = [g.ca[0]]; const b = R.themThu(g, 'nhong', -1, 300, 1); b.x = 200; b.nham = 1; T.strictEqual(R.ban(g, 200, 300), 'chi'); T(b.nham === 0 && b.choang > 1);
  const h = van(4), m = R.themThu(h, 'muc', -1, 300, 1); m.x = 200; h.ngoc.push({id: 77, x: 205, y: 300, k: 3, v: 90, vy: 0, nam: 0}); R.step(h, .03); T.strictEqual(m.giu, 90); m.mau = .5; h.nghiBan = 0; R.ban(h, m.x, m.y); T(h.ngoc.reduce((a, n) => a + n.v, 0) >= 135);
  const k = van(7), s = R.themThu(k, 'sua', -1, 300, 1); s.x = 200; s.y = 300; s.sang = 1; const mau = s.mau; T.strictEqual(R.ban(k, 200, 300), 'giat'); T(s.mau === mau && k.te > 1); T.strictEqual(R.ban(k, 200, 300), 'te'); k.te = 0; k.nghiBan = 0; s.sang = 0; T.strictEqual(R.ban(k, 200, 300), 'trung');
});
test('Chúa vực: bắn vỡ đèn thì nó hiền cho tới khi đèn sáng lại', () => {
  const g = van(5), b = R.themThu(g, 'vuc', -1, 350, 1); b.x = 180; b.y = 350; for (let i = 0; i < 40 && b.tat <= 0; i++) { g.nghiBan = 0; const q = R.denCua(b); R.ban(g, q.x, q.y); } T(b.tat > 5); const con = g.ca.length; chay(g, 5, g => g.ca.forEach(c => { c.no = 80; })); T.strictEqual(g.ca.length, con);
});
test('Cá Rồng ăn cá nhỏ (không tính là mất), Betta cắn thú, Thiên Thần tự nhặt, Cầu rêu che một cú', () => {
  const g = van(12); g.ke = 1e9; const r = R.themCa(g, 'arowana', 200, 300); r.vao = 0; r.no = 40; r.nghi = 0; chay(g, 12, g => g.ca.forEach(c => { if (c !== r) c.no = 80; })); T(r.bua > 0 && g.mat === 0 && g.ca.length === 3);
  const h = van(3), b = R.themCa(h, 'betta', 200, 300); b.co = 2; b.vao = 0; const m = R.themThu(h, 'sua', -1, 300, 1); m.x = 240; m.y = 320; m.sangT = 99; chay(h, 4); T(m.mau < m.mau0);
  const k = van(8); k.ke = 1e9; const t = R.themCa(k, 'angel', 200, 300); t.co = 2; t.vao = 0; const v = k.tien; k.ngoc.push({id: 88, x: 260, y: 320, k: 1, v: 15, vy: 0, nam: 0}); chay(k, 3); T(k.tien >= v + 15);
  const c = van(10, {bao: ['bridge']}); c.ke = 1e9; const s = R.themThu(c, 'map', -1, 300, 1), d = c.ca.length; s.x = 200; chay(c, 12, c => c.ca.forEach(q => q.no = 80)); T(e(c, 'che') === 1); T(d - c.ca.length === e(c, 'dop'));
});
test('Kết quả: ba sao độc lập gom dần, Vàng theo bể, sao mới +1, trần 60 mỗi ngày, thua trên 90 giây được 1', () => {
  const s = R.docLuu(null), g = van(1); g.st = 'thang'; g.t = 999; g.mat = 0; let r = R.ghi(s, g, 'a'); T.deepStrictEqual([r.vang, r.sao, r.saoMoi], [5, 5, 2]); g.t = 10; g.mat = 3; r = R.ghi(s, g, 'a'); T.deepStrictEqual([r.vang, r.saoMoi, s.sao[1]], [4, 1, 7]); r = R.ghi(s, g, 'a'); T.strictEqual(r.vang, 3);
  s.goldToday = 59; r = R.ghi(s, g, 'a'); T(r.vang === 1 && r.tran); r = R.ghi(s, g, 'b'); T.strictEqual(r.vang, 3); g.st = 'thua'; g.t = 91; T.strictEqual(R.ghi(s, g, 'b').vang, 1); g.t = 50; T.strictEqual(R.ghi(s, g, 'b').vang, 0);
  const h = van(0); h.t = 260; h.diem = 500; h.st = 'thua'; r = R.ghi(s, h, 'b'); T(r.vang === 5 && r.kyLuc && s.best === 500);
});
test('Lưu: dữ liệu hỏng bị loại; mở màn, bảo vật, Biển đêm đúng lúc', () => {
  const s = R.docLuu({sao: {1: 7, 2: 2, 99: 7, 3: 'x'}, bao: ['shell', 'ma', 'shell', 'lamp', 'coral'], goldToday: -5, gap: {map: 1, ma: 1}}); T.deepStrictEqual(s.sao, {1: 7}); T.deepStrictEqual(s.bao, ['shell', 'lamp']); T.strictEqual(s.goldToday, 0); T.deepStrictEqual(s.gap, {map: 1});
  T.strictEqual(R.moToi(s), 2); T.deepStrictEqual(R.baoMo(s), ['shell']); T(!R.demMo(s)); for (let i = 1; i <= 5; i++) s.sao[i] = 1; T(R.demMo(s)); T.strictEqual(R.moToi(s), 6);
});
test('Trạng thái ván đi qua JSON vẫn chạy tiếp y hệt (xem bạn chơi)', () => { const g = van(9); chay(g, 50); g.ev = []; const h = JSON.parse(JSON.stringify(g)); chay(g, 10); chay(h, 10); T.deepStrictEqual(JSON.parse(JSON.stringify(g)), JSON.parse(JSON.stringify(h))); });
console.log(n + ' bài đạt');
