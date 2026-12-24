/* LUMA WORLD — mở bảng của sảnh (Nhiệm vụ, Cài đặt, Bạn bè, tin nhắn…) ngay trên game, không rời ván.
   Dùng đúng trang sảnh 2D nhúng trong khung trong suốt (?embed=1), giống Sảnh 3D. Khung chỉ nạp khi mở, đóng là gỡ.
   LumaBang.open('events'|'settings'|'friends'|'board'|'vault'|'shop'|'checkin'|'profile'|'feedback'|'credits'|'chat:<MÃ BẠN>'|'mo:<các bảng LumaBack ghi>')
   Game đứng yên khi bảng mở (LumaConfirm.isOpen trả true). Sự kiện 'lumabang' (detail: true mở, false đóng) để game thời gian thực tự bật tạm dừng.
   Nạp sau kit/confirm.js và kit/friends-live.js. */
(function () {
  'use strict';
  if (window.top !== window || window.LumaXem) return;
  var BASE = document.currentScript.src.replace(/kit\/bang\.js.*$/, ''), el = null, fr = null, want = '', t0 = null;
  var dir = function (u) { return (String(u).match(/\/(fish|blocks|swim|poker|bonbon|slice|roe)\//) || [])[1] || ''; };
  // những thứ game chỉ đọc lúc nạp trang: đổi trong bảng thì phải nạp lại game mới thấy
  function dau() { var p = {}; try { p = JSON.parse(localStorage.getItem('lpPrefs') || '{}') || {}; } catch (e) {} return [p.lang || 'vi', p.num || 'dot', localStorage.getItem('lpAcct') ? 1 : 0].join(); }
  function css() {
    if (document.getElementById('bgCss')) return; var s = document.createElement('style'); s.id = 'bgCss';
    s.textContent = 'html.bangMo #overlay{opacity:0!important}#lpBang{position:fixed;inset:0;z-index:2147482600;background:rgba(5,4,16,.74);opacity:0;transition:opacity .22s}#lpBang.on{opacity:1}#lpBang iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:transparent;opacity:0;transition:opacity .2s;color-scheme:dark}#lpBang.ok iframe{opacity:1}' +
      '#lpBang>i{position:absolute;left:50%;top:50%;width:34px;height:34px;margin:-17px;border-radius:50%;border:3px solid rgba(242,187,72,.25);border-top-color:#f2bb48;animation:lpBgQ .8s linear infinite}#lpBang.ok>i{display:none}@keyframes lpBgQ{to{transform:rotate(1turn)}}' +
      '#lpBang>button{position:absolute;right:8px;top:calc(8px + env(safe-area-inset-top,0px));width:44px;height:44px;border:0;background:none!important;box-shadow:none!important;color:#fff3d6;font-size:28px;line-height:1}#lpBang.ok>button{display:none}';
    document.head.appendChild(s);
  }
  function open(id) {
    if (el) return; css(); want = id === 'quests' ? 'events' : id; t0 = dau();
    el = document.createElement('div'); el.id = 'lpBang'; el.innerHTML = '<i></i><button type="button" aria-label="Đóng">×</button>';
    fr = document.createElement('iframe'); fr.title = 'Bảng LUMA World'; fr.setAttribute('allowtransparency', 'true'); fr.allow = 'fullscreen; clipboard-write; web-share';
    fr.src = BASE + 'index.html?embed=1&lobby=2d&game=1' + (/[?&]srv=dev/.test(location.search) ? '&srv=dev' : '');
    el.insertBefore(fr, el.firstChild); el.lastChild.onclick = close;
    ['pointerdown', 'pointermove', 'pointerup', 'touchstart', 'touchmove', 'keydown'].forEach(function (t) { el.addEventListener(t, function (e) { e.stopPropagation(); }); });
    document.documentElement.classList.add('bangMo'); document.body.appendChild(el); requestAnimationFrame(function () { if (el) el.classList.add('on'); });
    dispatchEvent(new CustomEvent('lumabang', { detail: true }));
  }
  function close(im) {
    if (!el) return; var e = el; el = fr = null; document.documentElement.classList.remove('bangMo'); e.classList.remove('on'); setTimeout(function () { e.remove(); }, 230); try { window.focus(); } catch (x) {}
    dispatchEvent(new CustomEvent('lumabang', { detail: false }));
    if (im !== true) apDung();
  }
  function apDung() {
    if (dau() !== t0) { if (!(window.LumaConfirm && LumaConfirm.risky())) location.reload(); else toast('Thay đổi sẽ áp dụng khi bạn mở lại game.'); }
  }
  function toast(x) {
    var d = document.createElement('div'); d.setAttribute('role', 'status'); d.textContent = x;
    d.style.cssText = 'position:fixed;left:16px;right:16px;top:calc(16% + env(safe-area-inset-top,0px));z-index:2147483000;text-align:center;pointer-events:none;color:#fff3d6;font:700 15px/1.35 "Be Vietnam Pro",system-ui,sans-serif;text-shadow:0 1px 3px #000,0 0 12px #000';
    document.body.appendChild(d); setTimeout(function () { d.remove(); }, 3200);
  }
  addEventListener('message', function (e) {
    if (!fr || e.origin !== location.origin || e.source !== fr.contentWindow || !e.data || !e.data.lp) return; var m = e.data;
    if (m.ready) { fr.contentWindow.postMessage({ lp: 1, open: want }, location.origin); want = 'settings';      // khung chỉ tự nạp lại khi đổi ngôn ngữ hoặc kiểu số ở Cài đặt: lần sẵn sàng sau phải mở lại Cài đặt
      el.classList.add('ok'); fr.contentWindow.focus(); }
    else if (m.closed) close();
    else if (m.nav) {                                                                                        // "Chơi" ở nhiệm vụ, "Vào cùng" ở bạn bè…
      var d = dir(m.nav), day = dir(location.pathname); if (d && d === day && !new URL(m.nav).search) return close();
      var xem = /\/xem\.html/.test(m.nav), url = m.nav; close(true);                                        // đóng bảng trước để hộp hỏi hiện lên trên game
      LumaConfirm.leave(xem ? { kicker: 'XEM BẠN CHƠI', title: 'Vào xem bạn chơi?', okText: 'VÀO XEM' } : d ? { title: d === day ? 'Sang bàn khác?' : 'Sang game khác?', okText: 'SANG LUÔN' } : {}).then(function (ok) { if (ok) { if (window.LumaBack) LumaBack.bang = m.mo || ''; LumaScene.go(url); } else apDung(); });
    }
  });
  addEventListener('DOMContentLoaded', function () {
    if (window.LumaConfirm) { var o = LumaConfirm.isOpen; LumaConfirm.isOpen = function () { return !!el || o(); }; }
    if (window.LumaBack && LumaBack.add) LumaBack.add(function () { if (!el) return false; var w = fr.contentWindow; if (!(w && w.LumaBack && w.LumaBack.step())) close(); return true; });
    if (window.LumaFriendsLive) { LumaFriendsLive.api.all = function () { open('friends'); }; LumaFriendsLive.api.chat = function (c) { open('chat:' + c); }; }
  });
  addEventListener('load', function () { if (window.LumaBack && LumaBack.moLai) open('mo:' + LumaBack.moLai); });      // lùi từ game khác, trang xem hoặc trang cài app về: mở lại đúng bảng đã đi ra
  window.LumaBang = { open: open, close: close, get on() { return !!el; } };
})();
