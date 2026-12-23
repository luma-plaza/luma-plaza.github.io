/* LUMA ROE — phần vẽ: bàn trứng, ná, cá mẹ, mực con, bọt nở. Chỉ đọc trạng thái g của core/roe.js, không đổi luật.
 * Đơn vị vẽ = đơn vị sân (rộng 450); V.oy = khoảng từ đỉnh màn tới đỉnh sân. Ảnh chưa tải thì tự vẽ bằng hình khối. */
(function () {
  'use strict';
  const C = window.ROE_CORE, TAU = Math.PI * 2, D = C.D, R = C.R;
  const MAU = ['#ff5a4e', '#ffb52e', '#2fd58a', '#37a8ff', '#a86bff', '#f3ecff'], TOI = ['#7a120f', '#7d4300', '#06583a', '#0a3c86', '#3d1788', '#7f7aa0'];
  const cv = document.getElementById('cv'), x = cv.getContext('2d');
  const V = window.RoeVe = {MAU, oy: 130, sh: 800, k: 1, ngam: null, keo: 0, ban2: null, cuop: 0, lac: 0, gan: 0, chamT: 0, vung: 0};
  /* ---------- ảnh ---------- */
  const A = V.A = {}, BO = 'img/trung.webp?v=1', OT = 128, TEN = ['t0', 't1', 't2', 't3', 't4', 't5', 'da', 'cau', 'no'];      // một hàng quả 128px, hàng dưới là cá con
  const nap = (k, u) => { const im = new Image(); im.onload = () => { A[k] = im; cache.clear(); }; im.src = u; };
  nap('bo', BO); nap('me', 'img/ca-me.webp?v=1'); nap('duoi', 'img/duoi.webp?v=1'); nap('muc', 'img/muc.webp?v=1'); nap('na', 'img/na.webp?v=1'); nap('mam', 'img/mam.webp?v=1');
  const cache = new Map();
  function qua(ten) {                                                           // quả đã thu đúng cỡ màn: vẽ hàng trăm quả vẫn nhẹ
    const px = Math.max(24, Math.round(D * 1.02 * V.k)), key = ten + px; let c = cache.get(key); if (c) return c;
    c = document.createElement('canvas'); c.width = c.height = px; const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; const i = TEN.indexOf(ten);
    if (A.bo) q.drawImage(A.bo, i * OT, 0, OT, OT, 0, 0, px, px);
    else { const r = px / 2, m = MAU[i] || (ten === 'da' ? '#6d7684' : ten === 'no' ? '#2a1620' : '#ffffff'), g = q.createRadialGradient(r * .7, r * .6, r * .1, r, r, r); g.addColorStop(0, '#fff'); g.addColorStop(.25, m); g.addColorStop(1, TOI[i] || '#14202c'); q.fillStyle = g; q.beginPath(); q.arc(r, r, r * .94, 0, TAU); q.fill();
      q.fillStyle = 'rgba(0,10,20,.5)'; q.beginPath(); if (i === 0) q.arc(r, r * 1.1, r * .34, 0, TAU); else if (i < 6) for (let a = 0; a < i + 2; a++) q.lineTo(r + Math.cos(a / (i + 2) * TAU - 1.57) * r * .44, r * 1.08 + Math.sin(a / (i + 2) * TAU - 1.57) * r * .44); q.fill(); }
    cache.set(key, c); return c;
  }
  const tenCua = (c, sp) => sp === 'cau' ? 'cau' : sp === 'no' ? 'no' : c === C.DA ? 'da' : 't' + c;
  function veQua(ten, px, py, s, a) { const c = qua(ten), d = D * 1.02 * (s === undefined ? 1 : s); if (a !== undefined) x.globalAlpha = a; x.drawImage(c, px - d / 2, py - d / 2, d, d); if (a !== undefined) x.globalAlpha = 1; }
  const quang = {}; function hao(m, px, py, r, a) {                            // quầng sáng cộng màu
    let c = quang[m]; if (!c) { c = quang[m] = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), g = q.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, m); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect(0, 0, 64, 64); }
    x.globalCompositeOperation = 'lighter'; x.globalAlpha = a; x.drawImage(c, px - r, py - r, r * 2, r * 2); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  }

  /* ---------- hiệu ứng ---------- */
  let con = [], roi = [], vong = [], hat = [], chu = [], dam = [], giot = [], moi = null, an = false, dieu = null, quet = null; const gk = () => (window.LumaGfx ? LumaGfx.k() : 1), ngau = (a, b) => a + Math.random() * (b - a);
  V.xoa = () => { con = []; roi = []; vong = []; hat = []; chu = []; dam = []; giot = []; moi = dieu = quet = null; an = false; V.cuop = V.lac = V.gan = V.chamT = 0; if (ca) { ca.dien = null; ca.vui = ca.so = ca.nap = 0; } };
  const chuyen = () => con.length + roi.length + vong.length + hat.length + chu.length > 0 || !!quet; V.dangDien = chuyen;
  function noQua(q, tre, nhe) {
    const m = MAU[q.c] || '#aab4c4'; vong.push({x: q.x, y: q.y, t: -tre, m, c: q.c, nhe}); const n = Math.round((nhe ? 3 : 5) * gk());
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = ngau(40, 150); hat.push({x: q.x, y: q.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, t: -tre, d: ngau(.35, .7), r: ngau(1.5, 4), m}); }
    if (q.c < 6 && con.length < 50 && (gk() > .5 || Math.random() < .5)) { const h = Math.random() < .5 ? -1 : 1; con.push({x: q.x, y: q.y, c: q.c, t: -tre - .03, h, v: ngau(120, 230), a: ngau(-.9, .25), w: ngau(5, 9), s: ngau(.72, 1.02)}); }
  }
  V.no = (e, quetNgang) => {                                                     // quetNgang: Cá Rồng lướt qua tới đâu nở tới đó
    e.a.forEach((q, i) => noQua(q, quetNgang ? .2 + q.x / 450 * .42 : i * .035));
    e.b.forEach((q, i) => roi.push({x: q.x, y: q.y, c: q.c, vx: ngau(-50, 50), vy: ngau(-90, -10), t: (quetNgang ? -.5 : -.08) - i * .012, q: 0, vq: ngau(-7, 7)}));
    const p = e.a.length ? e.a[0] : e.b[0]; if (p && e.d) V.chu('+' + e.d.toLocaleString(), p.x, p.y, e.x > 1 || e.b.length > 4 ? 30 : 22, '#ffe9a8'); if (e.x > 1 && p) V.chu('×' + e.x, p.x, p.y - 30, 26, '#8ff0ff', .1);
  };
  V.chu = (t, px, py, s, m, tre) => { chu.push({t: window.LpT ? LpT(t) : t, x: Math.max(46, Math.min(404, px)), y: Math.max(-V.oy + 140, py), s, m, u: -(tre || 0)}); };
  V.xoaChu = () => { chu = []; };
  V.dam = (px, py, m, vx, vy) => { const L = Math.hypot(vx || 0, vy || 0) || 1; dam.push({x: px, y: py, t: 0, m: m || 5, ux: (vx || 0) / L, uy: (vy || 0) / L}); moi = {x: px, y: py, t: 0}; };      // đàn trứng dạt theo hướng bắn
  V.noHet = g => { const a = []; g.rows.forEach((r, i) => r.forEach((c, j) => { const y = C.cy(g, i); if (c !== null && y > -V.oy) a.push({x: C.cx(g, i, j), y, c}); })); an = true; a.forEach(q => noQua(q, Math.hypot(q.x - 225, q.y - C.LINE) * .0012)); };      // thắng: cả bàn cùng nở
  V.vongTo = (px, py, m, r) => { vong.push({x: px, y: py, t: 0, m, r}); };
  V.quet = g => { quet = {t: 0, q: []}; g.rows.forEach((r, i) => r.forEach((c, j) => { const py = C.cy(g, i); if (c !== null && py > -V.oy - R) quet.q.push({x: C.cx(g, i, j), y: py, c, vx: 0, vy: 0, r: 0, on: 0}); })); };
  V.tung = () => { if (quet) quet = null; };

  /* ---------- khung hình ---------- */
  V.co = () => { const r = cv.getBoundingClientRect(), dpr = window.LumaGfx ? LumaGfx.dpr(2) : Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * dpr), h = Math.round(r.height * dpr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cache.clear(); } V.k = w / 450; V.sh = h / V.k; };
  function lech(px, py) { let a = 0, b = 0; for (const d of dam) { const dx = px - d.x, dy = py - d.y, r = Math.hypot(dx, dy); if (r > 170) continue; const s = Math.sin(d.t * 24) * Math.exp(-d.t * 8) * d.m * (1 - r / 170); a += (r > 1 ? dx / r * .5 : 0) * s + d.ux * s; b += (r > 1 ? dy / r * .5 : 0) * s + d.uy * s; } return [a, b]; }
  V.ve = (g, dt, t, tinh) => {                                                    // tinh = bỏ rung, chớp (lpPrefs.calm)
    V.co(); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); if (!g) return;
    V.lac = Math.max(0, V.lac - dt * 2.4); const rx = tinh ? 0 : Math.sin(t * 61) * V.lac * V.lac * 9, ry = tinh ? 0 : Math.cos(t * 53) * V.lac * V.lac * 7;
    x.setTransform(V.k, 0, 0, V.k, rx * V.k, (V.oy + ry) * V.k); x.imageSmoothingQuality = 'medium';
    dam = dam.filter(d => (d.t += dt) < .5); if (moi && (moi.t += dt) > .3) moi = null;
    const c = C.thap(g), thap = c < 0 ? -200 : C.cy(g, c) + R, gan = Math.max(0, Math.min(1, (thap - (C.LINE - 110)) / 110)), gd = g.mode === 'gd'; V.gan = gd || quet || an ? 0 : gan;
    nuoc(dt, t, tinh); if (!tinh) chuoi(C.heSo(g.combo), dt); bong(g, dt, t);
    if (!gd) vach(gan, g.dg > 0, t, tinh); else if (!dieu) tran(g);
    /* trứng */
    const nhip = g.dung > 0 && !gd;
    if (!quet && !an) for (let i = 0; i < g.rows.length; i++) { const py = C.cy(g, i); if (py < -V.oy - R) continue; for (let j = 0; j < C.COLS; j++) { const v = g.rows[i][j]; if (v === null) continue; const px = C.cx(g, i, j), l = dam.length ? lech(px, py) : null, tho = tinh ? 0 : Math.sin(t * 1.7 + i * .7 + j * 1.3) * .6; veQua(tenCua(v), px + (l ? l[0] : 0), py + (l ? l[1] : 0) + tho, moi && Math.abs(px - moi.x) < 4 && Math.abs(py - moi.y) < 14 ? 1 + .26 * Math.sin(moi.t / .3 * TAU) * (1 - moi.t / .3) : undefined); } }
    if (nhip) { const a = .16 + .05 * Math.sin(t * 3), b = Math.max(0, thap) + 40, q = x.createLinearGradient(0, -V.oy, 0, b); q.addColorStop(0, `rgba(127,230,255,${a})`); q.addColorStop(.8, `rgba(127,230,255,${a})`); q.addColorStop(1, 'rgba(127,230,255,0)'); x.fillStyle = q; x.fillRect(0, -V.oy, 450, V.oy + b); }
    if (V.ngam && g.cur && !g.ball) { sapNo(g, V.ngam, t); ngam(g, V.ngam, t); }
    if (g.ball) { const b = g.ball, m = b.sp ? '#ffe08c' : MAU[b.c]; for (let i = 1; i < 6; i++) hao(m, b.x - b.vx * i * .008, b.y - b.vy * i * .008, 24 - i * 3, .4 - i * .06); x.save(); x.translate(b.x, b.y); const gb = Math.atan2(b.vy, b.vx); x.rotate(gb); x.scale(1.13, .9); x.rotate(-gb); veQua(tenCua(b.c, b.sp), 0, 0); x.restore(); if (!tinh && Math.random() < .5 * gk()) hat.push({x: b.x + ngau(-9, 9), y: b.y + ngau(-9, 9), vx: ngau(-14, 14), vy: ngau(-10, 20), t: 0, d: ngau(.3, .6), r: ngau(1.5, 3.4), m: 'rgba(210,245,255,.75)'}); if (b.sp === 'xuyen' || b.sp === 'nhuom') vienPhep(b.x, b.y, b.sp, t); }
    if (g.sq) mucCon(g.sq, t);
    /* mờ dần phần trên để chữ đầu trang đọc được */
    { const h = 150, q = x.createLinearGradient(0, -V.oy, 0, -V.oy + h); q.addColorStop(0, 'rgba(1,8,18,.96)'); q.addColorStop(.58, 'rgba(1,8,18,.82)'); q.addColorStop(1, 'rgba(1,8,18,0)'); x.fillStyle = q; x.fillRect(0, -V.oy - 9, 450, h + 9); }
    na(g, t); if (quet) veQuet(dt); veCa(g, dt, t, tinh); hieuUng(dt, t); if (dieu) veDieu(dt);
  };
  function vach(gan, nguy, t, tinh) {
    const y = C.LINE + 4, a = nguy ? (tinh ? .95 : .65 + .35 * Math.sin(t * 14)) : .16 + gan * .6; const q = x.createLinearGradient(0, 0, 450, 0), m = gan > .25 || nguy ? '255,92,84' : '140,220,255'; q.addColorStop(0, `rgba(${m},0)`); q.addColorStop(.2, `rgba(${m},${a})`); q.addColorStop(.8, `rgba(${m},${a})`); q.addColorStop(1, `rgba(${m},0)`); x.fillStyle = q; x.fillRect(0, y, 450, nguy ? 3 : 2);
  }
  function tran(g) { const y = g.y - R - 5, q = x.createLinearGradient(0, 0, 450, 0); q.addColorStop(0, 'rgba(255,215,130,0)'); q.addColorStop(.5, 'rgba(255,215,130,.75)'); q.addColorStop(1, 'rgba(255,215,130,0)'); x.fillStyle = q; x.fillRect(0, y, 450, 2.5); }
  /* nước: tia sáng nghiêng và sinh vật phù du, màu theo vùng biển */
  const TIA = ['120,235,240', '80,190,220', '170,130,255', '255,130,70'], PD = ['#bff8ff', '#8fe9ff', '#dcc4ff', '#ffc07a'], du = Array.from({length: 24}, () => ({x: Math.random() * 450, y: Math.random(), v: ngau(5, 16), p: Math.random() * 7, r: ngau(.8, 2.2)}));
  const tiaC = []; function tiaAnh(v) {                                              // một tia sáng mềm: mờ dần hai bên và xuống dưới
    if (tiaC[v]) return tiaC[v]; const c = tiaC[v] = document.createElement('canvas'); c.width = 64; c.height = 128; const q = c.getContext('2d'); let g = q.createLinearGradient(0, 0, 64, 0); g.addColorStop(0, `rgba(${TIA[v]},0)`); g.addColorStop(.5, `rgba(${TIA[v]},1)`); g.addColorStop(1, `rgba(${TIA[v]},0)`); q.fillStyle = g; q.fillRect(0, 0, 64, 128);
    q.globalCompositeOperation = 'destination-in'; g = q.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect(0, 0, 64, 128); return c;
  }
  function nuoc(dt, t, tinh) {
    const k = gk(), v = V.vung; if (k > .7 && v !== 3) { x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { x.save(); x.globalAlpha = (.12 + .06 * Math.sin(t * .5 + i * 2.1)) * (v === 0 ? 1.5 : 1); x.translate(110 + i * 160 + Math.sin(t * .17 + i) * 34, -V.oy); x.transform(1, 0, -.22, 1, 0, 0); x.drawImage(tiaAnh(v), -60, 0, 120, V.sh * .85); x.restore(); } x.globalCompositeOperation = 'source-over'; }
    x.fillStyle = PD[v]; for (let i = 0, n = Math.round(du.length * k); i < n; i++) { const d = du[i]; if (!tinh) d.y -= d.v * dt / V.sh; if (d.y < 0) { d.y = 1; d.x = Math.random() * 450; } x.globalAlpha = .22 + .22 * Math.sin(t * 1.6 + d.p); x.beginPath(); x.arc(d.x + Math.sin(t * .6 + d.p) * 9, d.y * V.sh - V.oy, d.r, 0, TAU); x.fill(); } x.globalAlpha = 1;
  }
  let choi_ = 0; function chuoi(h, dt) {                                             // chuỗi dài thì hai mép biển sáng lên
    choi_ += ((h - 1) / 4 - choi_) * Math.min(1, dt * 5); if (choi_ < .04) return; const m = h > 3 ? '255,206,96' : '90,226,255';
    for (const b of [0, 450]) { const q = x.createLinearGradient(b, 0, b ? 372 : 78, 0); q.addColorStop(0, `rgba(${m},${.34 * choi_})`); q.addColorStop(1, `rgba(${m},0)`); x.fillStyle = q; x.fillRect(b ? 372 : 0, -V.oy, 78, V.sh); }
  }
  /* cụm trứng sẽ nở nếu thả tay lúc này thì sáng lên */
  let sn = {k: '', ds: []};
  function sapNo(g, o, t) {
    if (!o.o) return; const [i, j] = o.o, sp = g.cur.sp || '', k = [i, j, g.cur.c, sp, g.shots, g.rows.length, g.p].join(); if (k !== sn.k) {
      let ds = []; const R0 = g.rows; if (sp === 'no') { const px = C.cx(g, i, j), py = C.cy(g, i); R0.forEach((r, a) => r.forEach((c, b) => { if (c !== null && Math.hypot(C.cx(g, a, b) - px, C.cy(g, a) - py) < D * 2.2) ds.push([a, b]); })); }
      else if (sp === 'cau') { const co = new Set(); for (const q of C.ke(g, i, j)) for (const z of C.cum(g, q[0], q[1])) if (!co.has(z + '')) { co.add(z + ''); ds.push(z); } }
      else if (!sp) { g.rows = R0.slice(); while (g.rows.length <= i) g.rows.push(new Array(C.COLS).fill(null)); g.rows[i] = g.rows[i].slice(); g.rows[i][j] = g.cur.c; ds = C.cum(g, i, j); g.rows = R0; ds = ds.length >= 3 ? ds.filter(q => q[0] !== i || q[1] !== j) : []; }
      sn = {k, ds}; }
    const n = .5 + .5 * Math.sin(t * 9); for (const [a, b] of sn.ds) { const c = C.at(g, a, b); if (c === null) continue; const px = C.cx(g, a, b), py = C.cy(g, a); if (py < -V.oy) continue; veQua(tenCua(c), px, py, 1.03 + n * .05); hao(MAU[c] || '#aab4c4', px, py, 30, .34 + n * .3); }
  }

  /* ---------- cá đồng hành: bơi cạnh ná, hứng ánh trứng nở, dùng kỹ năng thì ra bàn diễn ---------- */
  const NX = 82, NY = C.SY + 2, VT = 52; let ca = null;
  /* vẽ ảnh cá uốn thân: chia dải dọc, đuôi (bên trái) đong đưa nhiều hơn đầu */
  function uon(im, w, h, t, bien, n) { const W = im.width, s = W / n, d = w / n; for (let i = 0; i < n; i++) { const u = (i + .5) / n, k = (1 - u) * (1 - u); x.drawImage(im, i * s, 0, s, im.height, -w / 2 + i * d - (i ? .4 : 0), -h / 2 + Math.sin(t - u * 3.4) * bien * k, d + .8, h); } }
  V.datCa = (url, v, id) => {
    const k = url + v; if (ca && ca.k === k) { ca.dien = null; return; } ca = {k, id, x: NX, y: NY, h: 1, goc: 0, s: 1, vui: 0, so: 0, an: 0, nap: 0, dien: null, im: null}; const c0 = ca, im = new Image();
    im.onload = () => { const loc = v === 'silver' ? 'grayscale(.9) brightness(1.25)' : v === 'crystal' ? 'hue-rotate(150deg) saturate(.7) brightness(1.3)' : ''; if (!loc) { c0.im = im; return; } const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const q = c.getContext('2d'); q.filter = loc; q.drawImage(im, 0, 0); c0.im = c; }; im.src = url;
  };
  V.caHut = a => { if (!ca || !a.length) return; const n = Math.min(a.length, Math.round(4 + 7 * gk())); for (let i = 0; i < n; i++) { const q = a[Math.floor(i * a.length / n)]; giot.push({x: q.x, y: q.y, cx: (q.x + NX) / 2 + ngau(-90, 40), cy: Math.min(q.y, NY) + ngau(20, 120), t: -.12 - i * .045, d: ngau(.5, .68), m: MAU[q.c] || '#cfe8ff'}); } };
  V.caVui = () => { if (ca && !ca.dien && ca.vui <= 0) ca.vui = 1; }; V.caSo = on => { if (ca) ca.soM = on ? 1 : 0; };
  /* đường diễn: [giây, x, y, cỡ]; giữa các mốc đi cong mượt */
  const DIEN = {
    vien: () => [[0, NX, NY, 1], [.22, C.SX - 62, C.SY - 34, 1.2], [.4, C.SX + 6, C.SY - 66, 1.25], [.56, C.SX + 62, C.SY - 14, 1.2], [.74, C.SX, C.SY + 30, 1.1], [1, NX, NY, 1]],
    goldfish: o => [[0, NX, NY, 1], [.3, 60, o.y + 66, 1.4], [.62, 225, o.y + 96, 1.5], [.95, 392, o.y + 58, 1.4], [1.2, 300, o.y + 130, 1.25], [1.6, NX, NY, 1]],
    koi: o => { const y = Math.max(70, o.y - 40), a = [[0, NX, NY, 1]]; for (let i = 0; i <= 8; i++) a.push([.3 + i * .13, 225 - Math.cos(i / 8 * TAU) * 128, y - Math.sin(i / 8 * TAU) * 84, 1.6]); a.push([1.75, NX, NY, 1]); return a; },
    angel: o => [[0, NX, NY, 1], [.26, 225, o.y + 128, 2], [.42, 225, o.y + 86, 2.5], [.72, 225, o.y - 4 * C.RH + 74, 2.5], [.9, 240, o.y - 4 * C.RH + 92, 2], [1.35, NX, NY, 1]],
    arowana: o => [[0, NX, NY, 1], [.1, -70, o.y + 30, 1.9], [.14, -70, o.y, 2.4], [.36, 225, o.y - 10, 2.5], [.58, 540, o.y, 2.4], [.6, 540, 900, 1], [.62, -80, 900, 1], [.7, -80, NY, 1], [1.15, NX, NY, 1]]
  };
  const HATM = {goldfish: '#ffd35a', koi: '#9ff0ff', angel: '#f4f6ff', arowana: '#ff8a3c', betta: '#d06bff', guppy: '#ffb06a', neon: '#59d8ff', discus: '#5ff0d8'};
  V.caDien = (id, y) => { if (!ca) return; ca.vui = 0; ca.dien = {t: 0, p: (DIEN[id] || DIEN.vien)({y}), id, m: HATM[id] || '#fff', g: 0}; };
  function cat(p, t) { let i = 0; while (i < p.length - 2 && t > p[i + 1][0]) i++; const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)], u = Math.max(0, Math.min(1, (t - b[0]) / (c[0] - b[0]))), f = k => Math.abs(c[k] - b[k]) > 420 ? b[k] + (c[k] - b[k]) * u : .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u); return [f(1), f(2), b[3] + (c[3] - b[3]) * u]; }
  function veCa(g, dt, t, tinh) {
    if (!ca) return; if (dieu) return; const co = g.need > 0, day = co && g.nap >= g.need, f = ca, x0 = f.x, y0 = f.y;
    f.nap += ((co ? Math.min(1, g.nap / g.need) : 0) - f.nap) * Math.min(1, dt * 6); f.an = Math.max(0, f.an - dt * 4); f.so += ((f.soM || 0) - f.so) * Math.min(1, dt * 6);
    if (!quet || f.dien) { if (co) vongNap(f.nap, day, g.need - g.nap, t, tinh); }
    let s = 1, quay = 0, nhanh = 1;
    if (f.dien) { const d = f.dien; d.t += dt; const p = d.p, T = p[p.length - 1][0]; if (d.t >= T) { f.dien = null; f.x = NX; f.y = NY; } else { [f.x, f.y, s] = cat(p, d.t); nhanh = 3; const dx = f.x - x0, dy = f.y - y0; if (Math.abs(dx) > .8 && Math.abs(dx) < 200) f.h = dx > 0 ? 1 : -1; f.goc = Math.max(-.8, Math.min(.8, Math.atan2(dy, Math.abs(dx) + 1.5) * .8));
      if (!tinh && (d.g += dt) > .016) { d.g = 0; hat.push({x: f.x + ngau(-22, 22), y: f.y + ngau(-16, 16), vx: ngau(-30, 30), vy: d.id === 'goldfish' ? ngau(20, 90) : ngau(-30, 30), t: 0, d: ngau(.4, .9), r: ngau(2, 4.6), m: d.m}); } hao(d.m, f.x, f.y, 62 * s, .5); } }
    else { const n = tinh ? 0 : 1, run = f.so * n; let gx = NX + Math.sin(t * .7) * 9 * n + Math.sin(t * 47) * 2.6 * run, gy = NY - 4 + Math.sin(t * 1.25) * 5 * n + 12 * f.so + Math.cos(t * 41) * 2 * run; f.h = 1; let gm = V.ngam ? Math.max(-.45, Math.min(.12, (V.goc + Math.PI / 2) * .3 - .25)) : Math.sin(t * .9) * .05;
      if (f.vui > 0) { f.vui = Math.max(0, f.vui - dt / .75); const u = 1 - f.vui; gy -= Math.sin(u * Math.PI) * 46; quay = -u * TAU; nhanh = 2.4; } f.x += (gx - f.x) * Math.min(1, dt * 14); f.y += (gy - f.y) * Math.min(1, dt * 14); f.goc += (gm - f.goc) * Math.min(1, dt * 8); if (day) nhanh = Math.max(nhanh, 1.8); if (f.so > .3) nhanh = 3; }
    f.pha = (f.pha || 0) + dt * 5.2 * nhanh; const w = 124 * s * (1 + f.an * .1 + (day && !f.dien && !tinh ? .05 * Math.sin(t * 5) : 0)) * (1 - f.so * .1), h = w * 156 / 216;
    if (day && !f.dien) hao('#ffcf5a', f.x, f.y, 66, .42 + .14 * Math.sin(t * 5)); if (f.an > 0) hao('#9ff4ff', f.x, f.y, 54, f.an * .5);
    if (!f.im) return; x.save(); x.translate(f.x, f.y); x.scale(f.h, 1); x.rotate(f.goc + quay); uon(f.im, w, h, tinh ? 0 : f.pha, 6 * s, gk() > .7 ? 11 : 7); x.restore();
  }
  function vongNap(k, day, con, t, tinh) {
    x.lineCap = 'round'; x.lineWidth = 4.5; x.strokeStyle = 'rgba(160,220,255,.16)'; x.beginPath(); x.arc(NX, NY, VT, 0, TAU); x.stroke();
    if (k > .01) { x.beginPath(); x.arc(NX, NY, VT, -Math.PI / 2, -Math.PI / 2 + TAU * k); x.strokeStyle = day ? 'rgba(255,181,46,.28)' : 'rgba(55,201,255,.26)'; x.lineWidth = 11; x.stroke(); x.strokeStyle = day ? '#ffd36a' : '#6fe4ff'; x.lineWidth = 4.5; x.stroke(); }
    if (day) { if (!tinh) { const u = t % 1.3 / 1.3; x.globalAlpha = (1 - u) * .7; x.strokeStyle = '#ffe39a'; x.lineWidth = 2.5; x.beginPath(); x.arc(NX, NY, VT + u * 16, 0, TAU); x.stroke(); x.globalAlpha = 1; } }
    else { x.textAlign = 'center'; x.font = '800 15px "Be Vietnam Pro",sans-serif'; x.lineWidth = 4; x.lineJoin = 'round'; x.strokeStyle = 'rgba(1,10,22,.9)'; x.strokeText(con, NX, NY + VT - 5); x.fillStyle = '#d6f6ff'; x.fillText(con, NX, NY + VT - 5); }
  }
  /* màn kết thúc: cá của mình dẫn đàn cá con vừa nở bơi vòng phía trên bảng điểm */
  V.dieuHanh = n => { dieu = {t: 0, n: Math.min(gk() > .5 ? 26 : 14, n), c: Array.from({length: 26}, () => [Math.floor(Math.random() * 6), ngau(-20, 20), ngau(-17, 17), ngau(.75, 1.1), Math.random() * 7])}; };
  const duong = t => [225 + Math.sin(t * .8 - 1.5) * 152, -V.oy + 142 + Math.sin(t * 1.6) * 24];
  function veDieu(dt) {
    const d = dieu; d.t += dt; const vao = Math.min(1, d.t / .9); x.globalAlpha = vao;
    const bo = (t, ve, w) => { const [a, b] = duong(t), [c, e] = duong(t + .05); x.save(); x.translate(a, b); x.scale(c >= a ? 1 : -1, 1); x.rotate(Math.max(-.4, Math.min(.4, Math.atan2(e - b, Math.abs(c - a) + 1)))); ve(w); x.restore(); };
    for (let i = d.n - 1; i >= 0; i--) { const q = d.c[i], w = 34 * q[3]; x.save(); x.translate(q[1], q[2] + Math.sin(d.t * 5 + q[4]) * 3); bo(d.t - .42 - i * .055, () => { if (A.bo) x.drawImage(A.bo, q[0] * OT, OT, OT, OT, -w / 2, -w / 2, w, w); }); x.restore(); }
    if (ca && ca.im) { const [a, b] = duong(d.t); hao(HATM[ca.id] || '#ffb06a', a, b, 84, .4 * vao); x.globalAlpha = vao; bo(d.t, () => uon(ca.im, 150, 108, d.t * 8, 7, 12)); } x.globalAlpha = 1;
  }

  /* cá mẹ trồi lên từ đáy khi trứng chạm vạch */
  function bong(g, dt, t) {
    const m = g.over && !g.won && g.mode !== 'gd' ? 1 : g.dg > 0 ? g.dg / C.CHO : 0; V.cuop += (m - V.cuop) * Math.min(1, dt * 6); if (V.cuop < .01) return; const w = 430, h = w * .667, y = V.sh - V.oy + 40 - V.cuop * 250;
    x.globalAlpha = Math.min(1, V.cuop * 1.5) * .9; if (A.me) { x.save(); x.translate(225, y + h / 2); uon(A.me, w, h, t * 2.2, 9, 12); x.restore(); } else { x.fillStyle = '#06243a'; x.beginPath(); x.ellipse(225, y + h / 2, w * .42, h * .3, 0, 0, TAU); x.fill(); x.fillStyle = '#ffd36a'; x.beginPath(); x.arc(350, y + h * .43, 8, 0, TAU); x.fill(); } x.globalAlpha = 1;
  }
  function mucCon(s, t) { const w = 62, hh = Math.sin(t * 7) * .08; hao('#ff7ad9', s.x, s.y, 46, .45); x.save(); x.translate(s.x, s.y); x.scale(s.h * (1 + hh), 1 - hh); if (A.muc) x.drawImage(A.muc, -w / 2, -w / 2, w, w); else { x.fillStyle = '#ff7ad9'; x.beginPath(); x.ellipse(6, 0, 20, 13, 0, 0, TAU); x.fill(); for (let i = -1; i < 2; i++) x.fillRect(-28, i * 7 - 2, 20, 4); x.fillStyle = '#fff'; x.beginPath(); x.arc(14, -2, 4, 0, TAU); x.fill(); } x.restore(); }
  function vienPhep(px, py, sp, t) { x.save(); x.translate(px, py); x.rotate(t * 4); x.strokeStyle = sp === 'xuyen' ? '#7ff6ff' : '#ffd8ff'; x.lineWidth = 2.5; x.setLineDash([9, 7]); x.beginPath(); x.arc(0, 0, R + 3, 0, TAU); x.stroke(); x.setLineDash([]); x.restore(); }
  /* đường ngắm: chấm sáng chạy dọc, hiện tới sau lần nảy đầu; đáp chỗ nào thì chỗ đó có vòng sáng */
  function ngam(g, o, t) {
    const m = g.cur.sp ? '#ffe08c' : MAU[g.cur.c], p = o.pts, max = 3; let du = (t * 60) % 20;
    for (let i = 1; i < p.length && i < max; i++) { const [ax, ay] = p[i - 1], [bx, by] = p[i], L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L; let s = du; for (; s < L - (i === p.length - 1 ? R : 0); s += 20) { if (i === 1 && s < 34) continue; const a = i === 1 ? .95 : .55; x.globalAlpha = a; x.fillStyle = '#fff'; x.beginPath(); x.arc(ax + ux * s, ay + uy * s, i === 1 ? 3.1 : 2.6, 0, TAU); x.fill(); x.globalAlpha = a * .5; x.fillStyle = m; x.beginPath(); x.arc(ax + ux * s, ay + uy * s, 5.4, 0, TAU); x.fill(); } du = s - L; }
    x.globalAlpha = 1; if (o.o && p.length <= max) { const px = C.cx(g, o.o[0], o.o[1]), py = C.cy(g, o.o[0]); x.strokeStyle = m; x.lineWidth = 2.5; x.globalAlpha = .85; x.beginPath(); x.arc(px, py, R - 2, 0, TAU); x.stroke(); x.globalAlpha = 1; }
  }
  /* ná san hô, dây rong, quả đang cầm, khay quả chờ */
  let bat = 0; V.bat = () => { bat = 1; };
  function na(g, t) {
    const sx = C.SX, sy = C.SY, k = V.keo, a = V.goc === undefined ? -Math.PI / 2 : V.goc, qx = sx - Math.cos(a) * k * 24, qy = sy - Math.sin(a) * k * 24, w = 118, y0 = sy - 22; bat = Math.max(0, bat - .09); const nay = Math.sin(bat * 9) * bat * 7;
    const day = (dx) => { x.lineCap = 'round'; x.beginPath(); x.moveTo(sx + dx, sy - 8); x.quadraticCurveTo(sx + dx * .5, sy + 10 + nay + (k ? 0 : 5), g.cur || k ? qx + dx * .36 : sx, g.cur || k ? qy + 13 : sy + 14 + nay); x.strokeStyle = 'rgba(63,230,208,.25)'; x.lineWidth = 9; x.stroke(); x.strokeStyle = '#7ff0e0'; x.lineWidth = 3.6; x.stroke(); };
    if (A.na) { const e = bat * bat; x.drawImage(A.na, sx - w / 2 * (1 + e * .05), y0 + e * 7, w * (1 + e * .05), w * (1 - e * .06)); } else { x.strokeStyle = '#f1e2c4'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(sx, sy + 70); x.lineTo(sx, sy + 34); x.moveTo(sx - 36, sy - 8); x.quadraticCurveTo(sx - 32, sy + 32, sx, sy + 36); x.quadraticCurveTo(sx + 32, sy + 32, sx + 36, sy - 8); x.stroke(); }
    day(-36); day(36);
    if (g.cur && !quet) { const m = g.cur.sp ? '#ffe08c' : MAU[g.cur.c]; hao(m, qx, qy, 40, .5 + .12 * Math.sin(t * 3)); veQua(tenCua(g.cur.c, g.cur.sp), qx, qy, 1.04); if (g.cur.sp === 'xuyen' || g.cur.sp === 'nhuom') vienPhep(qx, qy, g.cur.sp, t); }
    const kx = C.SX + 108, ky = C.SY + 28; if (A.mam) x.drawImage(A.mam, kx - 38, ky - 12, 76, 38); else { x.fillStyle = 'rgba(255,224,160,.35)'; x.beginPath(); x.ellipse(kx, ky + 14, 32, 10, 0, 0, TAU); x.fill(); }
    if (g.next && !quet) veQua(tenCua(g.next.c, g.next.sp), kx, ky - 6, .82);
  }
  function hieuUng(dt, t) {
    for (const v of vong) { v.t += dt; if (v.t < 0) { if (v.c !== undefined) veQua(tenCua(v.c), v.x, v.y); continue; } const u = v.t / .38, r = (v.r || 34) * (.45 + u * .75); if (u >= 1) continue; hao(v.m, v.x, v.y, r * 1.5, (1 - u) * .8); x.globalAlpha = (1 - u) * (v.nhe ? .3 : .75); x.strokeStyle = '#fff'; x.lineWidth = (v.nhe ? 1.6 : 2.6) * (1 - u) + .4; x.beginPath(); x.arc(v.x, v.y, r, 0, TAU); x.stroke(); x.globalAlpha = 1; }
    vong = vong.filter(v => v.t < .38);
    for (const h of hat) { h.t += dt; if (h.t < 0) continue; h.x += h.vx * dt; h.y += h.vy * dt; h.vx *= .97; h.vy = h.vy * .97 - 26 * dt; const u = h.t / h.d; if (u < 1) { x.globalAlpha = (1 - u) * .9; x.fillStyle = h.m; x.beginPath(); x.arc(h.x, h.y, h.r * (1 - u * .4), 0, TAU); x.fill(); } } x.globalAlpha = 1; hat = hat.filter(h => h.t < h.d);
    for (const q of roi) { q.t += dt; if (q.t > 0) { q.vy += 1350 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.x < 20 && q.vx < 0 || q.x > 430 && q.vx > 0) q.vx = -q.vx; q.q += (q.vq || 0) * dt; } if (q.y > C.LINE + 60 + (q.c % 3) * 14) { q.xong = 1; noQua(q, 0, 1); if (V.khiRoi) V.khiRoi(q); } else { x.save(); x.translate(q.x, q.y); x.rotate(q.q || 0); veQua(tenCua(q.c), 0, 0); x.restore(); } } roi = roi.filter(q => !q.xong);
    for (const f of con) { f.t += dt; if (f.t < 0) continue; const u = f.t / 1.25; f.v *= 1 + dt * .9; f.x += Math.cos(f.a) * f.v * f.h * dt; f.y += (Math.sin(f.a) * f.v + Math.sin(f.t * f.w) * 34) * dt; const w = 40 * f.s * Math.min(1, .3 + f.t * 4), al = Math.min(1, (1 - u) * 2.2); if (al <= 0) continue; x.save(); x.globalAlpha = al; x.translate(f.x, f.y); x.scale(f.h, 1); x.rotate(f.a * .5 + Math.sin(f.t * 16) * .1); if (A.bo) x.drawImage(A.bo, f.c * OT, OT, OT, OT, -w / 2, -w / 2, w, w); else { x.fillStyle = MAU[f.c]; x.beginPath(); x.ellipse(3, 0, w * .34, w * .19, 0, 0, TAU); x.moveTo(-w * .2, 0); x.lineTo(-w * .5, -w * .2); x.lineTo(-w * .5, w * .2); x.fill(); } x.restore(); } con = con.filter(f => f.t < 1.25 && f.x > -40 && f.x < 490);
    for (const q of giot) { q.t += dt; if (q.t < 0) continue; const u = Math.min(1, q.t / q.d), v = u * u, w = 1 - v, px = w * w * q.x + 2 * w * v * q.cx + v * v * ca.x, py = w * w * q.y + 2 * w * v * q.cy + v * v * ca.y; hao(q.m, px, py, 15, .9); x.fillStyle = '#fff'; x.beginPath(); x.arc(px, py, 2.4, 0, TAU); x.fill(); if (u >= 1) { q.xong = 1; ca.an = 1; if (V.khiNap) V.khiNap(); } } giot = giot.filter(q => !q.xong);
    x.textAlign = 'center'; for (const c of chu) { c.u += dt; if (c.u < 0) continue; const u = c.u / 1; if (u >= 1) continue; const s = c.s * (u < .14 ? .5 + u / .14 * .65 : u < .24 ? 1.15 - (u - .14) * 1.5 : 1); x.globalAlpha = Math.min(1, (1 - u) * 2.4); x.font = '800 ' + s.toFixed(1) + 'px "Baloo 2","Be Vietnam Pro",sans-serif'; x.lineWidth = 5; x.lineJoin = 'round'; x.strokeStyle = 'rgba(1,10,22,.85)'; x.strokeText(c.t, c.x, c.y - u * 34); x.fillStyle = c.m; x.fillText(c.t, c.x, c.y - u * 34); } x.globalAlpha = 1; chu = chu.filter(c => c.u < 1);
  }
  /* cá mẹ quẫy đuôi: đuôi quét từ trái sang phải, trứng văng theo */
  function veQuet(dt) {
    const q = quet; q.t += dt; const u = Math.max(0, Math.min(1, (q.t - .35) / .6)), e = u * u * (3 - 2 * u), dx = -160 + e * 780, goc = -.9 + e * 1.8;
    for (const p of q.q) { if (!p.on && u > 0 && p.x < dx) { p.on = 1; p.vx = ngau(420, 900); p.vy = ngau(-620, 120); } if (p.on) { p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } if (p.x < 500) veQua(tenCua(p.c), p.x, p.y); }
    if (u > 0 && u < 1) { const w = 560, h = w * .667; x.save(); x.translate(dx - 60, C.LINE + 160); x.rotate(goc); if (A.duoi) x.drawImage(A.duoi, -w / 2, -h * 1.05, w, h); else { x.fillStyle = '#0c3e5c'; x.beginPath(); x.moveTo(-40, 0); x.lineTo(-190, -330); x.quadraticCurveTo(0, -210, 190, -330); x.lineTo(40, 0); x.fill(); } x.restore(); }
  }

  /* ---------- bàn thu nhỏ của đối thủ ---------- */
  V.veBan2 = (cn, g) => { const q = cn.getContext('2d'), w = cn.width, h = cn.height, k = w / 450; q.clearRect(0, 0, w, h); const dy = h - (C.LINE + 14) * k; q.fillStyle = 'rgba(255,92,84,.8)'; q.fillRect(0, h - 8 * k, w, 2);
    for (let i = 0; i < g.rows.length; i++) { const py = C.cy(g, i) * k + dy; if (py < -4) continue; for (let j = 0; j < C.COLS; j++) { const c = g.rows[i][j]; if (c === null) continue; q.fillStyle = c === C.DA ? '#6d7684' : MAU[c]; q.beginPath(); q.arc(C.cx(g, i, j) * k, py, R * k * .9, 0, TAU); q.fill(); } } if (g.ball) { q.fillStyle = MAU[g.ball.c]; q.beginPath(); q.arc(g.ball.x * k, g.ball.y * k + dy, R * k, 0, TAU); q.fill(); } };
  V.anhQua = (ten, s) => { const c = document.createElement('canvas'); c.width = c.height = s; const q = c.getContext('2d'); q.drawImage(qua(ten), 0, 0, s, s); return c.toDataURL(); };
})();
