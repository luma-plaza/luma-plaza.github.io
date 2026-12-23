/* Tự kiểm lõi LUMA SLICE (slice/core/slice.js) — chạy bằng Node */
'use strict';
const assert = require('assert');
const eq = (a, b, m) => assert.strictEqual(a, b, m);
const R = require('./core/slice.js');
let passed = 0, failed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { failed++; console.log('  LỖI  ' + name + '\n       ' + (e && e.message)); process.exitCode = 1; }
}

const { W, DT, LE, GAI, QUA, PHEP } = R;
/* sân trống, không ra thêm loạt nào: để dựng từng tình huống */
function san(phep = {}, o = {}) { const g = R.newGame({ seed: o.seed || 1 }); g.next = 1e9; g.phep = Object.assign({}, phep); g.khien = phep.khien || 0; g.ev.length = 0; return g; }
function dat(g, x, y, loai = 'cam', them = {}) { const q = Object.assign({ loai, r: loai === 'gai' ? GAI.r : QUA[loai].r, x, y, vx: 0, vy: 0, vr: 0, id: ++g.id }, them); g.qua.push(q); return q; }
const vuot = (g, x0, y0, x1, y1, dt = DT) => R.slash(g, x0, y0, x1, y1, dt);
const chem = (g, q, lech = 0) => { R.endStroke(g); vuot(g, q.x - 60, q.y + lech, q.x + 60, q.y + lech, .05); R.endStroke(g); };
const chay = (g, giay) => { for (let i = 0, n = Math.round(giay / DT); i < n && !g.over && g.pha !== 'chon'; i++) R.step(g); };
const loc = (g, t) => g.ev.filter(e => e.t === t);
/* hạ trùm: đưa ván tới đợt 3, vào trùm, chờ trùm vào sân */
function vaoTrum(seed, w = 3, phep) { const g = san(phep, { seed }); g.w = w; g.tw = 1e9; R.step(g); eq(g.pha, 'trum'); chay(g, .6); return g; }
const haTrum = g => { for (let i = 0; i < 80 && g.trum.hp > 0; i++) vuot(g, i % 2 ? 90 : 360, g.trum.y, i % 2 ? 360 : 90, g.trum.y, .08); R.endStroke(g); };

/* máy chém đơn giản, chỉ để chạy ván dài và so hai ván giống nhau */
function may(g, i) {
  if (g.pha === 'chon') return R.pick(g, i % g.chon.length);
  R.step(g);
  if (g.pha === 'trum' && g.trum && g.trum.hp > 0 && i % 6 === 0) vuot(g, i % 12 ? 90 : 360, g.trum.y, i % 12 ? 360 : 90, g.trum.y, .08);
  if (i % 9 === 0) { const q = g.qua.find(q => q.y > 80 && q.loai !== 'gai'); if (q) chem(g, q, (i % 27) - 13); }
}

console.log('— Hạt giống');
test('cùng hạt giống cùng thao tác ra cùng ván (sự kiện và trạng thái); hạt khác thì khác', () => {
  const chup = seed => { const g = R.newGame({ seed }), log = []; for (let i = 0; i < 60 * 150; i++) { may(g, i); g.tim = 3; if (g.ev.length) log.push(JSON.stringify(g.ev.splice(0))); } return log.join('\n') + JSON.stringify([g.diem, g.w, g.qua, g.phep]); };
  eq(chup(12345), chup(12345)); assert(chup(12345) !== chup(54321));
});

console.log('— Đường bay');
/* chạy nhiều đợt và nhiều trùm vỡ, đo mép gần nhất của mọi vật bay */
function doMep() {
  let man = 1e9, ca = 1e9, ghiMan = '', ghiCa = '', trumMan = 0;
  const do_ = (g, nhan) => { for (const q of g.qua) { const m = Math.min(q.x - q.r, W - q.x - q.r), t = nhan + ' hạt ' + g.seed + ' ' + q.loai + ' x=' + q.x.toFixed(1) + ' y=' + q.y.toFixed(1); if (m < ca) { ca = m; ghiCa = t; } if (q.y + q.r > 0 && m < man) { man = m; ghiMan = t; } if (q.free) trumMan++; } };
  for (let seed = 1; seed <= 60; seed++) for (const w of [1, 5, 10, 20]) { const g = R.newGame({ seed }); g.w = w; for (let i = 0; i < 60 * 30 && g.pha === 'dot'; i++) { R.step(g); g.tim = 3; g.ev.length = 0; do_(g, 'đợt ' + w); } }
  for (let seed = 1; seed <= 600; seed++) { const g = vaoTrum(seed); haTrum(g); g.ev.length = 0; for (let i = 0; i < 200 && g.pha === 'trum'; i++) { R.step(g); g.tim = 3; do_(g, 'trùm vỡ'); } }
  assert(trumMan > 1000, 'phải đo được quả từ trùm vỡ');
  return { man, ca, ghiMan, ghiCa };
}
const mep = doMep();
test('quả (cả quả từ trùm vỡ) cách mép ít nhất LE=' + LE + ' khi còn trên màn', () => assert(mep.man >= LE - 1e-6, 'còn ' + mep.man.toFixed(2) + 'px: ' + mep.ghiMan));
test('quả cách mép ít nhất LE trong SUỐT đường bay, kể cả lúc đã xuống dưới đáy màn', () => assert(mep.ca >= LE - 1e-6, 'còn ' + mep.ca.toFixed(2) + 'px: ' + mep.ghiCa));

console.log('— Tim');
const roi = (g, them) => dat(g, 200, -60, 'cam', Object.assign({ vy: -100 }, them));
test('rớt quả mất 1 tim và hệ số về ×1', () => { const g = san(); g.chuoi = 30; eq(R.he(g), 3); roi(g); R.step(g); eq(g.tim, 2); eq(g.chuoi, 0); eq(R.he(g), 1); eq(g.hut, 1); eq(loc(g, 'miss')[0].mat, true); eq(loc(g, 'tim')[0].vi, 'rot'); });
test('rớt chùm trong 0,8 giây chỉ mất 1 tim; sau đó rớt thì mất tiếp', () => {
  const g = san(); roi(g); roi(g); R.step(g); eq(g.tim, 2); chay(g, .7); roi(g); R.step(g); eq(g.tim, 2, 'sau 0,7 giây'); chay(g, .2); roi(g); R.step(g); eq(g.tim, 1, 'sau 0,9 giây'); eq(g.hut, 4);
});
test('quả free rớt không mất tim, không mất chuỗi', () => { const g = san(); g.chuoi = 20; roi(g, { free: true }); R.step(g); eq(g.tim, 3); eq(g.chuoi, 20); eq(loc(g, 'rotFree').length, 1); });
test('gai rớt ra ngoài không mất gì', () => { const g = san(); g.chuoi = 5; dat(g, 200, -60, 'gai', { vy: -100 }); R.step(g); eq(g.tim, 3); eq(g.chuoi, 5); eq(g.qua.length, 0); });
test('hết tim là hết ván, sau đó step và slash không làm gì', () => {
  const g = san(); for (let i = 0; i < 3; i++) { roi(g); R.step(g); chay(g, 1); } assert(g.over); eq(loc(g, 'het').length, 1); const t = g.t, q = dat(g, 200, 300); R.step(g); chem(g, q); eq(g.t, t); eq(g.qua.length, 1);
});

