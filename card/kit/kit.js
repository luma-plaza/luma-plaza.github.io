/* LUMA POKER — bộ chức năng dùng chung (kit), chạy trên trình duyệt.
 * Tách từ Bí Trận Kỳ 1.0.3 (index.html), bỏ phần riêng của cờ, gom vào window.LP:
 *  - LP.P / LP.savePrefs: cài đặt (âm thanh, nhạc, âm lượng, rung, giảm chuyển động), tự bật "giảm chuyển động" theo máy.
 *  - LP.ac / LP.sfx(name): Web Audio. Tải sẵn tệp, giải mã sau lần chạm đầu (iOS/Android chặn tiếng trước đó),
 *    bus âm lượng chung, âm lượng riêng từng tiếng, đổi cao độ nhẹ mỗi lần, tiếng tổng hợp dự phòng khi chưa có tệp.
 *  - LP.music: nhạc nền theo "tâm trạng" (mood), chuyển mờ, hạ nhạc (duck) khi có tiếng lớn, dừng khi ẩn tab.
 *  - LP.buzz(kind): rung (Capacitor Haptics trong app, navigator.vibrate trên web).
 *  - LP.toast, LP.open/close(modal), cài đặt, ghi công, góp ý, bảng tải APK, chặn menu giữ lâu, link ngoài trong app.
 * Cấu hình: gọi LP.setup({...}) một lần sau khi có DOM (xem index.html).
 */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const LP = window.LP = { $ };
  const C = LP.cfg = {
    key: 'lp', name: 'LUMA CARD', version: '0.0.0', build: '', author: 'Nguyễn Hải Duy (duy.luma)',
    api: '', site: '', sfxFiles: {}, sfxGain: {}, sfxVary: {}, synth: {}, moods: {}, moodVol: {}, apk: null
  };
  LP.IS_APP = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
  LP.IS_IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  // trình duyệt nhúng trong app khác (Zalo, Facebook, Messenger, TikTok…) thường nuốt lệnh tải tệp và popup đăng nhập
  LP.IAB = /FBAN|FBAV|FB_IAB|Instagram|Zalo|Line\/|Messenger|musical_ly|TikTok|GSA\/|; wv\)/i.test(navigator.userAgent);
  LP.ls = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} },
    del: k => { try { localStorage.removeItem(k); } catch (e) {} }
  };

  // ---------- cài đặt ----------
  const P = LP.P = { sfx: true, music: true, hap: true, calm: false, mvol: .8, svol: .9 };
  function loadPrefs() {
    try {
      const o = JSON.parse(LP.ls.get(C.key + 'Prefs') || '{}');
      if (o.calm === undefined && matchMedia('(prefers-reduced-motion: reduce)').matches) o.calm = true;
      Object.assign(P, o);
    } catch (e) {}
  }
  LP.savePrefs = () => LP.ls.set(C.key + 'Prefs', JSON.stringify(P));

  // ---------- âm thanh ----------
  let actx = null, sfxBus = null;
  const sfxRaw = {}, sfxBuf = {};
  LP.ac = function () {
    if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); setTimeout(decode, 0); } catch (e) {} }
    if (actx && actx.state !== 'running' && !document.hidden) actx.resume();
    if (actx && P.music && !music.on) music.start();
    return actx;
  };
  // mọi tiếng đi qua một bộ nén (nhiều tiếng dồn một lúc không vỡ); nhánh vang: phòng bài nhỏ, mỗi tiếng tự chọn gửi bao nhiêu
  let vangBus = null;
  function vang(a) {
    if (vangBus) return vangBus; const n = a.sampleRate * .9 | 0, ir = a.createBuffer(2, n, a.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const k = i / n; y += ((Math.random() * 2 - 1) - y) * (.55 - .4 * k); d[i] = y * Math.pow(1 - k, 3.2); } }
    const cv = a.createConvolver(); cv.buffer = ir; vangBus = a.createGain(); vangBus.connect(cv); cv.connect(bus(a)); return vangBus;
  }
  // nối một nguồn ra loa. o.x: chỗ phát trên bàn 0–450 (trái, phải), o.vang: 0–1
  function ra(a, g, o) {
    let d = g; if (o && o.x != null && a.createStereoPanner) { d = a.createStereoPanner(); d.pan.value = Math.max(-.6, Math.min(.6, (o.x - 225) / 225 * .65)); g.connect(d); }
    d.connect(bus(a)); if (o && o.vang) { const v = a.createGain(); v.gain.value = o.vang; d.connect(v); v.connect(vang(a)); }
  }
  function bus(a) { if (!sfxBus) { sfxBus = a.createGain(); const n = a.createDynamicsCompressor(); n.threshold.value = -14; n.knee.value = 12; n.ratio.value = 5; n.attack.value = .003; n.release.value = .16; sfxBus.connect(n); n.connect(a.destination); } sfxBus.gain.value = P.svol == null ? .9 : P.svol; return sfxBus; }
  // dữ liệu tiếng chờ giải mã, khóa "tên\0chỉ số" (một tên có thể có nhiều biến thể)
  function decode() {
    if (!actx) return;
    Object.keys(sfxRaw).forEach(k => {
      const raw = sfxRaw[k]; delete sfxRaw[k]; const name = k.split('\u0000')[0];
      try { const pr = actx.decodeAudioData(raw, b => { (sfxBuf[name] = sfxBuf[name] || []).push(b); }, () => {}); if (pr && pr.catch) pr.catch(() => {}); } catch (e) {}
    });
  }
  // tiếng tổng hợp đơn giản (dự phòng khi chưa có tệp)
  LP.tone = function (f, d, type, v, slide) {
    if (!P.sfx) return; const a = LP.ac(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
    g.gain.setValueAtTime(v || .12, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(bus(a)); o.start(t); o.stop(t + d + .02);
  };
  LP.noise = function (d, v, lp) {
    if (!P.sfx) return; const a = LP.ac(); if (!a) return;
    const n = a.sampleRate * d | 0, buf = a.createBuffer(1, n, a.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    f.type = 'lowpass'; f.frequency.value = lp || 1500; g.gain.value = v || .3; s.buffer = buf; s.connect(f); f.connect(g); g.connect(bus(a)); s.start();
  };
  // Phát tiếng theo tên. Một tên có thể có nhiều tệp (biến thể), chọn ngẫu nhiên. opt: {gain, rate, delay}
  LP.sfx = function (name, opt) {
    opt = opt || {};
    if (!P.sfx) return; const a = LP.ac(); if (!a) return;
    const list = sfxBuf[name];
    if (!list || !list.length) { decode(); const f = C.synth[name]; if (f) f(); return; }
    const src = a.createBufferSource(), g = a.createGain();
    src.buffer = list[(Math.random() * list.length) | 0];
    let rate = opt.rate || 1; if (C.sfxVary[name]) rate *= 1 + (Math.random() - .5) * C.sfxVary[name];
    src.playbackRate.value = rate;
    g.gain.value = (opt.gain != null ? opt.gain : 1) * (C.sfxGain[name] || .75);
    src.connect(g); ra(a, g, opt); src.start(a.currentTime + (opt.delay || 0));
  };
  // cú trầm: thân dưới của những cú đập (all-in, lật lá quyết định, ăn pot lớn). v 0–1
  LP.tram = function (v, delay) {
    if (!P.sfx) return; const a = LP.ac(); if (!a || a.state !== 'running') return; const t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(44, t + .16); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.7 * v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + .5);
    o.connect(g); ra(a, g, { vang: .12 }); o.start(t); o.stop(t + .52);
  };
  // chuông ngũ cung: bậc n càng cao tiếng càng cao, dùng cho chuỗi dồn lên (chip về tay, bài lên bộ)
  const CUNG = [0, 2, 4, 7, 9];
  LP.chuong = function (n, o) {
    if (!P.sfx) return; o = o || {}; const a = LP.ac(); if (!a || a.state !== 'running') return; const t = a.currentTime + (o.delay || 0), f = 523.25 * Math.pow(2, (CUNG[n % 5] + 12 * Math.floor(n / 5)) / 12), g = a.createGain(), v = o.gain == null ? .1 : o.gain;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0006, t + (o.dai || .55)); ra(a, g, { x: o.x, vang: .3 });
    [[1, 1], [2.01, .35], [5.4, .1]].forEach(h => { const s = a.createOscillator(), q = a.createGain(); s.frequency.value = f * h[0]; q.gain.value = h[1]; s.connect(q); q.connect(g); s.start(t); s.stop(t + (o.dai || .55) + .02); });
  };
  // việc nặng chưa cần ngay (tiếng, ảnh đồ trang trí, kho ngoại tuyến) chờ sảnh hiện xong: game/sanh.js phát 'lpranh'; chậm nhất 9 giây
  LP.ranh = new Promise(ok => { addEventListener('lpranh', () => setTimeout(ok, 350), { once: true }); setTimeout(ok, 9000); });
  const NGAY = ['tap', 'open'];
  function preload() {
    const nap = L => L.forEach(([name, urls]) => {
      [].concat(urls).forEach((url, i) => {
        fetch(url, { priority: 'low' }).then(r => r.ok ? r.arrayBuffer() : null).then(b => { if (b) { sfxRaw[name + '\u0000' + i] = b; if (actx) decode(); } }).catch(() => {});
      });
    }), ds = Object.entries(C.sfxFiles);
    nap(ds.filter(x => NGAY.includes(x[0]))); LP.ranh.then(() => nap(ds.filter(x => !NGAY.includes(x[0]))));
  }

  // ---------- nhạc nền theo tâm trạng ----------
  const music = LP.music = {
    on: false, mood: 'menu', el: null, els: {}, idx: {},
    vol() { return (C.moodVol[this.mood] || .45) * (P.mvol == null ? .8 : P.mvol); },
    url(m) { const L = C.moods[m] || C.moods.menu || []; if (!L.length) return null; const i = (this.idx[m] || 0) % L.length; return L[i]; },
    get(url) {
      let e = this.els[url];
      if (!e) { e = new Audio(url); e.loop = true; e.preload = 'auto'; e.addEventListener('error', () => { e._bad = true; }); this.els[url] = e; }
      return e;
    },
    fade(el, to, ms, done) {
      const from = LumaVol.get(el), t0 = performance.now(); clearInterval(el._f);
      el._f = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); LumaVol.set(el, from + (to - from) * k); if (k >= 1) { clearInterval(el._f); done && done(); } }, 30);
    },
    swap() {
      const url = this.url(this.mood); if (!url) return;
      const next = this.get(url); if (next._bad) return;
      if (next === this.el) { this.fade(next, this.vol(), 900); return; }   // sảnh và bàn dùng chung bài: chỉ đổi độ to, nhạc không ngắt
      const old = this.el; this.el = next;
      if (old) this.fade(old, 0, 900, () => old.pause());
      LumaVol.set(next, 0); next.play().then(() => this.fade(next, this.vol(), 1200)).catch(e => { if (e && e.name === 'NotAllowedError' && this.el === next) { this.el = null; this.on = false; } });   // chưa chạm màn hình: lần chạm sau thử lại
    },
    set(m) { if (m === this.mood) return; if (C.moods[m] && C.moods[m].length > 1) this.idx[m] = (this.idx[m] || 0) + 1; this.mood = m; if (this.on) this.swap(); },
    start() { if (this.on || !P.music || !this.url(this.mood)) return;   // tiếng nút gọi sớm khi chưa có danh sách bài: đừng bật cờ, không thì sảnh im mãi
      this.on = true; this.swap(); },
    stop() { this.on = false; if (this.el) { const e = this.el; this.el = null; this.fade(e, 0, 400, () => e.pause()); } },
    duck(ms) { const e = this.el; if (!e || !this.on) return; this.fade(e, this.vol() * .25, 250); setTimeout(() => { if (this.el === e && this.on) this.fade(e, this.vol(), 1200); }, ms); },
    volNow() { if (this.el && this.on) this.fade(this.el, this.vol(), 150); }
  };

  // ---------- rung ----------
  LP.buzz = function (kind) {
    if (!P.hap) return;
    const mau = Array.isArray(kind) ? kind : null; if (mau) kind = 'heavy';      // mảng: nhịp rung riêng [rung, nghỉ, rung…] ms; app gốc thì thành một cú mạnh
    if (P.calm && kind === 'heavy') kind = 'mid'; // chế độ giảm chuyển động: bớt rung mạnh
    try {
      const H = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Haptics;
      if (H) { H.impact({ style: kind === 'heavy' ? 'HEAVY' : kind === 'mid' ? 'MEDIUM' : 'LIGHT' }); return; }
      if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(mau && !P.calm ? mau : kind === 'heavy' ? [30, 40, 30] : kind === 'mid' ? 22 : 10);
    } catch (e) {}
  };

  // ---------- toast, bảng ----------
  let toastT = 0;
  LP.toast = function (t, ms) { const e = $('toast'); if (!e) return; e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), ms || 2600); };
  LP.open = id => { LP.ac(); $(id).classList.add('on'); };
  LP.close = id => $(id).classList.remove('on');

  // ---------- cài đặt (bảng #settings) ----------
  LP.applyPrefs = function () { document.body.classList.toggle('calm', !!P.calm); if (!P.music) music.stop(); else if (actx) music.start(); };      // chưa chạm lần nào thì trình duyệt không cho phát: khỏi tải nhạc, chạm rồi tự bật
  function wireSettings() {
    if (!$('settings')) return;
    const sync = () => { $('oSfx').checked = P.sfx; $('oMusic').checked = P.music; $('oHap').checked = P.hap; $('oCalm').checked = P.calm; };
    LP.openSettings = () => { sync(); LP.open('settings'); LP.acct && LP.acct.paint(); };
    $('setClose').onclick = () => LP.close('settings');
    $('settings').onclick = e => { if (e.target === $('settings')) LP.close('settings'); };
    $('oMvol').value = Math.round((P.mvol == null ? .8 : P.mvol) * 100); $('oSvol').value = Math.round((P.svol == null ? .9 : P.svol) * 100);
    $('oMvol').oninput = e => { P.mvol = e.target.value / 100; music.volNow(); }; $('oMvol').onchange = LP.savePrefs;
    $('oSvol').oninput = e => { P.svol = e.target.value / 100; if (sfxBus) sfxBus.gain.value = P.svol; }; $('oSvol').onchange = () => { LP.savePrefs(); LP.sfx('tap'); };
    $('oSfx').onchange = e => { P.sfx = e.target.checked; LP.savePrefs(); LP.applyPrefs(); if (P.sfx) LP.sfx('tap'); };
    $('oMusic').onchange = e => { P.music = e.target.checked; LP.savePrefs(); LP.ac(); LP.applyPrefs(); };
    $('oHap').onchange = e => { P.hap = e.target.checked; LP.savePrefs(); LP.buzz('mid'); };
    $('oCalm').onchange = e => { P.calm = e.target.checked; LP.savePrefs(); LP.applyPrefs(); };
  }

  // ---------- ghi công, phiên bản ----------
  function wireCredits() {
    document.querySelectorAll('.auth').forEach(e => e.textContent = C.author);
    document.querySelectorAll('.verS').forEach(e => e.textContent = 'Phiên bản ' + C.version + (C.build ? ' · ' + C.build : ''));
    document.querySelectorAll('.appName').forEach(e => e.textContent = C.name);
    let tuCaiDat = false;      // mở từ Cài đặt thì đóng là về Cài đặt
    LP.openCredits = e => { if (e && e.preventDefault) e.preventDefault(); tuCaiDat = $('settings').classList.contains('on'); LP.close('settings'); LP.open('credits'); };
    document.querySelectorAll('[data-credits]').forEach(b => b.onclick = LP.openCredits);
    if ($('credClose')) $('credClose').onclick = () => { LP.close('credits'); if (tuCaiDat) LP.open('settings'); tuCaiDat = false; };
  }

  // ---------- góp ý (máy chủ server/src/inbox.js) ----------
  function wireFeedback() {
    if (!$('fbSheet')) return;
    const maBan = () => { try { const m = JSON.parse(localStorage.getItem('lpMe') || '{}'); return m.c && localStorage.getItem('lpFrOff') !== '1' ? { c: m.c, k: m.k } : {}; } catch (e) { return {}; } };   // để tác giả trả lời được ở sảnh
    let fbTuCaiDat = false;      // mở từ Cài đặt thì đóng xong về lại Cài đặt
    LP.openFeedback = () => { fbTuCaiDat = $('settings').classList.contains('on'); LP.close('settings'); LP.open('fbSheet'); setTimeout(() => $('fbMsg').focus(), 150); };
    $('fbClose').onclick = () => { LP.close('fbSheet'); if (fbTuCaiDat) LP.open('settings'); fbTuCaiDat = false; };
    $('fbSend').onclick = async () => {
      const msg = $('fbMsg').value.trim(); if (msg.length < 3) { LP.toast('Viết vài chữ trước khi gửi nhé.'); $('fbMsg').focus(); return; }
      if (!C.api) { LP.toast('Máy chủ góp ý chưa bật ở bản thử này.'); return; }
      const b = $('fbSend'); b.disabled = true; b.textContent = 'Đang gửi…';
      try {
        const r = await fetch(C.api + '/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ msg, contact: $('fbWho').value.trim(), ver: C.version, plat: LP.IS_APP ? 'android' : LP.IS_IOS ? 'ios-web' : 'web', ...maBan() }) });
        if (r.status === 429) LP.toast('Bạn đã gửi nhiều góp ý, nghỉ một lát rồi gửi tiếp nhé.');
        else if (!r.ok) throw new Error(r.status);
        else { $('fbMsg').value = ''; LP.close('fbSheet'); LP.sfx('coin'); LP.toast('Cảm ơn bạn! Góp ý đã tới tác giả.'); }
      } catch (e) { LP.toast('Chưa gửi được (mạng?). Lời nhắn vẫn còn, thử lại nhé.'); }
      finally { b.disabled = false; b.textContent = 'Gửi góp ý'; }
    };
  }

  // ---------- bảng tải APK (khi có bản Android phát hành qua GitHub Releases) ----------
  function wireApk() {
    const A = C.apk; if (!$('apkSheet') || !A) return;
    LP.openApk = () => {
      $('apkTech').innerHTML = `Phiên bản ${A.ver} · ${A.mb} MB · gói <b>${A.pkg}</b><br>SHA-256 của tệp APK:<code>${A.sha}</code>SHA-256 chứng chỉ ký:<code>${A.cert}</code>`;
      if ($('apkVT')) $('apkVT').href = 'https://www.virustotal.com/gui/file/' + A.sha;
      $('apkIab').hidden = !LP.IAB; $('apkGo').textContent = LP.IAB ? 'Mở bằng Chrome để tải' : 'Tải · ' + A.mb + ' MB'; LP.open('apkSheet');
    };
    $('apkClose').onclick = $('apkWeb').onclick = () => LP.close('apkSheet');
    $('apkGo').onclick = () => {
      if (LP.IAB && /Android/i.test(navigator.userAgent)) {
        const u = C.site.replace(/^https?:\/\//, '');
        location.href = 'intent://' + u + '?apk=1#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(C.site + '?apk=1') + ';end'; return;
      }
      location.href = A.url; setTimeout(() => LP.close('apkSheet'), 400);
    };
    $('apkCopy').onclick = async () => { try { await navigator.clipboard.writeText(A.url); LP.toast('Đã chép link. Mở Chrome, dán vào ô địa chỉ rồi bấm Đi.'); } catch (e) { prompt('Chép link này rồi dán vào Chrome:', A.url); } };
  }

  // ---------- cảm giác app ----------
  function appFeel() {
    ['contextmenu', 'selectstart', 'dragstart'].forEach(t => document.addEventListener(t, e => { if (!(e.target.closest && e.target.closest('input,textarea'))) e.preventDefault(); }));
    // link ngoài: trong app Android mở bằng trình duyệt của máy (WebView không mở tab mới)
    document.addEventListener('click', e => {
      const a = e.target.closest && e.target.closest('a[href]'); if (!a) return; let href = a.getAttribute('href'); if (!href || href[0] === '#') return;
      if (!/^https?:/.test(href) && C.site) href = C.site + href.replace(/^\.\//, '');
      if (LP.IS_APP) { e.preventDefault(); location.href = href; }
    });
    // tiếng chạm nút, tiếng mở bảng
    document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (b && !b.disabled && !b.hasAttribute('data-silent')) LP.sfx('tap'); }, true);
    const mo = new MutationObserver(ms => ms.forEach(m => { const on = m.target.classList.contains('on'), was = (m.oldValue || '').split(/\s+/).includes('on'); if (on && !was) LP.sfx('open'); }));
    document.querySelectorAll('.modal').forEach(el => mo.observe(el, { attributes: true, attributeFilter: ['class'], attributeOldValue: true }));
    document.addEventListener('visibilitychange', () => {
      if (music.el && music.on) { if (document.hidden) music.el.pause(); else music.el.play().catch(() => {}); }
      if (actx) { if (document.hidden) actx.suspend(); else actx.resume(); }
    });
    document.addEventListener('pointerdown', () => LP.ac(), { once: true, capture: true });
    try { screen.orientation && screen.orientation.lock && screen.orientation.lock('portrait').catch(() => {}); } catch (e) {}
  }

  LP.setup = function (cfg) {
    Object.assign(C, cfg || {});
    loadPrefs(); preload(); appFeel(); wireSettings(); wireCredits(); wireFeedback(); wireApk(); LP.applyPrefs();
  };
})();
