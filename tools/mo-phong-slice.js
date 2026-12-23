/* Máy tự chơi LUMA SLICE ở ba mức tay (mới, vừa, giỏi) để cân độ khó — đây là giả lập, không phải người thật.
   Chạy: node tools/mo-phong-slice.js [số ván mỗi mức = 40] [chế độ: votan | gio | ngay, bỏ trống = cả ba]
   Máy chọn phép ngẫu nhiên. Bảng Vàng so MOC đang có trong lõi với MOC đề xuất (DE_XUAT, chỉ để tham khảo). */
'use strict';
const R = require(process.env.LOI || '../slice/core/slice.js');
const { W, DT, G } = R;
/* px tính theo sân rộng 450 · phanXa: giây từ lúc quả hiện tới lúc nhắm được · lech: sai số ngắm (độ lệch chuẩn) · nhip: nhát mỗi giây
   treGio: sai số canh giờ (giây, quả đang bay nên lệch giờ thành lệch chỗ)
   ne: xác suất để ý thấy gai trên đường chém và tránh · sot: xác suất lơ đãng một nhịp · gom: xác suất biết chọn hướng chém được nhiều quả · xoa: tốc độ xoa khi đánh trùm (px/giây) */
const TAY = {
  moi:  { ten: 'Mới',  phanXa: .55, lech: 30, nhip: 1.5, treGio: .07, ne: .55, sot: .12, gom: .1,  xoa: 500,  manh: .1,  nhanh: 0 },
  vua:  { ten: 'Vừa',  phanXa: .38, lech: 19, nhip: 2.3, treGio: .045, ne: .82, sot: .05, gom: .45, xoa: 850,  manh: .4,  nhanh: .15 },
  gioi: { ten: 'Giỏi', phanXa: .26, lech: 11, nhip: 3.2, treGio: .025, ne: .96, sot: .02, gom: .85, xoa: 1300, manh: .75, nhanh: .35 }
};
const DAI = 190, VUOT = .12, TAYDI = 1400, TRAN = 15 * 60;      // một nhát dài 190px trong 0,12 giây · ngón đưa sang chỗ mới 1400px/s · cắt ván ở 15 phút
const HS = +process.env.HS || 1;      // nhân mọi sai số và phản xạ, để thử độ nhạy (HS=0.7 khéo hơn, HS=1.4 vụng hơn)