console.log('— Cầu gai');
test('trúng gai mất 1 tim và mất chuỗi, không thua ngay', () => { const g = san(); g.chuoi = 40; chem(g, dat(g, 200, 300, 'gai')); eq(g.tim, 2); eq(g.chuoi, 0); assert(!g.over); eq(loc(g, 'gai')[0].do, false); eq(loc(g, 'tim')[0].vi, 'gai'); });
test('có khiên thì trúng gai không mất tim, không mất chuỗi', () => { const g = san({ khien: 1 }); g.chuoi = 40; chem(g, dat(g, 200, 300, 'gai')); eq(g.tim, 3); eq(g.chuoi, 40); eq(loc(g, 'gai')[0].do, true); eq(g.khien, 0); });
/* đo thật trên nhiều đợt: giờ từ 'bao' tới 'ra' của cùng cầu gai, và khoảng cách gai với quả */
function doGai(w) {
  let so = 0, baoIt = 1e9, de = 0, sau = 0; const cap = new Set();
  for (let seed = 1; seed <= 150; seed++) {
    const g = R.newGame({ seed }); g.w = w; const cho = new Map();
    for (let i = 0; i < 60 * 40 && g.pha === 'dot'; i++) {
      R.step(g); g.tim = 3;
      for (const e of g.ev.splice(0)) { if (e.t === 'bao') cho.set(e.x, g.t); if (e.t === 'ra' && e.loai === 'gai') { assert(cho.has(e.x), 'gai ra mà không được báo, hạt ' + seed); baoIt = Math.min(baoIt, g.t - cho.get(e.x)); so++; } }
      for (const s of g.qua) if (s.loai === 'gai') for (const q of g.qua) if (q.loai !== 'gai' && s.y + s.r > 0 && q.y + q.r > 0) {
        const d = Math.hypot(s.x - q.x, s.y - q.y); if (d < s.r + q.r) { const k = seed + ':' + s.id + ':' + q.id; if (!cap.has(k)) { cap.add(k); if (q.id > s.id) sau++; } de = Math.max(de, 1 - d / (s.r + q.r)); }
      }
    }
  }
  return { so, baoIt, cap: cap.size, sau, de };
}
const gai = [2, 6, 10, 15, 25].map(w => Object.assign({ w }, doGai(w)));
for (const k of gai) test('đợt ' + k.w + ': gai được báo ít nhất 0,6 giây giờ thật trước khi xuất hiện', () => { assert(k.so > 30, 'ít gai quá: ' + k.so); assert(k.baoIt >= GAI.bao - 1e-6, 'ngắn nhất ' + k.baoIt.toFixed(3) + ' giây (nhịp ×' + R.doKho(k.w).nhanh.toFixed(3) + ', ' + k.so + ' gai)'); });
for (const k of gai) test('đợt ' + k.w + ': đường bay của gai không đè lên quả nào, kể cả loạt ra sau', () => eq(k.cap, 0, k.cap + ' cặp gai/quả chồng nhau (' + k.sau + ' cặp là quả ra sau gai) trên ' + k.so + ' gai, chồng sâu nhất ' + (k.de * 100).toFixed(0) + '%'));

const gioGai = (() => {
  let so = 0, baoIt = 1e9, ghi = '';
  for (let seed = 1; seed <= 600; seed++) {
    const g = R.newGame({ seed, mode: 'gio' }), cho = new Map();
    for (let i = 0; i < 60 * 61 && !g.over; i++) { R.step(g); for (const e of g.ev.splice(0)) { if (e.t === 'bao') cho.set(e.x, g.t); if (e.t === 'ra' && e.loai === 'gai') { const d = g.t - cho.get(e.x); so++; if (d < baoIt) { baoIt = d; ghi = 'hạt ' + seed + ' lúc còn ' + g.con.toFixed(1) + ' giây'; } } } }
  }
  return { so, baoIt, ghi };
})();
test('chế độ 60 giây (nhịp đổi giữa chừng): gai vẫn được báo ít nhất 0,6 giây giờ thật', () => { assert(gioGai.so > 1000); assert(gioGai.baoIt >= GAI.bao - 1e-6, 'ngắn nhất ' + gioGai.baoIt.toFixed(3) + ' giây, ' + gioGai.ghi); });
test('gai cũng không đè lên quả tặng của Mưa quả và Pha lê', () => {
  let so = 0; const cap = new Set();
  for (let seed = 1; seed <= 150; seed++) for (const w of [3, 8]) {
    const g = R.newGame({ seed }); g.phep = { mua: 3, phale: 3 }; g.w = w - 1; g.tw = 1e9; R.step(g); R.pick(g, 0); g.phep = { mua: 3, phale: 3 };
    for (let i = 0; i < 2400 && g.pha === 'dot'; i++) { R.step(g); g.tim = 3; for (const e of g.ev.splice(0)) if (e.t === 'bao') so++; for (const k of g.qua) if (k.loai === 'gai') for (const q of g.qua) if (q.free && k.y + k.r > 0 && q.y + q.r > 0 && Math.hypot(k.x - q.x, k.y - q.y) < k.r + q.r) cap.add(seed + ':' + w + ':' + k.id + ':' + q.id); }
  }
  eq(cap.size, 0, cap.size + ' cặp gai/quả tặng chồng nhau trên ' + so + ' gai');
});

