/* Thông báo bạn bè cho game con (Blocks, Swim, Reef, Poker): bạn lên/xuống mạng, tin nhắn mới.
   Dùng chung khóa `lpMe` của Plaza (mã bạn + khóa bí mật). Không có `lpMe` (chưa mở bạn bè lần nào) thì im lặng.
   Chạm nút nhắn tin → hỏi rời game → mở Plaza đúng cuộc trò chuyện. Dùng: <script src="../kit/friends-live.js"></script> */
(function () {
  'use strict';
  var API = /[?&]srv=dev/.test(location.search) ? 'http://127.0.0.1:8787' : 'https://luma-poker.haiduy2405.workers.dev';
  var PLAZA = (document.currentScript && document.currentScript.src ? document.currentScript.src.replace(/kit\/friends-live\.js.*$/, '') : '../');
  var prev = null, timer = 0, banT = 0, el = null, busy = false;
  function me() { try { var o = JSON.parse(localStorage.getItem('lpMe') || 'null'); return o && o.c && o.k ? o : null; } catch (e) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function calm() { try { return !!JSON.parse(localStorage.getItem('lpPrefs') || '{}').calm; } catch (e) { return false; } }
  var ART = { p1: 1, p2: 1, p3: 1, p4: 1, p5: 1, p6: 1, phu: 1, bin: 1 };
  function avatar(a) { return PLAZA + 'img/av-' + (ART[a] ? a : 'p1') + '.webp'; }
  function css() {
    if (document.getElementById('flCss')) return;
    var s = document.createElement('style'); s.id = 'flCss';
    s.textContent = '#flBanner{position:fixed;left:50%;top:calc(8px + env(safe-area-inset-top,0px));width:min(430px,96vw);box-sizing:border-box;transform:translate(-50%,-140%);transition:transform .28s cubic-bezier(.2,.9,.3,1.1);z-index:2147483000;display:flex;align-items:center;gap:10px;padding:10px 10px 10px 12px;border-radius:18px;border:1.5px solid rgba(242,187,72,.7);background:linear-gradient(180deg,rgba(14,34,74,.97),rgba(6,16,36,.98));box-shadow:0 10px 28px rgba(0,0,0,.65);font-family:"Be Vietnam Pro",system-ui,sans-serif}' +
      '#flBanner.show{transform:translate(-50%,0)}#flBanner[hidden]{display:none}#flBanner .av{width:44px;height:44px;border-radius:50%;background:center/cover;flex:none;box-shadow:0 0 0 2px #f2bb48}' +
      '#flBanner p{flex:1;min-width:0;margin:0;display:flex;flex-direction:column;gap:3px}#flBanner b{font:800 15px/1.1 inherit;color:#fff3d6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '#flBanner small{font:700 13px/1.1 inherit;color:#b9c7da;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#flBanner.on small{color:#4fe08a}' +
      '#flBanner button{width:44px;height:44px;flex:none;display:grid;place-items:center;border:0;border-radius:50%;background:rgba(255,255,255,.08);color:#ffe28a;font-size:22px;padding:0;cursor:pointer}' +
      '#flBanner svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}';
    document.head.appendChild(s);
  }
  function hide() { if (!el) return; el.classList.remove('show'); setTimeout(function () { if (el) el.hidden = true; }, 250); }
  function banner(f, text, kind) {
    css();
    if (!el) { el = document.createElement('div'); el.id = 'flBanner'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.className = kind;
    el.innerHTML = '<div class="av" style="background-image:url(' + esc(avatar(f.av)) + ')"></div><p><b>' + esc(f.name) + '</b><small' + (kind === 'msg' && f.lm ? ' data-noi18n' : '') + '>' + esc(text) + '</small></p>' +
      '<button data-a="chat" aria-label="Nhắn tin"><svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/></svg></button><button data-a="x" aria-label="Đóng">×</button>';
    el.hidden = false; requestAnimationFrame(function () { el.classList.add('show'); });
    el.querySelector('[data-a=x]').onclick = hide;
    el.querySelector('[data-a=chat]').onclick = function () {
      hide();
      var go = function () { var u = PLAZA + 'index.html?chat=' + encodeURIComponent(f.code); if (window.LumaScene) LumaScene.go(u); else location.href = u; };
      if (window.LumaConfirm) LumaConfirm.ask({ kicker: 'NHẮN TIN', title: 'Mở tin nhắn với ' + f.name + '?', lines: ['Bạn sẽ rời game này và về Plaza để nhắn tin.'], okText: 'Mở', cancelText: 'Ở lại', giu: true }).then(function (ok) { if (ok) go(); });
      else go();
    };
    clearTimeout(banT); banT = setTimeout(hide, 6000);
  }
  function notify(cur) {
    if (!prev) return;
    var pf = {}; prev.forEach(function (f) { pf[f.code] = f; });
    for (var i = 0; i < cur.length; i++) {
      var f = cur[i], p = pf[f.code]; if (!p) continue;
      if ((f.u | 0) > (p.u | 0)) return banner(f, f.lm || 'Tin nhắn mới', 'msg');
      if (!calm() && !!p.on !== !!f.on) return banner(f, f.on ? 'Vừa online' : 'Vừa offline', f.on ? 'on' : 'off');
    }
  }
  function poll() {
    var m = me(); if (!m || document.hidden || busy) return;
    busy = true;
    fetch(API + '/p', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ a: 'me', c: m.c, k: m.k, full: 1, room: null }) })
      .then(function (r) { return r.json(); })
      .then(function (r) { if (r && r.friends) { notify(r.friends); prev = r.friends; } })
      .catch(function () {}).then(function () { busy = false; });
  }
  setTimeout(function () { poll(); timer = setInterval(poll, 30000); }, 4000);
  window.LumaFriendsLive = { poll: poll };
})();
