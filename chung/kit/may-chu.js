/* LUMA WORLD — địa chỉ máy chủ, MỘT NƠI DUY NHẤT. Nạp trước kit/bao-loi.js trong <head> của mọi trang.
   Trang thật và app gọi máy chủ thật; trang thử (luma-plaza-thu…, thu.playlumaworld…, thu.playlumacard…) gọi máy chủ thử, dữ liệu riêng: docs/TRANG-THU.md.
   LumaMay.api: máy chủ trang này dùng (?srv=dev thì wrangler cổng 8787) · .that: như trên nhưng bỏ qua ?srv=dev · .thu: đang ở trang thử */
(function () {
  'use strict';
  var thu = /(^|-)luma-plaza-thu\.haiduy2405\.workers\.dev$|\.playluma(world|card)\.pages\.dev$/.test(location.hostname);
  var that = thu ? 'https://luma-poker-thu.haiduy2405.workers.dev' : 'https://luma-poker.haiduy2405.workers.dev';
  window.LumaMay = { thu: thu, that: that, api: /[?&]srv=dev/.test(location.search) ? 'http://127.0.0.1:8787' : that };
  if (!thu) return;
  // Trang thử: thêm chữ THỬ cạnh số bản và ở tên trang, để không nhầm với trang thật
  addEventListener('DOMContentLoaded', function () {
    document.title = 'THỬ · ' + document.title;
    var v = document.getElementById('lpVer'); if (v) { var b = document.createElement('b'); b.setAttribute('data-noi18n', ''); b.style.color = '#ffb454'; b.textContent = 'THỬ · '; v.insertBefore(b, v.firstChild); }
  });
})();