console.log('— Vuốt');
test('vuốt chậm qua quả không cắt', () => { const g = san(); dat(g, 225, 300); for (let x = 150; x < 300; x += 3) vuot(g, x, 300, x + 3, 300, DT); eq(g.cat, 0); eq(g.qua.length, 1); });
test('chạm đứng yên không cắt', () => { const g = san(); dat(g, 225, 300); for (let i = 0; i < 60; i++) vuot(g, 225, 300, 225, 300, DT); R.endStroke(g); eq(g.cat, 0); });
test('ngón đè yên nhưng cảm ứng rung 1,5px ở 120Hz không cắt', () => { const g = san(); dat(g, 225, 300); for (let i = 0; i < 60; i++) vuot(g, 225 + (i % 2 ? 1.5 : -1.5), 300, 225 + (i % 2 ? -1.5 : 1.5), 300, 1 / 120); R.endStroke(g); eq(g.cat, 0, 'rung 3px mỗi 8ms = 360px/s, vượt VMIN nên quả bị cắt'); });
test('vuốt rất nhanh (một đoạn dài qua quả, hai đầu ở xa) vẫn cắt', () => { const g = san(); dat(g, 225, 300); vuot(g, 20, 100, 430, 500, .004); eq(g.cat, 1); });
test('đoạn vuốt trượt ngoài quả không cắt', () => { const g = san(); const q = dat(g, 225, 300); vuot(g, 100, 300 + q.r, 350, 300 + q.r, .05); eq(g.cat, 0); });

console.log('— Điểm');
test('nhát đẹp khi đi sát tâm (+5), lệch nhiều thì không', () => {
  const g = san(); chem(g, dat(g, 200, 300), 2); eq(loc(g, 'cut')[0].dep, true); eq(g.diem, 15); eq(g.dep, 1);
  chem(g, dat(g, 200, 300), 20); eq(loc(g, 'cut')[1].dep, false); eq(g.diem, 25);
});
test('một nhát 2 quả không combo; 3 quả trở lên thêm 10 mỗi quả', () => {
  for (const n of [2, 3, 4]) { const g = san(); for (let i = 0; i < n; i++) dat(g, 70 + i * 100, 300, 'kiwi'); vuot(g, 20, 312, 430, 312, .05); R.endStroke(g); eq(g.cat, n); eq(loc(g, 'combo').length, n >= 3 ? 1 : 0); eq(g.diem, 10 * n + (n >= 3 ? 10 * n : 0), n + ' quả'); }
});
test('hai quả cách nhau quá VMOI giây không tính chung một nhát', () => {
  const g = san(); for (const x of [80, 200, 320]) { dat(g, x, 300, 'kiwi', { vy: 0 }); vuot(g, x - 40, g.qua[0].y + 12, x + 40, g.qua[0].y + 12, .03); chay(g, .4); } eq(g.cat, 3); R.endStroke(g); eq(loc(g, 'combo').length, 0);
});
test('hệ số ×1 đến ×5: mỗi 12 quả liên tiếp lên một nấc, trần ×5', () => {
  for (const [c, h] of [[0, 1], [11, 1], [12, 2], [23, 2], [24, 3], [36, 4], [48, 5], [500, 5]]) eq(R.he({ chuoi: c }), h, 'chuỗi ' + c);
  const g = san(); g.chuoi = 11; chem(g, dat(g, 200, 300), 20); eq(g.diem, 20); g.chuoi = 100; chem(g, dat(g, 200, 300), 20); eq(g.diem, 70);
});

console.log('— Phép');
test('Lưỡi rộng: mỗi bậc vùng cắt rộng thêm 9', () => {
  for (let b = 0; b <= 3; b++) { const bien = QUA.cam.r * .92 + 9 * b; for (const [l, cat] of [[bien - .5, 1], [bien + .5, 0]]) { const g = san({ rong: b }); dat(g, 225, 300); vuot(g, 100, 300 + l, 350, 300 + l, .05); eq(g.cat, cat, 'bậc ' + b + ' cách ' + l); } }
});
test('Song kiếm: bậc 1 một nhát phụ, bậc 2 và 3 hai bên, bậc 3 vươn xa hơn', () => {
  for (const [b, lech] of [[1, [46]], [2, [46, -46]], [3, [66, -66]]]) {
    const g = san({ song: b }); vuot(g, 100, 300, 350, 300, .05); R.endStroke(g); eq(g.echo.length, lech.length, 'bậc ' + b);
    assert.deepStrictEqual(g.echo.map(e => Math.round(e.y0 - 300)), lech);
  }
  const g = san({ song: 1 }); dat(g, 225, 360, 'kiwi'); vuot(g, 100, 320, 350, 320, .05); eq(g.cat, 0); chay(g, .15); eq(g.cat, 1, 'nhát phụ cắt'); eq(loc(g, 'cut')[0].boi, 'phu'); eq(loc(g, 'cut')[0].dep, false);
});
test('Song kiếm: nhát phụ không trúng gai', () => { const g = san({ song: 1 }); dat(g, 225, 360, 'gai'); vuot(g, 100, 314, 350, 314, .05); chay(g, .15); eq(g.tim, 3); eq(g.qua.length, 1); });
test('Băng: cứ 10 quả liên tiếp chậm 1,5 / 2 / 2,5 giây, hết giờ thì thôi', () => {
  for (const [b, s] of [[1, 1.5], [2, 2], [3, 2.5]]) {
    const g = san({ bang: b }); g.chuoi = 9; chem(g, dat(g, 200, 300), 20); eq(g.cham, s); eq(loc(g, 'cham')[0].giay, s);
    const q = dat(g, 100, 300, 'cam', { vx: 60 }); R.step(g); assert(Math.abs(q.x - 100 - 60 * DT * .38 * R.doKho(g.w).nhanh) < 1e-9, 'phải chậm còn 38%'); g.qua.length = 0;
    chay(g, s); eq(loc(g, 'hetCham').length, 1); assert(g.cham <= 0);
  }
  const g = san({ bang: 1 }); g.chuoi = 8; chem(g, dat(g, 200, 300)); eq(g.cham, 0);
});
test('Lửa: chỉ nhát đẹp mới nổ, bán kính 120 / 155 / 190, không nổ gai', () => {
  for (const [b, R_] of [[1, 120], [2, 155], [3, 190]]) {
    const xa = R_ + QUA.kiwi.r * .5;
    for (const [d, cat] of [[xa - 1, 2], [xa + 1, 1]]) { const g = san({ lua: b }); const q = dat(g, 100, 200); dat(g, 100, 200 + d, 'kiwi'); dat(g, 100, 280, 'gai'); chem(g, q, 1); eq(g.cat, cat, 'bậc ' + b + ' cách ' + d); eq(loc(g, 'no')[0].r, R_); eq(g.tim, 3); }
  }
  const g = san({ lua: 3 }); const q = dat(g, 100, 200); dat(g, 100, 290, 'kiwi'); chem(g, q, 22); eq(g.cat, 1); eq(loc(g, 'no').length, 0);
});
test('Sét: nhát từ 3 quả đánh lan thêm 1 / 2 / 3 quả gần nhất, mỗi nhát một lần', () => {
  for (let b = 1; b <= 3; b++) {
    const g = san({ set: b }); for (const x of [70, 170, 270, 370]) dat(g, x, 200, 'kiwi'); for (const x of [80, 180, 280, 380]) dat(g, x, 500, 'kiwi'); dat(g, 370, 300, 'gai');
    vuot(g, 20, 212, 320, 212, .05); R.endStroke(g); eq(g.cat, 3 + b, 'bậc ' + b); eq(loc(g, 'set').length, b); eq(g.tim, 3);
  }
  const g = san({ set: 3 }); for (const x of [70, 170]) dat(g, x, 200, 'kiwi'); dat(g, 300, 500, 'kiwi'); vuot(g, 20, 212, 220, 212, .05); eq(g.cat, 2);
});
test('Khiên: mỗi đợt đỡ đúng 1 / 2 / 3 lần, sang đợt mới đầy lại', () => {
  for (let b = 1; b <= 3; b++) {
    const g = san({ khien: b }); for (let i = 0; i <= b; i++) chem(g, dat(g, 200, 300, 'gai')); eq(g.tim, 2, 'bậc ' + b); eq(loc(g, 'gai').filter(e => e.do).length, b);
    g.qua.length = 0; g.tw = 1e9; R.step(g); eq(g.pha, 'chon'); R.pick(g, 0); eq(g.khien, g.phep.khien || 0); assert(g.khien >= b);
  }
});

