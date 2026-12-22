/* Thông báo bạn bè cho game con và Sảnh 3D: bạn lên/xuống mạng, tin nhắn mới; lần đầu mở trong phiên thì báo đang có bạn nào online và họ đang làm gì.
   LumaFriendsLive: doing(f) chữ "đang làm gì" · watch(f) vào xem bạn chơi · feed(danh sách) so với lần trước rồi báo. Plaza 2D (window.LP_PLAZA_FR) tự hỏi máy chủ và đưa danh sách vào feed.
   Dùng chung khóa `lpMe` của Plaza (mã bạn + khóa bí mật). Không có `lpMe` (chưa mở bạn bè lần nào) thì im lặng.
   Chạm nút nhắn tin → hỏi rời game → mở Plaza đúng cuộc trò chuyện. Dùng: <script src="../kit/friends-live.js"></script> */
(function () {
  'use strict';
  if (window.LumaXem) return;                                    // khung xem bạn chơi: im lặng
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
    s.textContent = '#flBanner{position:fixed;left:50%;top:0;width:min(450px,100vw);box-sizing:border-box;transform:translate(-50%,-140%);transition:transform .28s cubic-bezier(.2,.9,.3,1.1);z-index:2147483000;display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top,0px)) 10px 26px 14px;background:linear-gradient(180deg,rgba(3,8,20,.97) 60%,rgba(3,8,20,.8) 80%,transparent)}' +
      '#flBanner.show{transform:translate(-50%,0)}#flBanner[hidden]{display:none}#flBanner .av{width:44px;height:44px;border-radius:50%;background:center/cover;flex:none;box-shadow:0 0 0 2px #f2bb48}' +
      '#flBanner p{flex:1;min-width:0;margin:0;display:flex;flex-direction:column;gap:3px}#flBanner b{font:800 15px/1.2 "Be Vietnam Pro",sans-serif;color:#fff3d6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '#flBanner small{font:700 13px/1.25 "Be Vietnam Pro",sans-serif;color:#b9c7da;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#flBanner.on small,#flBanner.hello small{color:#4fe08a}#flBanner.hello{display:block;padding-top:calc(4px + env(safe-area-inset-top,0px))}#flBanner.hello[hidden]{display:none}#flBanner .hd,#flBanner .rw{display:flex;align-items:center;gap:10px}#flBanner .hd b{flex:1;color:#ffe39a}#flBanner .rw{min-height:52px}#flBanner button{background:none!important;box-shadow:none!important}#flBanner .more{display:block;width:auto;height:44px;margin:0 auto;padding:0 14px;border-radius:0;background:none;font:700 14px/1 "Be Vietnam Pro",sans-serif}' +
      '#flBanner button{width:44px;height:44px;flex:none;display:grid;place-items:center;border:0;background:none;color:#ffe28a;font-size:22px;padding:0;cursor:pointer}' +
      '#flBanner svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}';
    document.head.appendChild(s);
  }
  var GN = { blocks: 'LUMA BLOCKS', reef: 'LUMA REEF', swim: 'LUMA SWIM', poker: 'LUMA CARD', bonbon: 'LUMA BONBON' }, PG = (location.pathname.match(/\/(fish|blocks|swim|poker|bonbon)\//) || [])[1] || 'plaza';
  if (PG === 'fish') PG = 'reef';
  function T(x) { return window.LpT ? LpT(x) : x; }
  function doing(f) {
    if (f.room) return 'LUMA CARD · ' + (f.room.rn || T('bàn'));
    if (!f.on) return '';
    var g = f.g && f.g.g; return GN[g] ? GN[g] + (f.g.s ? ' · ' + T(f.g.s) : '') : g === 'plaza' ? T('Đang ở sảnh Plaza') : T('Đang online');
  }
  function leaveTo(u, o) {
    var go = function () { if (window.LumaScene && window.top === window) LumaScene.go(u); else if (window.parent !== window) window.parent.postMessage({ lp: 1, nav: new URL(u, location.href).href }, location.origin); else location.href = u; };
    if (window.LumaConfirm) LumaConfirm.leave(o).then(function (ok) { if (ok) go(); }); else go();
  }
  function watch(f) { leaveTo(PLAZA + 'xem.html?c=' + encodeURIComponent(f.code) + (/[?&]srv=dev/.test(location.search) ? '&srv=dev' : ''), { kicker: 'XEM BẠN CHƠI', title: 'Vào xem ' + f.name + '?', okText: 'VÀO XEM' }); }
  // đầu phiên: đang có bạn nào online, họ đang làm gì (một lần mỗi phiên, kể cả khi đi qua nhiều game)
  function hello(list) {
    try { if (sessionStorage.getItem('lpFrHello')) return false; sessionStorage.setItem('lpFrHello', '1'); } catch (e) { return false; }
    var on = (list || []).filter(function (f) { return f.on || f.room; }); if (!on.length) return false;
    on.sort(function (a, b) { return (b.w | 0) - (a.w | 0) || (GN[b.g && b.g.g] ? 1 : 0) - (GN[a.g && a.g.g] ? 1 : 0); });
    css(); mkEl(); el.className = 'hello';
    el.innerHTML = '<div class="hd"><b>' + (on.length > 1 ? on.length + ' bạn đang online' : '1 bạn đang online') + '</b><button data-a="x" aria-label="Đóng">×</button></div>' +
      on.slice(0, 3).map(function (f, i) { return '<div class="rw"><div class="av" style="background-image:url(' + esc(avatar(f.av)) + ')"></div><p><b data-noi18n>' + esc(f.name) + '</b><small data-noi18n>' + esc(doing(f)) + '</small></p>' + (f.w ? '<button data-a="w" data-i="' + i + '" aria-label="Vào xem">' + EYE + '</button>' : '') + '<button data-a="c" data-i="' + i + '" aria-label="Nhắn tin">' + CHAT + '</button></div>'; }).join('') +
      (on.length > 3 ? '<button class="more" data-a="all">Xem tất cả</button>' : '');
    el.querySelectorAll('button').forEach(function (b) { b.onclick = function () { var a = b.dataset.a, f = on[b.dataset.i | 0]; hide(); if (a === 'w') watch(f); else if (a === 'c') chat(f); else if (a === 'all') all(); }; });
    show(9000); return true;
  }
  var EYE = '<svg viewBox="0 0 24 24"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>', CHAT = '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/></svg>';
  function mkEl() { if (!el) { el = document.createElement('div'); el.id = 'flBanner'; el.setAttribute('role', 'status'); document.body.appendChild(el); } }
  function show(ms) { el.hidden = false; requestAnimationFrame(function () { el.classList.add('show'); }); clearTimeout(banT); banT = setTimeout(hide, ms); }
  function chat(f) { if (API_P.chat) return API_P.chat(f.code); leaveTo(PLAZA + 'index.html?chat=' + encodeURIComponent(f.code), { kicker: 'NHẮN TIN', title: 'Mở tin nhắn với ' + f.name + '?', okText: 'MỞ TIN NHẮN' }); }
  function all() { if (API_P.all) return API_P.all(); leaveTo(PLAZA + 'index.html?open=friends', { kicker: 'BẠN BÈ', title: 'Mở danh sách bạn bè?', okText: 'MỞ BẠN BÈ' }); }
  var API_P = {};                                                // Plaza 2D gắn vào: mở bảng ngay tại chỗ, không chuyển trang
  function hide() { if (!el) return; el.classList.remove('show'); setTimeout(function () { if (el) el.hidden = true; }, 250); }
  function banner(f, text, kind) {
    css();
    mkEl(); el.className = kind;
    el.innerHTML = '<div class="av" style="background-image:url(' + esc(avatar(f.av)) + ')"></div><p><b data-noi18n>' + esc(f.name) + '</b><small' + (kind === 'msg' && f.lm || kind === 'on' ? ' data-noi18n' : '') + '>' + esc(text) + '</small></p>' +
      (f.w ? '<button data-a="w" aria-label="Vào xem">' + EYE + '</button>' : '') + '<button data-a="chat" aria-label="Nhắn tin">' + CHAT + '</button><button data-a="x" aria-label="Đóng">×</button>';
    el.querySelector('[data-a=x]').onclick = hide;
    if (f.w) el.querySelector('[data-a=w]').onclick = function () { hide(); watch(f); };
    el.querySelector('[data-a=chat]').onclick = function () { hide(); chat(f); };
    show(6000);
  }
  function notify(cur, dangMo) {
    var pf = {}; prev.forEach(function (f) { pf[f.code] = f; });
    for (var i = 0; i < cur.length; i++) {
      var f = cur[i], p = pf[f.code]; if (!p) continue;
      if ((f.u | 0) > (p.u | 0) && f.code !== dangMo) return banner(f, f.lm || 'Tin nhắn mới', 'msg');
      if (!calm() && !p.w && f.w) return banner(f, doing(f), 'on');          // vừa mở game: vào xem được
      if (!calm() && !!p.on !== !!f.on) return banner(f, f.on ? doing(f) : 'Vừa offline', f.on ? 'on' : 'off');
    }
  }
  function feed(list, dangMo) { if (!prev) hello(list); else notify(list, dangMo); prev = list; }       // dangMo: cuộc trò chuyện đang mở thì khỏi báo tin
  function poll() {
    var m = me(); if (!m || document.hidden || busy) return;
    busy = true;
    fetch(API + '/p', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ a: 'me', c: m.c, k: m.k, full: 1, g: PG, gs: window.LumaLive ? LumaLive.label() : '' }, PG === 'poker' ? {} : { room: null })) })
      .then(function (r) { return r.json(); })
      .then(function (r) { if (r && r.friends) feed(r.friends); })
      .catch(function () {}).then(function () { busy = false; });
  }
  window.LumaFriendsLive = { list: function () { return prev || []; }, avatar: avatar, poll: poll, doing: doing, watch: watch, feed: feed, api: API_P };
  if (!window.LP_PLAZA_FR) setTimeout(function () { poll(); timer = setInterval(poll, 30000); }, 1500);
})();
