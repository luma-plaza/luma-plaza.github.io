/* Tự kiểm luật Vua Rạn (fish/core/vua.js) — chạy bằng Node */
'use strict';
const T = require('assert'), V = require('./core/vua.js'); let n = 0, hong = 0;
const test = (t, f) => { try { f(); n++; console.log('  ok  ', t); } catch (e) { hong++; process.exitCode = 1; console.log('  HỎNG', t, '\n       ' + String(e.message).split('\n').join('\n       ')); } };
const DT = 1 / 30, van = o => V.moVan(Object.assign({seed: 5}, o)), e = (g, k) => g.ev.filter(x => x.e === k).length;
/* g.khoa: biển dựng sẵn cho bài thử, không cho đàn mồi tự bơi tới */
const buoc = (g, dt = DT, vao) => { if (g.khoa) g.vangT = -1e9; V.step(g, dt, vao); };
const chay = (g, s, f, vao, dt = DT) => { for (let i = 0; i < Math.round(s / dt) && g.st === 'play'; i++) { buoc(g, dt, vao); if (f) f(g); } };
const datCam = (g, z) => { const vw = 225 / z, vh = g.cao / 2 / z, m = g.me; g.z = z; g.cam = {x: Math.max(Math.min(vw, V.W / 2), Math.min(Math.max(V.W - vw, V.W / 2), m.x)), y: Math.max(Math.min(vh, V.D / 2), Math.min(Math.max(V.D - vh, V.D / 2), m.y))}; };
/* biển trống, mình ở giữa, không tự thả thêm cá. Khả năng tính theo g.qua */
function sach(bac = 1, loai = 'guppy', o) {
  const g = van(o), m = g.me; g.ca = []; g.dan = []; g.manh = []; g.rong = []; g.ban = []; g.ev = []; g.thaT = g.cuonT = 1e9; g.khoa = 1; g.bac = bac; g.loai = loai; g.qua = loai === 'guppy' ? ['guppy'] : ['guppy', loai];
  Object.assign(m, {x: V.W / 2, y: 900, vx: 0, vy: 0, dir: 1, n: 0, L: V.BAC[bac].L0, mien: 0, luot: 0, hoi: 0}); datCam(g, V.BAC[bac].z); return g;
}
function tha(g, k, x, y, o) { const f = Object.assign({id: g.id++, k, x, y, vx: 0, vy: 0, dir: 1, n: 0, L: V.CA[k].L[0], h: 0, ht: 99, m: 'di', mt: 0, d: 0, ox: 0, oy: 0}, k === 'vuc' ? {mau: 3, lao: 0, cho: 0} : {}, o); g.ca.push(f); return f; }
const oMieng = (g, k, o) => { const p = V.mieng(g.me); return tha(g, k, p.x, p.y, o); };
const bacDu = k => ({vang: 1, chinh: 2, nhong: 3, map: 4})[k];
/* Vua Rạn (bậc 6) và Chúa vực ở đáy biển */
function deVua(mau = 3) { const g = sach(6); g.vua = 1; g.loai = 'map'; g.qua.push('map'); Object.assign(g.me, {x: 700, y: 4600}); datCam(g, V.BAC[6].z); const b = tha(g, 'vuc', 1400, 4600, {mau, cho: 99}); return {g, b}; }
/* đặt miệng mình đúng một điểm */
const miengToi = (g, p) => { g.me.dir = 1; g.me.n = 0; g.me.x = p.x - g.me.L * .4; g.me.y = p.y; g.me.vx = g.me.vy = 0; };
const can = (g, b) => { miengToi(g, V.duoi(b)); buoc(g, .001); };
const may = seed => { let r = seed * 48271 % 2147483647 || 1; return () => (r = r * 16807 % 2147483647) / 2147483647; };
/* tay bấm ngẫu nhiên có hạt giống; không chết, được đẩy mồi để đi qua đủ 6 bậc, hóa Vua thì bơi xuống đáy */
function tayBua(seed) {
  const r = may(seed + 11); let vao = {x: 1, y: 0}, doi = 0, moc = 0;
  return g => {
    if (g.st === 'loai') V.chonLoai(g, g.chon[r() * g.chon.length | 0]);
    if ((doi -= DT) <= 0) { doi = .4 + r(); const a = r() * Math.PI * 2; vao = {x: Math.cos(a), y: Math.sin(a)}; if (g.vua && g.me.y < 4300) vao = {x: vao.x * .4, y: 1}; }
    if (r() < .02) V.luot(g, vao.x, vao.y);
    g.tim = V.timMax(g); if (moc < 5 && g.t > [15, 30, 50, 70, 95][moc]) { moc++; g.no = V.canCua(g); }
    V.step(g, DT, vao);
  };
}
const moiSo = (o, path, out) => { if (typeof o === 'number') { if (!Number.isFinite(o)) out.push(path); } else if (o && typeof o === 'object') for (const k in o) moiSo(o[k], path + '.' + k, out); return out; };
const ngoai = o => !(o.x >= 0 && o.x <= V.W && o.y >= 0 && o.y <= V.D);
/* thân cá chạm khung: tâm cách mép dưới 0,4 chiều dài (chỗ mũi) */
const lo = (g, f) => Math.abs(f.x - g.cam.x) < 225 / g.z + f.L * .4 && Math.abs(f.y - g.cam.y) < g.cao / 2 / g.z;

console.log('Tự kiểm Vua Rạn:');

