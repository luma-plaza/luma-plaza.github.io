/* LUMA POKER — hiệu ứng: hạt (canvas), bay chip/bài (Web Animations), rung màn, đèn rọi, dấu ALL-IN, màn tay hiếm.
 * Mọi tọa độ theo khung thiết kế 450×900 của #stage.
 */
(function () {
  'use strict';
  const FX = window.FX = {};
  let cv, cx, parts = [], raf = 0, stage, truoc = 0;
  const calm = () => document.body.classList.contains('calm');
  FX.wait = ms => new Promise(r => setTimeout(r, ms));

  FX.init = function (st) {
    stage = st; cv = document.getElementById('fx'); cv.width = 450 * 2; cv.height = 900 * 2; cx = cv.getContext('2d'); cx.scale(2, 2);
  };
  // ---------- hạt ----------
  // đốm sáng vẽ sẵn theo màu (khỏi dựng gradient cho từng hạt mỗi khung hình)
  const dom = {};
  function domSang(c) {
    if (dom[c]) return dom[c]; const k = document.createElement('canvas'); k.width = k.height = 48; const x = k.getContext('2d'), gr = x.createRadialGradient(24, 24, 0, 24, 24, 24);
    gr.addColorStop(0, c); gr.addColorStop(.3, c + '88'); gr.addColorStop(1, c + '00'); x.fillStyle = gr; x.fillRect(0, 0, 48, 48); return dom[c] = k;
  }
  function loop() {
    cx.clearRect(0, 0, 450, 900);
    // bước theo thời gian thật: màn 120 Hz hay máy chậm đều bay cùng tốc độ
    const now = performance.now(), dt = Math.min(.05, truoc ? (now - truoc) / 1000 : 1 / 60); truoc = now;
    parts = parts.filter(p => now - p.t0 < p.life);
    for (const p of parts) {
      const k = (now - p.t0) / p.life, dr = Math.pow(p.drag, dt * 60); if (k < 0) continue;
      p.vx *= dr; p.vy = p.vy * dr + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      const a = Math.min(1, (1 - k) * 1.6);
      cx.save(); cx.globalAlpha = a; cx.translate(p.x, p.y); cx.rotate(p.rot);
      if (p.kind === 'spark') {
        cx.globalCompositeOperation = 'lighter';
        const r = p.size * (1 - k * .5) * 3; cx.drawImage(domSang(p.color), -r, -r, r * 2, r * 2);
      } else if (p.kind === 'ring') { // sóng loang từ cú đập
        cx.globalCompositeOperation = 'lighter'; const e = 1 - Math.pow(1 - k, 3); cx.globalAlpha = (1 - k) * (1 - k) * (p.a || .9);
        cx.strokeStyle = p.color; cx.lineWidth = p.w * (1 - k) + .5; cx.beginPath(); cx.ellipse(0, 0, p.size * e, p.size * e * (p.det || 1), 0, 0, 6.283); cx.stroke();
      } else if (p.kind === 'star') { // lấp lánh: chữ thập sáng, to lên rồi tắt
        cx.globalCompositeOperation = 'lighter'; const r = p.size * Math.sin(k * Math.PI);
        cx.globalAlpha = Math.sin(k * Math.PI) * .9; cx.fillStyle = p.color;
        cx.beginPath(); cx.moveTo(0, -r * 3); cx.lineTo(r * .35, 0); cx.lineTo(0, r * 3); cx.lineTo(-r * .35, 0); cx.closePath(); cx.fill();
        cx.beginPath(); cx.moveTo(-r * 2.2, 0); cx.lineTo(0, r * .3); cx.lineTo(r * 2.2, 0); cx.lineTo(0, -r * .3); cx.closePath(); cx.fill();
        const gr = cx.createRadialGradient(0, 0, 0, 0, 0, r * 1.6); gr.addColorStop(0, '#ffffffcc'); gr.addColorStop(1, '#ffffff00');
        cx.fillStyle = gr; cx.beginPath(); cx.arc(0, 0, r * 1.6, 0, 6.283); cx.fill();
      } else if (p.kind === 'coin') {
        const w = Math.abs(Math.cos(p.rot * 2)) * p.size;
        cx.fillStyle = '#b98e24'; cx.beginPath(); cx.ellipse(0, 0, w + .5, p.size, 0, 0, 6.283); cx.fill();
        cx.fillStyle = '#fbc543'; cx.beginPath(); cx.ellipse(0, 0, w * .8, p.size * .8, 0, 0, 6.283); cx.fill();
      } else { // confetti
        cx.fillStyle = p.color; cx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      }
      cx.restore();
    }
    raf = parts.length ? requestAnimationFrame(loop) : 0; if (!raf) truoc = 0;
  }
  function add(p) { parts.push(p); if (!raf) raf = requestAnimationFrame(loop); }
  const R = (a, b) => a + Math.random() * (b - a);
  FX.burst = function (x, y, o) {
    o = o || {}; const n = calm() ? Math.ceil((o.n || 30) / 3) : (o.n || 30), cols = o.colors || ['#fbc543', '#f8f2ff', '#f99447'];
    for (let i = 0; i < n; i++) {
      const a = R(0, 6.283), sp = R(o.min || 60, o.max || 260);
      add({ kind: o.kind || 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (o.up || 0), g: o.g == null ? 260 : o.g, drag: o.drag || .96,
        size: R(o.s0 || 1.5, o.s1 || 3.5), color: cols[i % cols.length], rot: R(0, 6), vr: R(-8, 8), t0: performance.now(), life: R(o.l0 || 600, o.l1 || 1300) });
    }
  };
  FX.confetti = function (n) {
    const cols = ['#fbc543', '#f65657', '#9c43e5', '#75cb33', '#7ab6f4', '#ffffff'];
    for (let i = 0; i < (calm() ? n / 4 : n); i++) add({ kind: 'conf', x: R(0, 450), y: R(-80, -10), vx: R(-40, 40), vy: R(60, 220), g: 120, drag: .995,
      size: R(6, 11), color: cols[i % cols.length], rot: R(0, 6), vr: R(-10, 10), t0: performance.now(), life: R(2200, 3600) });
  };
  FX.ring = function (x, y, o) { o = o || {}; if (calm()) return; add({ kind: 'ring', x, y, vx: 0, vy: 0, g: 0, drag: 1, size: o.r || 90, w: o.w || 5, a: o.a, det: o.det || 1, color: o.color || '#ffe08a', rot: 0, vr: 0, t0: performance.now() + (o.delay || 0), life: o.life || 560 }); };
  // lấp lánh rải trong một vùng, từng đốm một
  FX.lap = function (x, y, w, h, n) { if (calm()) return; for (let i = 0; i < n; i++) setTimeout(() => add({ kind: 'star', x: x + R(-w, w), y: y + R(-h, h), vx: 0, vy: 0, g: 0, drag: 1, size: R(2.4, 5), color: Math.random() < .5 ? '#ffffff' : '#ffe39a', rot: R(0, .5), vr: 0, t0: performance.now(), life: R(420, 760) }), i * 55); };
  FX.twinkle = function (x, y) {
    add({ kind: 'star', x, y, vx: 0, vy: 0, g: 0, drag: 1, size: R(1.6, 3.4), color: Math.random() < .5 ? '#f8f2ff' : '#fde1a8', rot: R(0, .6), vr: 0, t0: performance.now(), life: R(500, 900) });
  };
  FX.coins = function (x, y, n) { FX.burst(x, y, { kind: 'coin', n: n || 24, min: 120, max: 340, up: 200, g: 620, drag: .985, s0: 5, s1: 8, l0: 900, l1: 1500 }); };

  // ---------- bay ----------
  // Bay một phần tử từ (x0,y0) tới (x1,y1) theo đường cong. Phần tử phải position:absolute, left/top = 0.
  FX.fly = function (el, x0, y0, x1, y1, o) {
    o = o || {}; const dur = o.dur || 420, arc = o.arc == null ? -40 : o.arc, r0 = o.r0 || 0, r1 = o.r1 || 0, s0 = o.s0 || 1, s1 = o.s1 || 1;
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + arc, frames = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10, u = 1 - t, x = u * u * x0 + 2 * u * t * mx + t * t * x1, y = u * u * y0 + 2 * u * t * my + t * t * y1;
      frames.push({ transform: `translate(${x}px,${y}px) rotate(${r0 + (r1 - r0) * t}deg) scale(${s0 + (s1 - s0) * t})` });
    }
    const a = el.animate(frames, { duration: dur, easing: o.ease || 'cubic-bezier(.25,.7,.35,1)', fill: 'forwards' });
    return a.finished.then(() => { el.style.transform = frames[10].transform; a.cancel(); });
  };
  // chip bay: n đồng chip nhỏ từ A tới B, xong thì xóa
  // color: một màu, hoặc mảng [[màu, màu sáng], ...] (mỗi đồng một mệnh giá). o: {gap, dur, max, onLand(k,n)}
  FX.chips = function (x0, y0, x1, y1, n, color, o) {
    o = o || {}; n = Math.max(1, Math.min(calm() ? 2 : (o.max || 8), n || 3)); const ps = [];
    const dist = Math.hypot(x1 - x0, y1 - y0), arc = -Math.min(96, 30 + dist * .2), cols = Array.isArray(color) ? color : [color];
    for (let i = 0; i < n; i++) {
      const c = document.createElement('i'), col = cols[i % cols.length]; c.className = 'c3 flyChip';
      if (Array.isArray(col)) { c.style.setProperty('--cc', col[0]); c.style.setProperty('--cl', col[1]); } else if (col) c.style.setProperty('--cc', col);
      c.style.opacity = 0; stage.appendChild(c);
      ps.push(FX.wait(i * (o.gap || 55)).then(() => { c.style.opacity = 1; if (o.onGo) o.onGo(i, n);
        return FX.fly(c, x0 - 15 + R(-5, 5), y0 - 9 + R(-5, 5), x1 - 15 + R(-8, 8), y1 - 9 + R(-5, 5), { dur: (o.dur || 440) + R(-30, 50), arc: arc - R(0, 22), r0: R(-50, 50), r1: R(-10, 10), s0: 1.2, s1: 1, ease: 'cubic-bezier(.3,.55,.5,1)' }); })
        .then(() => { if (o.onLand) o.onLand(i, n); c.remove(); }));
    }
    return Promise.all(ps);
  };
  // ---------- máy quay ----------
  // Ba thứ cộng vào khung #stage: đẩy gần chậm (cam), cú giật bật lại (dap), rung tắt dần (rung). Đứng yên thì trả khung về CSS, không tốn gì.
  const M = { s: 1, to: 1, nhanh: 3, x: 225, y: 450, p: 0, v: 0, rung: 0, raf: 0, t: 0 };
  function quay(now) {
    const dt = Math.min(.04, M.t ? (now - M.t) / 1000 : 1 / 60); M.t = now;
    M.s += (M.to - M.s) * (1 - Math.exp(-dt * M.nhanh)); M.v += (-M.p * 420 - M.v * 24) * dt; M.p += M.v * dt; M.rung = Math.max(0, M.rung - dt * 1.9);
    if (Math.abs(M.s - M.to) < .0006 && M.to === 1 && Math.abs(M.p) < .0006 && Math.abs(M.v) < .01 && !M.rung) { M.s = 1; M.p = M.v = 0; M.raf = 0; M.t = 0; stage.style.transform = stage.style.willChange = ''; return; }
    const S = Math.max(1, M.s + M.p), sh = stage.offsetHeight, le = Math.max(0, (sh - 900) / 2), r = M.rung * M.rung * 13, k = 1 / S - 1, h = now / 1000;
    const dx = (M.x - 225) * k + r * (Math.sin(h * 71) + Math.sin(h * 113 + 1)) * .5, dy = (M.y + le - sh / 2) * k + r * (Math.sin(h * 83 + 2) + Math.sin(h * 127)) * .5;
    stage.style.transform = `translate(-50%,-50%) scale(calc(var(--k,1)*${S.toFixed(4)})) translate(${dx.toFixed(2)}px,${dy.toFixed(2)}px)`;
    M.raf = requestAnimationFrame(quay);
  }
  const chayQuay = () => { if (!M.raf) { stage.style.willChange = 'transform'; M.raf = requestAnimationFrame(quay); } };
  FX.cam = function (s, x, y, nhanh) { if (calm()) s = 1; if (s === 1 && !M.raf) return; M.to = s; M.nhanh = nhanh || 3; if (x != null) { M.x = x; M.y = y; } chayQuay(); };
  // luc 0–1: giật gần vào điểm (x, y) rồi bật về, kèm rung
  FX.dap = function (luc, x, y) { if (calm()) return; if (x != null && M.to === 1 && M.s < 1.01) { M.x = x; M.y = y; } M.v += luc * 1.15; M.rung = Math.min(1, Math.max(M.rung, luc * .95)); chayQuay(); };
  FX.rung = function (v) { if (calm()) return; M.rung = Math.min(1, Math.max(M.rung, v)); chayQuay(); };
  FX.shake = function () { FX.rung(.8); };
  // viền màn lóe một nhịp: 'vang' thắng, 'do' all-in, 'toi' thua đậm
  FX.vien = function (loai, ms) { const d = document.createElement('div'); d.className = 'vien ' + loai; d.style.animationDuration = (ms || 1100) + 'ms'; stage.appendChild(d); setTimeout(() => d.remove(), ms || 1100); };
  // chùm tia sáng xoay sau người thắng pot lớn
  FX.tia = function (x, y, ms) { if (calm()) return; const d = document.createElement('div'); d.className = 'tia'; d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.animationDuration = (ms || 2400) + 'ms'; const b = document.getElementById('table'); b.insertBefore(d, document.getElementById('seats') || null); setTimeout(() => d.remove(), ms || 2400); };
  FX.spot = function (x, y, on) { const s = document.getElementById('spot'); if (x != null) { s.style.setProperty('--sx', x + 'px'); s.style.setProperty('--sy', y + 'px'); } s.classList.toggle('on', !!on); };
  FX.stamp = function (text, x, y, color) {
    const d = document.createElement('div'); d.className = 'stamp'; d.textContent = text; d.style.left = x + 'px'; d.style.top = y + 'px';
    if (color) d.style.color = color; stage.appendChild(d); setTimeout(() => d.remove(), 1500);
    // chữ dài (tên + bộ bài + số): thu nhỏ cho vừa màn 450, còn dài thì xuống dòng. Đo ở khung hình kế để tính cả bản dịch; chừa 5% cho nhịp phóng cuối
    requestAnimationFrame(() => { const M = 404, w = d.offsetWidth; if (w > M) { const c = Math.max(30, Math.floor(44 * M / w) - 1); d.style.fontSize = c + 'px';
      if (d.offsetWidth > M) Object.assign(d.style, { width: M + 'px', whiteSpace: 'normal', textAlign: 'center', textWrap: 'balance', lineHeight: 1.15 }); }
      const n = Math.min(M, d.offsetWidth) / 2 * 1.05 + 8; d.style.left = Math.max(n, Math.min(450 - n, x)) + 'px'; });
  };
  FX.rare = function (title, sub) {
    const r = document.getElementById('rare'); r.innerHTML = `<div><b>${title}</b><small>${sub || ''}</small></div>`;
    r.classList.remove('on'); void r.offsetWidth; r.classList.add('on');
    FX.burst(225, 430, { n: 80, max: 420, s1: 4.5, l1: 1800 }); FX.confetti(90);
  };
  // đếm số nhảy
  FX.count = function (el, from, to, ms, fmt) {
    const t0 = performance.now(); fmt = fmt || (v => v.toLocaleString('vi-VN'));
    return new Promise(res => { (function step() { const k = Math.min(1, (performance.now() - t0) / ms); const e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(Math.round(from + (to - from) * e)); if (k < 1) requestAnimationFrame(step); else res(); })(); });
  };
})();
