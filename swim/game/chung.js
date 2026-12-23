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
let prefNho = null, prefT = -1e9;                              // cài đặt được hỏi nhiều lần mỗi khung: nhớ lại nửa giây, đổi thì quên ngay
const prefs = () => { const t = performance.now(); if (!prefNho || t - prefT > 500) { prefT = t; prefNho = prefDoc(); } return prefNho; };
addEventListener('storage', () => { prefNho = null; });
const prefDoc = () => Object.assign({sfx: true, music: true, hap: true, calm: false, svol: .9, mvol: .8, swipe: 1, gfx: 0}, lsJ(K_PREFS) || {});
const setPref = (k, v) => { lsSet(K_PREFS, Object.assign(lsJ(K_PREFS) || {}, {[k]: v})); prefNho = null; };
const itDong = matchMedia('(prefers-reduced-motion: reduce)');
const calm = () => { const c = prefs().calm; return c === undefined || c === null ? itDong.matches && !Q.has('motion') : !!c; };   // chưa chọn thì theo hệ điều hành; đã chọn trong Cài đặt thì theo lựa chọn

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
const unlock = () => { try { if (window.SwimSound) SwimSound.unlock(); ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) {} };
function beep(f, d, type, v, delay) {
  const p = prefs(); if (!p.sfx || !ac) return;
  const t = ac.currentTime + (delay || 0), o = ac.createOscillator(), gn = ac.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); gn.gain.setValueAtTime((v || .08) * (p.svol ?? .9), t); gn.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(gn); gn.connect(ac.destination); o.start(t); o.stop(t + d);
}
/* nhạc ba lớp nằm ở sound.js: chỉ bắt đầu sau lần chạm đầu, theo lpPrefs.music */
let bgmOn = false;
function musicSet(on, quiet) { bgmOn = on; if (window.SwimSound) SwimSound.nhac(on, quiet); }
const buzz = ms => { if (prefs().hap && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(ms); };
/* ---------- vòng chơi ---------- */
S.g = null, S.mode = 'ready', S.last = 0, S.shake = 0, S.blink = 0;

/* Vàng cuối ván của Đua cá, Nước rút, Hành trình, Săn ngọc: cộng ví kèm hiệu ứng; và dòng thưởng trên màn kết quả (nhac: câu nhắc khi không có Vàng) */
function nhanVang(n) { if (n > 0) { addGold(n); Snd('gold'); if (window.LumaGold) LumaGold.gain(n, {from: {x: innerWidth / 2, y: innerHeight * .5}}); } }
const dongVang = (r, nhac) => '<p class="endSub">' + (r.vang ? '<b class="duaV">+' + r.vang + '<i class="cdV"></i></b>' : r.no ? 'Hôm nay đã đủ trần Vàng, phần còn lại nhận lần sau' : r.tran ? 'Hôm nay đã đủ trần Vàng của Swim' : nhac || '&nbsp;') + '</p>';
export { nhanVang, dongVang, $, R, calm, lsJ, prefs, save, beep, fmt, readWallet, setPref, lsSet, unlock, musicSet, todayIso, persist, Snd, buzz, addGold, bgmOn, Q };
