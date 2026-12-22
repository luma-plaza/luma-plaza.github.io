/* LUMA SWIM — vuốt, chạm, bàn phím. Luật ở core/swim.js; sơ đồ các tệp ở đầu swim.js. */
import { S, R, unlock, prefs } from 'swim/chung';
import { stage } from 'swim/canh';
import { showPause } from 'swim/giao-dien';

/* ---------- điều khiển: vuốt, chạm nửa màn, bàn phím ---------- */
let ptr = null;
const steer = d => { if (!R.turnTry(S.g, d)) R.laneMove(S.g, d); };      // đang tới khúc cua thì vuốt cùng hướng = cua, còn lại = đổi làn
stage.addEventListener('pointerdown', e => {
  if (e.target.closest('button,a,#overlay')) return;
  unlock(); ptr = {id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), done: false};
});
stage.addEventListener('pointermove', e => {
  if (!ptr || ptr.id !== e.pointerId || ptr.done || S.mode !== 'play') return;
  const dx = e.clientX - ptr.x, dy = e.clientY - ptr.y;
  if (Math.hypot(dx, dy) < 26 / Math.max(.5, Math.min(1.8, +prefs().swipe || 1))) return;      // độ nhạy vuốt chỉnh trong Cài đặt
  ptr.done = true;                                         // vuốt: làm ngay khi đủ xa, mỗi lần chạm một lệnh
  if (Math.abs(dx) > Math.abs(dy)) steer(dx > 0 ? 1 : -1); else if (dy < 0) R.jump(S.g); else R.dive(S.g);
});
const endPtr = e => {
  if (!ptr || ptr.id !== e.pointerId) return;
  const p = ptr; ptr = null;
  if (e.type === 'pointerup' && !p.done && S.mode === 'play' && Math.hypot(e.clientX - p.x, e.clientY - p.y) <= 10 && performance.now() - p.t < 400) {
    const r = stage.getBoundingClientRect(); steer(e.clientX < r.left + r.width / 2 ? -1 : 1);      // chạm nhanh: nửa trái/phải
  }
};
stage.addEventListener('pointerup', endPtr); stage.addEventListener('pointercancel', endPtr);
addEventListener('keydown', e => {
  if (S.mode === 'ready' && (e.key === 'Enter' || e.key === ' ')) { S.start(); return; }
  if (S.mode !== 'play') return;
  const k = e.key; if (k === 'ArrowLeft' || k === 'a') steer(-1); else if (k === 'ArrowRight' || k === 'd') steer(1);
  else if (k === 'ArrowUp' || k === 'w' || k === ' ') R.jump(S.g); else if (k === 'ArrowDown' || k === 's') R.dive(S.g); else if (k === 'Escape' || k === 'p') showPause();
  if (k.startsWith('Arrow') || k === ' ') e.preventDefault();
});
