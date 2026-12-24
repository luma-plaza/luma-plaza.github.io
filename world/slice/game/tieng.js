/* LUMA SLICE — tiếng chất liệu thật (audio/tieng.m4a, làm bằng tools/lam_tieng.py) chồng với nốt tổng hợp; nhạc audio/bgm-*.m4a lặp liền. Chưa tải xong thì dùng tiếng tổng hợp.
 * Theo lpPrefs: sfx, svol, music, mvol. keu(tên, o) · nhac('cho' | 'choi' | '', nhỏ) · chỉ phát sau lần chạm đầu tiên (mo). */
const pf = () => { try { return Object.assign({sfx: true, svol: .9}, JSON.parse(localStorage.getItem('lpPrefs') || 'null') || {}); } catch (e) { return {sfx: true, svol: .9}; } };
const goc = f => new URL('../audio/' + f, import.meta.url);
let bank = null, lan = {}, ac = null, ra = null, on = null, vol = .9, tV = -1e9;
const NOT = [523.25, 587.33, 659.25, 784, 880, 1046.5, 1174.7, 1318.5, 1568, 1760];
export function mo() {
  try {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)({latencyHint: 'interactive'}); const c = ac.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 5; ra = ac.createGain(); ra.connect(c).connect(chan()).connect(ac.destination);
      on = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = on.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; tai('tieng.m4a?v=1').then(b => { bank = b; }).catch(() => {}); }
    if (ac.state !== 'running') ac.resume().then(() => nhac(bai, nho)); else if (!nhac.co) { nhac.co = true; nhac(bai, nho); }
  } catch (e) { ac = null; }
}
/* chốt chặn sau bộ nén: dưới .7 để nguyên, trên đó uốn mềm để nhiều tiếng dồn một lúc không vỡ */
function chan() { const w = ac.createWaveShaper(), N = 2049; w.curve = Float32Array.from({length: N}, (_, i) => { const x = i * 2 / (N - 1) - 1, a = Math.abs(x); return a <= .7 ? x : Math.sign(x) * (.7 + .28 * Math.tanh((a - .7) / .28)); }); return w; }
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
  bai = b; nho = be; if (!ac || ac.state !== 'running') return; const p = Object.assign({music: true, mvol: .8}, pf()), muc = p.music === false ? 0 : Math.max(0, Math.min(1, p.mvol ?? .8)) * (be ? .24 : .55);
  for (const k of ['cho', 'choi']) {
    const K = kenh[k] || (kenh[k] = {}); if (k === b && muc && !K.tai) { K.tai = true; tai('bgm-' + k + '.m4a?v=1').then(d => { K.buf = d; nhac(bai, nho); }).catch(() => { K.tai = false; }); }
    if (k === b && muc && K.buf && !K.src) { K.g = ac.createGain(); K.g.gain.value = 0; K.src = ac.createBufferSource(); K.src.buffer = K.buf; K.src.loop = true; K.src.loopStart = .06; K.src.loopEnd = K.buf.duration - .06; K.src.connect(K.g).connect(ac.destination); K.src.start(0, .06); }
    if (K.src) { K.g.gain.setTargetAtTime(k === b ? muc : 0, ac.currentTime, .35); if (k !== b) { const c = K.src; K.src = null; c.stop(ac.currentTime + 2); } }
  }
}
addEventListener('storage', () => nhac(bai, nho));
/* tiếng xì có lọc: từ tần số a tới b */
function xi(a, b, dai, v, q = 1.2, tre = 0, kieu = 'bandpass', vao = Math.min(.012, dai * .2)) { const t = ac.currentTime + tre, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = on; f.type = kieu; f.Q.value = q; f.frequency.setValueAtTime(a, t); f.frequency.exponentialRampToValueAtTime(b, t + dai); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v * vol, t + vao); g.gain.exponentialRampToValueAtTime(.0001, t + dai); s.connect(f).connect(g).connect(ra); s.start(t, Math.random() * .6, dai + .02); }
function am(a, b, dai, v, loai = 'sine', tre = 0, vao = .005) { const t = ac.currentTime + tre, o = ac.createOscillator(), g = ac.createGain(); o.type = loai; o.frequency.setValueAtTime(a, t); if (b !== a) o.frequency.exponentialRampToValueAtTime(b, t + dai); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v * vol, t + vao); g.gain.exponentialRampToValueAtTime(.0001, t + dai); o.connect(g).connect(ra); o.start(t); o.stop(t + dai + .02); }
/* loại quả → [tiếng thật, độ to, cao độ] */
const CAT = {cam: ['xoet', .55, 1], chanh: ['xoet', .55, 1.14], kiwi: ['mem', .58, 1.05], dau: ['mem', .6, 1.2], xoai: ['mem', .55, .9], long: ['xoet', .5, .9], tao: ['gion', 1.4, 1], dua: ['dua', 1.2, 1], xiem: ['xiem', 1.4, 1], phale: ['phale', .8, 1]};
/* trùm: mỗi quả một câu mở màn và một chất tiếng khi trúng (k: 0 còn đầy máu → 1 sắp vỡ) */
const TRUM = {
  dua: () => { [0, .3].forEach((t, i) => { that('dua', 1, .62 + .08 * i, t); am(98, 49, .7, .32 + .1 * i, 'triangle', t); }); am(392, 370, .75, .24, 'sawtooth', .3, .04); am(587, 554, .7, .16, 'sawtooth', .3, .04); },
  xoai: () => { [277, 370, 277, 370, 494].forEach((f, i) => am(f, f * 1.06, .2 + (i > 3 ? .3 : 0), .3, 'triangle', i * .13, .03)); that('mem', 1, .65); that('mem', 1, .75, .26); am(92, 72, .85, .34, 'sine', 0, .1); },
  long: () => { xi(700, 4800, .75, .6, 4, 0, 'bandpass', .48); am(110, 330, .75, .3, 'sawtooth', 0, .45); am(165, 495, .75, .16, 'sawtooth', 0, .45); that('xoet', 1, .7, .55); [1568, 1976, 2349].forEach((f, i) => am(f, f, .28, .09, 'triangle', .55 + i * .06)); },
  cam: () => { [262, 330, 392, 523].forEach((f, i) => { am(f, f, i > 2 ? .5 : .18, .27, 'triangle', i * .11, .015); am(f / 2, f / 2, i > 2 ? .5 : .16, .1, 'sawtooth', i * .11, .015); }); that('xoet', 1, .72); that('mem', 1, .75, .33); am(87, 65, .8, .32); }
};
/* v: bù độ to, vì tiếng cao lên thì mẫu ngắn lại */
const TRUNG = {
  dua: (k, c, v) => { that('dua', 1.6 * v, .95 * c); xi(5200 * c, 2600, .06, .6 * v, .8, 0, 'highpass'); am(330 * c, 150 * c, .13, .4 * v, 'triangle'); am(165 * c, 78, .1, .4); },
  xoai: (k, c, v) => { that('mem', .8 * v, .8 * c); xi(1100 * c, 380, .11, .32 * v, 1, 0, 'lowpass'); am(300 * c, 170 * c, .14, .28 * v); },
  long: (k, c, v) => { that('xoet', .75 * v, 1.05 * c); xi(2200 * c, 6000 * c, .1, .65 * v, 3, 0, 'bandpass', .045); am(330 * c, 620 * c, .08, .14 * v, 'sawtooth'); },
  cam: (k, c, v) => { that('xoet', .5 * v, .85 * c); that('mem', .6 * v, 1.05 * c); am(400 * c, 300 * c, .13, .28 * v, 'triangle'); xi(2800 * c, 1100, .1, .3 * v); }
};
const T = {
  vut: () => that('vut', .4, 1.1) || xi(900 + Math.random() * 300, 3200, .12, .16, .9),
  cat: o => { const [ten, v, cao] = CAT[o.loai] || CAT.cam; if (that(ten, v * (o.nhe ? .7 : 1), cao)) { xi(6200, 2600, .045, .13, .8, 0, 'highpass'); am(190 - 90 * o.cung, 58, .08, .18); if (ten === 'xiem') am(640, 430, .14, .55, 'triangle'); return; }
    const c = o.cung, r = .94 + Math.random() * .12; xi(5200 * r, 1500, .07, .5, .8, 0, 'highpass'); xi((900 - 380 * c) * r, 320 - 120 * c, .11 + .07 * c, .75, 1.6); am((230 - 120 * c) * r, 62, .09 + .06 * c, .5); },
  suc: o => { if (o.lv < 2) return; const k = Math.min(1, o.lv / 20); am(130, 44, .1 + .08 * k, .12 + .3 * k); if (o.lv >= 8) xi(8000, 3000, .09, .1 + .15 * k, 1, 0, 'highpass'); },
  dep: o => { const n = NOT[Math.min(NOT.length - 1, o.bac)]; am(n, n, .34, .3, 'triangle'); am(n * 2, n * 2, .22, .13); },
  combo: o => { for (let i = 0; i < Math.min(6, o.n); i++) am(NOT[i + 1], NOT[i + 1], .26, .3, 'triangle', i * .045); },
  gai: () => { if (!that('gai', 1.5)) { xi(3800, 700, .3, .6, 3); } am(190, 48, .42, .85, 'sawtooth'); am(1370, 1290, .45, .34, 'square'); am(587, 554, .32, .42, 'square'); xi(3200, 900, .22, .45, 2); },
  do: () => { am(880, 1320, .3, .42, 'triangle'); xi(6000, 3000, .2, .4, 2); },
  rit: () => { am(1500, 2300, .5, .15, 'sawtooth'); xi(2500, 5200, .55, .26, 6); },
  rot: () => { that('rot', 1.5); am(300, 95, .32, .8, 'triangle'); am(620, 300, .22, .4, 'triangle'); am(440, 220, .26, .3, 'square', .08); },
  tich: () => am(1050, 1050, .07, .3, 'square'),
  cham: () => { if (that('bang', .6)) return; am(1200, 300, .7, .12); xi(7000, 1200, .8, .12, 1); },
  no: () => { if (that('lua', .5)) { am(120, 36, .3, .3); return; } xi(1400, 90, .4, .8, .7, 0, 'lowpass'); am(120, 36, .36, .7); },
  set: () => { if (that('set', .7)) return; xi(7500, 2400, .16, .5, 1, 0, 'highpass'); am(2100, 340, .13, .14, 'square'); },
  trum: o => { if (TRUM[o.loai]) return TRUM[o.loai](); am(82, 55, 1, .7, 'triangle'); am(110, 73, 1, .4, 'sawtooth'); },
  trumTrung: o => { if (TRUNG[o.loai]) { const k = 1 - Math.max(0, Math.min(1, o.hp ?? 1)); return TRUNG[o.loai](k, 1 + .15 * k + .45 * k * k, 1 + .5 * k); } if (that('dua', .75, 1.15 - .25 * o.hp)) { am(150 + 130 * (1 - o.hp), 70, .11, .5); return; } xi(1500, 260, .1, .8, 1.3); am(150 + 130 * (1 - o.hp), 70, .11, .6); },
  trumVo: () => { if (!that('trum', 1)) xi(2600, 70, .8, 1, .6, 0, 'lowpass'); am(100, 30, .7, .9); [0, 2, 3, 5].forEach((n, i) => am(NOT[n], NOT[n], .5, .15, 'triangle', .12 + i * .07)); },
  /* thanh long xòe vảy; chém lúc đang xòe thì bật ra: tiếng gõ nảy, không trầm và không kim loại như gai */
  trumXoe: () => { for (let i = 0; i < 6; i++) xi(1800 + i * 620, 2200 + i * 620, .06, .6, 7, i * .048); am(220, 466, .38, .2, 'sawtooth', 0, .28); },
  trumDo: () => { xi(1300, 1100, .045, .7, 6); am(560, 300, .09, .42, 'triangle'); am(300, 540, .16, .32, 'triangle', .085, .02); am(540, 470, .12, .14, 'sine', .23); },
  /* cam bóc vỏ: tiếng xé, lớp sau cao hơn */
  trumBoc: o => { const c = o.lop === 2 ? 1.3 : 1; [0, .055, .1, .14].forEach((t, i) => xi((900 + 450 * i) * c, (1900 + 450 * i) * c, .075, .45, 2.5, t)); that('mem', 1, .85 * c); [0, 2].forEach((n, i) => am(NOT[n] * c, NOT[n] * c, .3, .22, 'triangle', .16 + i * .07)); },
  /* báo loạt lớn cuối đợt: dâng lên trong khoảng 0,6 giây */
  don: () => { xi(500, 6500, .62, .42, 1.4, 0, 'bandpass', .5); am(196, 587, .62, .24, 'triangle', 0, .5); [0, .17, .31, .42, .51].forEach((t, i) => { am(150 + 40 * i, 75, .08, .18 + .07 * i, 'sine', t); xi(2400 + 500 * i, 1800, .035, .16 + .05 * i, 1.5, t); }); },
  chon: () => { am(659, 659, .3, .12, 'triangle'); am(988, 988, .45, .12, 'triangle', .08); },
  het: () => { [523, 440, 349, 262].forEach((f, i) => am(f, f * .98, .5, .2, 'triangle', i * .16)); },
  dot: () => { am(392, 392, .2, .1, 'triangle'); am(587, 587, .35, .11, 'triangle', .09); }
};
export function keu(ten, o = {}) { if (T[ten] && duoc()) try { T[ten](o); } catch (e) {} }
