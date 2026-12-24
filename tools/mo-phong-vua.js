#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Cân Vua Rạn bằng máy tự chơi ba mức tay: moi (mới), vua (vừa), gioi (giỏi).
   Chạy: node tools/mo-phong-vua.js [số ván mỗi mức = 40] [chế độ = ngoi]
   Chế độ: ngoi · cuong · ngay (xoay bốn luật) · mot · doi · nhanh · lau (một luật của Thử thách ngày).
   So với lõi cũ: thêm --so <tệp lõi cũ>, ví dụ lấy bản cũ bằng git show <commit>:fish/core/vua.js > vua-cu.js rồi --so vua-cu.js.
   Hai lõi chơi cùng hạt giống; in mới | cũ (chênh = mới trừ cũ). Lưu ý: đổi camera hay số liệu thì ván rẽ khác ngay từ đầu, nên chênh nhỏ có thể chỉ là may rủi.
   Máy chỉ thấy cá trong khung nhìn camera, và thấy chậm hơn thật (phản xạ); hướng kéo lệch ngẫu nhiên. */
const LOI = require(DUONG.tep('fish/core/vua.js')), path = require('path');
const {Worker, isMainThread, parentPort, workerData} = require('worker_threads');
const DT = 1 / 30, CAO = 900, HET_GIO = 720;
/* tre: giây phản xạ · lech: độ lệch hướng kéo (radian) · ne: tỉ lệ thấy cú há miệng (hay đèn mồi) mà né được · luotNe / luotSan: tỉ lệ biết lướt khi né / khi vồ mồi
   dung: đoán trước đường mồi (0..1; ai cũng đoán được phần lớn, không đoán thì không bao giờ đớp trúng) · ngo: bỏ lướt vu vơ mỗi giây · tranh: biết tránh xa cá dữ (0..1) */
const TAY = {
  moi:  {tre: .45, lech: .5,  ne: .3,  luotNe: .15, luotSan: .15, dung: .8, ngo: .08, tranh: .25},
  vua:  {tre: .3,  lech: .28, ne: .65, luotNe: .45, luotSan: .45, dung: .9, ngo: .05, tranh: .6},
  gioi: {tre: .2,  lech: .12, ne: .92, luotNe: .8,  luotSan: .75, dung: 1,  ngo: .02, tranh: .9}
};
/* con o có đang lọt (một phần) trong khung nhìn camera không: dùng cho cả mắt máy lẫn phép đo công bằng */
const trongKhung = (g, o) => Math.abs(o.x - g.cam.x) < 225 / g.z + (o.L || 0) * .4 && Math.abs(o.y - g.cam.y) < g.cao / 2 / g.z;

/* cỡ cá mình trên màn (phần bề ngang màn 450) lúc vào bậc và lúc đầy bậc, và bề ngang biển nhìn thấy */
const coCa = V => [1, 2, 3, 4, 5, 6].map(b => { const B = V.BAC[b]; return {bac: b, vao: B.L0 * B.z / 450, day: B.L1 * B.z / 450, bien: 450 / B.z}; });

/* đo công bằng: mỗi cú đớp trúng, con cá dữ đã nằm liên tục trong khung nhìn bao nhiêu giây tính tới lúc nó lao.
   Gọi truoc(g) ngay trước V.step, sau(g) ngay sau (khi g.ev còn nguyên); sau() trả các cú trúng của bước đó */
function theoDoi(V) {
  const thayTu = new Map(), lucLao = new Map(); let dangLao = [];
  return {
    truoc(g) {
      dangLao = [];
      for (const f of g.ca) {
        if (f.m !== 'lao') { lucLao.delete(f.id); continue; }
        if (!lucLao.has(f.id)) lucLao.set(f.id, thayTu.has(f.id) ? g.t - thayTu.get(f.id) : 0);
        dangLao.push(f);
      }
    },
    sau(g) {
      const ra = [];
      for (const e of g.ev) {
        if (e.e !== 'dop') continue;
        const xa = f => { const p = V.mieng(f); return Math.hypot(p.x - e.x, p.y - e.y); }, f = dangLao.filter(f => f.k === e.k).sort((a, b) => xa(a) - xa(b))[0];
        if (f) ra.push({k: e.k, bac: g.bac, giay: lucLao.get(f.id)});
      }
      for (const f of g.ca) { if (!V.CA[f.k].du) continue; if (!trongKhung(g, f)) thayTu.delete(f.id); else if (!thayTu.has(f.id)) thayTu.set(f.id, g.t); }
      return ra;
    }
  };
}