/* ---------- ăn, bị đớp ---------- */
test('Mồi ngắn hơn 0,86 lần mình thì nuốt được, con lớn hơn thì không', () => {
  for (let b = 1; b <= 5; b++) {
    const g = sach(b), f = oMieng(g, 'bay', {L: g.me.L * .85}); buoc(g, .001); T(!g.ca.includes(f), 'bậc ' + b + ': cá 0,85 phải bị nuốt');
    const h = sach(b), q = oMieng(h, 'bay', {L: h.me.L * .87}); buoc(h, .001); T(h.ca.includes(q) && h.soAn === 0, 'bậc ' + b + ': cá 0,87 không nuốt được');
  }
});
test('Mồi nhỏ nằm lọt trong thân mình (không ở miệng) vẫn nuốt được', () => {
  const g = sach(2), f = tha(g, 'tep', g.me.x - g.me.L * .3, g.me.y); buoc(g, .001); T(!g.ca.includes(f) && g.soAn === 1);
  const h = sach(2), q = tha(h, 'bay', h.me.x - h.me.L * .3, h.me.y, {L: h.me.L * .7}); buoc(h, .001); T(h.ca.includes(q), 'con cỡ 0,7 lần mình nằm ở đuôi thì chưa nuốt');
});
test('Chạm thân hay đuôi cá dữ mà không trúng miệng thì KHÔNG mất tim', () => {
  for (const k of ['vang', 'chinh', 'nhong', 'map']) {
    for (const lech of [-.3, 0, .28]) { const g = sach(1), f = tha(g, k, 0, 0, {m: 'nghi', mt: 99});
      for (let i = 0; i < 60; i++) { g.me.mien = 0; Object.assign(f, {x: g.me.x - f.L * lech, y: g.me.y, vx: 0, vy: 0, m: 'nghi', mt: 99, dir: 1, n: 0}); buoc(g); } T.strictEqual(g.tim, V.TIM, k + ' đang nghỉ, đè thân lên mình'); }
    for (const [ten, lech] of [['thân', 0], ['đuôi', .3]]) { const g = sach(1); tha(g, k, g.me.x + V.CA[k].L[0] * lech, g.me.y, {m: 'lao', mt: .26, ax: 1, ay: 0}); chay(g, .26); T.strictEqual(g.tim, V.TIM, k + ' lao ra xa, mình ở ' + ten + ' nó'); }
  }
});
test('Cú lao trúng miệng mất đúng 1 tim, văng 5 mảnh, được miễn đòn', () => {
  for (const k of ['vang', 'chinh', 'nhong', 'map']) {
    const g = sach(bacDu(k)); g.no = 20;
    const lao = () => tha(g, k, g.me.x - V.CA[k].L[0] * .4 - g.me.L * .42 - 30, g.me.y, {m: 'lao', mt: .26, ax: 1, ay: 0});
    lao(); chay(g, .3); T.strictEqual(g.tim, V.TIM - 1, k); T.strictEqual(g.manh.length, 5, k + ': số mảnh'); T.strictEqual(e(g, 'dop'), 1); T(g.me.mien > 1, k + ': miễn đòn còn ' + g.me.mien); T(g.no < 20);
    g.ca = []; g.me.vx = g.me.vy = 0; lao(); chay(g, .3); T.strictEqual(g.tim, V.TIM - 1, k + ': đang miễn đòn mà vẫn mất tim');
  }
});
test('Cá dữ luôn há miệng ít nhất 0,45 giây rồi mới lao', () => {
  for (const k of ['vang', 'chinh', 'nhong', 'map']) for (const dt of [1 / 60, 1 / 30, 1 / 20]) {
    const g = sach(bacDu(k)); tha(g, k, g.me.x - 220, g.me.y); let ha = -1, lao = -1;
    chay(g, 12, g => { if (lao < 0) { if (ha < 0 && e(g, 'haMieng')) ha = g.t; if (e(g, 'lao')) lao = g.t; } g.ev = []; }, null, dt);
    T(ha >= 0 && lao >= 0, k + ': không thấy há/lao'); T(lao - ha >= .45 - 1e-9, k + ' dt=' + dt.toFixed(3) + ': há có ' + (lao - ha).toFixed(3) + ' giây');
  }
});
test('Hết tim thì thua; thua rồi step không làm gì', () => {
  const g = sach(1); g.tim = 1; tha(g, 'vang', g.me.x - 90, g.me.y, {m: 'lao', mt: .26, ax: 1, ay: 0}); chay(g, .3); T.strictEqual(g.st, 'thua'); T.strictEqual(g.tim, 0); T.strictEqual(g.vi, 'vang'); T.strictEqual(e(g, 'thua'), 1); T.strictEqual(g.manh.length, 0);
  const a = JSON.stringify(g); V.step(g, DT, {x: 1, y: 0}); T.strictEqual(V.luot(g, 1, 0), false); T.strictEqual(JSON.stringify(g), a);
});

