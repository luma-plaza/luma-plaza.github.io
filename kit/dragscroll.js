/* LUMA Plaza — kéo-giữ để cuộn bằng CHUỘT (trên cảm ứng trình duyệt đã tự cuộn bằng ngón tay).
   Ấn giữ chuột trái lên bất cứ chỗ nào trong vùng cuộn được rồi kéo lên/xuống (hoặc trái/phải) là cuộn, thả tay thì trôi tiếp theo đà.
   Kéo xong sẽ không bấm nhầm nút dưới tay. Bỏ qua ô nhập, thanh trượt, và vùng có data-nodrag (vòng quay tự xử lý). */
(function () {
  'use strict';
  if (window.__lumaDragScroll) return; window.__lumaDragScroll = 1;
  var THRESH = 6, drag = null, suppress = 0, raf = 0;
  function scrollable(el, axis) {
    for (; el && el !== document.documentElement; el = el.parentElement) {
      var cs = getComputedStyle(el), o = axis === 'y' ? cs.overflowY : cs.overflowX;
      if ((o === 'auto' || o === 'scroll') && (axis === 'y' ? el.scrollHeight > el.clientHeight + 2 : el.scrollWidth > el.clientWidth + 2)) return el;
    }
    return null;
  }
  function scaleOf(el) { var r = el.getBoundingClientRect(); return el.offsetHeight ? r.height / el.offsetHeight || 1 : 1; }
  addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    var t = e.target; if (!t || !t.closest) return;
    if (t.closest('input,textarea,select,[contenteditable],[data-nodrag],.lkStage,[draggable=true]')) return;
    var y = scrollable(t, 'y'), x = scrollable(t, 'x'); if (!y && !x) return;
    cancelAnimationFrame(raf);
    drag = { y: y, x: x, sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, on: false, v: { x: 0, y: 0 }, t: performance.now(), id: e.pointerId };
  }, true);
  addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!(e.buttons & 1)) { drag = null; return; }
    if (!drag.on) { if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < THRESH) return; drag.on = true; document.documentElement.classList.add('lumaDragging'); }
    var dx = e.clientX - drag.lx, dy = e.clientY - drag.ly, now = performance.now(), dt = Math.max(8, now - drag.t);
    drag.lx = e.clientX; drag.ly = e.clientY; drag.t = now;
    if (drag.y) { var k = scaleOf(drag.y); drag.y.scrollTop -= dy / k; drag.v.y = .7 * drag.v.y + .3 * (-dy / k / dt); }
    if (drag.x) { var k2 = scaleOf(drag.x); drag.x.scrollLeft -= dx / k2; drag.v.x = .7 * drag.v.x + .3 * (-dx / k2 / dt); }
    e.preventDefault();
  }, { capture: true, passive: false });
  function end(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    var d = drag; drag = null; document.documentElement.classList.remove('lumaDragging');
    if (!d.on) return;
    suppress = performance.now() + 350;   // nuốt cú click sinh ra sau khi kéo
    var vy = d.v.y, vx = d.v.x, last = performance.now();
    if (performance.now() - d.t > 90) return;   // dừng tay rồi mới thả: không trôi
    (function glide(now) {
      var dt = Math.min(32, now - last); last = now;
      if (d.y) d.y.scrollTop += vy * dt; if (d.x) d.x.scrollLeft += vx * dt;
      vy *= Math.pow(.94, dt / 16); vx *= Math.pow(.94, dt / 16);
      if (Math.abs(vy) > .02 || Math.abs(vx) > .02) raf = requestAnimationFrame(glide);
    })(last);
  }
  addEventListener('pointerup', end, true); addEventListener('pointercancel', end, true);
  addEventListener('click', function (e) { if (suppress && performance.now() < suppress) { e.stopPropagation(); e.preventDefault(); suppress = 0; } }, true);
  var s = document.createElement('style'); s.textContent = 'html.lumaDragging,html.lumaDragging *{cursor:grabbing!important;-webkit-user-select:none!important;user-select:none!important}@media (hover:hover) and (pointer:fine){.panel,.ovl>*{cursor:grab}.panel button,.panel a,.panel input,.panel select,.panel textarea{cursor:pointer}}';
  (document.head || document.documentElement).appendChild(s);
})();
