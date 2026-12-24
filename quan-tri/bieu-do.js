/* Biểu đồ cho trang quản trị. QT.cot(ds, {don}) → HTML; ds: [{nhan, v số, phu dòng chi tiết}] cũ trước, mới sau (bản tạm) */
(function () {
  'use strict';
  const Q = window.QT, { esc } = Q;
  Q.cot = (ds, o) => { const m = Math.max(1, ...ds.map(x => x.v)); return `<div class="cot" role="img" aria-label="${esc(ds.map(x => x.nhan + ': ' + x.v + ' ' + o.don).join(', '))}">${ds.map(x => `<i style="height:${Math.round(x.v / m * 100)}%"></i>`).join('')}</div>`; };
})();
