/* LUMA BONBON — cảm giác tay: sức nặng, vỡ sô-cô-la, nổ có nhịp (lấy đà → bùng → tan).
 * Tách khỏi bonbon.js: tệp này không biết luật, chỉ nhận bước 'clear' của lõi rồi chia giờ cho từng ô.
 *   plan(step, W, H)     → {at: Map ô→ms, gather: Map ô→[x,y], hide: Set, dur, main}  và tự hẹn giờ mảnh vỡ, tiếng, rung
 *   land / pop / squash  → bẹp, nảy khi chạm đáy; viên đặc biệt mới sinh bật ra
 *   push(x, y, now)      → [dx, dy] viên kẹo bị sóng nổ xô đi (đơn vị ô)
 * Vẽ lên canvas #fxc phủ rộng hơn bàn để mảnh văng ra ngoài mép. Số hạt theo mức đồ họa LumaGfx. "Giảm chuyển động" thì bonbon.js không gọi tới đây. */
(function () {
  'use strict';
  const COL = ['#e2394f', '#f2b843', '#35c48a', '#9b5cf0', '#f08a3c', '#5fb0ff'];
  const RGB = COL.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
  const GOLD = [255, 214, 107], MX = 9, MB = 76;                 // phần phủ ra ngoài bàn (px của khung): hai bên, dưới; phía trên MY đủ tới quầy mục tiêu
  const rnd = (a, b) => a + Math.random() * (b - a), key = (x, y) => y * 64 + x, cl = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const out3 = p => 1 - Math.pow(1 - cl(p), 3);
  /* Đồng hồ của ván: làm chậm (cú quyết định) hay nhanh dần (Mưa Bonbon) bằng toc(). Mọi diễn hoạt của bàn đọc giờ ở đây. */
  let gBase = 0, gReal = 0, gToc = 1;
  const gio = () => gBase + (performance.now() - gReal) * gToc;
  const toc = v => { gBase = gio(); gReal = performance.now(); gToc = v; };
  let MY = 150, bay = [];
  let cv, cx, wrap, C = 54, W = 8, H = 8, dpr = 1, api = {}, dirty = false, lastT = 0;
  let shards = [], bits = [], fx = [], evs = [], shocks = [], squash = new Map(), pops = new Map(), cut = {}, glows = {};
  let shakeAmp = 0, shakeT = 0, zoomAmp = 0, dimTo = 0, dimT0 = 0, dimT1 = 0;
  const tier = () => (window.LumaGfx ? LumaGfx.tier() : 'dep');
  const cap = () => ({dep: [170, 300], vua: [100, 170], nhe: [45, 70]})[tier()] || [100, 170];
  const Snd = (n, a) => api.snd && api.snd(n, a);

  function init(o) {
    api = o; wrap = o.wrap;
    cv = document.createElement('canvas'); cv.id = 'fxc'; cv.setAttribute('aria-hidden', 'true');
    wrap.insertBefore(cv, o.after.nextSibling); cx = cv.getContext('2d');
  }
  function resize(cell, w, h, board, top) {
    MY = Math.ceil(Math.max(150, top || 0)); C = cell; W = w; H = h; dpr = window.LumaGfx ? LumaGfx.dpr(tier() === 'dep' ? 2 : 1.5) : 1;
    const pw = W * C + MX * 2, ph = H * C + MY + MB;
    cv.width = pw * dpr; cv.height = ph * dpr; cv.style.width = pw + 'px'; cv.style.height = ph + 'px';
    cv.style.left = board.offsetLeft - MX + 'px'; cv.style.top = board.offsetTop - MY + 'px';
    flushArt(); reset();
  }
  function flushArt() { cut = {}; }
  function xa() { evs = []; toc(1); }                              // bỏ các hẹn giờ còn lại, mảnh đang bay thì để rơi nốt
  function reset() { toc(1); bay = []; shards = []; bits = []; fx = []; evs = []; shocks = []; squash.clear(); pops.clear(); shakeAmp = zoomAmp = dimTo = 0; if (wrap) wrap.style.transform = ''; }

  /* ---------- hình dựng sẵn ---------- */
  function canvas(w, h, fn) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); fn(c.getContext('2d'), c.width, c.height); return c; }
  function glow(rgb, hot) {                                        // đốm sáng tròn, lõi trắng nóng
    const id = rgb + '|' + (hot ? 1 : 0); if (glows[id]) return glows[id];
    return (glows[id] = canvas(64, 64, c => {
      const g = c.createRadialGradient(32, 32, 0, 32, 32, 32), s = rgb.join(',');
      if (hot) { g.addColorStop(0, 'rgba(255,255,245,1)'); g.addColorStop(.18, 'rgba(255,246,214,.9)'); }
      g.addColorStop(hot ? .4 : 0, 'rgba(' + s + ',' + (hot ? .45 : .8) + ')'); g.addColorStop(1, 'rgba(' + s + ',0)');
      c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    }));
  }
  function strip(rgb) {                                            // dải sáng: mép màu kẹo, lõi vàng trắng, đuôi bên trái, đầu bên phải
    const id = 's' + rgb; if (glows[id]) return glows[id];
    return (glows[id] = canvas(128, 64, c => {
      const g = c.createLinearGradient(0, 0, 0, 64), s = rgb.join(',');
      g.addColorStop(0, 'rgba(' + s + ',0)'); g.addColorStop(.3, 'rgba(' + s + ',.5)'); g.addColorStop(.43, 'rgba(255,214,107,.95)'); g.addColorStop(.5, 'rgba(255,255,244,1)');
      g.addColorStop(.57, 'rgba(255,214,107,.95)'); g.addColorStop(.7, 'rgba(' + s + ',.5)'); g.addColorStop(1, 'rgba(' + s + ',0)');
      c.fillStyle = g; c.fillRect(0, 0, 128, 64);
      const e = c.createLinearGradient(0, 0, 128, 0); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(.45, 'rgba(0,0,0,.75)'); e.addColorStop(.86, '#000'); e.addColorStop(1, 'rgba(0,0,0,0)');   // hai đầu tan mềm
      c.globalCompositeOperation = 'destination-in'; c.fillStyle = e; c.fillRect(0, 0, 128, 64);
    }));
  }
  const blade = () => glows.blade || (glows.blade = canvas(64, 96, c => {   // lưỡi vàng: ba vòng vàng của viên xé bung ra thành lưỡi cong
    const g = c.createLinearGradient(0, 0, 64, 0); g.addColorStop(0, '#8a5312'); g.addColorStop(.6, '#f7cf6a'); g.addColorStop(.9, '#fffbe6'); g.addColorStop(1, '#f2b843');
    c.fillStyle = g; c.beginPath(); c.moveTo(6, 4); c.quadraticCurveTo(88, 48, 6, 92); c.quadraticCurveTo(58, 48, 6, 4); c.fill();
  }));
  const ring = () => glows.ring || (glows.ring = canvas(256, 256, c => {
    const g = c.createRadialGradient(128, 128, 70, 128, 128, 127);
    g.addColorStop(0, 'rgba(255,150,60,0)'); g.addColorStop(.6, 'rgba(255,150,60,.05)'); g.addColorStop(.86, 'rgba(255,190,90,.5)'); g.addColorStop(.93, 'rgba(255,240,200,.95)'); g.addColorStop(1, 'rgba(255,214,107,0)');
    c.fillStyle = g; c.fillRect(0, 0, 256, 256);
  }));
  const puff = () => glows.puff || (glows.puff = canvas(96, 96, c => {      // bụi cacao
    for (let i = 0; i < 9; i++) { const a = i * 2.4, d = i ? 20 : 0, x = 48 + Math.cos(a) * d, y = 48 + Math.sin(a) * d, g = c.createRadialGradient(x, y, 0, x, y, 27);
      g.addColorStop(0, 'rgba(120,70,42,.34)'); g.addColorStop(1, 'rgba(90,48,28,0)'); c.fillStyle = g; c.fillRect(0, 0, 96, 96); }
  }));
  function drop(ci) {                                              // giọt nhân chảy, có đốm bóng
    const id = 'd' + ci; if (glows[id]) return glows[id];
    const s = ci < 0 ? [92, 46, 24] : RGB[ci];
    return (glows[id] = canvas(32, 32, c => {
      const g = c.createRadialGradient(12, 11, 1, 16, 16, 14);
      g.addColorStop(0, 'rgb(' + s.map(v => Math.round(v + (255 - v) * .55)) + ')'); g.addColorStop(.45, 'rgb(' + s + ')'); g.addColorStop(1, 'rgb(' + s.map(v => Math.round(v * .5)) + ')');
      c.fillStyle = g; c.beginPath(); c.arc(16, 16, 13, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(11, 10, 3.4, 2.2, -.6, 0, 7); c.fill();
    }));
  }
  /* Cắt chính hình viên kẹo thành mảnh: mặt gãy viền sô-cô-la, mép trong viền kem. */
  function pieces(id, spr) {
    if (cut[id]) return cut[id];
    const s = spr.width, n = 7, mx = s * rnd(.42, .58), my = s * rnd(.42, .58), a0 = rnd(0, 6), res = [];
    const mid = [], rim = [];
    for (let i = 0; i < n; i++) { const a = a0 + (i + rnd(-.25, .25)) / n * 6.283; rim.push([mx + Math.cos(a) * s, my + Math.sin(a) * s]); mid.push([mx + Math.cos(a) * s * rnd(.14, .3), my + Math.sin(a) * s * rnd(.14, .3)]); }
    const polys = [mid];
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; polys.push([mid[i], rim[i], rim[j], mid[j]]); }
    for (const p of polys) {
      const xs = p.map(q => Math.max(0, Math.min(s, q[0]))), ys = p.map(q => Math.max(0, Math.min(s, q[1])));
      const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0; if (w < 3 || h < 3) continue;
      const c = canvas(w, h, c => {
        c.translate(-x0, -y0); c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.save(); c.clip(); c.drawImage(spr, 0, 0);
        c.globalCompositeOperation = 'source-atop'; c.lineJoin = 'round';
        c.strokeStyle = '#f3dcb8'; c.lineWidth = s * .1; c.stroke(); c.strokeStyle = '#35140a'; c.lineWidth = s * .06; c.stroke(); c.restore();
      });
      res.push({c, ox: (x0 + w / 2) / s - .5, oy: (y0 + h / 2) / s - .5, w: w / s, h: h / s});
    }
    return (cut[id] = res);
  }

  // làm sẵn mảnh vỡ và hình sáng lúc rảnh, để lần vỡ đầu tiên không khựng
  function warm(list) { blade(); ring(); puff(); [...RGB, GOLD].forEach((c, i) => { glow(c, 1); glow(c); strip(c); drop(i < 6 ? i : -1); }); const go = () => { const a = list.shift(); if (!a) return; const q = a(); if (q) pieces(q.id, q.spr); setTimeout(go, 24); }; setTimeout(go, 60); }

  /* ---------- hạt ---------- */
  const px = x => (x + .5) * C;
  function shatter(x, y, spr, id, o) {
    o = o || {}; const p = o.power || 1, ps = pieces(id, spr), max = cap(), lo = tier() === 'nhe', kx = o.dx || 0, ky = o.dy || 0;
    ps.forEach((q, i) => {
      if (lo && i % 2) return;
      const l = Math.hypot(q.ox, q.oy) || .1, v = rnd(110, 250) * p;
      shards.push({c: q.c, x: px(x) + q.ox * C, y: px(y) + q.oy * C, vx: q.ox / l * v + kx * 260 + rnd(-40, 40), vy: q.oy / l * v - rnd(60, 190) * Math.sqrt(p) + ky * 260,
        a: 0, va: rnd(-9, 9), f: 0, vf: rnd(-13, 13), w: q.w * C * (o.size || 1), h: q.h * C * (o.size || 1), g: 1050, life: rnd(.55, .95), age: 0, grow: p > 1.4 && Math.random() < .3 ? rnd(.8, 1.7) : 0});
    });
    goo(x, y, o.c === undefined ? -1 : o.c, (lo ? 2 : 5) * p, p); dust(x, y, (lo ? 2 : 6) * p, 150 * p);
    if (shards.length > max[0]) shards.splice(0, shards.length - max[0]);
  }
  function goo(x, y, ci, n, p) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), v = rnd(50, 230) * (p || 1); bit({c: drop(ci), x: px(x), y: px(y), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, g: 950, r: rnd(.05, .13) * C, life: rnd(.35, .7), goo: 1}); } }
  function dust(x, y, n, v, rgb) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), k = rnd(.2, 1) * v; bit({c: glow(rgb || GOLD, 1), x: px(x), y: px(y), vx: Math.cos(a) * k, vy: Math.sin(a) * k - 30, g: 110, dr: 2.4, r: rnd(.05, .13) * C, life: rnd(.45, 1), tw: rnd(14, 30), add: 1}); } }
  function smoke(x, y, n, r) { if (tier() === 'nhe') return; for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), v = rnd(30, 110) * r; bit({c: puff(), x: px(x), y: px(y), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, g: -30, dr: 2.6, r: rnd(.5, .9) * C, gr: 1.5, life: rnd(.5, .9), al: .8}); } }
  function bit(b) { b.age = 0; bits.push(b); const m = cap()[1]; if (bits.length > m) bits.splice(0, bits.length - m); }

  /* ---------- hiệu ứng có hình ---------- */
  const add = o => { o.t0 = gio(); fx.push(o); };
  const at = (t, fn) => evs.push({t: gio() + t, fn});
  function shake(a, z) { shakeAmp = Math.max(a, shakeAmp * .6); shakeT = gio(); if (z) zoomAmp = Math.max(z, zoomAmp); }
  function shock(x, y, R, p) { shocks.push({x, y, R, p, t0: gio()}); if (shocks.length > 8) shocks.shift(); add({k: 'ring', x, y, r: R, dur: 380 + Math.min(5, R) * 30}); }
  function push(x, y, now) {
    let dx = 0, dy = 0;
    for (const s of shocks) {
      const ax = x - s.x, ay = y - s.y, d = Math.hypot(ax, ay); if (d < .4 || d > s.R + 2.5) continue;
      const u = (now - s.t0 - d * 30) / 300; if (u <= 0 || u >= 1) continue;
      const m = s.p * Math.sin(Math.PI * Math.sqrt(u)) * (1 - u * .4) / (1 + d * .55); dx += ax / d * m; dy += ay / d * m;
    }
    return [dx, dy];
  }

  /* ---------- bay về quầy ----------
   * o: spr, x, y (ô), tx, ty (điểm tới, px tính từ góc bàn), tu (giờ hiện ra), di (giờ bắt đầu bay), dur, s0, s1 (cỡ px), rgb, xong().
   * xong() luôn được gọi đúng một lần kể cả khi trang bị ẩn giữa chừng (reset thì không: bonbon.js tự đặt lại số). */
  function fly(o) {
    const x = px(o.x), y = px(o.y), dx = o.tx - x, dy = o.ty - y;
    bay.push(Object.assign(o, {px: x, py: y, mx: x + dx * .25 + (dx > 0 ? -1 : 1) * rnd(30, 80), my: y + dy * .55 + rnd(10, 60)}));
  }
  const flyEnd = now => bay.reduce((m, b) => Math.max(m, b.di + b.dur - now), 0);
  function flyDone(now) { if (!bay.length) return; const het = bay.filter(b => now >= b.di + b.dur); if (het.length) { bay = bay.filter(b => now < b.di + b.dur); het.forEach(b => { b.xong(now - b.di - b.dur < 400); if (tier() !== 'nhe') for (let i = 0; i < 4; i++) { const a = rnd(0, 6.283); bit({c: glow(b.rgb, 1), x: b.tx, y: b.ty, vx: Math.cos(a) * 110, vy: Math.sin(a) * 110, g: 60, dr: 3, r: 5, life: .4, tw: 20, add: 1}); } }); } }
  function flyDraw(now) {
    const vet = tier() !== 'nhe';
    for (const b of bay) {
      if (now < b.tu) continue;
      const u = cl((now - b.di) / b.dur), e = u * u * (2.2 - 1.2 * u), at = t => { const w = 1 - t; return [w * w * b.px + 2 * w * t * b.mx + t * t * b.tx, w * w * b.py + 2 * w * t * b.my + t * t * b.ty]; };
      const [x, y] = at(e), nhac = u ? 1 : 1 + .16 * cl((now - b.tu) / 90), s = (b.s0 + (b.s1 - b.s0) * e) * (nhac + .16 * (u ? 1 - u : 0));
      if (vet && u > 0) { cx.globalCompositeOperation = 'lighter'; for (let i = 1; i < 6; i++) { const [a, c] = at(Math.max(0, e - i * .035)); sprite(glow(b.rgb, 1), a, c, s * (.42 - i * .05), .34 - i * .05); } cx.globalCompositeOperation = 'source-over'; }
      cx.globalAlpha = 1; cx.drawImage(b.spr, x - s / 2, y - s / 2, s, s);
    }
  }

  /* ---------- chia giờ cho một bước 'clear' ----------
   * nguyen: các ô sẽ bay về quầy, tới giờ thì không vỡ mảnh (bonbon.js cho bay từ đúng giờ đó) */
  function plan(s, art, nguyen) {
    const has = new Map(s.cleared.map(c => [key(c.x, c.y), c])), geo = new Map(), hide = new Set(), gather = new Map();
    const BASE = 70, reach = (x, y, t) => { const k = key(x, y); if (!(geo.get(k) <= t)) geo.set(k, t); };
    let main = BASE, combo = s.fired.find(f => f.combo), quiet = new Set(); const hit = new Map();
    if (combo) main = comboFx(s, combo, reach, hide, has);
    for (const b of s.born) for (const c of s.cleared) {            // ghép 4–5: các viên bay tụ về chỗ viên đặc biệt sinh ra, không vỡ
      if (Math.abs(c.x - b.x) + Math.abs(c.y - b.y) > 4 || c.s || !(c.x === b.x || c.y === b.y || s.born.length === 1 && Math.max(Math.abs(c.x - b.x), Math.abs(c.y - b.y)) < 3)) continue;
      if (b.s !== 'r' && c.c !== b.c) continue;
      const k = key(c.x, c.y); if (!gather.has(k) && !s.fired.length) { gather.set(k, [b.x, b.y]); geo.set(k, 60); }
    }
    s.fired.forEach(f => {
      if (f.combo) return;
      const t = geo.has(key(f.x, f.y)) ? geo.get(key(f.x, f.y)) : BASE, c = has.get(key(f.x, f.y)), rgb = c && RGB[c.c] || GOLD;
      if (f.s === 'h' || f.s === 'v') { reach(f.x, f.y, t); line(f.x, f.y, f.s, 1, t + 50, rgb, reach); }
      else if (f.s === 'b') { const go = t + 150; bomb(f.x, f.y, 1, t, go, rgb, reach); main = Math.max(main, go); quiet.add(key(f.x, f.y)); }
      else if (f.s === 'r') { const left = s.cleared.filter(q => !geo.has(key(q.x, q.y)) && !(q.x === f.x && q.y === f.y)); rainbow(f.x, f.y, left, t + 200, reach); }
    });
    // mỗi viên vỡ đúng giờ của nó
    let end = 0, n = 0; const tm = new Map(), many = s.cleared.length > 24;
    for (const c of s.cleared) {
      const k = key(c.x, c.y), t = geo.has(k) ? geo.get(k) : combo ? main : BASE + (n++ % 3) * 14;
      tm.set(k, t); end = Math.max(end, t + (gather.has(k) ? 130 : 0));
      if (hide.has(k) || gather.has(k)) continue;
      const from = s.fired.length ? s.fired[0] : null, l = from ? Math.hypot(c.x - from.x, c.y - from.y) || 1 : 1;
      const a = art(c);
      at(t, () => {
        if (a && !(nguyen && nguyen.has(k))) shatter(c.x, c.y, a.spr, a.id, {c: c.c, power: (quiet.has(k) ? 1.7 : many ? .8 : 1) , dx: from ? (c.x - from.x) / l * .5 : 0, dy: from ? (c.y - from.y) / l * .5 : 0});
        add({k: 'spark', x: c.x, y: c.y, dur: 170, rgb: RGB[c.c] || GOLD, al: many ? .45 : .85});
        Snd('vo', {x: (c.x + .5) / W, chain: s.chain || 1});
      });
    }
    for (const h of s.hits) {
      const t = geo.has(key(h.x, h.y)) ? geo.get(key(h.x, h.y)) : combo ? main : BASE + 20; hit.set(key(h.x, h.y), t);
      const a = art(h, true);
      at(t, () => {
        if (h.k === 'ice') { nut(h.x, h.y); if (a) shatter(h.x, h.y, a.spr, a.id, {c: 5, power: a.con ? .4 : .8, size: a.con ? .45 : .8}); }
        else if (h.k === 'box' && a) { moHop(h.x, h.y, a.spr, a.con); if (!a.con) dust(h.x, h.y, 10, 220); }
        else if (h.k === 'hu') { nut(h.x, h.y); if (a) shatter(h.x, h.y, a.spr, a.id, {c: h.c, power: 1.2, size: .9}); add({k: 'spark', x: h.x, y: h.y, dur: 220, rgb: RGB[h.c] || GOLD, al: .9}); }
        else if (a) shatter(h.x, h.y, a.spr, a.id, {c: -1, power: a.con ? .4 : .75, size: a.con ? .45 : .8});
        Snd(h.k);
      });
    }
    if (gather.size) { at(60, () => Snd('gom')); end = Math.max(end, 200); }
    if (!s.bonus || !s.fired.length) at(main === BASE ? BASE : main + 40, () => Snd('match', {chain: s.chain || 1}));
    return {at: tm, hit, gather, hide, main, dur: Math.max(200, end + (combo ? 170 : 110))};
  }

  function line(x, y, dir, w, t, rgb, reach) {
    const hz = dir === 'h', n = hz ? W : H, V = 19, o = Math.floor(w / 2);
    for (let i = 0; i < n; i++) for (let d = -o; d <= o; d++) hz ? reach(i, y + d, t + Math.abs(i - x) * V) : reach(x + d, i, t + Math.abs(i - y) * V);
    at(t, () => { add({k: 'line', x, y, hz, w, rgb, v: V, dur: (n + 3) * V + 260}); Snd('line', {x: (x + .5) / W, big: w > 1}); shake(w > 1 ? 9 : 3.5, w > 1 ? .02 : 0); api.buzz && api.buzz(w > 1 ? 30 : 14); });
  }
  function bomb(x, y, R, t, go, rgb, reach) {
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) reach(x + i, y + j, go + Math.hypot(i, j) * 26);
    at(t, () => { add({k: 'charge', x, y, r: R + .9, dur: go - t, rgb}); Snd('tu', {x: (x + .5) / W, dur: go - t}); });
    at(go, () => boom(x, y, R, rgb));
  }
  function boom(x, y, R, rgb) {
    const big = R > 1; shock(x, y, R + .9, big ? .5 : .32); add({k: 'flash', x, y, r: R + 1.6, dur: big ? 230 : 190, rgb, al: big ? .75 : 1});
    smoke(x, y, big ? 12 : 7, R + .4); goo(x, y, -1, big ? 26 : 14, 1 + R * .55); dust(x, y, big ? 40 : 18, 320 + R * 90);
    shake(big ? 17 : 9, big ? .045 : .022); Snd(big ? 'combo' : 'bomb', {x: (x + .5) / W}); api.buzz && api.buzz(big ? [35, 30, 60] : 32);
  }
  function rainbow(x, y, list, t, reach) {
    const gap = Math.min(46, 560 / Math.max(1, list.length)); list = list.slice().sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
    const tg = list.map((c, i) => { const q = t + i * gap; reach(c.x, c.y, q); return {x: c.x, y: c.y, t: q, i}; });
    at(t - 190, () => { const b = gio(); add({k: 'ribbon', x, y, dur: 190 + list.length * gap + 180, tg: tg.map(q => ({x: q.x, y: q.y, i: q.i, a: b + (q.t - t) + 190})), rgb: GOLD}); Snd('rainbow'); });
    tg.forEach(q => at(q.t, () => { dust(q.x, q.y, 4, 160, RGB[q.i % 6]); shake(3); }));
    return t + list.length * gap;
  }
  /* Kết hợp: hai viên xoáy vào nhau, phình lên, cả bàn tối lại một nhịp rồi mới bùng. */
  function comboFx(s, f, reach, hide, has) {
    const S = f.s.split('').sort().join(''), A = s.cleared[0], B = s.cleared[1], big = /b/.test(S) || S === 'rr';
    const go = S === 'rr' ? 520 : big ? 430 : S.includes('r') ? 260 : 270, rgb = RGB[(B.s === 'r' ? A : B).c] || GOLD;
    hide.add(key(A.x, A.y)); hide.add(key(B.x, B.y)); reach(A.x, A.y, 0); reach(B.x, B.y, 0);
    at(0, () => { const a = api.art(A), b = api.art(B); add({k: 'fuse', x: f.x, y: f.y, ax: A.x, ay: A.y, a: a && a.spr, b: b && b.spr, dur: go, big: big ? 2.5 : 1.7, rgb}); add({k: 'charge', x: f.x, y: f.y, r: big ? 3.4 : 2.2, dur: go, rgb});
      Snd('tu', {x: (f.x + .5) / W, dur: go, big}); if (big) { dimTo = .5; dimT0 = gio(); dimT1 = dimT0 + go; } api.duck && api.duck(big ? .25 : .5, go + 500); });
    at(go, () => { const b = api.art(B), a = api.art(A); for (const q of [a, b]) if (q) shatter(f.x, f.y, q.spr, q.id, {c: B.c, power: big ? 2.6 : 1.7, size: big ? 1.7 : 1.2}); });
    if (S === 'bb') { for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) reach(f.x + i, f.y + j, go + Math.hypot(i, j) * 34); at(go, () => { boom(f.x, f.y, 2, rgb); }); at(go + 110, () => shock(f.x, f.y, 5, .3)); }
    else if (S === 'rr') { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) reach(i, j, go + Math.hypot(i - f.x, j - f.y) * 52); at(go, () => { boom(f.x, f.y, 3, GOLD); shock(f.x, f.y, 11, .55); }); }
    else if (S === 'bh' || S === 'bv') { line(f.x, f.y, 'h', 3, go, rgb, reach); line(f.x, f.y, 'v', 3, go + 190, rgb, reach); at(go, () => boom(f.x, f.y, 2, rgb)); at(go + 190, () => { shock(f.x, f.y, 4, .35); shake(15, .04); Snd('bomb', {x: .5}); }); }
    else if (S.includes('r')) { const t = rainbow(f.x, f.y, s.cleared.slice(2).filter(c => c.c === (A.s === 'r' ? B : A).c), go, reach); at(go, () => shock(f.x, f.y, 2, .25)); return Math.min(go + 200, t); }
    else { line(f.x, f.y, 'h', 1, go, rgb, reach); line(f.x, f.y, 'v', 1, go, rgb, reach); at(go, () => { shock(f.x, f.y, 2.2, .3); add({k: 'flash', x: f.x, y: f.y, r: 2.4, dur: 200, rgb}); Snd('bomb', {x: (f.x + .5) / W}); }); }
    return go;
  }

  // vật cản: băng nứt (vết nứt trắng tỏa ra) · hộp 2 lớp tuột nơ, hộp 1 lớp bật cả nắp lên
  function nut(x, y) { const r = []; for (let i = 0; i < 6; i++) { let a = i * 1.047 + rnd(-.3, .3), l = 0; const p = [[0, 0]]; for (let j = 0; j < 3; j++) { l += rnd(.12, .2); a += rnd(-.35, .35); p.push([Math.cos(a) * l, Math.sin(a) * l]); } r.push(p); } add({k: 'nut', x, y, r, dur: 340}); }
  function moHop(x, y, spr, con) {
    const s = spr.width, q = con ? .56 : 1, id = 'hop' + (con ? 1 : 0) + s, c = cut[id] || (cut[id] = canvas(s * q, s * q, c => { if (con) { c.beginPath(); c.arc(s * q / 2, s * q / 2, s * q / 2, 0, 7); c.clip(); } c.drawImage(spr, -s * (1 - q) / 2, -s * (1 - q) / 2); }));
    shards.push({c, x: px(x), y: px(y), vx: rnd(-70, 70), vy: con ? -230 : -330, a: 0, va: rnd(-5, 5), f: 0, vf: con ? 0 : rnd(4, 7), w: C * q, h: C * q, g: 900, life: .75, age: 0, grow: con ? .3 : .55});
  }
  // cú quyết định: bàn tối đi trong lúc chậm, rồi bùng sáng từ đúng chỗ vỡ
  function toiBan(v, ms) { dimTo = v; dimT0 = gio(); dimT1 = dimT0 + ms; }
  function bung(x, y, nhe) {
    add({k: 'flash', x, y, r: nhe ? 4 : 5.5, dur: 420, rgb: GOLD}); shock(x, y, nhe ? 5 : 9, nhe ? .25 : .45); dust(x, y, tier() === 'nhe' ? 12 : 44, 520);
    if (!nhe) { setTimeout(() => shock(x, y, 6, .2), 120); shake(13, .035); }
  }

  /* ---------- sức nặng ---------- */
  function land(x, y, d) {
    const now = gio(), A = Math.min(.3, .08 + .075 * Math.sqrt(d)); squash.set(key(x, y), {t: now, a: A});
    for (let j = 1; j < 3; j++) { const k = key(x, y + j), o = squash.get(k); if (!o || now - o.t > 90) squash.set(k, {t: now + j * 16, a: A * (j === 1 ? .42 : .2)}); }
    Snd('land', {x: (x + .5) / W, d});
    if (d >= 3 && tier() === 'dep') for (let i = -1; i < 2; i += 2) bit({c: puff(), x: px(x) + i * C * .25, y: (y + 1) * C - 3, vx: i * 45, vy: -8, g: -10, dr: 4, r: C * .16, gr: 1.6, life: .3, al: .55});
  }
  function pop(x, y) { pops.set(key(x, y), gio()); add({k: 'flash', x, y, r: 1.25, dur: 260, rgb: GOLD}); dust(x, y, 12, 210); }
  function moved(from, to) { if (pops.has(from)) { pops.set(to, pops.get(from)); pops.delete(from); } }
  function shape(x, y, now) {                                      // [co ngang, co dọc, phóng]
    let sx = 1, sy = 1, z = 1; const k = key(x, y), s = squash.get(k), p = pops.get(k);
    if (s) { const t = now - s.t; if (t > 420) squash.delete(k); else if (t > 0) { const q = s.a * Math.exp(-t / 115) * Math.sin(t / 40 + .55); sy = 1 - q; sx = 1 + q * .75; } }
    if (p) { const t = (now - p) / 460; if (t >= 1) pops.delete(k); else z = 1 - Math.exp(-6 * t) * Math.cos(t * 15) * .75; }
    return [sx, sy, z];
  }

  /* ---------- vẽ ---------- */
  function sprite(c, x, y, r, al) { cx.globalAlpha = al; cx.drawImage(c, x - r, y - r, r * 2, r * 2); }
  function drawFx(f, now) {
    const u = now - f.t0, p = u / f.dur, X = px(f.x), Y = px(f.y); if (p < 0) return;
    if (f.k === 'nut') { const q = cl(p * 3); cx.globalAlpha = 1 - cl((p - .4) / .6); cx.strokeStyle = '#f2fdff'; cx.lineWidth = 1.8; cx.beginPath(); for (const l of f.r) l.forEach((o, i) => i / 3 <= q && (i ? cx.lineTo(X + o[0] * C, Y + o[1] * C) : cx.moveTo(X, Y))); cx.stroke(); }
    else if (f.k === 'spark') { const r = C * (.5 + .55 * p); sprite(glow(f.rgb, 1), X, Y, r, (1 - p) * f.al); }
    else if (f.k === 'flash') { sprite(glow(f.rgb, 1), X, Y, C * f.r * (.65 + .5 * out3(p)), Math.pow(1 - p, 1.6) * (f.al || 1)); }
    else if (f.k === 'ring') { const r = C * f.r * 1.35 * out3(p); sprite(ring(), X, Y, r, Math.pow(1 - p, 2.4)); }
    else if (f.k === 'charge') {
      const q = p * p; sprite(ring(), X, Y, C * f.r * (1 - q) + 2, .06 + .3 * q); sprite(glow(f.rgb, 1), X, Y, C * (.5 + .75 * q), .35 + .6 * q);
      for (let i = 0; i < 14; i++) { const a = i * 2.399 + p * 2.6, d = C * f.r * (1 - cl(p * 1.25 - (i % 5) * .05)); sprite(glow(GOLD, 1), X + Math.cos(a) * d, Y + Math.sin(a) * d, C * .11, cl(p * 5)); }
    } else if (f.k === 'line') {
      const L = Math.max(W, H) + 3, hd = Math.min(L, u / f.v), tail = Math.max(0, (u - 120) / f.v * .85), fade = 1 - cl((u - f.dur + 200) / 200), th = C * f.w * (.62 + .22 * Math.sin(u / 22)) * (.35 + .65 * fade);
      cx.save(); cx.translate(X, Y); if (!f.hz) cx.rotate(Math.PI / 2);
      for (const d of [-1, 1]) {
        cx.save(); cx.scale(d, 1); const het = f.hz ? 1e9 : (d < 0 ? f.y + 1 : H - f.y) * C, a = Math.min(tail, hd) * C - C * .35, b = Math.min(het, hd * C + C * .3);      // xé dọc dừng ở mép bàn, không đâm lên quầy
        if (b > a + 4) { const n = f.w > 1 ? 3 : 1, h = th / n * 1.25, wide = f.w > 1 ? .28 : .4; for (let i = 0; i < n; i++) { cx.globalAlpha = (n > 1 ? .62 : .95) * fade; cx.drawImage(strip(f.rgb), a - Math.abs(i - (n >> 1)) * C * .5, (i - (n - 1) / 2) * C * .95 - h / 2, b - a, h); } cx.globalAlpha = wide * fade; cx.drawImage(glow(f.rgb), a, -th * .9, b - a, th * 1.8); }
        if (hd < L && b < het) { const o = Math.floor(f.w / 2); for (let i = -o; i <= o; i++) { cx.globalAlpha = 1; cx.drawImage(blade(), b - C * (.72 + .3 * Math.abs(i)), i * C - C * .5, C * .62, C); } if (f.w < 2) sprite(glow(f.rgb, 1), b - C * .3, 0, C * .8, .8); else sprite(glow(f.rgb), b - C * .5, 0, C * 1.9, .6); }
        cx.restore();
      }
      cx.restore();
    } else if (f.k === 'ribbon') {
      sprite(glow(GOLD, 1), X, Y, C * (1 + .12 * Math.sin(u / 40)), 1 - cl((p - .8) / .2));
      for (const q of f.tg) {
        const v = (now - (q.a - 190)) / 190; if (v <= 0 || v > 1.7) continue;
        const TX = px(q.x), TY = px(q.y), nx = -(TY - Y), ny = TX - X, sg = q.i % 2 ? .28 : -.28, mx = (X + TX) / 2 + nx * sg, my = (Y + TY) / 2 + ny * sg, rgb = RGB[q.i % 6];
        const b = t => { const w = 1 - t; return [w * w * X + 2 * w * t * mx + t * t * TX, w * w * Y + 2 * w * t * my + t * t * TY]; };
        const h = cl(v), a = cl(v - .7);
        for (let i = 0; i <= 9; i++) { const t = a + (h - a) * i / 9, [hx, hy] = b(t); sprite(glow(rgb, i > 7), hx, hy, C * (.1 + .16 * i / 9), .8 * (i + 2) / 11 * (1 - cl(v - 1))); }
      }
    }
  }
  function drawFuse(f, now) {                                      // vẽ thường (không cộng sáng) để thấy rõ viên kẹo
    const p = cl((now - f.t0) / f.dur), e = p * p * (3 - 2 * p), a = e * 9, r = C * .5 * Math.sin(Math.PI * Math.min(1, p * 1.15)), z = 1 + (f.big - 1) * Math.pow(p, 2.2), j = p > .6 ? (p - .6) * 9 : 0;
    const X = px(f.x), Y = px(f.y), sx = (f.ax - f.x) * C * (1 - cl(p * 3)), sy = (f.ay - f.y) * C * (1 - cl(p * 3));
    [[f.a, 0], [f.b, Math.PI]].forEach(([spr, o], i) => { if (!spr) return; cx.save(); cx.translate(X + Math.cos(a + o) * r * .6 + (i ? 0 : sx) + rnd(-j, j), Y + Math.sin(a + o) * r * .6 + (i ? 0 : sy) + rnd(-j, j)); cx.rotate(Math.sin(a) * .5 * (i ? 1 : -1)); cx.globalAlpha = 1; cx.drawImage(spr, -C * z / 2, -C * z / 2, C * z, C * z); cx.restore(); });
  }
  const dim = now => { if (!dimTo) return 0; if (now > dimT1 + 260) { dimTo = 0; return 0; } return dimTo * (now < dimT1 ? cl((now - dimT0) / 160) : 1 - (now - dimT1) / 260); };

  function draw(now) {
    const dt = Math.min(.034, Math.max(0, (now - lastT) / 1000)); lastT = now;
    if (evs.length) { const due = evs.filter(e => e.t <= now); if (due.length) { evs = evs.filter(e => e.t > now); due.sort((a, b) => a.t - b.t).forEach(e => { if (now - e.t < 700) e.fn(); }); } }
    camera(now); flyDone(now);
    if (!shards.length && !bits.length && !fx.length && !bay.length) { if (dirty) { cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); dirty = false; } return; }
    dirty = true; cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; cx.clearRect(0, 0, cv.width, cv.height);
    const base = () => cx.setTransform(dpr, 0, 0, dpr, MX * dpr, MY * dpr); base();
    fx = fx.filter(f => now - f.t0 < f.dur); shocks = shocks.filter(s => now - s.t0 < 1000);
    let w = 0;
    for (const b of bits) { b.age += dt; if (b.age >= b.life) continue; bits[w++] = b; const k = b.dr ? Math.exp(-b.dr * dt) : 1; b.vx *= k; b.vy = b.vy * k + b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; } bits.length = w;
    for (const b of bits) if (!b.add) { const p = b.age / b.life, r = b.r * (1 + (b.gr || 0) * p) * (b.goo ? 1 - p * .5 : 1); sprite(b.c, b.x, b.y, r, (b.al || 1) * (b.goo ? cl((1 - p) * 3) : 1 - p)); }
    for (const f of fx) if (f.k === 'fuse') drawFuse(f, now);
    w = 0;
    for (const s of shards) {
      s.age += dt; if (s.age >= s.life) continue; shards[w++] = s;
      s.vy += s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.a += s.va * dt; s.f += s.vf * dt;
      const z = 1 + s.grow * s.age / s.life, fl = Math.cos(s.f), co = Math.cos(s.a), si = Math.sin(s.a), k = dpr * z;
      cx.globalAlpha = cl((s.life - s.age) * 5); cx.setTransform(k * co * fl, k * si * fl, -k * si, k * co, (s.x + MX) * dpr, (s.y + MY) * dpr); cx.drawImage(s.c, -s.w / 2, -s.h / 2, s.w, s.h);
    }
    shards.length = w; base(); cx.globalCompositeOperation = 'lighter';
    for (const b of bits) if (b.add) { const p = b.age / b.life; sprite(b.c, b.x, b.y, b.r * (1 - p * .4), (1 - p) * (.55 + .45 * Math.sin(b.age * b.tw))); }
    for (const f of fx) if (f.k !== 'fuse') drawFx(f, now);
    cx.globalCompositeOperation = 'source-over'; flyDraw(now);
    cx.globalAlpha = 1;
  }
  function camera(now) {
    if (!shakeAmp && !zoomAmp) return;
    const t = now - shakeT, k = Math.exp(-t / 120), z = zoomAmp * Math.exp(-t / 150);
    if (k < .03) { shakeAmp = zoomAmp = 0; wrap.style.transform = ''; return; }
    const a = shakeAmp * k * .55; wrap.style.transform = 'translate(' + (Math.sin(t / 13) * a).toFixed(2) + 'px,' + (Math.sin(t / 10.3 + 1.4) * a).toFixed(2) + 'px) scale(' + (1 + z).toFixed(4) + ')';
  }

  window.BonbonJuice = {init, glow, resize, reset, flushArt, warm, plan, draw, push, land, pop, moved, shape, dim, dust, fly, flyEnd, at, gio, toc, xa, toiBan, bung, get tocDo() { return gToc; }, get stats() { return {bay: bay.length, shards: shards.length, bits: bits.length, fx: fx.length, evs: evs.length}; }};
})();
