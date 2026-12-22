/* LUMA Plaza — mức đồ họa dùng chung mọi trang: 'dep' | 'vua' | 'nhe'.
   LumaGfx.tier()   mức đang dùng;  LumaGfx.dpr(max) độ nét tối đa nên vẽ;  LumaGfx.on(fn) báo khi đổi mức.
   Người chơi chọn ở Cài đặt: lpPrefs.gfx = 0 tự động · 1 nhẹ · 2 đẹp · 3 vừa (0/1/2 giữ nghĩa cũ của Swim).
   Tự động: đoán theo máy, rồi đo khung hình thật; dưới ~45 FPS liên tục 3 giây thì hạ một nấc và nhớ 14 ngày.
   CSS dùng html[data-gfx=...]. */
(function () {
  'use strict';
  var KEY = 'lpGfxAuto', ORDER = ['nhe', 'vua', 'dep'], PICK = { 1: 'nhe', 2: 'dep', 3: 'vua' }, subs = [];
  function js(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function pref() { return ((js('lpPrefs') || {}).gfx | 0); }
  function guess() {
    if (/iPhone|iPad/.test(navigator.userAgent)) return 'dep';
    var m = navigator.deviceMemory || 4, c = navigator.hardwareConcurrency || 4;
    return m <= 2 || c <= 2 ? 'nhe' : m >= 4 && c >= 6 ? 'dep' : 'vua';
  }
  function auto() { var s = js(KEY); return s && ORDER.indexOf(s.t) >= 0 && Date.now() - s.at < 12096e5 ? s.t : guess(); }
  function calc() { return PICK[pref()] || auto(); }
  var cur = calc();
  function put() { document.documentElement.setAttribute('data-gfx', cur); }
  function refresh() { var t = calc(); if (t === cur) return; cur = t; put(); subs.forEach(function (f) { try { f(cur); } catch (e) {} }); }
  put();
  addEventListener('storage', function (e) { if (!e.key || e.key === 'lpPrefs' || e.key === KEY) refresh(); });

  // đo khung hình: bỏ 2 giây đầu (đang tải), dừng khi đã mượt đủ 40 giây
  var t0 = 0, n = 0, bad = 0, good = 0, born = performance.now();
  function tick(now) {
    if (good >= 40) return;
    requestAnimationFrame(tick);
    if (document.hidden || now - born < 2000) { t0 = 0; return; }
    if (!t0) { t0 = now; n = 0; return; }
    n++;
    if (now - t0 < 1000) return;
    var fps = n * 1000 / (now - t0); t0 = 0;
    if (fps < 12) return;                                  // trang nền bị trình duyệt hãm, không phải máy yếu
    if (fps >= 45) { bad = 0; good++; return; }
    good = 0;
    if (++bad >= 3 && pref() === 0) {
      bad = 0; var i = ORDER.indexOf(cur); if (i <= 0) return;
      try { localStorage.setItem(KEY, JSON.stringify({ t: ORDER[i - 1], at: Date.now() })); } catch (e) {}
      refresh();
    }
  }
  requestAnimationFrame(tick);

  window.LumaGfx = {
    tier: function () { return cur; }, refresh: refresh, on: function (f) { subs.push(f); },
    dpr: function (max) { return Math.min(devicePixelRatio || 1, max || 2, cur === 'dep' ? 2 : cur === 'vua' ? 1.6 : 1.2); },
    k: function () { return cur === 'dep' ? 1 : cur === 'vua' ? .65 : .35; }     // hệ số số lượng hạt
  };
})();