/* ---------- bậc và loài ---------- */
test("Đầy bậc thì st='loai', ván đứng yên; loài lạ bị từ chối; chọn đúng đi hết 6 bậc", () => {
  const g = sach(1), chon = ['neon', 'angel', 'discus', 'nhong'];
  for (let b = 1; b <= 4; b++) {
    g.tim = 2; g.thaT = g.cuonT = 1e9; g.no = V.canCua(g); buoc(g); T.strictEqual(g.st, 'loai', 'bậc ' + b); T.deepStrictEqual(g.chon, [['neon', 'goldfish'], ['betta', 'angel'], ['koi', 'discus'], ['arowana', 'nhong']][b - 1]);
    const a = JSON.stringify(g); for (let i = 0; i < 30; i++) V.step(g, DT, {x: 1, y: 1}); V.luot(g, 1, 0); T.strictEqual(JSON.stringify(g), a, 'đang chọn loài mà ván vẫn đổi');
    for (const k of ['guppy', 'map', '', undefined, b === 1 ? 'betta' : 'neon']) T.strictEqual(V.chonLoai(g, k), false, 'loài ' + k); T.strictEqual(JSON.stringify(g), a);
    T.strictEqual(V.chonLoai(g, chon[b - 1]), true); T.deepStrictEqual([g.st, g.bac, g.loai, g.no, g.tim], ['play', b + 1, chon[b - 1], 0, 3]); T(g.me.mien >= 2);
  }
  T.deepStrictEqual(g.qua, ['guppy', ...chon]); for (const k of g.qua) T(V.co(g, k)); T(!V.co(g, 'betta'));
  g.tim = 1; g.no = V.canCua(g); buoc(g); T.deepStrictEqual([g.st, g.bac, g.vua, g.loai, g.tim], ['play', 6, 1, 'map', 4]); T.strictEqual(e(g, 'vua'), 1); T(g.me.mien >= 3);
  const b = g.ca.find(f => f.k === 'vuc'); T(b && b.mau === 3, 'phải có Chúa vực'); T(!V.anDuoc(g, b)); T(V.anDuoc(g, {k: 'map', L: 300}), 'cá mập thường lúc này là mồi');
});
test('Đủ mồi tính theo canCua(g); thân lớn dần theo g.no', () => {
  for (let b = 1; b <= 5; b++) { const g = sach(b); T.strictEqual(V.canCua(g), V.BAC[b].can); g.no = V.canCua(g) - 1; buoc(g); T.strictEqual(g.st, 'play'); T.strictEqual(g.bac, b);
    g.no = V.canCua(g) * .5; chay(g, 3); T(Math.abs(g.me.L - (V.BAC[b].L0 + V.BAC[b].L1) / 2) < 1, 'bậc ' + b + ' dài ' + g.me.L); }
});
test('Neon: ba cá con tự ăn mồi; lên bậc cao thì cá con lớn theo', () => {
  const dung = (loai, b, k, lui) => { const g = sach(b, loai); for (const dy of [-50, 0, 50]) tha(g, k, g.me.x - lui, g.me.y + dy); let boi = 0; chay(g, 6, g => { boi += g.ev.filter(x => x.e === 'an' && x.boi).length; g.ev = []; }); return {g, boi}; };
  const a = dung('neon', 2, 'tep', 165); T.strictEqual(a.g.ban.length, 3); T(a.boi >= 2, 'cá con ăn được ' + a.boi); const b = dung('guppy', 2, 'tep', 165); T.strictEqual(b.g.ban.length, 0); T.strictEqual(b.boi, 0);
  const c = dung('neon', 5, 'bay', 400); T.strictEqual(c.g.ban.length, 3); T(c.g.ban[0].L > 60); T(c.boi >= 2, 'bậc 5 cá con ăn cá bảy màu: ' + c.boi);
});
test('Cá Vàng: hút mồi nhỏ trước mặt', () => {
  const dung = loai => { const g = sach(2, loai), p = V.mieng(g.me); tha(g, 'tep', p.x + 50, p.y + 20); chay(g, .8); return g; };
  T.strictEqual(dung('goldfish').soAn, 1, 'cá vàng phải hút được'); T.strictEqual(dung('guppy').soAn, 0, 'không phải cá vàng thì mồi bỏ chạy');
});
test('Betta: lướt nuốt được cá bằng cỡ và làm choáng cá dữ', () => {
  const g = sach(3, 'betta'), f = oMieng(g, 'dia', {L: g.me.L}); buoc(g, .001); T(g.ca.includes(f), 'chưa lướt thì không nuốt'); T(V.luot(g, 1, 0)); buoc(g, .001); T(!g.ca.includes(f) && g.soAn === 1, 'lướt phải nuốt cá bằng cỡ');
  const c = sach(3), q = oMieng(c, 'dia', {L: c.me.L}); V.luot(c, 1, 0); buoc(c, .001); T(c.ca.includes(q), 'loài khác lướt không nuốt cá bằng cỡ');
  const h = sach(3, 'betta'), d = oMieng(h, 'nhong'); T(V.doa(h, d)); V.luot(h, 1, 0); buoc(h, .001); T.strictEqual(d.m, 'choang'); T.strictEqual(e(h, 'choang'), 1); h.ev = []; chay(h, 1.2); T.strictEqual(d.m, 'choang'); T.strictEqual(h.tim, V.TIM); T.strictEqual(e(h, 'haMieng') + e(h, 'lao'), 0, 'đang choáng mà vẫn há, lao');
});
test('Thiên Thần: nấp trong rong thì không bị săn', () => {
  const dung = (loai, rong) => { const g = sach(3, loai); if (rong) g.rong = [{x: g.me.x, y: g.me.y, r: 120}]; tha(g, 'nhong', g.me.x - 300, g.me.y); tha(g, 'nhong', g.me.x + 280, g.me.y + 60); chay(g, 6); return g; };
  const a = dung('angel', true); T.strictEqual(e(a, 'haMieng'), 0); T.strictEqual(a.tim, V.TIM); T(V.nap(a));
  T(e(dung('angel', false), 'haMieng') > 0, 'ra khỏi rong phải bị săn'); T(e(dung('betta', true), 'haMieng') > 0, 'loài khác nấp rong vẫn bị săn');
});
test('Koi: chuỗi giữ lâu gấp đôi', () => {
  const dung = loai => { const g = sach(4, loai); oMieng(g, 'tep'); buoc(g, .001); chay(g, 2.4); const giua = g.chuoi; chay(g, 1); return [giua, g.chuoi]; };
  T.deepStrictEqual(dung('koi'), [1, 0]); T.deepStrictEqual(dung('guppy'), [0, 0]);
});
test('Cá Đĩa: mỗi 20 chuỗi hồi 1 tim, không quá số tim tối đa', () => {
  const dung = (loai, chuoi, tim, o) => { const g = sach(4, loai, o); g.chuoi = chuoi; g.chuoiT = 1; g.tim = tim; oMieng(g, 'tep'); buoc(g, .001); return g; };
  const a = dung('discus', 19, 2); T.strictEqual(a.tim, 3); T.strictEqual(e(a, 'hoiTim'), 1); T.strictEqual(dung('discus', 39, 1).tim, 2); T.strictEqual(dung('discus', 18, 2).tim, 2); T.strictEqual(dung('discus', 19, 3).tim, 3); T.strictEqual(dung('guppy', 19, 2).tim, 2);
  T.strictEqual(dung('discus', 19, 1, {che: 'ngay', luat: 'mot'}).tim, 1);
});
test('Cá Rồng: lướt lâu hơn 1,6 lần nên đi xa hơn', () => {
  const dung = loai => { const g = sach(5, loai), x = g.me.x; V.luot(g, 1, 0); const dai = g.me.luot; chay(g, .45, null, null, 1 / 120); return {dai, xa: g.me.x - x}; };
  const a = dung('arowana'), b = dung('guppy'); T(Math.abs(a.dai / b.dai - 1.6) < 1e-9, 'tỉ lệ ' + a.dai / b.dai); T(a.xa > b.xa * 1.05, 'xa ' + a.xa.toFixed(0) + ' so với ' + b.xa.toFixed(0));
});
test('Cá Nhồng: lướt thì miệng rộng gấp đôi', () => {
  const dung = (loai, luot) => { const g = sach(5, loai), p = V.mieng(g.me); tha(g, 'tep', p.x, p.y + g.me.L * .3); if (luot) V.luot(g, 1, 0); buoc(g, .001); return g.soAn; };
  T.strictEqual(dung('nhong', true), 1); T.strictEqual(dung('nhong', false), 0); T.strictEqual(dung('guppy', true), 0);
});
test('Cuồng ăn: đầy thanh thì 6 giây nuốt được con lớn hơn, trừ cá mập', () => {
  const g = sach(2); g.cuong = .999; oMieng(g, 'tep'); buoc(g, .001); T.strictEqual(e(g, 'cuong'), 1); T(g.cuongT > V.CUONG_T - .1);
  const to = oMieng(g, 'dia'); T(V.anDuoc(g, to)); buoc(g, .001); T(!g.ca.includes(to), 'đang Cuồng ăn phải nuốt được cá đĩa'); T(!V.anDuoc(g, {k: 'map', L: 20}), 'cá mập không nuốt được'); g.ca = [];
  chay(g, V.CUONG_T - .2); T(g.cuongT > 0); chay(g, .4); T.strictEqual(g.cuongT, 0); T.strictEqual(e(g, 'hetCuong'), 1); T(!V.anDuoc(g, {k: 'dia', L: 94})); T(g.me.mien > 0);
});

