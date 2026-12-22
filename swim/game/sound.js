/* LUMA SWIM — bộ hiệu ứng âm thanh tổng hợp (WebAudio) nhiều lớp + vang nước, không cần tệp âm thanh.
 * Dùng: SwimSound.play("pearl", {combo: 3}) ... Âm lượng và bật/tắt theo lpPrefs (sfx, svol). Nhạc nền do swim.js lo. */
(function () {
  'use strict';
  const K_PREFS = 'lpPrefs';
  const prefs = () => { try { return Object.assign({sfx: true, svol: .9}, JSON.parse(localStorage.getItem(K_PREFS) || 'null') || {}); } catch (e) { return {sfx: true, svol: .9}; } };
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

  const LIB = {
    // ngọc trai: chuông nước, mỗi combo một nốt cao hơn trên thang ngũ cung
    pearl(a) { const c = Math.max(1, Math.min(12, (a && a.combo) | 0 || 1)), f = note(4 + c);
               tone({f, dur: .3, vol: .08, type: 'sine', rev: .9, atk: .004});
               tone({f: f * 2.005, dur: .22, vol: .03, type: 'sine', rev: 1, at: .012});
               tone({f: f * 3, dur: .14, vol: .014, type: 'triangle', at: .02});
               if (c >= 4) tone({f: f / 2, dur: .3, vol: .04, type: 'sine', at: .03, rev: .6}); },
    lane()   { noise({f: 900, to: 2600, q: 1.2, dur: .07, vol: .035, atk: .012}); tone({f: jit(300, .04), to: 380, dur: .06, vol: .02, type: 'sine'}); },
    jump()   { noise({f: 500, to: 3000, q: 1, dur: .18, vol: .05, atk: .03}); tone({f: 300, to: 620, dur: .15, vol: .05, type: 'sine', rev: .4}); },
    dive()   { noise({f: 2800, to: 400, q: 1, dur: .22, vol: .05, atk: .02}); tone({f: 520, to: 200, dur: .2, vol: .05, type: 'sine', rev: .4}); },
    land()   { noise({f: 600, q: .8, dur: .09, vol: .045}); tone({f: 140, to: 70, dur: .1, vol: .1, type: 'sine'}); },
    near()   { noise({f: 3600, to: 900, q: 2, dur: .16, vol: .07, atk: .01}); tone({f: 880, to: 1320, dur: .12, vol: .04, type: 'triangle', rev: .5}); },
    hit()    { tone({f: 120, to: 44, dur: .3, vol: .26, type: 'sine'}); noise({f: 1400, to: 140, q: .7, dur: .26, vol: .1, rev: .4});
               tone({f: 240, to: 90, dur: .16, vol: .06, type: 'sawtooth', lp: 800}); },
    ring()   { [0, 2, 4, 7].forEach((s, i) => tone({f: note(5 + s), dur: .3, vol: .07, type: 'triangle', at: i * .05, rev: .8}));
               noise({f: 700, to: 5200, q: 1.1, dur: .4, vol: .06, atk: .05, rev: .5}); },
    chest()  { tone({f: note(5), dur: .16, vol: .08, type: 'triangle', rev: .5}); tone({f: note(7), dur: .16, vol: .08, type: 'triangle', at: .07, rev: .6});
               tone({f: note(10), dur: .36, vol: .08, type: 'sine', at: .14, rev: 1}); noise({f: 2400, to: 6000, q: 1.4, dur: .3, vol: .05, at: .12, rev: .8}); },
    turn()   { noise({f: 500, to: 2400, q: 1.2, dur: .2, vol: .05, atk: .04}); tone({f: 440, to: 660, dur: .14, vol: .04, type: 'triangle', rev: .4}); },
    rampUp() { [0, 2, 4].forEach((s, i) => tone({f: note(4 + s), dur: .25, vol: .06, type: 'triangle', at: i * .06, rev: .7})); },
    rampDown(){ tone({f: 440, to: 300, dur: .16, vol: .04, type: 'sine', rev: .4}); },
    shark()  { noise({f: 400, to: 2200, q: 1.1, dur: .45, vol: .06, atk: .12, rev: .5}); tone({f: 140, to: 260, dur: .4, vol: .05, type: 'sawtooth', lp: 600}); },
    rumble() { tone({f: 70, to: 48, dur: .6, vol: .16, type: 'sine'}); noise({f: 200, q: .7, dur: .6, vol: .08, atk: .05}); },
    zone()   { tone({f: 196, to: 392, dur: .7, vol: .05, type: 'sine', rev: 1, atk: .08}); noise({f: 300, to: 1800, q: .8, dur: .7, vol: .04, atk: .15, rev: .8}); },
    gold()   { tone({f: 1320, dur: .12, vol: .07, type: 'sine', rev: .5}); tone({f: 1760, dur: .26, vol: .07, type: 'sine', at: .09, rev: .8}); tone({f: 2640, dur: .2, vol: .03, type: 'sine', at: .12, rev: 1}); },
    heart()  { tone({f: 62, to: 52, dur: .16, vol: .15, type: 'sine'}); tone({f: 62, to: 52, dur: .16, vol: .1, type: 'sine', at: .2}); },
    over()   { tone({f: 330, to: 110, dur: 1, vol: .09, type: 'sawtooth', lp: 900}); tone({f: 262, to: 82, dur: 1.1, vol: .08, type: 'sawtooth', lp: 700, at: .12});
               tone({f: 80, to: 30, dur: 1.2, vol: .22, type: 'sine', at: .05}); noise({f: 1200, to: 120, q: .6, dur: .9, vol: .06, rev: .7}); },
    tick(a)  { tone({f: (a && a.go) ? 880 : 520, dur: (a && a.go) ? .26 : .09, vol: .08, type: (a && a.go) ? 'triangle' : 'sine', rev: (a && a.go) ? .6 : 0}); },
    start()  { tone({f: 440, to: 880, dur: .14, vol: .06, type: 'triangle'}); },
    buy()    { LIB.gold(); }
  };
  function play(name, arg) { try { if (LIB[name]) LIB[name](arg); } catch (e) {} }
  function unlock() { if (ctx() && ac.state === 'suspended') ac.resume(); }
  window.SwimSound = {play, unlock};
})();
