/* LUMA Plaza — hiệu ứng CỘNG VÀNG dùng chung mọi trang (Plaza, Sảnh 3D, Reef, Blocks, Swim, Card).
   LumaGold.gain(amount, {from, big}) : gọi SAU khi ví đã cộng.
   Cảm giác theo mốc:  nhỏ (1–2): vài xu bay, tiếng "ting" nhẹ
                       vừa (3–9): nhiều xu, mỗi xu chạm ô Vàng là một nốt cao dần, ô Vàng nảy + sáng, số nhảy dần
                       lớn (≥10): thêm tia sáng xoay + số "+N" lớn giữa màn hình, chuông, rung mạnh, loé nhẹ
   Xu bay từ chỗ vừa bấm (from: phần tử hoặc {x,y}; mặc định giữa màn) theo cung cong về ô Vàng; số trên ô Vàng chạy dần từ cũ lên mới.
   Tôn trọng lpPrefs: sfx (tiếng), svol (to), hap (rung), calm (ít xu, không rung/loé). Không có ô Vàng trong trang (bảng nhúng) thì tự dựng bộ đếm tạm góc phải trên. */
(function () {
  'use strict';
  var BASE = (function () { try { return new URL('../img/gold.webp', document.currentScript.src).href; } catch (e) { return '../img/gold.webp'; } })();
  function prefs() { try { return Object.assign({ sfx: true, svol: .9, hap: true, calm: false }, JSON.parse(localStorage.getItem('lpPrefs') || '{}') || {}); } catch (e) { return { sfx: true, svol: .9, hap: true, calm: false }; } }
  var ac = null;
  function ctx() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { ac = null; } return ac; }
  function tone(f, d, type, vol, when, slide) {
    var p = prefs(); if (p.sfx === false) return; var c = ctx(); if (!c) return;
    var t0 = c.currentTime + (when || 0), o = c.createOscillator(), g = c.createGain(), v = vol * Math.min(1, p.svol == null ? .9 : p.svol);
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + d);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + .008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + d + .03);
  }
  /* gam ngũ cung C: mỗi xu chạm là một nốt cao hơn nốt trước */
  var SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5, 1568, 1760, 2093];
  function coinHit(i, big) { var f = SCALE[Math.min(SCALE.length - 1, i)]; tone(f, .16, 'triangle', big ? .1 : .08); tone(f * 2.01, .1, 'sine', .03); }
  function ding(tier) {
    if (tier === 0) { tone(1318.5, .35, 'sine', .1); tone(2637, .25, 'sine', .035, .02); return; }
    tone(1046.5, .55, 'sine', .11); tone(1568, .55, 'sine', .08, .0); tone(2093, .7, 'sine', .05, .03); tone(3136, .5, 'sine', .025, .06);
    if (tier === 2) { [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568].forEach(function (f, i) { tone(f, .5, 'triangle', .09, i * .07); tone(f * 2, .4, 'sine', .035, i * .07 + .01); }); tone(180, .5, 'sine', .14, 0, 70); }
  }
  function buzz(p) { try { if (prefs().hap !== false && !prefs().calm && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p); } catch (e) {} }

  var css = '.lgf{position:fixed;inset:0;z-index:99999;pointer-events:none;overflow:hidden}' +
    '.lgf .c{position:absolute;left:0;top:0;width:26px;height:26px;margin:-13px 0 0 -13px;background:url(' + BASE + ') center/contain no-repeat;filter:drop-shadow(0 2px 4px rgba(0,0,0,.55)) drop-shadow(0 0 8px rgba(255,214,102,.8));will-change:transform}' +
    '.lgf .sp{position:absolute;width:6px;height:6px;margin:-3px;border-radius:50%;background:#fff3b8;box-shadow:0 0 10px #ffd35e,0 0 3px #fff;will-change:transform,opacity}' +
    '.lgf .ring{position:absolute;width:30px;height:30px;margin:-15px;border-radius:50%;border:2px solid rgba(255,226,140,.9);box-shadow:0 0 18px rgba(255,214,102,.8);will-change:transform,opacity}' +
    '.lgf .pl{position:absolute;font:800 20px/1 var(--display,var(--font,system-ui,sans-serif));color:#ffe9a3;text-shadow:0 1px 2px #000,0 0 14px rgba(242,187,72,.95),0 0 4px #fff3b8;white-space:nowrap;will-change:transform,opacity}' +
    '.lgf .big{position:absolute;left:50%;top:38%;font:800 64px/1 var(--display,var(--font,system-ui,sans-serif));color:#fff3b8;text-shadow:0 2px 3px #000,0 0 30px rgba(242,187,72,1),0 0 8px #fff;white-space:nowrap;will-change:transform,opacity}' +
    '.lgf .rays{position:absolute;left:50%;top:38%;width:min(120vw,700px);height:min(120vw,700px);margin:calc(min(120vw,700px)/-2);background:repeating-conic-gradient(from 0deg,rgba(255,226,140,.0) 0 8deg,rgba(255,226,140,.55) 8deg 11deg,rgba(255,226,140,0) 11deg 20deg);-webkit-mask:radial-gradient(circle,#000 0,transparent 66%);mask:radial-gradient(circle,#000 0,transparent 66%);will-change:transform,opacity}' +
    '.lgf .flash{position:absolute;inset:0;background:radial-gradient(circle at 50% 40%,rgba(255,226,140,.45),rgba(255,226,140,0) 60%)}' +
    '.lgf .tmp{position:absolute;right:14px;top:max(14px,env(safe-area-inset-top));display:flex;align-items:center;gap:6px;padding:6px 10px;font:800 17px/1 var(--display,var(--font,system-ui,sans-serif));color:#fff3b8;text-shadow:0 1px 3px #000,0 0 12px rgba(242,187,72,.9)}' +
    '.lgf .tmp i{width:24px;height:24px;background:url(' + BASE + ') center/contain no-repeat}';
  var styled = false, layer = null, busy = 0;
  function addCss() { if (styled) return; styled = true; var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); }
  function mkLayer() { addCss(); if (!layer || !layer.isConnected) { layer = document.createElement('div'); layer.className = 'lgf'; document.body.appendChild(layer); } return layer; }
  function rect(t) { var r = t.getBoundingClientRect(); return r.width > 2 && r.height > 2 ? r : null; }
  function el(cls, x, y) { var d = document.createElement('div'); d.className = cls; d.style.left = x + 'px'; d.style.top = y + 'px'; mkLayer().appendChild(d); return d; }
  function findNum() { return document.querySelector('#goldNum') || document.querySelector('#vGold') || document.querySelector('#lGems'); }
  function digits(t) { return /[KMBkmb]\s*$/.test(t) ? NaN : parseInt(String(t).replace(/[^\d]/g, ''), 10); }

  function gain(amount, o) {
    amount = Math.floor(Number(amount) || 0); if (amount <= 0) return; o = o || {};
    var p = prefs(), calm = !!p.calm, tier = amount >= 10 || o.big ? 2 : amount >= 3 ? 1 : 0;
    var L = mkLayer(), W = innerWidth, H = innerHeight;
    // nguồn
    var sx = W / 2, sy = H * .55;
    if (!o.from) { var ae = document.activeElement; if (ae && /^(BUTTON|A)$/.test(ae.tagName) && rect(ae)) o.from = ae; }
    if (o.from) { if (o.from.getBoundingClientRect) { var fr = rect(o.from); if (fr) { sx = fr.left + fr.width / 2; sy = fr.top + fr.height / 2; } } else if (typeof o.from.x === 'number') { sx = o.from.x; sy = o.from.y; } }
    // đích: ô Vàng của trang, không có thì dựng bộ đếm tạm
    var num = o.num || findNum(), tr = num && rect(num.parentElement || num), tmp = null, base = NaN, to = NaN;
    if (num) { to = o.to != null ? Number(o.to) : digits(num.textContent); }
    if (!tr) {
      tmp = el('tmp', 0, 0); tmp.style.left = ''; tmp.innerHTML = '<i></i><span>' + (o.after != null ? Number(o.after) - amount : '') + '</span>';
      tr = tmp.getBoundingClientRect(); num = tmp.querySelector('span'); if (o.after != null) to = Number(o.after); else num.textContent = '+' + amount;
    }
    var tx = tr.left + Math.min(tr.width, 34) / 2 + 4, ty = tr.top + tr.height / 2;
    var counting = isFinite(to), startVal = counting ? Math.max(0, to - amount) : 0;
    if (counting) num.textContent = startVal.toLocaleString('vi-VN');
    var n = calm ? Math.min(4, 2 + tier) : [Math.min(6, 3 + amount), Math.min(12, 6 + amount), 20][tier];
    var landed = 0, dur = [700, 820, 950][tier];
    busy++;
    if (tier === 2 && !calm) {
      var fl = el('flash', 0, 0); fl.animate([{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 0 }], { duration: 700, easing: 'ease-out' }).onfinish = function () { fl.remove(); };
      var rays = el('rays', 0, 0); rays.style.left = sx + 'px'; rays.style.top = sy + 'px'; rays.style.margin = 'calc(min(120vw,700px)/-2)';
      rays.animate([{ opacity: 0, transform: 'rotate(0) scale(.4)' }, { opacity: 1, transform: 'rotate(40deg) scale(1)', offset: .25 }, { opacity: 0, transform: 'rotate(110deg) scale(1.25)' }], { duration: 1500, easing: 'ease-out' }).onfinish = function () { rays.remove(); };
    }
    if (tier >= 1) {
      var b = el('big', sx, sy - 10); b.style.left = '0'; b.style.top = '0'; b.textContent = '+' + amount; if (tier === 1) b.style.fontSize = '40px';
      var bx = sx, by = Math.max(60, sy - 70);
      b.animate([{ opacity: 0, transform: 'translate(' + bx + 'px,' + (by + 30) + 'px) translate(-50%,-50%) scale(.3)' }, { opacity: 1, transform: 'translate(' + bx + 'px,' + by + 'px) translate(-50%,-50%) scale(1.25)', offset: .22 }, { opacity: 1, transform: 'translate(' + bx + 'px,' + (by - 10) + 'px) translate(-50%,-50%) scale(1)', offset: .65 }, { opacity: 0, transform: 'translate(' + bx + 'px,' + (by - 40) + 'px) translate(-50%,-50%) scale(.9)' }], { duration: tier === 2 ? 1400 : 1000, easing: 'ease-out' }).onfinish = function () { b.remove(); };
    }
    buzz(tier === 2 ? [30, 40, 30, 40, 60] : tier === 1 ? [20, 30, 20] : [14]);
    for (var i = 0; i < n; i++) (function (i) {
      var c = el('c', 0, 0), ang = Math.random() * Math.PI * 2, rad = (tier === 2 ? 70 : 46) + Math.random() * (tier === 2 ? 90 : 60);
      var mx = sx + Math.cos(ang) * rad, my = sy + Math.sin(ang) * rad * .8 - 20;
      var cx = (mx + tx) / 2 + (Math.random() - .5) * 90, cy = Math.min(my, ty) - 40 - Math.random() * 60;
      var delay = i * (tier === 2 ? 45 : 60), sc = .9 + Math.random() * .5, d = dur + Math.random() * 120;
      c.style.transform = 'translate(' + sx + 'px,' + sy + 'px) scale(0)';
      var a = c.animate([
        { transform: 'translate(' + sx + 'px,' + sy + 'px) scale(0) rotate(0deg)', opacity: 0 },
        { transform: 'translate(' + mx + 'px,' + my + 'px) scale(' + sc + ') rotate(180deg)', opacity: 1, offset: .26, easing: 'cubic-bezier(.2,.8,.3,1)' },
        { transform: 'translate(' + cx + 'px,' + cy + 'px) scale(' + sc * .95 + ') rotate(360deg)', opacity: 1, offset: .62, easing: 'ease-in' },
        { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(.55) rotate(560deg)', opacity: 1 }
      ], { duration: d, delay: delay, fill: 'both', easing: 'linear' });
      a.onfinish = function () {
        c.remove(); landed++; coinHit(landed - 1, tier === 2);
        if (counting) num.textContent = Math.round(startVal + amount * landed / n).toLocaleString('vi-VN');
        var tgt = (num.parentElement || num);
        if (!calm) tgt.animate([{ transform: 'scale(1)' }, { transform: 'scale(' + (tier === 2 ? 1.34 : 1.2) + ')', filter: 'brightness(1.7)' }, { transform: 'scale(1)' }], { duration: 230, easing: 'ease-out' });
        // tia lấp lánh nhỏ tại ô Vàng
        if (!calm) for (var k = 0; k < 3; k++) { var s = el('sp', tx, ty), a2 = Math.random() * 6.28, r2 = 18 + Math.random() * 20; s.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + Math.cos(a2) * r2 + 'px,' + Math.sin(a2) * r2 + 'px) scale(.2)', opacity: 0 }], { duration: 380, easing: 'ease-out' }).onfinish = (function (s) { return function () { s.remove(); }; })(s); }
        if (landed === n) {
          if (counting) num.textContent = to.toLocaleString('vi-VN');
          ding(tier);
          var rg = el('ring', tx, ty); rg.animate([{ transform: 'scale(.6)', opacity: 1 }, { transform: 'scale(' + (tier === 2 ? 3.6 : 2.4) + ')', opacity: 0 }], { duration: 600, easing: 'ease-out' }).onfinish = function () { rg.remove(); };
          var pl = el('pl', 0, 0); pl.textContent = '+' + amount; pl.style.left = '0'; pl.style.top = '0';
          var px = Math.min(W - 40, Math.max(30, tx)), py = ty + 30;
          pl.animate([{ opacity: 0, transform: 'translate(' + px + 'px,' + py + 'px) translate(-50%,0)' }, { opacity: 1, transform: 'translate(' + px + 'px,' + (py + 12) + 'px) translate(-50%,0)', offset: .2 }, { opacity: 0, transform: 'translate(' + px + 'px,' + (py + 44) + 'px) translate(-50%,0)' }], { duration: 900, easing: 'ease-out' }).onfinish = function () { pl.remove(); };
          setTimeout(function () { if (tmp) tmp.remove(); busy--; }, tmp ? 1000 : 700);
        }
      };
    })(i);
    // tiếng xu rơi lúc bung ra
    tone(740, .1, 'triangle', .07, 0, 1100);
  }
  window.LumaGold = { gain: gain };
})();
