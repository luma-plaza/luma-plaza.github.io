/* LUMA Plaza — chuyển cảnh nối liền hai trang, theo chất liệu từng game.
   LumaScene.go(url, {wait, min})  phủ màn bằng chất liệu rồi mới chuyển trang; trang mới dựng lại đúng lớp phủ đó và mở ra.
   Nước (Swim, Reef) · lá bài (Card) · khối đá quý (Blocks) · sô-cô-la (Bonbon) · cửa vàng (hai sảnh).
   Nạp trong <head>, trước thân trang, để trang mới không bị nháy. Giảm chuyển động: chỉ mờ dần. */
(function () {
  'use strict';
  if (window.top !== window) { window.LumaScene = { go: function (u) { location.href = u; } }; return; }   // bảng Plaza nhúng trong Sảnh 3D
  var KEY = 'lpScene', COVER = 460, OPEN = 620, cv = null, cx = null, W = 0, H = 0, raf = 0, busy = false, seq = 0;
  var BASE = (function () { try { return new URL('../', document.currentScript.src).href; } catch (e) { return '../'; } })();
  var LOGO = { swim: 'swim/img/logo.webp', fish: 'fish/img/logo.webp', poker: 'poker/img/logo.webp', blocks: 'blocks/img/logo.webp', bonbon: 'bonbon/img/logo.webp', plaza: 'img/logo-plaza.webp' };
  var MAT = { swim: 'water', fish: 'water', poker: 'cards', blocks: 'blocks', bonbon: 'candy', plaza: 'doors' };
  function calm() { try { return !!(JSON.parse(localStorage.getItem('lpPrefs') || '{}') || {}).calm || matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function where(p) { var m = String(p).match(/\/(swim|fish|poker|blocks|bonbon)\//); return m ? m[1] : 'plaza'; }
  function rnd(i) { var x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }     // cố định theo số thứ tự: hai trang vẽ giống hệt nhau
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function out3(x) { x = 1 - cl(x); return 1 - x * x * x; }
  function io(x) { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }

  /* ---- 5 chất liệu. a: phủ 0→1, b: mở 0→1 (a=1,b=0 là kín màn), t: giây ---- */
  var tiles = {};
  function tile(key, w, h, fn) { var k = key + '|' + w + '|' + h; if (tiles[k]) return tiles[k]; var c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); fn(c.getContext('2d'), c.width, c.height); return (tiles[k] = c); }
  // vẽ nhỏ rồi phóng to: mép tan mềm như ánh sáng thật mà không cần filter blur (Safari cũ không có)
  function soft(key, div, fn) { return tile('soft' + key, W / div, H / div, fn); }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function gold(c, h) { var g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fff0bd'); g.addColorStop(.5, '#f0b949'); g.addColorStop(1, '#a8701a'); return g; }

  var DRAW = {
    water: function (c, a, b, t) {
      var amp = H * .028, top = H + amp * 2 - (H + amp * 4) * io(a), bot = H + amp * 2 - (H + amp * 4) * io(b), x;
      function wave(y0, ph, k) { for (x = 0; x <= W + 12; x += 12) c.lineTo(x, y0 + Math.sin(x / W * 7 * k + ph) * amp + Math.sin(x / W * 13 - ph * 1.3) * amp * .4); }
      function body(off, fill) {
        c.beginPath(); c.moveTo(0, top + off); wave(top + off, t * 5 + off, 1);
        if (b > 0) { for (x = W + 12; x >= 0; x -= 12) c.lineTo(x, bot + off * .6 + Math.sin(x / W * 6 - t * 5) * amp); } else { c.lineTo(W, H); c.lineTo(0, H); }
        c.closePath(); c.fillStyle = fill; c.fill();
      }
      var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1f93ba'); g.addColorStop(.4, '#0b5680'); g.addColorStop(1, '#03182c');
      if (a < 1) body(-amp * 1.6, 'rgba(120,225,240,.35)');
      body(0, g);
      c.save(); c.clip();
      c.globalCompositeOperation = 'lighter';
      for (var i = 0; i < 3; i++) {
        var beam = soft('beam' + i, 26, function (d, w, h) { for (var q = 0; q < 4; q++) { var bx0 = w * (rnd(q + i * 9) * 1.3 - .05), bw = w * (.04 + rnd(q + 50 + i) * .1), lg = d.createLinearGradient(0, 0, 0, h); lg.addColorStop(0, 'rgba(170,235,250,.24)'); lg.addColorStop(.75, 'rgba(120,215,240,0)'); d.fillStyle = lg; d.beginPath(); d.moveTo(bx0, 0); d.lineTo(bx0 + bw, 0); d.lineTo(bx0 + bw * 1.6 - w * .22, h); d.lineTo(bx0 - w * .3, h); d.fill(); } });
        c.globalAlpha = .5 + .5 * Math.sin(t * .9 + i * 2.1); c.drawImage(beam, Math.sin(t * .35 + i) * 26 - 20, 0, W + 60, H);
      }
      c.globalAlpha = 1; var sun = c.createRadialGradient(W * .55, -H * .05, 0, W * .55, -H * .05, H * .55); sun.addColorStop(0, 'rgba(190,240,250,.3)'); sun.addColorStop(1, 'rgba(120,220,245,0)'); c.fillStyle = sun; c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = 'source-over';
      for (i = 0; i < 26; i++) { var r = 2 + rnd(i) * W * .018, bx = W * rnd(i + 40) + Math.sin(t * 2 + i) * 8, by = H * (1.1 - ((rnd(i + 80) + t * (.25 + rnd(i) * .3)) % 1.2)); c.beginPath(); c.arc(bx, by, r, 0, 6.29); c.fillStyle = 'rgba(200,245,255,.10)'; c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(220,250,255,.5)'; c.stroke(); c.beginPath(); c.arc(bx - r * .35, by - r * .35, r * .22, 0, 6.29); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill(); }
      c.restore();
      if (a < 1) { c.beginPath(); wave(top, t * 5, 1); c.lineWidth = 3; c.strokeStyle = 'rgba(235,253,255,.9)'; c.stroke(); }
    },
    cards: function (c, a, b) {
      var n = Math.max(4, Math.round(W / 92)), cw = W / n, ch = cw * 1.42, rows = Math.ceil(H / ch), N = n + rows;
      var back = tile('card', cw, ch, function (d, w, h) {
        d.fillStyle = '#12061c'; d.fillRect(0, 0, w, h); rr(d, 1.5, 1.5, w - 3, h - 3, w * .1);
        var g = d.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#4a1a52'); g.addColorStop(.5, '#2c0f3a'); g.addColorStop(1, '#1a0826'); d.fillStyle = g; d.fill();
        d.strokeStyle = gold(d, h); d.lineWidth = Math.max(1, w * .02); d.stroke(); rr(d, w * .1, w * .1, w * .8, h - w * .2, w * .05); d.globalAlpha = .6; d.lineWidth = 1; d.stroke(); d.globalAlpha = 1;
        d.save(); d.translate(w / 2, h / 2); d.strokeStyle = gold(d, h / 2); d.lineWidth = 1; for (var i = 0; i < 3; i++) { var s = w * (.32 - i * .08); d.beginPath(); d.moveTo(0, -s * 1.35); d.lineTo(s, 0); d.lineTo(0, s * 1.35); d.lineTo(-s, 0); d.closePath(); d.globalAlpha = .9 - i * .2; d.stroke(); }
        d.beginPath(); d.moveTo(0, -w * .09); d.lineTo(w * .065, 0); d.lineTo(0, w * .09); d.lineTo(-w * .065, 0); d.fillStyle = '#f0b949'; d.globalAlpha = 1; d.fill(); d.restore();
      });
      for (var y = 0; y < rows; y++) for (var x = 0; x < n; x++) {
        var d0 = (x + y) / N * .55, k = out3((a - d0) / .45), q = io((b - d0) / .45), s = k * (1 - q); if (s <= .001) continue;
        var px = x * cw + cw / 2, py = y * ch + ch / 2 + (1 - k) * H * .22 - q * H * .12;
        if (s > .999) { c.drawImage(back, x * cw, y * ch, cw + 1, ch + 1); continue; }
        c.save(); c.translate(px, py); c.rotate((1 - k) * -.5 + q * .4); c.scale(Math.max(.02, s), .7 + .3 * s); c.drawImage(back, -cw / 2, -ch / 2, cw + 1, ch + 1); c.restore();
      }
    },
    blocks: function (c, a, b) {
      var n = Math.max(6, Math.round(W / 58)), s = W / n, rows = Math.ceil(H / s) + 1, C = [['#c9a0ff', '#7a3fe0', '#33106e'], ['#8fd0ff', '#2b7fe0', '#0c2f6e'], ['#8ff5d8', '#1fae8c', '#07483c'], ['#ffd98a', '#e09a24', '#6e4006'], ['#ff9fb6', '#d8385e', '#650f28'], ['#b8b0ff', '#4b45c8', '#1a1760']];
      for (var y = 0; y < rows; y++) for (var x = 0; x < n; x++) {
        var up = y / rows, i = y * n + x, k = cl((a - up * .55 - rnd(i) * .1) / .35), q = cl((b - up * .6) / .4); if (k <= 0 || q >= 1) continue;
        var col = Math.floor(rnd(Math.floor(x / 2) * 7 + Math.floor((y + x % 2) / 2) * 13 + 3) * C.length), g = tile('gem' + col, s, s, (function (p) { return function (d, w) {
          var e = w * .16, lg = d.createLinearGradient(0, 0, w, w); lg.addColorStop(0, p[1]); lg.addColorStop(1, p[2]); d.fillStyle = p[2]; d.fillRect(0, 0, w, w); d.fillStyle = lg; d.fillRect(1, 1, w - 2, w - 2);
          d.globalAlpha = .75; d.fillStyle = p[0]; d.beginPath(); d.moveTo(1, 1); d.lineTo(w - 1, 1); d.lineTo(w - e, e); d.lineTo(e, e); d.fill(); d.globalAlpha = .4; d.beginPath(); d.moveTo(1, 1); d.lineTo(e, e); d.lineTo(e, w - e); d.lineTo(1, w - 1); d.fill();
          d.globalAlpha = .3; d.fillStyle = '#fff'; d.beginPath(); d.moveTo(e, e); d.lineTo(w * .62, e); d.lineTo(e, w * .62); d.fill(); }; })(C[col]));
        var e = k * k, py = H - (y + 1) * s - (1 - e) * (H + s);
        if (q <= 0) { c.drawImage(g, x * s, py, s + 1, s + 1); continue; }
        var z = 1 - io(q), m = s * (1 - z) / 2; c.drawImage(g, x * s + m, py + m, s * z, s * z); c.globalAlpha = (1 - q) * .8 * Math.min(1, q * 5); c.fillStyle = '#fff3c4'; c.fillRect(x * s + m, py + m, s * z, s * z); c.globalAlpha = 1;
      }
    },
    candy: function (c, a, b, t) {
      var n = 7, lw = W / n, x, i, g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#6b3420'); g.addColorStop(.5, '#4a1f12'); g.addColorStop(1, '#2a0f08');
      function edge(p, up) { var ys = []; for (i = 0; i <= n; i++) ys.push((H * 1.35) * io(p) - H * .3 * rnd(i + (up ? 30 : 5)) * (1 - p * .5) - 2); return ys; }
      var lo = edge(a, false), hi = b > 0 ? edge(b, true) : null;
      c.beginPath(); c.moveTo(0, hi ? hi[0] : -4);
      if (hi) for (i = 0; i < n; i++) c.bezierCurveTo((i + .5) * lw, hi[i], (i + .5) * lw, hi[i + 1], (i + 1) * lw, hi[i + 1]); else c.lineTo(W, -4);
      c.lineTo(W, a < 1 ? lo[n] : H + 4);
      if (a < 1) for (i = n - 1; i >= 0; i--) { var my = Math.max(lo[i], lo[i + 1]) + lw * .5 * Math.min(1, a * 4); c.bezierCurveTo((i + .95) * lw, my, (i + .05) * lw, my, i * lw, lo[i]); } else c.lineTo(0, H + 4);
      c.closePath(); c.fillStyle = g; c.fill(); c.save(); c.clip();
      // nếp sô-cô-la chảy: dải sáng tối mềm, bóng như lụa
      c.drawImage(soft('choc', 5, function (d, w, h) {
        var im = d.createImageData(w, h), px = im.data, K = [[26, 9, 5], [74, 32, 18], [122, 62, 36], [232, 176, 132]];
        for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
          var X = x / w, Y = y / w, wp = X + .09 * Math.sin(Y * 2.6 + X * 2) + .05 * Math.sin(Y * 5.1 + 1.7);
          var v = .5 + .32 * Math.sin(wp * 15 + Math.sin(Y * 1.7) * 1.6) + .18 * Math.sin(wp * 31 + Y * 1.3), sp = Math.pow(Math.max(0, v), 9) * .55 * (.5 + .5 * Math.sin(Y * 2.1 + X * 6));
          var A = v < .5 ? 0 : 1, u = v < .5 ? v * 2 : v * 2 - 1, o = (y * w + x) * 4;
          for (var n = 0; n < 3; n++) { var q = K[A][n] + (K[A + 1][n] - K[A][n]) * Math.min(1, u); px[o + n] = q + (K[3][n] - q) * sp; } px[o + 3] = 255;
        }
        d.putImageData(im, 0, 0);
      }), 0, 0, W, H);
      for (i = 0; i < 60; i++) { var fx = W * rnd(i), fy = H * rnd(i + 60), fz = .8 + rnd(i + 5) * 2.4, tw = .35 + .65 * Math.abs(Math.sin(t * 2 + i)); c.globalAlpha = tw; c.fillStyle = i % 4 ? '#f0b949' : '#fff0c4'; c.beginPath(); c.moveTo(fx, fy - fz * 1.5); c.lineTo(fx + fz, fy); c.lineTo(fx, fy + fz * 1.5); c.lineTo(fx - fz, fy); c.fill(); }
      c.globalAlpha = 1;
      c.restore();
      if (a < 1) { c.lineWidth = 3; c.strokeStyle = 'rgba(255,214,170,.35)'; c.beginPath(); c.moveTo(W, lo[n]); for (i = n - 1; i >= 0; i--) { my = Math.max(lo[i], lo[i + 1]) + lw * .5 * Math.min(1, a * 4); c.bezierCurveTo((i + .95) * lw, my - 4, (i + .05) * lw, my - 4, i * lw, lo[i]); } c.stroke(); }
    },
    doors: function (c, a, b) {
      var half = W / 2, p = io(a) * (1 - io(b)), sh = half * (1 - p), leaf = tile('door', half, H, function (d, w, h) {
        var g = d.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#0b0a20'); g.addColorStop(.7, '#1c1538'); g.addColorStop(1, '#2a1d4a'); d.fillStyle = g; d.fillRect(0, 0, w, h);
        d.strokeStyle = gold(d, h); d.lineWidth = 2; d.strokeRect(w * .1, w * .1, w * .82, h - w * .2); d.globalAlpha = .55; d.lineWidth = 1; d.strokeRect(w * .15, w * .15, w * .72, h - w * .3);
        for (var i = 0; i < 9; i++) { d.beginPath(); d.arc(w, h / 2, w * (.2 + i * .1), Math.PI * .5, Math.PI * 1.5); d.globalAlpha = .5 - i * .045; d.stroke(); }
        d.globalAlpha = .35; for (i = 0; i < 7; i++) { var an = Math.PI * (.62 + i * .127); d.beginPath(); d.moveTo(w + Math.cos(an) * w * .2, h / 2 + Math.sin(an) * w * .2); d.lineTo(w + Math.cos(an) * w, h / 2 + Math.sin(an) * w); d.stroke(); }
        d.globalAlpha = 1; d.fillStyle = gold(d, h); d.fillRect(w - 3, 0, 3, h);
      });
      if (p <= 0) return;
      c.drawImage(leaf, -sh, 0, half + 1, H); c.save(); c.translate(W + sh, 0); c.scale(-1, 1); c.drawImage(leaf, 0, 0, half + 1, H); c.restore();
      if (p > .97) { c.globalAlpha = (p - .97) / .03 * .55; var g = c.createRadialGradient(half, H / 2, 0, half, H / 2, half); g.addColorStop(0, 'rgba(255,226,150,.8)'); g.addColorStop(1, 'rgba(255,226,150,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    }
  };

  var logo = null, logoOn = 0;
  function loadLogo(to) { logo = new Image(); logoOn = 0; logo.src = BASE + (LOGO[to] || LOGO.plaza); }
  function mount() {
    if (!cv) { cv = document.createElement('canvas'); cv.id = 'lpSceneCv'; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:2147483000;pointer-events:auto;touch-action:none'; cx = cv.getContext('2d'); }
    var d = window.LumaGfx ? LumaGfx.dpr(1.5) : Math.min(1.5, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = Math.round(W * d); cv.height = Math.round(H * d); cx.setTransform(d, 0, 0, d, 0, 0); tiles = {};
    if (!cv.isConnected) document.documentElement.appendChild(cv);
  }
  function unmount() { cancelAnimationFrame(raf); if (cv) cv.remove(); busy = false; }
  function paint(k, a, b, t) {
    cx.clearRect(0, 0, W, H);
    if (calm()) { cx.globalAlpha = a * (1 - b); cx.fillStyle = { water: '#0a4a70', cards: '#1c0a28', blocks: '#1b1440', candy: '#3a180e', doors: '#120e28' }[k]; cx.fillRect(0, 0, W, H); cx.globalAlpha = 1; }
    else DRAW[k](cx, a, b, t);
    if (logo && logo.complete && logo.naturalWidth) {
      logoOn = Math.min(1, logoOn + .12); var al = cl((a - .7) / .3) * (1 - cl(b / .3)) * logoOn;
      if (al > 0) { var w = Math.min(W * .62, 300), h = w * logo.naturalHeight / logo.naturalWidth, z = 1 + b * .25; cx.globalAlpha = al; cx.shadowColor = 'rgba(0,0,0,.75)'; cx.shadowBlur = 22; cx.drawImage(logo, W / 2 - w * z / 2, H / 2 - h * z / 2, w * z, h * z); cx.shadowBlur = 0; cx.globalAlpha = 1; }
    }
  }
  function T() { return (Date.now() % 600000) / 1000; }                            // cùng một đồng hồ ở hai trang: sóng, bọt không nhảy
  function run(ms, f, done) { var s = performance.now(); (function step(now) { var u = cl(((now || s) - s) / ms); f(u); if (u < 1) raf = requestAnimationFrame(step); else if (done) done(); })(s); }

  function go(url, o) {
    if (busy) return; busy = true; seq++; o = o || {};
    var href = new URL(url, location.href).href, from = where(location.pathname), to = where(new URL(href).pathname), k = MAT[to === 'plaza' ? from : to];
    loadLogo(to); mount(); var t0 = Date.now(), ms = calm() ? 160 : COVER;
    run(ms, function (u) { paint(k, u, 0, T()); }, function () {
      try { sessionStorage.setItem(KEY, JSON.stringify({ k: k, to: to, t: Date.now() })); } catch (e) {}
      (function hold() { paint(k, 1, 0, T()); raf = requestAnimationFrame(hold); })();
      Promise.resolve(o.wait).catch(function () {}).then(function () {
        setTimeout(function () { if (window.LumaBack) LumaBack.go(href); else location.href = href; }, Math.max(0, (o.min || 0) - (Date.now() - t0)));
        setTimeout(function () { if (!busy) return; try { sessionStorage.removeItem(KEY); } catch (e) {} reveal(k); }, 9000);    // không chuyển được trang (mất mạng…): mở lại màn
      });
    });
  }
  function reveal(k) { var my = seq; setTimeout(function () { if (busy && my === seq) unmount(); }, OPEN + 500);      // khung hình bị nghẽn vẫn phải mở màn (nút Back chờ màn mở)
    cancelAnimationFrame(raf); run(calm() ? 200 : OPEN, function (u) { paint(k, 1, u, T()); if (u > .35 && cv) cv.style.pointerEvents = 'none'; }, unmount); }

  // trang mới: dựng lại lớp phủ ngay, mở khi trang tải xong (chậm nhất 2,2 giây)
  var f = null; try { f = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) {}
  if (f && DRAW[f.k] && Date.now() - f.t < 12000) {
    busy = true; loadLogo(f.to); mount(); logoOn = 1;
    (function hold() { paint(f.k, 1, 0, T()); raf = requestAnimationFrame(hold); })();
    var opened = false, open = function () { if (opened) return; opened = true; try { sessionStorage.removeItem(KEY); } catch (e) {} reveal(f.k); };
    addEventListener('load', function () { setTimeout(open, 60); }); setTimeout(open, 2200);
  } else if (f) try { sessionStorage.removeItem(KEY); } catch (e) {}
  addEventListener('pageshow', function (e) { if (e.persisted) { if (window.LumaBack) location.reload(); else unmount(); } });     // lùi về trang còn trong bộ nhớ đệm: tải lại để ví, nhiệm vụ đúng
  addEventListener('resize', function () { if (cv && cv.isConnected) mount(); });

  window.LumaScene = { go: go, get busy() { return busy; }, _paint: function (k, a, b) { mount(); paint(k, a, b, T()); }, _off: unmount };
})();