/* ---------- mảnh mồi, điểm, cách cá dữ săn ---------- */
/* cú lao trúng miệng từ bên trái; chạy tới đúng bước trúng thì dừng */
const bjDop = (g, k = 'chinh') => { tha(g, k, g.me.x - V.CA[k].L[0] * .4 - g.me.L * .42 - 30, g.me.y, {m: 'lao', mt: .26, ax: 1, ay: 0}); for (let i = 0; i < 12 && !e(g, 'dop'); i++) buoc(g); T.strictEqual(e(g, 'dop'), 1, 'không trúng'); };
test('Bị đớp: rơi 20% lượng mồi của bậc (không quá số đang có) thành 5 mảnh, mất chuỗi, thanh Cuồng ăn còn nửa', () => {
  for (const [no, mat] of [[200, V.BAC[2].can * .2], [10, 10]]) {
    const g = sach(2); Object.assign(g, {no, chuoi: 7, chuoiT: 9, cuong: .6}); bjDop(g);
    T(Math.abs(g.no - (no - mat)) < 1e-9, 'còn ' + g.no); T.deepStrictEqual([g.chuoi, g.cuong], [0, .3]); T.strictEqual(g.manh.length, 5); for (const q of g.manh) T(Math.abs(q.v - mat * .16) < 1e-9, 'mảnh đáng ' + q.v);
  }
});
test('Mảnh mồi: 0,6 giây đầu chưa nhặt được, sau đó nhặt lại được; quá 5,5 giây thì tan', () => {
  const manh = (g, dx) => g.manh.push({x: g.me.x + dx, y: g.me.y, vx: 0, vy: 0, t: 5.5, v: 7});
  const g = sach(2); manh(g, 0); chay(g, .5); T.deepStrictEqual([g.no, g.manh.length], [0, 1]); chay(g, .2); T.deepStrictEqual([g.no, g.manh.length, e(g, 'manh')], [7, 0, 1]);
  const h = sach(2); manh(h, 500); chay(h, 5.3); T.strictEqual(h.manh.length, 1); chay(h, .4); T.deepStrictEqual([h.no, h.manh.length], [0, 0]);
});
test('Điểm một miếng: chuỗi thêm 10% mỗi nấc (kịch ở 21), Cuồng ăn gấp đôi, tầng sâu đáng hơn', () => {
  const diem = (chuoi, o, y = 900) => { const g = sach(2); Object.assign(g, {chuoi, chuoiT: 1}, o); g.me.y = y; datCam(g, g.z); oMieng(g, 'tep'); buoc(g, .001); return g.diem; };
  T.deepStrictEqual([diem(0), diem(10), diem(20), diem(50), diem(10, {cuongT: 5})], [10, 20, 30, 30, 40]);
  T.deepStrictEqual([diem(0, {}, 2000), diem(0, {}, 3400), diem(0, {}, 4800)], [12, 13, 15]);      // tầng 2, 3, 4 (làm tròn từ 11,5 · 13 · 14,5)
});
test('Mồi ngắn dưới 0,2 lần mình chỉ tính 40% vào thanh Lớn', () => {
  const no = b => { const g = sach(b); oMieng(g, 'tep'); buoc(g, .001); return g.no; };
  T.strictEqual(no(1), V.CA.tep.v); T(Math.abs(no(3) - V.CA.tep.v * .4) < 1e-9, 'bậc 3 được ' + no(3));
});
test('Cá dữ đuổi quá 7 giây không tới được thì bỏ cuộc, nghỉ', () => {
  const g = sach(1), f = tha(g, 'vang', g.me.x - 200, g.me.y), giu = () => Object.assign(f, {x: g.me.x - 200, y: g.me.y});
  chay(g, 6.5, giu); T.strictEqual(f.m, 'san'); chay(g, 1, giu); T.strictEqual(f.m, 'nghi'); T.strictEqual(e(g, 'haMieng'), 0); T.strictEqual(e(g, 'lao'), 0);
});
test('Nhiều nhất hai con săn cùng lúc, hai con gần nhất', () => {
  const g = sach(3), ds = [[-400, 0], [420, 0], [0, -450], [0, 480]].map(([dx, dy]) => tha(g, 'nhong', g.me.x + dx, g.me.y + dy)); buoc(g);
  T.deepStrictEqual(ds.map(f => f.m === 'san'), [true, true, false, false]);
});
test('Đang còn miễn đòn hơn 1 giây thì cá dữ chưa săn', () => {
  const g = sach(3), f = tha(g, 'nhong', g.me.x - 400, g.me.y); g.me.mien = 2; chay(g, .9); T.strictEqual(f.m, 'di'); chay(g, .3); T.strictEqual(f.m, 'san');
});
test('Cuồng ăn vừa bùng lên: cá dữ thành mồi thôi há miệng ngay, cá mập thì không thôi', () => {
  const g = sach(2); g.cuong = .999; const a = tha(g, 'vang', g.me.x + 300, g.me.y, {m: 'ha', mt: .5, ax: -1, ay: 0}), b = tha(g, 'map', g.me.x - 500, g.me.y, {m: 'ha', mt: .5, ax: 1, ay: 0}); oMieng(g, 'tep');
  buoc(g, .001); T.strictEqual(e(g, 'cuong'), 1); T.deepStrictEqual([a.m, b.m], ['di', 'ha']);
});
test('Lướt không kéo tay thì phóng theo hướng mũi', () => {
  for (const dir of [1, -1]) { const g = sach(2), x = g.me.x; g.me.dir = dir; T(V.luot(g, 0, 0)); chay(g, .2); T((g.me.x - x) * dir > 30, 'hướng ' + dir + ' đi được ' + (g.me.x - x).toFixed(0)); }
});
test('Hóa Vua: cá mập thành mồi, ăn không tính vào thanh Lớn hay Cuồng ăn', () => {
  const {g} = deVua(); oMieng(g, 'map'); buoc(g, .001); T.deepStrictEqual([g.soAn, g.no, g.cuong], [1, 0, 0]); T(g.diem > 0);
});

