/* LUMA SLICE — tiếng chất liệu thật (audio/tieng.m4a, làm bằng tools/lam_tieng.py) chồng với nốt tổng hợp; nhạc audio/bgm-*.m4a lặp liền. Chưa tải xong thì dùng tiếng tổng hợp.
 * Theo lpPrefs: sfx, svol, music, mvol. keu(tên, o) · nhac('cho' | 'choi' | '', nhỏ) · chỉ phát sau lần chạm đầu tiên (mo). */
const pf = () => { try { return Object.assign({sfx: true, svol: .9}, JSON.parse(localStorage.getItem('lpPrefs') || 'null') || {}); } catch (e) { return {sfx: true, svol: .9}; } };
const goc = f => new URL('../audio/' + f, import.meta.url);
let bank = null, lan = {}, ac = null, ra = null, on = null, vol = .9, tV = -1e9;
const NOT = [523.25, 587.33, 659.25, 784, 880, 1046.5, 1174.7, 1318.5, 1568, 1760];
export function mo() {
  try {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)({latencyHint: 'interactive'}); const c = ac.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 5; ra = ac.createGain(); ra.connect(c).connect(ac.destination);
      on = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = on.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; tai('tieng.m4a?v=1').then(b => { bank = b; }).catch(() => {}); }
    if (ac.state === 'suspended') ac.resume().then(() => nhac(bai, nho)); else if (!nhac.co) { nhac.co = true; nhac(bai, nho); }
  } catch (e) { ac = null; }
}
function duoc() { if (!ac || ac.state !== 'running') return false; const t = performance.now(); if (t - tV > 500) { tV = t; const p = pf(); vol = p.sfx ? p.svol ?? .9 : 0; } return vol > 0; }
const tai = f => fetch(goc(f)).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => { const p = ac.decodeAudioData(b, ok, no); if (p && p.catch) p.catch(() => {}); }));
/* một tiếng thật, đổi bản mỗi lần cho khỏi lặp; false nếu chưa có */
function that(ten, v = .8, cao = 1, tre = 0) {
  const B = window.SLICE_TIENG, ds = B && bank && B.v[ten]; if (!ds || !ds.length) return false; let i = Math.floor(Math.random() * ds.length); if (i === lan[ten]) i = (i + 1) % ds.length; lan[ten] = i;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = bank; s.playbackRate.value = cao * (.95 + Math.random() * .1); g.gain.value = v * vol; s.connect(g).connect(ra); s.start(ac.currentTime + tre, ds[i][0] + B.dau, ds[i][1]); return true;
}
/* nhạc: hai bài, đổi bài thì hòa dần; nhỏ lại khi tạm dừng hoặc chọn phép */
let bai = '', nho = false; const kenh = {};
export function nhac(b, be = false) {
  bai = b; nho = be; if (!ac || ac.state !== 'running') return; const p = Object.assign({music: true, mvol: .8}, pf()), muc = p.music === false ? 0 : Math.max(0, Math.min(1, p.mvol ?? .8)) * (be ? .3 : .75);
  for (const k of ['cho', 'choi']) {
    const K = kenh[k] || (kenh[k] = {}); if (k === b && muc && !K.tai) { K.tai = true; tai('bgm-' + k + '.m4a?v=1').then(d => { K.buf = d; nhac(bai, nho); }).catch(() => { K.tai = false; }); }
    if (k === b && muc && K.buf && !K.src) { K.g = ac.createGain(); K.g.gain.value = 0; K.src = ac.createBufferSource(); K.src.buffer = K.buf; K.src.loop = true; K.src.loopStart = .06; K.src.loopEnd = K.buf.duration - .06; K.src.connect(K.g).connect(ac.destination); K.src.start(0, .06); }
    if (K.src) { K.g.gain.setTargetAtTime(k === b ? muc : 0, ac.currentTime, .35); if (k !== b) { const c = K.src; K.src = null; c.stop(ac.currentTime + 2); } }
  }
}
addEventListener('storage', () => nhac(bai, nho));
/* tiếng xì có lọc: từ tần số a tới b */
function xi(a, b, dai, v, q = 1.2, tre = 0, kieu = 'bandpass') { const t = ac.currentTime + tre, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = on; f.type = kieu; f.Q.value = q; f.frequency.setValueAtTime(a, t); f.frequency.exponentialRampToValueAtTime(b, t + dai); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v * vol, t + Math.min(.012, dai * .2)); g.gain.exponentialRampToValueAtTime(.0001, t + dai); s.connect(f).connect(g).connect(ra); s.start(t, Math.random() * .6, dai + .02); }
function am(a, b, dai, v, loai = 'sine', tre = 0) { const t = ac.currentTime + tre, o = ac.createOscillator(), g = ac.createGain(); o.type = loai; o.frequency.setValueAtTime(a, t); if (b !== a) o.frequency.exponentialRampToValueAtTime(b, t + dai); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v * vol, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + dai); o.connect(g).connect(ra); o.start(t); o.stop(t + dai + .02); }
/* loại quả → [tiếng thật, độ to, cao độ] */
const CAT = {cam: ['xoet', .95, 1], chanh: ['xoet', .9, 1.14], kiwi: ['mem', .9, 1.05], dau: ['mem', .85, 1.2], xoai: ['mem', .95, .9], long: ['xoet', .9, .9], tao: ['gion', .95, 1], dua: ['dua', 1, 1], xiem: ['xiem', 1, 1], phale: ['phale', .7, 1]};
const T = {
  vut: () => that('vut', .4, 1.1) || xi(900 + Math.random() * 300, 3200, .12, .16, .9),
  cat: o => { const [ten, v, cao] = CAT[o.loai] || CAT.cam; if (that(ten, v * (o.nhe ? .7 : 1), cao)) { xi(6200, 2600, .045, .2, .8, 0, 'highpass'); am(190 - 90 * o.cung, 58, .08, .26); return; }
    const c = o.cung, r = .94 + Math.random() * .12; xi(5200 * r, 1500, .07, .5, .8, 0, 'highpass'); xi((900 - 380 * c) * r, 320 - 120 * c, .11 + .07 * c, .75, 1.6); am((230 - 120 * c) * r, 62, .09 + .06 * c, .5); },
  suc: o => { if (o.lv < 2) return; const k = Math.min(1, o.lv / 20); am(130, 44, .1 + .08 * k, .12 + .3 * k); if (o.lv >= 8) xi(8000, 3000, .09, .1 + .15 * k, 1, 0, 'highpass'); },
  dep: o => { const n = NOT[Math.min(NOT.length - 1, o.bac)]; am(n, n, .34, .15, 'triangle'); am(n * 2, n * 2, .22, .07); },
  combo: o => { for (let i = 0; i < Math.min(6, o.n); i++) am(NOT[i + 1], NOT[i + 1], .26, .16, 'triangle', i * .045); },
  gai: () => { if (that('gai', 1)) { am(190, 48, .4, .5, 'sawtooth'); return; } am(190, 48, .4, .7, 'sawtooth'); xi(3800, 700, .3, .6, 3); am(1370, 1290, .5, .16, 'square'); },
  do: () => { am(880, 1320, .3, .2, 'triangle'); xi(6000, 3000, .2, .2, 2); },
  rit: () => { am(1500, 2300, .5, .05, 'sawtooth'); xi(2500, 5200, .55, .09, 6); },
  rot: () => { that('rot', .8); am(300, 95, .3, .4, 'triangle'); },
  tich: () => am(1050, 1050, .07, .14, 'square'),
  cham: () => { if (that('bang', .6)) return; am(1200, 300, .7, .12); xi(7000, 1200, .8, .12, 1); },
  no: () => { if (that('lua', .8)) { am(120, 36, .3, .5); return; } xi(1400, 90, .4, .8, .7, 0, 'lowpass'); am(120, 36, .36, .7); },
  set: () => { if (that('set', .7)) return; xi(7500, 2400, .16, .5, 1, 0, 'highpass'); am(2100, 340, .13, .14, 'square'); },
  trum: () => { am(82, 55, 1, .7, 'triangle'); am(110, 73, 1, .4, 'sawtooth'); },
  trumTrung: o => { if (that('dua', .75, 1.15 - .25 * o.hp)) { am(150 + 130 * (1 - o.hp), 70, .11, .5); return; } xi(1500, 260, .1, .8, 1.3); am(150 + 130 * (1 - o.hp), 70, .11, .6); },
  trumVo: () => { if (!that('trum', 1)) xi(2600, 70, .8, 1, .6, 0, 'lowpass'); am(100, 30, .7, .9); [0, 2, 3, 5].forEach((n, i) => am(NOT[n], NOT[n], .5, .15, 'triangle', .12 + i * .07)); },
  chon: () => { am(659, 659, .3, .12, 'triangle'); am(988, 988, .45, .12, 'triangle', .08); },
  het: () => { [523, 440, 349, 262].forEach((f, i) => am(f, f * .98, .5, .2, 'triangle', i * .16)); },
  dot: () => { am(392, 392, .2, .1, 'triangle'); am(587, 587, .35, .11, 'triangle', .09); }
};
export function keu(ten, o = {}) { if (T[ten] && duoc()) try { T[ten](o); } catch (e) {} }
