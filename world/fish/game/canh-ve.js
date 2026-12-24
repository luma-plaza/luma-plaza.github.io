/* LUMA REEF — Bể Cảnh: phần vẽ. Nước: water.js (WebGL). Cá: ca3d.js (WebGL). Lớp này lo cá bơi thế nào, mồi, bọt, mực nước, rêu trên kính, cảnh chia tay.
   CanhVe({nuoc, ca, ve, reu}) → {co, dat(ds), khung(dt), an(ds, xong), cham(x, y), gan(x, y), lau(x0, y0, x1, y1), datReu(mức, hạt), nuoc(p), tien(ma, xong), ...}. Tọa độ theo khung thiết kế rộng 450. */
window.CanhVe = (function () {
  'use strict';
  const W = 450, CO = {guppy: 92, neon: 78, goldfish: 118, betta: 128, angel: 122, koi: 168, discus: 128, arowana: 206}, TANG = {guppy: .2, neon: .45, goldfish: .6, betta: .3, angel: .42, koi: .72, discus: .5, arowana: .16};
  const R = Math.random, kep = (x, a, b) => x < a ? a : x > b ? b : x, em = (a, b, x) => { const k = kep((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
  return function (cv, opt) {
    const nuocOpt = {rays: true, calm: false, bubbles: true}, nen = window.reefWater(cv.nuoc, nuocOpt), R3 = window.ReefFish ? ReefFish(cv.ca, {onLost() { opt.matHinh && opt.matHinh(); }}) : null, g = cv.ve.getContext('2d'), gr = cv.reu.getContext('2d'), rg = document.createElement('canvas'), rx = rg.getContext('2d', {willReadFrequently: true});
    let H = 900, k = 1, t = 20, ds = [], moi = [], bot = [], lanh = [], calm = false, muc = 0, ngon = null, tienCa = null, reuMuc = 0, reuGoc = 0, dayTop = 150, dayDuoi = 210, reuMo = 1;
    nen.go('tropical', 0); const nhe = () => !!window.LumaGfx && LumaGfx.tier() === 'nhe';
    function co(cao, tiLe, tren, duoi) { H = cao; dayTop = tren; dayDuoi = duoi; k = Math.min(2.2, (devicePixelRatio || 1) * tiLe) * (nhe() ? .7 : 1); for (const c of [cv.ca, cv.ve, cv.reu]) { c.width = Math.round(W * k); c.height = Math.round(H * k); } veReu(); }

    /* ---------- cá ---------- */
    const day = () => H - dayDuoi, matNuoc = () => muc * (H * .36);
    function dat(ca) { const cu = new Map(ds.map(b => [b.ma, b])); ds = ca.map((f, i) => { const b = cu.get(f.ma) || ReefFish.newFish({ma: f.ma, sp: f.sp, v: f.v, x: opt.moi && cu.size ? W / 2 : 70 + R() * 310, y: opt.moi && cu.size ? -60 : dayTop + 40 + R() * (H - dayTop - dayDuoi - 80), z: .35 + (i * .37 % 1) * .6, vx: 0, vy: 0, doi: 0, tx: W / 2, ty: H / 2, han: 0, want: R() < .5 ? 1 : -1, yaw: R() < .5 ? 0 : Math.PI, nhin: 0}); b.f = f; b.tuoi = ReefFish.tuoi(f.doi); return b; }); opt.moi = true; }
    const pxCua = b => CO[b.sp] * b.tuoi.co * (.84 + .2 * b.z);
    function moiDich(b) { const m = 34 + pxCua(b) * .42, gia = b.f.doi > .88; const y0 = dayTop + 30, dai = day() - y0; let xa = -1; for (let i = 0; i < 5; i++) { const x = m + R() * (W - 2 * m), y = y0 + dai * kep(TANG[b.sp] + (R() - .5) * .6 + (gia ? .22 : 0), .02, .98); let d = 400; for (const q of ds) if (q !== b) d = Math.min(d, Math.hypot(q.x - x, (q.y - y) * 1.5), Math.hypot(q.tx - x, (q.ty - y) * 1.5)); if (d > xa) { xa = d; b.tx = x; b.ty = y; } } if (tienCa) { b.tx = R() < .5 ? m : W - m; b.ty = day() - 20; } b.han = (gia ? 7 : 4) + R() * 6; b.nghi = R() < (gia ? .5 : .16); }
    function boi(b, dt) {
      const f = b.f, px = b.px = pxCua(b), T = b.tuoi, m = moi.find(q => q.ma === f.ma); let nh = 1, x = b.tx, y = b.ty, mo = 0; b.nhin = Math.max(0, b.nhin - dt);
      if (m) { x = m.x; y = m.y; nh = 3.1; mo = Math.hypot(m.x - b.x, m.y - b.y) < px * .6 ? .8 : 0; }
      else if (ngon && f.no > .08) { const i = ds.indexOf(b), a = i * 2.4 + t * .3; x = ngon.x + Math.cos(a) * (30 + i * 13); y = ngon.y + Math.sin(a) * (22 + i * 9); nh = 1.9; b.nhin = .5; }
      else if ((b.han -= dt) < 0 || Math.hypot(b.tx - b.x, b.ty - b.y) < 26) { moiDich(b); if (R() < .1 && T.nhanh > 1.05 && ds.length > 1) { const q = ds[R() * ds.length | 0]; if (q !== b) { b.tx = q.x; b.ty = q.y; b.han = 2.2; b.nghi = false; } } x = b.tx; y = b.ty; }
      else if (b.nghi) nh = .28;
      const dx = x - b.x, dy = y - b.y; if (Math.abs(dx) > (m ? 12 : 34)) b.want = dx > 0 ? 1 : -1;
      const v = (24 + 20 * (.5 + .5 * Math.sin(t * .7 + b.seed))) * T.nhanh * nh * (px > 150 ? 1.25 : 1) * (f.no < .15 ? .6 : 1) * (calm ? .6 : 1), xa = Math.hypot(dx, dy) || 1;
      const ngang = Math.cos(b.yaw) * v * kep(Math.abs(dx) / 40, .25, 1); b.vx += (ngang - b.vx) * Math.min(1, dt * 2.6); b.vy += (dy / xa * v * kep(Math.abs(dy) / 30, 0, 1) * (m ? 1 : .55) - b.vy) * Math.min(1, dt * 2.2);
      for (const q of ds) if (q !== b && !m) { const ex = b.x - q.x, ey = b.y - q.y, r = (px + (q.px || 90)) * .5, e = Math.hypot(ex, ey * 1.3); if (e < r) { const l = (1 - e / r) * dt; b.vy += (ey < 0 || !ey && b.seed > q.seed ? -1 : 1) * l * 210; b.vx += (ex < 0 ? -1 : 1) * l * 90; } }
      b.x = kep(b.x + b.vx * dt, px * .3, W - px * .3); b.y = kep(b.y + b.vy * dt, Math.max(dayTop - 20, matNuoc() + px * .3), day() + 26);
      ReefFish.pose(b, dt, {want: b.want, speed: Math.hypot(b.vx, b.vy) + 6, size: px, tilt: kep(Math.atan2(b.vy, Math.abs(b.vx) + 24) * 57, -34, 34), pct: 1, hungry: f.no < .15, open: mo, look: b.nhin > 0, calm});
      b.sand = H - 74; b.alpha = 1;
      if (m && Math.hypot(m.x - b.x - Math.cos(b.yaw) * px * .34, m.y - b.y) < Math.max(20, px * .2)) { moi.splice(moi.indexOf(m), 1); b.bite = 0; b.belly = 1; b.joy = .8; loe(m.x, m.y, 4); m.an && m.an(m.x / W); }
    }
    /* chia tay: bơi một vòng quanh bể, rồi lên vùng sáng và tan dần */
    function boiTien(b, dt) {
      const q = tienCa; q.t += dt; const p = q.t, px = b.px = pxCua(b); let x, y;
      if (p < 5.2) { const a = q.a + p / 5.2 * Math.PI * 2 * q.h, e = em(0, 1.1, p); x = q.x + (W / 2 + Math.cos(a) * 128 - q.x) * e; y = q.y + (H * .47 + Math.sin(a) * 74 - q.y) * e; } else { const u = p - 5.2; x = q.cx + (W / 2 - q.cx) * em(0, 2.4, u); y = q.cy - u * u * 21 - u * 26; }
      if (p < 5.2) { q.cx = x; q.cy = y; } const vx = (x - b.x) / Math.max(.008, dt), vy = (y - b.y) / Math.max(.008, dt); if (Math.abs(vx) > 9) b.want = vx > 0 ? 1 : -1; b.x = x; b.y = y;
      ReefFish.pose(b, dt, {want: b.want, speed: 60, size: px, tilt: kep(vy * .5, -48, 28), pct: 1, look: p > 4.4 && p < 5.6, calm}); b.sand = p < 5 ? H - 74 : 0; b.alpha = 1 - em(6.6, 8.3, p); b.glow = em(4, 6, p) * .9; if (p > 5 && R() < dt * 16) lanh.push({x: x + (R() - .5) * px * .6, y: y + (R() - .5) * 30, t: 0, s: 1.6 + R() * 2.4, v: 18 + R() * 30});
      if (p > 8.6) { const xong = q.xong; tienCa = null; xong(); }
    }
    function loe(x, y, n) { for (let i = 0; i < (calm ? 2 : n); i++) bot.push({x: x + (R() - .5) * 16, y: y + (R() - .5) * 10, r: 1.4 + R() * 2.6, v: 40 + R() * 50, p: R() * 6}); }

    /* ---------- rêu trên kính ---------- */
    const RW = 225; let RH = 300;
    function veReu() {
      RH = Math.round(RW * H / W); rg.width = RW; rg.height = RH; let s = (reuHat * 7919 + 13) >>> 0; const r = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; rx.clearRect(0, 0, RW, RH); if (reuGoc < .04) { reuTong = 0; return; }
      const n = Math.round(10 + reuGoc * 46); for (let i = 0; i < n; i++) {      // mọc từ mép vào giữa: mảng lớn ở rìa, đốm nhỏ ở trong
        const mep = r() < .74, a = r(), x = mep ? (r() < .5 ? r() * r() * RW * .3 : RW - r() * r() * RW * .3) : a * RW, y = RH * (.14 + r() * .58), b = (mep ? 13 + r() * 25 : 6 + r() * 12) * (.6 + reuGoc * .6), m = r(), al = .3 + r() * .28;
        for (let j = 0; j < 9; j++) { const q = r() * 6.283, d = r() * b * .85, e = b * (.24 + r() * .42), X = x + Math.cos(q) * d, Y = y + Math.sin(q) * d, z = rx.createRadialGradient(X, Y, 0, X, Y, e); const mau = m < .5 ? '96,150,38' : m < .8 ? '66,122,44' : '138,150,46'; z.addColorStop(0, `rgba(${mau},${al})`); z.addColorStop(.65, `rgba(${mau},${al * .7})`); z.addColorStop(1, `rgba(${mau},0)`); rx.fillStyle = z; rx.fillRect(X - e, Y - e, e * 2, e * 2); }
        for (let j = 0; j < 26; j++) { const q = r() * 6.283, d = b * 1.25 * Math.sqrt(r()), e = .5 + r() * 1.5; rx.fillStyle = r() < .5 ? `rgba(58,98,24,${.25 + r() * .4})` : `rgba(178,200,84,${.2 + r() * .35})`; rx.beginPath(); rx.arc(x + Math.cos(q) * d, y + Math.sin(q) * d, e, 0, 7); rx.fill(); }      // hạt rêu li ti cho rõ là bám trên kính
      }
      reuTong = demReu();
    }
    let reuHat = 1, reuTong = 0; const demReu = () => { const d = rx.getImageData(0, 0, RW, RH).data; let n = 0; for (let i = 3; i < d.length; i += 32) n += d[i]; return n; };
    /* lau dở thì giữ nguyên vệt lau, chỉ vẽ lại khi rêu mọc thêm rõ */
    function datReu(mucMoi, hat) { if (hat === reuHat && Math.abs(mucMoi - reuMuc) < .06 && (mucMoi > 0 || !reuTong)) return; reuGoc = reuMuc = mucMoi; reuHat = hat; veReu(); }
    function lau(x0, y0, x1, y1) { if (!reuTong) return false; const q = RW / W; rx.save(); rx.globalCompositeOperation = 'destination-out'; rx.lineCap = 'round'; for (const [l, a] of [[62, .5], [44, 1]]) { rx.lineWidth = l * q; rx.strokeStyle = `rgba(0,0,0,${a})`; rx.beginPath(); rx.moveTo(x0 * q, y0 * q); rx.lineTo(x1 * q + .01, y1 * q); rx.stroke(); } rx.restore(); return true; }
    /* mức rêu còn lại sau khi lau; dưới 12% coi như sạch */
    function conReu() { if (!reuTong) return reuMuc; const c = demReu() / reuTong; if (c < .15) { reuGoc = reuMuc = 0; reuTong = 0; rx.clearRect(0, 0, RW, RH); return 0; } return reuMuc = reuGoc * c; }
    const coReu = (x, y) => { if (!reuTong) return false; const q = RW / W, d = rx.getImageData(kep(x * q - 5 | 0, 0, RW - 10), kep(y * q - 5 | 0, 0, RH - 10), 10, 10).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 30) return true; return false; };

    function khung(dt) {
      t += dt; nuocOpt.calm = calm; if (window.ReefFish) for (const b of ds) tienCa && tienCa.ma === b.ma ? boiTien(b, dt) : boi(b, dt);
      if (R3 && R3.ok()) R3.draw(ds, W, H, {time: t, light: 1, gio: window.ReefGio && ReefGio(), rich: nhe() ? 0 : 1});
      g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H);
      if (tienCa) { const p = tienCa.t, a = em(1.5, 5.4, p) * (1 - em(7.6, 8.6, p)), z = g.createLinearGradient(0, 0, 0, H * .74); z.addColorStop(0, `rgba(255,246,206,${.075 * a})`); z.addColorStop(.5, `rgba(255,242,190,${.04 * a})`); z.addColorStop(1, 'rgba(255,236,170,0)'); g.fillStyle = z; for (let i = 1; i <= 14; i++) { const q = i / 14, r = W * .19 * q, d = W * .52 * q; g.beginPath(); g.moveTo(W / 2 - r, 0); g.lineTo(W / 2 + r, 0); g.lineTo(W / 2 + d, H * .74); g.lineTo(W / 2 - d, H * .74); g.fill(); } }
      for (let i = moi.length; i--;) { const m = moi[i]; m.tre -= dt; if (m.tre > 0) continue; if (!m.roi) { m.roi = 1; opt.roi && opt.roi(m.x / W); } m.y += (m.y < dayTop + 50 ? 120 : 34) * dt; m.x += Math.sin(t * 3 + m.p) * 10 * dt; if (m.y > day() + 30) m.y = day() + 30; if ((m.han -= dt) < 0) { moi.splice(i, 1); m.an && m.an(m.x / W); continue; } const im = opt.mon[m.mon]; if (im && im.complete && im.naturalWidth) { g.save(); g.translate(m.x, m.y); g.rotate(m.p + t * .6); g.drawImage(im, -13, -13, 26, 26); g.restore(); } }
      if (!calm && R() < dt * .9) bot.push({x: 60 + R() * 330, y: H - 90, r: 1.6 + R() * 3, v: 34 + R() * 26, p: R() * 6});
      g.lineWidth = 1; for (let i = bot.length; i--;) { const b = bot[i]; b.y -= b.v * dt; b.x += Math.sin(t * 2.4 + b.p) * 9 * dt; if (b.y < matNuoc() + 26) { bot.splice(i, 1); continue; } g.strokeStyle = 'rgba(214,248,255,.7)'; g.fillStyle = 'rgba(190,240,255,.14)'; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill(); g.stroke(); }
      for (let i = lanh.length; i--;) { const s = lanh[i]; s.t += dt; s.y -= s.v * dt; if (s.t > 1.5) { lanh.splice(i, 1); continue; } g.globalAlpha = Math.sin(s.t / 1.5 * 3.14); g.fillStyle = '#fff3c4'; g.beginPath(); const r = s.s; g.moveTo(s.x, s.y - r * 2.4); g.quadraticCurveTo(s.x, s.y, s.x + r * 2.4, s.y); g.quadraticCurveTo(s.x, s.y, s.x, s.y + r * 2.4); g.quadraticCurveTo(s.x, s.y, s.x - r * 2.4, s.y); g.quadraticCurveTo(s.x, s.y, s.x, s.y - r * 2.4); g.fill(); } g.globalAlpha = 1;
      if (muc > .003) {                                                   // mực nước đang hạ: khoảng không phía trên và mặt nước gợn
        const y = matNuoc(), song = x => y + Math.sin(x * .022 + t * 2.6) * 4 + Math.sin(x * .05 - t * 3.4) * 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); for (let x = W; x >= 0; x -= 15) g.lineTo(x, song(x)); g.closePath(); const z = g.createLinearGradient(0, 0, 0, y); z.addColorStop(0, 'rgba(7,24,30,.97)'); z.addColorStop(1, 'rgba(22,54,58,.9)'); g.fillStyle = z; g.fill();
        g.beginPath(); for (let x = 0; x <= W; x += 15) g[x ? 'lineTo' : 'moveTo'](x, song(x)); g.strokeStyle = 'rgba(214,255,248,.85)'; g.lineWidth = 2.5; g.stroke(); g.strokeStyle = 'rgba(120,226,220,.28)'; g.lineWidth = 11; g.stroke();
      }
      gr.setTransform(1, 0, 0, 1, 0, 0); gr.clearRect(0, 0, cv.reu.width, cv.reu.height); if (reuTong) { gr.globalAlpha = reuMo; gr.imageSmoothingQuality = 'high'; gr.drawImage(rg, 0, 0, cv.reu.width, cv.reu.height); }
    }
    return {co, dat, khung, datReu, lau, conReu, coReu, loe,
      an(a, xong) { let con = a.length; a.forEach((q, i) => { const b = ds.find(b => b.ma === q.ma); moi.push({ma: q.ma, mon: q.mon, x: kep((b ? b.x : W / 2) + (R() - .5) * 120, 50, 400), y: dayTop - 40, p: R() * 6, tre: i * .22, han: 9, an: x => { opt.dop && opt.dop(x); if (!--con && xong) xong(); }}); }); },
      gan(x, y) { let b = null, q = 1; for (const c of ds) { const d = Math.hypot((c.x - x) / (c.px * .5 + 16), (c.y - y) / (c.px * .36 + 20)); if (d < q) { q = d; b = c; } } return b && b.ma; },
      vui(ma) { const b = ds.find(c => c.ma === ma); if (b) { b.joy = 1; b.nhin = 3; loe(b.x, b.y - b.px * .2, 5); } }, ngon(p) { ngon = p; }, nuoc(p) { muc = p; }, reuMo(a) { reuMo = a; },
      sang(n) { for (let i = 0; i < (calm ? 6 : n); i++) lanh.push({x: 30 + R() * 390, y: dayTop + R() * (H - dayTop - dayDuoi), t: -R() * .5, s: 1.6 + R() * 3, v: 8 + R() * 16}); },
      tien(ma, xong) { const b = ds.find(c => c.ma === ma); if (!b || calm) return xong(); const a = Math.atan2(b.y - H * .47, b.x - W / 2); b.z = 1; for (const c of ds) if (c !== b) { c.han = 0; c.z = Math.min(c.z, .6); } tienCa = {ma, t: 0, x: b.x, y: b.y, a, h: 1, cx: b.x, cy: b.y, xong}; moi = moi.filter(m => m.ma !== ma); },
      calm(c) { calm = c; }, get ds() { return ds; }, get moi() { return moi; }, get dangTien() { return !!tienCa; }};
  };
})();