/* ---------- Chúa vực ---------- */
test('Chúa vực: điểm 1500 mỗi lần cắn, hạ được thêm 6000 và 1500 mỗi tim còn lại', () => {
  const {g, b} = deVua(); g.tim = 1; const d = [];
  for (let i = 0; i < 3; i++) { const truoc = g.diem; Object.assign(b, {m: 'met', mt: 9}); can(g, b); d.push(g.diem - truoc); }
  T.deepStrictEqual(d, [1500, 1500, 1500 + 6000 + g.tim * 1500]); T.strictEqual(g.tim, 3);
});
test('Chúa vực: chỉ cắn được đuôi lúc nó mệt; cắn lúc khác hay cắn vào thân thì không', () => {
  for (const m of ['di', 'den', 'ha', 'lao', 'giat']) { const {g, b} = deVua(); Object.assign(b, {m, mt: 9, ax: -1, ay: 0}); can(g, b); T.strictEqual(b.mau, 3, 'cắn đuôi lúc ' + m); }
  for (const lech of [0, .2, .4, -.1]) { const {g, b} = deVua(); Object.assign(b, {m: 'met', mt: 9}); miengToi(g, {x: b.x + b.L * lech, y: b.y}); buoc(g, .001); T.strictEqual(b.mau, 3, 'cắn thân ở ' + lech); T.strictEqual(g.tim, V.TIM); }
  const {g, b} = deVua(); Object.assign(b, {m: 'met', mt: 9}); can(g, b); T.strictEqual(b.mau, 2); T.strictEqual(b.m, 'giat'); T.strictEqual(e(g, 'canVuc'), 1); T(g.me.mien >= 1.1);
  can(g, b); T.strictEqual(b.mau, 2, 'đang giật thì không cắn tiếp');
});
test('Chúa vực: cắn trúng hồi một tim, không quá số tim tối đa', () => {
  for (const [tim, sau] of [[1, 2], [3, 4], [4, 4]]) { const {g, b} = deVua(); g.tim = tim; Object.assign(b, {m: 'met', mt: 9}); can(g, b); T.strictEqual(g.tim, sau, 'đang ' + tim + ' tim'); T.strictEqual(e(g, 'hoiTim'), sau - tim); }
  const {g, b} = deVua(); g.luat = 'mot'; g.tim = 1; Object.assign(b, {m: 'met', mt: 9}); can(g, b); T.strictEqual(g.tim, 1);
});
test("Chúa vực: cắn đuôi ba lần thì g.st='thang'", () => {
  const {g, b} = deVua(); for (let i = 0; i < 3; i++) { Object.assign(b, {m: 'met', mt: 9}); can(g, b); T.strictEqual(b.mau, 2 - i); T.strictEqual(g.st, i < 2 ? 'play' : 'thang'); }
  T.strictEqual(e(g, 'thang'), 1); T.strictEqual(e(g, 'canVuc'), 3); const a = JSON.stringify(g); V.step(g, DT, {x: 1, y: 0}); T.strictEqual(JSON.stringify(g), a);
});
test('Cỡ cá trên màn: bậc sau luôn to hơn bậc trước, Vua là lúc to nhất', () => {
  const vao = V.BAC.slice(1).map(b => b.L0 * b.z / 450), day = V.BAC.slice(1).map(b => b.L1 * b.z / 450);
  for (let i = 1; i < 6; i++) { T(vao[i] > vao[i - 1], 'vào bậc ' + (i + 1)); T(day[i] > day[i - 1], 'đầy bậc ' + (i + 1)); }
  T(day[5] > .3 && day[5] < .36);
});
test('Công bằng: miệng ở ngoài màn thì không lao; vừa lộ ra thì phải thấy 0,4 giây rồi mới lao', () => {
  const {g, b} = deVua(); Object.assign(b, {x: g.cam.x + 225 / g.z + 500, m: 'ha', mt: .05, ax: -1, ay: 0, dir: -1, lao: 1}); g.ev = []; for (let i = 0; i < 12; i++) V.step(g, DT, {x: 0, y: 0}); T.strictEqual(e(g, 'lao'), 0); T.notStrictEqual(b.m, 'lao');
  const q = deVua(); Object.assign(q.b, {x: q.g.me.x + 480, m: 'ha', mt: .02, ax: -1, ay: 0, dir: -1, lao: 1, thay: 0}); const t0 = q.g.t; q.g.ev = []; for (let i = 0; i < 90 && !e(q.g, 'lao'); i++) V.step(q.g, DT, {x: 0, y: 0}); T(e(q.g, 'lao') === 1 && q.g.t - t0 >= .39, 'lao sau ' + (q.g.t - t0).toFixed(2));
});
test('Chúa vực: đèn mồi 1,25 giây rồi há, lao một nhát (từ sau lần cắn đầu là hai), sau đó mệt', () => {
  for (const [mau, nhat] of [[3, 1], [2, 2], [1, 2]]) {
    const {g, b} = deVua(mau); Object.assign(g.me, {x: 800, y: 4600}); b.cho = 0; datCam(g, V.BAC[6].z); b.x = 1300;
    const moc = {}; let ha = 0, lao = 0, tHa = 0, xong1 = false;
    chay(g, 9, g => {
      if (e(g, 'den') && moc.den === undefined) moc.den = g.t; if (!xong1 && e(g, 'haMieng')) { ha++; tHa = g.t; if (moc.ha === undefined) moc.ha = g.t; } if (!xong1 && e(g, 'lao')) { lao++; T(g.t - tHa >= .45 - 1e-9, 'há có ' + (g.t - tHa).toFixed(3)); } if (e(g, 'met') && moc.met === undefined) { moc.met = g.t; xong1 = true; } g.ev = [];
      if (b.m === 'lao' && moc.met === undefined) { g.me.x = b.x - (b.ax || 0) * 200; g.me.y = b.y - (b.ay || 0) * 200; g.me.vx = g.me.vy = 0; }     // né ra sau lưng nó
    });
    T(moc.den !== undefined, 'mau ' + mau + ': không bật đèn mồi'); T(Math.abs(moc.ha - moc.den - 1.25) < .1, 'đèn mồi ' + (moc.ha - moc.den).toFixed(2) + ' giây');
    T.strictEqual(ha, nhat, 'mau ' + mau + ': số lần há'); T.strictEqual(lao, nhat); T(moc.met !== undefined, 'mau ' + mau + ': không mệt'); T(g.tim >= V.TIM, 'bị đớp');
  }
});
test('Chúa vực: đèn mồi hút mình lại, lướt thì không bị hút', () => {
  const dung = luot => { const {g, b} = deVua(); Object.assign(b, {m: 'den', mt: 1.25, dir: -1}); g.me.x = 800; const x = g.me.x; if (luot) V.luot(g, 0, 1); chay(g, .2); return g.me.x - x; };
  const hut = dung(false), luot = dung(true); T(hut > 50, 'bị hút ' + hut.toFixed(0)); T(Math.abs(luot) < 5, 'đang lướt mà vẫn bị hút ' + luot.toFixed(0));
});
test('Chúa vực: cú lao trúng mất 1 tim, không mất mồi, không văng mảnh', () => {
  const {g, b} = deVua(); Object.assign(b, {m: 'lao', mt: .26, ax: -1, ay: 0, dir: -1, lao: 1}); g.me.x = b.x - 600; chay(g, .3); T.strictEqual(g.tim, V.TIM - 1); T.strictEqual(e(g, 'dop'), 1); T.strictEqual(g.manh.length, 0); T.strictEqual(b.m, 'di'); T(g.me.mien > 1);
});
test('Chúa vực: người đứng chờ dưới đáy vẫn bị nó tấn công (không quá 20 giây một lần)', () => {
  const loi = [];
  for (const x of [400, 1100, 1800]) { const {g, b} = deVua(); g.me.x = x; datCam(g, V.BAC[6].z); Object.assign(b, {x: 1100, y: 4900, cho: 1.5}); let cu = 0, dai = 0, so = 0;
    for (let i = 0; i < 60 / DT; i++) { g.tim = 3; buoc(g); if (e(g, 'den')) { so++; cu = g.t; } dai = Math.max(dai, g.t - cu); g.ev = []; }
    if (dai > 20) loi.push('mình x=' + x + ': 60 giây có ' + so + ' lần đèn mồi, lâu nhất ' + dai.toFixed(0) + ' giây; cuối bài nó cách tâm khung theo chiều ngang ' + Math.abs(b.x - g.cam.x).toFixed(0) + ' (phải ≤ ' + (225 / g.z - 600 * .3 * .6).toFixed(0) + ' mới được đánh)'); }
  T(!loi.length, loi.join('; '));
});
test('Chúa vực không hiện ra trong khung nhìn, mình ở góc nào của biển cũng vậy', () => {
  const loi = [];
  for (const cao of [800, 900, 1060]) for (const x of [80, 400, 700, 1100, 1500, 1800, 2120]) for (const y of [60, 700, 1400, 2100, 2500, 2800, 3000, 3100, 3500, 4000, 4400, 5000, 5540]) {
    const g = sach(5, 'guppy', {cao}); Object.assign(g.me, {x, y}); datCam(g, V.BAC[5].z); g.no = V.canCua(g); buoc(g); const b = g.ca.find(f => f.k === 'vuc'); T(b, 'không có Chúa vực ở ' + x + ',' + y);
    let h = lo(g, b); datCam(g, V.BAC[6].z); h = h || lo(g, b);          // cả lúc camera đã lùi hết
    if (h || ngoai(b)) loi.push('cao ' + cao + ' mình ' + x + ',' + y + ' → vực ' + b.x.toFixed(0) + ',' + b.y.toFixed(0));
  }
  T(!loi.length, loi.length + ' chỗ, ví dụ ' + loi.slice(0, 4).join('; '));
});

