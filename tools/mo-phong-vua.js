#!/usr/bin/env node
/* Cân Vua Rạn bằng máy tự chơi ba mức tay: moi (mới), vua (vừa), gioi (giỏi).
   Chạy: node tools/mo-phong-vua.js [số ván mỗi mức = 40]
   Máy chỉ thấy cá trong khung nhìn camera, và thấy chậm hơn thật (phản xạ); hướng kéo lệch ngẫu nhiên. */
const V = require('../fish/core/vua.js');
const DT = 1 / 30, CAO = 900, HET_GIO = 600;
/* tre: giây phản xạ · lech: độ lệch hướng kéo (radian) · ne: tỉ lệ thấy cú há miệng mà né được · luotNe / luotSan: tỉ lệ biết lướt khi né / khi vồ mồi
   dung: đoán trước đường mồi (0..1; ai cũng đoán được phần lớn, không đoán thì không bao giờ đớp trúng) · ngo: bỏ lướt vu vơ mỗi giây · tranh: biết tránh xa cá dữ (0..1) */
const TAY = {
  moi:  {tre: .45, lech: .5,  ne: .3,  luotNe: .15, luotSan: .15, dung: .8,  ngo: .08, tranh: .25},
  vua:  {tre: .3,  lech: .28, ne: .65, luotNe: .45, luotSan: .45, dung: .9, ngo: .05, tranh: .6},
  gioi: {tre: .2,  lech: .12, ne: .92, luotNe: .8,  luotSan: .75, dung: 1,  ngo: .02, tranh: .9}
};
function choi(tay, seed) {
  const T = TAY[tay], g = V.moVan({seed, cao: CAO});
  let r = (seed * 48271 + 911) % 2147483647; const rd = () => (r = r * 16807 % 2147483647) / 2147483647;
  const nho = [], cu = new Map(), bac = [0, 0, 0, 0], dop = {}, ne = new Map();   // bac: giây ở bậc 1, 2, 3, Vua
  let lech = 0, doiLech = 0, lang = null, doiLang = 0, biet = null, cuong = 0, an = 0;
  const tre = Math.round(T.tre / DT);
  while ((g.st === 'play' || g.st === 'loai') && g.t < HET_GIO) {
    if (g.st === 'loai') { V.chonLoai(g, g.chon[rd() * g.chon.length | 0]); nho.length = 0; cu.clear(); }
    const vw = 225 / g.z, vh = g.cao / 2 / g.z, thay = o => Math.abs(o.x - g.cam.x) < vw + (o.L || 0) * .4 && Math.abs(o.y - g.cam.y) < vh;
    nho.push({ca: g.ca.filter(thay).map(f => ({id: f.id, k: f.k, x: f.x, y: f.y, vx: f.vx, vy: f.vy, L: f.L, m: f.m, ax: f.ax, ay: f.ay, mt: f.mt, mau: f.mau})), manh: g.manh.filter(thay).map(q => ({x: q.x, y: q.y}))});
    if (nho.length > tre + 1) nho.shift();
    const thayCu = nho[0], m = g.me, mg = V.mieng(m);
    if ((doiLech -= DT) <= 0) { doiLech = .25 + rd() * .3; lech = (rd() + rd() - 1) * T.lech * 2; }
    let hx = 0, hy = 0, muonLuot = false, gap = false;
    // 1. né cú đớp đang thấy: mỗi lần cá há miệng chỉ được một lượt "kịp hay không"
    for (const f of thayCu.ca) {
      if (f.m !== 'ha' && f.m !== 'lao') { ne.delete(f.id); continue; }
      if (!V.doa(g, f) || Math.hypot(f.x - m.x, f.y - m.y) > f.L * 2.2 + m.L) continue;
      let q = ne.get(f.id); if (!q) ne.set(f.id, q = {kip: rd() < T.ne, luot: rd() < T.luotNe});
      if (!q.kip) continue;
      const ax = f.ax || 0, ay = f.ay || 0, ben = (m.x - f.x) * -ay + (m.y - f.y) * ax >= 0 ? 1 : -1;
      hx = -ay * ben; hy = ax * ben;
      if ((m.x < 90 && hx < 0) || (m.x > V.W - 90 && hx > 0) || (m.y < 110 && hy < 0) || (m.y > V.D - 110 && hy > 0)) { hx = -hx; hy = -hy; }
      gap = true; muonLuot = q.luot && (f.m === 'lao' || f.mt < .3); break;
    }
    if (!gap) {
      // 2. chọn con mồi: đáng ăn, gần, không nằm cạnh cá dữ
      const du = thayCu.ca.filter(f => V.doa(g, f));
      let dich = null, diem = 0;
      for (const f of thayCu.ca) {
        const boi = g.loai === 'betta' && m.hoi <= 0 && !g.vua && f.k !== 'map' && f.L < m.L * 1.2 && rd() < T.luotSan;
        if (!V.anDuoc(g, f) && !boi) continue;
        const C = V.CA[f.k]; let s = (f.k === 'map' ? 1000 : C.v) / (Math.hypot(f.x - mg.x, f.y - mg.y) + m.L);
        for (const d of du) if (Math.hypot(d.x - f.x, d.y - f.y) < d.L * 1.3) s *= 1 - T.tranh * .8;
        if (f.id === biet) s *= 1.6;                                    // đang đuổi con nào thì bám con đó
        if (s > diem) { diem = s; dich = f; }
      }
      for (const q of thayCu.manh) { const s = 8 / (Math.hypot(q.x - m.x, q.y - m.y) + m.L); if (s > diem) { diem = s; dich = {x: q.x, y: q.y, vx: 0, vy: 0, L: 8, id: -1}; } }
      if (dich) {
        biet = dich.id;
        const t = T.tre * T.dung, x = dich.x + dich.vx * t, y = dich.y + dich.vy * t, dx = x - mg.x, dy = y - mg.y, q = Math.hypot(dx, dy) || 1;
        hx = dx / q; hy = dy / q;
        if (Math.abs(dx) < m.L * .4 && (dx < 0) !== (m.dir < 0)) hx = dx < 0 ? -1 : 1;
        const thang = (m.vx * dx + m.vy * dy) / ((Math.hypot(m.vx, m.vy) || 1) * q);
        const tam = m.L * (dich.k === 'map' ? 2.6 : 2);
        if (m.hoi <= 0 && q < tam && q > m.L * .25 && thang > .7 && rd() < (dich.k === 'map' ? .9 : T.luotSan * DT * 6)) muonLuot = true;
      } else {
        // 3. không thấy gì: bơi tìm, đôi ba giây đổi hướng, quay vào khi gần mép
        if ((doiLang -= DT) <= 0 || !lang) { doiLang = 2 + rd() * 3; const a = rd() * Math.PI * 2; lang = {x: Math.cos(a), y: Math.sin(a) * .7}; }
        if (m.x < 200) lang.x = Math.abs(lang.x); if (m.x > V.W - 200) lang.x = -Math.abs(lang.x); if (m.y < 250) lang.y = Math.abs(lang.y); if (m.y > V.D - 250) lang.y = -Math.abs(lang.y);
        hx = lang.x; hy = lang.y;
      }
      // tránh xa cá dữ đang ở gần; Thiên Thần thì chạy vào rong thấy được
      let so = 0;
      for (const d of du) { const kc = Math.hypot(d.x - m.x, d.y - m.y), ban = d.L * 1.4 + m.L; if (kc < ban) { const k = T.tranh * 2.2 * (1 - kc / ban); hx += (m.x - d.x) / (kc || 1) * k; hy += (m.y - d.y) / (kc || 1) * k; so++; } }
      if (so && g.loai === 'angel' && !g.vua && rd() < T.tranh) { const rong = g.rong.filter(thay).sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y))[0]; if (rong) { const q = Math.hypot(rong.x - m.x, rong.y - m.y) || 1; hx = (rong.x - m.x) / q; hy = (rong.y - m.y) / q; } }
      if (rd() < T.ngo * DT) muonLuot = true;
    }
    const a = Math.atan2(hy, hx) + lech, co = hx || hy, x = co ? Math.cos(a) : 0, y = co ? Math.sin(a) : 0;
    if (muonLuot) V.luot(g, x, y);
    const b = g.vua ? 3 : g.bac - 1, cuongTruoc = g.cuongT > 0;
    bac[b] += DT; V.step(g, DT, {x, y});
    for (const e of g.ev) { if (e.e === 'dop') dop[e.k] = (dop[e.k] || 0) + 1; else if (e.e === 'an') an++; }
    if (!cuongTruoc && g.cuongT > 0) cuong++;
    g.ev.length = 0;
  }
  return {g, bac, dop, cuong, an};
}
if (require.main === module) {
  const N = +process.argv[2] || 40, t0 = Date.now(), moi = Object.keys(TAY), kq = {};
  for (const t of moi) kq[t] = Array.from({length: N}, (_, i) => choi(t, i * 31 + 7));
  const tb = a => a.length ? a.reduce((p, q) => p + q, 0) / a.length : NaN, so = (x, n = 0) => Number.isFinite(x) ? x.toFixed(n) : '-', pc = (a, b) => b ? Math.round(a / b * 100) + '%' : '-';
  const hang = (ten, f) => console.log(ten.padEnd(34) + moi.map(t => String(f(kq[t])).padEnd(16)).join(''));
  console.log('Vua Rạn: ' + N + ' ván mỗi mức, màn 450 × ' + CAO + ', bước 1/30 giây, quá ' + HET_GIO + ' giây tính là hết giờ\n');
  hang('mức tay', () => ''); console.log(''.padEnd(34) + moi.map(t => t.padEnd(16)).join(''));
  hang('tỉ lệ thắng', v => pc(v.filter(q => q.g.st === 'thang').length, v.length));
  hang('thua / hết giờ', v => pc(v.filter(q => q.g.st === 'thua').length, v.length) + ' / ' + pc(v.filter(q => q.g.st === 'play' || q.g.st === 'loai').length, v.length));
  hang('giây ván thắng', v => so(tb(v.filter(q => q.g.st === 'thang').map(q => q.g.t))));
  hang('giây ván thua', v => so(tb(v.filter(q => q.g.st === 'thua').map(q => q.g.t))));
  ['bậc 1', 'bậc 2', 'bậc 3', 'Vua'].forEach((ten, i) => hang('giây ở ' + ten + ' (ván tới đó)', v => so(tb(v.filter(q => q.bac[i] > 0).map(q => q.bac[i])))));
  ['bậc 2', 'bậc 3', 'Vua'].forEach((ten, i) => hang('tới được ' + ten, v => pc(v.filter(q => q.bac[i + 1] > 0).length, v.length)));
  hang('lần bị đớp mỗi ván', v => so(tb(v.map(q => q.g.soDop)), 2));
  for (const k of Object.keys(V.CA).filter(k => V.CA[k].du)) hang('  do ' + k, v => so(tb(v.map(q => q.dop[k] || 0)), 2));
  hang('con cuối cùng hạ mình', v => { const c = {}; for (const q of v) if (q.g.vi) c[q.g.vi] = (c[q.g.vi] || 0) + 1; return Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, n]) => k + ' ' + n).join(', ') || '-'; });
  const tong = (v, f) => v.reduce((a, q) => a + f(q), 0);
  hang('lần Cuồng ăn mỗi phút', v => so(tong(v, q => q.cuong) / tong(v, q => q.g.t) * 60, 2));
  hang('cá ăn mỗi giây', v => so(tong(v, q => q.an) / tong(v, q => q.g.t), 2));
  hang('điểm', v => so(tb(v.map(q => q.g.diem))));
  console.log('\nTỉ lệ thắng theo loài đã chọn (thắng / số ván có chọn loài đó)');
  console.log(''.padEnd(34) + moi.map(t => t.padEnd(16)).join(''));
  for (const k of [...V.CHON[2], ...V.CHON[3]]) hang(k, v => { const a = v.filter(q => q.g.qua.includes(k)), w = a.filter(q => q.g.st === 'thang').length; return pc(w, a.length) + ' (' + w + '/' + a.length + ')'; });
  console.log('\nChạy hết ' + ((Date.now() - t0) / 1000).toFixed(1) + ' giây');
}
module.exports = {choi, TAY};