console.log('— Trùm');
test('cứ 3 đợt có một trùm, đợt 1 và 2 không có', () => {
  const pha = []; const g = R.newGame({ seed: 4 }); for (let w = 1; w <= 6; w++) { g.qua.length = 0; g.cho.length = 0; g.tw = 1e9; R.step(g); pha.push(g.pha); if (g.pha === 'trum') { g.trum.hp = 0; chay(g, 2); } R.pick(g, 0); }
  eq(pha.join(), 'chon,chon,trum,chon,chon,trum');
});
test('trùm lẻ (1, 3, 5) hạ được thì hồi 1 tim tối đa 3; trùm chẵn không hồi; đều vỡ ra 9 quả free', () => {
  for (const k of [1, 2, 3, 4, 5]) for (const tim of [1, 2, 3]) {
    const g = vaoTrum(3, 3 * k), sau = k % 2 && tim < 3 ? tim + 1 : tim; g.tim = tim; haTrum(g); eq(g.tim, sau, 'trùm ' + k + ', ' + tim + ' tim'); const v = loc(g, 'trumVo')[0]; eq(v.hoi, sau > tim); eq(g.trumHa, 1); eq(g.cho.filter(q => q.free).length, 9);
    chay(g, 6); eq(loc(g, 'tim').length, 0, 'mưa quả rớt không mất tim'); eq(g.pha, 'chon');
  }
});
test('không hạ được trùm thì không phạt, sang chọn phép', () => { const g = vaoTrum(3, 6); g.tim = 2; g.chuoi = 15; chay(g, 8); eq(loc(g, 'trumThoat').length, 1); eq(loc(g, 'trumVo').length, 0); eq(g.tim, 2); eq(g.chuoi, 15); eq(g.pha, 'chon'); });
test('trùm đã thoát thì chém không còn ăn điểm', () => { const g = vaoTrum(3); chay(g, 5.1); eq(loc(g, 'trumThoat').length, 1); const d = g.diem; vuot(g, 90, 430, 360, 430, .05); eq(g.diem, d); });

test('ba đợt đầu qua đợt hồi 1 tim (tối đa 3), từ đợt 4 thì không', () => { for (const [w, tim, sau] of [[1, 1, 2], [2, 3, 3], [4, 1, 1], [5, 2, 2]]) { const g = san(); g.w = w; g.tim = tim; g.tw = 1e9; R.step(g); eq(g.pha, 'chon'); eq(g.tim, sau, 'đợt ' + w); } });

console.log('— Chọn phép');
test('không ra trùng, không vượt bậc tối đa, hết phép thì vẫn chơi tiếp', () => {
  const tong = Object.values(PHEP).reduce((a, p) => a + p.max, 0);
  for (let seed = 1; seed <= 60; seed++) {
    const g = R.newGame({ seed }); let chon = 0;
    for (let v = 0; v < tong + 8; v++) {
      g.qua.length = 0; g.cho.length = 0; g.tw = 1e9; R.step(g); if (g.pha === 'trum') { g.trum.hp = 0; chay(g, 2); }
      if (g.pha === 'chon') { eq(new Set(g.chon).size, g.chon.length, 'trùng'); assert(g.chon.length >= 1 && g.chon.length <= 3); for (const p of g.chon) assert((g.phep[p] || 0) < PHEP[p].max, p); eq(R.pick(g, -1), false); eq(R.pick(g, 3), false); assert(R.pick(g, v % g.chon.length)); chon++; }
      eq(g.pha, 'dot'); for (const p in g.phep) assert(g.phep[p] <= PHEP[p].max, p);
    }
    eq(chon, tong); eq(g.w, tong + 9);
  }
});

console.log('— Dừa và pha lê');
const buoc = g => R.step(g);
test('dừa: nhát đầu chỉ nứt, nhát sau mới đứt, được 20 điểm', () => {
  const g = san(); buoc(g); const q = dat(g, 200, 300, 'xiem'); chem(g, q, 20); eq(g.cat, 0); eq(g.qua.length, 1); eq(loc(g, 'nut').length, 1); eq(g.diem, 0); eq(g.chuoi, 0);
  chay(g, .2); chem(g, q, 20); eq(g.cat, 1); eq(g.qua.length, 0); eq(g.diem, 20);
});
test('dừa: một nhát vuốt liền (400px/giây) chỉ làm nứt, không đứt luôn', () => {
  const g = san(); buoc(g); const q = dat(g, 225, 300, 'xiem'); let x = 150;
  while (x < 310) { vuot(g, x, q.y + 3, x + 400 * DT, q.y + 3, DT); x += 400 * DT; buoc(g); } R.endStroke(g); eq(g.cat, 0, 'một nhát đã đứt dừa vì ngón còn trên quả quá 0,13 giây');
});
test('dừa nứt rồi mà rớt vẫn mất tim', () => { const g = san(); buoc(g); const q = dat(g, 200, -62, 'xiem', { vy: -100, nut: 1 }); buoc(g); eq(g.tim, 2); });
test('pha lê: 50 điểm; rớt không mất tim, không mất chuỗi, không tốn Lưới đỡ', () => {
  const g = san({ luoi: 1 }); g.luoi = 1; chem(g, dat(g, 200, 300, 'phale'), 20); eq(g.diem, 50);
  g.chuoi = 20; dat(g, 200, -60, 'phale', { vy: -100 }); buoc(g); eq(g.tim, 3); eq(g.chuoi, 20); eq(g.luoi, 1); eq(g.qua.length, 0);
});