/* ---------- ba chế độ, bốn luật ngày ---------- */
test('Chế độ ngôi: bắt đầu bậc 1, không đồng hồ', () => { const g = van(); T.deepStrictEqual([g.che, g.luat, g.bac, g.han, g.tim], ['ngoi', '', 1, 0, 3]); });
test('Cuồng ăn 90 giây: bắt đầu bậc 2, bị đớp trừ 5 giây thay vì tim', () => {
  for (let s = 1; s <= 8; s++) { const g = van({seed: s, che: 'cuong'}); T.deepStrictEqual([g.bac, g.han, g.tim, g.qua.length], [2, V.GIO_CUONG, 3, 2]); T(['neon', 'goldfish'].includes(g.loai) && g.qua[1] === g.loai); T(Math.abs(g.me.L - V.BAC[2].L0) < 1e-9); }
  const g = sach(2, 'guppy', {che: 'cuong'}); T(Math.abs(V.canCua(g) - V.BAC[2].can * .45) < 1e-9);
  tha(g, 'chinh', g.me.x - 90 - g.me.L, g.me.y, {m: 'lao', mt: .26, ax: 1, ay: 0}); chay(g, .3); T.strictEqual(e(g, 'dop'), 1); T.strictEqual(g.tim, 3); T(Math.abs(g.han - (90 - .3 - 5)) < .1, 'còn ' + g.han);
});
test("Cuồng ăn 90 giây: hết giờ là st='thang'; không lên bậc 6; thanh cuồng đầy nhanh hơn", () => {
  const g = van({che: 'cuong'}); let t = 0; while (g.st !== 'thang' && t < 100) { if (g.st === 'loai') V.chonLoai(g, g.chon[0]); g.me.mien = 9; V.step(g, DT); t += DT; } T(Math.abs(g.t - 90) < .1, 't=' + g.t); T.strictEqual(g.han, 0); T.strictEqual(e(g, 'hetGio'), 1); const a = JSON.stringify(g); V.step(g, DT); T.strictEqual(JSON.stringify(g), a);
  const h = sach(5, 'nhong', {che: 'cuong'}); h.no = V.canCua(h) * 3; chay(h, 1); T.deepStrictEqual([h.st, h.bac, h.vua], ['play', 5, 0]); T(!h.ca.some(f => f.k === 'vuc')); T(Math.abs(h.no - V.canCua(h)) < 1e-9);
  const thanh = o => { const q = sach(2, 'guppy', o); oMieng(q, 'tep'); buoc(q, .001); return q.cuong; }; T(Math.abs(thanh({che: 'cuong'}) / thanh() - 2.2) < 1e-9);
});
test('Cuồng ăn 90 giây: bị đớp lúc còn dưới 5 giây thì đồng hồ không âm, ván xong ở bước sau', () => {
  const g = sach(2, 'guppy', {che: 'cuong'}); g.han = 3; bjDop(g); T.strictEqual(g.han, .01); buoc(g); T.deepStrictEqual([g.st, g.han, g.tim, e(g, 'hetGio')], ['thang', 0, 3, 1]);
});
test('Thử thách ngày: kỷ lục tính riêng từng ngày', () => {
  const s = V.docLuu(), ghi = (diem, d) => { const r = V.ghi(s, {che: 'ngay', st: 'thua', bac: 1, diem, t: 60}, d); return [r.kyLuc, r.best]; };
  T.deepStrictEqual([ghi(500, 'a'), ghi(300, 'a'), ghi(100, 'b')], [[true, 500], [false, 500], [true, 100]]); T.strictEqual(s.best, 0);
});
test('Thử thách ngày: ngayCua trả {seed, luat}, cùng ngày thì như nhau, bốn ngày liền đủ bốn luật', () => {
  const a = V.ngayCua('2026-12-23'); T.deepStrictEqual(a, V.ngayCua('2026-12-23')); T(Number.isInteger(a.seed) && a.seed > 0 && V.LUAT.includes(a.luat));
  const hat = d => V.ngayCua(new Date(Date.UTC(2026, 11, 23 + d)).toISOString().slice(0, 10)), ds = [0, 1, 2, 3].map(hat); T.strictEqual(new Set(ds.map(x => x.luat)).size, 4);
  let trung = 0; for (let d = 9; d < 9 + 365; d++) if (hat(d).seed === hat(d + 1).seed) trung++;
  T(!trung && new Set(ds.map(x => x.seed)).size === 4, 'hạt giống 23–26/12/2026: ' + ds.map(x => x.seed).join(', ') + '; năm 2027 có ' + trung + '/365 ngày trùng hạt giống với hôm sau');
  const mo = () => V.moVan(Object.assign({che: 'ngay'}, V.ngayCua('2026-12-23'))); T.deepStrictEqual(mo(), mo()); T.strictEqual(mo().luat, a.luat); T.strictEqual(van({che: 'ngoi', luat: 'mot'}).luat, '');
});
test("Luật 'mot': một tim (chọn loài hay hóa Vua cũng không thêm), điểm gấp đôi", () => {
  const o = {che: 'ngay', luat: 'mot'}, g = sach(1, 'guppy', o); T.strictEqual(g.tim, 1); g.no = V.canCua(g); buoc(g); T(V.chonLoai(g, 'neon')); T.strictEqual(g.tim, 1);
  const h = sach(5, 'guppy', o); h.no = V.canCua(h); buoc(h); T.deepStrictEqual([h.vua, h.tim], [1, 1]);
  const diem = o => { const q = sach(2, 'guppy', o); oMieng(q, 'tep'); buoc(q, .001); return q.diem; }; T.strictEqual(diem(o), diem() * 2);
  const k = sach(1, 'guppy', o); tha(k, 'vang', k.me.x - 90, k.me.y, {m: 'lao', mt: .26, ax: 1, ay: 0}); chay(k, .3); T.strictEqual(k.st, 'thua');
});
test("Luật 'doi': nhiều cá dữ hơn và đàn cuộn đến dày hơn", () => {
  const dem = luat => { let so = 0; for (let s = 1; s <= 10; s++) { const g = van({seed: s, che: 'ngay', luat}); g.bac = 3; g.me.L = 90; for (let i = 0; i < 25 / DT; i++) { g.me.mien = 9; g.no = 0; V.step(g, DT); } so += g.ca.filter(f => V.CA[f.k].du).length; } return so; };
  const doi = dem('doi'), lau = dem('lau'); T(doi > lau, 'cá dữ: doi ' + doi + ', lau ' + lau);
  for (const [luat, a, b] of [['doi', 24 * .45, 32 * .45], ['lau', 24, 32]]) { const g = van({che: 'ngay', luat}); let hen = 0; g.cuonT = 0; for (let i = 0; i < 60 && !hen; i++) { g.me.mien = 9; V.step(g, DT); if (e(g, 'cuonDan')) hen = g.cuonT; g.ev = []; } T(hen >= a - .01 && hen <= b + .01, luat + ': hẹn đàn sau ' + hen.toFixed(1)); }
});
test("Luật 'nhanh': đủ mồi ×1,2, lướt hồi nhanh gấp đôi", () => {
  const g = sach(2, 'guppy', {che: 'ngay', luat: 'nhanh'}); T(Math.abs(V.canCua(g) - V.BAC[2].can * 1.2) < 1e-9); T(Math.abs(V.luotHoi(g) - V.LUOT_HOI * .5) < 1e-9); V.luot(g, 1, 0); chay(g, .6); T(V.luot(g, 1, 0), 'phải lướt lại được'); const h = sach(2); V.luot(h, 1, 0); chay(h, .6); T(!V.luot(h, 1, 0));
});
test("Luật 'lau': Cuồng ăn dài 10 giây, thanh đầy chậm hơn", () => {
  const o = {che: 'ngay', luat: 'lau'}, g = sach(2, 'guppy', o); g.cuong = .999; oMieng(g, 'tep'); buoc(g, .001); T(g.cuongT > 9.9); chay(g, 9.5); T(g.cuongT > 0); chay(g, 1); T.strictEqual(g.cuongT, 0);
  const thanh = o => { const q = sach(2, 'guppy', o); oMieng(q, 'tep'); buoc(q, .001); return q.cuong; }; T(Math.abs(thanh(o) / thanh() - .8) < 1e-9);
});

