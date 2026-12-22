/* LUMA Plaza — âm thanh giao diện dùng chung (Plaza 2D, Sảnh 3D, bảng nhúng) + nhạc sảnh.
   - Tiếng nút/mở bảng/nhận thưởng: tổng hợp bằng WebAudio (không tải tệp), theo lpPrefs.sfx + svol.
   - Nhạc sảnh (audio/bgm-plaza.m4a): chỉ bắt đầu sau lần chạm đầu, theo lpPrefs.music + mvol, nhớ vị trí khi đổi 2D ↔ 3D, dừng khi tab ẩn.
   Các game con có nhạc + tiếng riêng (Poker, Blocks, Swim, Reef) nên không nạp nhạc sảnh. */
(function () {
  'use strict';
  function prefs() { try { return Object.assign({ sfx: true, music: true, svol: .9, mvol: .8 }, JSON.parse(localStorage.getItem('lpPrefs') || '{}') || {}); } catch (e) { return { sfx: true, music: true, svol: .9, mvol: .8 }; } }
  var ac = null, lastTap = 0;
  function ctx() {
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { ac = null; }
    return ac;
  }
  /* một nốt: tần số, thời lượng, kiểu sóng, độ to, trễ, trượt tần số */
  function note(f, d, type, vol, when, slide) {
    var p = prefs(); if (p.sfx === false) return; var c = ctx(); if (!c) return;
    var t0 = c.currentTime + (when || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + d);
    var v = (vol || .12) * Math.min(1, p.svol == null ? .9 : p.svol);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + .012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + d + .03);
  }
  var S = {
    tap: function () { var n = Date.now(); if (n - lastTap < 50) return; lastTap = n; note(920, .07, 'triangle', .09, 0, 700); },
    hover: function () { note(1320, .05, 'sine', .035); },
    open: function () { note(420, .16, 'sine', .1, 0, 640); note(840, .2, 'triangle', .05, .05); },
    close: function () { note(620, .12, 'sine', .08, 0, 380); },
    next: function () { note(660, .08, 'triangle', .1); note(990, .1, 'triangle', .08, .06); },
    pick: function () { note(300, .22, 'sine', .13, 0, 620); note(900, .26, 'triangle', .06, .08); },
    /* nhận thưởng: chuông 3 nốt đi lên + lấp lánh */
    claim: function () { [784, 988, 1319].forEach(function (f, i) { note(f, .34, 'triangle', .12, i * .09); note(f * 2, .26, 'sine', .04, i * .09 + .02); }); note(2093, .4, 'sine', .035, .32); },
    ok: function () { note(523, .12, 'triangle', .1); note(784, .22, 'triangle', .1, .1); }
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
  S.nhac = function () { if (bgm && bgm.src !== bai()) { bgm.pause(); bgm.src = bai(); bgm.volume = 0; bgm.currentTime = 0; } };
  // nghe thử một bài; '' là thôi nghe, trả lại nhạc cũ (trang chưa có nhạc sảnh thì tắt hẳn)
  S.thu = function (f) { nghe = f || ''; if (nghe && !started) { muon = 1; startMusic(); } else if (!nghe && muon) { muon = 0; started = false; clearInterval(tick); if (bgm) bgm.pause(); bgm = null; } else S.nhac(); };
  addEventListener('storage', function (e) { if (e.key === 'lpNhacSanh') S.nhac(); });      // Sảnh 3D: đổi bài trong bảng nhúng
  var bgm = null, started = false, tgt = 0, tick = 0;
  function startMusic() {
    if (started) return; started = true;
    bgm = new Audio(bai()); bgm.loop = true; bgm.preload = 'auto'; bgm.volume = 0;
    try { var t = parseFloat(sessionStorage.getItem('lpBgmT') || '0'); if (t > 0) bgm.addEventListener('loadedmetadata', function () { try { bgm.currentTime = t % (bgm.duration || 1e9); } catch (e) {} }, { once: true }); } catch (e) {}
    tick = setInterval(step, 80); step();
  }
  function step() {
    if (!bgm) return; var p = prefs(), want = (p.music === false && !nghe) || document.hidden ? 0 : Math.min(1, (p.mvol == null ? .8 : p.mvol)) * .5;
    tgt = want; var v = bgm.volume; v += Math.max(-.03, Math.min(.03, tgt - v)); bgm.volume = Math.max(0, Math.min(1, v));
    if (tgt > 0 && bgm.paused) { var pr = bgm.play(); if (pr && pr.catch) pr.catch(function (e) { if (e && e.name === 'AbortError') return;   /* chỉ là đổi bài giữa lúc đang tải */ started = false; clearInterval(tick); bgm = null; }); }
    else if (tgt === 0 && bgm.volume <= .001 && !bgm.paused) bgm.pause();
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
