/* LUMA World — chuyển cảnh nối liền hai trang, theo chất liệu từng game.
   LumaScene.go(url, {wait, min})  phủ màn bằng chất liệu rồi mới chuyển trang; trang mới dựng lại đúng lớp phủ đó và mở ra.
   LumaScene.prep(url)             dựng sẵn lớp phủ (gọi trước go vài trăm ms để lúc phủ không phải vẽ gì).
   LumaScene.wait(promise)         trang mới gọi lúc nạp mã: khoan mở màn, chờ việc này xong (hình 3D, shader…).
   LumaScene.opened(fn)            chạy fn đúng lúc bắt đầu mở màn (không có lớp phủ thì chạy ngay): dành cho cảnh mở đầu của trang.
   Nước (Swim, Reef) · lá bài (Card) · khối đá quý (Blocks) · sô-cô-la (Bonbon) · nhát chém xẻ đôi mặt đá (Slice) · nước (ROE) · cửa vàng (hai sảnh).

   LUẬT ĐỂ KHÔNG GIẬT: trang mới nạp mã và biên dịch shader làm luồng chính nghẽn 0,3–0,9 giây, nên KHÔNG vẽ lớp phủ bằng requestAnimationFrame.
   Mỗi mảnh vẽ đúng một lần ra canvas, sau đó chỉ chạy transform/opacity bằng element.animate (bộ ghép hình lo, luồng chính nghẽn vẫn mượt).
   Chỉ mở màn khi trang đã tải, mọi wait đã xong và khung hình đã đều. Đo: node tools/do-chuyen.js.
   Nạp trong <head>, trước thân trang, để trang mới không bị nháy. Giảm chuyển động: chỉ mờ dần. */