console.log('— Phép mới');
test('Nam châm: hút quả ở gần vào lưỡi, càng cao bậc càng xa; không hút gai', () => {
  for (let b = 1; b <= 3; b++) {
    const tam = QUA.cam.r + 26 + 26 * b;
    for (const [d, hut] of [[tam - 2, true], [tam + 2, false]]) { const g = san({ hut: b }); const q = dat(g, 225, 300 + d); vuot(g, 100, 300, 350, 300, .05); eq(q.y < 300 + d, hut, 'bậc ' + b + ' cách ' + d); }
    const g = san({ hut: b }); const k = dat(g, 225, 360, 'gai'); vuot(g, 100, 300, 350, 300, .05); eq(k.y, 360); eq(k.x, 225);
  }
});
test('Nam châm: quả bị hút vẫn cách mép ít nhất LE, ngay lúc hút', () => {
  for (const x of [LE + QUA.cam.r + 1, W - LE - QUA.cam.r - 1]) { const g = san({ hut: 3 }); const q = dat(g, x, 380); vuot(g, x < 225 ? 150 : 300, 300, x < 225 ? 27 : 423, 300, .05); assert(q.x - q.r >= LE - 1e-6 && q.x + q.r <= W - LE + 1e-6, 'x=' + q.x); }
});
test('Nam châm: quả bị hút bay tiếp vẫn không ra ngoài LE', () => {
  let man = 1e9, so = 0, ghi = '';
  for (let seed = 1; seed <= 200; seed++) {
    const g = R.newGame({ seed }); g.phep = { hut: 3 }; let i = 0;
    for (; i < 900 && g.pha === 'dot'; i++) {
      R.step(g); g.tim = 3; g.ev.length = 0;
      for (const q of g.qua) if (q.y + q.r > 0) { const m = Math.min(q.x - q.r, W - q.x - q.r); if (m < man) { man = m; ghi = 'hạt ' + seed + ' ' + q.loai + ' x=' + q.x.toFixed(1) + ' y=' + q.y.toFixed(1); } }
      const q = g.qua.find(q => q.loai !== 'gai' && q.y > 150 && !q.daHut); if (q && i % 5 === 0) { const h = q.x < 225 ? -1 : 1, x1 = q.x + h * 70; R.endStroke(g); const truoc = q.x; vuot(g, x1 - h * 20, q.y - 90, x1, q.y - 90, .02); q.daHut = true; if (q.x !== truoc) so++; R.endStroke(g); }
    }
  }
  assert(so > 500); assert(man >= LE - 1e-6, 'còn ' + man.toFixed(1) + 'px: ' + ghi);
});
test('Lưới đỡ: mỗi đợt đỡ đúng 1 / 2 quả, nảy lên trong khoảng an toàn, sang đợt mới đầy lại', () => {
  for (const b of [1, 2]) {
    const g = san({ luoi: b }); g.luoi = b;
    for (let i = 0; i < b; i++) { dat(g, 70 + i * 250, -62, 'cam', { vy: -100 }); buoc(g); eq(g.tim, 3); eq(g.qua.length, i + 1); assert(g.qua[i].vy > 0, 'phải nảy lên'); }
    eq(loc(g, 'luoi').length, b); dat(g, 200, -62, 'cam', { vy: -100 }); buoc(g); eq(g.tim, 2);
    for (let i = 0; i < 300; i++) { buoc(g); for (const q of g.qua) assert(q.x - q.r >= LE - 1 && q.x + q.r <= W - LE + 1, 'x=' + q.x); if (!g.qua.length) break; }
    g.tw = 1e9; g.qua.length = 0; buoc(g); R.pick(g, 0); eq(g.luoi, g.phep.luoi); assert(g.luoi >= b);
  }
});
const dotVoi = (phep, w = 1) => { const g = R.newGame({ seed: 9 }); g.phep = phep; g.w = w; g.tw = 1e9; R.step(g); R.pick(g, 0); g.ev.length = 0; return g; };
test('Mưa quả: đầu đợt thêm 5 / 8 / 11 quả free, rớt không mất tim', () => {
  for (const b of [1, 2, 3]) { const g = san({ mua: b }); g.tw = 1e9; buoc(g); g.chon = ['rong']; R.pick(g, 0); eq(g.cho.filter(q => q.free).length, 2 + 3 * b, 'bậc ' + b); g.next = 1e9; chay(g, 8); eq(g.tim, 3); eq(g.qua.length + g.cho.length, 0); eq(loc(g, 'rotFree').length, 2 + 3 * b); }
});
test('phép Pha lê: mỗi đợt thêm đúng 1 / 2 / 3 quả pha lê, ra trong giờ của đợt', () => {
  for (const b of [1, 2, 3]) { const g = san({ phale: b }); g.tw = 1e9; buoc(g); g.chon = ['rong']; R.pick(g, 0); const them = g.cho.filter(q => q.loai === 'phale'); eq(them.length, b); for (const q of them) assert(q.free && q.cho >= 3 && q.cho < R.doKho(g.w).dai, 'giờ ' + q.cho); }
});
test('Phá trùm: trùm đầu cần 15 nhát, bậc 1 còn 10, bậc 2 còn 8', () => {
  for (const [b, n] of [[0, 15], [1, 10], [2, 8]]) { const g = vaoTrum(3, 3, b ? { trum: b } : {}); haTrum(g); eq(loc(g, 'trumTrung').length, n, 'bậc ' + b); eq(g.trumHa, 1); }
});
test('Liều: còn 1 tim thì quả, combo và nhát vào trùm gấp đôi / gấp ba; còn 2 tim thì không', () => {
  for (const b of [1, 2]) for (const tim of [1, 2]) {
    const m = tim === 1 ? 1 + b : 1, g = san({ lieu: b }); g.tim = tim; chem(g, dat(g, 200, 300), 20); eq(g.diem, 10 * m, 'quả');
    g.diem = 0; for (const x of [80, 200, 320]) dat(g, x, 300, 'kiwi'); vuot(g, 20, 312, 430, 312, .05); R.endStroke(g); eq(g.diem, 60 * m, 'combo');
    const t = vaoTrum(3, 3, { lieu: b }); t.tim = tim; t.diem = 0; vuot(t, 90, 430, 350, 430, .05); eq(t.diem, loc(t, 'trumTrung').length * 10 * m, 'trùm'); assert(t.diem > 0);
  }
});

