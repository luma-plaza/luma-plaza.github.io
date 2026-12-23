/* Tự kiểm luật Vua Rạn (fish/core/vua.js) — chạy bằng Node */
'use strict';
const T = require('assert'), V = require('./core/vua.js'); let n = 0, hong = 0;
const test = (t, f) => { try { f(); n++; console.log('  ok  ', t); } catch (e) { hong++; process.exitCode = 1; console.log('  HỎNG', t, '\n       ' + String(e.message).split('\n').join('\n       ')); } };
const DT = 1 / 30, van = (o) => V.moVan(Object.assign({seed: 5}, o)), e = (g, k) => g.ev.filter(x => x.e === k).length;
const chay = (g, s, f, vao, dt = DT) => { for (let i = 0; i < Math.round(s / dt) && g.st === 'play'; i++) { V.step(g, dt, vao); if (f) f(g); } };
/* biển trống, mình ở giữa, không tự thả thêm cá */
function sach(bac = 1, loai = 'guppy', o) {
  const g = van(o), m = g.me; g.ca = []; g.dan = []; g.manh = []; g.rong = []; g.ev = []; g.thaT = g.cuonT = 1e9; g.bac = bac; g.loai = loai;
  Object.assign(m, {x: V.W / 2, y: 900, vx: 0, vy: 0, dir: 1, n: 0, L: V.BAC[bac].L0, mien: 0}); g.z = V.BAC[bac].z; g.cam = {x: m.x, y: m.y}; return g;
}
function tha(g, k, x, y, o) { const f = Object.assign({id: g.id++, k, x, y, vx: 0, vy: 0, dir: 1, n: 0, L: V.CA[k].L[0], h: 0, ht: 99, m: 'di', mt: 0, d: 0, ox: 0, oy: 0}, k === 'map' ? {mau: 3} : {}, o); g.ca.push(f); return f; }
const oMieng = (g, k, o) => { const p = V.mieng(g.me); return tha(g, k, p.x, p.y, o); };
const may = seed => { let r = seed * 48271 % 2147483647 || 1; return () => (r = r * 16807 % 2147483647) / 2147483647; };
/* tay bấm ngẫu nhiên có hạt giống; bất tử và được đẩy mồi để đi qua đủ các bậc trong 3 phút */
function tayBua(seed) {
  const r = may(seed + 11); let vao = {x: 1, y: 0}, doi = 0, moc = 0;
  return g => {
    if (g.st === 'loai') V.chonLoai(g, g.chon[r() * g.chon.length | 0]);
    if ((doi -= DT) <= 0) { doi = .4 + r(); const a = r() * Math.PI * 2; vao = {x: Math.cos(a), y: Math.sin(a)}; }
    if (r() < .02) V.luot(g, vao.x, vao.y);
    g.tim = V.TIM; if (moc < 3 && g.t > [40, 90, 140][moc]) { moc++; g.no = V.BAC[g.bac].can; }
    V.step(g, DT, vao);
  };
}
const moiSo = (o, path, out) => { if (typeof o === 'number') { if (!Number.isFinite(o)) out.push(path); } else if (o && typeof o === 'object') for (const k in o) moiSo(o[k], path + '.' + k, out); return out; };

console.log('Tự kiểm Vua Rạn:');

