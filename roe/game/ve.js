/* LUMA ROE — phần vẽ: bàn trứng, ná, cá mẹ, mực con, bọt nở. Chỉ đọc trạng thái g của core/roe.js, không đổi luật.
 * Đơn vị vẽ = đơn vị sân (rộng 450); V.oy = khoảng từ đỉnh màn tới đỉnh sân. Ảnh chưa tải thì tự vẽ bằng hình khối. */
(function () {
  'use strict';
  const C = window.ROE_CORE, TAU = Math.PI * 2, D = C.D, R = C.R;
  const MAU = ['#ff5a4e', '#ffb52e', '#2fd58a', '#37a8ff', '#a86bff', '#f3ecff'], TOI = ['#7a120f', '#7d4300', '#06583a', '#0a3c86', '#3d1788', '#7f7aa0'];
  const cv = document.getElementById('cv'), x = cv.getContext('2d');
  const V = window.RoeVe = {MAU, oy: 130, sh: 800, k: 1, ngam: null, keo: 0, ban2: null, cuop: 0, lac: 0};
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
  let con = [], roi = [], vong = [], hat = [], chu = [], dam = [], quet = null; const gk = () => (window.LumaGfx ? LumaGfx.k() : 1), ngau = (a, b) => a + Math.random() * (b - a);
  V.xoa = () => { con = []; roi = []; vong = []; hat = []; chu = []; dam = []; quet = null; V.cuop = 0; V.lac = 0; };
  const chuyen = () => con.length + roi.length + vong.length + hat.length + chu.length > 0 || !!quet; V.dangDien = chuyen;
  function noQua(q, tre) {
    const m = MAU[q.c] || '#aab4c4'; vong.push({x: q.x, y: q.y, t: -tre, m}); const n = Math.round(5 * gk());
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = ngau(40, 150); hat.push({x: q.x, y: q.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, t: -tre, d: ngau(.35, .7), r: ngau(1.5, 4), m}); }
    if (q.c < 6 && con.length < 50 && (gk() > .5 || Math.random() < .5)) { const h = Math.random() < .5 ? -1 : 1; con.push({x: q.x, y: q.y, c: q.c, t: -tre - .03, h, v: ngau(120, 230), a: ngau(-.9, .25), w: ngau(5, 9), s: ngau(.72, 1.02)}); }
  }
  V.no = (e, tu) => {
    e.a.forEach((q, i) => noQua(q, i * .035));
    e.b.forEach((q, i) => roi.push({x: q.x, y: q.y, c: q.c, vx: ngau(-50, 50), vy: ngau(-90, -10), t: -.08 - i * .012}));
    const p = e.a.length ? e.a[0] : e.b[0]; if (p && e.d) V.chu('+' + e.d.toLocaleString(), p.x, p.y, e.x > 1 || e.b.length > 4 ? 30 : 22, '#ffe9a8'); if (e.x > 1 && p) V.chu('×' + e.x, p.x, p.y - 30, 26, '#8ff0ff', .1);
  };
  V.chu = (t, px, py, s, m, tre) => { chu.push({t: window.LpT ? LpT(t) : t, x: Math.max(46, Math.min(404, px)), y: Math.max(-V.oy + 140, py), s, m, u: -(tre || 0)}); };
  V.dam = (px, py, m) => { dam.push({x: px, y: py, t: 0, m: m || 5}); };
  V.vongTo = (px, py, m, r) => { vong.push({x: px, y: py, t: 0, m, r}); };
  V.quet = g => { quet = {t: 0, q: []}; g.rows.forEach((r, i) => r.forEach((c, j) => { const py = C.cy(g, i); if (c !== null && py > -V.oy - R) quet.q.push({x: C.cx(g, i, j), y: py, c, vx: 0, vy: 0, r: 0, on: 0}); })); };
  V.tung = () => { if (quet) quet = null; };
  V.quetNgang = y => { vong.push({x: 225, y, t: 0, m: '#ffd36a', r: 260}); };

  /* ---------- khung hình ---------- */
  V.co = () => { const r = cv.getBoundingClientRect(), dpr = window.LumaGfx ? LumaGfx.dpr(2) : Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * dpr), h = Math.round(r.height * dpr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cache.clear(); } V.k = w / 450; V.sh = h / V.k; };
  function lech(px, py) { let a = 0, b = 0; for (const d of dam) { const dx = px - d.x, dy = py - d.y, r = Math.hypot(dx, dy); if (r > 130 || r < 1) continue; const s = Math.sin(d.t * 26) * Math.exp(-d.t * 9) * d.m * (1 - r / 130); a += dx / r * s; b += dy / r * s; } return [a, b]; }
  V.ve = (g, dt, t, tinh) => {                                                    // tinh = bỏ rung, chớp (lpPrefs.calm)
    V.co(); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); if (!g) return;
    V.lac = Math.max(0, V.lac - dt * 2.4); const rx = tinh ? 0 : Math.sin(t * 61) * V.lac * V.lac * 9, ry = tinh ? 0 : Math.cos(t * 53) * V.lac * V.lac * 7;
    x.setTransform(V.k, 0, 0, V.k, rx * V.k, (V.oy + ry) * V.k); x.imageSmoothingQuality = 'medium';
    dam = dam.filter(d => (d.t += dt) < .5);
    const c = C.thap(g), thap = c < 0 ? -200 : C.cy(g, c) + R, gan = Math.max(0, Math.min(1, (thap - (C.LINE - 110)) / 110)), gd = g.mode === 'gd';
    bong(g, dt, t);
    if (!gd) vach(gan, g.dg > 0, t, tinh); else tran(g);
    /* trứng */
    const nhip = g.dung > 0 && !gd;
    if (!quet) for (let i = 0; i < g.rows.length; i++) { const py = C.cy(g, i); if (py < -V.oy - R) continue; for (let j = 0; j < C.COLS; j++) { const v = g.rows[i][j]; if (v === null) continue; const px = C.cx(g, i, j), l = dam.length ? lech(px, py) : null, tho = tinh ? 0 : Math.sin(t * 1.7 + i * .7 + j * 1.3) * .6; veQua(tenCua(v), px + (l ? l[0] : 0), py + (l ? l[1] : 0) + tho); } }
    if (nhip) { x.globalAlpha = .1 + .04 * Math.sin(t * 3); x.fillStyle = '#7fe6ff'; x.fillRect(0, -V.oy, 450, V.oy + Math.max(0, thap)); x.globalAlpha = 1; }
    if (V.ngam && g.cur && !g.ball) ngam(g, V.ngam, t);
    if (g.ball) { const b = g.ball, m = b.sp ? '#ffe08c' : MAU[b.c]; for (let i = 1; i < 6; i++) hao(m, b.x - b.vx * i * .008, b.y - b.vy * i * .008, 24 - i * 3, .4 - i * .06); veQua(tenCua(b.c, b.sp), b.x, b.y); if (b.sp === 'xuyen' || b.sp === 'nhuom') vienPhep(b.x, b.y, b.sp, t); }
    if (g.sq) mucCon(g.sq, t);
    /* mờ dần phần trên để chữ đầu trang đọc được */
    { const h = 150, q = x.createLinearGradient(0, -V.oy, 0, -V.oy + h); q.addColorStop(0, 'rgba(1,8,18,.96)'); q.addColorStop(.58, 'rgba(1,8,18,.82)'); q.addColorStop(1, 'rgba(1,8,18,0)'); x.fillStyle = q; x.fillRect(0, -V.oy - 9, 450, h + 9); }
    na(g, t); hieuUng(dt, t); if (quet) veQuet(dt);
  };
  function vach(gan, nguy, t, tinh) {
    const y = C.LINE + 4, a = nguy ? (tinh ? .95 : .65 + .35 * Math.sin(t * 14)) : .16 + gan * .6; const q = x.createLinearGradient(0, 0, 450, 0), m = gan > .25 || nguy ? '255,92,84' : '140,220,255'; q.addColorStop(0, `rgba(${m},0)`); q.addColorStop(.2, `rgba(${m},${a})`); q.addColorStop(.8, `rgba(${m},${a})`); q.addColorStop(1, `rgba(${m},0)`); x.fillStyle = q; x.fillRect(0, y, 450, nguy ? 3 : 2);
  }
  function tran(g) { const y = g.y - R - 5, q = x.createLinearGradient(0, 0, 450, 0); q.addColorStop(0, 'rgba(255,215,130,0)'); q.addColorStop(.5, 'rgba(255,215,130,.75)'); q.addColorStop(1, 'rgba(255,215,130,0)'); x.fillStyle = q; x.fillRect(0, y, 450, 2.5); }
  /* cá mẹ trồi lên từ đáy khi trứng chạm vạch */
  function bong(g, dt) {
    const m = g.over && !g.won && g.mode !== 'gd' ? 1 : g.dg > 0 ? g.dg / C.CHO : 0; V.cuop += (m - V.cuop) * Math.min(1, dt * 6); if (V.cuop < .01) return; const w = 430, h = w * .667, y = V.sh - V.oy + 40 - V.cuop * 250;
    x.globalAlpha = Math.min(1, V.cuop * 1.5) * .9; if (A.me) x.drawImage(A.me, 225 - w / 2, y, w, h); else { x.fillStyle = '#06243a'; x.beginPath(); x.ellipse(225, y + h / 2, w * .42, h * .3, 0, 0, TAU); x.fill(); x.fillStyle = '#ffd36a'; x.beginPath(); x.arc(350, y + h * .43, 8, 0, TAU); x.fill(); } x.globalAlpha = 1;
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
    const day = (dx) => { x.strokeStyle = '#7ff0e0'; x.lineWidth = 3.6; x.lineCap = 'round'; x.shadowColor = '#3fe6d0'; x.shadowBlur = 8; x.beginPath(); x.moveTo(sx + dx, sy - 8); x.quadraticCurveTo(sx + dx * .5, sy + 10 + nay + (k ? 0 : 5), g.cur || k ? qx + dx * .36 : sx, g.cur || k ? qy + 13 : sy + 14 + nay); x.stroke(); x.shadowBlur = 0; };
    if (A.na) x.drawImage(A.na, sx - w / 2, y0, w, w); else { x.strokeStyle = '#f1e2c4'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(sx, sy + 70); x.lineTo(sx, sy + 34); x.moveTo(sx - 36, sy - 8); x.quadraticCurveTo(sx - 32, sy + 32, sx, sy + 36); x.quadraticCurveTo(sx + 32, sy + 32, sx + 36, sy - 8); x.stroke(); }
    day(-36); day(36);
    if (g.cur && !quet) { const m = g.cur.sp ? '#ffe08c' : MAU[g.cur.c]; hao(m, qx, qy, 40, .5 + .12 * Math.sin(t * 3)); veQua(tenCua(g.cur.c, g.cur.sp), qx, qy, 1.04); if (g.cur.sp === 'xuyen' || g.cur.sp === 'nhuom') vienPhep(qx, qy, g.cur.sp, t); }
    const kx = C.SX + 108, ky = C.SY + 28; if (A.mam) x.drawImage(A.mam, kx - 38, ky - 12, 76, 38); else { x.fillStyle = 'rgba(255,224,160,.35)'; x.beginPath(); x.ellipse(kx, ky + 14, 32, 10, 0, 0, TAU); x.fill(); }
    if (g.next && !quet) veQua(tenCua(g.next.c, g.next.sp), kx, ky - 6, .82);
    if (g.mode === 'gd') { x.font = '800 24px "Baloo 2","Be Vietnam Pro",sans-serif'; x.textAlign = 'center'; x.fillStyle = g.left <= 2 ? '#ff9a8c' : '#ffe9a8'; x.shadowColor = '#000'; x.shadowBlur = 8; x.fillText('×' + g.left, sx, sy + 74); x.shadowBlur = 0; }
  }
  function hieuUng(dt, t) {
    for (const v of vong) { v.t += dt; if (v.t < 0) { veQua('t' + (MAU.indexOf(v.m) < 0 ? 0 : MAU.indexOf(v.m)), v.x, v.y, 1, v.r ? 0 : 1); continue; } const u = v.t / .38, r = (v.r || 34) * (.45 + u * .75); if (u >= 1) continue; hao(v.m, v.x, v.y, r * 1.5, (1 - u) * .8); x.globalAlpha = 1 - u; x.strokeStyle = '#fff'; x.lineWidth = 3 * (1 - u) + .5; x.beginPath(); x.arc(v.x, v.y, r, 0, TAU); x.stroke(); x.globalAlpha = 1; }
    vong = vong.filter(v => v.t < .38);
    for (const h of hat) { h.t += dt; if (h.t < 0) continue; h.x += h.vx * dt; h.y += h.vy * dt; h.vx *= .97; h.vy = h.vy * .97 - 26 * dt; const u = h.t / h.d; if (u < 1) { x.globalAlpha = (1 - u) * .9; x.fillStyle = h.m; x.beginPath(); x.arc(h.x, h.y, h.r * (1 - u * .4), 0, TAU); x.fill(); } } x.globalAlpha = 1; hat = hat.filter(h => h.t < h.d);
    for (const q of roi) { q.t += dt; if (q.t > 0) { q.vy += 1350 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.x < 20 || q.x > 430) q.vx = -q.vx; } if (q.y > C.LINE + 60 + (q.c % 3) * 14) { q.xong = 1; noQua(q, 0); } else veQua(tenCua(q.c), q.x, q.y); } roi = roi.filter(q => !q.xong);
    for (const f of con) { f.t += dt; if (f.t < 0) continue; const u = f.t / 1.25; f.v *= 1 + dt * .9; f.x += Math.cos(f.a) * f.v * f.h * dt; f.y += (Math.sin(f.a) * f.v + Math.sin(f.t * f.w) * 34) * dt; const w = 40 * f.s * Math.min(1, .3 + f.t * 4), al = Math.min(1, (1 - u) * 2.2); if (al <= 0) continue; x.save(); x.globalAlpha = al; x.translate(f.x, f.y); x.scale(f.h, 1); x.rotate(f.a * .5 + Math.sin(f.t * 16) * .1); if (A.bo) x.drawImage(A.bo, f.c * OT, OT, OT, OT, -w / 2, -w / 2, w, w); else { x.fillStyle = MAU[f.c]; x.beginPath(); x.ellipse(3, 0, w * .34, w * .19, 0, 0, TAU); x.moveTo(-w * .2, 0); x.lineTo(-w * .5, -w * .2); x.lineTo(-w * .5, w * .2); x.fill(); } x.restore(); } con = con.filter(f => f.t < 1.25 && f.x > -40 && f.x < 490);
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