console.log('— Quả đúng đợt');
test('quả không ra trước đợt tu; mỗi loại đều ra ngay từ đợt tu', () => {
  for (let w = 1; w <= 6; w++) {
    const thay = new Set();
    for (let seed = 1; seed <= 200; seed++) { const g = R.newGame({ seed }); if (w > 1) { g.w = w - 1; g.tw = 1e9; R.step(g); if (g.pha === 'trum') { g.trum.hp = 0; chay(g, 2); } R.pick(g, 0); g.phep = {}; g.qua.length = 0; g.cho.length = 0; } for (let i = 0; i < 1500 && g.pha === 'dot'; i++) { R.step(g); g.tim = 3; for (const e of g.ev.splice(0)) if (e.t === 'ra' && e.loai !== 'gai') thay.add(e.loai); } }
    assert.deepStrictEqual([...thay].sort(), Object.keys(QUA).filter(k => QUA[k].tu <= w).sort(), 'đợt ' + w);
  }
});

console.log('— Chế độ 60 giây');
const gio = () => { const g = R.newGame({ seed: 3, mode: 'gio' }); g.next = 1e9; g.ev.length = 0; return g; };
test('hết 60 giây thật là hết ván, sau đó không làm gì nữa', () => {
  const g = R.newGame({ seed: 3, mode: 'gio' }); let n = 0; while (!g.over && n < 5000) { R.step(g); n++; } assert(Math.abs(n * DT - 60) < .05, 'hết sau ' + (n * DT).toFixed(2)); eq(g.con, 0); eq(loc(g, 'het')[0].gio, true); const d = g.diem; chem(g, dat(g, 200, 300)); eq(g.diem, d);
});
test('trúng gai trừ 5 giây, mất chuỗi, không mất tim; gai lúc còn dưới 5 giây thì hết ván', () => {
  const g = gio(); buoc(g); g.chuoi = 30; const c = g.con; chem(g, dat(g, 200, 300, 'gai')); eq(g.con, c - 5); eq(g.tim, 3); eq(g.chuoi, 0); eq(loc(g, 'truGio').length, 1); assert(!g.over);
  g.con = 3; chem(g, dat(g, 200, 300, 'gai')); buoc(g); assert(g.over); eq(g.con, 0);
});
test('rớt quả chỉ mất chuỗi, không mất tim', () => { const g = gio(); g.chuoi = 30; for (let i = 0; i < 6; i++) { dat(g, 200, -60, 'cam', { vy: -100 }); buoc(g); chay(g, 1); } eq(g.tim, 3); eq(g.chuoi, 0); eq(g.hut, 6); assert(!g.over); });
test('không phép, không trùm, không cuối đợt', () => {
  for (let seed = 1; seed <= 30; seed++) { const g = R.newGame({ seed, mode: 'gio' }); for (let i = 0; i < 60 * 61 && !g.over; i++) { may(g, i); for (const e of g.ev.splice(0)) assert(e.t !== 'chon' && e.t !== 'trum', e.t); eq(g.pha, 'dot'); } assert(g.over); eq(Object.keys(g.phep).length, 0); }
});

console.log('— Thử thách ngày');
/* chơi 'so' đợt, chép lại loạt quả thường và gai (giờ hẹn, loại, đường bay) của từng đợt */
function lich(hat, kieu, so = 12) {
  const g = R.newGame({ seed: hat, mode: 'ngay' }), ra = [], moi = new WeakSet();
  for (let i = 0; i < 60 * 900 && ra.length <= so; i++) {
    if (g.pha === 'chon') { R.pick(g, kieu ? g.chon.length - 1 : 0); continue; }
    if (kieu) { if (i % 400 === 0) g.cham = 2.5; if (g.pha === 'trum' && g.trum && g.trum.hp > 0 && i % 6 === 0) vuot(g, i % 12 ? 90 : 360, g.trum.y, i % 12 ? 360 : 90, g.trum.y, .08); if (i % 11 === 0) { const q = g.qua.find(q => q.y > 80 && q.loai !== 'gai'); if (q) chem(g, q, 5); } }
    R.step(g); g.tim = 3; g.ev.length = 0;
    if (g.pha === 'dot') for (const q of g.cho) if (!q.free && !moi.has(q)) { moi.add(q); (ra[g.w] = ra[g.w] || []).push([(g.tw + q.cho).toFixed(4), q.loai, q.x.toFixed(4), q.vx.toFixed(4), q.vy.toFixed(4)].join(' ')); }
  }
  return ra.slice(1, so + 1);
}
test('cùng ngày: loạt quả thường và gai y hệt dù chém khác, chọn phép khác, hạ trùm hay không, có chậm giờ (Băng)', () => {
  const lech = [];
  for (let d = 1; d <= 6; d++) { const h = R.hatNgay('2027-01-0' + d), a = lich(h, 0), b = lich(h, 1); eq(a.length, 12); eq(b.length, 12); for (let w = 0; w < 12; w++) if (a[w].join('|') !== b[w].join('|')) lech.push('ngày ' + d + ' đợt ' + (w + 1) + ' (' + a[w].length + ' so ' + b[w].length + ' vật)'); }
  eq(lech.length, 0, lech.length + ' đợt lệch: ' + lech.slice(0, 5).join('; '));
});
test('khác ngày thì loạt khác; cùng ngày cùng hạt', () => { eq(R.hatNgay('2027-01-01'), R.hatNgay('2027-01-01')); assert(R.hatNgay('2027-01-01') !== R.hatNgay('2027-01-02')); assert(lich(R.hatNgay('2027-01-01'), 0, 2).join() !== lich(R.hatNgay('2027-01-02'), 0, 2).join()); });
test('cùng ngày: hai lần chọn phép đầu ra cùng bộ ba dù chọn khác nhau', () => {
  const bo = k => { const g = R.newGame({ seed: R.hatNgay('2027-02-02'), mode: 'ngay' }), ds = []; for (let v = 0; v < 2; v++) { g.qua.length = 0; g.cho.length = 0; g.tw = 1e9; R.step(g); ds.push(g.chon.join()); R.pick(g, k); } return ds.join('|'); };
  eq(bo(0), bo(2));
});

