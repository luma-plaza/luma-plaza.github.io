/* LUMA REEF — Giữ Rạn: luật chơi thuần logic (chạy được trong Node). Thiết kế: docs/KE-HOACH-GIU-RAN.md.
   Mọi trạng thái nằm trong g, chỉ gồm số, chuỗi, mảng: gửi nguyên cho máy người xem được. Đơn vị: điểm của khung 450 rộng; y tăng xuống dưới; giây.
   Dùng: g = moVan(man, {top, bot, bao}); step(g, dt); mua(g, ô); tha(g, x, y); vuot(g, x0, y0, x1, y1); ban(g, x, y). Sự kiện cho phần vẽ và tiếng: g.ev (đọc xong thì xóa). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.RAN_CORE = factory();
})(this, function () {
  'use strict';
  const W = 450, kep = (x, a, b) => x < a ? a : x > b ? b : x, xa = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const TOI_DA = 14, GIA_MOI = 5, LA_T = 9, BAO_T = 4, NGOC_NAM = 5, CHUOI_T = .9, NHIP_BAN = .19;
  const GIA_NGOC = [0, 15, 35, 90, 200];

  /* doi: giây từ no tới đói lả · no: số bữa để lên cỡ nhỡ, cỡ lớn · nha: loại ngọc theo cỡ (con, nhỡ, lớn) · nhip: giây giữa hai lần nhả · co: chiều dài lúc lớn · toc: tốc độ */
  const LOAI = {
    guppy:    {ten: 'Cá Bảy Màu', gia: 100, doi: 30, no: [2, 5], nha: [0, 1, 2], nhip: 8.5, co: 92, toc: 62, nho: 1},
    goldfish: {ten: 'Cá Vàng', gia: 140, doi: 56, no: [2, 4], nha: [0, 1, 2], nhip: 11, co: 100, toc: 46, nho: 1},
    neon:     {ten: 'Cá Neon', gia: 160, doi: 34, no: [1, 3], nha: [0, 1, 1], nhip: 9.5, co: 72, toc: 74, nho: 1, dan: 3},
    betta:    {ten: 'Cá Betta', gia: 260, doi: 40, no: [2, 4], nha: [0, 1, 1], nhip: 12, co: 102, toc: 58, can: 1},
    angel:    {ten: 'Cá Thiên Thần', gia: 300, doi: 42, no: [2, 4], nha: [0, 1, 1], nhip: 12, co: 100, toc: 44, hut: 1},
    koi:      {ten: 'Cá Koi', gia: 420, doi: 34, no: [3, 7], nha: [0, 2, 3], nhip: 10.5, co: 134, toc: 54},
    discus:   {ten: 'Cá Đĩa', gia: 320, doi: 44, no: [2, 4], nha: [0, 1, 2], nhip: 11, co: 100, toc: 38, diu: 1},
    arowana:  {ten: 'Cá Rồng', gia: 800, doi: 48, no: [1, 2], nha: [2, 3, 4], nhip: 12, co: 160, toc: 70, san: 1}
  };
  /* mau: máu · toc · co: chiều dài · thuong: ngọc rơi khi hạ · o: ở lại bao lâu rồi bỏ đi (0 = tới khi bị đuổi) */
  const THU = {
    map:   {ten: 'Cá mập', mau: 46, toc: 72, co: 196, thuong: [2, 2, 1], o: 34},
    nhong: {ten: 'Cá nhồng', mau: 19, toc: 104, co: 142, thuong: [2], o: 22},
    muc:   {ten: 'Mực trộm', mau: 26, toc: 118, co: 128, thuong: [1, 1], o: 17},
    sua:   {ten: 'Sứa điện', mau: 28, toc: 34, co: 104, thuong: [2, 1], o: 26},
    vuc:   {ten: 'Chúa vực', mau: 170, toc: 36, co: 236, thuong: [3, 3, 2, 2], o: 60}
  };
  const AN = [{n: 3, no: .62, gia: 0}, {n: 5, no: .85, gia: 180}, {n: 8, no: 1.1, gia: 380}];       // thức ăn: số mồi dưới nước cùng lúc, độ no mỗi miếng
  const GIAO = [{d: 1, gia: 0}, {d: 1.7, gia: 220}, {d: 2.7, gia: 480}, {d: 4, gia: 900}];
  const BAO = {
    shell:   {ten: 'Vỏ sò', mo: 2, chu: 'Cứ 20 giây nhả một viên ngọc vàng'},
    lamp:    {ten: 'Đèn đá', mo: 3, chu: 'Thú dữ bơi chậm đi một phần tư'},
    coral:   {ten: 'San hô lửa', mo: 5, chu: 'Tự nhả mồi miễn phí mỗi 6 giây khi có cá đói'},
    chest:   {ten: 'Rương cổ', mo: 6, chu: 'Tự gom ngọc đã chìm xuống cát'},
    crystal: {ten: 'Pha lê', mo: 8, chu: 'Tự bắn thú dữ'},
    bridge:  {ten: 'Cầu rêu', mo: 10, chu: 'Mỗi đợt che một con cá khỏi cú đớp đầu tiên'}
  };
  const BE = [{id: 'freshwater', ten: 'Suối nắng'}, {id: 'tropical', ten: 'Rừng thủy sinh'}, {id: 'royal', ten: 'Cung biển sâu'}];

  /* ca: loài bán trong màn · dau: cá có sẵn · tien: Ngọc lúc đầu · manh: giá một mảnh · gio: mốc sao đúng giờ (giây) · giu: mất nhiều nhất mấy con mà vẫn được sao giữ đàn · dot: [giây, con, số con, hệ số máu] · lap: sau đợt cuối thì quay lại đợt thứ mấy, cách bao lâu · moi: điều mới của màn */
  const M = [
    {ten: 'Bữa sáng đầu tiên', ca: ['guppy'], dau: ['guppy', 'guppy', 'guppy'], tien: 150, manh: 240, gio: 150, dot: [[46, 'map', 1, .4]], lap: [0, 50], moi: 'Vuốt nhặt ngọc, chạm nước rắc mồi'},
    {ten: 'Mũi tên bạc', ca: ['guppy', 'goldfish'], dau: ['guppy', 'guppy'], tien: 150, manh: 300, gio: 165, dot: [[48, 'nhong', 1, 1]], lap: [0, 36], moi: 'nhong'},
    {ten: 'Vệ sĩ vây lụa', ca: ['guppy', 'goldfish', 'betta'], dau: ['guppy', 'guppy'], tien: 150, manh: 380, gio: 185, dot: [[42, 'nhong', 1, 1], [82, 'map', 1, .8]], lap: [0, 38], moi: 'betta'},
    {ten: 'Kẻ trộm ngọc', ca: ['guppy', 'goldfish', 'betta'], dau: ['guppy', 'guppy'], tien: 150, manh: 440, gio: 195, dot: [[40, 'muc', 1, 1], [74, 'nhong', 1, 1], [108, 'muc', 1, 1.1]], lap: [0, 34], moi: 'muc'},
    {ten: 'Chúa vực thức giấc', ca: ['guppy', 'goldfish', 'betta'], dau: ['guppy', 'guppy', 'goldfish'], tien: 150, manh: 500, gio: 210, giu: 2, dot: [[40, 'map', 1, .9], [76, 'muc', 1, 1.1], [116, 'vuc', 1, .62]], lap: [0, 40], moi: 'vuc'},
    {ten: 'Đàn neon', ca: ['guppy', 'neon', 'betta'], dau: ['neon', 'neon', 'neon'], tien: 150, manh: 500, gio: 210, dot: [[42, 'nhong', 2, .8], [80, 'map', 1, 1]], lap: [0, 36], moi: 'neon'},
    {ten: 'Đèn sứa', ca: ['guppy', 'neon', 'betta'], dau: ['guppy', 'guppy', 'guppy'], tien: 150, manh: 540, gio: 215, dot: [[40, 'sua', 1, 1], [74, 'nhong', 2, .9], [108, 'sua', 2, .8]], lap: [0, 34], moi: 'sua'},
    {ten: 'Vây trăng', ca: ['guppy', 'neon', 'angel'], dau: ['guppy', 'guppy'], tien: 200, manh: 560, gio: 220, dot: [[42, 'muc', 1, 1.2], [76, 'map', 1, 1.1], [110, 'muc', 2, .9]], lap: [0, 34], moi: 'angel'},
    {ten: 'Hồng ngọc', ca: ['guppy', 'koi', 'betta'], dau: ['guppy', 'guppy'], tien: 200, manh: 760, gio: 235, dot: [[40, 'map', 1, 1.1], [76, 'sua', 1, 1.2], [110, 'nhong', 2, 1.1]], lap: [0, 33], moi: 'koi'},
    {ten: 'Chúa vực nổi giận', ca: ['neon', 'koi', 'betta'], dau: ['neon', 'neon', 'neon'], tien: 200, manh: 840, gio: 285, giu: 3, dot: [[38, 'nhong', 2, 1.1], [74, 'muc', 1, 1.4], [112, 'vuc', 1, .95]], lap: [0, 38], moi: 'Chúa vực khỏe hơn'},
    {ten: 'Bóng mát', ca: ['guppy', 'discus', 'koi'], dau: ['guppy', 'guppy', 'discus'], tien: 200, manh: 860, gio: 245, dot: [[38, 'map', 1, 1.3], [72, 'nhong', 2, 1.2], [106, 'sua', 2, 1.1]], lap: [0, 32], moi: 'discus'},
    {ten: 'Rồng ngủ', ca: ['guppy', 'neon', 'arowana'], dau: ['guppy', 'guppy', 'guppy'], tien: 250, manh: 1000, gio: 260, dot: [[40, 'muc', 1, 1.5], [74, 'map', 1, 1.4], [108, 'nhong', 3, 1.1]], lap: [0, 32], moi: 'arowana'},
    {ten: 'Hai hàm răng', ca: ['guppy', 'koi', 'betta'], dau: ['guppy', 'guppy', 'betta'], tien: 250, manh: 1020, gio: 260, giu: 1, dot: [[36, 'map', 1, 1.3], [70, 'sua', 2, 1.2], [104, 'map', 2, 1.1]], lap: [0, 32], moi: 'Hai cá mập cùng lúc'},
    {ten: 'Đêm trăng khuyết', ca: ['neon', 'angel', 'koi'], dau: ['neon', 'neon', 'neon'], tien: 250, manh: 1080, gio: 300, dot: [[34, 'nhong', 3, 1.1], [66, 'muc', 2, 1.3], [98, 'map', 1, 1.6], [130, 'sua', 2, 1.4]], lap: [0, 30], moi: 'Bốn kiểu thú dữ nối nhau'},
    {ten: 'Triều dâng', ca: ['guppy', 'koi', 'arowana'], dau: ['guppy', 'guppy', 'koi'], tien: 250, manh: 1150, gio: 280, giu: 3, dot: [[34, 'nhong', 2, 1.3], [68, 'map', 2, 1], [106, 'vuc', 1, 1.1], [146, 'muc', 2, 1.4]], lap: [0, 32], moi: 'Trận cuối'}
  ];
  const MAN = M.map((m, i) => Object.assign({giu: 0, id: i + 1, be: BE[i / 5 | 0].id, vung: i / 5 | 0}, m));
  const DEM = {id: 0, dem: 1, be: 'royal', vung: 2, ten: 'Biển đêm', ca: ['guppy', 'koi', 'betta'], dau: ['guppy', 'guppy', 'guppy'], tien: 200, manh: 400, gio: 0, dot: [], lap: [0, 0]};
  const manOf = id => id ? MAN[id - 1] : DEM;

  const rnd = g => { let t = g.seed = (g.seed + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const ev = (g, e, o) => { if (g.ev.length < 200) g.ev.push(Object.assign({e}, o)); };

  function moVan(man, o) {
    o = o || {}; const m = typeof man === 'number' ? manOf(man) : man;
    const g = {man: m.id, top: o.top || 110, bot: o.bot || 660, bao: (o.bao || []).slice(0, 2), seed: (o.seed || 1) | 0, t: 0, st: 'play', tien: m.tien, an: 0, giao: 0, manh: 0, ca: [], moi: [], ngoc: [], thu: [], bao0: [],
      nid: 1, dot: 0, ke: m.dem ? 40 : m.dot[0][0], sap: null, che: 0, te: 0, nghiBan: 0, chuoi: 0, chuoiT: 0, mat: 0, ha: 0, thuVao: 0, diem: 0, soT: 20, sanT: 6, phaT: 0, ev: []};
    m.dau.forEach((sp, i) => { const c = themCa(g, sp, 90 + i * 270 / Math.max(1, m.dau.length - 1), (g.top + g.bot) / 2 + (i % 2 ? 40 : -40)); c.no = 60 + i * 9; c.vao = 0; c.bua = LOAI[sp].no[0] - 1; });   // cá có sẵn: thêm một bữa là lên cỡ nhỡ, ngọc đầu tiên ra sớm
    g.ev = []; return g;
  }
  function themCa(g, sp, x, y) {
    const L = LOAI[sp], c = {id: g.nid++, sp, x, y, vx: 0, vy: 0, dir: rnd(g) < .5 ? -1 : 1, no: 78, bua: 0, co: 0, la: 0, nha: L.nhip * (.5 + rnd(g) * .5), tx: x, ty: y, nghi: 0, vao: .9, te: 0, can: 0, so: 0};
    g.ca.push(c); return c;
  }
  const LON = [.56, .78, 1];
  const daiCa = c => LOAI[c.sp].co * LON[c.co];
  const songCa = g => g.ca.length;

  /* ---------- cửa hàng ---------- */
  function o(g, k) {                                          // giá và tình trạng một ô: {gia, het, day}
    const m = manOf(g.man);
    if (k === 'an') return g.an + 1 < AN.length ? {gia: AN[g.an + 1].gia} : {het: 1};
    if (k === 'giao') return g.giao + 1 < GIAO.length ? {gia: GIAO[g.giao + 1].gia} : {het: 1};
    if (k === 'manh') return {gia: m.dem ? Math.round(m.manh * Math.pow(1.35, g.manh) / 10) * 10 : m.manh};
    const L = LOAI[k]; return {gia: L.gia, day: g.ca.length + (L.dan || 1) > TOI_DA + (L.dan ? 1 : 0) ? 1 : 0};
  }
  function mua(g, k) {
    if (g.st !== 'play') return {ok: false};
    const q = o(g, k); if (q.het) return {ok: false, vi: 'het'}; if (q.day) return {ok: false, vi: 'day'}; if (g.tien < q.gia) return {ok: false, vi: 'tien'};
    g.tien -= q.gia;
    if (k === 'an') g.an++; else if (k === 'giao') g.giao++;
    else if (k === 'manh') { g.manh++; song(g); if (!manOf(g.man).dem && g.manh >= 3) { g.st = 'thang'; ev(g, 'thang'); } }
    else { const n = LOAI[k].dan || 1; for (let i = 0; i < n; i++) { const c = themCa(g, k, 90 + rnd(g) * 270, g.top + 12); ev(g, 'vaoCa', {x: c.x, y: c.y}); } }
    ev(g, 'mua', {k}); return {ok: true};
  }
  /* Sóng Triều: mọi thú dữ trúng đòn và bị đẩy ra, cả đàn no, cá lả tỉnh lại */
  function song(g) {
    for (const c of g.ca) { c.no = Math.max(c.no, 92); c.la = 0; c.te = 0; }
    for (const b of g.thu) { trung(g, b, 16 + g.giao * 5, true); b.day = 1; b.nham = 0; b.ha = 0; b.choang = Math.max(b.choang, 1.6); }
    ev(g, 'song');
  }

  /* ---------- tay người chơi ---------- */
  function tha(g, x, y, free) {
    if (g.st !== 'play') return false; if (!free) { if (g.moi.filter(f => !f.fr).length >= AN[g.an].n) { ev(g, 'dayMoi'); return false; } if (g.tien < GIA_MOI) { ev(g, 'hetTien'); return false; } g.tien -= GIA_MOI; }
    g.moi.push({id: g.nid++, x: kep(x, 14, W - 14), y: kep(y, g.top + 4, g.bot - 30), k: g.an, fr: free ? 1 : 0}); ev(g, 'tha', {x, y: g.moi[g.moi.length - 1].y}); return true;
  }
  function doan(px, py, x0, y0, x1, y1) { const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy, k = l ? kep(((px - x0) * dx + (py - y0) * dy) / l, 0, 1) : 0; return Math.hypot(px - x0 - dx * k, py - y0 - dy * k); }
  function nhat(g, n, he) {
    const i = g.ngoc.indexOf(n); if (i < 0) return 0; g.ngoc.splice(i, 1);
    if (!he) { g.chuoi = g.chuoiT > 0 ? g.chuoi + 1 : 1; g.chuoiT = CHUOI_T; }
    const v = Math.round(n.v * (he || 1 + Math.min(.5, (g.chuoi - 1) * .05))); g.tien += v; g.diem += v; ev(g, 'nhat', {x: n.x, y: n.y, k: n.k, v, c: he ? 0 : g.chuoi}); return v;
  }
  const R_NHAT = 34;
  function vuot(g, x0, y0, x1, y1) { if (g.st !== 'play') return 0; let c = 0; for (const n of g.ngoc.slice()) if (doan(n.x, n.y, x0, y0, x1, y1) < R_NHAT) { nhat(g, n); c++; } return c; }
  const thuTai = (g, x, y) => { let best = null, bd = 1e9; for (const b of g.thu) { if (b.di === 2) continue; const rx = THU[b.k].co * .5 + 22, ry = rx * (b.k === 'sua' ? .8 : .52) + 6, d = Math.hypot((x - b.x) / rx, (y - b.y) / ry); if (d < 1 && d < bd) { best = b; bd = d; } } return best; };
  const denCua = b => ({x: b.x + b.dir * THU.vuc.co * .48, y: b.y - THU.vuc.co * .07});
  /* bắn một phát vào chỗ chạm: 'trung', 'chi' (chí mạng), 'giat', 'te' (giáo đang tê), '' nếu không trúng con nào */
  function ban(g, x, y) {
    if (g.st !== 'play') return ''; if (g.te > 0) return 'te'; if (g.nghiBan > 0) return 'cho'; const b = thuTai(g, x, y); if (!b) return ''; g.nghiBan = NHIP_BAN;
    if (b.k === 'sua' && b.sang > 0) { g.te = 1.5; b.sang = Math.max(b.sang, .4); ev(g, 'giat', {x: b.x, y: b.y}); return 'giat'; }
    let d = GIAO[g.giao].d, chi = false;
    if (b.k === 'map' && b.ha > 0) { d *= 3; chi = true; b.cat = (b.cat || 0) + 1; if (b.cat >= 2) { b.ha = 0; b.cat = 0; b.choang = 1.3; b.day = .7; ev(g, 'cat', {x: b.x, y: b.y}); } }
    if (b.k === 'nhong' && b.nham > 0) { d *= 3; chi = true; b.nham = 0; b.choang = 1.6; ev(g, 'cat', {x: b.x, y: b.y}); }
    if (b.k === 'vuc') { const q = denCua(b); if (b.tat <= 0 && Math.hypot(x - q.x, y - q.y) < 44) { d *= 2.5; chi = true; b.den -= d; if (b.den <= 0) { b.tat = 6; b.den = 22 + g.giao * 9; b.ha = 0; ev(g, 'tatDen', {x: q.x, y: q.y}); } } else if (b.ha > 0) { d *= 2; chi = true; } }
    trung(g, b, d, false, x, y, chi); return chi ? 'chi' : 'trung';
  }
  function trung(g, b, d, im, x, y, chi) {
    if (b.di === 2) return; b.mau -= d; b.dau = .22; if (!im) { const l = b.k === 'vuc' ? 1.5 : b.k === 'map' ? 5 : 9; b.x -= b.dir * l; ev(g, 'trung', {x, y, d, chi: chi ? 1 : 0, id: b.id, k: b.k}); }
    if (b.mau <= 0) ha(g, b);
  }
  function ha(g, b) {
    b.di = 2; b.tan = .8; g.ha++; g.diem += Math.round(THU[b.k].mau * 4 * b.he);
    const n = THU[b.k].thuong.slice(); if (b.k === 'muc') { let v = Math.round(b.giu * 1.5); while (v > 0 && n.length < 9) { const k = v >= 90 ? 3 : v >= 35 ? 2 : 1; n.push(k); v -= GIA_NGOC[k]; } }
    n.forEach((k, i) => roi(g, b.x + (i - (n.length - 1) / 2) * 24, b.y + (i % 2) * 14, k, -60)); ev(g, 'ha', {x: b.x, y: b.y, k: b.k});
  }
  function roi(g, x, y, k, vy) { if (g.ngoc.length > 60) return; g.ngoc.push({id: g.nid++, x: kep(x, 16, W - 16), y: kep(y, g.top + 8, g.bot), k, v: GIA_NGOC[k], vy: vy || 0, nam: 0}); }
  function matCa(g, c, vi) { const i = g.ca.indexOf(c); if (i < 0) return; g.ca.splice(i, 1); if (vi !== 'moi') g.mat++; ev(g, 'mat', {x: c.x, y: c.y, vi, sp: c.sp, id: c.id}); }

  /* ---------- một nhịp ---------- */
  function step(g, dt) {
    if (g.st !== 'play') return; const m = manOf(g.man); g.t += dt; g.te = Math.max(0, g.te - dt); g.nghiBan = Math.max(0, g.nghiBan - dt); if (g.chuoiT > 0 && (g.chuoiT -= dt) <= 0) g.chuoi = 0;
    dotThu(g, m, dt); for (const c of g.ca.slice()) nhipCa(g, c, dt); nhipMoi(g, dt); nhipNgoc(g, dt); for (const b of g.thu.slice()) nhipThu(g, b, dt); g.thu = g.thu.filter(b => !b.xong); nhipBao(g, dt);
    if (!g.ca.length && g.st === 'play') {                     // hết cá: còn đủ mua con rẻ nhất (kể cả ngọc đang rơi) thì chưa thua
      const re = Math.min(...m.ca.map(k => LOAI[k].gia)), con = g.tien + g.ngoc.reduce((s, n) => s + n.v, 0); if (con < re) { g.st = 'thua'; ev(g, 'thua'); }
    }
  }

  function dotDem(g) {                                        // Biển đêm: đợt sinh theo số thứ tự
    const n = g.dot, he = Math.pow(1.17, n), ds = ['nhong', 'map', 'muc', 'sua'], k = n % 6 === 5 ? 'vuc' : ds[Math.floor(rnd(g) * ds.length)];
    return [0, k, k === 'vuc' ? 1 : Math.min(4, 1 + Math.floor((n + rnd(g) * 2) / 4)), k === 'vuc' ? he * .75 : he];
  }
  function dotThu(g, m, dt) {
    if (g.sap) { if ((g.sap.t -= dt) <= 0) { const s = g.sap; g.sap = null; g.che = 0; for (let i = 0; i < s.n; i++) themThu(g, s.k, i % 2 ? -s.ben : s.ben, s.ys[i], s.he); ev(g, 'vao', {k: s.k, ben: s.ben}); } return; }
    if (g.t < g.ke - BAO_T) return;
    let d; if (m.dem) { d = dotDem(g); g.ke += Math.max(15, 34 - g.dot * 1.6); }
    else { const n = m.dot.length, i = g.dot < n ? g.dot : m.lap[0] + (g.dot - n) % (n - m.lap[0]), vong = g.dot < n ? 0 : 1 + Math.floor((g.dot - n) / (n - m.lap[0])); d = m.dot[i].slice(); d[3] *= 1 + vong * .3; g.ke = g.dot + 1 < n ? m.dot[g.dot + 1][0] : g.ke + m.lap[1]; }
    g.dot++; const ys = []; for (let i = 0; i < d[2]; i++) ys.push(g.top + (g.bot - g.top) * (.24 + .5 * rnd(g))); g.sap = {k: d[1], n: d[2], he: d[3], ben: rnd(g) < .5 ? -1 : 1, ys, t: BAO_T}; ev(g, 'bao', {k: d[1], ben: g.sap.ben});
  }
  function themThu(g, k, ben, y, he) {
    const T = THU[k], b = {id: g.nid++, k, x: ben < 0 ? -T.co * .6 : W + T.co * .6, y: k === 'sua' ? g.top + 60 + rnd(g) * 120 : y, vx: 0, vy: 0, dir: -ben, he, mau: T.mau * he, mau0: T.mau * he, t: 0, ha: 0, nham: 0, lao: 0, choang: 0, nhai: 0, dau: 0, day: 0, di: 0, tan: 0, giu: 0, sang: 0, sangT: 2.4 + rnd(g), den: 22 + g.giao * 9, tat: 0, muc: 0, cat: 0};
    g.thu.push(b); g.thuVao++; return b;
  }

  const gan = (ds, p, loc) => { let r = null, d = 1e9; for (const q of ds) { if (loc && !loc(q)) continue; const e = xa(p, q); if (e < d) { d = e; r = q; } } return r; };
  function lai(o, tx, ty, v, dt, em) { const dx = tx - o.x, dy = ty - o.y, l = Math.hypot(dx, dy) || 1, k = 1 - Math.exp(-dt * (em || 3)), s = Math.min(v, l * 3); o.vx += (dx / l * s - o.vx) * k; o.vy += (dy / l * s - o.vy) * k; return l; }

  function nhipCa(g, c, dt) {
    const L = LOAI[c.sp]; if (c.vao > 0) { c.vao -= dt; c.vy = 190 * Math.max(0, c.vao); c.y += c.vy * dt; c.ty = c.y + 60; return; }
    const diu = !L.diu && g.ca.some(q => q.sp === 'discus' && !q.la && xa(q, c) < 130), giam = 100 / L.doi * (diu ? .55 : 1);
    if (c.la > 0) {                                           // đói lả: trôi lên, còn đớp được mồi ngay sát mình
      c.la -= dt; c.vx *= 1 - dt * 2; c.vy += (-9 - c.vy) * dt * 2; c.x += c.vx * dt; c.y = kep(c.y + c.vy * dt, g.top + 16, g.bot - 24);
      const f = L.san ? null : gan(g.moi, c); if (f && xa(f, c) < daiCa(c) * .5 + 34) { an(g, c, f); return; } if (c.la <= 0) matCa(g, c, 'doi'); return;
    }
    c.no -= giam * dt; if (c.no <= 0) { c.no = 0; c.la = LA_T; ev(g, 'la', {x: c.x, y: c.y}); return; }
    if (c.te > 0) { c.te -= dt; c.vx *= 1 - dt * 4; c.vy *= 1 - dt * 4; c.x = kep(c.x + c.vx * dt, 20, W - 20); c.y = kep(c.y + c.vy * dt, g.top + 16, g.bot - 24); return; }
    // nhả ngọc
    if (L.nha[c.co] && (c.nha -= dt * (c.no > 30 ? 1 : .5)) <= 0) { c.nha = L.nhip * (.9 + rnd(g) * .2); roi(g, c.x, c.y + daiCa(c) * .2, L.nha[c.co]); ev(g, 'nha', {x: c.x}); }
    // mục tiêu: chạy thú dữ > ăn > việc riêng > dạo
    const doi = c.no < 58, d = daiCa(c); let v = L.toc, tx, ty, em = 2.4; c.so = 0;
    const so = !L.can || c.co < 1 ? gan(g.thu, c, b => !b.di && (b.k === 'map' || b.k === 'nhong') && b.choang <= 0) : null, sd = so ? xa(so, c) : 1e9;
    const mucTieu = L.san ? (doi ? gan(g.ca, c, q => q !== c && LOAI[q.sp].nho && q.co < 2 && q.vao <= 0) : null) : doi ? gan(g.moi, c) : null;
    if (mucTieu && (sd > 80 || c.no < 20)) { v = L.toc * (L.san ? 2.1 : 2.5); tx = mucTieu.x; ty = mucTieu.y; em = 6; const q = Math.hypot(tx - c.x, ty - c.y); if (q < (L.san ? d * .34 : d * .28 + 9)) { if (L.san) { const n = mucTieu; matCa(g, n, 'moi'); no(g, c, .95 + n.co * .2); } else an(g, c, mucTieu); } }
    else if (sd < 150) { c.so = 1; v = L.toc * 1.5; const a = Math.atan2(c.y - so.y, c.x - so.x); tx = c.x + Math.cos(a) * 120; ty = c.y + Math.sin(a) * 120; if (tx < 24 || tx > W - 24) { tx = kep(tx, 24, W - 24); ty += (c.y < (g.top + g.bot) / 2 ? 1 : -1) * 110; } em = 4; }
    else if (L.can && c.co >= 1 && g.thu.some(b => !b.di)) { const b = gan(g.thu, c, b => !b.di), q = xa(b, c); v = L.toc * 2.3; tx = b.x; ty = b.y; em = 4; if (q < THU[b.k].co * .4 + d * .3 && (c.can -= dt) <= 0) { c.can = .8; ev(g, 'can', {x: (c.x + b.x) / 2, y: (c.y + b.y) / 2}); trung(g, b, 1.5 + c.co * .8, true); } }
    else if (L.hut && c.co >= 1 && g.ngoc.length) { const n = gan(g.ngoc, c); tx = n.x; ty = n.y; v = L.toc * 1.8; }
    else { if ((c.nghi -= dt) <= 0 || Math.hypot(c.tx - c.x, c.ty - c.y) < 14) { c.nghi = 2.5 + rnd(g) * 3.5; c.tx = 40 + rnd(g) * (W - 80); c.ty = g.top + 36 + rnd(g) * (g.bot - g.top - 100); } tx = c.tx; ty = c.ty; v = L.toc * (.55 + .3 * Math.sin(g.t * .7 + c.id)); }
    // đèn mồi của Chúa vực hút cá lại gần
    const cv = g.thu.find(b => b.k === 'vuc' && !b.di && b.tat <= 0 && b.choang <= 0 && b.nhai <= 0); if (cv && !L.can && xa(cv, c) < 260) { const q = denCua(cv); tx = q.x - cv.dir * 8; ty = q.y + 16; v = L.toc * .95; em = 2; c.so = 2; }
    lai(c, tx, ty, v, dt, em);
    for (const q of g.ca) if (q !== c) { const l = xa(q, c), r = (d + daiCa(q)) * .3; if (l < r && l > .1) { const f = (r - l) * 1.6 * dt; c.x += (c.x - q.x) / l * f; c.y += (c.y - q.y) / l * f; } }
    c.x = kep(c.x + c.vx * dt, 20, W - 20); c.y = kep(c.y + c.vy * dt, g.top + 16, g.bot - 24); if (Math.abs(c.vx) > 5) c.dir = c.vx > 0 ? 1 : -1;
    if (L.hut && c.co >= 1) for (const n of g.ngoc.slice()) { const l = xa(n, c); if (l < 26) nhat(g, n, 1); else if (l < 95) { n.x += (c.x - n.x) / l * 120 * dt; n.y += (c.y - n.y) / l * 120 * dt; } }
  }
  function an(g, c, f) { const i = g.moi.indexOf(f); if (i < 0) return; g.moi.splice(i, 1); no(g, c, AN[f.k].no); }
  function no(g, c, k) {
    const L = LOAI[c.sp]; c.la = 0; c.no = Math.min(100, c.no + 100 * k); c.bua += k / AN[0].no; ev(g, 'an', {x: c.x, y: c.y, id: c.id});
    const co = c.bua >= L.no[1] - .01 ? 2 : c.bua >= L.no[0] - .01 ? 1 : 0; if (co > c.co) { c.co = co; if (co === 1) c.nha = Math.min(c.nha, 3); ev(g, 'lon', {x: c.x, y: c.y, id: c.id, co}); }
  }
  function nhipMoi(g, dt) { for (const f of g.moi.slice()) { f.y += 40 * dt; f.x += Math.sin(g.t * 1.8 + f.id) * 8 * dt; if (f.y > g.bot) { g.moi.splice(g.moi.indexOf(f), 1); ev(g, 'phi', {x: f.x}); } } }
  function nhipNgoc(g, dt) {
    for (const n of g.ngoc.slice()) {
      if (n.y < g.bot) { n.vy += (42 - n.vy) * Math.min(1, dt * 3); n.y = Math.min(g.bot, n.y + n.vy * dt); continue; }
      n.nam += dt; if (n.nam > .5 && g.bao.includes('chest')) { nhat(g, n, 1); continue; } if (n.nam > NGOC_NAM) { g.ngoc.splice(g.ngoc.indexOf(n), 1); ev(g, 'chim', {x: n.x}); }
    }
  }

  function dop(g, b, c) {
    if (g.bao.includes('bridge') && !g.che) { g.che = 1; c.te = 0; c.x = kep(c.x - b.dir * 90, 20, W - 20); ev(g, 'che', {x: c.x, y: c.y}); b.choang = 1; return; }
    matCa(g, c, 'an'); b.nhai = b.k === 'vuc' ? 3.4 : 3; ev(g, 'dop', {x: b.x, y: b.y, id: b.id, k: b.k});
  }
  function nhipThu(g, b, dt) {
    const T = THU[b.k], cham = (g.bao.includes('lamp') ? .75 : 1), R = W + T.co; b.t += dt; b.dau = Math.max(0, b.dau - dt); b.choang = Math.max(0, b.choang - dt); b.nhai = Math.max(0, b.nhai - dt); b.tat = Math.max(0, b.tat - dt);
    if (b.di === 2) { b.tan -= dt; b.y += 26 * dt; if (b.tan <= 0) b.xong = 1; return; }
    if (b.day > 0) { b.day -= dt; b.x += -b.dir * 230 * dt; b.x = kep(b.x, -T.co * .3, W + T.co * .3); return; }
    if (!b.di && T.o && b.t > T.o && !b.ha && !b.lao) { b.di = 1; b.dir = b.x < W / 2 ? -1 : 1; ev(g, 'bo', {k: b.k}); }
    if (b.di === 1) { b.ha = 0; b.vx += (b.dir * T.toc * 1.9 - b.vx) * dt * 3; b.x += b.vx * dt; if (b.x < -T.co || b.x > R) b.xong = 1; return; }
    if (b.choang > 0) { b.vx *= 1 - dt * 4; b.vy *= 1 - dt * 4; b.x += b.vx * dt; b.y += b.vy * dt; return; }
    let v = T.toc * cham; const song = c => c.vao <= 0;
    if (b.k === 'map') {
      const c = b.nhai > 0 ? null : gan(g.ca, b, song);
      if (!c) { lai(b, W / 2 + Math.sin(b.t * .6) * 150, (g.top + g.bot) / 2 + Math.cos(b.t * .8) * 80, v * .6, dt, 2); b.ha = 0; }
      else { const mx = b.x + b.dir * T.co * .36, l = Math.hypot(c.x - mx, c.y - b.y);
        if (b.ha > 0) { lai(b, c.x - b.dir * T.co * .36, c.y, v * 1.7, dt, 5); if ((b.ha -= dt) <= 0) { b.ha = 0; b.cat = 0; if (l < 50) dop(g, b, c); else b.choang = .5; } }
        else { lai(b, c.x, c.y, v * 1.15, dt, 2.2); if (l < 74) { b.ha = .85; b.cat = 0; ev(g, 'haMieng', {x: b.x, k: 'map'}); } } }
    } else if (b.k === 'nhong') {
      if (b.lao > 0) { b.lao -= dt; b.x += b.vx * dt; b.y += b.vy * dt; const c = gan(g.ca, {x: b.x + b.dir * T.co * .4, y: b.y}, song); if (c && Math.hypot(c.x - b.x - b.dir * T.co * .4, c.y - b.y) < 30) { b.lao = 0; dop(g, b, c); b.vx *= .3; b.vy = 0; } else if (b.lao <= 0 || b.x < 10 || b.x > W - 10) { b.lao = 0; b.nhai = 1.4; b.vx *= .2; b.vy = 0; } b.x = kep(b.x, 0, W); b.y = kep(b.y, g.top + 24, g.bot - 24); return; }
      const c = b.nhai > 0 ? null : gan(g.ca, b, song);
      if (b.nham > 0) { b.vx *= 1 - dt * 5; b.vy *= 1 - dt * 5; if ((b.nham -= dt) <= 0) { b.nham = 0; const q = g.ca.find(q => q.id === b.dich) || c; if (q) { const a = Math.atan2(q.y - b.y, q.x - b.x); b.vx = Math.cos(a) * 460 * cham; b.vy = Math.sin(a) * 460 * cham; b.dir = b.vx > 0 ? 1 : -1; b.lao = .75; ev(g, 'lao', {x: b.x, y: b.y, id: b.id}); } } else { const q = g.ca.find(q => q.id === b.dich); if (q) b.dir = q.x > b.x ? 1 : -1; b.x += b.vx * dt; b.y += b.vy * dt; } return; }
      if (c) { const l = lai(b, c.x - (c.x > b.x ? 1 : -1) * 150, c.y, v, dt, 3); if ((l < 40 || xa(b, c) < 170) && b.t > 1.4 && b.x > 30 && b.x < W - 30) { b.nham = 1.05; b.dich = c.id; ev(g, 'nham', {x: b.x}); } }
      else lai(b, W / 2 + Math.sin(b.t) * 160, (g.top + g.bot) / 2, v * .7, dt, 2);
    } else if (b.k === 'muc') {
      const n = gan(g.ngoc, b); if (n) { if (lai(b, n.x, n.y, v * 1.25, dt, 4) < 34) { g.ngoc.splice(g.ngoc.indexOf(n), 1); b.giu += n.v; ev(g, 'trom', {x: n.x, y: n.y}); } } else lai(b, W / 2 + Math.sin(b.t * .9) * 170, (g.top + g.bot) / 2 + Math.cos(b.t * 1.3) * 110, v * .6, dt, 2);
    } else if (b.k === 'sua') {
      if (b.sang > 0) { if ((b.sang -= dt) <= 0) { b.sang = 0; b.sangT = 2.8; } } else if ((b.sangT -= dt) <= 0) { b.sang = 1.9; ev(g, 'sang', {x: b.x}); }
      const c = gan(g.ca, b, song); lai(b, c ? c.x : W / 2, (c ? c.y : (g.top + g.bot) / 2) - 26 + Math.sin(b.t * 2.2) * 18, v, dt, 1.5);
      if (b.sang > 0) for (const q of g.ca) if (q.te <= 0 && song(q) && xa(q, b) < 74) { q.te = 1.8; q.no = Math.max(1, q.no - 24); ev(g, 'giatCa', {x: q.x, y: q.y}); }
    } else {
      const c = b.nhai > 0 ? null : gan(g.ca, b, song), mx = b.x + b.dir * T.co * .34;
      if (b.ha > 0) { if ((b.ha -= dt) <= 0) { b.ha = 0; const q = gan(g.ca, {x: mx, y: b.y}, song); if (q && Math.hypot(q.x - mx, q.y - b.y) < 82) dop(g, b, q); else b.nhai = 1.2; } b.vx *= 1 - dt * 3; b.vy *= 1 - dt * 3; }
      else if (b.tat > 0) lai(b, W / 2, (g.top + g.bot) / 2, v * .6, dt, 1);
      else if (c) { lai(b, W / 2 - b.dir * 60, kep(c.y, g.top + 120, g.bot - 90), v, dt, 1.5); if (Math.hypot(c.x - mx, c.y - b.y) < 78) { b.ha = 1.5; ev(g, 'haMieng', {x: b.x, k: 'vuc'}); } else if (xa(b, c) < 130) lai(b, c.x - b.dir * T.co * .3, c.y, v * 1.2, dt, 2); }
      else lai(b, W / 2, (g.top + g.bot) / 2, v * .5, dt, 1);
    }
    b.x += b.vx * dt; b.y = kep(b.y + b.vy * dt, g.top + 30, g.bot - 34); if (Math.abs(b.vx) > 9 && !b.ha) b.dir = b.vx > 0 ? 1 : -1;
  }

  const CHO_BAO = [.2, .8];                                   // chỗ đứng của hai bảo vật trên cát (theo bề ngang)
  const viTri = (g, k) => ({x: W * CHO_BAO[Math.max(0, g.bao.indexOf(k))], y: g.bot - 22});
  function nhipBao(g, dt) {
    for (const k of g.bao) {
      const p = viTri(g, k);
      if (k === 'shell' && (g.soT -= dt) <= 0) { g.soT = 20; roi(g, p.x, p.y - 40, 2, -130); ev(g, 'so', p); }
      if (k === 'coral' && (g.sanT -= dt) <= 0) { const c = g.ca.filter(c => !LOAI[c.sp].san && c.no < 50).sort((a, b) => a.no - b.no)[0]; if (c) { g.sanT = 6; tha(g, c.x + (rnd(g) - .5) * 30, c.y - 60, true); ev(g, 'sanHo', p); } else g.sanT = .5; }
      if (k === 'crystal' && (g.phaT -= dt) <= 0) { const b = gan(g.thu, p, b => !b.di && b.t > .8); if (b) { g.phaT = .9; ev(g, 'pha', {x: p.x, y: p.y - 40, tx: b.x, ty: b.y}); trung(g, b, 1.3 + g.giao * .7, true); } else g.phaT = .2; }
    }
  }

  /* ---------- kết quả và lưu ---------- */
  const TRAN = 60, VANG_BE = [3, 4, 5];
  const saoCua = g => { const m = manOf(g.man); return g.st !== 'thang' ? 0 : 1 | (g.t <= m.gio ? 2 : 0) | (g.mat <= m.giu ? 4 : 0); };
  const dem = b => (b & 1) + (b >> 1 & 1) + (b >> 2 & 1);
  const n0 = v => { v = Math.floor(Number(v) || 0); return v > 0 ? v : 0; };
  function docLuu(o) {
    o = o && typeof o === 'object' ? o : {}; const s = {v: 1, sao: {}, games: n0(o.games), wins: n0(o.wins), ha: n0(o.ha), best: n0(o.best), bestT: n0(o.bestT), day: typeof o.day === 'string' ? o.day : '', goldToday: n0(o.goldToday), gold: n0(o.gold), bao: Array.isArray(o.bao) ? o.bao.filter((k, i, a) => BAO[k] && a.indexOf(k) === i).slice(0, 2) : [], gap: {}, tut: o.tut ? 1 : 0};
    for (const m of MAN) { const b = n0((o.sao || {})[m.id]) & 7; if (b & 1) s.sao[m.id] = b; } for (const k in o.gap || {}) if (THU[k] || LOAI[k]) s.gap[k] = 1; return s;
  }
  const tongSao = s => Object.values(s.sao).reduce((a, b) => a + dem(b), 0);
  const moToi = s => { let i = 1; while (i < MAN.length && s.sao[i]) i++; return i; };       // màn xa nhất đang mở
  const demMo = s => !!s.sao[5];
  const baoMo = s => Object.keys(BAO).filter(k => moToi(s) >= BAO[k].mo);
  const soBao = (s, id) => (id === 0 || id >= 8 ? 2 : id >= 2 ? 1 : 0);
  /* ghi kết quả một ván: trả {vang, saoMoi, sao, kyLuc, tran} và đã cộng vào s */
  function ghi(s, g, day) {
    if (s.day !== day) { s.day = day; s.goldToday = 0; } const m = manOf(g.man); s.games++; s.ha += g.ha; let v = 0, saoMoi = 0, kyLuc = false; const sao = saoCua(g);
    if (m.dem) { v = Math.min(10, Math.floor(g.t / 50)); if (g.diem > s.best) { s.best = g.diem; kyLuc = true; } s.bestT = Math.max(s.bestT, Math.floor(g.t)); }
    else if (g.st === 'thang') { s.wins++; const cu = s.sao[m.id] || 0; saoMoi = dem(sao & ~cu); s.sao[m.id] = cu | sao; v = VANG_BE[m.vung] + saoMoi; } else if (g.t >= 90) v = 1;
    const tra = Math.max(0, Math.min(v, TRAN - s.goldToday)); s.goldToday += tra; s.gold += tra; return {vang: tra, muc: v, saoMoi, sao, kyLuc, tran: tra < v};
  }

  return {W, LOAI, THU, AN, GIAO, BAO, BE, MAN, DEM, GIA_MOI, GIA_NGOC, TOI_DA, LA_T, BAO_T, NGOC_NAM, R_NHAT, TRAN, VANG_BE, manOf, moVan, step, mua, o, tha, vuot, ban, thuTai, denCua, daiCa, viTri, saoCua, dem, docLuu, tongSao, moToi, demMo, baoMo, soBao, ghi, themThu, themCa, songCa};
});
