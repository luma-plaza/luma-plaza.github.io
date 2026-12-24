/* LUMA REEF — Vua Rạn: luật thuần logic (chạy được trong Node). Thiết kế: docs/superpowers/specs/2026-12-23-vua-ran-design.md.
   Trạng thái g chỉ gồm số, chuỗi, mảng. Đơn vị: điểm của biển (W × D), y tăng xuống dưới; giây. Màn hình rộng 450 điểm nhìn thấy 450 / g.z điểm biển.
   Dùng: g = moVan({seed, cao, che, luat}) (che: ngoi · cuong · ngay; luat: luật của Thử thách ngày); step(g, dt, {x, y}) với x, y trong -1..1 là hướng kéo tay; luot(g, x, y); chonLoai(g, loài) khi g.st === 'loai'. Sự kiện cho phần vẽ và tiếng: g.ev (đọc xong thì xóa).
   g.st: play · loai (dừng, chờ chọn loài) · thang (hết giờ ở Cuồng ăn 90 giây cũng là thang) · thua
   Loài đã qua (g.qua) thì khả năng còn mãi, nên mỗi đường tiến hóa ra một con cá khác. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.VUA_CORE = factory();
})(this, function () {
  'use strict';
  const W = 2200, TANG = 1400, D = TANG * 4, TAU = Math.PI * 2, kep = (x, a, b) => x < a ? a : x > b ? b : x, xa = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), tron = (a, b, k) => a + (b - a) * k;
  const AN = .86, DU = 1.25, AN_CUONG = 2.2, TOC_MAN = 330, CUONG_T = 6, CHUOI_T = 1.6, LUOT_T = .24, LUOT_HOI = 1.05, MIEN_DOP = 2.7, TIM = 3, GIO_CUONG = 90, PHAT_GIO = 5, MET = 4;
  /* L0, L1: chiều dài lúc vào bậc và lúc đầy bậc · can: lượng mồi để đầy · z: độ phóng của camera, đặt sao cho mỗi bậc cá mình chiếm màn nhiều hơn bậc trước (15% tới 33% bề ngang). Bậc 6 là Vua Rạn: không lớn nữa, đi đánh Chúa vực */
  const BAC = [null, {L0: 40, L1: 57, can: 85, z: 1.65}, {L0: 61, L1: 85, can: 230, z: 1.25}, {L0: 90, L1: 122, can: 480, z: .95}, {L0: 128, L1: 172, can: 1100, z: .73}, {L0: 180, L1: 240, can: 2000, z: .55}, {L0: 330, L1: 330, can: 1e9, z: .45}];
  const CHON = {2: ['neon', 'goldfish'], 3: ['betta', 'angel'], 4: ['koi', 'discus'], 5: ['arowana', 'nhong']};
  /* Thử thách ngày: mỗi ngày một hạt giống và một luật, ai cũng như nhau */
  const LUAT = ['mot', 'doi', 'nhanh', 'lau'];
  function ngayCua(day) { let h = 7; for (const c of String(day)) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; const so = Math.floor(Date.parse(day + 'T00:00:00Z') / 864e5) || 0; h = Math.imul(h ^ h >>> 15, 0x2C1B3C6D); h = Math.imul(h ^ h >>> 12, 0x297A2D39); h ^= h >>> 15; return {seed: (h & 0x7fffffff) || 1, luat: LUAT[(so % 4 + 4) % 4]}; }
  /* cá trong biển. L: chiều dài [nhỏ, lớn] · toc · v: giá trị mồi · dan: số con một đàn · du: loài dữ, há (giây há miệng báo trước), tam (tầm lao, lần chiều dài), mat (tầm nhìn), nghi (nghỉ sau cú đớp) */
  const CA = {
    tep:  {L: [15, 19], toc: 46, v: 1, dan: 9}, neon: {L: [27, 32], toc: 62, v: 3, dan: 5}, bay: {L: [47, 53], toc: 66, v: 6},
    vang: {L: [79, 88], toc: 70, v: 10, du: 1, ha: .6, tam: .8, mat: 250, nghi: 1.8}, dia: {L: [94, 103], toc: 66, v: 13}, ngu: {L: [112, 124], toc: 105, v: 16, dan: 5},
    chinh: {L: [132, 145], toc: 92, v: 22, du: 1, ha: .7, tam: .8, mat: 380, nghi: 1.7},
    nhong: {L: [185, 198], toc: 130, v: 42, du: 1, ha: .88, tam: 1.3, mat: 560, nghi: 2.4}, map: {L: [285, 300], toc: 135, v: 80, du: 1, ha: .84, tam: .82, mat: 760, nghi: 1.8},
    vuc:  {L: [600, 600], toc: 210, v: 0, du: 1, ha: 1.05, tam: 0.64, mat: 2000, nghi: 2.5}
  };
  /* số đàn hay số con muốn có quanh người chơi, theo bậc. SAU: tầng hợp với từng bậc; ở nông hơn thì mồi thưa đi một nửa, xuống sâu hơn thì thêm cá dữ, và càng sâu mồi càng đáng (daySau) */
  const DAN = [null, {tep: 4, neon: 3, bay: 4, vang: 2}, {neon: 4, bay: 8, vang: 3, chinh: 1}, {bay: 7, vang: 7, dia: 4, chinh: 2}, {bay: 6, vang: 7, dia: 9, ngu: 1, chinh: 4, nhong: 2}, {vang: 5, dia: 9, ngu: 4, chinh: 5, nhong: 2, map: 1}, {dia: 7, ngu: 4, chinh: 6, nhong: 4, map: 1}];
  const SAU = [0, 1, 1, 2, 3, 3, 4], DU_BAC = ['', 'vang', 'chinh', 'nhong', 'map', 'map', ''], MOI_BAC = ['', 'tep', 'neon', 'bay', 'dia', 'ngu', 'ngu'];
  /* Ngôi 1, 2, 3 của chế độ Lên ngôi: hạ Chúa vực ở ngôi này thì mở ngôi sau. ha: nhân vào giây há miệng báo trước · them: thêm cá dữ mỗi loại · san: số con săn cùng lúc · mau: số lần phải cắn đuôi · lao: số nhát lao theo số lần đã cắn · met: nhân vào giây mệt */
  const NGOI = [null, {ha: 1, them: 0, san: 2, mau: 3, lao: [1, 2, 2], met: 1}, {ha: .92, them: 1, san: 3, mau: 3, lao: [2, 2, 2], met: .92}, {ha: .85, them: 1, san: 3, mau: 4, lao: [2, 2, 3, 3], met: .85}], ngoiCua = g => NGOI[g.ngoi] || NGOI[1];
  const GIAO = {vang: 1, chinh: 1, nhong: 1, map: 1};

  function rnd(g) { let t = g.s = (g.s + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  const giua = (g, a, b) => a + rnd(g) * (b - a);

  function moVan(o) {
    o = o || {}; const che = o.che || 'ngoi', luat = che === 'ngay' ? o.luat || 'mot' : '', b = che === 'cuong' ? 2 : 1;
    const g = {st: 'play', che, luat, ngoi: che === 'ngoi' ? kep(o.ngoi | 0, 1, 3) : 1, han: che === 'cuong' ? GIO_CUONG : 0, s: (o.seed || 1) | 0, cao: o.cao || 900, t: 0, id: 1, bac: b, loai: 'guppy', qua: ['guppy'], vua: 0, no: 0, tim: luat === 'mot' ? 1 : TIM, diem: 0, chuoi: 0, chuoiT: 0, daiNhat: 0, cuong: 0, cuongT: 0, soAn: 0, soDop: 0, chon: [],
      me: {x: W / 2, y: 420, vx: 0, vy: 0, dir: 1, n: 0, L: BAC[b].L0, luot: 0, hoi: 0, lx: 1, ly: 0, mien: 1.5}, z: BAC[b].z, cam: {x: W / 2, y: 420}, ca: [], dan: [], manh: [], ban: [], rong: [], cuonT: 16, vangT: 0, thaT: 0, ev: []};
    if (b === 2) { g.loai = CHON[2][rnd(g) < .5 ? 0 : 1]; g.qua.push(g.loai); }
    for (let i = 0; i < 18; i++) { const q = i < 4 ? 0 : i < 13 ? 1 : i < 16 ? 2 : 3; let c; for (let lan = 0; lan < 8; lan++) { c = {x: Math.round(giua(g, 150, W - 150)), y: Math.round(giua(g, TANG * q + (q ? 120 : 330), TANG * (q + 1) - (q === 3 ? 420 : 160))), r: Math.round(giua(g, 90, 125) * (q ? 1.35 : 1))}; if (!g.rong.some(r => xa(r, c) < 400)) break; } g.rong.push(c); }      // mỗi bụi mọc trên một mỏm đá, không chồng lên nhau
    datCam(g, 9); for (let i = 0; i < 40; i++) dan(g, i < 24); return g;
  }
  const bac = g => BAC[g.bac], tang = g => kep(Math.floor(g.me.y / TANG) + 1, 1, 4), tocMe = g => TOC_MAN * (g.vua ? 1.22 : 1) / bac(g).z, co = (g, k) => g.qua.includes(k), daySau = g => 1 + .15 * (tang(g) - 1), timMax = g => g.luat === 'mot' ? 1 : g.vua ? TIM + 1 : TIM, canCua = g => bac(g).can * (g.che === 'cuong' ? .45 : g.luat === 'nhanh' ? 1.2 : 1), cuongDai = g => g.luat === 'lau' ? 10 : CUONG_T, luotHoi = g => LUOT_HOI * (g.luat === 'nhanh' ? .5 : 1);
  /* miệng: trước mũi, theo hướng quay đầu */
  const mieng = f => ({x: f.x + Math.cos(f.n) * f.dir * f.L * .4, y: f.y + Math.sin(f.n) * f.L * .4});
  const anDuoc = (g, f) => f.k === 'vuc' ? false : f.k === 'map' ? !!g.vua : f.L < g.me.L * (g.cuongT > 0 ? AN_CUONG : co(g, 'betta') && g.me.luot > 0 ? DU : AN);
  const doa = (g, f) => !!CA[f.k].du && !anDuoc(g, f) && f.L > g.me.L * DU;
  const nap = g => co(g, 'angel') && !g.vua && g.rong.some(r => xa(r, g.me) < r.r + g.me.L * .15);
  const duoi = f => ({x: f.x - Math.cos(f.n) * f.dir * f.L * .4, y: f.y - Math.sin(f.n) * f.L * .4});   // chót đuôi Chúa vực: chỗ duy nhất cắn được
  /* ba vòng tròn dọc thân */
  function trungThan(p, r, f, day) { for (const k of [-.3, 0, .28]) if (Math.hypot(p.x - f.x - Math.cos(f.n) * f.dir * f.L * k, p.y - f.y - Math.sin(f.n) * f.L * k) < r + f.L * day) return true; return false; }

  /* ---------- thả cá ---------- */
  function choTha(g, trong) {
    const vw = 225 / g.z, vh = g.cao / 2 / g.z; for (let i = 0; i < 8; i++) {
      let x, y; if (trong) { x = g.cam.x + giua(g, -1.7, 1.7) * vw; y = g.cam.y + giua(g, -1.6, 1.6) * vh; if (Math.hypot(x - g.me.x, y - g.me.y) < 130) continue; }
      else if (rnd(g) < .5) { x = g.cam.x + (rnd(g) < .5 ? -1 : 1) * vw * giua(g, 1.2, 1.7); y = g.cam.y + giua(g, -1.3, 1.3) * vh; } else { x = g.cam.x + giua(g, -1.5, 1.5) * vw; y = g.cam.y + (rnd(g) < .5 ? -1 : 1) * vh * giua(g, 1.15, 1.5); }
      if (x > 30 && x < W - 30 && y > 60 && y < D - 60) return {x, y};
    } return null;
  }
  /* ngoài khung nhìn kể cả chiều dài con cá: không bao giờ hiện ra trước mắt */
  const khuat = (g, x, y, L) => Math.abs(x - g.cam.x) > 225 / g.z + L * .6 || Math.abs(y - g.cam.y) > g.cao / 2 / g.z + L * .4;
  function them(g, k, x, y, d, ox, oy) { const C = CA[k], f = {id: g.id++, k, x: kep(x, 30, W - 30), y: kep(y, 55, D - 55), vx: 0, vy: 0, dir: rnd(g) < .5 ? -1 : 1, n: 0, L: Math.round(giua(g, C.L[0], C.L[1])), h: giua(g, 0, TAU), ht: giua(g, 0, 2), m: 'di', mt: 0, d: d || 0, ox: ox || 0, oy: oy || 0}; if (k === 'vuc') { f.mau = ngoiCua(g).mau; f.lao = 0; f.cho = 1.5; } g.ca.push(f); return f; }
  function thaDan(g, k, x, y, n, cuon) { const d = {id: g.id++, k, x, y, h: giua(g, 0, TAU), ht: 3, cuon: cuon ? 1 : 0}; g.dan.push(d); const r = CA[k].L[1] * (cuon ? 2.4 : 1.5); for (let i = 0; i < n; i++) { const a = giua(g, 0, TAU), q = r * Math.sqrt(giua(g, .08, 1)); them(g, k, x + Math.cos(a) * q, y + Math.sin(a) * q * .7, d.id, Math.cos(a) * q, Math.sin(a) * q * .7); } }
  function dan(g, trong) {
    const muon = DAN[g.bac], them1 = (tang(g) > SAU[g.bac] ? 1 : 0) + (g.luat === 'doi' ? 1 : 0) + ngoiCua(g).them, nong = tang(g) < SAU[g.bac], co = {}; for (const f of g.ca) if (!f.d) co[f.k] = (co[f.k] || 0) + 1; for (const d of g.dan) if (!d.cuon) co[d.k] = (co[d.k] || 0) + 1;
    const thieu = []; for (const k in muon) { let m = muon[k]; if (nong && !GIAO[k]) m = Math.ceil(m * .5); if (GIAO[k] && doaCo(g, k)) { if (k === DU_BAC[g.bac] || k === DU_BAC[g.bac - 1]) m += them1; if (g.t < 5 && !trong || trong) m = 0; else if (g.bac === 1 && g.t < 25) m = Math.min(1, m); } if ((co[k] || 0) < m) thieu.push([k, (co[k] || 0) / m]); }
    if (!thieu.length || g.ca.length > 84) return; thieu.sort((a, b) => a[1] - b[1]); const k = thieu[0][0], C = CA[k], p = choTha(g, trong); if (!p) return; if (!trong && !khuat(g, p.x, p.y, C.L[1] * (C.dan ? 3 : 1))) return;
    if (C.dan) thaDan(g, k, p.x, p.y, C.dan + (rnd(g) * 3 | 0)); else { them(g, k, p.x, p.y); if (k === 'map' && !g.vua) g.ev.push({e: 'map'}); }
  }
  /* lâu không thấy mồi trong khung nhìn thì một đàn bơi ngang qua chỗ mình */
  function moiToi(g, dt) {
    const vw = 225 / g.z, vh = g.cao / 2 / g.z; if (g.ca.some(f => Math.abs(f.x - g.cam.x) < vw && Math.abs(f.y - g.cam.y) < vh && anDuoc(g, f))) { g.vangT = 0; return; } g.vangT = (g.vangT || 0) + dt; if (g.vangT < 2.5) return; g.vangT = -2;
    const k = MOI_BAC[g.bac], r = CA[k].L[1] * 2.2, ben = g.me.x > W / 2 ? -1 : 1, x = g.cam.x + ben * (vw + r); thaDan(g, k, x > r && x < W - r ? x : g.cam.x - ben * (vw + r), g.me.y, 6); const d = g.dan[g.dan.length - 1]; d.h = d.x < g.me.x ? 0 : Math.PI; d.ht = 9;
  }
  const doaCo = (g, k) => !g.vua && CA[k].L[0] > g.me.L * DU;
  /* đàn cuộn tròn: nhiều mồi một chỗ, cá dữ rình gần đó */
  function cuon(g, dt) {
    if (g.vua || (g.cuonT -= dt) > 0) return; const p = choTha(g), k = MOI_BAC[g.bac]; if (!p || !khuat(g, p.x, p.y, CA[k].L[1] * 5)) { g.cuonT = .5; return; } g.cuonT = giua(g, 24, 32) * (g.luat === 'doi' || g.che === 'cuong' ? .45 : 1);
    thaDan(g, k, p.x, p.y, [0, 18, 18, 13, 11, 10][g.bac], true); const q = DU_BAC[g.bac]; if (doaCo(g, q) && !(q === 'map' && g.ca.some(f => f.k === 'map')) && g.ca.filter(f => doa(g, f)).length < 4) them(g, q, kep(p.x + (p.x > g.me.x ? 1 : -1) * CA[q].L[1], 40, W - 40), p.y); g.ev.push({e: 'cuonDan', x: p.x, y: p.y});
  }

  const ngoaiMan = (g, f) => { const p = mieng(f); return khuat(g, p.x, p.y, 0); };
  /* ---------- chuyển động ---------- */
  function lai(f, tx, ty, gia, dt) { const k = 1 - Math.exp(-dt * gia); f.vx += (tx - f.vx) * k; f.vy += (ty - f.vy) * k; }
  function dau(f, dt, nhanh) { const v = Math.hypot(f.vx, f.vy); if (v < 4) { f.n += (0 - f.n) * Math.min(1, dt * 3); return; } if (Math.abs(f.vx) > v * .16) f.dir = f.vx < 0 ? -1 : 1; const n = kep(Math.atan2(f.vy, Math.abs(f.vx)), -.95, .95); f.n += (n - f.n) * Math.min(1, dt * (nhanh || 7)); }
  function di(f, dt) { f.x += f.vx * dt; f.y += f.vy * dt; const m = Math.min(60, f.L * .45); if (f.x < m || f.x > W - m) { f.x = kep(f.x, m, W - m); f.vx *= -.4; f.h = Math.PI - f.h; } if (f.y < 50 || f.y > D - 50) { f.y = kep(f.y, 50, D - 50); f.vy *= -.4; f.h = -f.h; } }

  function buocMe(g, dt, vao) {
    const m = g.me, V = tocMe(g); let x = vao && vao.x || 0, y = vao && vao.y || 0; const q = Math.hypot(x, y); if (q > 1) { x /= q; y /= q; }
    m.hoi = Math.max(0, m.hoi - dt); m.mien = Math.max(0, m.mien - dt);
    if (m.luot > 0) { m.luot -= dt; const h = co(g, 'nhong') ? 3 : 2.7; lai(m, m.lx * V * h, m.ly * V * h, 30, dt); } else lai(m, x * V, y * V, q > .05 ? 9 : 2.2, dt);
    dau(m, dt, 13); m.x += m.vx * dt; m.y += m.vy * dt; const le = m.L * .42; m.x = kep(m.x, le, W - le); m.y = kep(m.y, 50, D - 50);
    const B = bac(g), dich = tron(B.L0, B.L1, Math.min(1, g.no / canCua(g))); m.L += (dich - m.L) * Math.min(1, dt * 4);
  }
  function datCam(g, dt) {
    const m = g.me, z = bac(g).z; g.z += (z - g.z) * (1 - Math.exp(-dt * 2.2)); const vw = 225 / g.z, vh = g.cao / 2 / g.z, k = 1 - Math.exp(-dt * 6), nx = m.x + kep(m.vx * .22, -vw * .25, vw * .25), ny = m.y + kep(m.vy * .16, -vh * .14, vh * .14);
    g.cam.x = kep(g.cam.x + (nx - g.cam.x) * k, Math.min(vw, W / 2), Math.max(W - vw, W / 2)); g.cam.y = kep(g.cam.y + (ny - g.cam.y) * k, Math.min(vh, D / 2), Math.max(D - vh, D / 2));
  }
  function luot(g, x, y) { const m = g.me; if (g.st !== 'play' || m.hoi > 0) return false; let q = Math.hypot(x || 0, y || 0); if (q < .05) { x = Math.cos(m.n) * m.dir; y = Math.sin(m.n); q = 1; } m.lx = x / q; m.ly = y / q; m.luot = LUOT_T * (co(g, 'arowana') ? 1.6 : 1); m.hoi = luotHoi(g); g.ev.push({e: 'luot', x: m.x, y: m.y}); return true; }

  function buocCa(g, f, dt, an, san) {
    const C = CA[f.k], m = g.me, kc = xa(f, m); f.mt = Math.max(0, f.mt - dt); f.ht -= dt; const V = tocMe(g);
    if (f.k === 'vuc' && buocVuc(g, f, dt)) return;
    if (f.m === 'choang') { lai(f, 0, 0, 5, dt); if (f.mt <= 0) f.m = 'di'; return di(f, dt); }
    if (f.m === 'ha') {                                            // há miệng: gần như đứng lại, ngắm theo mình, khóa hướng 0,2 giây cuối
      if (!doa(g, f)) { f.m = 'di'; return; } if (f.mt > .2) { const a = Math.atan2(m.y - f.y, m.x - f.x); f.ax = Math.cos(a); f.ay = Math.sin(a); } lai(f, f.ax * 18, f.ay * 18, 6, dt); if (Math.abs(f.ax) > .1) f.dir = f.ax < 0 ? -1 : 1; f.n += (kep(Math.atan2(f.ay, Math.abs(f.ax)), -.95, .95) - f.n) * Math.min(1, dt * 12);
      f.thay = ngoaiMan(g, f) ? 0 : (f.thay || 0) + dt; if (f.mt <= 0 && f.thay > 0 && f.thay < .4) f.mt = .22;      // người chơi phải thấy miệng nó ít nhất 0,4 giây rồi nó mới được lao
      if (f.mt <= 0 && ngoaiMan(g, f)) { f.m = f.k === 'vuc' ? 'di' : 'nghi'; f.mt = 1; f.cho = .8; f.lao = 0; return; }      // miệng đã ra ngoài màn thì thôi, không lao vào người từ chỗ không thấy
      if (f.mt <= 0) { f.m = 'lao'; f.mt = .26; f.thay = 0; g.ev.push({e: 'lao', k: f.k, x: f.x, y: f.y}); } return di(f, dt);
    }
    if (f.m === 'lao') { const v = C.tam * f.L * 1.35 / .26; f.vx = f.ax * v; f.vy = f.ay * v; di(f, dt); if (m.mien <= 0 && doa(g, f) && trungThan(mieng(f), f.L * (f.k === 'vuc' ? .12 : .09), m, .12)) return dop(g, f); if (f.mt <= 0) { if (f.k === 'vuc') sauLao(g, f); else { f.m = 'nghi'; f.mt = C.nghi; } } return; }
    if (an) {                                                       // mồi: bỏ chạy khi mình tới gần
      const so = m.L * (f.d ? 1.35 : 1.75) + 14; if (f.m === 'nghi') f.m = 'di';
      if (kc < so && !nap(g)) { let ax = (f.x - m.x) / (kc || 1), ay = (f.y - m.y) / (kc || 1); const le = 90; if (f.x < le) ax += (1 - f.x / le) * 1.6; if (f.x > W - le) ax -= (1 - (W - f.x) / le) * 1.6; if (f.y < le) ay += 1.6 * (1 - f.y / le); if (f.y > D - le) ay -= 1.6 * (1 - (D - f.y) / le);
        const q = Math.hypot(ax, ay) || 1, v = Math.min(C.toc * 1.9, V * .62); lai(f, ax / q * v, ay / q * v, 5, dt); dau(f, dt); return di(f, dt); }
    } else if (san && f.m !== 'nghi') {
      const p = mieng(f), gan = Math.hypot(p.x - m.x, p.y - m.y); f.m = 'san'; const v = Math.min(C.toc * 2.7, V * .74), a = Math.atan2(m.y - f.y, m.x - f.x); lai(f, Math.cos(a) * v, Math.sin(a) * v, 3.2, dt); dau(f, dt); f.duoi = (f.duoi || 0) + dt;
      if (gan < f.L * C.tam && !khuat(g, f.x, f.y, -f.L * .25)) { f.m = 'ha'; f.mt = C.ha * ngoiCua(g).ha; f.duoi = 0; f.ax = Math.cos(a); f.ay = Math.sin(a); g.ev.push({e: 'haMieng', k: f.k, id: f.id, x: f.x, y: f.y}); } else if (f.duoi > 7) { f.m = 'nghi'; f.mt = 3.5; f.duoi = 0; }
      return di(f, dt);
    } else if (f.m === 'nghi') { if (f.mt <= 0) f.m = 'di'; } else f.m = 'di';
    // bơi thong thả: theo đàn hoặc tự đi
    const d = f.d && g.dan.find(d => d.id === f.d); if (d) { let ox = f.ox, oy = f.oy; if (d.cuon) { const a = g.t * 1.5 + f.id; const r = Math.hypot(ox, oy); ox = Math.cos(a) * r; oy = Math.sin(a) * r * .75; } const tx = d.x + ox - f.x, ty = d.y + oy - f.y, q = Math.hypot(tx, ty) || 1, v = Math.min(C.toc * (d.cuon ? 2 : 1.3), q * 2.2); lai(f, tx / q * v + (d.vx || 0), ty / q * v + (d.vy || 0), 3, dt); }
    else { if (f.ht <= 0) { f.ht = giua(g, 1.6, 4); f.h = (rnd(g) < .5 ? 0 : Math.PI) + giua(g, -.5, .5); } lai(f, Math.cos(f.h) * C.toc, Math.sin(f.h) * C.toc * .7, 1.6, dt); }
    dau(f, dt, 5); di(f, dt);
  }

  /* ---------- Chúa vực ----------
     rình → bật đèn mồi hút mình lại (den) → há miệng → lao một nhát (từ lần sau hai nhát) → mệt (met): đuôi sáng lên, lúc này cắn đuôi mới ăn. Ba lần là thắng */
  function buocVuc(g, f, dt) {
    const m = g.me, kc = xa(f, m) || 1; if (f.m === 'choang' || f.m === 'ha' || f.m === 'lao') { if (f.m === 'choang') f.m = 'di'; else return false; }
    f.cho = Math.max(0, f.cho - dt);
    if (f.m === 'den') { lai(f, 0, 0, 4, dt); f.dir = m.x < f.x ? -1 : 1; f.n += (kep(Math.atan2(m.y - f.y, Math.abs(m.x - f.x)), -.6, .6) - f.n) * Math.min(1, dt * 5); const p = mieng(f), q = Math.hypot(p.x - m.x, p.y - m.y) || 1; if (q < f.L * 2.4 && q > 60 && m.luot <= 0) { m.x += (p.x - m.x) / q * 340 * dt; m.y += (p.y - m.y) / q * 340 * dt; }
      if (f.mt <= 0) { const N = ngoiCua(g); f.lao = N.lao[N.mau - f.mau]; haVuc(g, f, CA.vuc.ha * N.ha); } di(f, dt); return true; }
    if (f.m === 'met') { lai(f, 0, 0, 5, dt); f.n += (0 - f.n) * Math.min(1, dt * 4); di(f, dt); if (f.mt <= 0) { f.m = 'di'; f.cho = 1; } return true; }
    if (f.m === 'giat') { const v = 900; lai(f, f.ax * v, f.ay * v, 4, dt); dau(f, dt, 6); di(f, dt); if (f.mt <= 0) { f.m = 'di'; f.cho = 1.2; } return true; }
    f.m = 'di'; const thay = kc < CA.vuc.mat && m.y > TANG * 1.6; let tx = W / 2 + Math.cos(g.t * .3) * 600, ty = D - 700; if (thay) { const vw = 225 / g.z - f.L * .35; tx = m.x - (m.x > f.x ? 1 : -1) * f.L * .8; if (Math.abs(tx - g.cam.x) > vw) tx = m.x + (m.x > f.x ? 1 : -1) * f.L * .8; tx = kep(tx, g.cam.x - vw, g.cam.x + vw); ty = kep(m.y, g.cam.y - g.cao / 2 / g.z + 200, D - 260); }      // luôn đứng trong khung nhìn của mình rồi mới đánh
    const dx = tx - f.x, dy = ty - f.y, q = Math.hypot(dx, dy) || 1, v = Math.min(CA.vuc.toc * (thay ? 1.5 + (ngoiCua(g).mau - f.mau) * .3 : 1), q * 1.5); lai(f, dx / q * v, dy / q * v, 2, dt); dau(f, dt, 4); if (thay && Math.abs(m.x - f.x) > 60) f.dir = m.x < f.x ? -1 : 1; di(f, dt);
    if (thay && f.cho <= 0 && m.mien <= .4 && kc < f.L * 1.7 && !khuat(g, f.x, f.y, -f.L * .3)) { f.m = 'den'; f.mt = 1.25; g.ev.push({e: 'den', x: f.x, y: f.y}); } return true;
  }
  function haVuc(g, f, t) { const a = Math.atan2(g.me.y - f.y, g.me.x - f.x); f.m = 'ha'; f.mt = f.haT = t; f.ax = Math.cos(a); f.ay = Math.sin(a); g.ev.push({e: 'haMieng', k: 'vuc', id: f.id, x: f.x, y: f.y}); }
  function sauLao(g, f) { if (--f.lao > 0 && g.me.mien <= 0) return haVuc(g, f, 1.35 * ngoiCua(g).ha); f.m = 'met'; f.mt = f.metT = (MET - (ngoiCua(g).mau - f.mau) * .3) * ngoiCua(g).met; f.vx *= .2; f.vy *= .2; g.ev.push({e: 'met', x: f.x, y: f.y}); }
  function canDuoi(g, f) {
    const m = g.me, a = Math.atan2(f.y - m.y, f.x - m.x); f.mau--; g.diem += 1500; g.ev.push({e: 'canVuc', x: duoi(f).x, y: duoi(f).y, mau: f.mau}); if (f.mau <= 0) { f.chet = 1; g.diem += 6000 + g.tim * 1500; g.st = 'thang'; g.ev.push({e: 'thang', x: f.x, y: f.y}); return; }
    if (g.tim < timMax(g)) { g.tim++; g.ev.push({e: 'hoiTim', x: m.x, y: m.y}); }      // cắn trúng thì hồi một tim
    f.m = 'giat'; f.mt = .9; f.ax = Math.cos(a); f.ay = Math.sin(a) * .6; m.mien = Math.max(m.mien, 1.2);
  }

  /* ---------- ăn và bị đớp ---------- */
  function anCa(g, f, boi) {
    const C = CA[f.k], m = g.me; f.chet = 1; g.soAn++; g.chuoi++; g.chuoiT = CHUOI_T * (co(g, 'koi') ? 2 : 1); if (g.chuoi > g.daiNhat) g.daiNhat = g.chuoi;
    const d = Math.round(C.v * 10 * (1 + Math.min(20, g.chuoi - 1) * .1) * (g.cuongT > 0 ? 2 : 1) * daySau(g) * (g.luat === 'mot' ? 2 : 1)); g.diem += d; if (!g.vua) g.no += C.v * daySau(g) * (f.L < m.L * .2 ? .4 : 1);
    if (co(g, 'discus') && g.chuoi % 20 === 0 && g.tim < timMax(g) && g.che !== 'cuong') { g.tim++; g.ev.push({e: 'hoiTim', x: m.x, y: m.y}); }
    if (g.cuongT <= 0 && !g.vua) { g.cuong = Math.min(1, g.cuong + (.014 + (f.L > m.L * .6 ? .02 : 0)) * (g.che === 'cuong' ? 2.2 : g.luat === 'lau' ? .8 : 1)); if (g.cuong >= 1) { g.cuongT = cuongDai(g); for (const q of g.ca) if (anDuoc(g, q) && (q.m === 'ha' || q.m === 'san')) q.m = 'di'; g.ev.push({e: 'cuong'}); } }
    g.ev.push({e: 'an', k: f.k, x: f.x, y: f.y, d, c: g.chuoi, L: f.L, boi: boi || 0});
  }
  function dop(g, f) {
    const m = g.me; f.m = 'nghi'; f.mt = CA[f.k].nghi + .8; if (f.k === 'vuc') { f.m = 'di'; f.cho = 2.4; f.lao = 0; } m.mien = MIEN_DOP; m.luot = 0; g.soDop++; if (g.che === 'cuong') g.han = Math.max(.01, g.han - PHAT_GIO); else g.tim--; g.chuoi = 0; g.cuong *= .5; m.vx = f.ax * tocMe(g) * 1.6; m.vy = f.ay * tocMe(g) * 1.6;
    const mat = g.vua ? 0 : Math.min(g.no, canCua(g) * .2); g.no -= mat; if (g.tim > 0 && !g.vua) for (let i = 0; i < 5; i++) { const a = giua(g, 0, TAU), v = giua(g, .5, 1) * m.L * 2; g.manh.push({x: m.x, y: m.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 5.5, v: mat * .16}); }
    g.ev.push({e: 'dop', k: f.k, x: m.x, y: m.y, tim: g.tim}); if (g.tim <= 0) { g.st = 'thua'; g.vi = f.k; g.ev.push({e: 'thua', k: f.k}); }
  }
  function anQuanh(g, dt) {
    const m = g.me, p = mieng(m), r = m.L * (g.cuongT > 0 ? .3 : .2) * (co(g, 'nhong') && m.luot > 0 ? 2 : 1);
    for (const f of g.ca) {
      if (f.chet) continue; if (f.k === 'vuc') { const q = duoi(f); if (f.m === 'met' && Math.hypot(q.x - p.x, q.y - p.y) < r + f.L * .14) { canDuoi(g, f); if (g.st !== 'play') return; } continue; } const an = anDuoc(g, f), kc = xa(f, p);
      if (kc > m.L * 3 + f.L) continue;
      if (an) {
        if (co(g, 'goldfish') && f.L < m.L * .62 && kc < m.L * 2.1 && (f.x - m.x) * m.dir > -m.L * .2) { const k = (1 - kc / (m.L * 2.1)) * 6 * m.L * dt; f.x += (p.x - f.x) / (kc || 1) * k; f.y += (p.y - f.y) / (kc || 1) * k; f.hut = 1; }
        if (!trungThan(p, r, f, .12) && !(f.L < m.L * .6 && kc < m.L * .75 && trungThan(f, 0, m, .15))) continue;      // mồi nhỏ lọt vào thân mình cũng tính là nuốt
        anCa(g, f);
      } else if (co(g, 'betta') && m.luot > 0 && f.m !== 'choang' && f.m !== 'lao' && f.k !== 'map' && trungThan(p, r, f, .12)) { f.m = 'choang'; f.mt = 1.6; f.vx = m.lx * 160; f.vy = m.ly * 160; g.ev.push({e: 'choang', x: f.x, y: f.y}); }
    }
    for (const q of g.manh) { q.t -= dt; q.x = kep(q.x + q.vx * dt, 10, W - 10); q.y = kep(q.y + q.vy * dt, 40, D - 40); q.vx *= 1 - dt * 2.5; q.vy *= 1 - dt * 2.5; if (q.t < 4.9 && Math.hypot(q.x - m.x, q.y - m.y) < m.L * .6) { q.t = 0; g.no += q.v; g.ev.push({e: 'manh', x: q.x, y: q.y}); } } g.manh = g.manh.filter(q => q.t > 0);
  }
  function buocBan(g, dt) {
    if (!co(g, 'neon')) { g.ban = []; return; } const m = g.me, u = m.L / 72; while (g.ban.length < 3) g.ban.push({x: m.x, y: m.y, vx: 0, vy: 0, dir: m.dir, n: 0, L: 34, nghi: 0}); for (const b of g.ban) b.L = 34 * u;
    g.ban.forEach((b, i) => { b.nghi = Math.max(0, b.nghi - dt); let dich = null, kc = 190 * u; if (!b.nghi) for (const f of g.ca) if (!f.chet && f.L < 40 * u && anDuoc(g, f) && xa(f, m) < 230 * u) { const q = xa(f, b); if (q < kc) { kc = q; dich = f; } }
      const a = g.t * .9 + i * TAU / 3, tx = dich ? dich.x : m.x - m.dir * 50 * u + Math.cos(a) * 58 * u, ty = dich ? dich.y : m.y + Math.sin(a) * 52 * u, q = Math.hypot(tx - b.x, ty - b.y) || 1, v = Math.min((dich ? 300 : 470) * u, q * 5); lai(b, (tx - b.x) / q * v, (ty - b.y) / q * v, 8, dt); dau(b, dt, 10); b.x += b.vx * dt; b.y += b.vy * dt; if (dich && kc < 22 * u) { anCa(g, dich, 1); b.nghi = .9; } });
  }

  /* ---------- lên bậc ---------- */
  function lenBac(g) {
    if (g.che === 'cuong' && g.bac === 5) { g.no = canCua(g); return; } g.manh = []; if (CHON[g.bac + 1]) { g.st = 'loai'; g.chon = CHON[g.bac + 1].slice(); g.ev.push({e: 'lenBac', bac: g.bac + 1}); return; }
    g.bac = 6; g.loai = 'map'; g.qua.push('map'); g.vua = 1; g.me.L = BAC[6].L0; g.no = 0; g.cuongT = 0; g.cuong = 0; g.tim = timMax(g); g.me.mien = 3; g.me.luot = 0; for (const f of g.ca) { if (f.m !== 'choang') f.m = 'di'; f.mt = 0; }
    // Chúa vực hiện ra ngoài khung nhìn của độ phóng mới, ưu tiên dưới đáy
    const L = CA.vuc.L[0], vw = 225 / BAC[6].z + L * .65, vh = g.cao / 2 / BAC[6].z + L * .45, cx = kep(g.me.x, 225 / BAC[6].z, W - 225 / BAC[6].z), cy = kep(g.me.y, g.cao / 2 / BAC[6].z, D - g.cao / 2 / BAC[6].z); let cho = [[W / 2, D - 600], [360, D - 600], [W - 360, D - 600], [W / 2, cy + (cy < D / 2 ? 1 : -1) * (vh * 1.3)]].find(q => Math.abs(q[0] - cx) > vw * 1.3 || Math.abs(q[1] - cy) > vh * 1.25);
    if (!cho) cho = [W / 2, kep(cy - vh * 1.3, 300, D - 300)]; them(g, 'vuc', cho[0], cho[1]); g.ev.push({e: 'vua'});
  }
  function chonLoai(g, k) {
    if (g.st !== 'loai' || !g.chon.includes(k)) return false; g.bac++; g.loai = k; g.qua.push(k); g.no = 0; g.chon = []; g.st = 'play'; g.tim = Math.min(timMax(g), g.tim + 1); g.me.mien = 2.6; g.me.luot = 0; g.me.hoi = 0; g.cuonT = Math.min(g.cuonT, 9);
    for (const f of g.ca) { if (f.m !== 'choang') f.m = 'di'; f.mt = 0; } g.ev.push({e: 'hoa', k, x: g.me.x, y: g.me.y}); return true;
  }

  function step(g, dt, vao) {
    if (g.st !== 'play') return; g.t += dt; if (g.che === 'cuong' && (g.han -= dt) <= 0) { g.han = 0; g.st = 'thang'; g.ev.push({e: 'hetGio'}); return; } buocMe(g, dt, vao); datCam(g, dt);
    if (g.chuoiT > 0 && (g.chuoiT -= dt) <= 0) { g.chuoi = 0; } if (g.cuongT > 0) { g.cuong = g.cuongT / cuongDai(g); if ((g.cuongT -= dt) <= 0) { g.cuongT = 0; g.cuong = 0; g.me.mien = Math.max(g.me.mien, 1); g.ev.push({e: 'hetCuong'}); } }
    for (const d of g.dan) { if ((d.ht -= dt) <= 0) { d.ht = giua(g, 2.5, 5); d.h = (rnd(g) < .5 ? 0 : Math.PI) + giua(g, -.45, .45); } const v = d.cuon ? 8 : CA[d.k].toc * .7; d.vx = Math.cos(d.h) * v; d.vy = Math.sin(d.h) * v; d.x = kep(d.x + d.vx * dt, 60, W - 60); d.y = kep(d.y + d.vy * dt, 80, D - 80); }
    // nhiều nhất hai con săn cùng lúc (Ngôi 2, 3: ba con): con gần nhất được săn trước
    const kin = nap(g) || g.me.mien > 1 || g.vua; const tho = kin ? [] : g.ca.filter(f => doa(g, f) && f.m !== 'nghi' && f.m !== 'choang' && xa(f, g.me) < CA[f.k].mat * (f.m === 'san' ? 1.35 : 1) * (co(g, 'angel') ? .75 : 1)).sort((a, b) => xa(a, g.me) - xa(b, g.me)).slice(0, ngoiCua(g).san);
    for (const f of g.ca) { f.hut = 0; buocCa(g, f, dt, anDuoc(g, f), tho.includes(f)); if (g.st !== 'play') return; }
    anQuanh(g, dt); if (g.st !== 'play') return; buocBan(g, dt);
    const vw = 225 / g.z, vh = g.cao / 2 / g.z; g.ca = g.ca.filter(f => !f.chet && (f.k === 'vuc' || Math.abs(f.x - g.cam.x) < vw * 2 + f.L + 60 && Math.abs(f.y - g.cam.y) < vh * 1.8 + f.L + 60)); g.dan = g.dan.filter(d => g.ca.some(f => f.d === d.id));
    g.thaT -= dt; if (g.thaT <= 0) { g.thaT = .14; dan(g); } moiToi(g, dt); cuon(g, dt); if (!g.vua && g.no >= canCua(g)) lenBac(g);
  }
  /* ---------- lưu và Vàng (trần riêng 60 mỗi ngày) ---------- */
  const TRAN = 60, VANG_BAC = [0, 0, 0, 1, 2, 3, 4], VANG_THANG = 7, MOC_CUONG = [60000, 140000, 240000], VANG_NGAY = [3, 4, 5], n0 = v => { v = Math.floor(Number(v) || 0); return v > 0 && v < 1e12 ? v : 0; };
  /* mo: ngôi cao nhất đã mở; 4 là đã hạ Chúa vực ở cả ba ngôi. ngoi: ngôi đang chọn. best là kỷ lục Ngôi 1 */
  function docLuu(s) { s = s && typeof s === 'object' ? s : {}; const q = s.ngay && typeof s.ngay === 'object' ? s.ngay : {}; return {best: n0(s.best), best2: n0(s.best2), best3: n0(s.best3), mo: Math.max(1, Math.min(4, n0(s.mo) || (n0(s.thang) ? 2 : 1))), ngoi: Math.max(1, Math.min(3, n0(s.ngoi) || 1)), bestC: n0(s.bestC), thang: n0(s.thang), van: n0(s.van), nhanh: n0(s.nhanh), day: typeof s.day === 'string' ? s.day : '', goldToday: n0(s.goldToday), gold: n0(s.gold), ngay: {d: typeof q.d === 'string' ? q.d : '', best: n0(q.best), moc: n0(q.moc) & 7}}; }
  /* mốc Thử thách ngày: 1 tới bậc 3 · 2 tới bậc 5 · 4 hạ Chúa vực */
  const mocNgay = g => (g.bac >= 3 ? 1 : 0) | (g.bac >= 5 ? 2 : 0) | (g.st === 'thang' ? 4 : 0);
  function ghi(luu, g, day) {
    day = day || ''; if (luu.day !== day) { luu.day = day; luu.goldToday = 0; } luu.van++; let v = 0, kyLuc = false, best = 0; const thang = g.st === 'thang' && g.che !== 'cuong';
    if (g.che === 'cuong') { v = MOC_CUONG.filter(m => g.diem >= m).length; kyLuc = g.diem > luu.bestC; if (kyLuc) luu.bestC = g.diem; best = luu.bestC; }
    else if (g.che === 'ngay') { const d = g.ngay || day, q = luu.ngay = luu.ngay.d === d ? luu.ngay : {d, best: 0, moc: 0}, m = mocNgay(g); VANG_NGAY.forEach((x, i) => { if (m & ~q.moc & 1 << i) v += x; }); q.moc |= m; kyLuc = g.diem > q.best; if (kyLuc) q.best = g.diem; best = q.best; }
    else { v = thang ? VANG_THANG : VANG_BAC[g.bac]; const b = 'best' + (g.ngoi > 1 ? g.ngoi : ''); kyLuc = g.diem > luu[b]; if (kyLuc) luu[b] = g.diem; best = luu[b]; if (thang && (!luu.nhanh || g.t < luu.nhanh)) luu.nhanh = Math.floor(g.t); }
    let moi = 0; if (thang) { luu.thang++; const m = g.che === 'ngoi' ? g.ngoi + 1 : 2; if (m > luu.mo) { luu.mo = m; if (m <= 3) moi = luu.ngoi = m; } } const tra = Math.max(0, Math.min(v, TRAN - luu.goldToday)); luu.goldToday += tra; luu.gold += tra; return {kyLuc, best, moi, vang: tra, muc: v, tran: tra < v};
  }
  return {W, D, TANG, MET, NGOI, ngoiCua, BAC, CHON, SAU, CA, TIM, CUONG_T, LUOT_HOI, GIO_CUONG, LUAT, TRAN, MOC_CUONG, VANG_BAC, VANG_THANG, VANG_NGAY, ngayCua, tang, co, canCua, timMax, luotHoi, duoi, mocNgay, moVan, step, luot, chonLoai, anDuoc, doa, mieng, nap, docLuu, ghi};
});
