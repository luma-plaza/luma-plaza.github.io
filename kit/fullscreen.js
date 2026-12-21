/* LUMA PLAZA — tự vào toàn màn hình khi mở web (trình duyệt chỉ cho sau lần chạm đầu tiên).
   iPhone Safari không có toàn màn hình cho trang web: ở đó dùng "Thêm vào MH chính" (app đã cài chạy full sẵn).
   Tắt: lpPrefs.fs === false. Người chơi tự thoát (Esc / vuốt) thì không ép lại trong phiên đó. */
(function () {
  'use strict';
  const d = document, root = d.documentElement;
  try { if ((JSON.parse(localStorage.getItem('lpPrefs') || '{}') || {}).fs === false) return; } catch (e) {}
  if (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone) return;
  const req = root.requestFullscreen || root.webkitRequestFullscreen;
  if (!req || sessionStorage.getItem('lpFsOff')) return;
  const isFull = () => !!(d.fullscreenElement || d.webkitFullscreenElement);
  let armed = true, enteredAt = 0;
  function enter() {
    if (!armed || isFull()) return;
    try {
      const p = req.call(root, { navigationUI: 'hide' });
      if (p && p.then) p.then(() => { armed = false; enteredAt = Date.now(); }, () => {});
      else armed = false;
    } catch (e) {}
  }
  ['pointerup', 'touchend', 'click', 'keydown'].forEach(ev => addEventListener(ev, enter, { passive: true }));
  d.addEventListener('fullscreenchange', () => {
    if (isFull() || !enteredAt) return;
    if (d.visibilityState === 'visible' && Date.now() - enteredAt > 600) { try { sessionStorage.setItem('lpFsOff', '1'); } catch (e) {} }
    armed = false;
  });
})();