/* ---------- Vàng ---------- */
const xong = o => Object.assign({che: 'ngoi', st: 'thua', bac: 1, diem: 100, t: 60}, o);
test('docLuu chịu được dữ liệu rác', () => {
  const rac = [undefined, null, 0, 1, 'x', true, [], [1, 2], {}, {best: -5, thang: 'abc', gold: NaN, day: 5, ngay: 7, goldToday: -1}, {ngay: {d: 1, best: -1, moc: 999}}, {best: '12.9', van: {}, nhanh: [], ngay: null}, JSON.parse('{"best":1e999,"gold":1e999,"goldToday":1e999,"ngay":{"moc":1e999,"best":-1e999}}')];
  const loi = [];
  for (const r of rac) { const s = V.docLuu(r), so = [s.best, s.bestC, s.thang, s.van, s.nhanh, s.goldToday, s.gold, s.ngay.best, s.ngay.moc];
    if (!so.every(v => Number.isInteger(v) && v >= 0) || typeof s.day !== 'string' || typeof s.ngay.d !== 'string' || s.ngay.moc > 7) loi.push(JSON.stringify(r) + ' (đọc ra ' + so.join(',') + ')');
    const q = V.ghi(s, xong({st: 'thang', bac: 6}), '2026-12-23'); if (!(q.vang >= 0 && q.vang <= V.TRAN)) loi.push('ghi sau rác: ' + q.vang); }
  T(!loi.length, loi.join('; '));
});
test('Vàng: theo bậc khi thua, thắng 7; Cuồng ăn theo mốc điểm', () => {
  for (let b = 1; b <= 6; b++) T.strictEqual(V.ghi(V.docLuu(), xong({bac: b}), 'a').vang, V.VANG_BAC[b], 'bậc ' + b);
  const s = V.docLuu(), r = V.ghi(s, xong({st: 'thang', bac: 6, diem: 900, t: 200.7}), 'a'); T.deepStrictEqual([r.vang, r.kyLuc, r.best, s.thang, s.nhanh, s.van, s.gold], [V.VANG_THANG, true, 900, 1, 200, 1, 7]);
  V.ghi(s, xong({st: 'thang', bac: 6, t: 300}), 'a'); T.strictEqual(s.nhanh, 200); T.strictEqual(s.best, 900);
  const [m1, m2, m3] = V.MOC_CUONG; T(m1 > 0 && m2 > m1 && m3 > m2);
  for (const [diem, vang] of [[0, 0], [m1 - 1, 0], [m1, 1], [m2, 2], [m3, 3], [1e8, 3]]) { const c = V.docLuu(); T.strictEqual(V.ghi(c, xong({che: 'cuong', st: 'thang', bac: 5, diem}), 'a').vang, vang, 'điểm ' + diem); T.deepStrictEqual([c.thang, c.bestC, c.best, c.nhanh], [0, diem, 0, 0]); }
});
test('Vàng: trần 60 mỗi ngày, sang ngày mới thì tính lại', () => {
  const s = V.docLuu(); let tong = 0; for (let i = 0; i < 12; i++) tong += V.ghi(s, xong({st: 'thang', bac: 6}), '2026-12-23').vang; T.strictEqual(tong, V.TRAN); T.strictEqual(V.TRAN, 60); T.strictEqual(s.goldToday, 60);
  const r = V.ghi(s, xong({st: 'thang', bac: 6}), '2026-12-23'); T.deepStrictEqual([r.vang, r.muc, r.tran], [0, 7, true]);
  const q = V.ghi(V.docLuu(JSON.parse(JSON.stringify(s))), xong({st: 'thang', bac: 6}), '2026-12-24'); T.deepStrictEqual([q.vang, q.tran], [7, false]); V.ghi(s, xong({bac: 3}), '2026-12-24'); T.deepStrictEqual([s.goldToday, s.gold, s.day], [1, 61, '2026-12-24']);
});
test('Vàng: mỗi mốc Thử thách ngày chỉ trả một lần trong ngày', () => {
  const s = V.docLuu(), g = o => xong(Object.assign({che: 'ngay'}, o)), tra = (o, d) => V.ghi(s, g(o), d).vang;
  T.deepStrictEqual([V.mocNgay(g({bac: 2})), V.mocNgay(g({bac: 3})), V.mocNgay(g({bac: 5})), V.mocNgay(g({bac: 6, st: 'thang'}))], [0, 1, 3, 7]);
  T.strictEqual(tra({bac: 2}, 'a'), 0); T.strictEqual(tra({bac: 3}, 'a'), 3); T.strictEqual(tra({bac: 4}, 'a'), 0); T.strictEqual(tra({bac: 6, st: 'thang'}, 'a'), 9); T.strictEqual(tra({bac: 6, st: 'thang'}, 'a'), 0); T.strictEqual(tra({bac: 6, st: 'thang'}, 'b'), 12); T.strictEqual(s.gold, 24);
  const k = V.docLuu(JSON.parse(JSON.stringify(s))); T.strictEqual(V.ghi(k, g({bac: 6, st: 'thang'}), 'b').vang, 0, 'đọc lại từ JSON vẫn nhớ mốc');
});