(function () {
  'use strict';
  if (window.top !== window) { window.LumaScene = { go: function (u) { location.href = u; }, prep: function () {}, wait: function () {}, opened: function (f) { f(); } }; return; }   // bảng Plaza nhúng trong Sảnh 3D
  var KEY = 'lpScene', COVER = 520, OPEN = 720, root = document.documentElement, W = 0, H = 0, D = 1, cur = null, ready = null, busy = false, seq = 0, phong = 0;
  var BASE = (function () { try { return new URL('../', document.currentScript.src).href; } catch (e) { return '../'; } })();
  var LOGO = { swim: 'swim/img/logo.webp', fish: 'fish/img/logo.webp', poker: 'img/logo.webp', blocks: 'blocks/img/logo.webp', bonbon: 'bonbon/img/logo.webp', slice: 'slice/img/logo.webp', roe: 'roe/img/logo.webp', plaza: 'img/logo-world.webp' };
  var MAT = { swim: 'water', fish: 'water', poker: 'cards', blocks: 'blocks', bonbon: 'candy', slice: 'chem', roe: 'water', plaza: 'doors' };
  var NEN = { water: '#0a4a70', cards: '#1c0a28', blocks: '#1b1440', candy: '#3a180e', chem: '#160d08', doors: '#120e28' };
  function hoangHon() { return !!getComputedStyle(document.documentElement).getPropertyValue('--hh-man'); }      // World nạp kit/hoang-hon.css: cửa chuyển cảnh theo tông hoàng hôn; Card giữ màu đêm
  function nenCua(k) { return k === 'doors' && hoangHon() ? '#8f5a98' : NEN[k]; }
  var IO = 'cubic-bezier(.65,0,.35,1)', RA = 'cubic-bezier(.22,1,.36,1)', VAO = 'cubic-bezier(.5,0,.75,.4)';
  function calm() { try { return !!(JSON.parse(localStorage.getItem('lpPrefs') || '{}') || {}).calm || matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function where(p) { var m = String(p).match(/\/(swim|fish|poker|blocks|bonbon|slice|roe)\//); return m ? m[1] : 'plaza'; }
  function rnd(i) { var x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }     // cố định theo số thứ tự: hai trang vẽ giống hệt nhau
  function mark(n) { try { performance.mark(n); } catch (e) {} }

  /* ---- mảnh: một canvas vẽ sẵn, đặt tại x,y, cỡ w×h (px màn hình); q: độ nét ---- */
  // vẽ mảnh bằng CPU (willReadFrequently): vẽ bằng GPU thì lần đầu phải biên dịch shader nét/chuyển màu, khựng ~0,2 giây ngay lúc bấm
  function but(c) { return c.getContext('2d', { willReadFrequently: true }); }
  function box(w, h, x, y, clip) { var d = document.createElement('div'); d.style.cssText = 'position:absolute;left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;' + (clip ? 'overflow:hidden;' : ''); return d; }
  function piece(w, h, x, y, q, fn) {
    var c = document.createElement('canvas'), d; c.width = Math.max(1, Math.round(w * q)); c.height = Math.max(1, Math.round(h * q));
    c.style.cssText = 'position:absolute;left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;will-change:transform,opacity';
    d = but(c); d.scale(c.width / w, c.height / h); fn(d, w, h); return c;
  }
  function copy(c, x, y) { var n = c.cloneNode(false); n.style.left = x + 'px'; n.style.top = y + 'px'; but(n).drawImage(c, 0, 0); return n; }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function gold(c, h) { var g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fff0bd'); g.addColorStop(.5, '#f0b949'); g.addColorStop(1, '#a8701a'); return g; }

  /* ---- 6 chất liệu. add(el, từ, tới, {i: [trễ, dài] lúc phủ, o: [trễ, dài] lúc mở (phần 0→1), ei, eo}); loop(el, khung, ms, đi-về) ---- */
  var DRAW = {
    water: function (b, add, loop) {
      var amp = Math.round(H * .028), m = amp * 3, L = Math.round(W * .9), full = H + m * 2, g = box(W, full, 0, -m), i;
      function wave(c, y0, w, rev) { for (var j = 0, n = Math.ceil(w / 10); j <= n; j++) { var x = (rev ? n - j : j) * 10, u = x / L * 6.2832; c.lineTo(x, y0 + Math.sin(u) * amp + Math.sin(u * 2 + 1) * amp * .4); } }
      var foam = piece(W + L, m * 3, 0, -amp * 1.6, 1, function (c, w, h) { c.beginPath(); c.moveTo(0, h); wave(c, m * .6, w); c.lineTo(w, h); c.closePath(); var f = c.createLinearGradient(0, 0, 0, h); f.addColorStop(0, 'rgba(140,232,245,.5)'); f.addColorStop(1, 'rgba(120,225,240,0)'); c.fillStyle = f; c.fill(); });
      var body = piece(W + L, full, 0, 0, 1, function (c, w, h) {
        c.beginPath(); c.moveTo(0, m * .6); wave(c, m * .6, w); wave(c, h - m * .6, w, true); c.closePath();
        var f = c.createLinearGradient(0, m, 0, h - m); f.addColorStop(0, '#1f93ba'); f.addColorStop(.4, '#0b5680'); f.addColorStop(1, '#03182c'); c.fillStyle = f; c.fill();
        c.beginPath(); wave(c, m * .6, w); c.lineWidth = 3; c.strokeStyle = 'rgba(235,253,255,.9)'; c.stroke();
      });
      g.appendChild(foam); g.appendChild(body); loop(foam, [{ transform: 'translateX(' + -L + 'px)' }, { transform: 'none' }], 2600); loop(body, [{ transform: 'none' }, { transform: 'translateX(' + -L + 'px)' }], 3400);
      for (i = 0; i < 2; i++) (function (i) {                 // tia nắng: vẽ nhỏ rồi phóng to cho mép tan mềm
        var beam = piece(W + 80, H, -40, m, 1 / 20, function (c, w, h) { for (var q = 0; q < 5; q++) { var x0 = w * (rnd(q + i * 9) * 1.3 - .05), bw = w * (.04 + rnd(q + 50 + i) * .1), lg = c.createLinearGradient(0, 0, 0, h); lg.addColorStop(0, 'rgba(170,235,250,0)'); lg.addColorStop(.16, 'rgba(170,235,250,.32)'); lg.addColorStop(.75, 'rgba(120,215,240,0)'); c.fillStyle = lg; c.beginPath(); c.moveTo(x0, 0); c.lineTo(x0 + bw, 0); c.lineTo(x0 + bw * 1.6 - w * .22, h); c.lineTo(x0 - w * .3, h); c.fill(); } });
        g.appendChild(beam); loop(beam, i ? [{ opacity: .25, transform: 'translateX(14px)' }, { opacity: 1, transform: 'translateX(-14px)' }] : [{ opacity: 1, transform: 'translateX(-14px)' }, { opacity: .25, transform: 'translateX(14px)' }], 2600, true);
      })(i);
      var clip = box(W, H, 0, m, true), bub = piece(W, H * 2, 0, 0, Math.min(D, 1.25), function (c) {
        for (var i = 0; i < 26; i++) for (var k = 0; k < 2; k++) { var r = 2 + rnd(i) * W * .018, x = W * rnd(i + 40), y = r + 2 + (H - 2 * r - 4) * rnd(i + 80) + k * H; c.beginPath(); c.arc(x, y, r, 0, 6.29); c.fillStyle = 'rgba(200,245,255,.10)'; c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(220,250,255,.5)'; c.stroke(); c.beginPath(); c.arc(x - r * .35, y - r * .35, r * .22, 0, 6.29); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill(); }
      });
      clip.appendChild(bub); g.appendChild(clip); loop(bub, [{ transform: 'none' }, { transform: 'translateY(' + -H + 'px)' }], 5200);
      b.appendChild(g); add(g, { transform: 'translateY(' + (H + m * 2) + 'px)' }, { transform: 'translateY(' + -(H + m * 2) + 'px)' }, { ei: IO, eo: IO });
    },
    cards: function (b, add) {
      var n = Math.max(4, Math.round(W / 92)), cw = Math.ceil(W / n), ch = Math.ceil(cw * 1.42), rows = Math.ceil(H / ch), N = n + rows - 2;
      var back = piece(cw + 1, ch + 1, 0, 0, D, function (d, w, h) {
        d.fillStyle = '#12061c'; d.fillRect(0, 0, w, h); rr(d, 1.5, 1.5, w - 3, h - 3, w * .1);
        var g = d.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#4a1a52'); g.addColorStop(.5, '#2c0f3a'); g.addColorStop(1, '#1a0826'); d.fillStyle = g; d.fill();
        d.strokeStyle = gold(d, h); d.lineWidth = Math.max(1, w * .02); d.stroke(); rr(d, w * .1, w * .1, w * .8, h - w * .2, w * .05); d.globalAlpha = .6; d.lineWidth = 1; d.stroke(); d.globalAlpha = 1;
        d.save(); d.translate(w / 2, h / 2); d.strokeStyle = gold(d, h / 2); d.lineWidth = 1; for (var i = 0; i < 3; i++) { var s = w * (.32 - i * .08); d.beginPath(); d.moveTo(0, -s * 1.35); d.lineTo(s, 0); d.lineTo(0, s * 1.35); d.lineTo(-s, 0); d.closePath(); d.globalAlpha = .9 - i * .2; d.stroke(); }
        d.beginPath(); d.moveTo(0, -w * .09); d.lineTo(w * .065, 0); d.lineTo(0, w * .09); d.lineTo(-w * .065, 0); d.fillStyle = '#f0b949'; d.globalAlpha = 1; d.fill(); d.restore();
      });
      for (var y = 0; y < rows; y++) for (var x = 0; x < n; x++) {
        var c = copy(back, x * cw, y * ch), d0 = (x + y) / N * .55; b.appendChild(c);
        add(c, { opacity: 0, transform: 'translateY(' + H * .22 + 'px) rotate(-28deg) scale(.05,.7)' }, { opacity: 0, transform: 'translateY(' + -H * .12 + 'px) rotate(22deg) scale(.05,.7)' }, { i: [d0, .45], o: [d0, .45], ei: RA, eo: IO });
      }
    },
    blocks: function (b, add) {                               // từng cụm 2×2 viên: đủ dáng xếp hình mà chỉ khoảng 32 mảnh
      var n = Math.max(6, Math.round(W / 58)), s = Math.ceil(W / n), cum = Math.ceil(n / 2), hang = Math.ceil(H / s / 2), C = [['#c9a0ff', '#7a3fe0', '#33106e'], ['#8fd0ff', '#2b7fe0', '#0c2f6e'], ['#8ff5d8', '#1fae8c', '#07483c'], ['#ffd98a', '#e09a24', '#6e4006'], ['#ff9fb6', '#d8385e', '#650f28'], ['#b8b0ff', '#4b45c8', '#1a1760']];
      function gem(d, p, w) {
        var e = w * .16, lg = d.createLinearGradient(0, 0, w, w); lg.addColorStop(0, p[1]); lg.addColorStop(1, p[2]); d.globalAlpha = 1; d.fillStyle = p[2]; d.fillRect(0, 0, w + 1, w + 1); d.fillStyle = lg; d.fillRect(1, 1, w - 2, w - 2);
        d.globalAlpha = .75; d.fillStyle = p[0]; d.beginPath(); d.moveTo(1, 1); d.lineTo(w - 1, 1); d.lineTo(w - e, e); d.lineTo(e, e); d.fill(); d.globalAlpha = .4; d.beginPath(); d.moveTo(1, 1); d.lineTo(e, e); d.lineTo(e, w - e); d.lineTo(1, w - 1); d.fill();
        d.globalAlpha = .3; d.fillStyle = '#fff'; d.beginPath(); d.moveTo(e, e); d.lineTo(w * .62, e); d.lineTo(e, w * .62); d.fill();
      }
      for (var y = 0; y < hang; y++) for (var x = 0; x < cum; x++) (function (x, y) {
        var c = piece(s * 2 + 1, s * 2 + 1, x * s * 2, H - (y + 1) * s * 2, D, function (d) {
          for (var i = 0; i < 4; i++) { var gx = x * 2 + i % 2, gy = y * 2 + (i < 2 ? 1 : 0); d.save(); d.translate(i % 2 * s, (i >> 1) * s); gem(d, C[Math.floor(rnd(Math.floor(gx / 2) * 7 + Math.floor((gy + gx % 2) / 2) * 13 + 3) * C.length)], s); d.restore(); }
        }), up = y / hang; b.appendChild(c);
        add(c, { transform: 'translateY(' + -(H + s * 2) + 'px)' }, { transform: 'scale(0)', opacity: .4 }, { i: [up * .52 + rnd(y * cum + x) * .1, .38], o: [up * .55 + rnd(x * 5 + y) * .06, .39], ei: VAO, eo: IO });
      })(x, y);
    },
    candy: function (b, add, loop) {
      var n = 6, lw = W / n, d1 = Math.round(H * .3), full = H + d1 * 2, i;
      // mép trên và mép dưới đều là giọt chảy xuống: phủ thì mép dưới đi trước, mở thì mép trên trôi nốt
      function choc(lop, fn) {
        return piece(W, full, 0, -d1, Math.min(D, 1.25), function (c) {
          var lo = [], hi = [], i; for (i = 0; i <= n; i++) { hi.push(d1 * (.12 + .5 * rnd(i + 30 + lop * 17))); lo.push(H + d1 + d1 * (.12 + .5 * rnd(i + 5 + lop * 17))); }
          c.beginPath(); c.moveTo(0, hi[0]); for (i = 0; i < n; i++) c.bezierCurveTo((i + .5) * lw, hi[i], (i + .5) * lw, hi[i + 1], (i + 1) * lw, hi[i + 1]);
          c.lineTo(W, lo[n]); for (i = n - 1; i >= 0; i--) { var my = Math.max(lo[i], lo[i + 1]) + lw * .5; c.bezierCurveTo((i + .95) * lw, my, (i + .05) * lw, my, i * lw, lo[i]); }
          c.closePath(); c.save(); c.clip(); fn(c); c.restore(); c.lineWidth = 3; c.strokeStyle = 'rgba(255,214,170,.35)'; c.stroke();
        });
      }
      var sau = choc(1, function (c) { c.fillStyle = '#2a0f08'; c.fillRect(0, 0, W, full); });
      var truoc = choc(0, function (c) {                        // nếp sô-cô-la chảy: dải sáng tối mềm, bóng như lụa
        var w = Math.ceil(W / 6), h = Math.ceil(full / 6), t = document.createElement('canvas'), d; t.width = w; t.height = h; d = but(t);
        var im = d.createImageData(w, h), px = im.data, K = [[26, 9, 5], [74, 32, 18], [122, 62, 36], [232, 176, 132]];
        for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
          var X = x / w, Y = y / h * 1.6, wp = X + .09 * Math.sin(Y * 2.6 + X * 2) + .05 * Math.sin(Y * 5.1 + 1.7);
          var v = .5 + .32 * Math.sin(wp * 15 + Math.sin(Y * 1.7) * 1.6) + .18 * Math.sin(wp * 31 + Y * 1.3), sp = Math.pow(Math.max(0, v), 9) * .55 * (.5 + .5 * Math.sin(Y * 2.1 + X * 6));
          var A = v < .5 ? 0 : 1, u = v < .5 ? v * 2 : v * 2 - 1, o = (y * w + x) * 4;
          for (var k = 0; k < 3; k++) { var q = K[A][k] + (K[A + 1][k] - K[A][k]) * Math.min(1, u); px[o + k] = q + (K[3][k] - q) * sp; } px[o + 3] = 255;
        }
        d.putImageData(im, 0, 0); c.drawImage(t, 0, 0, W, full);
      });
      var g = box(W, H, 0, 0); g.appendChild(truoc);
      for (i = 0; i < 2; i++) (function (k) {
        var s = piece(W, H, 0, 0, D, function (c) { for (var i = k; i < 60; i += 2) { var fx = W * rnd(i), fy = H * rnd(i + 60), z = .8 + rnd(i + 5) * 2.4; c.fillStyle = i % 4 ? '#f0b949' : '#fff0c4'; c.beginPath(); c.moveTo(fx, fy - z * 1.5); c.lineTo(fx + z, fy); c.lineTo(fx, fy + z * 1.5); c.lineTo(fx - z, fy); c.fill(); } });
        g.appendChild(s); loop(s, k ? [{ opacity: .3 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: .3 }], 1100, true);
      })(i);
      var up = { transform: 'translateY(' + -(H + d1 * 2) + 'px)' }, dn = { transform: 'translateY(' + (H + d1 * 2) + 'px)' };
      b.appendChild(sau); b.appendChild(g); add(sau, up, dn, { i: [0, .88], o: [.12, .88], ei: IO, eo: IO }); add(g, up, dn, { i: [.12, .88], o: [0, .88], ei: IO, eo: IO });
    },
    chem: function (b, add) {                                  // hai nửa mặt đá khép lại theo đường chéo, lưỡi vàng rạch dọc mép; lúc mở thì bị xẻ đôi, trượt ra hai phía
      var y0 = H * .62, y1 = H * .38, dai = Math.hypot(W, y0 - y1), goc = Math.atan2(y1 - y0, W), di = y0 + 24, MAU = ['#ff9a2a', '#e8344a', '#ffd35e', '#a8d84a'], i;
      function nua(tren) {
        return piece(W, H, 0, 0, Math.min(D, 1.25), function (c) {
          c.beginPath(); if (tren) { c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, y1 + 1); c.lineTo(0, y0 + 1); } else { c.moveTo(0, y0); c.lineTo(W, y1); c.lineTo(W, H); c.lineTo(0, H); } c.closePath(); c.clip();
          var g = c.createRadialGradient(W * .5, H * .5, 0, W * .5, H * .5, H * .62); g.addColorStop(0, '#4a2a12'); g.addColorStop(.45, '#24140b'); g.addColorStop(1, '#0c0705'); c.fillStyle = g; c.fillRect(0, 0, W, H);
          c.strokeStyle = 'rgba(214,160,80,.16)'; c.lineWidth = 1; for (var v = 0; v < 7; v++) { var x = W * rnd(v + 2), y = H * rnd(v + 22); c.beginPath(); c.moveTo(x, y); for (var k = 0; k < 14; k++) { x += (rnd(v * 20 + k) - .35) * W * .13; y += (rnd(v * 31 + k + 7) - .45) * W * .13; c.lineTo(x, y); } c.stroke(); }
          for (i = 0; i < 54; i++) {                          // nước quả bắn dọc hai bên đường chém
            var u = rnd(i + 3), xa = Math.pow(rnd(i + 60), 2.2) * W * .5 * (tren ? -1 : 1), px = u * W, py = y0 + (y1 - y0) * u + xa, r = W * (.004 + .02 * Math.pow(rnd(i + 90), 3)); c.globalAlpha = .85; c.fillStyle = MAU[i % 4];
            c.beginPath(); c.ellipse(px, py, r, r * (1 + rnd(i) * .8), goc, 0, 6.29); c.fill(); c.globalAlpha = .5; c.fillStyle = '#fff'; c.beginPath(); c.arc(px - r * .3, py - r * .35, r * .24, 0, 6.29); c.fill();
          }
          c.globalAlpha = 1; c.beginPath(); c.moveTo(0, y0); c.lineTo(W, y1); c.lineWidth = 7; c.strokeStyle = '#d99a35'; c.stroke(); c.lineWidth = 2.5; c.strokeStyle = '#fff0bd'; c.stroke();
        });
      }
      var tr = nua(true), du = nua(false), xa1 = { transform: 'translate(' + -W * .16 + 'px,' + -di + 'px)' }, xa2 = { transform: 'translate(' + W * .16 + 'px,' + di + 'px)' };
      b.appendChild(tr); b.appendChild(du); add(tr, xa1, xa1, { i: [0, .82], o: [.14, .86], ei: IO, eo: IO }); add(du, xa2, xa2, { i: [0, .82], o: [.14, .86], ei: IO, eo: IO });
      var truc = box(dai, 60, W / 2 - dai / 2, H / 2 - 30), luoi = piece(dai, 60, 0, 0, 1, function (c, w, h) {
        var g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,190,80,0)'); g.addColorStop(.5, 'rgba(255,226,150,.85)'); g.addColorStop(1, 'rgba(255,190,80,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, h / 2); c.quadraticCurveTo(w / 2, -h * .25, w, h / 2); c.quadraticCurveTo(w / 2, h * 1.25, 0, h / 2); c.fill();
        c.fillStyle = '#fffbe8'; c.beginPath(); c.moveTo(0, h / 2); c.quadraticCurveTo(w / 2, h * .4, w, h / 2); c.quadraticCurveTo(w / 2, h * .6, 0, h / 2); c.fill();
      }); luoi.style.transformOrigin = '0 50%'; truc.style.transform = 'rotate(' + goc + 'rad)'; truc.appendChild(luoi); b.appendChild(truc);
      add(luoi, { transform: 'scaleX(0)' }, { opacity: 0, transform: 'scaleX(1.02) scaleY(2.4)' }, { i: [.62, .38], o: [0, .4], ei: RA, eo: RA });
    },
    doors: function (b, add) {
      var half = Math.ceil(W / 2), leaf = piece(half + 1, H, 0, 0, D, function (d, w, h) {
        var g = d.createLinearGradient(0, 0, w, 0); var hh = hoangHon(); g.addColorStop(0, hh ? '#6f4f9c' : '#0b0a20'); g.addColorStop(.7, hh ? '#a85f96' : '#1c1538'); g.addColorStop(1, hh ? '#c9788e' : '#2a1d4a'); d.fillStyle = g; d.fillRect(0, 0, w, h);
        d.strokeStyle = gold(d, h); d.lineWidth = 2; d.strokeRect(w * .1, w * .1, w * .82, h - w * .2); d.globalAlpha = .55; d.lineWidth = 1; d.strokeRect(w * .15, w * .15, w * .72, h - w * .3);
        for (var i = 0; i < 9; i++) { d.beginPath(); d.arc(w, h / 2, w * (.2 + i * .1), Math.PI * .5, Math.PI * 1.5); d.globalAlpha = .5 - i * .045; d.stroke(); }
        d.globalAlpha = .35; for (i = 0; i < 7; i++) { var an = Math.PI * (.62 + i * .127); d.beginPath(); d.moveTo(w + Math.cos(an) * w * .2, h / 2 + Math.sin(an) * w * .2); d.lineTo(w + Math.cos(an) * w, h / 2 + Math.sin(an) * w); d.stroke(); }
        d.globalAlpha = 1; d.fillStyle = gold(d, h); d.fillRect(w - 3, 0, 3, h);
      }), phai = box(half + 1, H, W - half - 1, 0), l2 = copy(leaf, 0, 0); l2.style.transform = 'scaleX(-1)'; phai.appendChild(l2); b.appendChild(leaf); b.appendChild(phai);
      var a = { transform: 'translateX(' + -(half + 4) + 'px)' }, c = { transform: 'translateX(' + (half + 4) + 'px)' }; add(leaf, a, a, { ei: IO, eo: IO }); add(phai, c, c, { ei: IO, eo: IO });
      var q = piece(W, W, 0, (H - W) / 2, 1 / 6, function (d, w) { var g = d.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,226,150,.45)'); g.addColorStop(1, 'rgba(255,226,150,0)'); d.fillStyle = g; d.fillRect(0, 0, w, w); });
      b.appendChild(q); add(q, { opacity: 0 }, { opacity: 0 }, { i: [.8, .2], o: [0, .15] });
    }
  };

  /* ---- một lớp phủ dựng xong: el, danh sách chuyển động vào/ra, vòng lặp ---- */
  function build(k, to) {
    var still = calm(), el = document.createElement('div'), S = { el: el, k: k, to: to, w: innerWidth, h: innerHeight, still: still, parts: [], loops: [], anims: [] };
    W = S.w; H = S.h; D = window.LumaGfx ? LumaGfx.dpr(1.5) : Math.min(1.5, devicePixelRatio || 1);
    el.id = 'lpSceneCv'; el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;overflow:hidden;contain:strict;z-index:2147483000;pointer-events:auto;touch-action:none';
    function add(e, f, t, o) { o = o || {}; S.parts.push({ el: e, f: f, t: t, i: o.i || [0, 1], o: o.o || [0, 1], ei: o.ei || 'linear', eo: o.eo || 'linear' }); }
    if (still) { var m = box(W, H, 0, 0); m.style.width = m.style.height = '100%'; m.style.background = nenCua(k); el.appendChild(m); add(m, { opacity: 0 }, { opacity: 0 }); }
    else DRAW[k](el, add, function (e, kf, ms, alt) { S.loops.push([e, kf, ms, alt]); });
    var lw = Math.min(W * .62, 300), lg = box(lw + 60, lw + 60, (W - lw - 60) / 2, (H - lw - 60) / 2), im = new Image(), lin = box(lw + 60, lw + 60, 0, 0); lg.appendChild(lin); if (!still) S.loops.push([lin, [{ transform: 'scale(1)' }, { transform: 'scale(1.035)' }], 1300, true]);      // logo thở nhẹ: đang chờ mà màn không chết cứng
    lg.style.willChange = 'transform,opacity'; el.appendChild(lg);
    im.onload = function () { var h = lw * im.naturalHeight / im.naturalWidth; lin.appendChild(piece(lw + 60, h + 60, 0, (lw - h) / 2, Math.min(2, devicePixelRatio || 1), function (c) { c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = 44; c.drawImage(im, 30, 30, lw, h); })); };
    im.src = BASE + (LOGO[to] || LOGO.plaza);
    add(lg, { opacity: 0, transform: 'scale(.94)' }, { opacity: 0, transform: 'scale(1.14)' }, { i: [.76, .3], o: [0, .34], ei: RA, eo: 'ease-in' });
    return S;
  }
  function zero(f) { var o = {}; if ('transform' in f) o.transform = 'none'; if ('opacity' in f) o.opacity = 1; return o; }
  function play(S, out) {                                                          // trả lời hứa: xong cả lượt
    var ms = S.still ? (out ? 200 : 160) : out ? OPEN : COVER, old = S.anims;
    S.anims = S.parts.map(function (p) { var z = zero(p.f), r = out ? p.o : p.i; return p.el.animate(out ? [zero(p.t), p.t] : [p.f, z], { duration: r[1] * ms, delay: r[0] * ms, easing: out ? p.eo : p.ei, fill: 'both' }); });
    old.forEach(function (a) { a.cancel(); });
    return Promise.race([Promise.all(S.anims.map(function (a) { return a.finished; })).catch(function () {}), new Promise(function (r) { setTimeout(r, ms + 700); })]);
  }
  function mount(S) {
    if (cur && cur !== S) cur.el.remove(); cur = S; root.appendChild(S.el);
    S.loops.forEach(function (l) { var a = l[0].animate(l[1], { duration: l[2], iterations: Infinity, direction: l[3] ? 'alternate' : 'normal', easing: l[3] ? 'ease-in-out' : 'linear' }); try { a.startTime = document.timeline.currentTime - Date.now() % (l[2] * 2); } catch (e) {} });    // cùng một đồng hồ ở hai trang: sóng, bọt không nhảy
  }
  function unmount() { if (cur) { cur.anims.forEach(function (a) { a.cancel(); }); cur.el.remove(); } cur = null; busy = false; }

  function plan(url) { var href = new URL(url, location.href).href, from = where(location.pathname), to = where(new URL(href).pathname); return { href: href, to: to, k: MAT[to === 'plaza' ? from : to] }; }
  function prep(url) { if (busy) return; var p = plan(url); if (ready && ready.k === p.k && ready.to === p.to && ready.w === innerWidth && ready.h === innerHeight && ready.still === calm()) return ready; return (ready = build(p.k, p.to)); }
  function go(url, o) {
    if (busy) return; o = o || {}; var p = plan(url), S = prep(url), t0 = Date.now(); busy = true; ready = null; seq++; mount(S);
    play(S, false).then(function () {
      mark('lpKin'); try { sessionStorage.setItem(KEY, JSON.stringify({ k: p.k, to: p.to, t: Date.now() })); } catch (e) {}
      dispatchEvent(new CustomEvent('lumakin'));                                     // đã kín màn: trang cũ có thể ngừng vẽ
      Promise.resolve(o.wait).catch(function () {}).then(function () {
        setTimeout(function () { if (window.LumaBack) LumaBack.go(p.href); else location.href = p.href; }, Math.max(0, (o.min || 0) - (Date.now() - t0)));
        phong = setTimeout(function () { if (!busy) return; try { sessionStorage.removeItem(KEY); } catch (e) {} reveal(); }, 9000);    // không chuyển được trang (mất mạng…): mở lại màn
      });
    });
  }
  function reveal() {
    var S = cur, my = seq; if (!S) { busy = false; return; }
    mark('lpMo'); root.style.backgroundColor = ''; var cb = subs; subs = null; dispatchEvent(new CustomEvent('lumamo'));
    if (cb) cb.forEach(function (f) { try { f(); } catch (e) { console.error(e); } });
    setTimeout(function () { S.el.style.pointerEvents = 'none'; }, S.still ? 60 : OPEN * .35);
    play(S, true).then(function () { if (my === seq && cur === S) unmount(); });
  }

  // trang mới: dựng lại lớp phủ ngay; mở khi trang tải xong, việc chờ xong và khung hình đã đều
  var f = null, subs = null, waits = []; try { f = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) {}
  if (f && DRAW[f.k] && Date.now() - f.t < 12000) {
    busy = true; subs = []; root.style.backgroundColor = nenCua(f.k); mount(build(f.k, f.to));
    var opened = false, open = function () { if (opened) return; opened = true; try { sessionStorage.removeItem(KEY); } catch (e) {} reveal(); };
    var even = function () {                                                        // 6 khung liền đều nhau thì mở; máy quá yếu thì chờ tối đa 1,2 giây
      var n = 0, last = 0, end = performance.now() + 1200;
      requestAnimationFrame(function step(now) { if (opened) return; n = last && now - last < 30 ? n + 1 : 0; last = now; if (n >= 6 || now > end) open(); else requestAnimationFrame(step); });
      setTimeout(open, 1600);
    };
    addEventListener('load', function () { setTimeout(function () { Promise.all(waits.map(function (p) { return Promise.resolve(p).catch(function () {}); })).then(even); }, 0); });
    setTimeout(function () { if (!waits.length) open(); }, 4000); setTimeout(open, 8000);
  } else if (f) try { sessionStorage.removeItem(KEY); } catch (e) {}
  addEventListener('pagehide', function () { clearTimeout(phong); });      // đã rời trang: đồng hồ dự phòng mà còn thì lúc Back về nó nổ, xóa mất dấu chuyển cảnh và trang sảnh hiện trần trụi
  addEventListener('pageshow', function (e) { if (e.persisted) { if (window.LumaBack) location.reload(); else unmount(); } });     // lùi về trang còn trong bộ nhớ đệm: tải lại để ví, nhiệm vụ đúng
  addEventListener('resize', function () { ready = null; if (cur && (innerWidth !== cur.w || innerHeight > cur.h) && !cur.anims.length) mount(build(cur.k, cur.to)); });      // đang giữ màn mà xoay máy: dựng lại cho kín

  window.LumaScene = {
    go: go, prep: function (u) { try { prep(u); } catch (e) {} }, wait: function (p) { waits.push(p); }, opened: function (fn) { if (subs) subs.push(fn); else fn(); },
    get busy() { return busy; }, get covering() { return !!subs; },
    _paint: function (k, a, b) { var S = build(k, { water: 'swim', cards: 'poker', blocks: 'blocks', candy: 'bonbon', chem: 'slice', doors: 'plaza' }[k]); mount(S); play(S, b > 0); S.anims.forEach(function (x) { x.pause(); x.currentTime = b > 0 ? b * OPEN : a * COVER; }); }, _off: unmount
  };
})();
