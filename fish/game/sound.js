/* LUMA REEF — âm thanh.
   Tiếng chất liệu: audio/tieng.m4a (làm bằng tools/lam_tieng.py). Nhạc: ngày / đêm theo giờ thật. Nền nước: mỗi bể một tiếng riêng.
   Theo lpPrefs (music, mvol, sfx, svol); chỉ bắt đầu sau lần chạm đầu; im khi tab ẩn. */
window.ReefSound = (() => {
  'use strict';
  const T = window.REEF_TIENG, prefs = () => { try { return JSON.parse(localStorage.getItem('lpPrefs')) || {}; } catch (e) { return {}; } };
  const NEN = {freshwater: 'nen-ngot', tropical: 'nen-thuysinh', royal: 'nen-hoanggia'}, TO = {rac: .5, dop: .55, quay: .4, kinh: .7, nut: .8, tom: .85, roi: .7, lon: .6, giot: .4};
  let ac, buf, lech = 0, be = '', ngam = false, bat = false; const cuoi = {};
  function ctx() {
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; }
  }
  const nhac = () => { const p = prefs(); return p.music === false ? 0 : p.mvol === undefined ? .8 : p.mvol; };
  const tieng = () => { const p = prefs(); return p.sfx === false ? 0 : p.svol === undefined ? .9 : p.svol; };

  // Vòng lặp không hở: gần hết bài thì bản thứ hai vào dần, bản đầu ra dần
  function Vong(ten, noi) {
    const to = [0, 0], a = [0, 1].map(() => { const x = new Audio('audio/' + ten + '.m4a'); x.preload = 'none'; return x; });
    let g = null, i = 0, v = 0, dich = 0;
    return {
      ten, dat: x => { dich = x; }, het: () => dich === 0 && v < .002,
      nhip(dt) {
        v += Math.max(-dt * .5, Math.min(dt * .5, dich - v));
        if (v < .002 && dich === 0) { a.forEach(x => { if (!x.paused) x.pause(); }); return; }
        if (!g) { try { g = a.map(x => { const n = ac.createGain(); n.gain.value = 0; ac.createMediaElementSource(x).connect(n).connect(ac.destination); return n; }); } catch (e) { g = []; } }
        const x = a[i];
        if (x.paused) { const p = x.play(); if (p && p.catch) p.catch(() => {}); }
        if (x.duration && x.currentTime > x.duration - noi) { i = 1 - i; a[i].currentTime = 0; const p = a[i].play(); if (p && p.catch) p.catch(() => {}); }
        a.forEach((y, k) => { to[k] += Math.max(-dt / noi, Math.min(dt / noi, (k === i ? 1 : 0) - to[k])); const m = v * Math.sin(to[k] * Math.PI / 2); if (g[k]) g[k].gain.value = m; else y.volume = Math.min(1, m); if (k !== i && to[k] <= 0 && !y.paused) y.pause(); });
      }
    };
  }
  const vong = new Map(), lay = (ten, noi) => vong.get(ten) || (vong.set(ten, Vong(ten, noi)), vong.get(ten));
  function nhip() {
    if (!bat || !ac) return;
    const dem = window.ReefGio && ReefGio().night > .5, bai = dem ? 'nhac-dem' : 'nhac-ngay', im = document.hidden || !!window.LumaXem;
    vong.forEach(x => x.dat(0));
    if (!im) {
      if (nhac() > 0) lay(bai, 5).dat(nhac() * (ngam ? .16 : .42));                 // ngắm bể: nhạc lùi lại, tiếng nước tiến lên
      if (be && tieng() > 0) lay(NEN[be], 3).dat(tieng() * (ngam ? .62 : .24));
    }
    vong.forEach(x => x.nhip(.1));
  }
  function dau() {
    removeEventListener('pointerdown', dau, true); removeEventListener('keydown', dau, true);
    if (!ctx()) return; bat = true; setInterval(nhip, 100); nhip();
    if (T) fetch('audio/tieng.m4a?v=1').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).then(b => {
      const d = b.getChannelData(0); let k = 0; while (k < d.length && Math.abs(d[k]) < .05) k++;
      lech = k / b.sampleRate - T.dau; buf = b;
    }).catch(() => {});
  }
  addEventListener('pointerdown', dau, true); addEventListener('keydown', dau, true);
  document.addEventListener('visibilitychange', () => { if (bat) nhip(); });

  // x: vị trí ngang 0..1 trong bể (nghe lệch trái phải)
  function play(ten, x, to = 1) {
    const v = tieng(); if (!v || !buf || !T.v[ten] || document.hidden) return false;
    const c = ctx(), ds = T.v[ten]; let k; do k = Math.floor(Math.random() * ds.length); while (ds.length > 1 && k === cuoi[ten]); cuoi[ten] = k;
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = buf; s.playbackRate.value = .94 + Math.random() * .12; g.gain.value = v * (TO[ten] || .6) * to;
    let ra = g; if (x !== undefined && c.createStereoPanner) { ra = c.createStereoPanner(); ra.pan.value = Math.max(-.7, Math.min(.7, (x - .5) * 1.4)); g.connect(ra); }
    s.connect(g); ra.connect(c.destination); s.start(0, Math.max(0, ds[k][0] + lech), ds[k][1]); return true;
  }
  return {play, tank: id => { be = id; }, watch: on => { ngam = on; }, ctx, volume: tieng, _vong: vong};
})();
