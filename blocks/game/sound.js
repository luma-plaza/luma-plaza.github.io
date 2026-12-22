/* LUMA BLOCKS — bộ hiệu ứng âm thanh tổng hợp (WebAudio), nhiều lớp + vang nhẹ, không cần tệp âm thanh.
 * Dùng: BlocksSound.play('lock', {col: 4}) ... Âm lượng và bật/tắt theo lpPrefs (sfx, svol). Nhạc nền do blocks.js lo. */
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
    move()   { noise({f: 2400, q: 4, dur: .022, vol: .03}); tone({f: jit(330, .03), dur: .025, vol: .018, type: 'triangle'}); },
    rotate() { tone({f: jit(560, .03), to: 720, dur: .045, vol: .035, type: 'triangle'}); noise({f: 3200, q: 3, dur: .03, vol: .02}); },
    hold()   { noise({f: 500, to: 2600, q: 1.4, dur: .16, vol: .06, atk: .03}); tone({f: 420, to: 640, dur: .12, vol: .04, type: 'sine'}); },
    lock(a)  { const col = Math.max(0, Math.min(9, (a && a.col) | 0));
               if (!a || a.thud !== false) { tone({f: jit(150, .05), to: 64, dur: .09, vol: .16, type: 'sine'}); noise({f: 700, q: .8, dur: .045, vol: .05}); }   // tiếng thịch (thả mạnh đã có tiếng riêng)
               tone({f: note(col), dur: .22, vol: .035, type: 'triangle', rev: .5, atk: .003}); },   // nốt nhỏ theo cột: nghe có giai điệu
    drop(a)  { const n = Math.min(1, ((a && a.cells) || 8) / 14);
               tone({f: 170, to: 44, dur: .2 + n * .08, vol: .22 + n * .1, type: 'sine'});
               noise({f: 380, to: 90, q: .7, dur: .17, vol: .1 + n * .06});
               tone({f: 1300, to: 400, dur: .05, vol: .04, type: 'square'}); },
    clear(a) { const n = Math.max(1, Math.min(4, (a && a.lines) | 0)), base = [0, 2, 3, 4, 5][n];
               for (let i = 0; i <= n; i++) {                                    // chuỗi nốt đi lên, dài theo số hàng
                 tone({f: note(base + i * 2), dur: .28 + n * .05, vol: .07, type: 'triangle', at: i * .055, rev: .7});
                 tone({f: note(base + i * 2) * 2, dur: .2, vol: .025, type: 'sine', at: i * .055 + .01, rev: .9});
               }
               noise({f: 1800, to: 5200, q: .9, dur: .22 + n * .04, vol: .05 + n * .012, rev: .5});       // tiếng ngọc vỡ rào rào
               if (n >= 3) tone({f: 90, to: 38, dur: .4, vol: .2, type: 'sine'});                          // bụp trầm
               if (n === 4) { tone({f: note(7), dur: .9, vol: .07, type: 'sine', at: .18, rev: 1}); noise({f: 900, to: 160, q: .6, dur: .5, vol: .09, atk: .01}); } },
    combo(a) { const i = Math.min(PENTA.length - 3, Math.max(1, (a && a.combo) | 0) + 1);                    // mỗi combo một nốt cao hơn
               tone({f: note(i), dur: .32, vol: .075, type: 'sine', rev: .9, at: .12});
               tone({f: note(i) * 2.005, dur: .22, vol: .03, type: 'sine', rev: 1, at: .12}); },
    perfect(){ for (let i = 0; i < 9; i++) tone({f: note(3 + i), dur: .5, vol: .065, type: 'triangle', at: i * .06, rev: 1});
               noise({f: 2000, to: 8000, q: .8, dur: .7, vol: .07, rev: .8}); tone({f: 80, to: 36, dur: .6, vol: .22, type: 'sine'}); },
    level()  { [0, 2, 4, 7].forEach((s, i) => tone({f: note(5 + s), dur: .35, vol: .07, type: 'triangle', at: i * .08, rev: .8}));
               noise({f: 600, to: 4200, q: 1.2, dur: .36, vol: .05, atk: .06}); },
    gold()   { tone({f: 1320, dur: .12, vol: .07, type: 'sine', rev: .5}); tone({f: 1760, dur: .26, vol: .07, type: 'sine', at: .09, rev: .8}); tone({f: 2640, dur: .2, vol: .03, type: 'sine', at: .12, rev: 1}); },
    danger() { tone({f: 62, to: 52, dur: .16, vol: .17, type: 'sine'}); tone({f: 62, to: 52, dur: .16, vol: .12, type: 'sine', at: .2}); },
    over()   { tone({f: 330, to: 110, dur: .9, vol: .09, type: 'sawtooth', lp: 900}); tone({f: 262, to: 82, dur: 1, vol: .08, type: 'sawtooth', lp: 700, at: .12});
               tone({f: 80, to: 30, dur: 1.1, vol: .22, type: 'sine', at: .05}); noise({f: 1200, to: 120, q: .6, dur: .8, vol: .06, rev: .6}); },
    tick(a)  { tone({f: (a && a.go) ? 880 : 520, dur: (a && a.go) ? .26 : .09, vol: .08, type: (a && a.go) ? 'triangle' : 'sine', rev: (a && a.go) ? .6 : 0}); },
    start()  { tone({f: 440, to: 880, dur: .14, vol: .06, type: 'triangle'}); },
    buy()    { LIB.gold(); }
  };
  function play(name, arg) { try { if (LIB[name]) LIB[name](arg); } catch (e) {} }
  function unlock() { if (ctx() && ac.state === 'suspended') ac.resume(); }
  window.BlocksSound = {play, unlock};
})();
