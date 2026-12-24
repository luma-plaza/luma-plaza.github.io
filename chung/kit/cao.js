/* LUMA WORLD — chiều cao màn thật trên iPhone khi mở từ biểu tượng ngoài màn hình chính.
 * iOS vẽ trang dưới thanh giờ nhưng innerHeight, 100% và 100dvh lại thiếu đúng bằng thanh giờ, để hở một dải đen ở đáy.
 * Phần thiếu là thanh giờ (54) chứ không hẳn bằng env(safe-area-inset-top) (59, 62) ở máy có Dynamic Island, nên cho lệch tới 12; máy khác giữ nguyên. LumaCao() trả chiều cao dùng để tính khung.
 * Nạp trước kit/phone.js và poker/game/app.js. Thử: node tools/thu-tai-tho.js <thư-mục-ảnh> thieu */
(function () {
  'use strict';
  var root = document.documentElement, st = null;
  function tai() { var d = document.createElement('div'); d.style.cssText = 'position:fixed;top:0;left:0;width:0;visibility:hidden;height:env(safe-area-inset-top,0px)'; root.appendChild(d); var h = d.getBoundingClientRect().height; d.remove(); return h; }
  window.LumaCao = function () {
    var h = innerHeight, thieu = screen.height - h, bu = false;
    if (navigator.standalone === true && innerWidth < h && thieu > 0 && thieu < 80) { var t = tai(); bu = t > 0 && Math.abs(thieu - t) <= 12; }
    if (bu) h = screen.height;
    if (bu && !st) { st = document.createElement('style'); (document.head || root).appendChild(st); }
    if (st) st.textContent = bu ? 'html,body,#stageWrap,#wrap{height:' + h + 'px!important;max-height:none!important}#stageWrap{bottom:auto!important}.modal{bottom:auto!important;height:' + h + 'px!important}' : '';
    return h;
  };
  LumaCao(); addEventListener('resize', LumaCao); addEventListener('pageshow', LumaCao);
})();
