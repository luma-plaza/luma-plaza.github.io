/* LUMA BONBON — tiếng chất liệu thật (sô-cô-la vỡ, giấy gói, nhân dẻo: audio/tieng.m4a, làm bằng tools/lam_tieng.py) + chuông tổng hợp WebAudio.
 * Tiếng thật chưa tải xong thì dùng bản tổng hợp cũ. Nhạc nền ở cuối tệp.
 * Dùng: BonbonSound.play('match', {chain: 2}). Bật/tắt và âm lượng theo lpPrefs (sfx, svol). Chỉ phát sau lần chạm đầu (unlock).
 * Chất liệu âm: chuông thủy tinh + tiếng giấy gói kẹo + tiếng "bụp" mềm — hợp chủ đề tiệm sô-cô-la sang. */
(function () {
  'use strict';
  const prefs = () => { try { return Object.assign({sfx: true, svol: .9}, JSON.parse(localStorage.getItem('lpPrefs') || 'null') || {}); } catch (e) { return {sfx: true, svol: .9}; } };
  let ac = null, master = null, wet = null, noiseBuf = null, unlocked = false;
  // thang ngũ cung giọng Fa (C D F G A), cùng giọng với nhạc nền: chuỗi nổ càng dài nốt càng cao, nghe thành giai điệu
  const PENTA = [261.63, 293.66, 349.23, 392, 440, 523.25, 587.33, 698.46, 784, 880, 1046.5, 1174.7, 1396.9, 1568, 1760, 2093];
  // đo 22/12: bài bản đồ giọng Fa, bài lúc chơi giọng Sol, nên lúc chơi cả thang chuông nâng một cung (Sol La Si Rê Mi)
  const note = i => PENTA[Math.max(0, Math.min(PENTA.length - 1, i))] * (want === 'play' ? 1.12246 : 1);

  function ctx() {
    if (ac) return ac;
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .2;
      master = ac.createGain(); master.connect(comp).connect(ac.destination);
      const len = Math.floor(ac.sampleRate * 1.1), imp = ac.createBuffer(2, len, ac.sampleRate);
      for (let c = 0; c < 2; c++) { const d = imp.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
      const conv = ac.createConvolver(); conv.buffer = imp;
      wet = ac.createGain(); wet.gain.value = .26; conv.connect(wet).connect(master); wet.conv = conv;
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const n = noiseBuf.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
    } catch (e) { ac = null; }
    return ac;
  }
  const vol = () => { const p = prefs(); return p.sfx === false || !unlocked ? 0 : Math.max(0, Math.min(1, p.svol === undefined ? .9 : p.svol)); };

  function tone(o) {
    const v = vol(); if (!v || !ctx()) return;
    const t0 = ac.currentTime + (o.at || 0), dur = o.dur || .15, peak = (o.vol || .1) * v;
    const osc = ac.createOscillator(), g = ac.createGain();
    osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(o.f, t0);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t0 + dur);
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(Math.max(.0002, peak), t0 + (o.atk || .005)); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    let out = osc;
    if (o.lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; out.connect(f); out = f; }
    out.connect(g); g.connect(master);
    if (o.rev) { const s = ac.createGain(); s.gain.value = o.rev; g.connect(s); s.connect(wet.conv); }
    osc.start(t0); osc.stop(t0 + dur + .05);
  }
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
  const jit = (x, k) => x * (1 + (Math.random() - .5) * 2 * (k || .04));
  // chuông thủy tinh: nốt chính + bội âm lệch nhẹ, vang dài
  const bell = (f, at, v, d) => { tone({f, dur: d || .45, vol: v || .06, type: 'sine', at, rev: .9}); tone({f: f * 2.76, dur: (d || .45) * .5, vol: (v || .06) * .3, type: 'sine', at, rev: 1}); };

  /* tiếng thật: một tệp chứa nhiều đoạn; mỗi lần phát chọn biến thể khác lần trước, lệch nhẹ cao độ, đặt trái/phải theo cột */
  const T = window.BONBON_TIENG, SRC = document.currentScript ? document.currentScript.src : location.href;
  let buf = null, asked = false, shift = 0; const lastV = {};
  function load() {
    if (asked || !T || !ctx()) return; asked = true;
    fetch(new URL('../audio/tieng.m4a?v=1', SRC)).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => { const p = ac.decodeAudioData(b, ok, no); if (p && p.catch) p.catch(() => {}); })).then(b => {
      const d = b.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < .05) i++;
      shift = i / b.sampleRate - T.dau; if (Math.abs(shift) > .1) shift = 0; buf = b;
    }).catch(() => { asked = false; });
  }
  function smp(name, o) {
    const v = vol(); if (!v || !buf || !T.v[name]) return false;
    o = o || {}; const L = T.v[name]; let i = Math.floor(Math.random() * L.length); if (i === lastV[name]) i = (i + 1) % L.length; lastV[name] = i;
    const src = ac.createBufferSource(), g = ac.createGain(), t0 = ac.currentTime + (o.at || 0), rate = o.fit ? Math.max(.6, Math.min(2, L[i][1] / o.fit)) : jit(o.rate || 1, .06);
    src.buffer = buf; src.playbackRate.value = rate; g.gain.value = (o.vol || .3) * v; src.connect(g); let out = g;
    if (o.x !== undefined && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, (o.x - .5) * 1.1)); g.connect(p); out = p; }
    out.connect(master); if (o.rev) { const s = ac.createGain(); s.gain.value = o.rev; out.connect(s); s.connect(wet.conv); }
    src.start(t0, Math.max(0, L[i][0] + shift), L[i][1]); return true;
  }

  const LIB = {
    select() { tone({f: jit(880, .03), dur: .05, vol: .04, type: 'triangle'}); },
    swap()   { if (smp('giay', {vol: .3, rate: 1.1})) return tone({f: jit(520, .03), to: 700, dur: .07, vol: .025, type: 'triangle'}); noise({f: 900, to: 2600, q: 1.6, dur: .11, vol: .05, atk: .02}); tone({f: jit(520, .03), to: 700, dur: .08, vol: .03, type: 'triangle'}); },
    bad()    { tone({f: 240, to: 200, dur: .09, vol: .07, type: 'triangle'}); tone({f: 240, to: 190, dur: .09, vol: .06, type: 'triangle', at: .11}); },
    match(a) { const c = Math.max(1, (a && a.chain) || 1), base = 4 + Math.min(10, (c - 1) * 2); if (buf) { bell(note(base), 0, .075); bell(note(base + 2), .05, .05, .35); if (c > 2) bell(note(base + 4), .1, .04, .4); return; }                 // "bụp" mềm + chuông theo chuỗi
               tone({f: jit(190, .06), to: 80, dur: .08, vol: .1, type: 'sine'});
               noise({f: 3000, to: 1500, q: 1.2, dur: .07, vol: .04});
               bell(note(base), .02, .07); bell(note(base + 2), .07, .045, .35); },
    vo(a)    { const c = (a && a.chain) || 1; if (!smp('vo', {vol: .42, rate: 1 + Math.min(5, c - 1) * .05, x: a && a.x})) return; tone({f: jit(210, .1), to: 85, dur: .07, vol: .09}); if (Math.random() < .3) smp('nhan', {vol: .16, x: a && a.x}); },
    gom()    { [4, 6, 8, 10].forEach((n, i) => bell(note(n), i * .028, .04, .3)); smp('giay', {vol: .2, rate: 1.3}); },
    tu(a)    { const d = ((a && a.dur) || 200) / 1000; if (!smp('tu', {vol: a && a.big ? .5 : .32, fit: d, x: a && a.x})) noise({f: 400, to: 5000, q: 1.2, dur: d, vol: .06, atk: d * .8}); tone({f: 110, to: a && a.big ? 440 : 330, dur: d, vol: .05, type: 'triangle', atk: d * .7}); },
    born()   { [9, 11, 13].forEach((n, i) => bell(note(n), i * .05, .05, .4)); noise({f: 5000, to: 9000, q: 2, dur: .25, vol: .025, rev: .8}); },
    line(a)  { if (smp('xe', {vol: a && a.big ? .6 : .42, rate: a && a.big ? .8 : 1, x: a && a.x, rev: .3})) { tone({f: 1500, to: 260, dur: .2, vol: .035, type: 'sawtooth', lp: 2600}); bell(note(12), .02, .04, .5); return; } noise({f: 600, to: 6000, q: 1.1, dur: .26, vol: .08, atk: .01, rev: .4}); tone({f: 1400, to: 300, dur: .22, vol: .05, type: 'sawtooth', lp: 3000}); },
    bomb(a)  { if (smp('no', {vol: .62, x: a && a.x, rev: .18})) { smp('vun', {vol: .3, at: .11, x: a && a.x}); smp('nhan', {vol: .22, at: .03}); tone({f: 150, to: 48, dur: .22, vol: .16}); return; } tone({f: 120, to: 40, dur: .35, vol: .24, type: 'sine'}); noise({f: 900, to: 120, q: .6, dur: .32, vol: .13}); noise({f: 4000, q: 1, dur: .4, vol: .04, at: .05, rev: .7}); },
    rainbow(){ for (let i = 0; i < 8; i++) bell(note(5 + i), i * .045, .05, .5); noise({f: 2000, to: 9000, q: .9, dur: .6, vol: .05, rev: .9}); },
    combo(a) { if (smp('lon', {vol: .8, rev: .25})) { smp('no', {vol: .45, rate: .82}); smp('vun', {vol: .4, at: .16}); smp('vun', {vol: .28, at: .34, rate: .85}); tone({f: 95, to: 32, dur: .6, vol: .22}); for (let i = 0; i < 6; i++) bell(note(7 + i), .16 + i * .055, .05, .8); return; } LIB.bomb(); for (let i = 0; i < 6; i++) bell(note(7 + i), .08 + i * .05, .06, .6); tone({f: 60, to: 30, dur: .7, vol: .2, type: 'sine', at: .04}); },
    ice()    { smp('vo', {vol: .2, rate: 1.7}); noise({f: 6000, q: 3, dur: .05, vol: .06}); tone({f: jit(2400, .05), dur: .06, vol: .03, type: 'square', lp: 5000}); },
    box()    { tone({f: jit(210, .05), to: 150, dur: .07, vol: .12, type: 'triangle'}); noise({f: 1400, q: 2, dur: .05, vol: .05}); },
    choc()   { if (smp('vo', {vol: .45, rate: .8})) { smp('vun', {vol: .22, at: .03}); return; } noise({f: 1800, q: 1.5, dur: .09, vol: .07}); noise({f: 900, q: 2, dur: .07, vol: .05, at: .04}); },
    hu()     { smp('vo', {vol: .3, rate: 1.45}); tone({f: jit(520, .05), to: 940, dur: .07, vol: .09, type: 'sine'}); bell(note(9), .05, .05, .5); },      // nắp hũ bật, thủy tinh ngân
    quy()    { if (smp('vun', {vol: .4, rate: 1.25})) return; noise({f: 3200, q: 1.6, dur: .05, vol: .07}); noise({f: 2100, q: 1.6, dur: .06, vol: .05, at: .04}); },
    cream()  { if (smp('nhan', {vol: .35})) return; noise({f: 500, to: 220, q: 1.4, dur: .12, vol: .05}); tone({f: 300, to: 180, dur: .1, vol: .04, type: 'sine'}); },
    // kẹo chạm quầy: tiếng gõ nhỏ, càng nhiều viên liền nhau nốt càng lên; hộp quà đóng nắp
    vao(a)   { const f = note(6 + Math.min(9, (a && a.n) || 0)); tone({f, dur: .13, vol: .05, type: 'triangle', rev: .5}); tone({f: f * 2, dur: .07, vol: .018}); },
    hop()    { tone({f: 170, to: 95, dur: .1, vol: .13, type: 'triangle'}); smp('giay', {vol: .3, rate: .9}); [8, 10, 12, 14].forEach((n, i) => bell(note(n), .06 + i * .06, .055, .6)); },
    khen(a)  { const n = (a && a.n) || 3; for (let i = 0; i < n; i++) bell(note(3 + n + i * 2), i * .05, .03 + n * .006, .5); },
    drop()   { bell(note(10), 0, .07, .6); bell(note(12), .1, .06, .6); },
    // năm lượt cuối: tim đập rất nhẹ · một lượt dư bắn xuống bàn · cú quyết định · hộp mở nắp
    tim()    { tone({f: 105, to: 62, dur: .13, vol: .1, lp: 420}); tone({f: 92, to: 55, dur: .15, vol: .07, lp: 380, at: .17}); },
    ban(a)   { const n = (a && a.n) || 0; bell(note(6 + n % 10), 0, .045, .35); noise({f: 1800, to: 5200, q: 1.4, dur: .08, vol: .025}); },
    quyet()  { smp('lon', {vol: .5, rev: .3}); tone({f: 130, to: 44, dur: .5, vol: .18}); [5, 7, 9, 12, 14].forEach((n, i) => bell(note(n), i * .045, .07, .9)); },
    mo()     { smp('giay', {vol: .35, rate: .85}); tone({f: 260, to: 420, dur: .12, vol: .06, type: 'triangle'}); [7, 9, 12].forEach((n, i) => bell(note(n), .08 + i * .05, .05, .6)); },
    land(a)  { const d = (a && a.d) || 1; if (smp('cham', {vol: Math.min(.3, .1 + d * .035), rate: 1.15 - Math.min(.3, d * .04), x: a && a.x})) return; tone({f: jit(140, .08), to: 90, dur: .05, vol: .04, type: 'sine'}); },
    ooze()   { tone({f: 110, to: 80, dur: .25, vol: .08, type: 'sine'}); noise({f: 300, q: 2, dur: .2, vol: .04}); },
    shuffle(){ for (let i = 0; i < 6; i++) noise({f: jit(1800, .3), q: 3, dur: .05, vol: .04, at: i * .05}); },
    rain()   { for (let i = 0; i < 10; i++) bell(note(8 + (i % 6)), i * .06, .04, .5); },
    hint()   { bell(note(9), 0, .025, .3); },
    undo()   { noise({f: 2600, to: 700, q: 1.6, dur: .18, vol: .05, atk: .03}); tone({f: 700, to: 400, dur: .16, vol: .04, type: 'triangle'}); },
    star(a)  { const i = (a && a.n) || 1; bell(note(6 + i * 2), 0, .08, .7); noise({f: 5000, to: 9000, q: 2, dur: .2, vol: .03, rev: .8}); },
    win()    { [0, 2, 4, 7, 9].forEach((s, i) => bell(note(5 + s), i * .09, .07, .8)); tone({f: 80, to: 40, dur: .5, vol: .15, type: 'sine'}); },
    lose()   { [7, 5, 3, 0].forEach((s, i) => tone({f: note(s), dur: .4, vol: .06, type: 'triangle', at: i * .14, rev: .6, lp: 1600})); },
    gold()   { tone({f: 1320, dur: .12, vol: .07, type: 'sine', rev: .5}); tone({f: 1760, dur: .26, vol: .07, type: 'sine', at: .09, rev: .8}); },
    tap()    { tone({f: 920, to: 700, dur: .06, vol: .05, type: 'triangle'}); }
  };
  const last = {};
  function play(name, arg) {
    const now = performance.now();
    if (last[name] && now - last[name] < 35) return;      // chống chồng tiếng cùng loại trong một khung hình
    last[name] = now;
    try { if (LIB[name]) LIB[name](arg); } catch (e) {}
  }

  /* ---------- nhạc nền: hai bài lặp ('map' bản đồ màn, 'play' bàn chơi), chuyển mềm ----------
   * Chạy qua GainNode vì iPhone không cho đổi audio.volume. Theo lpPrefs.music, mvol. Tệp sinh bằng bonbon/tools/lam_nhac.py. */
  const FADE = .9, tracks = {map: {src: 'audio/bgm-ban-do.m4a'}, play: {src: 'audio/bgm-choi.m4a'}};
  let want = 'map', duck = 1;
  const musicVol = () => { const p = prefs(); return p.music === false ? 0 : Math.max(0, Math.min(1, p.mvol === undefined ? .8 : p.mvol)) * .5; };
  function applyMusic() {
    if (!unlocked || !ctx()) return;
    for (const [name, t] of Object.entries(tracks)) {
      const goal = name === want && !document.hidden ? musicVol() * duck : 0;
      if (!t.el) {
        if (!goal) continue;                                  // bài chưa cần thì chưa tải
        t.el = new Audio(t.src); t.el.loop = true;
        t.gain = ac.createGain(); t.gain.gain.value = 0;
        ac.createMediaElementSource(t.el).connect(t.gain).connect(musicBus()); t.el.playbackRate = nhanh;
      }
      clearTimeout(t.stop);
      const now = ac.currentTime, p = t.gain.gain, v = p.value;
      p.cancelScheduledValues(now); p.setValueAtTime(v, now); p.linearRampToValueAtTime(goal, now + FADE);
      if (goal) { if (t.el.paused) { const r = t.el.play(); if (r && r.catch) r.catch(() => {}); } }
      else if (document.hidden) t.el.pause();
      else t.stop = setTimeout(() => t.el.pause(), FADE * 1000 + 60);
    }
  }
  // nổ lớn: nhạc lùi xuống một nhịp rồi trở lại
  let bus = null;
  function musicBus() { if (!bus) { bus = ac.createGain(); loc = ac.createBiquadFilter(); loc.type = 'lowpass'; loc.Q.value = .5; loc.frequency.value = tan(sangNay); bus.connect(loc).connect(ac.destination); } return bus; }
  /* nhạc theo nhịp chơi: sang 0..1 mở dần bộ lọc (yên thì khép, nổ dây chuyền thì sáng lên), toc > 1 dồn nhanh ở năm lượt cuối (giữ nguyên cao độ) */
  let loc = null, sangNay = 1, nhanh = 1; const tan = v => 900 * Math.pow(20, v);        // 0 → 900 Hz, .5 → 4 kHz, 1 → 18 kHz
  function sac(sang, ms, toc) {
    if (toc && toc !== nhanh) { nhanh = toc; const e = tracks.play.el; if (e) { e.preservesPitch = true; e.playbackRate = toc; } }
    if (sang === sangNay) return; sangNay = sang; if (!loc) return;
    const f = loc.frequency, n = ac.currentTime, c = f.value; f.cancelScheduledValues(n); f.setValueAtTime(c, n); f.exponentialRampToValueAtTime(tan(sang), n + (ms || 400) / 1000);
  }
  function dip(v, ms) {
    if (!unlocked || !ctx()) return; const p = musicBus().gain, n = ac.currentTime, c = p.value;
    p.cancelScheduledValues(n); p.setValueAtTime(c, n); p.linearRampToValueAtTime(v, n + .08); p.setValueAtTime(v, n + ms / 1000); p.linearRampToValueAtTime(1, n + ms / 1000 + .6);
  }
  // music('map' | 'play', mức): mức < 1 để nhạc lùi xuống (màn kết quả)
  function music(name, level) { want = name; duck = level === undefined ? 1 : level; applyMusic(); }

  function unlock() {
    unlocked = true; if (!ctx()) return; load();
    if (ac.state !== 'running') ac.resume();
    if (Object.values(tracks).every(t => !t.el || t.el.paused)) applyMusic();
  }
  // iPhone chỉ mở tiếng ở pointerup/click, Android ở pointerdown: nghe cả ba, đã chạy rồi thì không làm gì thêm
  ['pointerdown', 'pointerup', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, unlock, {capture: true, passive: true}));
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (!document.hidden) ac.resume(); applyMusic(); if (document.hidden) ac.suspend(); });
  addEventListener('pagehide', () => { for (const t of Object.values(tracks)) if (t.el) t.el.pause(); });
  addEventListener('pageshow', e => { if (e.persisted) applyMusic(); });
  addEventListener('storage', e => { if (e.key === 'lpPrefs') applyMusic(); });
  window.BonbonSound = {play, unlock, music, tracks, dip, sac, get ready() { return !!buf; }, get shift() { return shift; }};
})();
