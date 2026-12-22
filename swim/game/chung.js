/* LUMA SWIM — nền chung: lưu, cài đặt, ví, nhạc, trạng thái S dùng giữa các tệp. Luật ở core/swim.js; sơ đồ các tệp ở đầu swim.js. */
export const S = {};       // trạng thái nhiều tệp cùng đọc và ghi (ván g, màn mode, rung, combo…)

const R = window.SWIM_CORE;
const $ = id => document.getElementById(id);
const Q = new URLSearchParams(location.search);
const K_SAVE = 'lpSwimState', K_SW = 'lpSharedWallet', K_PREFS = 'lpPrefs';
const lsJ = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const todayIso = () => new Date().toLocaleDateString('sv-SE');
const fmt = n => Number(n).toLocaleString('vi-VN');
const prefs = () => Object.assign({sfx: true, music: true, hap: true, calm: false, svol: .9, mvol: .8, swipe: 1, gfx: 0}, lsJ(K_PREFS) || {});
const setPref = (k, v) => lsSet(K_PREFS, Object.assign(lsJ(K_PREFS) || {}, {[k]: v}));
const calm = () => { const c = prefs().calm; return c === undefined || c === null ? matchMedia('(prefers-reduced-motion: reduce)').matches && !Q.has('motion') : !!c; };   // chưa chọn thì theo hệ điều hành; đã chọn trong Cài đặt thì theo lựa chọn

/* ---------- ví chung (cùng khóa với Plaza, Poker, Reef, Blocks) ---------- */
function readWallet() {
  const sw = lsJ(K_SW);
  if (sw && typeof sw.gold === 'number') return {chips: Math.max(0, Math.floor(sw.chips || 0)), gold: Math.max(0, Math.floor(sw.gold || 0))};
  return {chips: 20000, gold: 5};
}
function addGold(n) {
  const cur = readWallet();
  lsSet(K_SW, {chips: cur.chips, gold: cur.gold + n, updatedAt: Date.now(), source: 'swim'});
  $('goldNum').textContent = fmt(cur.gold + n);
}
let save = R.normalizeSave(lsJ(K_SAVE));
R.rollDay(save, todayIso());
const persist = () => lsSet(K_SAVE, save);

/* ---------- âm thanh đơn giản (WebAudio), theo lpPrefs ---------- */
let ac = null;
const Snd = (n, a) => { if (window.SwimSound) SwimSound.play(n, a); };
const unlock = () => { try { if (window.SwimSound) SwimSound.unlock(); if (bgmOn && bgm.paused && prefs().music !== false) musicSet(true); ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) {} };
function beep(f, d, type, v, delay) {
  const p = prefs(); if (!p.sfx || !ac) return;
  const t = ac.currentTime + (delay || 0), o = ac.createOscillator(), gn = ac.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); gn.gain.setValueAtTime((v || .08) * (p.svol ?? .9), t); gn.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(gn); gn.connect(ac.destination); o.start(t); o.stop(t + d);
}
/* nhạc nền (swim/audio/bgm-swim.m4a, vòng lặp): chỉ bắt đầu sau lần chạm đầu; nhanh dần theo tốc độ; theo lpPrefs.music */
const bgm = new Audio('audio/bgm-swim.m4a'); bgm.loop = true; bgm.preload = 'auto';
let bgmOn = false;
function musicSet(on, quiet) {
  bgmOn = on;
  const p = prefs(); bgm.volume = Math.max(0, Math.min(1, (p.mvol ?? .8) * (quiet ? .35 : .7)));
  if (on && p.music !== false) { const pr = bgm.play(); if (pr && pr.catch) pr.catch(() => {}); } else bgm.pause();
}
const buzz = ms => { if (prefs().hap && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(ms); };
/* ---------- vòng chơi ---------- */
S.g = null, S.mode = 'ready', S.last = 0, S.shake = 0, S.blink = 0;

export { $, R, calm, lsJ, prefs, save, beep, fmt, readWallet, setPref, lsSet, unlock, musicSet, todayIso, persist, Snd, buzz, bgm, addGold, bgmOn, Q };