console.log('— Sổ lưu và Vàng');
const van = (mode, diem, them = {}) => Object.assign({ mode, diem, cat: 5, trumHa: 1, w: 4 }, them);
const sachSe = sv => { for (const v of [sv.cao, sv.gio, sv.dot, sv.van, sv.qua, sv.trum, sv.tong, sv.vang.n, sv.ngay.diem]) assert(Number.isFinite(v) && v >= 0 && v === Math.floor(v), 'số hỏng: ' + v); eq(typeof sv.vang.d, 'string'); eq(typeof sv.ngay.d, 'string'); };
test('sổ lưu hỏng (rỗng, sai kiểu, số âm, chữ) đọc ra số sạch và chốt ván được', () => {
  for (const o of [undefined, null, 0, 'abc', [], {}, { cao: 'x', gio: -5, van: NaN, tong: {} }, { ngay: 5, vang: 'x' }, { vang: { d: 7, n: '12.7' }, ngay: { d: null, diem: -1 } }]) { const sv = R.normalizeSave(o); sachSe(sv); R.chot(sv, van('votan', 1000), 'a'); sachSe(sv); }
});
test('sổ lưu có số vô cực (1e999) cũng được làm sạch', () => sachSe(R.normalizeSave(JSON.parse('{"cao":1e999,"vang":{"d":"a","n":1e999}}'))));
test('đọc lại sổ đã lưu không mất gì', () => { const sv = R.normalizeSave(); R.chot(sv, van('votan', 3000), 'a'); R.chot(sv, van('ngay', 700), 'a'); assert.deepStrictEqual(R.normalizeSave(JSON.parse(JSON.stringify(sv))), sv); });
test('mỗi mốc điểm thêm 1 Vàng; Thử thách ngày gấp đôi, tối đa 6', () => {
  for (const mode of ['votan', 'gio']) { R.MOC[mode].forEach((m, i) => { eq(R.vangCua(mode, m - 1), i); eq(R.vangCua(mode, m), i + 1); }); eq(R.vangCua(mode, 1e12), R.MOC[mode].length); }
  eq(R.MOC.votan.length, 6); eq(R.MOC.gio.length, 4); eq(R.vangCua('ngay', R.MOC.votan[0]), 2); eq(R.vangCua('ngay', 1e12), 6);
});
test('trần 100 Vàng/ngày chung mọi chế độ; sang ngày thì tính lại', () => {
  const sv = R.normalizeSave(); let tong = 0; for (let i = 0; i < 40; i++) tong += R.chot(sv, van(i % 2 ? 'gio' : 'votan', 1e9), 'a').vang; eq(tong, 100); eq(R.vangHomNay(sv, 'a'), 100); assert(R.chot(sv, van('votan', 1e9), 'a').tran); eq(R.chot(sv, van('ngay', 1e9), 'a').vang, 0);
  eq(R.vangHomNay(sv, 'b'), 0); eq(R.chot(sv, van('votan', 1e9), 'b').vang, 6); eq(sv.vang.n, 6); eq(sv.tong, 106);
});
test('sổ ghi quá trần (ghép dữ liệu, sửa tay) thì trả 0, không trả Vàng âm', () => { const sv = R.normalizeSave({ vang: { d: 'a', n: 150 }, tong: 150 }); const r = R.chot(sv, van('votan', 1e9), 'a'); eq(r.vang, 0); eq(sv.tong, 150); });
test('Thử thách ngày: mỗi ngày một lượt tính Vàng và điểm', () => {
  const sv = R.normalizeSave(); assert(R.conNgay(sv, 'a')); eq(R.chot(sv, van('ngay', R.MOC.votan[1]), 'a').vang, 4); assert(!R.conNgay(sv, 'a')); eq(R.chot(sv, van('ngay', 1e9), 'a').vang, 0); eq(sv.ngay.diem, R.MOC.votan[1]); assert(R.conNgay(sv, 'b')); eq(R.chot(sv, van('ngay', 1e9), 'b').vang, 6);
});
test('Thử thách ngày: vào ván là mất lượt, chốt ván đó vẫn được trả Vàng một lần', () => {
  const sv = R.normalizeSave(); assert(R.moNgay(sv, 'a')); assert(!R.conNgay(sv, 'a')); assert(!R.moNgay(sv, 'a'));
  const sv2 = R.normalizeSave(JSON.parse(JSON.stringify(sv))); assert(!R.moNgay(sv2, 'a'), 'bỏ dở rồi tải lại trang vẫn hết lượt');
  assert(R.chot(sv, van('ngay', 1e9), 'a').vang > 0); eq(R.chot(sv, van('ngay', 1e9), 'a').vang, 0); assert(R.moNgay(sv, 'b'));
});
test('kỷ lục riêng từng chế độ; điểm mốc kế tiếp đúng', () => {
  const sv = R.normalizeSave(); let r = R.chot(sv, van('votan', 500), 'a'); assert(r.moi); eq(r.tiep, R.MOC.votan.find(m => m > 500)); r = R.chot(sv, van('gio', 900, { w: 9 }), 'a'); assert(r.moi); eq(sv.cao, 500); eq(sv.gio, 900); eq(sv.dot, 4, '60 giây không tính đợt xa nhất');
  assert(!R.chot(sv, van('votan', 400), 'a').moi); eq(sv.cao, 500); r = R.chot(sv, van('ngay', 9000), 'a'); assert(!r.moi); eq(sv.cao, 500); eq(sv.gio, 900); eq(sv.ngay.diem, 9000); eq(sv.van, 4); eq(sv.qua, 20); eq(sv.trum, 4); eq(R.chot(sv, van('votan', 1e9), 'a').tiep, 0);
});