function choi(tay, seed, cheDo = 'ngoi', V = LOI) {
  const T = TAY[tay], luat = V.LUAT.includes(cheDo) ? cheDo : cheDo === 'ngay' ? V.LUAT[Math.floor(seed / 31) % 4] : '';
  const g = V.moVan({seed, cao: CAO, che: luat ? 'ngay' : cheDo.startsWith('ngoi') ? 'ngoi' : cheDo, ngoi: +cheDo.slice(4) || 1, luat});
  let r = (seed * 48271 + 911) % 2147483647; const rd = () => (r = r * 16807 % 2147483647) / 2147483647;
  const theo = theoDoi(V), cu = [], nho = [], bac = [0, 0, 0, 0, 0, 0], dop = {}, ne = new Map();   // bac: giây ở bậc 1..6
  let benVuc = 0, tVuc = 0, lech = 0, doiLech = 0, lang = null, doiLang = 0, biet = null, cuong = 0, an = 0, canVuc = 0, met = 0, toi = g.bac;
  const tre = Math.round(T.tre / DT);
  while ((g.st === 'play' || g.st === 'loai') && g.t < HET_GIO) {
    if (g.st === 'loai') { V.chonLoai(g, g.chon[rd() * g.chon.length | 0]); nho.length = 0; toi = Math.max(toi, g.bac); }
    const thay = o => trongKhung(g, o);
    nho.push({ca: g.ca.filter(thay).map(f => ({id: f.id, k: f.k, x: f.x, y: f.y, vx: f.vx, vy: f.vy, L: f.L, m: f.m, ax: f.ax, ay: f.ay, mt: f.mt, n: f.n, dir: f.dir})), manh: g.manh.filter(thay).map(q => ({x: q.x, y: q.y}))});
    if (nho.length > tre + 1) nho.shift();
    const thayCu = nho[0], m = g.me, mg = V.mieng(m);
    if ((doiLech -= DT) <= 0) { doiLech = .25 + rd() * .3; lech = (rd() + rd() - 1) * T.lech * 2; }
    let hx = 0, hy = 0, muonLuot = false, gap = false, ga = 1;   // ga: kéo tay mạnh hay nhẹ (0..1)
    const vuc = thayCu.ca.find(f => f.k === 'vuc');
    if (vuc && vuc.m !== 'di') tVuc = g.t;
    // 1. né cú đớp đang thấy: mỗi lần cá há miệng (mỗi nhát của Chúa vực) chỉ được một lượt "kịp hay không"
    for (const f of thayCu.ca) {
      if (f.m !== 'ha' && f.m !== 'lao' && f.m !== 'den') { ne.delete(f.id); continue; }
      let q = ne.get(f.id); if (!q || (q.m === 'lao' && f.m === 'ha') || (q.m === 'den' && f.m !== 'den')) ne.set(f.id, q = {kip: rd() < T.ne, luot: rd() < T.luotNe}); q.m = f.m;
      if (!V.doa(g, f) || Math.hypot(f.x - m.x, f.y - m.y) > f.L * 2.2 + m.L || !q.kip) continue;
      if (f.m === 'den') {                                              // đèn mồi: bơi ra xa miệng nó, chếch sang bên để sẵn né
        const p = V.mieng(f), d = Math.hypot(m.x - p.x, m.y - p.y) || 1; hx = (m.x - p.x) / d; hy = (m.y - p.y) / d + (m.y > p.y ? .8 : -.8);
      } else {
        const ax = f.ax || 0, ay = f.ay || 0, ben = (m.x - f.x) * -ay + (m.y - f.y) * ax >= 0 ? 1 : -1; hx = -ay * ben; hy = ax * ben;
        muonLuot = q.luot && (f.m === 'lao' || f.mt < .3);
      }
      const le = m.L * .5 + 60; if ((m.x < le && hx < 0) || (m.x > V.W - le && hx > 0)) hx = -hx; if ((m.y < le + 40 && hy < 0) || (m.y > V.D - le - 40 && hy > 0)) hy = -hy;
      gap = true; break;
    }
    if (!gap && g.vua) {
      // 2a. Vua Rạn: chưa thấy Chúa vực thì xuống đáy tìm; thấy thì lại gần cho nó ra đòn, mệt thì vòng ra đuôi
      if (!vuc) {
        const tx = V.W / 2 + Math.sin(g.t * .25 + seed) * 700, ty = V.D - 900; hx = tx - m.x; hy = ty - m.y;
      } else if (vuc.m === 'met') {
        const q = V.duoi(vuc), dx = q.x - mg.x, dy = q.y - mg.y, d = Math.hypot(dx, dy) || 1; hx = dx / d; hy = dy / d;
        if (Math.abs(dx) < m.L * .4 && (dx < 0) !== (m.dir < 0)) hx = dx < 0 ? -1 : 1;
        if (m.hoi <= 0 && d > m.L && d < m.L * 3 && (m.vx * dx + m.vy * dy) / ((Math.hypot(m.vx, m.vy) || 1) * d) > .7 && rd() < T.luotSan * DT * 8) muonLuot = true;
      } else {
        // đứng cách nó một quãng; chờ 3 giây không thấy đèn mồi thì bơi vòng sang bên kia (nó chỉ đánh khi đã lọt đủ vào khung nhìn)
        if (!benVuc || g.t - tVuc > 3) { benVuc = !benVuc ? (m.x < vuc.x ? -1 : 1) : -benVuc; tVuc = g.t; }
        const tx = vuc.x + benVuc * 450, d = Math.hypot(tx - m.x, vuc.y - m.y); hx = tx - m.x; hy = vuc.y - m.y; ga = Math.min(1, d / 250);
      }
    } else if (!gap) {
      // 2b. chọn con mồi: đáng ăn, gần, không nằm cạnh cá dữ
      const du = thayCu.ca.filter(f => V.doa(g, f));
      let dich = null, diem = 0;
      for (const f of thayCu.ca) {
        const boi = V.co(g, 'betta') && m.hoi <= 0 && f.k !== 'map' && f.k !== 'vuc' && f.L < m.L * 1.2 && rd() < T.luotSan;
        if (!V.anDuoc(g, f) && !boi) continue;
        let s = V.CA[f.k].v / (Math.hypot(f.x - mg.x, f.y - mg.y) + m.L);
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
        if (m.hoi <= 0 && q < m.L * 2 && q > m.L * .25 && thang > .7 && rd() < T.luotSan * DT * 6) muonLuot = true;
      } else {
        // 3. không thấy gì: bơi tìm, đôi ba giây đổi hướng, quay vào khi gần mép
        if ((doiLang -= DT) <= 0 || !lang) { doiLang = 2 + rd() * 3; const a = rd() * Math.PI * 2; lang = {x: Math.cos(a), y: Math.sin(a) * .7}; }
        if (m.x < 200) lang.x = Math.abs(lang.x); if (m.x > V.W - 200) lang.x = -Math.abs(lang.x); if (m.y < 250) lang.y = Math.abs(lang.y); if (m.y > V.D - 250) lang.y = -Math.abs(lang.y);
        hx = lang.x; hy = lang.y;
      }
      // tránh xa cá dữ đang ở gần; đã qua Thiên Thần thì chạy vào rong thấy được
      let so = 0;
      for (const d of du) { const kc = Math.hypot(d.x - m.x, d.y - m.y), ban = d.L * 1.4 + m.L; if (kc < ban) { const k = T.tranh * 2.2 * (1 - kc / ban); hx += (m.x - d.x) / (kc || 1) * k; hy += (m.y - d.y) / (kc || 1) * k; so++; } }
      if (so && V.co(g, 'angel') && rd() < T.tranh) { const rong = g.rong.filter(thay).sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y))[0]; if (rong) { const q = Math.hypot(rong.x - m.x, rong.y - m.y) || 1; hx = (rong.x - m.x) / q; hy = (rong.y - m.y) / q; } }
      if (rd() < T.ngo * DT) muonLuot = true;
    }
    const a = Math.atan2(hy, hx) + lech, co = hx || hy, x = co ? Math.cos(a) * ga : 0, y = co ? Math.sin(a) * ga : 0;
    if (muonLuot) V.luot(g, x, y);
    const cuongTruoc = g.cuongT > 0;
    bac[g.bac - 1] += DT; theo.truoc(g); V.step(g, DT, {x, y}); cu.push(...theo.sau(g)); toi = Math.max(toi, g.bac);
    for (const e of g.ev) { if (e.e === 'dop') dop[e.k] = (dop[e.k] || 0) + 1; else if (e.e === 'an') an++; else if (e.e === 'canVuc') canVuc++; else if (e.e === 'met') met++; }
    if (!cuongTruoc && g.cuongT > 0) cuong++;
    g.ev.length = 0;
  }
  const kq = V.ghi(V.docLuu(), g, '2026-12-23');   // sổ trắng: chưa đụng trần ngày, mọi mốc còn mới
  return {st: g.st === 'play' || g.st === 'loai' ? 'het' : g.st, t: g.t, diem: g.diem, soDop: g.soDop, vi: g.vi, qua: g.qua, toi, vang: kq.muc, bac, dop, cuong, an, canVuc, met, cu};
}

