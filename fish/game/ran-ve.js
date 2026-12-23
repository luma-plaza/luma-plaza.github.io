/* LUMA REEF — Giữ Rạn: phần vẽ. Cá vẽ 3D (ca3d.js) trên canvas ca; mồi, ngọc, thú dữ, hiệu ứng trên canvas 2D ve. Không đổi gì trong ván g, chỉ đọc.
   v = RanVe(ca, ve); v.co(cao, tỉ lệ); v.moi(); v.su(sự kiện, g); v.khung(g, dt); v.giao(x, y, kq) vệt giáo. Hình thú: đầu quay sang phải. */
window.RanVe = function (cvCa, cv) {
  'use strict';
  const R = window.RAN_CORE, W = R.W, c = cv.getContext('2d'), TAU = Math.PI * 2, kep = (x, a, b) => x < a ? a : x > b ? b : x;
  const HINH = {}, TRANG = {}, nap = (k, u) => { const i = HINH[k] = new Image(); i.decoding = 'async'; i.src = u; return i; };
  ['map', 'map-can', 'nhong', 'muc', 'sua', 'vuc', 'vuc-can', 'ngoc-1', 'ngoc-2', 'ngoc-3', 'ngoc-4'].forEach(k => nap(k, 'ran/' + k + '.webp'));
  ['algae', 'worm', 'meat'].forEach((k, i) => nap('an' + i, 'food/' + k + '.webp')); Object.keys(R.LOAI).forEach(k => nap('ca-' + k, 'sprites/' + k + '-normal.webp'));
  const co = i => i && i.complete && i.naturalWidth > 0;
  function trang(k) { if (TRANG[k]) return TRANG[k]; const i = HINH[k]; if (!co(i)) return null; const t = document.createElement('canvas'); t.width = i.naturalWidth / 2; t.height = i.naturalHeight / 2; const x = t.getContext('2d'); x.drawImage(i, 0, 0, t.width, t.height); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, t.width, t.height); return TRANG[k] = t; }
  const R3 = window.ReefFish ? ReefFish(cvCa) : null, than = new Map(), thu = new Map();
  let H = 900, hat = [], chu = [], bay = [], vet = [], song = 0, t = 20, rung = 0, dich = {x: 100, y: 34};
  const calm = () => { try { return !!(JSON.parse(localStorage.getItem('lpPrefs')) || {}).calm; } catch (e) { return false; } };
  let em = calm(); addEventListener('storage', () => { em = calm(); });
  const nhe = () => window.LumaGfx && LumaGfx.tier() === 'nhe';

  function bui(x, y, mau, n, toc, r) { if (em) n = Math.min(n, 3); else if (nhe()) n = Math.ceil(n / 2); for (let i = 0; i < n && hat.length < 220; i++) { const a = Math.random() * TAU, v = (toc || 90) * (.35 + Math.random() * .65); hat.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, d: .4 + Math.random() * .4, mau, r: (r || 3) * (.6 + Math.random() * .7)}); } }
  function bong(x, y, n) { if (em) n = 1; for (let i = 0; i < n && hat.length < 220; i++) hat.push({x: x + (Math.random() - .5) * 22, y, vx: (Math.random() - .5) * 14, vy: -50 - Math.random() * 60, t: 0, d: .8 + Math.random() * .8, bong: 1, r: 2 + Math.random() * 4}); }
  function noi(x, y, s, mau, to) { if (chu.length > 14) chu.shift(); chu.push({x: kep(x, 40, W - 40), y, s, mau: mau || '#fff1c4', to: to || 19, t: 0}); }

  const LpT = s => window.LpLang && LpLang.t ? LpLang.t(s) : s;
  function su(e, g) {
    switch (e.e) {
      case 'nhat': if (bay.length < 26) bay.push({x: e.x, y: e.y, k: e.k, t: 0}); bui(e.x, e.y, e.k === 3 ? '#ff7aa8' : e.k === 4 ? '#7fb4ff' : '#ffe9a8', 4, 70, 2.4); if (e.c > 2) noi(e.x, e.y - 16, '+' + e.v, '#ffe28a', 17 + Math.min(9, e.c)); break;
      case 'an': { const b = than.get(e.id); if (b) { b.bite = 0; b.belly = 1; } bong(e.x, e.y, 2); break; }
      case 'lon': { const b = than.get(e.id); if (b) { b.joy = 1; b.flash = 0; } bui(e.x, e.y, '#ffe08a', 14, 120); break; }
      case 'mat': if (e.vi === 'an') { bui(e.x, e.y, '#ff6a5e', 14, 130); bong(e.x, e.y, 6); rung = em ? 0 : .25; } else bong(e.x, e.y, 6); break;
      case 'trung': bui(e.x, e.y, e.chi ? '#ffd24d' : '#bff4ff', e.chi ? 12 : 5, e.chi ? 190 : 110, e.chi ? 3.6 : 2.6); break;
      case 'cat': bui(e.x, e.y, '#fff3c0', 18, 230, 3.4); break;
      case 'tatDen': bui(e.x, e.y, '#ffd24d', 22, 240, 3.6); break;
      case 'ha': bui(e.x, e.y, '#9ff0ff', 26, 220, 4); bong(e.x, e.y, 12); rung = em ? 0 : .3; break;
      case 'giat': case 'giatCa': bui(e.x, e.y, '#d79bff', 14, 200, 3); break;
      case 'can': bui(e.x, e.y, '#ffb08a', 5, 90); break;
      case 'che': noi(e.x, e.y - 20, LpT('Cầu rêu che'), '#a8f0b0', 17); break;
      case 'trom': bui(e.x, e.y, '#d86a9a', 5, 80); break;
      case 'pha': vet.push({x0: e.x, y0: e.y, x: e.tx, y: e.ty, t: 0, mau: '#c99bff'}); break;
      case 'chim': bui(e.x, g.bot, '#ffffff66', 3, 40); break;
      case 'so': case 'sanHo': bong(e.x, e.y - 30, 6); break;
      case 'vao': rung = em ? 0 : .2; break;
      case 'song': song = 1; rung = em ? 0 : .4; break;
    }
  }
  function giao(x, y, kq) { vet.push({x0: W / 2, y0: H - 96, x, y, t: 0, mau: kq === 'giat' ? '#d79bff' : kq === 'chi' ? '#ffe08a' : '#d6f8ff'}); if (kq === 'giat') bui(x, y, '#d79bff', 10, 160); }

  /* thân uốn: cắt ảnh thành lát, đuôi (trái) lượn nhiều hơn đầu */
  function lat(im, L, ph, bien, N) { const w = im.width || im.naturalWidth, h = im.height || im.naturalHeight, cao = L * h / w, sw = w / N; for (let i = 0; i < N; i++) { const u = i / (N - 1), dy = Math.sin(ph + u * 4.4) * bien * Math.pow(1 - u, 1.35); c.drawImage(im, i * sw, 0, sw, h, -L / 2 + i * L / N, -cao / 2 + dy, L / N + .7, cao); } }
  function latSua(im, L, ph, N) { const w = im.width || im.naturalWidth, h = im.height || im.naturalHeight, cao = L * h / w, sh = h / N, thoi = 1 + Math.sin(ph) * .06; for (let i = 0; i < N; i++) { const u = i / (N - 1), dx = Math.sin(ph * .8 - u * 5) * 9 * u * u, r = L * (u < .4 ? thoi : 2 - thoi); c.drawImage(im, 0, i * sh, w, sh, -r / 2 + dx, -cao * .36 + i * cao / N, r, cao / N + .7); } }
  function vong(x, y, r, mau, d) { c.strokeStyle = mau; c.lineWidth = d || 3; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); }
  function sang(x, y, r, mau) { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, mau); q.addColorStop(1, 'transparent'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); }

  function veThu(b, dt, g) {
    const T = R.THU[b.k]; let s = thu.get(b.id); if (!s) thu.set(b.id, s = {q: b.dir, ph: Math.random() * 6, n: 0}); s.moi = 1;
    s.q += (b.dir - s.q) * Math.min(1, dt * 7); const nhanh = Math.min(3, Math.hypot(b.vx, b.vy) / T.toc); s.ph -= dt * (2.6 + nhanh * 3.2); s.n += ((b.k === 'sua' ? 0 : kep(b.vy / 260, -.35, .35)) - s.n) * Math.min(1, dt * 5);
    const ten = (b.k === 'map' || b.k === 'vuc') && b.ha > 0 ? b.k + '-can' : b.k, im = HINH[ten]; if (!co(im)) return;
    if (b.k === 'sua' && b.sang > 0) { sang(b.x, b.y, 92 + Math.sin(t * 22) * 6, 'rgba(225,160,255,.85)'); vong(b.x, b.y, 74, 'rgba(240,212,255,.75)', 2); c.strokeStyle = '#fbeaff'; c.lineWidth = 2.6; for (let i = 0; i < 6; i++) { const a = t * 3 + i * TAU / 6; c.beginPath(); for (let j = 0; j < 4; j++) { const r = 26 + j * 15, k = a + (Math.random() - .5) * .5; c.lineTo(b.x + Math.cos(k) * r, b.y + Math.sin(k) * r); } c.stroke(); } }
    c.save(); c.globalAlpha = b.di === 2 ? Math.max(0, b.tan / .8) : 1; c.translate(b.x, b.y); const l = Math.abs(s.q) < .18 ? .18 * (s.q < 0 ? -1 : 1) : s.q; if (b.k !== 'sua') { c.scale(l, 1); c.rotate(s.n + (b.di === 2 ? (1 - b.tan / .8) * .7 : 0)); }
    const ve1 = i => b.k === 'sua' ? latSua(i, T.co, s.ph * -.9, 18) : lat(i, T.co, s.ph, (b.k === 'nhong' ? 4 : b.k === 'vuc' ? 9 : 8) * (b.choang > 0 ? .25 : .5 + nhanh * .4), nhe() ? 12 : 22);
    ve1(im); if (b.dau > 0 && b.di !== 2) { const w = trang(ten); if (w) { c.globalAlpha = Math.min(.6, b.dau * 3); ve1(w); } } c.restore();
    if (b.di) return;
    const ng = Math.sin(s.n), dau = {x: b.x + b.dir * T.co * .42, y: b.y + ng * T.co * .42}, nh = .5 + .5 * Math.sin(t * 16);
    if (b.k === 'map' && b.ha > 0) vong(dau.x - b.dir * 6, dau.y + 6, 25 + nh * 5, '#ffd24d', 3.5);
    if (b.k === 'vuc' && b.ha > 0) vong(b.x + b.dir * T.co * .36, b.y + 14 + ng * T.co * .36, 38 + nh * 6, '#ff8a5e', 3.5);
    if (b.k === 'nhong' && b.nham > 0) { const q = g.ca.find(q => q.id === b.dich); vong(b.x + b.dir * 40, b.y, 16 + b.nham * 26, '#ffd24d', 3); if (q) { c.save(); c.setLineDash([7, 8]); c.lineDashOffset = -t * 60; c.strokeStyle = 'rgba(255,120,96,.85)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(dau.x, dau.y); c.lineTo(q.x, q.y); c.stroke(); c.restore(); } }
    if (b.k === 'vuc') { const q = R.denCua(b); if (b.tat <= 0) { sang(q.x, q.y, 62 + nh * 8, 'rgba(255,214,110,.75)'); vong(q.x, q.y, 19 + nh * 3, 'rgba(255,232,160,.7)', 2); } else { c.fillStyle = 'rgba(20,10,30,.75)'; c.beginPath(); c.arc(q.x, q.y, 9, 0, TAU); c.fill(); } }
    if (b.choang > 0) for (let i = 0; i < 3; i++) { const a = t * 6 + i * TAU / 3; c.fillStyle = '#ffe28a'; c.beginPath(); c.arc(dau.x - b.dir * 16 + Math.cos(a) * 20, b.y - 30 + Math.sin(a) * 6, 3.2, 0, TAU); c.fill(); }
    const cao = b.k === 'sua' ? 56 : T.co * (b.k === 'nhong' ? .24 : .36);
    if (b.mau < b.mau0) { const w = b.k === 'vuc' ? 110 : 62, x = kep(b.x - w / 2, 8, W - w - 8), y = b.y - cao; c.lineCap = 'round'; c.lineWidth = 6; c.strokeStyle = 'rgba(3,14,26,.75)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke(); c.lineWidth = 3.4; c.strokeStyle = '#ff7a62'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w * Math.max(0, b.mau / b.mau0), y); c.stroke(); }
    if (b.giu > 0) { const i = HINH['ngoc-1']; if (co(i)) c.drawImage(i, b.x - 32, b.y - cao - 30, 22, 22); chuNet(String(b.giu), b.x + 6, b.y - cao - 13, 17, '#ffe9a8', 'left'); }
  }
  function chuNet(s, x, y, to, mau, canh) { c.font = '800 ' + to + 'px "Baloo 2",sans-serif'; c.textAlign = canh || 'center'; c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = 'rgba(2,14,26,.85)'; c.strokeText(s, x, y); c.fillStyle = mau; c.fillText(s, x, y); }

  function veCa(g, dt) {
    const ds = [], co3 = R3 && R3.ok();
    for (const q of g.ca) {
      let b = than.get(q.id); if (!b) { than.set(q.id, b = window.ReefFish ? ReefFish.newFish({id: q.id, sp: q.sp, v: 'normal'}) : {}); b.cx = q.x; b.cy = q.y; b.pc = [.3, .68, 1][q.co]; } b.con = 1;
      b.cx += (q.x - b.cx) * Math.min(1, dt * 18); b.cy += (q.y - b.cy) * Math.min(1, dt * 18); b.pc += ([.3, .68, 1][q.co] - b.pc) * Math.min(1, dt * 2.5);
      const d = R.LOAI[q.sp].co * (.6 + .44 * b.pc), v = Math.hypot(q.vx, q.vy), nghieng = q.la > 0 ? -24 + Math.sin(t * 3 + q.id) * 5 : kep(q.vy / 3, -30, 30);
      if (co3 && R3.has(q.sp)) { ReefFish.pose(b, Math.min(.05, dt), {want: q.dir, speed: q.la > 0 ? 4 : v * (q.so === 1 ? 1.7 : 1), size: d, tilt: nghieng, pct: b.pc, hungry: q.no < 30, open: q.no < 58 && q.no >= 30 ? .15 : 0, calm: em}); b.x = b.cx + (q.te > 0 ? (Math.random() - .5) * 5 : 0); b.y = b.cy; b.px = d; b.z = 1; b.alpha = q.la > 0 ? .72 + .28 * Math.sin(t * 9) : 1; b.sand = g.bot + 8; b.glow = 0; if (R3.ready(q.sp, 'normal')) { ds.push(b); continue; } }
      const i = HINH['ca-' + q.sp]; if (co(i)) { c.save(); c.translate(b.cx, b.cy); c.scale(q.dir, 1); c.rotate(nghieng * .017); const h = d * i.naturalHeight / i.naturalWidth; c.drawImage(i, -d / 2, -h / 2, d, h); c.restore(); }
    }
    for (const [id, b] of than) if (!b.con) than.delete(id); else b.con = 0;
    if (co3) R3.draw(ds, W, H, {time: t, light: 1, gio: window.ReefGio && ReefGio(), rich: nhe() ? 0 : 1});
    // cá đói: một vòng nhỏ vơi dần trên đầu; đói lả thì vòng đỏ đếm ngược
    for (const q of g.ca) { if (q.vao > 0 || (q.no >= 34 && !q.la)) continue; const la = q.la > 0, k = la ? q.la / R.LA_T : q.no / 34, x = q.x, y = q.y - R.daiCa(q) * .34 - 17, r = la ? 11 + Math.sin(t * 10) * 1.2 : 9; c.lineCap = 'round'; vong(x, y, r, 'rgba(3,16,28,.7)', 6); c.strokeStyle = la ? '#ff5d4d' : '#ffc861'; c.lineWidth = 3.4; c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * k); c.stroke(); c.fillStyle = la ? '#ff8b7c' : '#ffe2a0'; c.fillRect(x - 1.4, y - 5, 2.8, 6); c.fillRect(x - 1.4, y + 2.6, 2.8, 2.8); }
  }

  const NG = [0, 27, 30, 27, 42];
  function khung(g, dt) {
    t += dt; c.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); c.clearRect(0, 0, W, H); rung = Math.max(0, rung - dt); if (rung > 0) c.translate((Math.random() - .5) * rung * 16, (Math.random() - .5) * rung * 16);
    if (g) {
      veCa(g, dt);
      for (const f of g.moi) { const i = HINH['an' + f.k], s = 19 + f.k * 3; if (co(i)) c.drawImage(i, f.x - s / 2, f.y - s / 2, s, s * i.naturalHeight / i.naturalWidth); else { c.fillStyle = '#9be36a'; c.beginPath(); c.arc(f.x, f.y, 5, 0, TAU); c.fill(); } }
      for (const n of g.ngoc) { const i = HINH['ngoc-' + n.k]; if (!co(i)) continue; const w = NG[n.k], h = w * i.naturalHeight / i.naturalWidth, het = n.nam > R.NGOC_NAM - 1.8; c.globalAlpha = het ? .45 + .5 * Math.abs(Math.sin(n.nam * 9)) : 1; sang(n.x, n.y, w * .95, n.k === 3 ? 'rgba(255,110,160,.42)' : n.k === 4 ? 'rgba(110,170,255,.5)' : 'rgba(255,236,180,.4)'); c.drawImage(i, n.x - w / 2, n.y - h / 2, w, h); c.globalAlpha = 1; }
      for (const b of g.thu) veThu(b, dt, g); for (const [id, s] of thu) if (!s.moi) thu.delete(id); else s.moi = 0;
      if (g.sap) for (let i = 0; i < g.sap.n; i++) { const ben = i % 2 ? -g.sap.ben : g.sap.ben, y = g.sap.ys[i], im = HINH[g.sap.k], nh = .55 + .45 * Math.sin(t * 9), x = ben < 0 ? 12 : W - 12, d = ben < 0 ? 1 : -1; sang(ben < 0 ? 0 : W, y, 105, 'rgba(255,70,50,' + (.5 * nh + .15) + ')'); c.strokeStyle = 'rgba(255,214,180,' + nh + ')'; c.lineWidth = 4; c.lineCap = c.lineJoin = 'round'; for (let j = 0; j < 2; j++) { c.beginPath(); c.moveTo(x + d * j * 9, y - 10); c.lineTo(x + d * (j * 9 + 8), y); c.lineTo(x + d * j * 9, y + 10); c.stroke(); } if (co(im)) { c.save(); c.translate(x + d * 62, y); c.scale(d, 1); c.globalAlpha = .55 + .4 * nh; const s = g.sap.k === 'sua' ? 36 : 66, h = s * im.naturalHeight / im.naturalWidth; c.drawImage(im, -s / 2, -h / 2, s, h); c.restore(); } }
      if (g.te > 0) { c.strokeStyle = '#d79bff'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 9; i++) c.lineTo(W / 2 - 40 + i * 10, H - 104 + (Math.random() - .5) * 14); c.stroke(); }
    }
    if (song > 0) { song -= dt * 1.15; const y = H * song * 1.15, q = c.createLinearGradient(0, y - 90, 0, y + 170); q.addColorStop(0, 'rgba(190,255,250,0)'); q.addColorStop(.35, 'rgba(200,255,250,.7)'); q.addColorStop(.5, 'rgba(60,205,225,.45)'); q.addColorStop(1, 'rgba(60,205,225,0)'); c.fillStyle = q; c.beginPath(); c.moveTo(0, y - 90); for (let x = 0; x <= W; x += 25) c.lineTo(x, y - 40 + Math.sin(x * .03 + t * 9) * 14); c.lineTo(W, y + 170); c.lineTo(0, y + 170); c.fill(); }
    for (const v of vet) { v.t += dt; const k = Math.min(1, v.t / .08), m = Math.max(0, 1 - v.t / .2); c.globalAlpha = m; c.strokeStyle = v.mau; c.lineCap = 'round'; c.lineWidth = 5 * m + 1; const a = Math.max(0, k - .45); c.beginPath(); c.moveTo(v.x0 + (v.x - v.x0) * a, v.y0 + (v.y - v.y0) * a); c.lineTo(v.x0 + (v.x - v.x0) * k, v.y0 + (v.y - v.y0) * k); c.stroke(); if (k >= 1) vong(v.x, v.y, 8 + v.t * 90, v.mau, 2.5); c.globalAlpha = 1; } vet = vet.filter(v => v.t < .2);
    for (const p of hat) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (!p.bong) { p.vx *= 1 - dt * 3; p.vy *= 1 - dt * 3; } const m = 1 - p.t / p.d; if (m <= 0) continue; c.globalAlpha = Math.min(1, m * 1.6); if (p.bong) vong(p.x, p.y, p.r, '#d8fbff', 1.3); else { c.fillStyle = p.mau; c.beginPath(); c.arc(p.x, p.y, p.r * m, 0, TAU); c.fill(); } } c.globalAlpha = 1; hat = hat.filter(p => p.t < p.d);
    for (const b of bay) { b.t += dt / .42; const q = Math.min(1, b.t), e = q * q, i = HINH['ngoc-' + b.k]; if (co(i)) { const s = 26 - 8 * q; c.drawImage(i, b.x + (dich.x - b.x) * e - s / 2, b.y + (dich.y - b.y) * e - Math.sin(q * 3.14) * 24 - s / 2, s, s * i.naturalHeight / i.naturalWidth); } } bay = bay.filter(b => b.t < 1);
    for (const n of chu) { n.t += dt; const m = Math.min(1, (1 - n.t) * 3); if (m > 0) { c.globalAlpha = m; chuNet(n.s, n.x, n.y - n.t * 34, n.to, n.mau); } } c.globalAlpha = 1; chu = chu.filter(n => n.t < 1);
  }
  return {khung, su, giao, noi, bui,
    co(h, k) { H = h; const d = k * (window.LumaGfx ? LumaGfx.dpr(2) : Math.min(2, devicePixelRatio || 1)); for (const x of [cvCa, cv]) { x.width = Math.round(W * d); x.height = Math.round(H * d); } },
    dich(x, y) { dich = {x, y}; }, moi() { than.clear(); thu.clear(); hat = []; chu = []; bay = []; vet = []; song = rung = 0; },
    san: ds => { if (R3 && R3.ok()) ds.forEach(k => R3.ready(k, 'normal')); }, hinh: HINH};
};