/* ---------- chạy dài ---------- */
test('Đứng im 60 giây vẫn có mồi quanh mình', () => {
  const loi = [];
  for (let s = 1; s <= 12; s++) { const g = van({seed: s}); let trong = 0, dai = 0;
    for (let i = 0; i < 60 / DT; i++) { if (g.st === 'loai') V.chonLoai(g, g.chon[0]); g.me.mien = 9; V.step(g, DT); if (g.t < 3) continue; const vw = 225 / g.z, vh = g.cao / 2 / g.z;
      if (g.ca.some(f => V.anDuoc(g, f) && Math.abs(f.x - g.cam.x) < vw && Math.abs(f.y - g.cam.y) < vh)) trong = 0; else { trong += DT; dai = Math.max(dai, trong); } g.ev = []; }
    if (dai > 8) loi.push('hạt ' + s + ': ' + dai.toFixed(1) + ' giây màn hình không có mồi');
  }
  T(!loi.length, loi.join('; '));
});
/* một lượt chơi ngẫu nhiên dùng chung cho các bài dưới: 14 ván, 170 giây, đủ ba chế độ và bốn luật */
const D0 = {so: 0, tong: 0, lo: '', hong: '', ngoai: '', ha: '', nha: 0, bac: 0, vuc: new Set()};
try {
  for (let s = 1; s <= 14; s++) {
    const che = s <= 8 ? {} : s <= 12 ? {che: 'ngay', luat: V.LUAT[s - 9]} : {che: 'cuong'}, g = van(Object.assign({seed: s, cao: [800, 900, 1060][s % 3]}, che)), tay = tayBua(s), dau = {}, noi = () => 'hạt ' + s + ' t=' + g.t.toFixed(2) + ' ';
    for (let i = 0; i < 170 / DT && (g.st === 'play' || g.st === 'loai'); i++) {
      const id = g.id; g.ev = []; tay(g); D0.bac = Math.max(D0.bac, g.bac);
      if (i % 3 === 0 && !D0.hong) { const x = moiSo(g, 'g', []); if (x.length) D0.hong = noi() + x.join(', '); }
      if (!D0.ngoai) { const f = ngoai(g.me) ? g.me : ngoai(g.cam) ? g.cam : g.manh.find(ngoai) || g.ca.find(ngoai); if (f) D0.ngoai = noi() + (f === g.me ? 'mình' : f === g.cam ? 'camera' : f.k || 'mảnh') + ' x=' + f.x.toFixed(1) + ' y=' + f.y.toFixed(1); }
      for (const f of g.ca) {
        if (f.id >= id && g.t > 1) { D0.tong++; if (lo(g, f)) { D0.so++; if (!D0.lo) D0.lo = noi() + f.k + ' cách tâm khung ' + (f.x - g.cam.x).toFixed(0) + ', ' + (f.y - g.cam.y).toFixed(0) + ' (nửa khung ' + (225 / g.z).toFixed(0) + ' × ' + (g.cao / 2 / g.z).toFixed(0) + ')'; } }
        if (f.k === 'vuc') D0.vuc.add(f.m);
        if (f.m === 'ha') { if (dau[f.id] === undefined) dau[f.id] = g.t; } else if (dau[f.id] !== undefined) { if (f.m === 'lao') { D0.nha++; if (g.t - dau[f.id] < .45 - 1e-9 && !D0.ha) D0.ha = noi() + f.k + ' há ' + (g.t - dau[f.id]).toFixed(3); } delete dau[f.id]; }
      }
    }
  }
} catch (x) { D0.hong = 'chơi ngẫu nhiên bị lỗi: ' + x.stack; }
test('Chơi ngẫu nhiên đi đủ 6 bậc và gặp đủ các pha của Chúa vực', () => { T.strictEqual(D0.bac, 6); for (const m of ['di', 'den', 'ha', 'lao', 'met']) T(D0.vuc.has(m), 'chưa thấy pha ' + m); });
test('Chơi ngẫu nhiên: mọi cú lao đều sau khi há ít nhất 0,45 giây', () => { T(D0.nha > 30, 'mới ' + D0.nha + ' cú'); T(!D0.ha, D0.ha); });
test('Chơi ngẫu nhiên: không lỗi, không NaN', () => T(!D0.hong, D0.hong));
test('Chơi ngẫu nhiên: mình, camera, cá, mảnh mồi không ra ngoài biển', () => T(!D0.ngoai, D0.ngoai));
test('Sau giây đầu không con cá nào sinh ra trong khung nhìn', () => { T(D0.tong > 500); T.strictEqual(D0.so, 0, D0.so + '/' + D0.tong + ' con hiện ra trước mắt; con đầu: ' + D0.lo); });
const choi = (g, tay, s) => { for (let i = 0; i < s / DT; i++) tay(g); return g; };
const songSong = (g, seed, s, ten) => {
  g.ev = []; const h = JSON.parse(JSON.stringify(g)), r = may(seed);
  for (let i = 0; i < s / DT; i++) { const v = {x: r() * 2 - 1, y: r() * 2 - 1}; for (const q of [g, h]) { if (q.st === 'loai') V.chonLoai(q, q.chon[0]); if (i % 45 === 0) V.luot(q, v.x, v.y); q.tim = V.timMax(q); V.step(q, DT, v); } }
  T.deepStrictEqual(JSON.parse(JSON.stringify(g)), JSON.parse(JSON.stringify(h)), ten);
};
test('Cùng hạt giống và cùng thao tác thì ra cùng kết quả', () => {
  for (const s of [3, 9]) { const a = choi(van({seed: s}), tayBua(s), 130), b = choi(van({seed: s}), tayBua(s), 130); T.deepStrictEqual(a, b); }
  T.notStrictEqual(JSON.stringify(van({seed: 1}).ca), JSON.stringify(van({seed: 2}).ca));
});
test('Trạng thái chép qua JSON rồi chạy tiếp vẫn y hệt', () => {
  for (const [s, moc, o] of [[2, 10], [4, 60], [9, 100, {che: 'ngay', luat: 'doi'}], [6, 40, {che: 'cuong'}]]) { const g = van(Object.assign({seed: s}, o)); choi(g, tayBua(s), moc); songSong(g, s + moc, 12, 'hạt ' + s + ' chép lúc ' + moc); }
});
test('Chép JSON giữa lúc đánh Chúa vực (từng pha) vẫn y hệt', () => {
  for (const pha of ['den', 'ha', 'lao', 'met', 'giat']) {
    const {g, b} = deVua(pha === 'giat' ? 2 : 1); g.khoa = 0; g.thaT = 0; Object.assign(g.me, {x: 1200, y: 4600}); datCam(g, V.BAC[6].z); Object.assign(b, {x: 1700, cho: 0});
    for (let i = 0; i < 15 / DT && b.m !== (pha === 'giat' ? 'met' : pha); i++) { g.tim = 3; V.step(g, DT); if (b.m === 'lao') Object.assign(g.me, {x: b.x - (b.ax || 0) * 60, y: 4250, vx: 0, vy: 0}); }     // né ra sau lưng thì nó mới tới lúc mệt
    if (pha === 'giat') can(g, b); T.strictEqual(b.m, pha, 'không tới được pha ' + pha);
    songSong(g, 7, 8, 'pha ' + pha);
  }
});

/* ---------- Ngôi 2, Ngôi 3 ---------- */
test('Ngôi chỉ có ở chế độ Lên ngôi, ngoài khoảng thì kẹp về 1 tới 3', () => {
  T.deepStrictEqual([undefined, 0, 1, 2, 3, 9].map(ngoi => V.moVan({ngoi}).ngoi), [1, 1, 1, 2, 3, 3]); T.strictEqual(V.moVan({che: 'cuong', ngoi: 3}).ngoi, 1); T.strictEqual(V.moVan({che: 'ngay', ngoi: 3}).ngoi, 1);
});
test('Chúa vực: Ngôi 1, 2 cắn ba lần, Ngôi 3 cắn bốn lần mới thắng', () => {
  for (const [ngoi, so] of [[1, 3], [2, 3], [3, 4]]) { const g = V.moVan({seed: 4, ngoi}); g.bac = 5; g.no = 1e4; V.step(g, .001); const b = g.ca.find(f => f.k === 'vuc'); T.strictEqual(b.mau, so); let lan = 0; while (g.st === 'play' && lan < 9) { Object.assign(b, {m: 'met', mt: 3, x: 1100, y: 4000, vx: 0, vy: 0, n: 0}); g.ca = [b]; can(g, b); lan++; T.strictEqual(b.mau, so - lan); } T.strictEqual(lan, so); T.strictEqual(g.st, 'thang'); }
});
test('Mở ngôi: thắng Ngôi 1 mở 2, thắng 2 mở 3, thắng 3 thì không còn gì để mở; thua thì không', () => {
  const l = V.docLuu({}), xong = (ngoi, st, che = 'ngoi') => V.ghi(l, Object.assign(V.moVan({ngoi, che}), {st, bac: 6, diem: ngoi * 100}), 'x');
  T.strictEqual(xong(1, 'thua').moi, 0); T.strictEqual(l.mo, 1); T.strictEqual(xong(1, 'thang').moi, 2); T.deepStrictEqual([l.mo, l.ngoi], [2, 2]); T.strictEqual(xong(1, 'thang').moi, 0); T.strictEqual(xong(2, 'thang').moi, 3); T.strictEqual(xong(3, 'thang').moi, 0); T.deepStrictEqual([l.mo, l.ngoi, l.best, l.best2, l.best3], [4, 3, 100, 200, 300]);
  T.deepStrictEqual(V.docLuu(JSON.parse(JSON.stringify(l))), l);
});
test('Bản lưu cũ: đã từng thắng thì có sẵn Ngôi 2, chưa thắng thì ở Ngôi 1, kỷ lục cũ là của Ngôi 1', () => {
  T.deepStrictEqual([V.docLuu({thang: 3, best: 500}).mo, V.docLuu({best: 500}).mo, V.docLuu({best: 500}).best, V.docLuu({best: 500}).best2], [2, 1, 500, 0]);
});
test('Vàng mỗi ván như nhau ở cả ba ngôi', () => {
  for (const st of ['thang', 'thua']) T.strictEqual(new Set([1, 2, 3].map(ngoi => V.ghi(V.docLuu({}), Object.assign(V.moVan({ngoi}), {st, bac: 6}), 'x').vang)).size, 1);
});

console.log(n + ' bài đạt' + (hong ? ', ' + hong + ' bài HỎNG' : ''));
