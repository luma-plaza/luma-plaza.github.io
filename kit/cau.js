/* LUMA PLAZA — tin từ người quản trị (trang quan-tri/, máy chủ GET /cau): thông báo ở sảnh và game đang tạm đóng.
   Thông báo: mỗi máy thấy một lần (lpCau giữ mã đã thấy), chỉ hiện ở sảnh, không chen vào ván đang chơi.
   Game tạm đóng: chỉ xét lúc mở trang, ván đang chơi không bị cắt. Mở với ?mo=1 thì bỏ qua (để thử trước khi mở lại).
   Mất mạng hoặc máy chủ lỗi: coi như không có tin gì. */
(function () {
  'use strict';
  if (window.LumaXem || window.top !== window) return;
  var API = /[?&]srv=dev/.test(location.search) ? 'http://127.0.0.1:8787' : 'https://luma-poker.haiduy2405.workers.dev';
  var G = (location.pathname.match(/\/(fish|blocks|swim|poker|bonbon|slice|roe)\//) || [])[1] || '', dau = true, luc = 0;
  var TEN = { fish: 'LUMA REEF', blocks: 'LUMA BLOCKS', swim: 'LUMA SWIM', poker: 'LUMA CARD', bonbon: 'LUMA BONBON', slice: 'LUMA SLICE', roe: 'LUMA ROE' };
  function T(x) { return window.LpT ? LpT(x) : x; }
  function the(l, c, x) { var e = document.createElement(l); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function css() {
    if (document.getElementById('cauCss')) return; var s = the('style'); s.id = 'cauCss';
    s.textContent = '#cauTin{position:fixed;left:50%;top:0;width:min(450px,100vw);box-sizing:border-box;transform:translate(-50%,-110%);transition:transform .28s cubic-bezier(.2,.9,.3,1.1);z-index:2147482990;display:flex;align-items:flex-start;gap:8px;padding:calc(14px + env(safe-area-inset-top,0px)) 8px 34px 18px;background:linear-gradient(180deg,rgba(3,8,20,.97) 65%,rgba(3,8,20,.8) 82%,transparent)}#cauTin.on{transform:translate(-50%,0)}' +
      '#cauTin p{flex:1;min-width:0;margin:0}#cauTin b{display:block;font:800 13px/1.3 "Be Vietnam Pro",sans-serif;color:#ffe39a}#cauTin span{display:block;margin-top:4px;font:600 15px/1.4 "Be Vietnam Pro",sans-serif;color:#fff3d6;white-space:pre-line;overflow-wrap:anywhere}' +
      '#cauTin button{flex:none;width:44px;height:44px;margin-top:-6px;padding:0;border:0;background:none!important;box-shadow:none!important;color:#ffe28a;font-size:22px;cursor:pointer}' +
      '#cauDong{position:fixed;inset:0;z-index:2147482980;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;box-sizing:border-box;padding:24px 28px;text-align:center;background:#070c18}#cauDong h2{margin:0;font:800 22px/1.3 "Be Vietnam Pro",sans-serif;color:#fff3d6}#cauDong p{max-width:320px;margin:0;font:600 15px/1.5 "Be Vietnam Pro",sans-serif;color:#b9c7da;overflow-wrap:anywhere}' +
      '#cauDong button{min-width:180px;min-height:50px;margin-top:14px;padding:0 24px;border:0;border-radius:25px;background:linear-gradient(180deg,#ffe9a8,#e9ad3c);color:#3a2205;font:800 16px/1 "Be Vietnam Pro",sans-serif;cursor:pointer}';
    document.head.appendChild(s);
  }
  function tin(b) {
    try { if (localStorage.getItem('lpCau') === b.i) return; localStorage.setItem('lpCau', b.i); } catch (e) { return; }
    css(); var d = the('div'), p = the('p'), x = the('button', '', '×'), s = the('span', '', b.x); d.id = 'cauTin'; d.setAttribute('role', 'status'); s.setAttribute('data-noi18n', '');
    x.setAttribute('aria-label', 'Đóng'); p.append(the('b', '', T('Tin từ LUMA Lab')), s); d.append(p, x); document.body.appendChild(d);
    var dong = function () { d.classList.remove('on'); setTimeout(function () { d.remove(); }, 300); }; x.onclick = dong;
    setTimeout(function () { d.classList.add('on'); }, 60); setTimeout(dong, 20000);
  }
  function dongGame(lyDo) {
    css(); var d = the('div'), h = the('h2', '', T('{0} đang tạm đóng').replace('{0}', TEN[G])), p = the('p', '', lyDo || T('Đang bảo trì, quay lại sau nhé.')), b = the('button', '', T('Về sảnh'));
    if (lyDo) p.setAttribute('data-noi18n', ''); h.setAttribute('data-noi18n', ''); d.id = 'cauDong'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.append(h, p, b); document.body.appendChild(d);
    b.onclick = function () { location.href = '../index.html'; }; b.focus({ preventScroll: true });
    dispatchEvent(new CustomEvent('lumabang', { detail: true }));
    document.querySelectorAll('audio').forEach(function (a) { a.pause(); });
  }
  function moThu() { try { if (/[?&]mo=1/.test(location.search)) sessionStorage.setItem('lpMoThu', '1'); return sessionStorage.getItem('lpMoThu') === '1'; } catch (e) { return false; } }
  function hoi() {
    if (document.hidden) return; luc = Date.now(); var lan = dau; dau = false;
    fetch(API + '/cau').then(function (r) { return r.ok ? r.json() : null; }).then(function (o) {
      if (!o) return; var k = G === 'fish' ? 'reef' : G;
      if (G) { if (lan && o.dong && Object.prototype.hasOwnProperty.call(o.dong, k) && !moThu()) dongGame(o.dong[k]); }
      else if (o.tb && o.tb.x) tin(o.tb);
    }).catch(function () {});
  }
  if (document.hidden) document.addEventListener('visibilitychange', hoi, { once: true }); else hoi();
  if (!G) { setInterval(hoi, 120000); document.addEventListener('visibilitychange', function () { if (!document.hidden && Date.now() - luc > 60000) hoi(); }); }
})();
