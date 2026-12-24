/* LUMA PLAZA — tự báo lỗi mã về trang quản trị (POST /loi, server/src/admin.js). Nạp ĐẦU TIÊN trong <head> để bắt được cả lỗi lúc tải.
   Gửi: game, bản, câu lỗi, tệp và dòng, loại máy (ios | android | pc), một mã ngẫu nhiên của máy (lpMay) để đếm số máy gặp; mã này không nối với hồ sơ.
   Không gửi tên, mã bạn, địa chỉ trang hay thứ người chơi gõ: đoạn nằm trong ngoặc kép (JSON hỏng hay trích nội dung vào đây) bị thay bằng "…".
   Mỗi lần mở trang gửi tối đa 5 lỗi khác nhau. Mất mạng thì bỏ, game không bị ảnh hưởng. */
(function () {
  'use strict';
  if (window.LumaBaoLoi || /[?&]xem=1/.test(location.search)) return;
  var DEV = /[?&]srv=dev/.test(location.search), API = DEV ? 'http://127.0.0.1:8787' : 'https://luma-poker.haiduy2405.workers.dev';
  if (!DEV && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && location.protocol === 'http:' && !window.Capacitor) { window.LumaBaoLoi = function () {}; return; }   // máy của người làm game
  var G = (location.pathname.match(/\/(fish|blocks|swim|poker|bonbon|slice|roe)\//) || [])[1] || 'plaza', da = {}, n = 0;
  if (G === 'fish') G = 'reef';
  // mất mạng, đổi trang giữa chừng, trình duyệt chặn tiếng trước lần chạm đầu: không phải lỗi mã
  var BO = /^Script error\.?$|Failed to fetch|Load failed|NetworkError|network connection|dynamically imported module|Importing a module script|AbortError|aborted|NotAllowedError|play\(\) (request|failed)|ResizeObserver loop|The operation was (aborted|not allowed)/i;
  function sach(s, d) { return String(s == null ? '' : s).replace(/"[^"]*"?/g, '"…"').replace(/\?[^\s'")]*/g, '').replace(/[\r\n\t]+/g, ' ').slice(0, d); }
  function cho(u) { return String(u || '').replace(location.origin, '').replace(/^https?:\/\//, '').replace(/^(blob|data):.*/, '$1').replace(/[?#](?!v=\d+(:|$))[^:]*/, ''); }
  function may() { var u = navigator.userAgent; return /iPhone|iPad|iPod/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1) ? 'ios' : /Android/.test(u) ? 'android' : 'pc'; }
  function ma() { try { var m = localStorage.getItem('lpMay'); if (!m) localStorage.setItem('lpMay', m = (Math.random().toString(36).slice(2) + '0000000000').slice(0, 10)); return m; } catch (e) { return ''; } }
  // số bản lấy từ tên kho của service worker (lpz-v389, Card: lp-v181); chưa có kho thì để trống
  function ban() { return window.caches ? caches.keys().then(function (k) { return k.filter(function (x) { return G === 'poker' ? /^lp-v\d+$/.test(x) : /^lpz-v\d+$/.test(x); }).sort().pop() || ''; }).catch(function () { return ''; }) : Promise.resolve(''); }
  function gui(msg, src) {
    msg = sach(msg, 240); if (!msg || BO.test(msg)) return; var k = msg + '|' + src; if (da[k] || n >= 5) return; da[k] = 1; n++;
    ban().then(function (v) { return fetch(API + '/loi', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ g: G, ver: v, msg: msg, src: src, may: may(), m: ma() }) }); }).catch(function () {});
  }
  // chỗ lỗi: dòng đầu tiên của ngăn xếp trỏ vào tệp mã
  function cua(e) { var m = e && e.stack && String(e.stack).match(/(https?:\/\/[^\s()]+?:\d+):\d+/); return m ? cho(m[1]).slice(0, 160) : ''; }
  addEventListener('error', function (e) {
    if (!e.message || (e.filename && e.filename.indexOf(location.origin) !== 0)) return;                 // ảnh, tiếng tải hỏng; tiện ích của trình duyệt
    gui((e.error && e.error.name && e.message.indexOf(e.error.name) < 0 ? e.error.name + ': ' : '') + e.message.replace(/^Uncaught /, ''), e.filename ? cho(e.filename + ':' + e.lineno).slice(0, 160) : cua(e.error));
  });
  addEventListener('unhandledrejection', function (e) { var r = e.reason; if (r && r.name && r.message !== undefined) gui(r.name + ': ' + r.message, cua(r)); });
  window.LumaBaoLoi = function (e) { if (e) gui((e.name ? e.name + ': ' : '') + (e.message || e), cua(e)); };  // game bắt lỗi rồi vẫn muốn báo
})();
