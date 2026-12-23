/* LUMA PLAZA — khung điện thoại dọc dùng chung (Reef, Blocks và game con sau này).
 * Thiết kế cho điện thoại: rộng cố định 450 đơn vị, CAO TUỲ MÀN HÌNH (800–1060) để lấp kín màn, không để dải đen trên máy dài.
 * Máy ngắn thì co theo chiều cao. Màn ngang/PC chỉ hiện một cột điện thoại ở giữa.
 * Đặt biến CSS: --k (tỉ lệ), --sh (chiều cao khung, px thiết kế). Tai thỏ: dùng env(safe-area-inset-*) chia cho --k. */
(function () {
  'use strict';
  const root = document.documentElement, MIN_H = 800, MAX_H = 1060;
  function fit() {
    const ae = document.activeElement; if (ae && /^(INPUT|TEXTAREA)$/.test(ae.tagName)) return;
    const vv = window.visualViewport;
    const w = vv ? vv.width : innerWidth, h = Math.max(vv ? vv.height : innerHeight, window.LumaCao && vv && Math.abs(vv.height - innerHeight) < 2 ? LumaCao() : 0) - (parseFloat(root.style.getPropertyValue('--barH')) || 0);   // trừ thanh web (nếu có)
    let k = w / 450, H = h / k;
    if (H < MIN_H) { k = h / MIN_H; H = MIN_H; }
    if (H > MAX_H) H = MAX_H;
    root.style.setProperty('--k', k.toFixed(4));
    root.style.setProperty('--sh', H.toFixed(1) + 'px');
  }
  addEventListener('resize', fit);
  addEventListener('orientationchange', fit);
  if (window.visualViewport) visualViewport.addEventListener('resize', fit);
  document.addEventListener('focusout', () => setTimeout(fit, 120));
  window.PHONE_FIT = fit;
  fit();
  // Không cho kéo giãn, kéo làm tải lại, chọn chữ, menu giữ lâu: cảm giác ứng dụng
  document.addEventListener('gesturestart', e => e.preventDefault());
  // Vuốt/kéo rồi nhả KHÔNG tính là bấm: chỉ chạm nhanh rồi nhấc mới ra "click".
  // Nếu con trỏ đã đi xa hơn 10px (theo đơn vị màn thật) kể từ lúc đặt xuống, nuốt cú click sinh ra khi nhả.
  (function () {
    var down = null, dragged = false, LIMIT = 10;
    document.addEventListener('pointerdown', function (e) { down = {id: e.pointerId, x: e.clientX, y: e.clientY}; dragged = false; }, true);
    document.addEventListener('pointermove', function (e) {
      if (down && down.id === e.pointerId && !dragged && Math.hypot(e.clientX - down.x, e.clientY - down.y) > LIMIT) dragged = true;
    }, true);
    document.addEventListener('click', function (e) {
      if (dragged && e.isTrusted) { e.stopPropagation(); e.preventDefault(); }
      dragged = false;
    }, true);
    document.addEventListener('pointercancel', function () { dragged = false; }, true);
  })();
  document.addEventListener('contextmenu', e => { if (!/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) e.preventDefault(); });
})();
