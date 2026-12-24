/* LUMA SWIM — vuốt, chạm, bàn phím. Luật ở core/swim.js; sơ đồ các tệp ở đầu swim.js. */
import { S, R, unlock, prefs } from 'swim/chung';
import { stage } from 'swim/canh';
import { showPause } from 'swim/giao-dien';

/* ---------- điều khiển: vuốt, chạm nửa màn, bàn phím ---------- */
let ptr = null;
const steer = d => { if (S.dua && S.dua.cho > 0) return; if (!R.turnTry(S.g, d)) R.laneMove(S.g, d); };      // đang tới khúc cua thì vuốt cùng hướng = cua, còn lại = đổi làn
const lam = h => { if (S.dua && S.dua.cho > 0) return; if (h === 'p' || h === 't') steer(h === 'p' ? 1 : -1); else if (h === 'l') R.jump(S.g); else R.dive(S.g); };
stage.addEventListener('pointerdown', e => {
  if (e.target.closest('button,a,#overlay')) return;
  unlock(); ptr = {id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), done: false};
});
stage.addEventListener('pointermove', e => {
  if (!ptr || ptr.id !== e.pointerId || S.mode !== 'play') return;
  const dx = e.clientX - ptr.x, dy = e.clientY - ptr.y;
  if (Math.hypot(dx, dy) < 26 / Math.max(.5, Math.min(1.8, +prefs().swipe || 1))) return;      // độ nhạy vuốt chỉnh trong Cài đặt
  const h = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'p' : 't') : dy < 0 ? 'l' : 'x', now = performance.now();
  if (ptr.h === h && now - ptr.tl < 130) { ptr.x = e.clientX; ptr.y = e.clientY; return; }      // cùng một cú vuốt dài: không tính thành hai lệnh
  ptr.done = true; ptr.h = h; ptr.tl = now; ptr.x = e.clientX; ptr.y = e.clientY;      // làm ngay khi đủ xa; giữ tay vuốt tiếp hướng khác thì ra lệnh tiếp
  lam(h);
});
const endPtr = e => {
  if (!ptr || ptr.id !== e.pointerId) return;
  const p = ptr; ptr = null;
  { const dx = e.clientX - p.x, dy = e.clientY - p.y, l = Math.hypot(dx, dy), dtm = performance.now() - (p.tl || p.t);      // quệt ngắn mà nhanh rồi nhấc tay: vẫn là một cú vuốt
    if (e.type === 'pointerup' && S.mode === 'play' && l > 10 && dtm < 220 && l / Math.max(1, dtm) > .12) { const h = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'p' : 't') : dy < 0 ? 'l' : 'x'; if (p.h !== h) lam(h); return; } }
  if (e.type === 'pointerup' && !p.done && S.mode === 'play' && Math.hypot(e.clientX - p.x, e.clientY - p.y) <= 10 && performance.now() - p.t < 400) {
    const r = stage.getBoundingClientRect(); steer(e.clientX < r.left + r.width / 2 ? -1 : 1);      // chạm nhanh: nửa trái/phải
  }
};
stage.addEventListener('pointerup', endPtr); stage.addEventListener('pointercancel', endPtr);
addEventListener('keydown', e => {
  if (S.mode === 'ready' && (e.key === 'Enter' || e.key === ' ')) { const b = document.getElementById('goBtn'); if (b) b.click(); return; }
  if (S.mode !== 'play') return;
  const k = e.key; if (k === 'ArrowLeft' || k === 'a') steer(-1); else if (k === 'ArrowRight' || k === 'd') steer(1);
  else if (k === 'ArrowUp' || k === 'w' || k === ' ') R.jump(S.g); else if (k === 'ArrowDown' || k === 's') R.dive(S.g); else if (k === 'Escape' || k === 'p') showPause();
  if (k.startsWith('Arrow') || k === ' ') e.preventDefault();
});
