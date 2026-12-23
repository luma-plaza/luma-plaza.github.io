/* LUMA ROE — bộ hiệu ứng âm thanh tổng hợp (WebAudio), nhiều lớp + vang nhẹ, không cần tệp âm thanh.
 * Dùng: RoeSound.play('no', {n: 4, combo: 2}) ... Âm lượng và bật/tắt theo lpPrefs (sfx, svol). Nhạc nền do roe.js lo. */
(function () {
  'use strict';
  const K_PREFS = 'lpPrefs';
  let pn = null, pt = -1e9; const prefs = () => { const t = performance.now(); if (pn && t - pt < 400) return pn; pt = t; try { pn = Object.assign({sfx: true, svol: .9}, JSON.parse(localStorage.getItem(K_PREFS) || 'null') || {}); } catch (e) { pn = {sfx: true, svol: .9}; } return pn; };
  let ac = null, master = null, wet = null, noiseBuf = null;
  // thang ngũ cung (C D E G A) trải hai quãng tám: combo càng cao nốt càng cao, nghe thành giai điệu
  const PENTA = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 784, 880, 1046.5, 1174.7, 1318.5, 1568, 1760];

  function ctx() {
    if (ac) return ac;
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .18;
      master = ac.createGain(); master.gain.value = 1; master.connect(comp).connect(ac.destination);
      // vang: xung nhiễu tắt dần ~0,8 giây
      const len = Math.floor(ac.sampleRate * .8), imp = ac.createBuffer(2, len, ac.sampleRate);
      for (let c = 0; c < 2; c++) { const d = imp.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
      const conv = ac.createConvolver(); conv.buffer = imp;
      wet = ac.createGain(); wet.gain.value = .22; conv.connect(wet).connect(master); wet.conv = conv;
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const n = noiseBuf.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
    } catch (e) { ac = null; }
    return ac;
  }
  const vol = () => { const p = prefs(); return p.sfx === false ? 0 : Math.max(0, Math.min(1, p.svol === undefined ? .9 : p.svol)); };

  // một nốt: dao động + vỏ âm lượng (attack ngắn, tắt dần), tùy chọn trượt tần số, lọc, gửi vang
  function tone(o) {
    const v = vol(); if (!v || !ctx()) return;
    const t0 = ac.currentTime + (o.at || 0), dur = o.dur || .15, peak = (o.vol || .1) * v;
    const osc = ac.createOscillator(), g = ac.createGain();
    osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(o.f, t0);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t0 + dur);
    if (o.detune) osc.detune.value = o.detune;
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(Math.max(.0002, peak), t0 + (o.atk || .006)); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    let out = osc;
    if (o.lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; out.connect(f); out = f; }
    out.connect(g); g.connect(master);
    if (o.rev) { const s = ac.createGain(); s.gain.value = o.rev; g.connect(s); s.connect(wet.conv); }
    osc.start(t0); osc.stop(t0 + dur + .05);
  }
  // nhiễu lọc (tiếng gió, tiếng "bụp", tiếng vỡ)
  function noise(o) {
    const v = vol(); if (!v || !ctx()) return;
    const t0 = ac.currentTime + (o.at || 0), dur = o.dur || .1, peak = (o.vol || .08) * v;
    const src = ac.createBufferSource(); src.buffer = noiseBuf; src.playbackRate.value = o.rate || 1;
    const f = ac.createBiquadFilter(); f.type = o.ftype || 'bandpass'; f.Q.value = o.q || 1;
    f.frequency.setValueAtTime(o.f || 1200, t0); if (o.to) f.frequency.exponentialRampToValueAtTime(Math.max(40, o.to), t0 + dur);
    const g = ac.createGain(); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(Math.max(.0002, peak), t0 + (o.atk || .004)); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    src.connect(f).connect(g); g.connect(master);
    if (o.rev) { const s = ac.createGain(); s.gain.value = o.rev; g.connect(s); s.connect(wet.conv); }
    src.start(t0, Math.random() * .5); src.stop(t0 + dur + .05);
  }
  const jit = (x, k) => x * (1 + (Math.random() - .5) * 2 * (k || .04));   // biến thiên nhỏ để khỏi lặp nhàm
  const note = i => PENTA[Math.max(0, Math.min(PENTA.length - 1, i))];

  const GIONG = {neon: 1500, guppy: 1150, angel: 980, goldfish: 820, betta: 640, koi: 520, discus: 440, arowana: 250};
  const KN = {                                                                                                     // tiếng riêng khi cá dùng kỹ năng
    goldfish() { for (let i = 0; i < 12; i++) tone({f: jit(1900 + (i % 4) * 330, .05), dur: .16, vol: .035, type: 'sine', at: .15 + i * .075, rev: .9}); },
    koi()      { [196, 293.7, 392].forEach((f, i) => tone({f, dur: 2, vol: .08 - i * .02, type: 'sine', at: .2, rev: 1})); noise({f: 900, to: 240, q: .5, dur: 1.4, vol: .06, atk: .3, rev: .8}); },
    angel()    { [261.6, 329.6, 392, 523.3].forEach((f, i) => tone({f: f * .94, to: f * 1.19, dur: 1, vol: .045, type: 'triangle', atk: .22, at: .2 + i * .02, rev: 1})); noise({f: 260, to: 2400, q: .7, dur: .6, vol: .12, atk: .15, at: .3}); },
    arowana()  { tone({f: 120, to: 62, dur: .8, vol: .2, type: 'sawtooth', lp: 640, atk: .05, rev: .6}); tone({f: 60, to: 34, dur: .9, vol: .24, type: 'sine'}); noise({f: 340, to: 3200, q: .5, dur: .6, vol: .2, atk: .2, at: .08, rev: .5}); },
    betta()    { noise({f: 500, to: 3000, q: .9, dur: .3, vol: .13, atk: .08}); tone({f: 300, to: 90, dur: .4, vol: .12, type: 'sawtooth', lp: 900, at: .12, rev: .5}); },
    neon()     { for (let i = 0; i < 7; i++) tone({f: 900 * Math.pow(1.19, i), dur: .07, vol: .03, type: 'square', lp: 3800, at: i * .035, rev: .7}); },
    guppy()    { [0, 2, 4, 5, 7, 9, 11].forEach((k, i) => tone({f: note(3 + k), dur: .26, vol: .045, type: 'sine', at: i * .05, rev: .9})); },
    discus()   { tone({f: 380, to: 2100, dur: .45, vol: .06, type: 'sawtooth', lp: 2600, rev: .8}); tone({f: 383, to: 2120, dur: .45, vol: .04, type: 'sine', rev: .8}); }
  };

  const LIB = {
    keo()    { tone({f: 190, to: 260, dur: .06, vol: .03, type: 'triangle'}); },                                    // kéo dây ná
    ban(a)   { tone({f: 520, to: 190, dur: .13, vol: .09, type: 'triangle'}); noise({f: 900, to: 3200, q: 1.1, dur: .14, vol: .06});
               if (a && a.sp) { tone({f: 880, to: 1760, dur: .3, vol: .05, type: 'sine', rev: .9}); } },
    tuong()  { tone({f: jit(760, .06), to: 520, dur: .05, vol: .035, type: 'sine'}); },
    dap()    { tone({f: jit(300, .06), to: 150, dur: .09, vol: .11, type: 'sine'}); noise({f: 1100, q: 1.4, dur: .04, vol: .03}); },
    no(a)    { const x = Math.min(9, (a && a.combo) | 0), n = Math.min(8, (a && a.n) || 3);                          // bọt nở: mỗi quả một nốt, chuỗi càng dài nốt càng cao
               for (let i = 0; i < n; i++) { const f = note(3 + Math.floor(x * .8) + i); tone({f: f * .97, to: f * 1.12, dur: .16, vol: .06, type: 'sine', at: i * .045, rev: .7}); noise({f: 2200 + i * 260, q: 3, dur: .035, vol: .03, at: i * .045}); } },
    rung(a)  { const m = (a && a.n) || 1, n = Math.min(12, m); for (let i = 0; i < n; i++) { tone({f: note(11 - i), dur: .34, vol: .045, type: 'triangle', at: .1 + i * .042, rev: .9}); if (m > 5) tone({f: note(11 - i) * 2.01, dur: .16, vol: .014, type: 'sine', at: .1 + i * .042, rev: 1}); }
               tone({f: 120, to: 46, dur: .3, vol: .1 + Math.min(.1, m * .008), type: 'sine', at: .1}); if (m >= 8) { tone({f: 82, to: 27, dur: .9, vol: .26, type: 'sine', at: .06}); noise({f: 260, to: 2600, q: .6, dur: .7, vol: .1, atk: .2, at: .1, rev: .8}); [0, 4, 7, 9].forEach((k, i) => tone({f: note(5 + k), dur: .9, vol: .035, type: 'triangle', at: .5 + i * .03, rev: 1})); } },
    nuoc()   { tone({f: jit(420, .25), to: jit(860, .2), dur: .07, vol: .035, type: 'sine', rev: .5}); },
    nap(a)   { tone({f: 700 + 900 * ((a && a.k) || 0), to: 900 + 1100 * ((a && a.k) || 0), dur: .07, vol: .022, type: 'sine', rev: .6}); },                 // hạt sáng vào cá: càng đầy càng cao
    tim(a)   { const k = (a && a.k) || 0, v = .1 + .17 * k; tone({f: 66, to: 40, dur: .16, vol: v, type: 'sine'}); tone({f: 58, to: 36, dur: .18, vol: v * .7, type: 'sine', at: .17 - .05 * k}); if (k > .5) { noise({f: 5200, q: 2, dur: .03, vol: .018 * k, at: 0}); noise({f: 5200, q: 2, dur: .03, vol: .014 * k, at: .28 - .06 * k}); } if (k > .8) tone({f: a.n % 2 ? 98 : 92.5, dur: .3, vol: .045, type: 'sawtooth', lp: 380}); },
    vung()   { [0, 3, 5, 8].forEach((k, i) => tone({f: note(k) / 2, dur: 1.6, vol: .05, type: 'triangle', atk: .2, at: i * .12, rev: 1})); noise({f: 200, to: 1400, q: .5, dur: 1.4, vol: .07, atk: .5, rev: .8}); },
    dem(a)   { tone({f: 520 + 46 * ((a && a.k) | 0), dur: .05, vol: .035, type: 'triangle'}); },
    kyluc()  { [0, 2, 4, 7, 9, 12].forEach((k, i) => { tone({f: note(2 + k), dur: .7, vol: .06, type: 'triangle', at: i * .07, rev: 1}); tone({f: note(2 + k) * 1.005, dur: .7, vol: .03, type: 'sawtooth', lp: 1800, at: i * .07, rev: 1}); }); tone({f: 98, to: 65, dur: .8, vol: .16, type: 'sine', at: .35}); },
    ca(a)    { const id = a.id, f = GIONG[id] || 900, b = (x, y, at, d, v) => tone({f: f * x, to: f * y, dur: d || .09, vol: v || .05, type: f < 500 ? 'triangle' : 'sine', at: at || 0, rev: .7});      // mỗi loài một giọng
               if (a.k === 'chao') { b(1, 1.35); b(1.2, 1.7, .1); } else if (a.k === 'vui') { b(1, 1.5); b(1.25, 1.9, .08); b(1.5, 2.3, .16, .13); } else if (KN[id]) KN[id](); },
    nhum()   { tone({f: 130, to: 34, dur: .5, vol: .3, type: 'sine'}); noise({f: 900, to: 110, q: .6, dur: .45, vol: .17, rev: .5}); },
    doi()    { tone({f: 440, to: 600, dur: .06, vol: .05, type: 'triangle'}); tone({f: 600, to: 430, dur: .07, vol: .04, type: 'triangle', at: .05}); },
    day()    { [0, 2, 4].forEach((k, i) => tone({f: note(6 + k), dur: .3, vol: .06, type: 'sine', at: i * .07, rev: .9})); },
    kn()     { [0, 2, 4, 7].forEach((k, i) => tone({f: note(4 + k), dur: .45, vol: .06, type: 'triangle', at: i * .05, rev: 1})); noise({f: 500, to: 5200, q: 1, dur: .5, vol: .07, atk: .08, rev: .6}); },
    muc()    { tone({f: 300, to: 420, dur: .16, vol: .05, type: 'sine', rev: .6}); tone({f: 420, to: 330, dur: .18, vol: .05, type: 'sine', at: .16, rev: .6}); },
    bat()    { [5, 7, 9, 12].forEach((k, i) => tone({f: note(k), dur: .3, vol: .07, type: 'triangle', at: i * .06, rev: .9})); },
    phun()   { noise({f: 700, to: 160, q: .8, dur: .4, vol: .13}); tone({f: 240, to: 110, dur: .3, vol: .07, type: 'sawtooth', lp: 600}); },
    dut()    { tone({f: 330, to: 230, dur: .16, vol: .04, type: 'triangle'}); },
    cap()    { [0, 2, 4, 7].forEach((k, i) => tone({f: note(5 + k), dur: .35, vol: .06, type: 'triangle', at: i * .08, rev: .8})); },
    nguy()   { tone({f: 62, to: 48, dur: .5, vol: .24, type: 'sine'}); tone({f: 93, to: 70, dur: .5, vol: .08, type: 'sawtooth', lp: 320}); },
    me()     { tone({f: 78, to: 30, dur: 1.3, vol: .32, type: 'sine'}); tone({f: 156, to: 58, dur: 1.1, vol: .1, type: 'sawtooth', lp: 420, rev: .8}); noise({f: 300, to: 1500, q: .5, dur: .8, vol: .16, atk: .25, at: .15, rev: .5}); },
    xo()     { noise({f: 420, to: 180, q: .8, dur: .25, vol: .1}); tone({f: 200, to: 110, dur: .2, vol: .07, type: 'sine'}); },
    sao(a)   { const i = (a && a.i) | 0; tone({f: note(7 + i * 2), dur: .5, vol: .09, type: 'triangle', rev: 1}); tone({f: note(7 + i * 2) * 2, dur: .4, vol: .03, type: 'sine', rev: 1}); },
    thang()  { [0, 2, 4, 5, 7, 9].forEach((k, i) => tone({f: note(4 + k), dur: .5, vol: .065, type: 'triangle', at: i * .08, rev: 1})); },
    thua()   { [6, 4, 2, 0].forEach((k, i) => tone({f: note(k) / 2, dur: .45, vol: .08, type: 'triangle', at: i * .13, rev: .8})); },
    vang()   { tone({f: 1320, dur: .12, vol: .07, type: 'sine', rev: .5}); tone({f: 1760, dur: .26, vol: .07, type: 'sine', at: .09, rev: .8}); },
    cham()   { tone({f: 700, to: 860, dur: .05, vol: .04, type: 'triangle'}); }
  };
  function play(name, arg) { try { if (LIB[name]) LIB[name](arg); } catch (e) {} }
  function unlock() { if (ctx() && ac.state === 'suspended') ac.resume(); }
  window.RoeSound = {play, unlock};
})();
