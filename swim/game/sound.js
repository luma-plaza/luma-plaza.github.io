/* LUMA SWIM — âm thanh: tiếng chất liệu thật (audio/tieng.m4a, làm bằng tools/lam_tieng.py), chuông và nốt tổng hợp, nhạc ba lớp khớp nhau (audio/nhac-*.m4a, tools/lam_nhac.py),
 * mỗi vùng một không gian vang, lặn hoặc va thì mọi tiếng đục lại. Chưa tải xong tệp thì dùng tiếng tổng hợp.
 * SwimSound.play('pearl', {combo: 3}) · .vung('cave') · .duc(0..1) · .nhac(bật, nhỏ) · .lop({nhanh, cao, tim1}). Âm lượng, bật/tắt theo lpPrefs (sfx, svol, music, mvol). */
(function () {
  'use strict';
  const K_PREFS = 'lpPrefs';
  const prefs = () => { try { return Object.assign({sfx: true, svol: .9}, JSON.parse(localStorage.getItem(K_PREFS) || 'null') || {}); } catch (e) { return {sfx: true, svol: .9}; } };
  const SRC = document.currentScript.src, url = f => new URL('../audio/' + f, SRC);
  let ac = null, master = null, wet = null, noiseBuf = null, loc = null, conv = null, bank = null, vungNay = '';
  // thang ngũ cung (C D E G A) trải hai quãng tám: combo càng cao nốt càng cao, nghe thành giai điệu
  const PENTA = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 784, 880, 1046.5, 1174.7, 1318.5, 1568, 1760];

  function ctx() {
    if (ac) return ac;
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .18;
      master = ac.createGain(); master.gain.value = 1; loc = ac.createBiquadFilter(); loc.type = 'lowpass'; loc.frequency.value = 19000; loc.Q.value = .5; master.connect(comp).connect(loc).connect(ac.destination);
      conv = ac.createConvolver(); wet = ac.createGain(); wet.gain.value = .22; conv.connect(wet).connect(master); wet.conv = conv; vung('reef'); impSan(['cave', 'current', 'wreck', 'abyss']);
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const n = noiseBuf.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
      tai('tieng.m4a?v=1').then(b => { bank = b; }).catch(() => {});
    } catch (e) { ac = null; }
    return ac;
  }
  const tai = f => fetch(url(f)).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => { const p = ac.decodeAudioData(b, ok, no); if (p && p.catch) p.catch(() => {}); }));
  /* không gian vang: rạn thoáng, hang vang dài và tối, hải lưu ngắn và khô */
  const VANG = {reef: [.8, 2.6, .22, 1], cave: [2.6, 2.1, .5, .35], current: [.5, 3, .14, 1], wreck: [1.5, 2.3, .34, .5], abyss: [3, 1.9, .46, .25]}, imps = {};
  // tính sẵn từng vùng lúc rảnh: hang vang 2,6 giây là hơn 200.000 mẫu, tính lúc qua vùng thì khựng
  function imp(v) {
    if (imps[v]) return imps[v]; const [giay, mu, , sang] = VANG[v], len = Math.floor(ac.sampleRate * giay), b = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < len; i++) { y += ((Math.random() * 2 - 1) - y) * sang; d[i] = y * Math.pow(1 - i / len, mu); } }
    return imps[v] = b;
  }
  const ranh = f => window.requestIdleCallback ? requestIdleCallback(f, {timeout: 1500}) : setTimeout(f, 60);
  function impSan(ds) { if (ds.length) ranh(() => { imp(ds[0]); impSan(ds.slice(1)); }); }
  function vung(v) {
    if (!ac || v === vungNay || !VANG[v]) return; vungNay = v; const to = VANG[v][2];
    conv.buffer = imp(v); wet.gain.setTargetAtTime(to, ac.currentTime, .3);
  }
  let ducNay = 0;
  function duc(k) { if (!ac || Math.abs(k - ducNay) < .04 && !(k === 0 && ducNay)) return; ducNay = k; loc.frequency.setTargetAtTime(19000 * Math.pow(.035, k), ac.currentTime, .035); }
  /* phát một tiếng thật; trả false nếu chưa có để dùng tiếng tổng hợp */
  let lan = {};
  function that(ten, o = {}) {
    const v = vol(), T = window.SWIM_TIENG; if (!v || !ctx() || !bank || !T || !(T.v[ten] || []).length) return false;
    const ds = T.v[ten]; let i = Math.floor(Math.random() * ds.length); if (i === lan[ten]) i = (i + 1) % ds.length; lan[ten] = i;
    const [t, d] = ds[i], src = ac.createBufferSource(), g = ac.createGain(), t0 = ac.currentTime + (o.at || 0); src.buffer = bank; src.playbackRate.value = o.cao ? o.cao : 1 + (Math.random() - .5) * .1;
    g.gain.value = (o.vol || .4) * v; src.connect(g); g.connect(master); if (o.rev) { const r = ac.createGain(); r.gain.value = o.rev; g.connect(r); r.connect(conv); }
    src.start(t0, t + T.dau, d); return true;
  }
  /* nhạc ba lớp cùng chạy, chỉ đổi âm lượng từng lớp */
  const LOP = ['nen', 'nhip', 'cao'], DEM = .1; let nhacBuf = null, nhacTai = false, nguon = null, tong = null, gl = {}, bat = false, nho = false, lopNay = {nhanh: 0, cao: 0, tim1: 0};
  function nhac(on, quiet) {
    bat = on; nho = !!quiet; if (!on && !ac) return; if (!ctx()) return;
    const p = Object.assign({music: true, mvol: .8}, prefs()), mo = on && p.music !== false, t = ac.currentTime;
    if (!tong) { tong = ac.createGain(); tong.gain.value = 0; tong.connect(loc); for (const k of LOP) { gl[k] = ac.createGain(); gl[k].gain.value = k === 'nen' ? 1 : 0; gl[k].connect(tong); } }
    if (mo && !nhacBuf && !nhacTai) { nhacTai = true; Promise.all(LOP.map(k => tai('nhac-' + k + '.m4a?v=1'))).then(b => { nhacBuf = b; nhac(bat, nho); }).catch(() => { nhacTai = false; }); }
    if (mo && nhacBuf && !nguon) { nguon = nhacBuf.map((b, i) => { const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = DEM; s.loopEnd = DEM + 60; s.connect(gl[LOP[i]]); s.start(t + .05, DEM); return s; }); }
    tong.gain.setTargetAtTime(mo ? Math.max(0, Math.min(1, p.mvol ?? .8)) * (quiet ? .4 : .95) : 0, t, mo ? .25 : .12);
    if (!mo && nguon) { const cu = nguon; nguon = null; cu.forEach(s => { try { s.stop(t + .8); } catch (e) {} }); }
    lop(lopNay, true);
  }
  function lop(o, ep) {                                        // nhanh 0..1: trống vào dần; cao 0..1: lớp cao trào; tim1: rút còn nền, giữ căng
    const n = {nhanh: +(o.nhanh || 0).toFixed(1), cao: +(o.cao || 0).toFixed(1), tim1: o.tim1 ? 1 : 0}; if (!ac || !tong || !ep && n.nhanh === lopNay.nhanh && n.cao === lopNay.cao && n.tim1 === lopNay.tim1) return; lopNay = n;
    const t = ac.currentTime; gl.nhip.gain.setTargetAtTime(n.tim1 ? .12 : .35 + n.nhanh * .75, t, .6); gl.cao.gain.setTargetAtTime(n.tim1 ? 0 : n.cao, t, .8); gl.nen.gain.setTargetAtTime(n.tim1 ? .8 : 1, t, .5);
    if (nguon) nguon.forEach(s => s.playbackRate.setTargetAtTime(1 + n.nhanh * .05, t, 1));
  }
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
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
    pearl(a) { { const k = Math.max(1, Math.min(12, (a && a.combo) | 0 || 1)); that('ngoc', {vol: .16, cao: Math.pow(2, k / 24), rev: .4}); } const c = Math.max(1, Math.min(12, (a && a.combo) | 0 || 1)), f = note(4 + c);
               tone({f, dur: .3, vol: .08, type: 'sine', rev: .9, atk: .004});
               tone({f: f * 2.005, dur: .22, vol: .03, type: 'sine', rev: 1, at: .012});
               tone({f: f * 3, dur: .14, vol: .014, type: 'triangle', at: .02});
               if (c >= 4) tone({f: f / 2, dur: .3, vol: .04, type: 'sine', at: .03, rev: .6}); },
    lane()   { if (that('vay', {vol: .2})) return; noise({f: 900, to: 2600, q: 1.2, dur: .07, vol: .035, atk: .012}); tone({f: jit(300, .04), to: 380, dur: .06, vol: .02, type: 'sine'}); },
    jump()   { if (that('nhay', {vol: .3, rev: .3})) return; noise({f: 500, to: 3000, q: 1, dur: .18, vol: .05, atk: .03}); tone({f: 300, to: 620, dur: .15, vol: .05, type: 'sine', rev: .4}); },
    dive()   { if (that('lan', {vol: .34, rev: .2})) return; noise({f: 2800, to: 400, q: 1, dur: .22, vol: .05, atk: .02}); tone({f: 520, to: 200, dur: .2, vol: .05, type: 'sine', rev: .4}); },
    land()   { noise({f: 600, q: .8, dur: .09, vol: .045}); tone({f: 140, to: 70, dur: .1, vol: .1, type: 'sine'}); },
    near()   { noise({f: 3600, to: 900, q: 2, dur: .16, vol: .07, atk: .01}); tone({f: 880, to: 1320, dur: .12, vol: .04, type: 'triangle', rev: .5}); },
    hit(a)   { const t = {coral: 'sanho', net: 'luoi', rock: 'da', wall: 'da', jelly: 'sua', shark: 'da', anchor: 'da', lantern: 'sua'}[a && a.type] || 'da';      // va vào gì nghe ra thứ ấy, cộng một cú trầm chung
               if (that(t, {vol: .75, rev: .35})) { tone({f: 110, to: 42, dur: .28, vol: .2, type: 'sine'}); that('bot', {vol: .2, at: .08}); return; }
               tone({f: 120, to: 44, dur: .3, vol: .26, type: 'sine'}); noise({f: 1400, to: 140, q: .7, dur: .26, vol: .1, rev: .4});
               tone({f: 240, to: 90, dur: .16, vol: .06, type: 'sawtooth', lp: 800}); },
    ring()   { that('vong', {vol: .4, rev: .4}); [0, 2, 4, 7].forEach((s, i) => tone({f: note(5 + s), dur: .3, vol: .07, type: 'triangle', at: i * .05, rev: .8}));
               noise({f: 700, to: 5200, q: 1.1, dur: .4, vol: .06, atk: .05, rev: .5}); },
    chest()  { that('trai', {vol: .4, rev: .4}); tone({f: note(5), dur: .16, vol: .08, type: 'triangle', rev: .5}); tone({f: note(7), dur: .16, vol: .08, type: 'triangle', at: .07, rev: .6});
               tone({f: note(10), dur: .36, vol: .08, type: 'sine', at: .14, rev: 1}); noise({f: 2400, to: 6000, q: 1.4, dur: .3, vol: .05, at: .12, rev: .8}); },
    turn()   { if (that('nhay', {vol: .22, cao: .85, rev: .3})) return; noise({f: 500, to: 2400, q: 1.2, dur: .2, vol: .05, atk: .04}); tone({f: 440, to: 660, dur: .14, vol: .04, type: 'triangle', rev: .4}); },
    rampUp() { [0, 2, 4].forEach((s, i) => tone({f: note(4 + s), dur: .25, vol: .06, type: 'triangle', at: i * .06, rev: .7})); },
    rampDown(){ tone({f: 440, to: 300, dur: .16, vol: .04, type: 'sine', rev: .4}); },
    shark()  { if (that('map', {vol: .55, rev: .4})) return; noise({f: 400, to: 2200, q: 1.1, dur: .45, vol: .06, atk: .12, rev: .5}); tone({f: 140, to: 260, dur: .4, vol: .05, type: 'sawtooth', lp: 600}); },
    mep()    { noise({f: 420, to: 260, q: 1.4, dur: .07, vol: .05, atk: .006}); tone({f: 170, to: 120, dur: .08, vol: .05, type: 'sine'}); },
    luot()   { that('vong', {vol: .4, cao: .8, rev: .5}); [0, 2, 4, 6, 8].forEach((s, i) => tone({f: note(3 + s), dur: .34, vol: .07, type: 'triangle', at: i * .045, rev: .8})); noise({f: 300, to: 4200, q: .9, dur: .7, vol: .09, atk: .1, rev: .5}); },
    denLong(){ tone({f: 1180, dur: .07, vol: .06, type: 'square', lp: 2600}); tone({f: 1180, dur: .07, vol: .06, type: 'square', lp: 2600, at: .12}); tone({f: 90, to: 210, dur: .5, vol: .1, type: 'sawtooth', lp: 500, at: .3, atk: .08, rev: .5}); },
    caVoi()  { tone({f: 190, to: 128, dur: 1.6, vol: .1, type: 'sine', atk: .3, rev: 1}); tone({f: 285, to: 420, dur: 1.2, vol: .05, type: 'sine', atk: .25, at: 1.5, rev: 1}); tone({f: 96, to: 70, dur: 2.2, vol: .1, type: 'sine', atk: .5, at: .2, rev: .8}); },
    rumble() { if (that('lanDa', {vol: .55})) return; tone({f: 70, to: 48, dur: .6, vol: .16, type: 'sine'}); noise({f: 200, q: .7, dur: .6, vol: .08, atk: .05}); },
    zone()   { tone({f: 196, to: 392, dur: .7, vol: .05, type: 'sine', rev: 1, atk: .08}); noise({f: 300, to: 1800, q: .8, dur: .7, vol: .04, atk: .15, rev: .8}); },
    gold()   { tone({f: 1320, dur: .12, vol: .07, type: 'sine', rev: .5}); tone({f: 1760, dur: .26, vol: .07, type: 'sine', at: .09, rev: .8}); tone({f: 2640, dur: .2, vol: .03, type: 'sine', at: .12, rev: 1}); },
    heart()  { tone({f: 62, to: 52, dur: .16, vol: .15, type: 'sine'}); tone({f: 62, to: 52, dur: .16, vol: .1, type: 'sine', at: .2}); },
    pop()    { that('bong', {vol: .6, rev: .3}) || LIB.near(); tone({f: 700, to: 240, dur: .12, vol: .05, type: 'sine'}); },
    over()   { that('bot', {vol: .6, rev: .6, cao: .8}); tone({f: 330, to: 110, dur: 1, vol: .09, type: 'sawtooth', lp: 900}); tone({f: 262, to: 82, dur: 1.1, vol: .08, type: 'sawtooth', lp: 700, at: .12});
               tone({f: 80, to: 30, dur: 1.2, vol: .22, type: 'sine', at: .05}); noise({f: 1200, to: 120, q: .6, dur: .9, vol: .06, rev: .7}); },
    tick(a)  { tone({f: (a && a.go) ? 880 : 520, dur: (a && a.go) ? .26 : .09, vol: .08, type: (a && a.go) ? 'triangle' : 'sine', rev: (a && a.go) ? .6 : 0}); },
    start()  { tone({f: 440, to: 880, dur: .14, vol: .06, type: 'triangle'}); },
    buy()    { LIB.gold(); }
  };
  function play(name, arg) { try { if (LIB[name]) LIB[name](arg); } catch (e) {} }
  function unlock() { if (ctx() && ac.state === 'suspended') ac.resume(); }
  window.SwimSound = {play, unlock, vung, duc, nhac, lop, tinh: () => ({co: !!bank, nhac: !!nguon, lop: lopNay, vung: vungNay, ctx: ac && ac.state})};
})();