const tb = a => a.length ? a.reduce((p, q) => p + q, 0) / a.length : NaN, so = (x, n = 0) => Number.isFinite(x) ? x.toFixed(n) : '-', pc = (a, b) => b ? Math.round(a / b * 100) + '%' : '-';
const tong = (v, f) => v.reduce((a, q) => a + f(q), 0), phan = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.round((s.length - 1) * p)]; };
function bang(kq, N, cheDo, giay) {
  const moi = Object.keys(TAY), C = cheDo === 'cuong';
  const hang = (ten, f) => console.log(ten.padEnd(34) + moi.map(t => String(f(kq[t])).padEnd(24)).join(''));
  console.log('Vua Rạn, chế độ ' + cheDo + ': ' + N + ' ván mỗi mức, màn 450 × ' + CAO + ', bước 1/30 giây, quá ' + HET_GIO + ' giây tính là hết giờ\n');
  hang('', () => ''); console.log(''.padEnd(34) + moi.map(t => t.padEnd(24)).join(''));
  const thang = q => q.st === 'thang';
  if (C) {
    hang('điểm: 10% · 50% · 90%', v => [.1, .5, .9].map(p => phan(v.map(q => q.diem), p)).join(' · '));
    LOI.MOC_CUONG.forEach(d => hang('đạt mốc ' + d, v => pc(v.filter(q => q.diem >= d).length, v.length)));
  } else {
    hang('tỉ lệ thắng', v => pc(v.filter(thang).length, v.length));
    hang('thua / hết giờ', v => pc(v.filter(q => q.st === 'thua').length, v.length) + ' / ' + pc(v.filter(q => q.st === 'het').length, v.length));
  }
  hang(C ? 'giây mỗi ván' : 'giây ván thắng', v => so(tb(v.filter(thang).map(q => q.t))));
  if (!C) hang('giây ván thua', v => so(tb(v.filter(q => q.st === 'thua').map(q => q.t))));
  const bacMax = C ? 5 : 6;
  for (let i = C ? 1 : 0; i < bacMax; i++) hang('giây ở bậc ' + (i + 1) + ' (ván tới đó)', v => so(tb(v.filter(q => q.bac[i] > 0).map(q => q.bac[i]))));
  for (let b = C ? 3 : 2; b <= bacMax; b++) hang('tới được bậc ' + b, v => pc(v.filter(q => q.toi >= b).length, v.length));
  if (!C) { hang('Chúa vực: lần mệt mỗi ván tới', v => { const a = v.filter(q => q.toi >= 6); return so(tb(a.map(q => q.met)), 2); }); hang('Chúa vực: lần cắn được', v => { const a = v.filter(q => q.toi >= 6); return so(tb(a.map(q => q.canVuc)), 2); }); }
  hang('lần bị đớp mỗi ván', v => so(tb(v.map(q => q.soDop)), 2));
  for (const k of Object.keys(LOI.CA).filter(k => LOI.CA[k].du)) hang('  do ' + k, v => so(tb(v.map(q => q.dop[k] || 0)), 2));
  if (!C) hang('loài hạ mình (số ván)', v => { const c = {}; for (const q of v) if (q.vi) c[q.vi] = (c[q.vi] || 0) + 1; return Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, n]) => k + ' ' + n).join(', ') || '-'; });
  hang('lần Cuồng ăn mỗi phút', v => so(tong(v, q => q.cuong) / tong(v, q => q.t) * 60, 2));
  hang('cá ăn mỗi giây', v => so(tong(v, q => q.an) / tong(v, q => q.t), 2));
  if (!C) hang('điểm trung bình', v => so(tb(v.map(q => q.diem))));
  hang('Vàng mỗi ván (chưa tính trần)', v => so(tb(v.map(q => q.vang)), 2));
  hang('Vàng mỗi phút chơi', v => so(tong(v, q => q.vang) / tong(v, q => q.t) * 60, 2));
  console.log('\n' + (C ? 'Điểm giữa theo loài đã chọn (số ván có chọn loài đó)' : 'Tỉ lệ thắng theo loài đã chọn (thắng / số ván có chọn loài đó)'));
  console.log(''.padEnd(34) + moi.map(t => t.padEnd(24)).join(''));
  for (const k of Object.values(LOI.CHON_HIEN).flat()) hang(k, v => { const a = v.filter(q => q.qua.includes(k)); if (C) return a.length ? phan(a.map(q => q.diem), .5) + ' (' + a.length + ')' : '-'; const w = a.filter(thang).length; return pc(w, a.length) + ' (' + w + '/' + a.length + ')'; });
  congBang(kq);
  inCoCa([['', LOI]]);
  console.log('\nChạy hết ' + giay.toFixed(1) + ' giây');
}
const cot = (dau, o) => console.log(dau.padEnd(34) + o.map(x => String(x).padEnd(24)).join(''));
function congBang(kq) {
  const moi = Object.keys(TAY), o = a => a.length ? so(phan(a, .5), 2) + ' · ' + so(phan(a, .05), 2) + ' (' + a.length + ')' : '-';
  console.log('\nCông bằng: giây con cá dữ đã nằm trong khung nhìn trước cú lao đớp trúng — trung vị · phân vị 5% (số cú)');
  cot('', moi);
  const hang = (ten, loc) => { const a = moi.map(t => kq[t].flatMap(q => q.cu.filter(loc).map(c => c.giay))); if (a.some(x => x.length)) cot(ten, a.map(o)); };
  hang('mọi cú', () => true);
  for (let b = 1; b <= 6; b++) hang('  ở bậc ' + b, c => c.bac === b);
  for (const k of Object.keys(LOI.CA).filter(k => LOI.CA[k].du)) hang('  do ' + k, c => c.k === k);
}
/* loi: [[nhãn, lõi]] — một lõi, hoặc mới và cũ đứng cạnh nhau */
function inCoCa(loi) {
  const p = x => (x * 100).toFixed(1) + '%', ds = loi.map(([, V]) => coCa(V));
  console.log('\nCỡ cá mình trên màn (L × z / 450): lúc vào bậc → lúc đầy bậc, và bề ngang biển nhìn thấy (450 / z)');
  cot('', loi.flatMap(([ten]) => ['cá trên màn' + ten, 'biển thấy' + ten]));
  for (let i = 0; i < 6; i++) cot('bậc ' + (i + 1) + (i === 5 ? ' (Vua)' : ''), ds.flatMap(d => [p(d[i].vao) + ' → ' + p(d[i].day), Math.round(d[i].bien)]));
}
/* bảng so hai lõi: mỗi ô là mới | cũ (mới trừ cũ) */
function bangSo(moiKq, cuKq, V_CU, tepCu, N, cheDo, giay) {
  const tay = Object.keys(TAY), C = cheDo === 'cuong', thang = q => q.st === 'thang';
  console.log('Vua Rạn, chế độ ' + cheDo + ': lõi hiện tại so với ' + tepCu + ', ' + N + ' ván mỗi mức, cùng hạt giống. Mỗi ô: mới | cũ (mới trừ cũ)\n');
  cot('', tay);
  const hang = (ten, f, n = 0, duoi = '') => cot(ten, tay.map(t => {
    const a = f(moiKq[t]), b = f(cuKq[t]), d = a - b;
    return so(a, n) + (Number.isFinite(a) ? duoi : '') + ' | ' + so(b, n) + (Number.isFinite(b) ? duoi : '') + ' (' + (!Number.isFinite(d) ? '-' : d === 0 ? '0' : (d > 0 ? '+' : '') + d.toFixed(n)) + ')';
  }));
  if (C) hang('điểm giữa', v => phan(v.map(q => q.diem), .5));
  else hang('tỉ lệ thắng', v => v.filter(thang).length / v.length * 100, 0, '%');
  hang(C ? 'giây mỗi ván' : 'giây ván thắng', v => tb(v.filter(thang).map(q => q.t)));
  for (let i = C ? 1 : 0; i < (C ? 5 : 6); i++) hang('giây ở bậc ' + (i + 1) + ' (ván tới đó)', v => tb(v.filter(q => q.bac[i] > 0).map(q => q.bac[i])));
  hang('lần bị đớp mỗi ván', v => tb(v.map(q => q.soDop)), 2);
  if (!C) for (const k of Object.keys(LOI.CA).filter(k => [moiKq, cuKq].some(kq => tay.some(t => kq[t].some(q => q.vi === k))))) hang('loài hạ mình: ' + k + ' (số ván)', v => v.filter(q => q.vi === k).length);
  hang('Vàng mỗi ván (chưa tính trần)', v => tb(v.map(q => q.vang)), 2);
  const giayCu = v => v.flatMap(q => q.cu.map(c => c.giay)), p = x => a => giayCu(a).length ? phan(giayCu(a), x) : NaN;
  hang('công bằng: giây thấy, trung vị', p(.5), 2);
  hang('công bằng: giây thấy, phân vị 5%', p(.05), 2);
  inCoCa([[' (mới)', LOI], [' (cũ)', V_CU]]);
  console.log('\nChạy hết ' + giay.toFixed(1) + ' giây');
}
LOI.CHON_HIEN = {2: ['neon', 'goldfish'], 3: ['betta', 'angel'], 4: ['koi', 'discus'], 5: ['arowana', 'nhong']};

