/* LUMA PLAZA — lời nhắc khi mở sảnh bằng trình duyệt nằm trong Zalo, Facebook, Messenger, Instagram, TikTok.
   Ở đó tiến độ lưu riêng trong ứng dụng kia, mở lại bằng Chrome/Safari là như người mới, và Google thường không cho đăng nhập.
   Chỉ hỏi người mới, một lần. Ai đã có ví ở đây thì không hỏi: chuyển sang trình duyệt khác là họ mất tiến độ.
   Nạp ở đầu index.html (trước đoạn chuyển sang Sảnh 3D) và sanh3d/index.html; cần kit/confirm.js. */
(function () {
  'use strict';
  var ua = navigator.userAgent || '', trong = /FBAN|FBAV|FB_IAB|Messenger|Instagram|Zalo|Line\/|TikTok|musical_ly|BytedanceWebview/i.test(ua);
  var N = window.LumaNgoai = { trong: trong, mo: false };
  if (!trong || window.top !== window || /[?&](embed|xem)=1/.test(location.search)) return;
  try {
    if (localStorage.getItem('lpNgoai')) return;
    // đo ngay lúc nạp, trước khi sảnh tự tạo ví; index.html còn chuyển sang Sảnh 3D nên nhớ qua sessionStorage
    if (!localStorage.getItem('lpSharedWallet')) sessionStorage.setItem('lpNgoaiMoi', '1');
    if (!sessionStorage.getItem('lpNgoaiMoi')) return;
  } catch (e) { return; }
  var T = function (s) { return window.LpLang && LpLang.t ? LpLang.t(s) : s; };
  var ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var ten = /Zalo/i.test(ua) ? 'Zalo' : /Instagram/i.test(ua) ? 'Instagram' : /TikTok|musical_ly|Bytedance/i.test(ua) ? 'TikTok' : /Line\//i.test(ua) ? 'LINE' : /Messenger/i.test(ua) ? 'Messenger' : 'Facebook';
  var goc = location.pathname.replace(/sanh3d\/(index\.html)?$/, '').replace(/index\.html$/, ''), link = location.origin + goc;
  function bao(s) {
    var d = document.createElement('div'); d.setAttribute('role', 'status'); d.textContent = T(s);
    d.style.cssText = 'position:fixed;left:16px;right:16px;top:calc(env(safe-area-inset-top,0px) + 24%);z-index:400;text-align:center;font:700 17px/1.45 "Be Vietnam Pro",system-ui,sans-serif;color:#fff3d6;text-shadow:0 1px 3px #000,0 0 14px #000,0 0 26px #000;pointer-events:none;transition:opacity .3s';
    document.body.append(d); setTimeout(function () { d.style.opacity = 0; }, 5000); setTimeout(function () { d.remove(); }, 5400);
  }
  function chep() {
    var xong = function () { bao(ios ? 'Đã chép link. Mở Safari rồi dán vào.' : 'Đã chép link. Mở Chrome rồi dán vào.'); };
    var tay = function () {
      var i = document.createElement('textarea'), r = false; i.value = link; i.readOnly = true; i.style.cssText = 'position:fixed;left:0;top:0;opacity:0;font-size:16px';
      document.body.append(i); i.select(); i.setSelectionRange(0, link.length); try { r = document.execCommand('copy'); } catch (e) {} i.remove();
      if (r) xong(); else prompt(T('Chép đường dẫn này:'), link);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(xong, tay); else tay();
  }
  function hoi() {
    if (window.lpDi || !window.LumaConfirm) return;                                                       // lpDi: đang chuyển sang Sảnh 3D, ở đó mới hỏi
    N.mo = true;
    LumaConfirm.ask({
      title: ios ? 'Mở bằng Safari nhé?' : 'Mở bằng Chrome nhé?',
      lines: [T('Bạn đang ở trong {0}. Chơi ở đây thì tiến độ chỉ nằm trong {0} và thường không đăng nhập Google được.').replace(/\{0\}/g, ten),
        T('Bấm ⋯ hoặc ⋮ ở góc màn hình, chọn Mở bằng trình duyệt.')],
      okText: ios ? 'CHÉP LINK' : 'MỞ CHROME', cancelText: 'Chơi ở đây'
    }).then(function (ok) {
      setTimeout(function () { N.mo = false; }, ok ? 7500 : 0);                                           // chép link xong thì để đọc kịp câu báo rồi hướng dẫn mới chạy
      try { localStorage.setItem('lpNgoai', '1'); sessionStorage.removeItem('lpNgoaiMoi'); } catch (e) {}
      if (!ok) return;
      if (ios) return chep();
      location.href = 'intent://' + location.host + goc + '#Intent;scheme=https;package=com.android.chrome;end';
      setTimeout(function () { if (!document.hidden) chep(); }, 1800);                                    // ứng dụng không cho nhảy sang Chrome: chép link để dán tay
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hoi); else hoi();
})();
