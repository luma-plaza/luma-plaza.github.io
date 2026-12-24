/* LUMA WORLD — chỉnh độ to nhạc nền, dùng chung cho sảnh, Card, Blocks, ROE.
   iPhone, iPad không cho trang đổi audio.volume (đọc lại luôn ra 1): nhạc không nhỏ dần được và tắt nhạc rồi vẫn kêu.
   Máy nào như vậy thì cho nhạc đi qua GainNode; máy khác giữ audio.volume như cũ.
   Dùng: LumaVol.set(audio, 0..1), LumaVol.get(audio). Bài thử giả lập iPhone: node tools/thu-nhac.js ios */
(function () {
  'use strict';
  var khoa = false; try { var a0 = new Audio(); a0.volume = .5; khoa = a0.volume !== .5; } catch (e) {}
  var ac = null, nut = new WeakMap(), muc = new WeakMap();
  function mo() { if (ac && ac.state !== 'running' && !document.hidden) { var r = ac.resume(); if (r && r.catch) r.catch(function () {}); } }
  function noi(a) {
    var g = nut.get(a); if (g) return g;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      g = ac.createGain(); g.gain.value = 0; ac.createMediaElementSource(a).connect(g); g.connect(ac.destination); nut.set(a, g); mo();
    } catch (e) { g = null; }
    return g;
  }
  window.LumaVol = {
    khoa: khoa,
    get: function (a) { return khoa ? muc.get(a) || 0 : a.volume; },
    set: function (a, v) {
      v = Math.max(0, Math.min(1, v)); if (!khoa) { a.volume = v; return; }
      if (muc.get(a) === v) return; muc.set(a, v); var g = noi(a); if (g) g.gain.setTargetAtTime(v, ac.currentTime, .02);
    }
  };
  // có cuộc gọi hay sang ứng dụng khác, iPhone ngắt tiếng của trang: chạm lần sau thì mở lại
  if (khoa) { ['pointerdown', 'touchend', 'click'].forEach(function (e) { addEventListener(e, mo, { capture: true, passive: true }); }); document.addEventListener('visibilitychange', mo); }
})();