if (!isMainThread) {
  const loi = [LOI, workerData.so && require(workerData.so)];
  parentPort.on('message', v => { if (!v) process.exit(0); parentPort.postMessage({i: v.i, kq: choi(v.tay, v.seed, workerData.cheDo, loi[v.loi])}); });
} else if (require.main === module) {
  const tham = process.argv.slice(2), cho = tham.indexOf('--so'); let tepCu = '', V_CU = null;
  if (cho >= 0) {
    tepCu = tham.splice(cho, 2)[1];
    try { V_CU = require(path.resolve(tepCu || '')); } catch (e) { V_CU = null; }
    if (!V_CU || !V_CU.moVan) { console.error('Sau --so phải là đường dẫn tệp lõi Vua Rạn cũ. Không đọc được: ' + (tepCu || '(trống)')); process.exit(1); }
  }
  const N = +tham[0] || 40, cheDo = tham[1] || 'ngoi', t0 = Date.now();
  if (!['ngoi', 'ngoi2', 'ngoi3', 'cuong', 'ngay', ...LOI.LUAT].includes(cheDo)) { console.error('Chế độ lạ: ' + cheDo + '. Dùng: ngoi, ngoi2, ngoi3, cuong, ngay, ' + LOI.LUAT.join(', ')); process.exit(1); }
  const viec = []; for (let loi = 0; loi < (V_CU ? 2 : 1); loi++) for (const tay in TAY) for (let i = 0; i < N; i++) viec.push({i: viec.length, loi, tay, seed: i * 31 + 7});
  const xong = []; let toi = 0, con = viec.length;
  const soTho = Math.max(1, Math.min(8, require('os').cpus().length - 1, viec.length));
  const het = () => {
    const kq = [{}, {}], giay = (Date.now() - t0) / 1000; for (const v of viec) (kq[v.loi][v.tay] = kq[v.loi][v.tay] || []).push(xong[v.i]);
    if (V_CU) bangSo(kq[0], kq[1], V_CU, tepCu, N, cheDo, giay); else bang(kq[0], N, cheDo, giay);
  };
  for (let k = 0; k < soTho; k++) {                                 // chia cho nhiều luồng: mỗi ván độc lập, kết quả không phụ thuộc số luồng
    const w = new Worker(__filename, {workerData: {cheDo, so: V_CU ? path.resolve(tepCu) : ''}}), giao = () => w.postMessage(toi < viec.length ? viec[toi++] : null);
    w.on('message', m => { xong[m.i] = m.kq; if (--con === 0) het(); giao(); });
    w.on('error', e => { console.error(e); process.exit(1); });
    giao();
  }
}
module.exports = {choi, TAY, coCa, theoDoi};
