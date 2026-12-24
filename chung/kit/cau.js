/* LUMA WORLD — tin từ người quản trị (trang quan-tri/, máy chủ GET /cau): thông báo ở sảnh và game đang tạm đóng.
   Thông báo: mỗi máy thấy một lần (lpCau giữ mã đã thấy), chỉ hiện ở sảnh, không chen vào ván đang chơi.
   Game tạm đóng: chỉ xét lúc mở trang, ván đang chơi không bị cắt. Mở với ?mo=1 thì bỏ qua (để thử trước khi mở lại).
   Mất mạng hoặc máy chủ lỗi: coi như không có tin gì. */
(function () {
  'use strict';
  if (window.LumaXem || window.top !== window) return;
  var API = LumaMay.api;
  var CHU = ((document.currentScript || {}).src || '').replace(/kit\/cau\.js.*$/, 'fonts/bevietnam-');      // Sảnh 3D không nạp kit.css nên tự khai phông
  var G = document.documentElement.getAttribute('data-app') === 'card' ? 'poker' : (location.pathname.match(/\/(fish|blocks|swim|poker|bonbon|slice|roe)\//) || [])[1] || '', dau = true, luc = 0;
  var TEN = { fish: 'LUMA REEF', blocks: 'LUMA BLOCKS', swim: 'LUMA SWIM', poker: 'LUMA CARD', bonbon: 'LUMA BONBON', slice: 'LUMA SLICE', roe: 'LUMA ROE' };
  function T(x) { return window.LpT ? LpT(x) : x; }
  function the(l, c, x) { var e = document.createElement(l); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function css() {
    if (document.getElementById('cauCss')) return; var s = the('style'); s.id = 'cauCss';
    s.textContent = [['Regular', '400'], ['SemiBold', '600'], ['Bold', '700 900']].map(function (f) { return '@font-face{font-family:"Be Vietnam Pro";src:url(' + CHU + f[0] + '.woff2) format("woff2");font-weight:' + f[1] + ';font-display:swap}'; }).join('') +
      '#cauTin{position:fixed;left:50%;top:0;width:min(450px,100vw);box-sizing:border-box;transform:translate(-50%,-110%);transition:transform .28s cubic-bezier(.2,.9,.3,1.1);z-index:2147482990;display:flex;align-items:flex-start;gap:8px;padding:calc(14px + env(safe-area-inset-top,0px)) 8px 34px 18px;background:linear-gradient(180deg,rgba(3,8,20,.97) 65%,rgba(3,8,20,.8) 82%,transparent)}#cauTin.on{transform:translate(-50%,0)}' +
      '#cauTin p{flex:1;min-width:0;margin:0}#cauTin b{display:block;font:800 13px/1.3 "Be Vietnam Pro",sans-serif;color:#ffe39a}#cauTin span{display:block;margin-top:4px;font:600 15px/1.4 "Be Vietnam Pro",sans-serif;color:#fff3d6;white-space:pre-line;overflow-wrap:anywhere}' +
      '#cauTin button{flex:none;width:44px;height:44px;margin-top:-6px;padding:0;border:0;background:none!important;box-shadow:none!important;color:#ffe28a;font-size:22px;cursor:pointer}' +
      '#cauDong{position:fixed;inset:0;z-index:2147482980;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;box-sizing:border-box;padding:24px 28px;text-align:center;background:#070c18}#cauDong h2{margin:0;font:800 22px/1.3 "Be Vietnam Pro",sans-serif;color:#fff3d6}#cauDong p{max-width:320px;margin:0;font:600 15px/1.5 "Be Vietnam Pro",sans-serif;color:#b9c7da;overflow-wrap:anywhere}' +
      '#cauDong button{min-width:180px;min-height:50px;margin-top:14px;padding:0 24px;border:0;border-radius:25px;background:linear-gradient(180deg,#ffe9a8,#e9ad3c);color:#3a2205;font:800 16px/1 "Be Vietnam Pro",sans-serif;cursor:pointer}';
    s.textContent += '#cauThu{position:fixed;inset:0;z-index:2147482985;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;box-sizing:border-box;padding:calc(24px + env(safe-area-inset-top,0px)) 28px calc(24px + env(safe-area-inset-bottom,0px));text-align:center;background:#070c18}#cauThu h2{margin:0;font:800 22px/1.3 "Be Vietnam Pro",sans-serif;color:#ffe39a}#cauThu .k{max-width:360px;max-height:56vh;overflow-y:auto;overscroll-behavior:contain}#cauThu small{display:block;margin-bottom:12px;font:400 14px/1.45 "Be Vietnam Pro",sans-serif;color:#a3b0c8;overflow-wrap:anywhere}#cauThu p{margin:0;font:600 17px/1.5 "Be Vietnam Pro",sans-serif;color:#fff3d6;white-space:pre-line;overflow-wrap:anywhere}#cauThu button{flex:none;min-width:200px;min-height:50px;margin-top:8px;padding:0 24px;border:0;border-radius:25px;background:linear-gradient(180deg,#ffe9a8,#e9ad3c);color:#3a2205;font:800 16px/1 "Be Vietnam Pro",sans-serif;cursor:pointer}';
    document.head.appendChild(s);
  }
  function tin(b) {
    try { if (localStorage.getItem('lpCau') === b.i) return; localStorage.setItem('lpCau', b.i); } catch (e) { return; }
    css(); var d = the('div'), p = the('p'), x = the('button', '', '×'), s = the('span', '', b.x); d.id = 'cauTin'; d.setAttribute('role', 'status'); s.setAttribute('data-noi18n', '');
    x.setAttribute('aria-label', 'Đóng'); p.append(the('b', '', T('Tin từ LUMA Lab')), s); d.append(p, x); document.body.appendChild(d);
    var dong = function () { d.classList.remove('on'); setTimeout(function () { d.remove(); }, 300); }; x.onclick = dong;
    setTimeout(function () { d.classList.add('on'); }, 60); setTimeout(dong, 20000);
  }
  function dongGame(lyDo, mo) {
    css(); var d = the('div'), h = the('h2', '', T('{0} đang tạm đóng').replace('{0}', TEN[G])), p = the('p', '', lyDo || T('Đang bảo trì, quay lại sau nhé.')), b = the('button', '', G === 'poker' ? T('Thử lại') : T('Về sảnh'));
    if (lyDo) p.setAttribute('data-noi18n', ''); h.setAttribute('data-noi18n', ''); d.id = 'cauDong'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.append(h, p);
    if (mo > Date.now()) { var ng = new Date(mo), g = the('p', '', T('Mở lại lúc {0}').replace('{0}', ng.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + (ng.toDateString() === new Date().toDateString() ? '' : ' ' + ng.getDate() + '/' + (ng.getMonth() + 1)))); g.setAttribute('data-noi18n', ''); d.append(g); }
    d.append(b); document.body.appendChild(d);
    b.onclick = function () { if (G === 'poker') location.reload(); else location.href = '../index.html'; }; b.focus({ preventScroll: true });
    dispatchEvent(new CustomEvent('lumabang', { detail: true }));
    document.querySelectorAll('audio').forEach(function (a) { a.pause(); });
  }
  /* thư trả lời góp ý, chỉ ở sảnh (plaza.js gọi, kể cả từ bảng nhúng trong Sảnh 3D): LumaThu.show({x, g Vàng kèm, tr trích góp ý}, xong). Đọc xong bấm nút mới tính là đã nhận */
  function thu(o, xong) {
    css(); if (document.getElementById('cauThu')) return false;
    var d = the('div'), k = the('div', 'k'), b = the('button', 'btnGold', o.g > 0 ? T('Nhận {0} Vàng').replace('{0}', o.g.toLocaleString()) : T('Đã đọc')), x = the('p', '', o.x), t = o.tr ? the('small', '', T('Góp ý của bạn: {0}').replace('{0}', o.tr)) : null, het = false;
    d.id = 'cauThu'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'cauThuT');
    var h = the('h2', '', T('LUMA Lab trả lời bạn')); h.id = 'cauThuT'; [h, x, b].concat(t || []).forEach(function (e) { e.setAttribute('data-noi18n', ''); }); if (t) k.append(t); k.append(x); d.append(h, k, b); document.body.appendChild(d);
    var dong = function () { if (het) return false; het = true; d.remove(); xong(); return true; }; b.onclick = dong; b.focus({ preventScroll: true });
    if (window.LumaBack && LumaBack.add) LumaBack.add(function () { return !het && dong(); });
    return true;
  }
  if (!G) window.LumaThu = { show: thu };
  function moThu() { try { if (/[?&]mo=1/.test(location.search)) sessionStorage.setItem('lpMoThu', '1'); return sessionStorage.getItem('lpMoThu') === '1'; } catch (e) { return false; } }
  function hoi() {
    if (document.hidden) return; luc = Date.now(); var lan = dau; dau = false;
    fetch(API + '/cau').then(function (r) { return r.ok ? r.json() : null; }).then(function (o) {
      if (!o) return; var k = G === 'fish' ? 'reef' : G;
      if (G) { if (lan && o.dong && Object.prototype.hasOwnProperty.call(o.dong, k) && !moThu()) dongGame(o.dong[k], (o.mo || {})[k]); }
      else if (o.tb && o.tb.x) tin(o.tb);
    }).catch(function () {});
  }
  if (document.hidden) document.addEventListener('visibilitychange', hoi, { once: true }); else hoi();
  if (!G) { setInterval(hoi, 120000); document.addEventListener('visibilitychange', function () { if (!document.hidden && Date.now() - luc > 60000) hoi(); }); }
})();
