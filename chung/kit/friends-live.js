/* Thông báo bạn bè cho game con và Sảnh 3D: bạn lên/xuống mạng, tin nhắn mới; lần đầu mở trong phiên thì báo đang có bạn nào online và họ đang làm gì.
   Tin nhắn tới ngay qua WebSocket (vé /p inbox → /live/<mã mình>); mỗi tab một đường, trang nhúng dùng chung đường của trang ngoài cùng. on(fn) nghe · send(o) · live() đang nối không · api.open = mã bạn đang mở chat (khỏi báo).
   LumaFriendsLive: doing(f) chữ "đang làm gì" · watch(f) vào xem bạn chơi · feed(danh sách) so với lần trước rồi báo. Plaza 2D (window.LP_PLAZA_FR) tự hỏi máy chủ và đưa danh sách vào feed.
   Dùng chung khóa `lpMe` của Plaza (mã bạn + khóa bí mật). Không có `lpMe` (chưa mở bạn bè lần nào) thì im lặng.
   Chạm nút nhắn tin → hỏi rời game → mở Plaza đúng cuộc trò chuyện. Dùng: <script src="../kit/friends-live.js"></script> */
(function () {
  'use strict';
  if (window.LumaXem) return;                                    // khung xem bạn chơi: im lặng
  var API = LumaMay.api;
  var PLAZA = (document.currentScript && document.currentScript.src ? document.currentScript.src.replace(/kit\/friends-live\.js.*$/, '') : '../');
  var prev = null, timer = 0, banT = 0, el = null, busy = false;
  function tre() { try { return JSON.parse(localStorage.getItem('lpTuoi') || '{}').n === 'nho'; } catch (e) { return false; } }      // dưới 13 (kit/tuoi.js): không nối đường bạn bè
  function me() { try { var o = JSON.parse(localStorage.getItem('lpMe') || 'null'); return o && o.c && o.k ? o : null; } catch (e) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function okMa(c) { return /^[A-Z2-9]{8}$/.test(c || ''); }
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
      '#flBanner button.go{width:auto;min-width:56px;padding:0 8px;font:800 17px/1 "Be Vietnam Pro",sans-serif}#flBanner.inv small{color:#4fe08a}#flBanner svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}';
    document.head.appendChild(s);
  }
  var GN = { blocks: 'LUMA BLOCKS', reef: 'LUMA REEF', swim: 'LUMA SWIM', poker: 'LUMA CARD', bonbon: 'LUMA BONBON', slice: 'LUMA SLICE', roe: 'LUMA ROE', pho: 'Phố LUMA' }, PG = document.documentElement.getAttribute('data-app') === 'card' ? 'poker' : (location.pathname.match(/\/(fish|blocks|swim|poker|bonbon|slice|roe|pho)\//) || [])[1] || 'plaza';
  if (PG === 'fish') PG = 'reef';
  function T(x) { return window.LpT ? LpT(x) : x; }
  // LUMA World (mọi trang ngoài /poker/) không biết bàn bài: bạn đang ở LUMA CARD chỉ hiện đang online, lời rủ sang đó bỏ qua, huy hiệu cạnh ảnh là cấp Plaza
  var CARD = PG === 'poker';
  function world(r) {
    if (CARD || !r) return r;
    (r.friends || []).forEach(function (f) { if (f.room || (f.g && f.g.g === 'poker')) { f.room = null; f.g = null; f.w = 0; } f.rk = f.lv || 1; });
    (r.reqIn || []).forEach(function (f) { f.rk = f.lv || 1; });
    if (r.inv) r.inv = r.inv.filter(function (i) { return i.game && i.game !== 'poker'; });
    return r;
  }
  function doing(f) {
    if (PG === 'poker') { var s = f.on && f.g && f.g.g === 'poker' ? f.g.s : ''; return f.room ? f.room.rn || T('bàn') : s === 'Sảnh Card' ? T('Đang ở sảnh') : s ? T(s) : f.on ? T('Đang online') : ''; }      // LUMA CARD là app riêng: chỉ biết bàn của Card
    if (!f.on) return '';
    var g = f.g && f.g.g; if (!CARD && g === 'poker') g = ''; return GN[g] ? GN[g] + (f.g.s ? ' · ' + T(f.g.s) : '') : g === 'plaza' ? T('Đang ở sảnh') : T('Đang online');
  }
  function leaveTo(u, o) {
    var go = function () { if (window.LumaScene && window.top === window) LumaScene.go(u); else if (window.parent !== window) window.parent.postMessage({ lp: 1, nav: new URL(u, location.href).href, mo: window.LumaBack && LumaBack.layMo ? LumaBack.layMo() : '' }, location.origin); else location.href = u; };
    if (window.LumaConfirm) LumaConfirm.leave(o).then(function (ok) { if (ok) go(); }); else go();
  }
  function watch(f) { leaveTo(PLAZA + 'xem.html?c=' + encodeURIComponent(f.code) + (/[?&]srv=dev/.test(location.search) ? '&srv=dev' : ''), { kicker: 'XEM BẠN CHƠI', title: 'Vào xem ' + f.name + '?', okText: 'VÀO XEM' }); }
  // bảng đang mở (ở trang này, hoặc trong khung nhúng của Sảnh 3D và game): 'ds' = danh sách bạn, 'khac' = chat hoặc Bảng điểm, '' = không
  function bang() {
    if (API_P.open) return 'khac'; var ds = [document], r = '';
    document.querySelectorAll('#panel.on,#lpBang iframe').forEach(function (f) { try { ds.push(f.contentDocument); } catch (e) {} });
    ds.forEach(function (d) { var a = d && d.getElementById('friendsOvl'), b = d && d.getElementById('boardOvl'); if (a && !a.hidden) r = 'ds'; else if (b && !b.hidden && !r) r = 'khac'; });
    return r;
  }
  // đầu phiên: đang có bạn nào online, họ đang làm gì (một lần mỗi phiên, kể cả khi đi qua nhiều game)
  function hello(list) {
    if (bang()) return false;                                     // đang mở chat, Bạn bè hoặc Bảng điểm: đừng che đầu trang
    try { if (sessionStorage.getItem('lpFrHello')) return false; sessionStorage.setItem('lpFrHello', '1'); } catch (e) { return false; }
    var on = (list || []).filter(function (f) { return f.on || (CARD && f.room); }); if (!on.length) return false;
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
    var bg = bang(), im = calm() || bg; if (bg === 'ds') return;      // danh sách bạn đang mở: tin mới và ai online đều thấy ngay trong đó, đừng che nút đóng
    var pf = {}; prev.forEach(function (f) { pf[f.code] = f; });
    for (var i = 0; i < cur.length; i++) {
      var f = cur[i], p = pf[f.code]; if (!p) continue;
      if ((f.u | 0) > (p.u | 0) && f.code !== dangMo && f.code !== API_P.open) return banner(f, preview(f.lm), 'msg');
      if (!im && !p.w && f.w) return banner(f, doing(f), 'on');          // vừa mở game: vào xem được
      if (!im && !!p.on !== !!f.on) return banner(f, f.on ? doing(f) : 'Vừa offline', f.on ? 'on' : 'off');
    }
  }
  function feed(list, dangMo) { if (PG === 'poker') return; if (!prev) hello(list); else notify(list, dangMo); prev = list; if (list && list.length) sock(); }       // dangMo: cuộc trò chuyện đang mở thì khỏi báo tin
  function J(k) { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } }
  // thống kê công khai cho bạn bè xem và Bảng điểm (khóa khớp STAT_KEYS ở server/src/friends.js)
  function stats() {
    try {
      var P = window.LumaQuests ? LumaQuests.profile(localStorage, LumaQuests.localDay()) : null, c = P ? P.cur : {}, V = J('lpSharedWallet'), B = J('lpBlocksState'), S = J('lpSwimState'), N = J('lpBonbonState'), O = J('lpRoeState'), on = O.ngay || {}, L = J('lpSliceState'), ln = L.ngay || {};
      var r = B.records || {}, d = r.daily || {}, sw = S.daily || {}, bn = N.daily || {}, bt = N.tiem || {}, vs = B.vs || {};
      var ngay = function (x) { return parseInt(String(x).replace(/-/g, ''), 10) || 0; }, tong = function (a) { return (a || []).reduce(function (x, y) { return x + (y | 0); }, 0); };
      var so = { gd: Math.floor(V.gold) || 0, bb: c['blocks.best'] || 0, bl: c['blocks.lines'] || 0, sb: c['swim.best'] || 0, sp: c['swim.pearls'] || 0,
        nr: Math.floor((c['swim.nr'] || 0) / 10), sn: c['swim.san'] || 0, sh: c['swim.sao'] || 0, rl: c['reef.level'] || 0, rs: c['reef.sold'] || 0, ad: P ? P.ach.done : 0, aa: P ? P.ach.all : 0,
        bm: ((B.best | 0) > 0 ? 1 : 0) | (r.sprint ? 2 : 0) | (r.ultra ? 4 : 0) | (d.started || d.done ? 8 : 0) | (tong(vs.w) + tong(vs.l) ? 16 : 0), sm: ((S.best | 0) > 0 ? 1 : 0) | (sw.started || sw.done ? 2 : 0),
        bs: r.sprint | 0, bu: r.ultra | 0, bd: d.done ? d.score | 0 : 0, by: d.done ? ngay(d.day) : 0, sd: sw.done ? sw.score | 0 : 0, sy: sw.done ? ngay(sw.day) : 0,
        gv: (N.gio || {}).best | 0, hs: (N.ham || {}).best | 0, dt: tong((N.dau || {}).w), hd: bn.best | 0, hy: bn.best ? ngay(bn.day) : 0, ht: bt.wbest | 0, hw: bt.wbest ? ngay(bt.wk) : 0,
        rb: c['roe.best'] || 0, ro: c['roe.sao'] || 0, rd: on.done ? on.score | 0 : 0, ry: on.done ? ngay(on.day) : 0,
        lb: Math.floor(L.cao) || 0, lg: Math.floor(L.gio) || 0, lw: L.dot | 0, ld: Math.floor(ln.diem) || 0, ly: ln.diem ? ngay(ln.d) : 0 };
      // số của LUMA CARD chỉ trang Card mới gửi; World bỏ hẳn trường (không gửi 0 đè lên)
      if (CARD) { so.ph = c['poker.hand'] || 0; so.pw = c['poker.win'] || 0; so.pc = Math.floor(V.chips) || 0; }
      return so;
    } catch (e) { return {}; }
  }
  var daGui = '';
  // số liệu vừa đổi thì gửi kèm nhịp báo online: bạn bè thấy kỷ lục mới ngay, không đợi người chơi về sảnh
  function kemSo(b) { if (PG === 'poker') return b; var s = stats(), k = JSON.stringify(s); if (s.aa && k !== daGui) { b.s = s; b.sig = k; } return b; }
  function goi(b, them) { var k = b.sig; delete b.sig; return fetch(API + '/p', Object.assign({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }, them || {})).then(function (r) { return r.json(); }).then(function (r) { if (k && r && r.code) daGui = k; return r; }); }
  function nhipBao(m, full) { return kemSo(Object.assign({ a: 'me', c: m.c, k: m.k, full: full, g: PG, gs: window.LumaLive ? LumaLive.label() : '' }, CARD ? {} : { room: null })); }
  // rời game ngay sau khi phá kỷ lục: gửi nốt lúc trang ẩn đi
  if (!window.LP_PLAZA_FR) document.addEventListener('visibilitychange', function () { var m = document.hidden && !tre() && me(), b = m && nhipBao(m, 0); if (b && b.s) goi(b, { keepalive: true }).catch(function () {}); });
  function poll() {
    var m = me(); if (!m || tre() || document.hidden || busy) return;
    busy = true;
    goi(nhipBao(m, 1))
      .then(function (r) { if (r && r.friends) feed(world(r).friends); })
      .catch(function () {}).then(function () { busy = false; });
  }
  // câu do máy chủ đặt sẵn (rủ chơi, thu hồi) thì dịch, tin người gõ thì giữ nguyên
  function preview(x) { return /^(Rủ bạn chơi LUMA [A-Z]+|Tin đã thu hồi)$/.test(x || '') ? T(x) : x || T('Tin nhắn mới'); }
  /* ---- đường báo tin nhắn ---- */
  var subs = [], ws = null, noi = false, tries = 0, hen = 0, nhip = 0, nghe = 0, thoi = false;
  function emit(m) { subs.slice().forEach(function (fn) { try { fn(m); } catch (e) { console.error(e); } }); }
  function sock() {
    if (window.top !== window || ws || noi || thoi || document.hidden) return; var m = me(); if (!m || tre()) return; noi = true; clearTimeout(hen);
    fetch(API + '/p', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ a: 'inbox', c: m.c, k: m.k }) }).then(function (r) { return r.json(); }).then(function (r) {
      noi = false; if (!r.tk) { thoi = true; return; }                                         // máy chủ bản cũ: vẫn hỏi định kỳ như trước
      var w = ws = new WebSocket(API.replace(/^http/, 'ws') + '/live/' + m.c + '?tk=' + encodeURIComponent(r.tk));
      w.onopen = function () { tries = 0; nghe = Date.now(); clearInterval(nhip); nhip = setInterval(function () { if (w.readyState === 1) w.send('ping'); }, 25000); emit({ t: 'on' }); };
      w.onmessage = function (e) { nghe = Date.now(); if (e.data === 'pong') return; var o; try { o = JSON.parse(e.data); } catch (x) { return; } tin(o); emit(o); };
      w.onclose = function (e) { if (ws !== w) return; ws = null; clearInterval(nhip); emit({ t: 'off' }); if (e.code !== 4000) lai(); };     // 4000: đã mở ở quá nhiều nơi, chờ người chơi quay lại trang này
    }).catch(function () { noi = false; lai(); });
  }
  function lai() { clearTimeout(hen); hen = setTimeout(sock, Math.min(60000, 2000 * Math.pow(1.8, tries++)) * (.8 + Math.random() * .4)); }
  // bạn mời đấu Blocks 1-1: chạm Vào là tới thẳng phòng
  function moiDau(m) {
    if (API_P.dnd && API_P.dnd()) return; css(); mkEl(); el.className = 'inv';
    el.innerHTML = '<div class="av" style="background-image:url(' + esc(avatar(m.av)) + ')"></div><p><b data-noi18n>' + esc(m.name) + '</b><small>mời đấu Blocks 1-1</small></p><button class="go" data-a="go">Vào</button><button data-a="x" aria-label="Đóng">×</button>';
    el.querySelector('[data-a=x]').onclick = hide;
    el.querySelector('[data-a=go]').onclick = function () {
      hide(); var c = me(); if (c) fetch(API + '/p', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ a: 'dismiss', c: c.c, k: c.k, from: m.c }) }).catch(function () {});
      leaveTo(PLAZA + 'blocks/index.html?dau=' + encodeURIComponent(m.dc) + (/[?&]srv=dev/.test(location.search) ? '&srv=dev' : ''), { kicker: 'ĐẤU BẠN', title: 'Vào phòng đấu?', okText: 'VÀO ĐẤU' });
    };
    show(15000);
  }
  // bạn rủ đi phố cùng: đang ở phố thì sang luôn, không tải lại trang
  function moiPho(m) {
    if (API_P.dnd && API_P.dnd()) return; css(); mkEl(); el.className = 'inv';
    el.innerHTML = '<div class="av" style="background-image:url(' + esc(avatar(m.av)) + ')"></div><p><b data-noi18n>' + esc(m.name) + '</b><small>rủ đi phố cùng</small></p><button class="go" data-a="go">Đi</button><button data-a="x" aria-label="Đóng">×</button>';
    el.querySelector('[data-a=x]').onclick = hide;
    el.querySelector('[data-a=go]').onclick = function () {
      hide(); var c = me(); if (c) fetch(API + '/p', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ a: 'dismiss', c: c.c, k: c.k, from: m.c }) }).catch(function () {});
      if (API_P.sangPho) API_P.sangPho(m.c, m.name); else leaveTo(PLAZA + 'pho/index.html?ban=' + encodeURIComponent(m.c) + (/[?&]srv=dev/.test(location.search) ? '&srv=dev' : ''), { kicker: 'ĐI PHỐ CÙNG', title: 'Ra phố với ' + m.name + '?', okText: 'RA PHỐ' });
    };
    show(15000);
  }
  function tin(m) {
    if (m.t === 'inv' && m.game === 'pho' && !CARD && okMa(m.c)) return moiPho(m);
    if (m.t === 'inv' && /^[A-Z0-9]{6}$/.test(m.dc || '')) return moiDau(m);
    if (m.t !== 'dm' || m.m.o) return; var f = (prev || []).filter(function (x) { return x.code === m.c; })[0]; if (f) { f.u = m.u; f.lm = m.m.x; }
    if (!m.w && API_P.open !== m.c && bang() !== 'ds') banner(f || { code: m.c, name: m.name, av: m.av }, preview(m.m.x), 'msg');
  }
  document.addEventListener('visibilitychange', function () {                                  // điện thoại ngủ dậy: đường cũ có thể đã chết mà chưa báo
    if (document.hidden) return; if (!ws) { if (prev && prev.length) { tries = 0; sock(); } return; }
    var w = ws, t = Date.now(); if (w.readyState === 1) { w.send('ping'); setTimeout(function () { if (ws === w && nghe < t) { ws = null; clearInterval(nhip); try { w.close(); } catch (e) {} emit({ t: 'off' }); tries = 0; sock(); } }, 4000); }
  });
  addEventListener('pagehide', function () { clearTimeout(hen); if (ws) { var w = ws; ws = null; clearInterval(nhip); try { w.close(1000); } catch (e) {} } });
  addEventListener('pageshow', function (e) { if (e.persisted && prev && prev.length) sock(); });
  // xóa hồ sơ bạn bè trên máy chủ (mã, danh sách bạn, tin nhắn). Xong thì đặt lpFrOff: không tự tạo mã mới cho tới khi người chơi bấm tạo lại trong bảng Bạn bè
  function forget() {
    var m = me(); if (!m) { try { localStorage.removeItem('lpMe'); } catch (e) {} return Promise.resolve(true); }
    return fetch(API + '/p', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ a: 'bye', c: m.c, k: m.k }) }).then(function (r) { return r.json(); }).then(function (r) {
      if (!r || !(r.bye || r.gone)) return false;
      localStorage.setItem('lpFrOff', '1'); localStorage.removeItem('lpMe'); prev = null; clearTimeout(hen); if (ws) { var w = ws; ws = null; clearInterval(nhip); try { w.close(1000); } catch (e) {} } return true;
    }).catch(function () { return false; });
  }
  window.LumaFriendsLive = { world: world, stats: stats, forget: forget, on: function (fn) { subs.push(fn); }, off: function (fn) { subs = subs.filter(function (x) { return x !== fn; }); }, send: function (o) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); }, live: function () { return !!ws && ws.readyState === 1; }, preview: preview, hide: hide, list: function () { return prev || []; }, avatar: avatar, poll: poll, doing: doing, watch: watch, feed: feed, api: API_P };
  if (!window.LP_PLAZA_FR) setTimeout(function () { poll(); timer = setInterval(poll, 30000); }, 1500);
})();