function choi(tay, seed, mode) {
  const T = Object.assign({}, TAY[tay]); T.phanXa *= HS; T.lech *= HS; T.treGio *= HS;
  const g = R.newGame({ seed, mode }); let k = (seed * 7919 + tay.length) % 2147483646 + 1;
  const rd = () => (k = k * 16807 % 2147483647) / 2147483647, chuan = () => Math.sqrt(-2 * Math.log(rd())) * Math.cos(2 * Math.PI * rd());
  const thay = new Map(), xet = new Set(), kq = { rot: 0, gai: 0, trum: 0, ha: 0, tru: 0 };
  let cho = 0, nhat = null, xoa = null, ngon = [W / 2, 200];
  while (!g.over && g.t < TRAN) {
    if (g.pha === 'chon') { R.endStroke(g); nhat = xoa = null; R.pick(g, Math.floor(rd() * g.chon.length)); continue; }
    R.step(g);
    for (const e of g.ev.splice(0)) { if (e.t === 'ra') thay.set(e.id, g.t); else if (e.t === 'tim') kq[e.vi]++; else if (e.t === 'truGio') kq.tru++; else if (e.t === 'trum') kq.trum++; else if (e.t === 'trumVo') kq.ha++; }
    if (g.over || g.pha === 'chon') continue;
    cho -= DT;

    if (g.pha === 'trum' && g.trum.hp > 0) {           // đánh trùm: xoa qua lại
      const b = g.trum; nhat = null;
      if (b.vao < 1) continue;
      if (!xoa) xoa = { x: b.x - 120, h: 1, tre: T.phanXa };
      if ((xoa.tre -= DT) > 0) continue;
      let x = xoa.x + xoa.h * T.xoa * DT; if (Math.abs(x - b.x) > 120) { x = b.x + 120 * xoa.h; }
      const y = b.y + chuan() * T.lech * .3; R.slash(g, xoa.x, y, x, y, DT); xoa.x = x; if (Math.abs(x - b.x) >= 120) xoa.h = -xoa.h;
      continue;
    }
    if (xoa) { R.endStroke(g); xoa = null; }

    if (nhat) {                                          // đang đưa ngón tới hoặc đang vuốt
      if ((nhat.cho -= DT) > 0) continue;
      const a = nhat.p, b = Math.min(1, a + DT / (nhat.lau || VUOT));
      R.slash(g, nhat.x0 + nhat.dx * a, nhat.y0 + nhat.dy * a, nhat.x0 + nhat.dx * b, nhat.y0 + nhat.dy * b, DT); nhat.p = b;
      if (b >= 1) { R.endStroke(g); nhat = null; }
      continue;
    }
    if (cho > 0) continue;

    const sau = (q, t) => ({ q, x: q.x + q.vx * t, y: q.y + q.vy * t - G * t * t / 2, r: q.r });
    const nua = VUOT / 2;
    const thayDuoc = g.qua.filter(q => g.t - (thay.get(q.id) ?? g.t) >= T.phanXa && q.y > 0);
    const qua = thayDuoc.filter(q => q.loai !== 'gai'), gai = g.qua.filter(q => q.loai === 'gai' && q.y > -q.r).map(q => sau(q, nua));
    /* đợi quả lên gần đỉnh cho dễ chém; quả sắp rớt thì chém ngay */
    const gap = q => q.vy < 0 ? q.y : 2000 - q.y;
    const chon = qua.filter(q => q.vy < 220).sort((a, b) => gap(a) - gap(b))[0];
    if (!chon) {                                         // rảnh tay (không quả nào chờ chém): chém tiếp mảnh đang bay, tránh gai
      const m = (g.manh || []).find(m => !xet.has(m.id) && g.t - m.t >= .12 && m.ho.so < m.ho.max && m.y > 120);
      if (m) { xet.add(m.id); const a = rd() * Math.PI, x = m.x + m.vx * .06 + chuan() * T.lech, y = m.y + m.vy * .06 + chuan() * T.lech, dx = Math.cos(a) * 110, dy = Math.sin(a) * 110;
        if (rd() < T.manh && !gai.some(s => Math.hypot(s.x - x, s.y - y) < s.r + 70)) { nhat = { x0: x - dx / 2, y0: y - dy / 2, dx, dy, p: 0, cho: 0, lau: .08 }; ngon = [x + dx / 2, y + dy / 2]; } }
      continue;
    }
    cho = 1 / T.nhip * (.75 + rd() * .5);
    if (rd() < T.sot) continue;

    const toi = Math.hypot(chon.x - ngon[0], chon.y - ngon[1]) / TAYDI, luc = toi + nua;      // ngắm đón đầu: chỗ quả sẽ tới khi ngón vuốt đến
    const dich = sau(chon, luc), ds = qua.map(q => sau(q, luc));
    for (let i = 0; i < gai.length; i++) gai[i] = sau(gai[i].q, luc);
    const cach = (o, a, dai) => { const dx = Math.cos(a), dy = Math.sin(a), px = o.x - dich.x, py = o.y - dich.y, t = Math.max(-dai, Math.min(dai, px * dx + py * dy)); return Math.hypot(px - dx * t, py - dy * t); };
    const goc = rd() * Math.PI, huong = [goc];
    if (rd() < T.gom) for (const o of ds) if (o.q !== chon) huong.push(Math.atan2(o.y - dich.y, o.x - dich.x));
    for (let i = 1; i < 6; i++) huong.push(goc + i * Math.PI / 6);       // hướng dự phòng để tránh gai
    const coNe = rd() < T.ne, an = a => ds.filter(o => cach(o, a, DAI / 2) < o.r * .7).length;
    const nguy = a => gai.some(s => cach(s, a, DAI / 2 + 10) < s.r * .72 + T.lech * .6 + 6);
    const uu = huong.slice(0, huong.length - 5).sort((a, b) => an(b) - an(a)), du = huong.slice(huong.length - 5);
    let a = uu[0];
    if (coNe && nguy(a)) { a = uu.concat(du).find(h => !nguy(h)); if (a === undefined) { cho = .1; continue; } }
    if (rd() < .5) a += Math.PI;
    const tre = chuan() * T.treGio, x = dich.x + chuan() * T.lech + chon.vx * tre, y = dich.y + chuan() * T.lech + chon.vy * tre, dx = Math.cos(a) * DAI, dy = Math.sin(a) * DAI;
    nhat = { x0: x - dx / 2, y0: y - dy / 2, dx, dy, p: 0, cho: toi, lau: rd() < T.nhanh ? .07 : VUOT };
    ngon = [x + dx / 2, y + dy / 2];
  }
  return Object.assign(kq, { t: g.t, w: g.w, diem: g.diem, cat: g.cat, dep: g.dep, hut: g.hut, tran: !g.over });
}