test('Mồi ngắn hơn 0,86 lần mình thì nuốt được, con lớn hơn thì không', () => {
  const g = sach(2); const nho = oMieng(g, 'bay', {L: g.me.L * .85}); V.step(g, .001); T(!g.ca.includes(nho), 'cá 0,85 lần mình phải bị nuốt');
  const h = sach(2); const to = oMieng(h, 'bay', {L: h.me.L * .87}); V.step(h, .001); T(h.ca.includes(to) && h.soAn === 0, 'cá 0,87 lần mình không nuốt được');
  const k = sach(2); const rat = oMieng(k, 'dia'); V.step(k, .001); T(k.ca.includes(rat) && k.tim === V.TIM);
});
test('Mồi nhỏ nằm lọt trong thân mình (không ở miệng) vẫn nuốt được', () => {
  const g = sach(2), f = tha(g, 'tep', g.me.x - g.me.L * .3, g.me.y); V.step(g, .001); T(!g.ca.includes(f) && g.soAn === 1);
  const h = sach(2), q = tha(h, 'bay', h.me.x - h.me.L * .3, h.me.y, {L: h.me.L * .7}); V.step(h, .001); T(h.ca.includes(q), 'con cỡ 0,7 lần mình nằm ở đuôi thì chưa nuốt: phải đưa vào miệng');
});
test('Chạm thân hay đuôi cá dữ mà không trúng miệng thì KHÔNG mất tim', () => {
  for (const k of ['vang', 'koi', 'nhong', 'map']) {
    for (const lech of [-.3, 0, .28]) { const g = sach(1), f = tha(g, k, 0, 0, {m: 'nghi', mt: 99}); chay(g, 2, null, null, DT); f.m = 'nghi';
      for (let i = 0; i < 60; i++) { g.me.mien = 0; Object.assign(f, {x: g.me.x - f.L * lech, y: g.me.y, vx: 0, vy: 0, m: 'nghi', mt: 99, dir: 1, n: 0}); V.step(g, DT); } T.strictEqual(g.tim, V.TIM, k + ' đang nghỉ, đè thân lên mình'); }
    for (const [ten, lech] of [['thân', 0], ['đuôi', .3]]) { const g = sach(1), f = tha(g, k, g.me.x + V.CA[k].L[0] * lech, g.me.y, {m: 'lao', mt: .26, ax: 1, ay: 0}); chay(g, .26); T.strictEqual(g.tim, V.TIM, k + ' lao ra xa, mình ở ' + ten + ' nó'); T(f.m !== 'san'); }
  }
});
test('Cú lao trúng miệng mất đúng 1 tim, văng 5 mảnh, được miễn đòn', () => {
  for (const k of ['vang', 'koi', 'nhong', 'map']) {
    const bac = k === 'nhong' || k === 'map' ? 3 : k === 'koi' ? 2 : 1, g = sach(bac, bac === 3 ? 'betta' : bac === 2 ? 'neon' : 'guppy'); g.no = 50;
    const lao = () => tha(g, k, g.me.x - V.CA[k].L[0] * .4 - g.me.L * .42 - 30, g.me.y, {m: 'lao', mt: .26, ax: 1, ay: 0});
    lao(); chay(g, .3); T.strictEqual(g.tim, V.TIM - 1, k); T.strictEqual(g.manh.length, 5, k + ': số mảnh'); T.strictEqual(e(g, 'dop'), 1); T(g.me.mien > 1, k + ': miễn đòn còn ' + g.me.mien); T(g.no < 50);
    g.ca = []; g.me.vx = g.me.vy = 0; lao(); chay(g, .3); T.strictEqual(g.tim, V.TIM - 1, k + ': đang miễn đòn mà vẫn mất tim');
  }
});
test('Cá dữ luôn há miệng ít nhất 0,45 giây rồi mới lao (haMieng rồi lao)', () => {
  for (const k of ['vang', 'koi', 'nhong', 'map']) for (const dt of [1 / 60, 1 / 30, 1 / 20]) {
    const bac = k === 'nhong' || k === 'map' ? 3 : k === 'koi' ? 2 : 1, g = sach(bac, bac === 3 ? 'betta' : 'guppy'); tha(g, k, g.me.x - 260, g.me.y); let ha = -1, lao = -1;
    chay(g, 12, g => { if (lao < 0) { if (ha < 0 && e(g, 'haMieng')) ha = g.t; if (e(g, 'lao')) lao = g.t; } g.ev = []; }, null, dt);
    T(ha >= 0 && lao >= 0, k + ': không thấy há/lao'); T(lao - ha >= .45 - 1e-9, k + ' dt=' + dt.toFixed(3) + ': há có ' + (lao - ha).toFixed(3) + ' giây');
  }
  for (let s = 1; s <= 6; s++) { const g = van({seed: s}), tay = tayBua(s), dau = {};
    for (let i = 0; i < 180 / DT && (g.st === 'play' || g.st === 'loai'); i++) { g.ev = []; tay(g); for (const f of g.ca) { if (f.m === 'ha') { if (dau[f.id] === undefined) dau[f.id] = g.t; } else { if (f.m === 'lao' && dau[f.id] !== undefined) T(g.t - dau[f.id] >= .45 - 1e-9, 'hạt ' + s + ' ' + f.k + ' há ' + (g.t - dau[f.id]).toFixed(3)); delete dau[f.id]; } } T(e(g, 'lao') <= g.ca.filter(f => f.m === 'lao' || f.m === 'nghi' || f.m === 'choang').length); } }
});
test('Hết tim thì thua; thua rồi step không làm gì', () => {
  const g = sach(1); g.tim = 1; tha(g, 'vang', g.me.x - 90, g.me.y, {m: 'lao', mt: .26, ax: 1, ay: 0}); chay(g, .3); T.strictEqual(g.st, 'thua'); T.strictEqual(g.tim, 0); T.strictEqual(e(g, 'thua'), 1); T.strictEqual(g.manh.length, 0);
  const a = JSON.stringify(g); V.step(g, DT, {x: 1, y: 0}); T.strictEqual(V.luot(g, 1, 0), false); T.strictEqual(JSON.stringify(g), a);
});
test("Đầy bậc thì st='loai', ván đứng yên; loài lạ bị từ chối; chọn đúng thì sang bậc và miễn đòn", () => {
  const g = sach(1); g.tim = 2; g.no = V.BAC[1].can; V.step(g, DT); T.strictEqual(g.st, 'loai'); T.deepStrictEqual(g.chon, V.CHON[2]);
  const a = JSON.stringify(g); for (let i = 0; i < 60; i++) V.step(g, DT, {x: 1, y: 1}); V.luot(g, 1, 0); T.strictEqual(JSON.stringify(g), a, 'đang chọn loài mà ván vẫn đổi');
  for (const k of ['guppy', 'betta', 'map', '', undefined]) T.strictEqual(V.chonLoai(g, k), false, 'loài ' + k); T.strictEqual(JSON.stringify(g), a);
  T.strictEqual(V.chonLoai(g, 'neon'), true); T.deepStrictEqual([g.st, g.bac, g.loai, g.no, g.tim], ['play', 2, 'neon', 0, 3]); T(g.me.mien >= 2); T.strictEqual(V.chonLoai(g, 'goldfish'), false, 'chọn hai lần');
  g.no = V.BAC[2].can; g.thaT = g.cuonT = 1e9; V.step(g, DT); T.deepStrictEqual(g.chon, V.CHON[3]); T(V.chonLoai(g, 'angel')); T.strictEqual(g.bac, 3); T.deepStrictEqual(g.qua, ['guppy', 'neon', 'angel']);
});
test('Neon: ba cá con tự bơi đi ăn mồi quanh mình', () => {
  const dung = loai => { const g = sach(2, loai); for (const dy of [-60, 0, 60]) tha(g, 'tep', g.me.x - 175, g.me.y + dy); let boi = 0; chay(g, 6, g => { boi += g.ev.filter(x => x.e === 'an' && x.boi).length; g.ev = []; }); return {g, boi}; };
  const a = dung('neon'); T.strictEqual(a.g.ban.length, 3); T(a.boi >= 2, 'cá con ăn được ' + a.boi); const b = dung('guppy'); T.strictEqual(b.g.ban.length, 0); T.strictEqual(b.boi, 0);
});
test('Cá Vàng: hút mồi nhỏ trước mặt', () => {
  const dung = loai => { const g = sach(2, loai), p = V.mieng(g.me), f = tha(g, 'tep', p.x + 80, p.y + 25); chay(g, .8); return {g, f}; };
  T.strictEqual(dung('goldfish').g.soAn, 1, 'cá vàng phải hút được'); const b = dung('guppy'); T.strictEqual(b.g.soAn, 0, 'không phải cá vàng thì mồi bỏ chạy');
});
test('Betta: lướt nuốt được cá bằng cỡ và làm choáng cá dữ', () => {
  const g = sach(3, 'betta'), f = oMieng(g, 'dia', {L: g.me.L}); V.step(g, .001); T(g.ca.includes(f), 'chưa lướt thì không nuốt'); T(V.luot(g, 1, 0)); V.step(g, .001); T(!g.ca.includes(f) && g.soAn === 1, 'lướt phải nuốt cá bằng cỡ');
  const c = sach(3, 'guppy'), q = oMieng(c, 'dia', {L: c.me.L}); V.luot(c, 1, 0); V.step(c, .001); T(c.ca.includes(q), 'loài khác lướt không nuốt cá bằng cỡ');
  const h = sach(3, 'betta'), d = oMieng(h, 'nhong'); T(V.doa(h, d)); V.luot(h, 1, 0); V.step(h, .001); T.strictEqual(d.m, 'choang'); T.strictEqual(e(h, 'choang'), 1); h.ev = []; chay(h, 1.2); T.strictEqual(d.m, 'choang'); T.strictEqual(h.tim, V.TIM); T.strictEqual(e(h, 'haMieng') + e(h, 'lao'), 0, 'đang choáng mà vẫn há, lao');
});
test('Thiên Thần: nấp trong rong thì không bị săn', () => {
  const dung = (loai, rong) => { const g = sach(3, loai); if (rong) g.rong = [{x: g.me.x, y: g.me.y, r: 120}]; tha(g, 'nhong', g.me.x - 300, g.me.y); tha(g, 'nhong', g.me.x + 280, g.me.y + 60); chay(g, 6); return g; };
  const a = dung('angel', true); T.strictEqual(e(a, 'haMieng'), 0); T.strictEqual(a.tim, V.TIM); T(V.nap(a));
  T(e(dung('angel', false), 'haMieng') > 0, 'ra khỏi rong phải bị săn'); T(e(dung('betta', true), 'haMieng') > 0, 'loài khác nấp rong vẫn bị săn');
});
test('Cuồng ăn: đầy thanh thì 6 giây nuốt được con lớn hơn, trừ cá mập', () => {
  const g = sach(2, 'guppy'); g.cuong = .999; oMieng(g, 'tep'); V.step(g, .001); T.strictEqual(e(g, 'cuong'), 1); T(g.cuongT > V.CUONG_T - .1);
  const to = oMieng(g, 'dia'); T(V.anDuoc(g, to)); V.step(g, .001); T(!g.ca.includes(to), 'đang Cuồng ăn phải nuốt được cá đĩa'); const map = tha(g, 'map', g.me.x + 600, g.me.y); T(!V.anDuoc(g, map), 'cá mập không nuốt được'); g.ca = [];
  chay(g, V.CUONG_T - .2); T(g.cuongT > 0); chay(g, .4); T.strictEqual(g.cuongT, 0); T.strictEqual(e(g, 'hetCuong'), 1); T(!V.anDuoc(g, {k: 'dia', L: 100})); T(g.me.mien > 0);
});
test('Đầy bậc 3 hóa Vua; cắn cá mập ba lần thì thắng', () => {
  const g = sach(3, 'betta'); g.no = V.BAC[3].can; V.step(g, DT); T.strictEqual(g.vua, 1); T.strictEqual(g.st, 'play'); T.strictEqual(e(g, 'vua'), 1);
  const s = g.ca.find(f => f.k === 'map'); T(s && s.mau === 3); T(V.anDuoc(g, s) && !V.doa(g, s));
  const can = () => { const p = V.mieng(g.me); Object.assign(s, {x: p.x, y: p.y, vx: 0, vy: 0}); V.step(g, .005); };
  can(); T.strictEqual(s.mau, 2); can(); T.strictEqual(s.mau, 2, 'cắn liền hai phát phải có khoảng nghỉ'); chay(g, 1.1); can(); T.strictEqual(s.mau, 1); T.strictEqual(g.st, 'play'); chay(g, 1.1); can(); T.strictEqual(g.st, 'thang'); T.strictEqual(e(g, 'canMap'), 3); T.strictEqual(e(g, 'thang'), 1);
  const a = JSON.stringify(g); V.step(g, DT, {x: 1, y: 0}); T.strictEqual(JSON.stringify(g), a);
});
test('Đứng im 60 giây vẫn có mồi quanh mình', () => {
  const loi = [];
  for (let s = 1; s <= 12; s++) { const g = van({seed: s}); let trong = 0, dai = 0;
    for (let i = 0; i < 60 / DT; i++) { if (g.st === 'loai') V.chonLoai(g, g.chon[0]); g.me.mien = 9; V.step(g, DT); if (g.t < 3) continue; const vw = 225 / g.z, vh = g.cao / 2 / g.z;
      if (g.ca.some(f => V.anDuoc(g, f) && Math.abs(f.x - g.cam.x) < vw && Math.abs(f.y - g.cam.y) < vh)) trong = 0; else { trong += DT; dai = Math.max(dai, trong); } g.ev = []; }
    if (dai > 8) loi.push('hạt ' + s + ': ' + dai.toFixed(1) + ' giây màn hình không có mồi');
  }
  T(!loi.length, loi.join('; '));
});
const baPhut = f => { for (let s = 1; s <= 12; s++) { const g = van({seed: s, cao: [800, 900, 1060][s % 3]}), tay = tayBua(s); for (let i = 0; i < 180 / DT && (g.st === 'play' || g.st === 'loai'); i++) { const id = g.id; g.ev = []; tay(g); f(g, s, id); } } };
const ngoai = o => !(o.x >= 0 && o.x <= V.W && o.y >= 0 && o.y <= V.D);
test('3 phút, 12 hạt giống: không NaN; mình, camera, cá đã bơi và mảnh mồi ở trong biển', () => {
  let bacMax = 0, vua = 0;
  baPhut((g, s, id) => { bacMax = Math.max(bacMax, g.bac); vua |= g.vua; const x = moiSo(g, 'g', []); T(!x.length, 'hạt ' + s + ' t=' + g.t.toFixed(2) + ' số hỏng ở ' + x.join(', '));
    T(!ngoai(g.me) && !ngoai(g.cam) && !g.manh.some(ngoai), 'hạt ' + s); const f = g.ca.find(f => f.id < id && ngoai(f)); T(!f, f && 'hạt ' + s + ' t=' + g.t.toFixed(2) + ' ' + f.k + ' x=' + f.x.toFixed(1) + ' y=' + f.y.toFixed(1)); });
  T(bacMax === 3 && vua, 'bài thử chưa đi đủ các bậc');
});
test('Cá vừa thả ra cũng nằm trong biển (không lệch khỏi mép)', () => {
  let so = 0, vd = '';
  baPhut((g, s, id) => { for (const f of g.ca) if (f.id >= id && ngoai(f)) { so++; if (!vd) vd = 'hạt ' + s + ' t=' + g.t.toFixed(2) + ' ' + f.k + ' x=' + f.x.toFixed(1) + ' y=' + f.y.toFixed(1); } });
  T.strictEqual(so, 0, so + ' con sinh ra ngoài biển; con đầu: ' + vd);
});
/* thân cá chạm khung: tâm cách mép dưới 0,4 chiều dài (chỗ mũi) */
const lo = (g, f) => Math.abs(f.x - g.cam.x) < 225 / g.z + f.L * .4 && Math.abs(f.y - g.cam.y) < g.cao / 2 / g.z;
test('Sau giây đầu không con cá nào sinh ra trong khung nhìn (chơi ngẫu nhiên 3 phút)', () => {
  let so = 0, tong = 0, vd = '';
  baPhut((g, s, id) => { if (g.t <= 1) return; for (const f of g.ca) if (f.id >= id) { tong++; if (lo(g, f)) { so++; if (!vd) vd = 'hạt ' + s + ' t=' + g.t.toFixed(2) + ' ' + f.k + ' cách tâm khung x ' + (f.x - g.cam.x).toFixed(0) + ', y ' + (f.y - g.cam.y).toFixed(0) + ' (nửa khung ' + (225 / g.z).toFixed(0) + ' × ' + (g.cao / 2 / g.z).toFixed(0) + ')'; } } });
  T(tong > 500); T.strictEqual(so, 0, so + '/' + tong + ' con hiện ra trước mắt; con đầu: ' + vd);
});
test('Cá mập lúc hóa Vua không hiện ra trước mắt, kể cả khi mình sát mép biển', () => {
  const loi = [];
  for (const x of [80, 200, 400, 750, 1100, 1300, 1420]) { const g = sach(3, 'betta'); g.me.x = x; g.cam.x = Math.max(225 / g.z, Math.min(V.W - 225 / g.z, x)); g.no = V.BAC[3].can; V.step(g, DT); const s = g.ca.find(f => f.k === 'map'); if (lo(g, s)) loi.push('mình x=' + x + ' → cá mập x=' + s.x.toFixed(0) + ', khung nhìn x ' + (g.cam.x - 225 / g.z).toFixed(0) + '..' + (g.cam.x + 225 / g.z).toFixed(0)); }
  T(!loi.length, loi.join('; '));
});
const choi = (g, tay, s) => { for (let i = 0; i < s / DT; i++) tay(g); return g; };
test('Cùng hạt giống và cùng thao tác thì ra cùng kết quả', () => {
  for (const s of [3, 9, 17]) { const a = choi(van({seed: s}), tayBua(s), 150), b = choi(van({seed: s}), tayBua(s), 150); T.deepStrictEqual(a, b); }
  T.notStrictEqual(JSON.stringify(van({seed: 1}).ca), JSON.stringify(van({seed: 2}).ca));
});
test('Trạng thái chép qua JSON rồi chạy tiếp vẫn y hệt (xem bạn chơi)', () => {
  for (const s of [2, 4, 9]) for (const moc of [10, 60, 100, 150]) {
    const g = van({seed: s}), tay = tayBua(s); choi(g, tay, moc); g.ev = []; const h = JSON.parse(JSON.stringify(g)), vao = may(s + moc);
    for (let i = 0; i < 20 / DT; i++) { const v = {x: vao() * 2 - 1, y: vao() * 2 - 1}; for (const q of [g, h]) { if (q.st === 'loai') V.chonLoai(q, q.chon[0]); if (i % 45 === 0) V.luot(q, v.x, v.y); V.step(q, DT, v); } }
    T.deepStrictEqual(JSON.parse(JSON.stringify(g)), JSON.parse(JSON.stringify(h)), 'hạt ' + s + ' chép lúc ' + moc + ' giây');
  }
});

console.log(n + ' bài đạt' + (hong ? ', ' + hong + ' bài HỎNG' : ''));
