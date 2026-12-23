/* LUMA SLICE — tiếng tổng hợp cho bản chơi thử (WebAudio), theo lpPrefs (sfx, svol). Đợt 2 thay bằng tiếng thật như Swim, Bonbon. */
const pf = () => { try { return Object.assign({sfx: true, svol: .9}, JSON.parse(localStorage.getItem('lpPrefs') || 'null') || {}); } catch (e) { return {sfx: true, svol: .9}; } };
let ac = null, ra = null, on = null, vol = .9, tV = -1e9;
const NOT = [523.25, 587.33, 659.25, 784, 880, 1046.5, 1174.7, 1318.5, 1568, 1760];
export function mo() {
  try {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)({latencyHint: 'interactive'}); const c = ac.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 5; ra = ac.createGain(); ra.connect(c).connect(ac.destination);
      on = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = on.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    if (ac.state === 'suspended') ac.resume();
  } catch (e) { ac = null; }
}
function duoc() { if (!ac || ac.state !== 'running') return false; const t = performance.now(); if (t - tV > 500) { tV = t; const p = pf(); vol = p.sfx ? p.svol ?? .9 : 0; } return vol > 0; }
/* tiếng xì có lọc: từ tần số a tới b */
function xi(a, b, dai, v, q = 1.2, tre = 0, kieu = 'bandpass') { const t = ac.currentTime + tre, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = on; f.type = kieu; f.Q.value = q; f.frequency.setValueAtTime(a, t); f.frequency.exponentialRampToValueAtTime(b, t + dai); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v * vol, t + Math.min(.012, dai * .2)); g.gain.exponentialRampToValueAtTime(.0001, t + dai); s.connect(f).connect(g).connect(ra); s.start(t, Math.random() * .6, dai + .02); }
function am(a, b, dai, v, loai = 'sine', tre = 0) { const t = ac.currentTime + tre, o = ac.createOscillator(), g = ac.createGain(); o.type = loai; o.frequency.setValueAtTime(a, t); if (b !== a) o.frequency.exponentialRampToValueAtTime(b, t + dai); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v * vol, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + dai); o.connect(g).connect(ra); o.start(t); o.stop(t + dai + .02); }
const T = {
  vut: () => xi(900 + Math.random() * 300, 3200, .12, .16, .9),
  cat: o => { const c = o.cung, r = .94 + Math.random() * .12; xi(5200 * r, 1500, .07, .5, .8, 0, 'highpass'); xi((900 - 380 * c) * r, 320 - 120 * c, .11 + .07 * c, .75, 1.6); am((230 - 120 * c) * r, 62, .09 + .06 * c, .5); if (o.phu) return; },
  dep: o => { const n = NOT[Math.min(NOT.length - 1, o.bac)]; am(n, n, .34, .15, 'triangle'); am(n * 2, n * 2, .22, .07); },
  combo: o => { for (let i = 0; i < Math.min(6, o.n); i++) am(NOT[i + 1], NOT[i + 1], .26, .16, 'triangle', i * .045); },
  gai: () => { am(190, 48, .4, .7, 'sawtooth'); xi(3800, 700, .3, .6, 3); am(1370, 1290, .5, .16, 'square'); },
  do: () => { am(880, 1320, .3, .2, 'triangle'); xi(6000, 3000, .2, .2, 2); },
  rit: () => { am(1500, 2300, .5, .05, 'sawtooth'); xi(2500, 5200, .55, .09, 6); },
  rot: () => { am(300, 95, .3, .4, 'triangle'); },
  cham: () => { am(1200, 300, .7, .12); xi(7000, 1200, .8, .12, 1); },
  no: () => { xi(1400, 90, .4, .8, .7, 0, 'lowpass'); am(120, 36, .36, .7); },
  set: () => { xi(7500, 2400, .16, .5, 1, 0, 'highpass'); am(2100, 340, .13, .14, 'square'); },
  trum: () => { am(82, 55, 1, .7, 'triangle'); am(110, 73, 1, .4, 'sawtooth'); },
  trumTrung: o => { xi(1500, 260, .1, .8, 1.3); am(150 + 130 * (1 - o.hp), 70, .11, .6); },
  trumVo: () => { xi(2600, 70, .8, 1, .6, 0, 'lowpass'); am(100, 30, .7, .9); [0, 2, 3, 5].forEach((n, i) => am(NOT[n], NOT[n], .5, .15, 'triangle', .12 + i * .07)); },
  chon: () => { am(659, 659, .3, .12, 'triangle'); am(988, 988, .45, .12, 'triangle', .08); },
  het: () => { [523, 440, 349, 262].forEach((f, i) => am(f, f * .98, .5, .2, 'triangle', i * .16)); },
  dot: () => { am(392, 392, .2, .1, 'triangle'); am(587, 587, .35, .11, 'triangle', .09); }
};
export function keu(ten, o = {}) { if (T[ten] && duoc()) try { T[ten](o); } catch (e) {} }
