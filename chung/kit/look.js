/* LUMA Look — hành vi chung của giao diện (đi cùng kit/look.css).
   1. Nút chính: rung rất nhẹ khi chạm.
   2. Bảng nổi: có bảng nào mở thì html.lk-behind → cảnh phía sau lùi lại, tối và mờ (CSS lo).
   3. LumaReward.show({title, name, gold, chips, art, tier, from, to}) → Promise: nghi thức nhận thưởng.
      Vật phẩm hiện giữa ánh sáng theo độ hiếm (tier 1–5), số chạy, chạm (hoặc chờ) thì Vàng bay về ví bằng LumaGold.
      Ví phải được cộng TRƯỚC khi gọi, giống LumaGold.gain. */
(function () {
  'use strict';
  var root = document.documentElement;
  var BASE = (function () { try { return new URL('../', document.currentScript.src).href; } catch (e) { return '../'; } })();
  function prefs() { try { return Object.assign({ hap: true, calm: false }, JSON.parse(localStorage.getItem('lpPrefs') || '{}') || {}); } catch (e) { return { hap: true }; } }
  function calm() { return !!prefs().calm || matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function buzz(p) { try { var q = prefs(); if (q.hap !== false && !q.calm && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p); } catch (e) {} }
  var MAIN = 'button.gold,.btnGold,#goBtn,.phGo,.cfmOk,.zBtn,#ciGo,.lkGo,.gdBtn.claim,.wbInstall,.room .go';
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest(MAIN); if (b && !b.disabled) buzz(9); }, true);

  /* bảng nổi */
  var OV = '.ovl,#buyin,.ov,.modal,#options,#fishDetail,.bbOvl', seen = [], obs = null;
  function open(el) { return !el.hidden && getComputedStyle(el).display !== 'none' && (!el.classList.contains('modal') || el.classList.contains('on') || el.classList.contains('open') || el.classList.contains('show')); }
  function check() { root.classList.toggle('lk-behind', seen.some(function (el) { return el.isConnected && open(el); })); }
  function scan() {
    document.querySelectorAll(OV).forEach(function (el) { if (seen.indexOf(el) < 0) { seen.push(el); obs.observe(el, { attributes: true, attributeFilter: ['hidden', 'class'] }); } });
    check();
  }
  function boot() { calm() && root.classList.add('lk-calm'); obs = new MutationObserver(check); scan(); setTimeout(scan, 1500);
    var st = document.getElementById('stage'); if (st) new MutationObserver(function () { root.classList.toggle('lk-cfm', !!st.querySelector(':scope > .cfm:not(.out),:scope > .panel')); }).observe(st, { childList: true, attributes: true, attributeFilter: ['class'], subtree: false }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  function syncCalm() { root.classList.toggle('lk-calm', calm()); }
  addEventListener('storage', syncCalm); document.addEventListener('change', function () { setTimeout(syncCalm, 0); });

  /* nhận thưởng */
  var TC = ['#ffd978', '#cfd9e8', '#6fb8ff', '#c08bff', '#ffc94d', '#ff7f9a'], queue = Promise.resolve();
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function show(o) { queue = queue.then(function () { return one(o || {}); }).catch(function () {}); return queue; }
  function one(o) {
    return new Promise(function (res) {
      var g = Math.floor(o.gold || 0), ch = Math.floor(o.chips || 0), n = g || ch, still = calm(), tier = o.tier || (g >= 20 ? 5 : g >= 10 ? 4 : g >= 5 ? 3 : 2);
      var d = document.createElement('div'); d.className = 'lkRw t' + tier + (still ? ' still' : ''); d.style.setProperty('--c', TC[tier] || TC[0]); d.setAttribute('role', 'dialog'); d.setAttribute('aria-live', 'polite');
      var art = o.art || '<img alt="" src="' + BASE + (g || !ch ? 'img/gold.webp' : 'img/chip.webp') + '">';
      d.innerHTML = '<div class="lkRwIn">' + (o.title ? '<p class="lkRwT">' + esc(o.title) + '</p>' : '') +
        '<div class="lkRwA"><i class="ry"></i><i class="ry b"></i><i class="hl"></i><div class="it">' + art + '</div></div>' +
        (o.name ? '<b class="lkRwN">' + esc(o.name) + '</b>' : '') + (n ? '<b class="lkRwG">+<span>0</span></b>' : '') +
        '<small class="lkRwH">Chạm để nhận</small></div>';
      var box = d.querySelector('.lkRwA'), num = d.querySelector('.lkRwG span'), k = window.LumaGfx ? LumaGfx.k() : 1;
      if (!still) for (var i = 0, m = Math.round((14 + tier * 6) * k); i < m; i++) { var s = document.createElement('i'), a = Math.random() * 6.283, r = 90 + Math.random() * 130; s.className = 'sp'; s.style.cssText = '--x:' + (Math.cos(a) * r).toFixed(0) + 'px;--y:' + (Math.sin(a) * r).toFixed(0) + 'px;--d:' + (320 + Math.random() * 260).toFixed(0) + 'ms;--z:' + (.5 + Math.random()).toFixed(2); box.appendChild(s); }
      document.body.appendChild(d); if (o.ready) o.ready(d);
      buzz(tier >= 4 ? [18, 60, 30] : 16); if (window.LumaSound && LumaSound.claim && !o.quiet) LumaSound.claim();
      if (n) { var t0 = performance.now() + (still ? 0 : 420), dur = still ? 1 : 620; (function cnt(now) { var u = Math.max(0, Math.min(1, (now - t0) / dur)); num.textContent = Math.round(n * (1 - Math.pow(1 - u, 3))).toLocaleString(); if (u < 1 && d.isConnected) requestAnimationFrame(cnt); })(performance.now()); }
      var ended = false, born = performance.now(), timer = setTimeout(end, o.hold || 3200);
      function end() {
        if (ended) return; ended = true; clearTimeout(timer); d.classList.add('out');
        if (g && window.LumaGold) { var q = box.getBoundingClientRect(); LumaGold.gain(g, { from: { x: q.left + q.width / 2, y: q.top + q.height / 2 }, to: o.to, big: false }); }
        setTimeout(function () { d.remove(); res(); }, 260);
      }
      d.addEventListener('click', function (e) { e.stopPropagation(); if (performance.now() - born > 350) end(); });
    });
  }
  window.LumaReward = { show: show };
})();
