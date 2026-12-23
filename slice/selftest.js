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
    const q = dat(g, 100, 300, 'cam', { vx: 60 }); R.step(g); assert(Math.abs(q.x - 100 - 60 * DT * .38) < 1e-9, 'phải chậm còn 38%'); g.qua.length = 0;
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
test('hạ trùm hồi 1 tim, tối đa 3, vỡ ra 9 quả free', () => {
  for (const [tim, sau] of [[1, 2], [2, 3], [3, 3]]) {
    const g = vaoTrum(3, 6); g.tim = tim; haTrum(g); eq(g.tim, sau); const v = loc(g, 'trumVo')[0]; eq(v.hoi, tim < 3); eq(g.trumHa, 1); eq(g.cho.filter(q => q.free).length, 9);
    chay(g, 6); eq(g.tim, sau, 'mưa quả rớt không mất tim'); eq(g.pha, 'chon');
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

console.log('— Ván dài');
test('20 phút không lỗi, không NaN, không dồn rác', () => {
  const soKhongHop = o => { for (const k in o) { const v = o[k]; if (typeof v === 'number') assert(Number.isFinite(v), k + ' = ' + v); else if (v && typeof v === 'object') soKhongHop(v); } };
  for (const seed of [1, 2, 3]) {
    const g = R.newGame({ seed });
    for (let i = 0; i < 60 * 60 * 20; i++) { may(g, i); g.tim = 3; soKhongHop(g.ev); g.ev.length = 0; if (i % 30 === 0) { const { rnd, rndP, ...s } = g; soKhongHop(s); assert(g.qua.length + g.cho.length < 80 && g.echo.length < 80, 'dồn vật: ' + g.qua.length + '/' + g.cho.length + '/' + g.echo.length); } }
    assert(g.w > 25 && g.trumHa > 3 && !g.over, 'đợt ' + g.w + ', trùm ' + g.trumHa);
  }
});

console.log(passed + ' đạt, ' + failed + ' hỏng');
