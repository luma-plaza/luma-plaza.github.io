/* LUMA REEF — Vua Rạn: phần vẽ. Không đổi gì trong ván g, chỉ đọc.
   Ba lớp: nen (nước, rong, cá khác) · ca (cá mình, 3D) · ve (hiệu ứng, chữ, dấu báo). Cá khác được nướng sẵn thành khung vẫy đuôi (nuong) nên mỗi con chỉ tốn một lệnh vẽ.
   v = VuaVe(nen, ca, ve); v.co(cao, tỉ lệ); v.moi(); v.su(sự kiện, g); v.khung(g, dt, cần, cảnh) — cần: vị trí ngón tay đang kéo hoặc null; cảnh: {k, t} của đoạn phim ngắn (vua · thang · thua), lúc đó camera do phim lái. */
window.VuaVe = function (cvN, cvCa, cv) {
  'use strict';
  const V = window.VUA_CORE, W = 450, n = cvN.getContext('2d', {alpha: false}), c = cv.getContext('2d'), TAU = Math.PI * 2, kep = (x, a, b) => x < a ? a : x > b ? b : x;
  /* hình từng loài trong biển; can: hình há miệng */
  const LOAI = {tep: {u: 'vua/tep.webp'}, neon: {u: 'vua/trich.webp'}, bay: {u: 'vua/he.webp'}, vang: {u: 'vua/mu.webp', can: 'vua/mu-can.webp'}, dia: {u: 'vua/thia.webp'}, ngu: {u: 'vua/ngu.webp'}, chinh: {u: 'vua/chinh.webp', can: 'vua/chinh-can.webp'}, nhong: {u: 'ran/nhong.webp', can: 'vua/nhong-can.webp'}, map: {u: 'ran/map.webp', can: 'ran/map-can.webp'}, vuc: {u: 'ran/vuc.webp', can: 'ran/vuc-can.webp'}, con: {u: 'sprites/neon-normal.webp'},
    'toi-nhong': {u: 'vua/toi-nhong.webp', can: 'vua/toi-nhong-can.webp', L: 240}, 'toi-map': {u: 'vua/toi-map.webp', can: 'vua/toi-map-can.webp', L: 290}};      // hai loài của mình không có bản 3D
  const NEN = {nen1: 'vua/nen-1.webp', nen2: 'vua/nen-2.webp', nen3: 'vua/nen-3.webp', nen4: 'vua/nen-4.webp', tao: 'vua/tao.webp', vach1: 'vua/vach-1.webp', vach2: 'vua/vach-2.webp', vach3: 'vua/vach-3.webp', vach4: 'vua/vach-4.webp', mom1: 'vua/mom-1.webp', mom2: 'vua/mom-2.webp', mom3: 'vua/mom-3.webp', mom4: 'vua/mom-4.webp', day: 'vua/day.webp'}, F = 10, HINH = {}, KHO = {}, nap = (k, u) => { const i = HINH[k] = new Image(); i.decoding = 'async'; i.src = u; return i; }, co = i => i && i.complete && i.naturalWidth > 0;
  for (const k in LOAI) { nap(k, LOAI[k].u); if (LOAI[k].can) nap(k + '-can', LOAI[k].can); } for (const k in NEN) nap(k, NEN[k]);
  const R3 = window.ReefFish ? ReefFish(cvCa) : null, than = new Map();
  let H = 900, tile = 1, hat = [], chu = [], nuot = [], vong = [], vet = [], t = 20, rung = 0, me = null, meK = '', lon = 1, soi = [], batDauLuot = 0, gom = {d: 0, t: 9, to: 0, c: 0}, dam = [0, 0], tan = 0;
  const calm = () => { try { return !!(JSON.parse(localStorage.getItem('lpPrefs')) || {}).calm; } catch (e) { return false; } }; let em = calm(); addEventListener('storage', () => { em = calm(); });
  const nhe = () => window.LumaGfx && LumaGfx.tier() === 'nhe';
  for (let i = 0; i < 46; i++) soi.push([Math.random(), Math.random(), .5 + Math.random() * 1.2, .4 + Math.random() * .7]);

  /* nướng một loài: cắt khoảng trống quanh tranh, uốn thân thành F khung; bản thứ hai có viền đỏ cho cá dữ */
  const NGOI_MAU = {2: '#d8323c', 3: '#e0a63a'}; let ngoiDang = 1;
  function nuong(k) {
    if (KHO[k]) return KHO[k]; const [k0, ng] = k.split('~'), im = HINH[k0]; if (!co(im)) return null; const goc = k0.replace('-can', ''), rieng = LOAI[goc].L || 34, C = V.CA[goc] || {L: [rieng, rieng]}, w0 = im.naturalWidth, h0 = im.naturalHeight, t0 = document.createElement('canvas'); t0.width = w0; t0.height = h0; const x0 = t0.getContext('2d', {willReadFrequently: true}); x0.drawImage(im, 0, 0);
    let a = w0, b = 0, u = h0, d = 0; const px = x0.getImageData(0, 0, w0, h0).data; for (let y = 0; y < h0; y += 2) for (let x = 0; x < w0; x += 2) if (px[(y * w0 + x) * 4 + 3] > 40) { if (x < a) a = x; if (x > b) b = x; if (y < u) u = y; if (y > d) d = y; }
    if (ng) { x0.globalCompositeOperation = 'color'; x0.fillStyle = NGOI_MAU[ng]; x0.fillRect(0, 0, w0, h0); x0.globalCompositeOperation = 'destination-in'; x0.drawImage(im, 0, 0); }      // Chúa vực ở Ngôi 2, 3 đổi màu
    const sw = b - a + 2, sh = d - u + 2, L = Math.round(Math.min(440, w0, C.L[1] * (C.L[1] < 60 ? 1.65 : 1.2) * tile * 1.05)), le = Math.ceil(L * .09), cao = Math.ceil(L * sh / sw) + le * 2, rong = L + le * 2, lat = L > 120 ? 26 : 14;
    const ve1 = (x, i) => { for (let j = 0; j < lat; j++) { const q = j / (lat - 1), xa = Math.pow(1 - q, 1.7), dy = Math.sin(i / F * TAU + q * 4.4) * L * .055 * xa; x.drawImage(t0, a + sw * j / lat, u, sw / lat + .8, sh, i * rong + le + L * j / lat, le + dy, L / lat + .8, cao - le * 2); } };
    const A = document.createElement('canvas'); A.width = rong * F; A.height = cao; const xA = A.getContext('2d'); for (let i = 0; i < F; i++) ve1(xA, i);
    let B = null; if (C.du) { B = document.createElement('canvas'); B.width = A.width; B.height = cao; const x = B.getContext('2d'); x.shadowColor = '#ff3b28'; x.shadowBlur = le * .8; x.drawImage(A, 0, 0); x.drawImage(A, 0, 0); }
    return KHO[k] = {A, B, L, rong, cao};
  }

  const LpT = s => window.LpLang && LpLang.t ? LpLang.t(s) : s;
  function bui(x, y, mau, so, toc, r) { so = em ? Math.min(so, 3) : nhe() ? Math.ceil(so / 2) : so; for (let i = 0; i < so && hat.length < 200; i++) { const a = Math.random() * TAU, v = toc * (.35 + Math.random() * .65); hat.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, d: .3 + Math.random() * .35, r: r || 3, mau}); } }
  function bong(x, y, so, r) { if (em) so = Math.min(so, 1); for (let i = 0; i < so && hat.length < 200; i++) hat.push({x: x + (Math.random() - .5) * r * 6, y: y + (Math.random() - .5) * r * 4, vx: (Math.random() - .5) * r * 5, vy: -r * (6 + Math.random() * 9), t: 0, d: .6 + Math.random() * .7, r: r * (.5 + Math.random() * .8), bong: 1}); }
  function noi(x, y, s, mau, to, d, theo) { if (theo) for (let i = chu.length; i--;) if (chu[i].theo) chu.splice(i, 1); if (chu.length > 12) chu.shift(); chu.push({x, y, s, mau, to, t: 0, d: d || .9, theo}); }

  function su(e, g) {
    const u = 1 / g.z;
    switch (e.e) {
      case 'an': { if (nuot.length < 24) nuot.push({k: e.k, x: e.x, y: e.y, L: e.L, t: 0, dir: g.me.dir}); if (me && !e.boi) { me.bite = 0; me.belly = Math.min(1, me.belly + .25 + e.L / g.me.L * .8); }
        const to = e.L / g.me.L; bui(e.x, e.y, g.cuongT > 0 ? '#ffb347' : '#ffe9a8', to > .5 ? 14 : 4, (to > .5 ? 230 : 150) * u, (to > .5 ? 3.8 : 2.2) * u); gom.d = gom.t > .9 ? e.d : gom.d + e.d; gom.t = 0; gom.to = Math.max(gom.to * .6, to); gom.c = e.c;
        if (!e.boi) lon = Math.max(lon, 1.04 + Math.min(.2, to * .24)); if (to > .45 && !e.boi) { bong(e.x, e.y, 5, 3 * u); if (to > .6) vong.push({t: 0, mau: '#fff3cf', d: .22, x: e.x, y: e.y, r: e.L * .2, dai: e.L * .42, day: 4}); if (!em) { const q = Math.hypot(e.x - g.me.x, e.y - g.me.y) || 1; dam = [(e.x - g.me.x) / q * 13 * to, (e.y - g.me.y) / q * 13 * to]; } } break; }
      case 'dop': rung = em ? 0 : .42; bui(e.x, e.y, '#ff6a5e', 18, 230 * u, 4 * u); bong(e.x, e.y, 9, 4 * u); break;
      case 'lao': rung = em ? 0 : Math.max(rung, .08); bong(e.x, e.y, 4, 3 * u); break;
      case 'luot': batDauLuot = t; bong(e.x, e.y, 6, 2.6 * u); break;
      case 'manh': bui(e.x, e.y, '#ffd873', 6, 110 * u, 2.6 * u); break;
      case 'cuong': vong.push({t: 0, mau: '#ffb347', d: .7}); noi(g.me.x, g.me.y - g.me.L * .7, LpT('CUỒNG ĂN'), '#ffc15c', 34, 1.4, 1); rung = em ? 0 : .2; break;
      case 'hoa': lon = em ? 1 : .5; /* con mới nở ra từ cỡ nhỏ */ case 'vua': if (e.e === 'vua' && !em) lon = .4; vong.push({t: 0, mau: '#fff0b8', d: .9}, {t: -.18, mau: '#6fe3ff', d: .9}); bui(g.me.x, g.me.y, '#ffe9a8', 30, 380 * u, 4.5 * u); rung = em ? 0 : .25; break;
      case 'choang': bui(e.x, e.y, '#d79bff', 12, 200 * u, 3 * u); break;
      case 'canVuc': rung = em ? 0 : .45; bui(e.x, e.y, '#ffd873', 26, 520 * u, 5.5 * u); bui(e.x, e.y, '#7ff4ff', 14, 380 * u, 4 * u); bong(e.x, e.y, 12, 5 * u); vong.push({t: 0, mau: '#ffe28a', d: .6}); noi(e.x, e.y - 60 * u, '+1500', '#ffe28a', 30, 1.2); break;
      case 'met': bong(e.x, e.y, 10, 5 * u); break;
      case 'hoiTim': vong.push({t: 0, mau: '#ff8a8f', d: .7}); noi(e.x, e.y - g.me.L * .7, '+♥', '#ff9da2', 28, 1.2); break;
      case 'thang': tan = em ? 0 : .001; rung = em ? 0 : .5; bui(e.x, e.y, '#ffe9a8', 40, 700 * u, 6 * u); vong.push({t: 0, mau: '#ffe28a', d: 1}); break;
    }
  }

  /* ---------- nước ---------- */
  const MAU = [[0, [38, 176, 190]], [.2, [18, 132, 150]], [.32, [12, 92, 74]], [.46, [8, 70, 62]], [.58, [12, 62, 92]], [.72, [9, 42, 74]], [.84, [20, 18, 62]], [1, [10, 6, 34]]];
  function mauO(q) { q = kep(q, 0, 1); let i = 1; while (i < MAU.length - 1 && MAU[i][0] < q) i++; const a = MAU[i - 1], b = MAU[i], k = (q - a[0]) / (b[0] - a[0]); return 'rgb(' + a[1].map((v, j) => Math.round(v + (b[1][j] - v) * k)).join() + ')'; }
  function nuoc(g) {
    const vh = H / 2 / g.z, q0 = (g.cam.y - vh) / V.D, sau = kep((g.cam.y - vh) / Math.max(1, V.D - vh * 2), 0, 1), q1 = (g.cam.y + vh) / V.D, px = (g.cam.x / V.W - .5);
    const G = n.createLinearGradient(0, 0, 0, H); G.addColorStop(0, mauO(q0)); G.addColorStop(.5, mauO((q0 + q1) / 2)); G.addColorStop(1, mauO(q1)); n.fillStyle = G; n.fillRect(0, 0, W, H);
    // bốn tranh nền nối nhau theo chiều sâu, trôi chậm hơn cá để thấy xa
    const i1 = HINH.nen1; if (co(i1)) { const rw = W * (1.28 + .16 * g.z), rh = rw * i1.naturalHeight / i1.naturalWidth, chong = rh * .16, x = -(rw - W) / 2 - px * (rw - W), so = 4, tong = rh * so - chong * (so - 1), y0 = -sau * (tong - H); for (let i = 0; i < so; i++) { const y = y0 + i * (rh - chong), k = 'nen' + (i + 1); if (y > H || y + rh < 0 || !co(HINH[k])) continue; n.drawImage(i ? nenMo(k) : i1, x, y, rw, rh); } n.globalAlpha = .34; n.fillStyle = G; n.fillRect(0, 0, W, H); n.globalAlpha = 1; }      // nhuộm lại bằng màu của tầng để bốn tầng không lẫn nhau
    // tia nắng: chỉ ở gần mặt nước
    const sang = kep(1 - (g.cam.y - vh) / 900, 0, 1); if (sang > .02 && !nhe()) { n.save(); n.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const x = ((i * 118 - px * 260 + Math.sin(t * .13 + i) * 34) % 620 + 620) % 620 - 80, w = 34 + 20 * Math.sin(t * .3 + i * 2), a = sang * (.07 + .04 * Math.sin(t * .5 + i * 1.7)); const s = n.createLinearGradient(0, 0, 0, H * .8); s.addColorStop(0, 'rgba(190,255,240,' + a + ')'); s.addColorStop(1, 'rgba(190,255,240,0)'); n.fillStyle = s; n.beginPath(); n.moveTo(x, -10); n.lineTo(x + w, -10); n.lineTo(x + w * 2.4 + 90, H * .8); n.lineTo(x + 60, H * .8); n.fill(); } n.restore(); }
    vach(g); const T = (g.cam.y / V.TANG) | 0; n.fillStyle = ['rgba(230,252,255,.6)', 'rgba(190,232,120,.7)', 'rgba(226,206,160,.6)', 'rgba(120,240,255,.95)'][T]; for (const s of soi) { const z = .5 + s[3] * .5, x = ((s[0] * 520 - g.cam.x * g.z * z + Math.sin(t * .4 + s[1] * 9) * 8) % 520 + 520) % 520 - 35, y = ((s[1] * (H + 60) - g.cam.y * g.z * z - t * 5 * s[3]) % (H + 60) + H + 60) % (H + 60) - 30; n.globalAlpha = T === 3 ? (.45 + .5 * s[3]) * (.55 + .45 * Math.sin(t * 1.7 + s[0] * 40)) : .16 + .3 * s[3]; const d = s[2] * (T === 1 ? 2.2 : T === 3 ? 2 : 1.6); if (T === 3 && s[0] < .4) n.fillStyle = '#c58cff'; else if (T === 3) n.fillStyle = '#78f0ff'; n.fillRect(x, y, d, T === 1 ? d * .5 : d); } n.globalAlpha = 1;
  }
  /* vách hai bên: gần hơn nền, xa hơn cá. Bơi sang trái thì vách trái lộ ra, sang phải thì vách phải; mỗi tầng một chất liệu */
  function vach(g) {
    const zp = .34 + g.z * .4, cy = g.cam.y, cao = V.TANG * zp, so = Math.max(1, Math.round(cao / 780)), h = cao / so, w = h * 1.1 * .228, vx = kep((g.cam.x - 225 / g.z) / Math.max(1, V.W - 450 / g.z), 0, 1);
    const trai = -w * (.1 + .95 * vx), phai = W + w * (.1 + .95 * (1 - vx));
    for (let i = 0; i < 4 * so; i++) { const y = H / 2 + (i * V.TANG / so - cy) * zp - h * .05; if (y > H || y + h * 1.1 < 0) continue; const im = HINH['vach' + ((i / so | 0) + 1)]; if (!co(im)) continue; if (trai > -w) n.drawImage(im, trai, y, w, h * 1.1); if (phai < W + w) { n.save(); n.translate(phai, 0); n.scale(-1, 1); n.drawImage(im, 0, y + (i % 2 ? 0 : h * .08), w, h * 1.1); n.restore(); } }
  }
  /* mép trên mỗi tranh tan dần để nối liền với tranh trên nó */
  const MO = {}; function nenMo(k) { if (MO[k]) return MO[k]; const im = HINH[k], a = MO[k] = document.createElement('canvas'); a.width = im.naturalWidth; a.height = im.naturalHeight; const x = a.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'destination-in'; const q = x.createLinearGradient(0, 0, 0, a.height * .16); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, '#000'); x.fillStyle = q; x.fillRect(0, 0, a.width, a.height); return a; }
  /* rong: ngả màu nước, gốc tan dần để không thành cái cây lơ lửng */
  const TAO = {}, MAU_TAO = ['', 'rgba(20,120,104,.5)', 'rgba(26,96,52,.5)', 'rgba(74,88,62,.6)', 'rgba(92,60,168,.72)']; function taoMo(T) { if (TAO[T]) return TAO[T]; const im = HINH.tao, a = TAO[T] = document.createElement('canvas'); a.width = im.naturalWidth >> 1; a.height = im.naturalHeight >> 1; const x = a.getContext('2d'); x.drawImage(im, 0, 0, a.width, a.height); x.globalCompositeOperation = 'source-atop'; x.fillStyle = MAU_TAO[T]; x.fillRect(0, 0, a.width, a.height); x.globalCompositeOperation = 'destination-in'; const q = x.createLinearGradient(0, 0, 0, a.height); q.addColorStop(0, 'rgba(0,0,0,.9)'); q.addColorStop(.86, 'rgba(0,0,0,.9)'); q.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = q; x.fillRect(0, 0, a.width, a.height); return a; }
  function may(x, g, em1) { x.setTransform(cv.width / W * g.z, 0, 0, cv.height / H * g.z, cv.width / 2 - g.cam.x * g.z * cv.width / W + em1[0], cv.height / 2 - g.cam.y * g.z * cv.height / H + em1[1]); }
  function rongVe(g) {
    const vw = W / 2 / g.z, vh = H / 2 / g.z;
    for (const r of g.rong) { if (Math.abs(r.x - g.cam.x) > vw + r.r * 1.3 || Math.abs(r.y - g.cam.y) > vh + r.r * 1.5) continue;
      const T = Math.min(4, (r.y / V.TANG | 0) + 1), mo = HINH['mom' + T], w0 = r.r * 2.5; n.save(); if (g.vua) n.globalAlpha = .55; n.translate(r.x, r.y + r.r * .95);
      if (co(mo)) { n.save(); if (r.x % 2 > .9) n.scale(-1, 1); n.drawImage(mo, -w0 / 2, -w0 * .13, w0, w0 * mo.naturalHeight / mo.naturalWidth); n.restore(); }
      if (co(HINH.tao)) { const i = taoMo(T), h = r.r * 2.5, w = h * i.width / i.height; n.save(); n.transform(1, 0, Math.sin(t * .8 + r.x) * .07, 1, 0, 0); if (r.x % 2 > .9) n.scale(-1, 1); n.drawImage(i, -w * .86, -h * .74, w * .8, h * .8); n.drawImage(i, -w * .5, -h * .92, w, h); n.drawImage(i, -w * .02, -h * .62, w * .68, h * .68); n.restore(); }
      n.restore(); }
    // đáy biển
    const dy = HINH.day, dw = V.W / 2, dh = dw / 3; if (co(dy) && g.cam.y + vh > V.D - dh) for (let i = 0; i < 2; i++) if (Math.abs((i + .5) * dw - g.cam.x) < dw / 2 + vw) n.drawImage(dy, i * dw - .5, V.D - dh + 14, dw + 1, dh);
  }

  function veCaBien(g, f, dt) {
    let s = than.get(f.id); if (!s) than.set(f.id, s = {q: f.dir, ph: f.id * 1.7 % 6}); s.con = 1; s.q += (f.dir - s.q) * Math.min(1, dt * 11); const v = Math.hypot(f.vx, f.vy); s.ph += dt * (f.m === 'choang' ? 0 : f.k === 'vuc' ? 2.4 + v / f.L * 4 : 5 + Math.min(16, v / f.L * 5)); if (Math.abs(f.x - g.cam.x) > W / 2 / g.z + f.L * .7 || Math.abs(f.y - g.cam.y) > H / 2 / g.z + f.L * .6) return;
    const vuc = f.k === 'vuc', doa = V.doa(g, f) && (!vuc || f.m === 'ha' || f.m === 'lao'), ha = f.m === 'ha' || f.m === 'lao', K = nuong((ha && LOAI[f.k].can ? f.k + '-can' : f.k) + (vuc && g.ngoi > 1 ? '~' + g.ngoi : '')); if (!K) return; const i = (Math.floor(s.ph / TAU * F) % F + F) % F, k = f.L / K.L, l = Math.abs(s.q) < .16 ? .16 * (s.q < 0 ? -1 : 1) : s.q, phong = ha && f.m === 'ha' ? 1 + .05 * Math.sin(t * 40) : 1;
    n.save(); n.translate(f.x, f.y); n.scale(l, 1); n.rotate(f.n + (f.m === 'choang' ? Math.sin(t * 9) * .25 : 0)); if (f.m === 'giat') n.globalAlpha = .55 + .4 * Math.sin(t * 40); if (vuc && tan) { n.globalAlpha = kep(1 - (tan - .5) / 1.2, 0, 1); n.rotate(tan * .22 * f.dir); if (Math.random() < .8) bui(f.x + (Math.random() - .5) * f.L * .8, f.y + (Math.random() - .5) * f.L * .25, Math.random() < .5 ? '#ffe28a' : '#b98cff', 3, 260 / g.z, 5 / g.z); } n.drawImage(doa && K.B ? K.B : K.A, i * K.rong, 0, K.rong, K.cao, -K.rong / 2 * k * phong, -K.cao / 2 * k * phong, K.rong * k * phong, K.cao * k * phong); n.restore();
  }
  /* báo đòn: miệng rực và vệt đỏ chỉ đúng đường sắp lao */
  function baoDon(g) {
    for (const f of g.ca) {
      if (f.k === 'vuc') denDuoi(g, f);
      if (f.m === 'ha' && V.doa(g, f)) { const C = V.CA[f.k], q = 1 - f.mt / (f.haT || C.ha), a = Math.atan2(f.ay, f.ax), p = V.mieng(f), dai = f.L * C.tam * 1.25; c.save(); c.translate(p.x, p.y); c.rotate(a); const s = c.createLinearGradient(0, 0, dai, 0); s.addColorStop(0, 'rgba(255,70,40,' + (.2 + .4 * q) + ')'); s.addColorStop(1, 'rgba(255,70,40,0)'); c.fillStyle = s; const b = f.L * .14; c.beginPath(); c.moveTo(0, -b * .6); c.lineTo(dai, -b); c.lineTo(dai, b); c.lineTo(0, b * .6); c.fill(); c.strokeStyle = '#ffd24d'; c.lineWidth = 3 / g.z; c.beginPath(); c.arc(0, 0, f.L * (.3 - .18 * q), 0, TAU); c.stroke(); c.restore(); }
      if (f.m === 'choang') for (let i = 0; i < 3; i++) { const a = t * 6 + i * TAU / 3; c.fillStyle = '#ffe28a'; c.beginPath(); c.arc(f.x + f.dir * f.L * .3 + Math.cos(a) * f.L * .16, f.y - f.L * .22 + Math.sin(a) * f.L * .05, 3.4 / g.z, 0, TAU); c.fill(); }
    }
  }
  /* Chúa vực: đèn mồi sáng dần rồi hút mình lại; lúc nó mệt thì đuôi rực vàng, vòng thu lại là hết giờ cắn */
  function denDuoi(g, f) {
    const cs = Math.cos(f.n), sn = Math.sin(f.n), o = (a, b) => ({x: f.x + (a * cs - b * sn) * f.dir * f.L, y: f.y + (a * sn + b * cs) * f.L}), sang = (p, r, mau, a) => { const s = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); s.addColorStop(0, mau + a + ')'); s.addColorStop(1, mau + '0)'); c.fillStyle = s; c.beginPath(); c.arc(p.x, p.y, r, 0, TAU); c.fill(); };
    const d = o(.47, -.1), hut = f.m === 'den'; sang(d, f.L * (hut ? .3 + .1 * Math.sin(t * 16) : .13), 'rgba(255,205,90,', hut ? .85 : .6);
    if (hut) { const m = g.me, p = V.mieng(f); c.strokeStyle = 'rgba(255,214,120,.5)'; c.lineWidth = 3 / g.z; for (let i = 0; i < 4; i++) { const q = 1 - (t * 1.5 + i / 4) % 1; c.globalAlpha = Math.sin(q * Math.PI) * .8; c.beginPath(); c.arc(p.x + (m.x - p.x) * q, p.y + (m.y - p.y) * q, f.L * (.05 + .12 * q), 0, TAU); c.stroke(); } c.globalAlpha = 1; }
    if (f.m === 'met') { const p = V.duoi(f), nh = .5 + .5 * Math.sin(t * 9); sang(p, f.L * (.2 + .04 * nh), 'rgba(255,214,90,', .75); c.strokeStyle = '#ffe28a'; c.lineWidth = 4 / g.z; c.beginPath(); c.arc(p.x, p.y, f.L * .17, -TAU / 4, -TAU / 4 + TAU * kep(f.mt / (f.metT || V.MET), 0, 1)); c.stroke(); }
  }
  /* mũi tên ở mép: cá dữ đang săn mình từ ngoài màn, hoặc Chúa vực lúc mình đi tìm nó */
  function mep(g) {
    const vw = W / 2 / g.z, vh = H / 2 / g.z; for (const f of g.ca) { const san = (f.m === 'san' || f.m === 'ha') && V.doa(g, f), moi = f.k === 'vuc'; if (!san && !moi) continue; const dx = f.x - g.cam.x, dy = f.y - g.cam.y; if (Math.abs(dx) < vw + f.L * .3 && Math.abs(dy) < vh + f.L * .2) continue;
      const k = Math.min((W / 2 - 24) / Math.abs(dx || 1), (H / 2 - 96) / Math.abs(dy || 1)), x = W / 2 + dx * k, y = H / 2 + dy * k, nh = .65 + .35 * Math.sin(t * 9); c.save(); c.translate(x, y); c.rotate(Math.atan2(dy, dx)); c.globalAlpha = nh; c.strokeStyle = moi ? '#ffe28a' : '#ff5a44'; c.lineWidth = 6; c.lineCap = c.lineJoin = 'round'; c.shadowColor = '#000'; c.shadowBlur = 6; c.beginPath(); c.moveTo(-8, -13); c.lineTo(6, 0); c.lineTo(-8, 13); c.stroke(); c.restore(); }
  }

  function veMe(g, dt) {
    const m = g.me, k = g.loai, kieu = mauCua[k] || 'normal', rieng = LOAI['toi-' + k]; if (!me || meK !== k) { const cu = me; me = window.ReefFish && !rieng ? ReefFish.newFish({sp: g.loai, v: kieu}) : {q: m.dir, ph: 0, bite: 9}; if (cu && !rieng) { if (cu.yaw !== undefined) { me.yaw = cu.yaw; me.goal = cu.goal; } me.flash = 0; me.joy = 1; } meK = k; }
    lon += (1 - lon) * Math.min(1, dt * (lon < 1 ? 4.5 : 11)); const x = (m.x - g.cam.x) * g.z + W / 2, y = (m.y - g.cam.y) * g.z + H / 2, px = m.L * g.z * 1.12 * lon * (lon < 1 ? 1 + .35 * Math.sin((1 - lon) * Math.PI * 2) : 1), v = Math.hypot(m.vx, m.vy) * g.z, mien = m.mien > 0 && g.st === 'play' && (g.soDop > 0 || g.t > 2) && Math.sin(t * 22) < -.1, gan = g.ca.some(f => V.anDuoc(g, f) && Math.hypot(f.x - m.x - m.dir * m.L * .5, f.y - m.y) < m.L * .8);
    if (rieng) {      // Cá Nhồng, Cá Mập của mình: tranh nướng sẵn, vẽ cùng lớp với cá khác nhưng nằm trên
      if (R3 && me.sach !== 1) { R3.draw([], W, H, {time: t, light: 1, rich: 0}); me.sach = 1; } me.bite = (me.bite || 0) + dt; me.q += (m.dir - me.q) * Math.min(1, dt * 14); me.ph += dt * (5 + Math.min(17, v / px * 5)); const ha = gan || g.cuongT > 0 || m.luot > 0 || me.bite < .12, K = nuong('toi-' + k + (ha ? '-can' : '')) || nuong('toi-' + k); if (!K) return;
      const i = (Math.floor(me.ph / TAU * F) % F + F) % F, l = Math.abs(me.q) < .16 ? .16 * (me.q < 0 ? -1 : 1) : me.q, q = px / K.L; n.save(); n.setTransform(cvN.width / W, 0, 0, cvN.height / H, 0, 0); n.translate(x, y);
      if (g.vua || g.cuongT > 0) { const s = n.createRadialGradient(0, 0, 0, 0, 0, px * .75); s.addColorStop(0, 'rgba(255,214,120,' + (.3 + .08 * Math.sin(t * 4)) + ')'); s.addColorStop(1, 'rgba(255,214,120,0)'); n.fillStyle = s; n.fillRect(-px, -px, px * 2, px * 2); }
      n.scale(l, 1); n.rotate(m.n); n.globalAlpha = mien ? .45 : V.nap(g) ? .74 : 1; n.drawImage(K.A, i * K.rong, 0, K.rong, K.cao, -K.rong / 2 * q, -K.cao / 2 * q, K.rong * q, K.cao * q); n.restore(); return;
    }
    if (R3 && R3.ok() && R3.has(g.loai)) {
      ReefFish.pose(me, Math.min(.05, dt), {want: m.dir, speed: v * (m.luot > 0 ? 1.6 : .55), size: px, tilt: m.n * 57, pct: 1, open: g.cuongT > 0 ? .7 : gan ? .55 : 0, calm: em}); if (Math.abs(me.rate) < 8 && dt) me.yaw += me.rate * dt * .8;      // quay đầu nhanh hơn cá nuôi trong bể
      me.x = x; me.y = y; me.px = px; me.z = 1; me.alpha = mien ? .45 : V.nap(g) ? .74 : 1; me.sand = 0; me.glow = g.cuongT > 0 ? 1 : 0; const san = R3.ready(g.loai, kieu); R3.draw(san ? [me] : [], W, H, {time: t, light: 1, rich: nhe() ? 0 : 1}); if (san) return;
    }
    const i = tranh(g.loai); if (co(i)) { c.save(); c.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); c.translate(x, y); c.scale(m.dir, 1); c.rotate(m.n); const h = px * i.naturalHeight / i.naturalWidth; c.drawImage(i, -px / 2, -h / 2, px, h); c.restore(); }
  }
  let mauCua = {}; const tranh = k => HINH['s-' + k] || nap('s-' + k, 'sprites/' + k + '-normal.webp');
  function chuNet(s, x, y, to, mau) { c.font = '800 ' + to + 'px "Baloo 2",sans-serif'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = to * .2; c.strokeStyle = 'rgba(2,14,26,.8)'; c.strokeText(s, x, y); c.fillStyle = mau; c.fillText(s, x, y); }

  /* đoạn phim ngắn: camera rời chỗ của ván (g.z, g.cam được trả lại ngay sau khi vẽ). Trả độ tối của nền quanh nhân vật */
  const muot = q => { q = kep(q, 0, 1); return q * q * (3 - 2 * q); };
  function phim(g, k) {
    const z0 = g.z, zd = V.BAC[g.bac].z, c0 = g.cam, m = g.me, f = g.ca.find(f => f.k === 'vuc'), s = k.t; let z = z0, x = c0.x, y = c0.y, toi = 0; const toi1 = (p, zz, q) => { z += (zz - z) * q; x += (p.x - x) * q; y += (p.y - y) * q; };
    if (k.k === 'vua') { const a = muot(s / .45); toi = a * (1 - muot((s - 1.5) / .4)); toi1(m, zd * 1.5, a); if (f) toi1(f, zd * 1.12, muot((s - 1.55) / .6)); toi1(c0, z0, muot((s - 3) / .5)); }
    else if (k.k === 'thang') { if (f) toi1(f, zd * 1.12, muot(s / .5)); const a = muot((s - 1.7) / .6); toi1(m, zd * 1.5, a); toi = a; }
    else { const a = muot(s / .5); toi1(m, z0 * 1.35, a); toi = a * .8; }
    const vw = W / 2 / z, vh = H / 2 / z; g.z = z; g.cam = {x: kep(x, Math.min(vw, V.W / 2), Math.max(V.W - vw, V.W / 2)), y: kep(y, Math.min(vh, V.D / 2), Math.max(V.D - vh, V.D / 2))}; return {toi, tra() { g.z = z0; g.cam = c0; }};
  }
  /* tia sáng: vẽ thật nhỏ rồi phóng to nên mép mềm, mỗi màu nướng một lần */
  const TIA = {}; function tia(mau) { if (TIA[mau]) return TIA[mau]; const a = TIA[mau] = document.createElement('canvas'), o = 48; a.width = a.height = o * 2; const x = a.getContext('2d'), q = x.createRadialGradient(o, o, 4, o, o, o); q.addColorStop(0, 'rgba(' + mau + ',.9)'); q.addColorStop(.45, 'rgba(' + mau + ',.38)'); q.addColorStop(1, 'rgba(' + mau + ',0)'); x.fillStyle = q; for (let i = 0; i < 11; i++) { const g = i * TAU / 11 + Math.sin(i * 5.3) * .16, b = .07 + .07 * Math.abs(Math.sin(i * 2.7)); x.beginPath(); x.moveTo(o, o); x.lineTo(o + Math.cos(g - b) * o * 1.5, o + Math.sin(g - b) * o * 1.5); x.lineTo(o + Math.cos(g + b) * o * 1.5, o + Math.sin(g + b) * o * 1.5); x.fill(); } return a; }
  /* quanh mình tối lại, hào quang xoay phía sau: lúc biến hình, lên ngôi, thắng */
  function haoQuang(g, toi, mau) {
    const s = cvN.width / W, x = (g.me.x - g.cam.x) * g.z + W / 2, y = (g.me.y - g.cam.y) * g.z + H / 2, r = Math.max(150, g.me.L * g.z * 1.5); n.save(); n.setTransform(s, 0, 0, s, 0, 0); n.fillStyle = 'rgba(2,12,24,' + .7 * toi + ')'; n.fillRect(0, 0, W, H); n.globalCompositeOperation = 'lighter';
    if (mau) { const q = n.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(' + mau + ',' + .5 * toi + ')'); q.addColorStop(1, 'rgba(' + mau + ',0)'); n.fillStyle = q; n.fillRect(x - r, y - r, r * 2, r * 2); const i = tia(mau), R = r * 1.9; n.translate(x, y); for (const [v, a, k] of [[.16, .55, 1], [-.1, .4, .82]]) { n.save(); n.rotate(em ? 0 : t * v); n.globalAlpha = a * toi; n.drawImage(i, -R * k, -R * k, R * 2 * k, R * 2 * k); n.restore(); } } n.restore();
  }
  function khung(g, dt, can, canh) { ngoiDang = g.ngoi || 1;
    const P = canh && !em ? phim(g, canh) : null; ve1(g, dt, can, canh, P ? P.toi : 0); if (P) P.tra();
  }
  let bien = 0, tangCu = 0, tangT = 9; const TEN_TANG = ['', 'Rạn san hô', 'Rừng tảo', 'Xác tàu', 'Vực sâu'], daTham = new Set();
  function ve1(g, dt, can, canh, toi) {
    bien += ((g.st === 'loai' ? 1 : 0) - bien) * Math.min(1, dt * 5); if (tan) tan += dt; dam[0] *= Math.exp(-dt * 13); dam[1] *= Math.exp(-dt * 13);
    t += dt; rung = Math.max(0, rung - dt); const lac = rung > 0 ? [Math.sin(t * 71) * rung * 22 * tile, Math.cos(t * 59) * rung * 22 * tile] : [0, 0], s = cvN.width / W, u = 1 / g.z; lac[0] -= dam[0] * tile; lac[1] -= dam[1] * tile;
    n.setTransform(s, 0, 0, s, 0, 0); nuoc(g); may(n, g, lac); rongVe(g);
    for (const f of g.ca) veCaBien(g, f, dt); for (const b of g.ban) veBan(b, dt); for (const [id, q] of than) if (!q.con) than.delete(id); else q.con = 0;
    const p = V.mieng(g.me); for (const q of nuot) { q.t += dt / .13; const K = nuong(q.k), e = Math.min(1, q.t); if (!K) continue; q.x += (p.x - q.x) * e * .6; q.y += (p.y - q.y) * e * .6; const w = q.L * (1 - e * .75) / K.L; n.save(); n.translate(q.x, q.y); n.scale(-q.dir, 1); n.rotate(e); n.drawImage(K.A, 0, 0, K.rong, K.cao, -K.rong / 2 * w, -K.cao / 2 * w, K.rong * w, K.cao * w); n.restore(); } nuot = nuot.filter(q => q.t < 1);
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); if (bien > .02) { haoQuang(g, bien, '120,225,255'); if (!em && Math.random() < .7 && hat.length < 180) { const a = Math.random() * TAU, q = 170 * u; hat.push({x: g.me.x + Math.cos(a) * q, y: g.me.y + Math.sin(a) * q, vx: -Math.cos(a) * q * 2.6, vy: -Math.sin(a) * q * 2.6, t: 0, d: .7, r: 3.4 * u, mau: '#bff2ff'}); } } else if (toi > .02) haoQuang(g, toi, canh.k === 'thua' ? '' : '255,206,110'); veMe(g, dt); may(c, g, lac);
    const m = g.me; if (m.luot > 0 && !em) { vet.push({x: m.x - m.dir * m.L * .3, y: m.y, t: 0, r: m.L * .2}); if (Math.random() < .6) bong(m.x - Math.cos(m.n) * m.dir * m.L * .4, m.y, 1, 2.4 * u); }
    for (const q of vet) { q.t += dt / .3; c.globalAlpha = Math.max(0, .26 * (1 - q.t)); c.fillStyle = g.cuongT > 0 ? '#ffc36b' : '#c8f6ff'; c.beginPath(); c.arc(q.x, q.y, q.r * (1 - q.t * .5), 0, TAU); c.fill(); } vet = vet.filter(q => q.t < 1); c.globalAlpha = 1;
    for (const q of g.manh) { const nh = q.t < 1.6 ? .4 + .6 * Math.abs(Math.sin(q.t * 9)) : 1, r = (6 + Math.sin(t * 6 + q.x) * 1.2) * u; c.globalAlpha = nh; c.fillStyle = '#ffd873'; c.beginPath(); c.arc(q.x, q.y, r, 0, TAU); c.fill(); c.globalAlpha = nh * .3; c.beginPath(); c.arc(q.x, q.y, r * 2.2, 0, TAU); c.fill(); } c.globalAlpha = 1;
    if (g.st !== 'loai' && !tan) baoDon(g);
    for (const q of vong) { q.t += dt / q.d; if (q.t < 0) continue; c.globalAlpha = Math.max(0, 1 - q.t); c.strokeStyle = q.mau; c.lineWidth = (q.day || 6) * u * (1 - q.t) + .5 * u; c.beginPath(); c.arc(q.x === undefined ? m.x : q.x, q.y === undefined ? m.y : q.y, q.r === undefined ? m.L * .5 + q.t * 240 * u : q.r + q.t * q.dai, 0, TAU); c.stroke(); } vong = vong.filter(q => q.t < 1);
    for (const q of hat) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; if (!q.bong) { q.vx *= 1 - dt * 3; q.vy *= 1 - dt * 3; } const a = 1 - q.t / q.d; if (a <= 0) continue; c.globalAlpha = Math.min(1, a * 1.6); c.beginPath(); c.arc(q.x, q.y, q.r * (q.bong ? 1 : a), 0, TAU); if (q.bong) { c.strokeStyle = 'rgba(214,248,255,.85)'; c.lineWidth = 1.3 * u; c.stroke(); } else { c.fillStyle = q.mau; c.fill(); } } hat = hat.filter(q => q.t < q.d); c.globalAlpha = 1;
    // vòng nhỏ dưới thân: lướt đang hồi
    if (m.hoi > 0 && g.st === 'play') { c.strokeStyle = 'rgba(200,246,255,.7)'; c.lineWidth = 3 * u; c.lineCap = 'round'; c.beginPath(); c.arc(m.x, m.y + m.L * .1 + 30 * u, 7 * u, -TAU / 4, -TAU / 4 + TAU * (1 - m.hoi / V.luotHoi(g))); c.stroke(); }
    c.setTransform(s, 0, 0, s, 0, 0); mep(g);
    for (const q of chu) { q.t += dt / q.d; if (q.theo) { q.x = m.x; q.y = m.y - m.L * .75; } const a = Math.min(1, (1 - q.t) * 3); const x0 = (q.x - g.cam.x) * g.z + W / 2; let y0 = (q.y - g.cam.y) * g.z + H / 2 - q.t * 36; if (q.theo && y0 < 175) y0 = (m.y + m.L * .75 - g.cam.y) * g.z + H / 2 + 34; if (a > 0 && x0 > -10 && x0 < W + 10 && (y0 > 70 || q.to > 25)) { c.globalAlpha = a; const le = Math.max(34, q.s.length * q.to * .3), x = kep(x0, le, W - le), y = Math.max(152, y0); chuNet(q.s, x, y, q.to * (1 + .25 * Math.max(0, 1 - q.t * 7)), q.mau); } } chu = chu.filter(q => q.t < 1); c.globalAlpha = 1;
    // điểm vừa ăn gom thành một số trên đầu, chuỗi ở bên cạnh: không rải số khắp màn
    gom.t += dt; if (gom.t < .9 && !canh && g.st === 'play') { const x = kep((m.x - g.cam.x) * g.z + W / 2, 70, W - 70), y = Math.max(150, (m.y - g.cam.y) * g.z + H / 2 - m.L * g.z * .42 - 20), a = Math.min(1, (.9 - gom.t) * 4); if (!chu.some(q => q.theo)) { c.globalAlpha = a; const nay = 1 + .22 * Math.max(0, 1 - gom.t * 8); chuNet('+' + gom.d.toLocaleString('vi-VN'), x, y, (19 + Math.min(9, gom.to * 9)) * nay, g.cuongT > 0 ? '#ffc26b' : '#ffe9a8'); if (gom.c >= 5) chuNet('×' + gom.c, x, y - 25, 17 * nay, '#8ff0ff'); c.globalAlpha = 1; } }
    if (canh) { const f = g.ca.find(f => f.k === 'vuc'), chuTo = (s, y, to, mau, tu, den) => { const q = Math.min((canh.t - tu) / .25, (den - canh.t) / .3); if (q <= 0) return; c.globalAlpha = Math.min(1, q); chuNet(s, W / 2, y, to * (1 + .3 * Math.max(0, 1 - q)), mau); c.globalAlpha = 1; }; if (canh.k === 'vua') { chuTo(LpT('VUA RẠN'), (y => y - m.L * g.z * .45 > H * .3 + 20 ? H * .3 : y + 210)((m.y - g.cam.y) * g.z + H / 2), 54, '#ffe28a', .3, 1.75); if (f) chuTo(LpT('CHÚA VỰC'), H * .3, 50, ['', '#d9a6ff', '#ff9a92', '#ffd98a'][g.ngoi || 1], 2.05, 3.25); } }
    // lần đầu tới một tầng thì hiện tên
    if (g.st === 'play') { const T = V.tang(g); if (T !== tangCu) { tangCu = T; if (!daTham.has(T)) { daTham.add(T); tangT = 0; } } tangT += dt; if (tangT > .3 && tangT < 2.6 && !canh && !g.vua) { c.globalAlpha = Math.min(1, (tangT - .3) / .4, (2.6 - tangT) / .5); chuNet(LpT(TEN_TANG[T]), W / 2, H * .24, 30, ['', '#d8fff6', '#d5f59a', '#ffdfa6', '#d9b8ff'][T]); c.globalAlpha = 1; } }
    if (can) { c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.26)'; c.beginPath(); c.arc(can.x0, can.y0, 46, 0, TAU); c.stroke(); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.arc(can.x0 + can.x * 46, can.y0 + can.y * 46, 15, 0, TAU); c.fill(); }
  }
  function veBan(b, dt) { const K = nuong('con'); if (!K) return; b.ph = (b.ph || 0) + dt * 14; const i = Math.floor(b.ph / TAU * F) % F, k = b.L / K.L; n.save(); n.translate(b.x, b.y); n.scale(b.dir, 1); n.rotate(b.n); n.drawImage(K.A, i * K.rong, 0, K.rong, K.cao, -K.rong / 2 * k, -K.cao / 2 * k, K.rong * k, K.cao * k); n.restore(); }
  return {khung, su, co(h, k) { H = h; tile = k * (window.LumaGfx ? LumaGfx.dpr(2) : Math.min(2, devicePixelRatio || 1)); for (const x of [cvN, cvCa, cv]) { x.width = Math.round(W * tile); x.height = Math.round(H * tile); } for (const q in KHO) delete KHO[q]; },
    moi() { than.clear(); hat = []; chu = []; nuot = []; vong = []; vet = []; rung = 0; me = null; meK = ''; gom = {d: 0, t: 9, to: 0, c: 0}; dam = [0, 0]; tan = 0; lon = 1; bien = 0; tangCu = 0; tangT = 9; daTham.clear(); }, /* dựng sẵn dần từng loài, mỗi lần một, để không khựng giữa ván */
    dungDan() { if (ngoiDang > 1) for (const k of ['vuc', 'vuc-can']) if (co(HINH[k]) && !KHO[k + '~' + ngoiDang]) { nuong(k + '~' + ngoiDang); return; } for (const k in HINH) if (LOAI[k.replace('-can', '')] && !KHO[k] && co(HINH[k])) { nuong(k); return; } for (const k of ['nen2', 'nen3', 'nen4']) if (!MO[k] && co(HINH[k])) { nenMo(k); return; } if (co(HINH.tao)) for (let T = 1; T < 5; T++) if (!TAO[T]) { taoMo(T); return; } }, san() { ['guppy', ...V.CHON[2], ...V.CHON[3], ...V.CHON[4], ...V.CHON[5]].forEach(k => R3 && R3.has(k) && R3.ready(k, mauCua[k] || 'normal')); }, datMau(o) { mauCua = o || {}; }, hinh: HINH};
};