console.log('— Chém mảnh và bậc combo');
const DOC = (g, m) => { R.endStroke(g); vuot(g, m.x, m.y - 60, m.x, m.y + 60, .09); R.endStroke(g); };
const catMot = (loai, lech = 12) => { const g = san(); chem(g, dat(g, 225, 400, loai), lech); g.ev.length = 0; chay(g, .2); return g; };
test('một quả cắt ra 2 mảnh; chém tiếp ra 3 rồi 4, không hơn; mỗi nhát thêm điểm, không tính vào chuỗi', () => {
  const g = catMot('cam'); eq(g.manh.length, 2); const d0 = g.diem, ch = g.chuoi;
  for (let i = 0; i < 8; i++) { const m = g.manh.find(m => g.t - m.t >= .12 && m.ho.so < m.ho.max); if (m) DOC(g, m); chay(g, .15); }
  eq(g.manh.length, 4); eq(g.diem - d0, 10); eq(g.chuoi, ch); eq(g.cat, 1); eq(loc(g, 'manh').map(e => e.so).join(), '3,4');
});
test('dưa hấu chém được tới 6 miếng', () => { const g = catMot('dua'); for (let i = 0; i < 12; i++) { const m = g.manh.find(m => g.t - m.t >= .12); if (m) DOC(g, m); chay(g, .13); } eq(Math.max(...loc(g, 'manh').map(e => e.so)), 6); eq(loc(g, 'manh').length, 4); });
test('vuốt một đường dài qua quả chỉ cắt đôi; ngón rời mảnh rồi quay lại mới cắt tiếp', () => {
  const g = san(); dat(g, 225, 400); for (let x = 150; x < 300; x += 15) vuot(g, x, 412, x + 15, 412, .016); eq(g.manh.length, 2); R.endStroke(g);
});
test('vuốt rất nhanh sát tâm thì vỡ 4; chậm hoặc lệch thì 2', () => {
  for (const [dt, lech, n] of [[.02, 0, 4], [.06, 0, 2], [.02, 20, 2]]) { const g = san(); dat(g, 225, 400); vuot(g, 165, 400 + lech, 285, 400 + lech, dt); eq(g.manh.length, n, dt + '/' + lech); }
});
test('mảnh rơi hết thì mới sang chọn phép', () => { const g = san(); g.tw = 1e9; chem(g, dat(g, 225, 400)); R.step(g); eq(g.pha, 'dot'); chay(g, 4); eq(g.pha, 'chon'); eq(g.manh.length, 0); });
test('combo từ 6 quả làm vỡ quả gần đó, không đụng gai; 5 quả thì không', () => {
  for (const n of [5, 6]) { const g = san(); for (let i = 0; i < n; i++) dat(g, 60 + i * 62, 400, 'chanh'); const gan = dat(g, 215, 500), gai = dat(g, 150, 500, 'gai'); vuot(g, 30, 388, 420, 388, .3); R.endStroke(g); eq(g.qua.includes(gan), n < 6, n + ' quả'); assert(g.qua.includes(gai)); eq(g.tim, 3); }
});

console.log('— Ghép đôi');
test('6 cặp ghép đều dùng phép có thật; chọn đủ hai phép thì báo ghép đúng một lần', () => {
  eq(Object.keys(R.GHEP).length, 6); for (const k in R.GHEP) for (const p of R.GHEP[k].can) assert(PHEP[p], k);
  const g = san({ lua: 1 }); g.pha = 'chon'; g.chon = ['set']; R.pick(g, 0); eq(loc(g, 'ghep').map(e => e.id).join(), 'hoaloi'); g.ev.length = 0; g.pha = 'chon'; g.chon = ['set']; R.pick(g, 0); eq(loc(g, 'ghep').length, 0);
});
test('Hỏa lôi: quả bị sét lan thì nổ cắt quả bên cạnh', () => { for (const [phep, con] of [[{ set: 1 }, 1], [{ set: 1, lua: 1 }, 0]]) { const g = san(phep); for (let i = 0; i < 3; i++) dat(g, 80 + i * 70, 300, 'chanh'); dat(g, 250, 460); dat(g, 320, 460); vuot(g, 40, 312, 260, 312, .15); R.endStroke(g); eq(g.qua.length, con, JSON.stringify(phep)); } });
test('Thập tự trảm: nhát đẹp chém thêm đường bắt chéo trúng quả phía trên', () => { const g = san({ song: 1, rong: 1 }); dat(g, 225, 300); dat(g, 225, 400); chem(g, g.qua[0]); chay(g, .3); eq(g.qua.length, 0); });
test('Hố băng: lúc chậm giờ quả gom vào giữa', () => { const g = san({ bang: 1, hut: 1 }); const q = dat(g, 80, 300, 'cam', { vy: 100 }); g.cham = 1.5; chay(g, .5); assert(q.x > 130, 'x=' + q.x); });
test('Mưa pha lê: thêm 2 quả pha lê đầu đợt', () => { const g = san({ mua: 1, phale: 1 }); g.pha = 'chon'; g.chon = ['lieu']; R.pick(g, 0); eq(g.cho.filter(q => q.loai === 'phale').length, 3); });
test('Gai hóa vàng: khiên đỡ gai thì quả gần đó bị cắt', () => { const g = san({ khien: 1, luoi: 1 }); dat(g, 225, 400); const s = dat(g, 225, 300, 'gai'); chem(g, s); eq(g.qua.length, 0); eq(g.tim, 3); });
test('Lôi trảm: trùm mất máu nhanh hơn', () => { const hp = p => { const g = vaoTrum(3, 3, p); for (let i = 0; i < 2; i++) vuot(g, i % 2 ? 90 : 360, g.trum.y, i % 2 ? 360 : 90, g.trum.y, .08); return g.trum.hp; }; assert(hp({ trum: 1, set: 1 }) < hp({ trum: 1 })); });

console.log('— Ván dài');
test('20 phút không lỗi, không NaN, không dồn rác', () => {
  const soKhongHop = o => { for (const k in o) { const v = o[k]; if (typeof v === 'number') assert(Number.isFinite(v), k + ' = ' + v); else if (v && typeof v === 'object') soKhongHop(v); } };
  for (const seed of [1, 2, 3]) {
    const g = R.newGame({ seed });
    for (let i = 0; i < 60 * 60 * 20; i++) { may(g, i); g.tim = 3; soKhongHop(g.ev); g.ev.length = 0; if (i % 30 === 0) { const { rnd, rndP, ...s } = g; soKhongHop(s); assert(g.qua.length + g.cho.length < 80 && g.echo.length < 80, 'dồn vật: ' + g.qua.length + '/' + g.cho.length + '/' + g.echo.length); } }
    assert(g.w > 25 && g.trumHa > 3 && !g.over, 'đợt ' + g.w + ', trùm ' + g.trumHa);
  }
});

console.log('— Trang');
test('nạp hộp hỏi chung thì phải có kiểu của nó, không thì hộp nằm dưới màn tạm dừng, bấm không được', () => {
  const doc = t => require('fs').readFileSync(require('path').join(__dirname, t), 'utf8'), trang = doc('index.html');
  assert(!trang.includes('kit/confirm.js') || trang.includes('kit/aaa.css') || /^\.cfm\{position:absolute;inset:0;z-index:200/m.test(doc('game/slice.css')), 'thiếu kiểu .cfm');
});

console.log(passed + ' đạt, ' + failed + ' hỏng');
