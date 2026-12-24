/* LUMA World — âm thanh giao diện dùng chung (Plaza 2D, Sảnh 3D, bảng nhúng) + nhạc sảnh.
   - Tiếng nút/mở bảng/nhận thưởng: tổng hợp bằng WebAudio (không tải tệp), theo lpPrefs.sfx + svol.
   - Nhạc sảnh (audio/bgm-plaza.m4a): chỉ bắt đầu sau lần chạm đầu, theo lpPrefs.music + mvol, nhớ vị trí khi đổi 2D ↔ 3D, dừng khi tab ẩn.
   Các game con có nhạc + tiếng riêng (Poker, Blocks, Swim, Reef) nên không nạp nhạc sảnh. */
(function () {
  'use strict';
  function prefs() { try { return Object.assign({ sfx: true, music: true, svol: .9, mvol: .8 }, JSON.parse(localStorage.getItem('lpPrefs') || '{}') || {}); } catch (e) { return { sfx: true, music: true, svol: .9, mvol: .8 }; } }
  var ac = null, lastTap = 0;
  function ctx() {
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch (e) { ac = null; }
    return ac;
  }
  /* đường ra chung: nén nhẹ cho nhiều tiếng chồng nhau không vỡ, kèm một khoảng vang ngắn như trong sảnh đá */
  var ra = null, vang = null;
  function duong(c) {
    if (ra) return; ra = c.createDynamicsCompressor(); ra.threshold.value = -16; ra.ratio.value = 4; ra.attack.value = .003; ra.release.value = .18; ra.connect(c.destination);
    var n = c.sampleRate * .9 | 0, b = c.createBuffer(2, n, c.sampleRate);
    for (var k = 0; k < 2; k++) { var d = b.getChannelData(k), l = 0; for (var i = 0; i < n; i++) { var x = i / n; l += ((Math.random() * 2 - 1) - l) * (.55 - .4 * x); d[i] = l * Math.pow(1 - x, 3.2); } }
    vang = c.createConvolver(); vang.buffer = b; var g = c.createGain(); g.gain.value = .5; vang.connect(g); g.connect(ra);
  }
  function to() { var p = prefs(); return p.sfx === false ? 0 : Math.min(1, p.svol == null ? .9 : p.svol); }
  /* một nốt: tần số, thời lượng, kiểu sóng, độ to, trễ, trượt tần số, phần vang 0..1 */
  function note(f, d, type, vol, when, slide, rev) {
    var v = (vol || .12) * to(); if (v <= 0) return; var c = ctx(); if (!c) return; duong(c);
    var t0 = c.currentTime + (when || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + d);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + .006); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    o.connect(g); g.connect(ra); if (rev) { var w = c.createGain(); w.gain.value = rev; g.connect(w); w.connect(vang); }
    o.start(t0); o.stop(t0 + d + .03);
  }
  /* chuông: bội âm lệch nhẹ như kim loại thật, bội âm cao tắt trước */
  function chuong(f, vol, when, d) { [[1, 1, 1], [2.01, .42, .62], [3.03, .2, .38], [5.4, .09, .16]].forEach(function (b) { note(f * b[0], d * b[2], 'sine', vol * b[1], when, 0, .55); }); }
  /* tiếng chạm của vật: một nhúm nhiễu rất ngắn qua bộ lọc */
  var on = null;
  function go(f, vol, when, d) {
    var v = vol * to(); if (v <= 0) return; var c = ctx(); if (!c) return; duong(c);
    if (!on) { on = c.createBuffer(1, c.sampleRate * .2 | 0, c.sampleRate); var x = on.getChannelData(0); for (var i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
    var t0 = c.currentTime + (when || 0), s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain();
    s.buffer = on; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = 1.1; g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
    s.connect(q); q.connect(g); g.connect(ra); s.start(t0, Math.random() * .08, d + .02);
  }
  function lech() { return .97 + Math.random() * .06; }                       // mỗi lần chạm cao thấp khác nhau một chút, bấm nhiều không nhàm
  var S = {
    tap: function () { var n = Date.now(); if (n - lastTap < 50) return; lastTap = n; var k = lech(); go(2600 * k, .16, 0, .022); note(880 * k, .075, 'triangle', .075, 0, 660 * k, .12); note(1760 * k, .04, 'sine', .02); },
    hover: function () { note(1320, .05, 'sine', .03); },
    open: function () { go(900, .05, 0, .12); note(392, .2, 'sine', .085, 0, 587, .3); note(784, .3, 'triangle', .04, .05, 0, .5); note(1175, .34, 'sine', .022, .1, 0, .6); },
    close: function () { note(587, .15, 'sine', .07, 0, 370, .2); go(700, .05, .02, .08); },
    next: function () { note(659, .1, 'triangle', .085, 0, 0, .25); note(988, .16, 'triangle', .07, .06, 0, .35); },
    pick: function () { go(1800, .1, 0, .03); note(294, .24, 'sine', .12, 0, 587, .25); chuong(880, .05, .08, .5); },
    /* nhận thưởng: chuông 4 nốt đi lên, cuối ngân dài */
    claim: function () { [784, 988, 1175].forEach(function (f, i) { chuong(f, .085, i * .085, .5); }); chuong(1568, .1, .255, 1.1); [2349, 3136, 2637].forEach(function (f, i) { note(f, .3, 'sine', .018, .36 + i * .07, 0, .8); }); },
    ok: function () { chuong(523, .075, 0, .3); chuong(784, .085, .1, .55); }
  };

  /* tiếng nút chung: mọi nút/liên kết trong trang */
  document.addEventListener('pointerdown', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('button,[role=button],a[href],label.orow,.ev,.zCard,.pHero .go') : null;
    if (!el || el.disabled || el.hasAttribute('data-nosfx')) return;
    S.tap();
  }, true);

  /* nhạc sảnh */
  // bài đang phát: nghe thử (Shop) → bài đã chọn (lpNhacSanh, đường dẫn từ gốc Plaza) → bài mặc định của trang
  var GOC = new URL('../', document.currentScript.src).href, nghe = '', muon = 0;
  function bai() { var c = ''; try { c = localStorage.getItem('lpNhacSanh') || ''; } catch (e) {} return new URL(nghe || c ? GOC + (nghe || c) : window.LP_BGM || 'audio/bgm-plaza.m4a', location.href).href; }
  S.nhac = function () { if (bgm && bgm.src !== bai()) { bgm.pause(); bgm.src = bai(); LumaVol.set(bgm, 0); bgm.currentTime = 0; } };
  // nghe thử một bài; '' là thôi nghe, trả lại nhạc cũ (trang chưa có nhạc sảnh thì tắt hẳn)
  S.thu = function (f) { nghe = f || ''; if (nghe && !started) { muon = 1; startMusic(); } else if (!nghe && muon) { muon = 0; started = false; clearInterval(tick); if (bgm) bgm.pause(); bgm = null; } else S.nhac(); };
  addEventListener('storage', function (e) { if (e.key === 'lpNhacSanh') S.nhac(); });      // Sảnh 3D: đổi bài trong bảng nhúng
  var bgm = null, started = false, tgt = 0, tick = 0;
  function startMusic() {
    if (started) return; started = true;
    bgm = new Audio(bai()); bgm.loop = true; bgm.preload = 'auto'; LumaVol.set(bgm, 0);
    try { var t = parseFloat(sessionStorage.getItem('lpBgmT') || '0'); if (t > 0) bgm.addEventListener('loadedmetadata', function () { try { bgm.currentTime = t % (bgm.duration || 1e9); } catch (e) {} }, { once: true }); } catch (e) {}
    tick = setInterval(step, 80); step();
  }
  function step() {
    if (!bgm) return; var p = prefs(), want = (p.music === false && !nghe) || document.hidden ? 0 : Math.min(1, (p.mvol == null ? .8 : p.mvol)) * .58;
    tgt = want; var v = LumaVol.get(bgm); v += Math.max(-.03, Math.min(.03, tgt - v)); LumaVol.set(bgm, v); v = Math.max(0, v);
    if (tgt > 0 && bgm.paused) { var pr = bgm.play(); if (pr && pr.catch) pr.catch(function (e) { if (e && e.name === 'AbortError') return;   /* chỉ là đổi bài giữa lúc đang tải */ started = false; clearInterval(tick); bgm = null; }); }
    else if (tgt === 0 && v <= .001 && !bgm.paused) bgm.pause();
  }
  S.music = function (url) {
    if (url) window.LP_BGM = url;
    var go = function () { removeEventListener('pointerdown', go, true); removeEventListener('keydown', go, true); startMusic(); };
    addEventListener('pointerdown', go, true); addEventListener('keydown', go, true);
  };
  addEventListener('pagehide', function () { try { if (bgm) sessionStorage.setItem('lpBgmT', String(bgm.currentTime || 0)); } catch (e) {} });
  document.addEventListener('visibilitychange', step);
  S.playing = function () { return !!bgm && !bgm.paused; };
  window.LumaSound = S;
})();
