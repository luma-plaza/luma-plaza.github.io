/* LUMA REEF — Vua Rạn: luật thuần logic (chạy được trong Node). Thiết kế: docs/superpowers/specs/2026-12-23-vua-ran-design.md.
   Trạng thái g chỉ gồm số, chuỗi, mảng. Đơn vị: điểm của biển (W × D), y tăng xuống dưới; giây. Màn hình rộng 450 điểm nhìn thấy 450 / g.z điểm biển.
   Dùng: g = moVan({seed, cao}); step(g, dt, {x, y}) với x, y trong -1..1 là hướng kéo tay; luot(g, x, y); chonLoai(g, loài) khi g.st === 'loai'. Sự kiện cho phần vẽ và tiếng: g.ev (đọc xong thì xóa).
   g.st: play · loai (dừng, chờ chọn loài) · thang · thua */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.VUA_CORE = factory();
})(this, function () {
  'use strict';
  const W = 1500, D = 2600, TANG = 1300, TAU = Math.PI * 2, kep = (x, a, b) => x < a ? a : x > b ? b : x, xa = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), tron = (a, b, k) => a + (b - a) * k;
  const AN = .86, DU = 1.25, AN_CUONG = 2.2, TOC_MAN = 330, CUONG_T = 6, CHUOI_T = 1.6, LUOT_T = .24, LUOT_HOI = 1.05, MIEN_DOP = 1.8, TIM = 3;
  /* L0, L1: chiều dài lúc vào bậc và lúc đầy bậc · can: lượng mồi để đầy · z: độ phóng của camera */
  const BAC = [null, {L0: 40, L1: 62, can: 100, z: 1.65}, {L0: 72, L1: 104, can: 420, z: 1}, {L0: 122, L1: 172, can: 850, z: .62}], VUA = {L: 300, z: .4};
  const CHON = {2: ['neon', 'goldfish'], 3: ['betta', 'angel']};
  /* cá trong biển. L: chiều dài [nhỏ, lớn] · toc · v: giá trị mồi · dan: số con một đàn · du: loài dữ, há (giây há miệng báo trước), tam (tầm lao, lần chiều dài), mat (tầm nhìn), nghi (nghỉ sau cú đớp) */
  const CA = {
    tep:  {L: [15, 19], toc: 46, v: 1, dan: 9}, neon: {L: [27, 32], toc: 62, v: 3, dan: 5}, bay: {L: [47, 53], toc: 66, v: 6},
    vang: {L: [79, 88], toc: 70, v: 10, du: 1, ha: .6, tam: .8, mat: 250, nghi: 1.8}, dia: {L: [94, 103], toc: 58, v: 13},
    koi:  {L: [132, 145], toc: 92, v: 20, du: 1, ha: .62, tam: .8, mat: 380, nghi: 1.7},
    nhong: {L: [218, 230], toc: 130, v: 40, du: 1, ha: .8, tam: 1.5, mat: 620, nghi: 2.4}, map: {L: [250, 250], toc: 125, v: 0, du: 1, ha: .72, tam: .85, mat: 700, nghi: 1.6}
  };
  /* số đàn hay số con muốn có quanh người chơi, theo [tầng][bậc] */
  const DAN = [null,
    {1: {tep: 4, neon: 3, bay: 4, vang: 2}, 2: {neon: 4, bay: 8, vang: 4, koi: 1}, 3: {bay: 6, vang: 7, dia: 4, koi: 3, nhong: 1}},
    {1: {tep: 3, neon: 3, bay: 4, vang: 2, koi: 1}, 2: {neon: 3, bay: 8, vang: 5, koi: 3, nhong: 1}, 3: {vang: 9, dia: 7, koi: 4, nhong: 1, map: 1}}];
  const GIAO = {vang: 1, koi: 1, nhong: 1, map: 1};

  function rnd(g) { let t = g.s = (g.s + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  const giua = (g, a, b) => a + rnd(g) * (b - a);

  function moVan(o) {
    o = o || {}; const g = {st: 'play', s: (o.seed || 1) | 0, cao: o.cao || 900, t: 0, id: 1, bac: 1, loai: 'guppy', qua: ['guppy'], vua: 0, no: 0, tim: TIM, diem: 0, chuoi: 0, chuoiT: 0, daiNhat: 0, cuong: 0, cuongT: 0, soAn: 0, soDop: 0, chon: [],
      me: {x: W / 2, y: 420, vx: 0, vy: 0, dir: 1, n: 0, L: BAC[1].L0, luot: 0, hoi: 0, lx: 1, ly: 0, mien: 1.5}, z: BAC[1].z, cam: {x: W / 2, y: 420}, ca: [], dan: [], manh: [], ban: [], rong: [], cuonT: 16, ev: []};
    for (let i = 0; i < 10; i++) { const y = i < 3 ? giua(g, 260, TANG - 100) : giua(g, TANG, D - 150); g.rong.push({x: Math.round(giua(g, 90, W - 90)), y: Math.round(y), r: Math.round(giua(g, 85, 135))}); }
    datCam(g, 9); for (let i = 0; i < 40; i++) dan(g, i < 24); return g;
  }
  const bac = g => BAC[g.bac], tang = g => g.me.y < TANG ? 1 : 2, tocMe = g => TOC_MAN / (g.vua ? VUA.z : bac(g).z);
  /* miệng: trước mũi, theo hướng quay đầu */
  const mieng = f => ({x: f.x + Math.cos(f.n) * f.dir * f.L * .4, y: f.y + Math.sin(f.n) * f.L * .4});
  const anDuoc = (g, f) => f.k === 'map' ? !!g.vua : f.L < g.me.L * (g.cuongT > 0 ? AN_CUONG : g.loai === 'betta' && g.me.luot > 0 && !g.vua ? DU : AN);
  const doa = (g, f) => !!CA[f.k].du && !anDuoc(g, f) && f.L > g.me.L * DU;
  const nap = g => g.loai === 'angel' && !g.vua && g.rong.some(r => xa(r, g.me) < r.r);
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
  function them(g, k, x, y, d, ox, oy) { const C = CA[k], f = {id: g.id++, k, x: kep(x, 30, W - 30), y: kep(y, 55, D - 55), vx: 0, vy: 0, dir: rnd(g) < .5 ? -1 : 1, n: 0, L: Math.round(giua(g, C.L[0], C.L[1])), h: giua(g, 0, TAU), ht: giua(g, 0, 2), m: 'di', mt: 0, d: d || 0, ox: ox || 0, oy: oy || 0}; if (k === 'map') f.mau = 3; g.ca.push(f); return f; }
  function thaDan(g, k, x, y, n, cuon) { const d = {id: g.id++, k, x, y, h: giua(g, 0, TAU), ht: 3, cuon: cuon ? 1 : 0}; g.dan.push(d); const r = CA[k].L[1] * (cuon ? 2.4 : 1.5); for (let i = 0; i < n; i++) { const a = giua(g, 0, TAU), q = r * Math.sqrt(giua(g, .08, 1)); them(g, k, x + Math.cos(a) * q, y + Math.sin(a) * q * .7, d.id, Math.cos(a) * q, Math.sin(a) * q * .7); } }
  function dan(g, trong) {
    if (g.vua) return; const muon = DAN[tang(g)][g.bac], co = {}; for (const f of g.ca) if (!f.d) co[f.k] = (co[f.k] || 0) + 1; for (const d of g.dan) if (!d.cuon) co[d.k] = (co[d.k] || 0) + 1;
    const thieu = []; for (const k in muon) { let m = muon[k]; if (GIAO[k] && doaCo(g, k)) { if (g.t < 5 && !trong || trong) m = 0; else if (g.bac === 1 && g.t < 25) m = Math.min(1, m); } if ((co[k] || 0) < m) thieu.push([k, (co[k] || 0) / m]); }
    if (!thieu.length || g.ca.length > 84) return; thieu.sort((a, b) => a[1] - b[1]); const k = thieu[0][0], C = CA[k], p = choTha(g, trong); if (!p) return; if (!trong && !khuat(g, p.x, p.y, C.L[1] * (C.dan ? 3 : 1))) return;
    if (C.dan) thaDan(g, k, p.x, p.y, C.dan + (rnd(g) * 3 | 0)); else { them(g, k, p.x, p.y); if (k === 'map') g.ev.push({e: 'map'}); }
  }
  /* lâu không thấy mồi trong khung nhìn thì một đàn bơi ngang qua chỗ mình */
  function moiToi(g, dt) {
    const vw = 225 / g.z, vh = g.cao / 2 / g.z; if (g.vua || g.ca.some(f => Math.abs(f.x - g.cam.x) < vw && Math.abs(f.y - g.cam.y) < vh && anDuoc(g, f))) { g.vangT = 0; return; } g.vangT = (g.vangT || 0) + dt; if (g.vangT < 2.5) return; g.vangT = -2;
    const k = g.bac === 1 ? 'tep' : g.bac === 2 ? 'neon' : 'bay', r = CA[k].L[1] * 2.2, ben = g.me.x > W / 2 ? -1 : 1, x = g.cam.x + ben * (vw + r); thaDan(g, k, x > r && x < W - r ? x : g.cam.x - ben * (vw + r), g.me.y, 6); const d = g.dan[g.dan.length - 1]; d.h = d.x < g.me.x ? 0 : Math.PI; d.ht = 9;
  }
  const doaCo = (g, k) => CA[k].L[0] > g.me.L * DU;
  /* đàn cuộn tròn: nhiều mồi một chỗ, cá dữ rình gần đó */
  function cuon(g, dt) {
    if (g.vua || (g.cuonT -= dt) > 0) return; const p = choTha(g), k = g.bac === 1 ? 'tep' : g.bac === 2 ? 'neon' : 'bay'; if (!p || !khuat(g, p.x, p.y, CA[k].L[1] * 5)) { g.cuonT = .5; return; } g.cuonT = giua(g, 24, 32);
    thaDan(g, k, p.x, p.y, g.bac === 3 ? 13 : 18, true); const q = ['', 'vang', 'koi', 'nhong'][g.bac]; if (g.ca.filter(f => doa(g, f)).length < 4) them(g, q, kep(p.x + (p.x > g.me.x ? 1 : -1) * CA[q].L[1], 40, W - 40), p.y); g.ev.push({e: 'cuonDan', x: p.x, y: p.y});
  }

  /* ---------- chuyển động ---------- */
  function lai(f, tx, ty, gia, dt) { const k = 1 - Math.exp(-dt * gia); f.vx += (tx - f.vx) * k; f.vy += (ty - f.vy) * k; }
  function dau(f, dt, nhanh) { const v = Math.hypot(f.vx, f.vy); if (v < 4) { f.n += (0 - f.n) * Math.min(1, dt * 3); return; } if (Math.abs(f.vx) > v * .16) f.dir = f.vx < 0 ? -1 : 1; const n = kep(Math.atan2(f.vy, Math.abs(f.vx)), -.95, .95); f.n += (n - f.n) * Math.min(1, dt * (nhanh || 7)); }
  function di(f, dt) { f.x += f.vx * dt; f.y += f.vy * dt; const m = Math.min(60, f.L * .45); if (f.x < m || f.x > W - m) { f.x = kep(f.x, m, W - m); f.vx *= -.4; f.h = Math.PI - f.h; } if (f.y < 50 || f.y > D - 50) { f.y = kep(f.y, 50, D - 50); f.vy *= -.4; f.h = -f.h; } }

  function buocMe(g, dt, vao) {
    const m = g.me, V = tocMe(g); let x = vao && vao.x || 0, y = vao && vao.y || 0; const q = Math.hypot(x, y); if (q > 1) { x /= q; y /= q; }
    m.hoi = Math.max(0, m.hoi - dt); m.mien = Math.max(0, m.mien - dt);
    if (m.luot > 0) { m.luot -= dt; lai(m, m.lx * V * 2.7, m.ly * V * 2.7, 30, dt); } else lai(m, x * V, y * V, q > .05 ? 9 : 2.2, dt);
    dau(m, dt, 13); m.x += m.vx * dt; m.y += m.vy * dt; const le = m.L * .42; m.x = kep(m.x, le, W - le); m.y = kep(m.y, 50, D - 50);
    const B = bac(g), dich = g.vua ? VUA.L : tron(B.L0, B.L1, Math.min(1, g.no / B.can)); m.L += (dich - m.L) * Math.min(1, dt * 4);
  }
  function datCam(g, dt) {
    const m = g.me, z = g.vua ? VUA.z : bac(g).z; g.z += (z - g.z) * (1 - Math.exp(-dt * 2.2)); const vw = 225 / g.z, vh = g.cao / 2 / g.z, k = 1 - Math.exp(-dt * 6), nx = m.x + kep(m.vx * .22, -vw * .25, vw * .25), ny = m.y + kep(m.vy * .16, -vh * .14, vh * .14);
    g.cam.x = kep(g.cam.x + (nx - g.cam.x) * k, Math.min(vw, W / 2), Math.max(W - vw, W / 2)); g.cam.y = kep(g.cam.y + (ny - g.cam.y) * k, Math.min(vh, D / 2), Math.max(D - vh, D / 2));
  }
  function luot(g, x, y) { const m = g.me; if (g.st !== 'play' || m.hoi > 0) return false; let q = Math.hypot(x || 0, y || 0); if (q < .05) { x = Math.cos(m.n) * m.dir; y = Math.sin(m.n); q = 1; } m.lx = x / q; m.ly = y / q; m.luot = LUOT_T; m.hoi = LUOT_HOI; g.ev.push({e: 'luot', x: m.x, y: m.y}); return true; }

  function buocCa(g, f, dt, an, san) {
    const C = CA[f.k], m = g.me, kc = xa(f, m); f.mt = Math.max(0, f.mt - dt); f.ht -= dt; const V = tocMe(g);
    if (f.m === 'choang') { lai(f, 0, 0, 5, dt); if (f.mt <= 0) f.m = 'di'; return di(f, dt); }
    if (f.m === 'ha') {                                            // há miệng: gần như đứng lại, ngắm theo mình, khóa hướng 0,16 giây cuối
      if (!doa(g, f)) { f.m = 'di'; return; } if (f.mt > .16) { const a = Math.atan2(m.y - f.y, m.x - f.x); f.ax = Math.cos(a); f.ay = Math.sin(a); } lai(f, f.ax * 18, f.ay * 18, 6, dt); if (Math.abs(f.ax) > .1) f.dir = f.ax < 0 ? -1 : 1; f.n += (kep(Math.atan2(f.ay, Math.abs(f.ax)), -.95, .95) - f.n) * Math.min(1, dt * 12);
      if (f.mt <= 0) { f.m = 'lao'; f.mt = .26; g.ev.push({e: 'lao', k: f.k, x: f.x, y: f.y}); } return di(f, dt);
    }
    if (f.m === 'lao') { const v = C.tam * f.L * 1.35 / .26; f.vx = f.ax * v; f.vy = f.ay * v; di(f, dt); if (m.mien <= 0 && doa(g, f) && trungThan(mieng(f), f.L * .09, m, .12)) return dop(g, f); if (f.mt <= 0) { f.m = 'nghi'; f.mt = C.nghi; } return; }
    if (an) {                                                       // mồi: bỏ chạy khi mình tới gần
      const so = f.k === 'map' ? 9999 : m.L * (f.d ? 1.35 : 1.75) + 14; if (f.m === 'nghi') f.m = 'di';
      if (kc < so && !nap(g)) { let ax = (f.x - m.x) / (kc || 1), ay = (f.y - m.y) / (kc || 1); const le = f.k === 'map' ? 330 : 90; if (f.x < le) ax += (1 - f.x / le) * 1.6; if (f.x > W - le) ax -= (1 - (W - f.x) / le) * 1.6; if (f.y < le) ay += 1.6 * (1 - f.y / le); if (f.y > D - le) ay -= 1.6 * (1 - (D - f.y) / le);
        const q = Math.hypot(ax, ay) || 1, v = f.k === 'map' ? V * (f.mt > 0 ? 1.3 : .8) : Math.min(C.toc * 1.9, V * .62); lai(f, ax / q * v, ay / q * v, f.k === 'map' ? 3.5 : 5, dt); dau(f, dt); return di(f, dt); }
    } else if (san && f.m !== 'nghi') {
      const p = mieng(f), gan = Math.hypot(p.x - m.x, p.y - m.y); f.m = 'san'; const v = Math.min(C.toc * 2.7, V * .74), a = Math.atan2(m.y - f.y, m.x - f.x); lai(f, Math.cos(a) * v, Math.sin(a) * v, 3.2, dt); dau(f, dt); f.duoi = (f.duoi || 0) + dt;
      if (gan < f.L * C.tam && !khuat(g, f.x, f.y, -f.L * .25)) { f.m = 'ha'; f.mt = C.ha; f.duoi = 0; f.ax = Math.cos(a); f.ay = Math.sin(a); g.ev.push({e: 'haMieng', k: f.k, id: f.id, x: f.x, y: f.y}); } else if (f.duoi > 7) { f.m = 'nghi'; f.mt = 3.5; f.duoi = 0; }
      return di(f, dt);
    } else if (f.m === 'nghi') { if (f.mt <= 0) f.m = 'di'; } else f.m = 'di';
    // bơi thong thả: theo đàn hoặc tự đi
    const d = f.d && g.dan.find(d => d.id === f.d); if (d) { let ox = f.ox, oy = f.oy; if (d.cuon) { const a = g.t * 1.5 + f.id; const r = Math.hypot(ox, oy); ox = Math.cos(a) * r; oy = Math.sin(a) * r * .75; } const tx = d.x + ox - f.x, ty = d.y + oy - f.y, q = Math.hypot(tx, ty) || 1, v = Math.min(C.toc * (d.cuon ? 2 : 1.3), q * 2.2); lai(f, tx / q * v + (d.vx || 0), ty / q * v + (d.vy || 0), 3, dt); }
    else { if (f.ht <= 0) { f.ht = giua(g, 1.6, 4); f.h = (rnd(g) < .5 ? 0 : Math.PI) + giua(g, -.5, .5); } lai(f, Math.cos(f.h) * C.toc, Math.sin(f.h) * C.toc * .7, 1.6, dt); }
    dau(f, dt, 5); di(f, dt);
  }

  /* ---------- ăn và bị đớp ---------- */
  function anCa(g, f, boi) {
    const C = CA[f.k], m = g.me; f.chet = 1; g.soAn++; g.chuoi++; g.chuoiT = CHUOI_T; if (g.chuoi > g.daiNhat) g.daiNhat = g.chuoi;
    const d = Math.round(C.v * 10 * (1 + Math.min(20, g.chuoi - 1) * .1) * (g.cuongT > 0 ? 2 : 1)); g.diem += d; if (!g.vua) g.no += C.v * (f.L < m.L * .2 ? .4 : 1);
    if (g.cuongT <= 0 && !g.vua) { g.cuong = Math.min(1, g.cuong + .014 + (f.L > m.L * .6 ? .02 : 0)); if (g.cuong >= 1) { g.cuongT = CUONG_T; for (const q of g.ca) if (anDuoc(g, q) && (q.m === 'ha' || q.m === 'san')) q.m = 'di'; g.ev.push({e: 'cuong'}); } }
    g.ev.push({e: 'an', k: f.k, x: f.x, y: f.y, d, c: g.chuoi, L: f.L, boi: boi || 0});
  }
  function dop(g, f) {
    const m = g.me; f.m = 'nghi'; f.mt = CA[f.k].nghi + .8; m.mien = MIEN_DOP; m.luot = 0; g.tim--; g.soDop++; g.chuoi = 0; g.cuong *= .5; m.vx = f.ax * tocMe(g) * 1.6; m.vy = f.ay * tocMe(g) * 1.6;
    const mat = Math.min(g.no, bac(g).can * .2); g.no -= mat; if (g.tim > 0) for (let i = 0; i < 5; i++) { const a = giua(g, 0, TAU), v = giua(g, .5, 1) * m.L * 2; g.manh.push({x: m.x, y: m.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 5.5, v: mat * .16}); }
    g.ev.push({e: 'dop', k: f.k, x: m.x, y: m.y, tim: g.tim}); if (g.tim <= 0) { g.st = 'thua'; g.vi = f.k; g.ev.push({e: 'thua', k: f.k}); }
  }
  function anQuanh(g, dt) {
    const m = g.me, p = mieng(m), r = m.L * (g.cuongT > 0 ? .3 : .2);
    for (const f of g.ca) {
      if (f.chet) continue; const an = anDuoc(g, f), kc = xa(f, p);
      if (kc > m.L * 3 + f.L) continue;
      if (an) {
        if (g.loai === 'goldfish' && !g.vua && f.L < m.L * .62 && kc < m.L * 2.1 && (f.x - m.x) * m.dir > -m.L * .2) { const k = (1 - kc / (m.L * 2.1)) * 420 * dt; f.x += (p.x - f.x) / (kc || 1) * k; f.y += (p.y - f.y) / (kc || 1) * k; f.hut = 1; }
        if (!trungThan(p, r, f, .12) && !(f.L < m.L * .6 && kc < m.L * .75 && trungThan(f, 0, m, .15))) continue;      // mồi nhỏ lọt vào thân mình cũng tính là nuốt
        if (f.k === 'map') { if (f.mt > 0) continue; f.mau--; f.mt = 1.7; g.diem += 500; g.ev.push({e: 'canMap', x: f.x, y: f.y, mau: f.mau}); if (f.mau <= 0) { f.chet = 1; g.diem += 2000; g.st = 'thang'; g.ev.push({e: 'thang', x: f.x, y: f.y}); return; } }
        else anCa(g, f);
      } else if (g.loai === 'betta' && m.luot > 0 && !g.vua && f.m !== 'choang' && f.m !== 'lao' && f.k !== 'map' && trungThan(p, r, f, .12)) { f.m = 'choang'; f.mt = 1.6; f.vx = m.lx * 160; f.vy = m.ly * 160; g.ev.push({e: 'choang', x: f.x, y: f.y}); }
    }
    for (const q of g.manh) { q.t -= dt; q.x = kep(q.x + q.vx * dt, 10, W - 10); q.y = kep(q.y + q.vy * dt, 40, D - 40); q.vx *= 1 - dt * 2.5; q.vy *= 1 - dt * 2.5; if (q.t < 4.9 && Math.hypot(q.x - m.x, q.y - m.y) < m.L * .6) { q.t = 0; g.no += q.v; g.ev.push({e: 'manh', x: q.x, y: q.y}); } } g.manh = g.manh.filter(q => q.t > 0);
  }
  function buocBan(g, dt) {
    if (g.loai !== 'neon' || g.vua) { g.ban = []; return; } const m = g.me; while (g.ban.length < 3) g.ban.push({x: m.x, y: m.y, vx: 0, vy: 0, dir: m.dir, n: 0, L: 34, nghi: 0});
    g.ban.forEach((b, i) => { b.nghi = Math.max(0, b.nghi - dt); let dich = null, kc = 190; if (!b.nghi) for (const f of g.ca) if (!f.chet && f.L < 40 && xa(f, m) < 230) { const q = xa(f, b); if (q < kc) { kc = q; dich = f; } }
      const a = g.t * .9 + i * TAU / 3, tx = dich ? dich.x : m.x - m.dir * 50 + Math.cos(a) * 58, ty = dich ? dich.y : m.y + Math.sin(a) * 52, q = Math.hypot(tx - b.x, ty - b.y) || 1, v = Math.min(dich ? 300 : 470, q * 5); lai(b, (tx - b.x) / q * v, (ty - b.y) / q * v, 8, dt); dau(b, dt, 10); b.x += b.vx * dt; b.y += b.vy * dt; if (dich && kc < 22) { anCa(g, dich, 1); b.nghi = .9; } });
  }

  /* ---------- lên bậc ---------- */
  function lenBac(g) {
    g.manh = []; if (CHON[g.bac + 1]) { g.st = 'loai'; g.chon = CHON[g.bac + 1].slice(); g.ev.push({e: 'lenBac', bac: g.bac + 1}); return; }
    g.vua = 1; g.no = bac(g).can; g.cuongT = 0; g.cuong = 0; g.me.mien = 3; g.ev.push({e: 'vua'}); for (const f of g.ca) if (f.m !== 'choang') { f.m = 'di'; f.mt = 0; }
    let s = g.ca.find(f => f.k === 'map'); if (!s) s = them(g, 'map', kep(W - g.me.x, 200, W - 200), g.cam.y + (g.cam.y < D / 2 ? 1 : -1) * (g.cao / 2 / g.z + 260)); s.mau = 3;
  }
  function chonLoai(g, k) {
    if (g.st !== 'loai' || !g.chon.includes(k)) return false; g.bac++; g.loai = k; g.qua.push(k); g.no = 0; g.chon = []; g.st = 'play'; g.tim = Math.min(TIM, g.tim + 1); g.me.mien = 2.6; g.me.luot = 0; g.me.hoi = 0; g.cuonT = Math.min(g.cuonT, 9);
    for (const f of g.ca) { if (f.m !== 'choang') f.m = 'di'; f.mt = 0; } g.ev.push({e: 'hoa', k, x: g.me.x, y: g.me.y}); return true;
  }

  function step(g, dt, vao) {
    if (g.st !== 'play') return; g.t += dt; buocMe(g, dt, vao); datCam(g, dt);
    if (g.chuoiT > 0 && (g.chuoiT -= dt) <= 0) { g.chuoi = 0; } if (g.cuongT > 0) { g.cuong = g.cuongT / CUONG_T; if ((g.cuongT -= dt) <= 0) { g.cuongT = 0; g.cuong = 0; g.me.mien = Math.max(g.me.mien, 1); g.ev.push({e: 'hetCuong'}); } }
    for (const d of g.dan) { if ((d.ht -= dt) <= 0) { d.ht = giua(g, 2.5, 5); d.h = (rnd(g) < .5 ? 0 : Math.PI) + giua(g, -.45, .45); } const v = d.cuon ? 8 : CA[d.k].toc * .7; d.vx = Math.cos(d.h) * v; d.vy = Math.sin(d.h) * v; d.x = kep(d.x + d.vx * dt, 60, W - 60); d.y = kep(d.y + d.vy * dt, 80, D - 80); }
    // nhiều nhất hai con săn cùng lúc: con gần nhất được săn trước
    const kin = nap(g) || g.me.mien > 1 || g.vua; const tho = kin ? [] : g.ca.filter(f => doa(g, f) && f.m !== 'nghi' && f.m !== 'choang' && xa(f, g.me) < CA[f.k].mat * (f.m === 'san' ? 1.35 : 1) * (g.loai === 'angel' ? .7 : 1)).sort((a, b) => xa(a, g.me) - xa(b, g.me)).slice(0, 2);
    for (const f of g.ca) { f.hut = 0; buocCa(g, f, dt, anDuoc(g, f), tho.includes(f)); if (g.st !== 'play') return; }
    anQuanh(g, dt); if (g.st !== 'play') return; buocBan(g, dt);
    const vw = 225 / g.z, vh = g.cao / 2 / g.z; g.ca = g.ca.filter(f => !f.chet && (f.k === 'map' && g.vua || Math.abs(f.x - g.cam.x) < vw * 2 + f.L + 60 && Math.abs(f.y - g.cam.y) < vh * 1.8 + f.L + 60)); g.dan = g.dan.filter(d => g.ca.some(f => f.d === d.id));
    g.thaT = (g.thaT || 0) - dt; if (g.thaT <= 0) { g.thaT = .14; dan(g); } moiToi(g, dt); cuon(g, dt); if (!g.vua && g.no >= bac(g).can) lenBac(g);
  }
  const docLuu = s => { s = s && typeof s === 'object' ? s : {}; return {best: Math.max(0, s.best | 0), thang: Math.max(0, s.thang | 0), van: Math.max(0, s.van | 0), nhanh: Math.max(0, s.nhanh | 0)}; };
  function ghi(luu, g) { const r = {kyLuc: g.diem > luu.best}; luu.van++; if (r.kyLuc) luu.best = g.diem; if (g.st === 'thang') { luu.thang++; if (!luu.nhanh || g.t < luu.nhanh) luu.nhanh = Math.floor(g.t); } return r; }
  return {W, D, TANG, BAC, VUA, CHON, CA, TIM, CUONG_T, LUOT_HOI, moVan, step, luot, chonLoai, anDuoc, doa, mieng, nap, docLuu, ghi};
});