const N = Math.max(1, +process.argv[2] || 40), bd = Date.now();
const CHON = process.argv[3], CHE_DO = CHON ? [CHON] : ['votan', 'gio', 'ngay'];
if (CHE_DO.some(m => !R.CHE_DO[m])) { console.error('Chế độ phải là votan, gio hoặc ngay'); process.exit(1); }
/* đề xuất: chưa có trong lõi */
const DE_XUAT = { votan: [150, 1800, 6500, 16000, 45000, 110000], gio: [500, 2000, 6500, 12000] };
const pv = (a, p) => { const s = a.slice().sort((x, y) => x - y), i = (s.length - 1) * p; return s[Math.floor(i)] + (s[Math.ceil(i)] - s[Math.floor(i)]) * (i % 1); };
const phut = s => Math.floor(Math.round(s) / 60) + ':' + String(Math.round(s) % 60).padStart(2, '0');
const tong = (a, k) => a.reduce((s, v) => s + v[k], 0), pt = (a, b) => b ? Math.round(100 * a / b) + '%' : '-';
const inBang = hang => { const ten = Object.keys(hang[0]), rong = Math.max(...ten.map(t => t.length)) + 2; for (const t of ten) console.log(t.padEnd(rong) + hang.map(h => String(h[t]).padEnd(18)).join('')); };
/* Vàng của một ván theo bộ mốc cho trước, đúng cách tính R.vangCua */
const vang = (moc, mode, diem) => { const n = (moc[mode === 'gio' ? 'gio' : 'votan']).filter(m => diem >= m).length; return mode === 'ngay' ? Math.min(6, n * 2) : n; };
function bangVang(mode, moc, ten, van) {
  console.log('\n  Vàng, ' + ten + ': ' + moc[mode === 'gio' ? 'gio' : 'votan'].join(', ') + (mode === 'ngay' ? ' (×2, tối đa 6)' : ''));
  inBang(Object.keys(TAY).map(tay => {
    const v = van[tay], g = v.map(x => vang(moc, mode, x.diem)), s = g.reduce((a, b) => a + b, 0);
    return { 'Tay': TAY[tay].ten, 'Vàng mỗi ván (tb)': (s / g.length).toFixed(1), 'Vàng tv (10-90%)': pv(g, .5) + ' (' + Math.round(pv(g, .1)) + '-' + Math.round(pv(g, .9)) + ')', 'Ván được ≥1 Vàng': pt(g.filter(x => x).length, g.length), 'Vàng mỗi phút': (s / (tong(v, 't') / 60)).toFixed(2) };
  }));
}
console.log('GIẢ LẬP bằng máy tự chơi, KHÔNG phải người thật. ' + N + ' ván mỗi mức.' + (HS === 1 ? '' : ' Sai số ×' + HS + '.') + ' Phút tính theo giờ chơi, không tính lúc chọn phép.');
for (const mode of CHE_DO) {
  const van = {};
  for (const tay in TAY) { van[tay] = []; for (let i = 0; i < N; i++) van[tay].push(choi(tay, mode === 'ngay' ? R.hatNgay('ngay ' + i) : i * 977 + 13, mode)); }
  console.log('\n=== ' + R.CHE_DO[mode].ten + ' ===');
  inBang(Object.keys(TAY).map(tay => {
    const v = van[tay], c = k => v.map(x => x[k]), mat = tong(v, 'rot') + tong(v, 'gai');
    const h = { 'Tay': TAY[tay].ten, 'Thời gian (trung vị)': phut(pv(c('t'), .5)), 'Thời gian 10-90%': phut(pv(c('t'), .1)) + ' - ' + phut(pv(c('t'), .9)),
      'Điểm tv': Math.round(pv(c('diem'), .5)), 'Điểm 10%': Math.round(pv(c('diem'), .1)), 'Điểm 90%': Math.round(pv(c('diem'), .9)),
      'Nhát đẹp': pt(tong(v, 'dep'), tong(v, 'cat')), 'Quả rớt': pt(tong(v, 'hut'), tong(v, 'hut') + tong(v, 'cat')) };
    if (mode === 'gio') h['Trúng gai mỗi ván'] = (tong(v, 'tru') / v.length).toFixed(1);
    else Object.assign(h, { 'Đợt đạt (tv, 10-90%)': pv(c('w'), .5) + ' (' + Math.round(pv(c('w'), .1)) + '-' + Math.round(pv(c('w'), .9)) + ')', 'Mất tim rớt/gai': pt(tong(v, 'rot'), mat) + ' / ' + pt(tong(v, 'gai'), mat),
      'Hạ trùm': tong(v, 'trum') ? pt(tong(v, 'ha'), tong(v, 'trum')) + ' của ' + tong(v, 'trum') : 'chưa gặp', 'Chạm trần 15 phút': v.filter(x => x.tran).length });
    return h;
  }));
  bangVang(mode, R.MOC, 'mốc đang có', van);
  if (DE_XUAT) bangVang(mode, DE_XUAT, 'mốc ĐỀ XUẤT', van);
}
console.log('(chạy ' + ((Date.now() - bd) / 1000).toFixed(1) + ' giây)');
