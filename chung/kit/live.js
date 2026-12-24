/* LUMA WORLD — phát ván đang chơi cho bạn bè xem (máy chủ: server/src/live.js, trang xem: xem.html + kit/xem.js).
   Không quay màn hình: gửi TRẠNG THÁI ván, máy người xem vẽ lại bằng đúng game đó. Chỉ gửi khi có người xem.
   Mỗi game khai một lần:
     LumaLive.game({id, rate, label(), snap(full), apply(d, full)})
       snap(full)  → đối tượng gửi đi (null = chưa có gì). d.st: 'play'|'paused'|'over'|'ready', d.sc: điểm (để hiện chữ khi không đang chơi)
       apply(d)    → vẽ trạng thái nhận được (chỉ chạy ở máy người xem)
     eye: vị trí dọc của con mắt (mặc định giữa màn), chọn chỗ không che bàn chơi
     LumaLive.ev(e)  sự kiện cần gửi ngay (khóa khối, nổ kẹo, chia bài); tới apply trong d.ev
       d.kq: kết quả khi d.st = 'over', là mã (docs/KE-HOACH-XEM-BAN-2.md) để máy người xem tự viết bằng ngôn ngữ của họ
     LumaLive.hay(k) có pha hay: hàng cảm xúc ở máy người xem sáng lên, mời thả cảm xúc số k (chỉ có tác dụng trong khung xem)
     LumaLive.full() ván đổi hẳn (ván mới, hoàn tác): gửi lại trạng thái đầy đủ
   Trong trang xem, game chạy ở khung ?xem=1: LumaXem = true, mọi ghi nhớ nằm trong bộ nhớ tạm, không gọi máy chủ, không nhận chạm.
   Nạp trong <head>, trước mã của game. */
(function () {
  'use strict';
  var XEM = window.top !== window && /[?&]xem=1/.test(location.search), A = null, L = window.LumaLive = { on: false, xem: XEM };
  L.EM = ['❤️', '👏', '😂', '🔥', '😮', '👍'];

  /* ================= khung xem ================= */
  if (XEM) {
    window.LumaXem = true;
    var mem = {}, P = Storage.prototype, get0 = P.getItem, KIN = /token|session|auth|lpMe|lpOn|lpSeat/i;       // khóa đăng nhập và ghế đang giữ: khung xem không được thấy
    P.getItem = function (k) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : KIN.test(k) ? null : get0.call(this, k); };
    P.setItem = function (k, v) { mem[k] = String(v); };
    P.removeItem = function (k) { mem[k] = null; };
    P.clear = function () {};
    mem.lpGuide = JSON.stringify({ off: 1 });
    var f0 = window.fetch; window.fetch = function (u, o) { return new URL(u && u.url || u, location.href).origin === location.origin ? f0.call(window, u, o) : Promise.reject(new Error('xem')); };
    window.WebSocket = function () { throw new Error('xem'); };
    document.documentElement.classList.add('xem');
    var st = document.createElement('style');
    st.textContent = 'html.xem body *{pointer-events:none!important}html.xem :is(.bxBack,.rnBack,.rBack,#gdBan,#onWait,#lpVer,.lpFs,#wbar,.bxTopR,.rnTopR,.bxPad,#goldToday,#tLeave,#tSet,#tSide,#dTip,#coach,#meter,#heroArc,.seat.empty,.rnHint,.rTabs,#watch,#hang,#dung,.bbBar){visibility:hidden!important}html.xem .rnGoals{transform:translateY(-62px)}html.xem :is(.bxPlay #goldToday){visibility:visible!important}html.xem *:has(>#goldNum){visibility:hidden!important}';
    document.head.appendChild(st);
    var wait = [], up = function (o) { window.parent.postMessage(Object.assign({ lx: 1 }, o), location.origin); };
    var run = function (d) { try { A.apply(d, !!d.full); } catch (e) { console.error(e); } };
    addEventListener('message', function (e) {
      if (e.origin !== location.origin || e.source !== window.parent || !e.data) return;
      if (e.data.lx === 's') { if (A) run(e.data.d); else wait = [e.data.d]; }
      if (e.data.lx === 'tap') dispatchEvent(new PointerEvent('pointerdown'));                                  // người xem đã chạm trang: nhạc và tiếng được phép chạy
    });
    L.game = function (a) { A = a; setTimeout(function () { up({ ready: a.id }); wait.forEach(run); wait = []; }, 0); };
    L.ev = L.full = function () {}; L.hay = function (k) { up({ hay: k | 0 }); };
    return;
  }

  /* ================= máy người chơi ================= */
  var API = L.API = LumaMay.api;
  var ws = null, evs = [], needFull = false, lastS = '', lastG = '', lastFull = 0, tries = 0, dead = false, list = [], chip = null, sheet = null, chat = null, nw = false, tm = 0;
  function me() { try { if (JSON.parse(localStorage.getItem('lpTuoi') || '{}').n === 'nho') return null; var o = JSON.parse(localStorage.getItem('lpMe') || 'null'); return o && o.c && o.k ? o : null; } catch (e) { return null; } }      // dưới 13 (kit/tuoi.js): không phòng xem
  var esc = L.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  L.call = function (a, body) {
    var m = me(); if (!m) return Promise.resolve(null);
    return fetch(API + '/p', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ a: a, c: m.c, k: m.k }, body || {})) }).then(function (r) { return r.json(); }).catch(function () { return null; });
  };
  L.open = function (code, tk) { return new WebSocket(API.replace(/^http/, 'ws') + '/live/' + code + '?tk=' + encodeURIComponent(tk)); };
  L.label = function () { try { return A && A.label ? String(A.label() || '') : ''; } catch (e) { return ''; } };
  L.place = function () { return A ? A.id : ''; };
  function send(o) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); }

  L.game = function (a) { A = a; setTimeout(connect, 2500); setInterval(function () { beat(false); }, 1000 / (a.rate || 4)); };
  L.ev = function (e) { if (!L.on) return; evs.push(e); if (evs.length === 1) setTimeout(function () { beat(true); }, 0); };
  L.full = function () { needFull = true; }; L.hay = function () {};
  function beat(now) {
    if (!A || !ws || ws.readyState !== 1) return;
    var g = L.label(); if (g !== lastG) { lastG = g; send({ t: 'g', g: A.id, s: g }); }
    if (!L.on || (now && !evs.length) || ws.bufferedAmount > 200000) return;
    var t = Date.now(), full = needFull || t - lastFull > 6000, d = A.snap(full);
    if (!d) { evs = []; return; }
    if (full) d.full = 1;
    var s = JSON.stringify(d); if (!evs.length && s === lastS && !needFull) return;                               // không đổi gì (tạm dừng): không tốn mạng
    lastS = s; if (full) { needFull = false; lastFull = t; }
    if (evs.length) { d.ev = evs; evs = []; }
    send({ t: 's', d: d });
  }
  function connect() {
    if (dead || ws || nw || window.top !== window) return;
    var m = me(); if (!m) return;
    L.call('live').then(function (r) {
      if (!r || !r.tk) { if (!r) retry(); return; }
      nw = !!r.nw; if (nw || !r.fr || dead || ws) return;
      var w; try { w = L.open(m.c, r.tk); } catch (e) { return; }
      ws = w; lastG = '\n';
      w.onopen = function () { tries = 0; clearInterval(tm); tm = setInterval(function () { if (w.readyState === 1) w.send('ping'); }, 25000); };
      w.onmessage = function (e) { if (e.data !== 'pong') on(JSON.parse(e.data)); };
      w.onclose = function (e) { if (ws !== w) return; ws = null; clearInterval(tm); setList([]); if (e.code === 4000) return; retry(); };    // 4000: đang chơi ở tab hoặc máy khác
    });
  }
  function retry() { if (dead || tries > 8) return; setTimeout(connect, Math.min(60000, 3000 * Math.pow(1.7, tries++))); }
  addEventListener('pagehide', function () { dead = true; if (ws) try { ws.close(1000); } catch (e) {} });
  addEventListener('pageshow', function (e) { if (e.persisted) { dead = false; ws = null; tries = 0; connect(); } });
  function on(m) {
    if (m.t === 'w') setList(m.list || []);
    else if (m.t === 'join') { needFull = true; say(m.name, 'đang xem bạn chơi', true); }
    else if (m.t === 'need') needFull = true;
    else if (m.t === 'em') float(L.EM[m.k], null, (list.filter(function (v) { return v.c === m.c; })[0] || {}).name);
    else if (m.t === 'say') { chatOf().add('', { o: m.c ? 0 : 1, n: m.name, x: m.x }); if (m.c && !sheet) { say(m.name, m.x); dot(1); } }
    else if (m.t === 'pm') { if (CARD) return; chatOf().add(m.c, { o: 0, n: m.name, x: m.x }); L.call('chat', { with: m.c }); if (!sheet) { say(m.name, m.x, false, true); dot(1); } }
  }

  /* ---- phần nhìn thấy trong game: con mắt + số người xem, lời nhắn lướt qua, tim bay ---- */
  function setList(l) {
    list = l; var was = L.on; L.on = l.length > 0; if (L.on && !was) { needFull = true; evs = []; }
    if (L.on || chip) { css(); mk(); chip.hidden = !L.on; chip.querySelector('b').textContent = l.length; }
    if (chat) chat.tabs(tabs()); if (sheet) who();
  }
  var CARD = document.documentElement.getAttribute('data-app') === 'card';                                       // LUMA CARD không có nhắn tin riêng
  var tabs = function () { return [{ c: '', n: 'Cả phòng' }].concat(CARD ? [] : list.map(function (v) { return { c: v.c, n: v.name, raw: 1 }; })); };
  function css() { if (document.getElementById('lvCss')) return; var l = document.createElement('link'); l.id = 'lvCss'; l.rel = 'stylesheet'; l.href = BASE + 'kit/live.css?v=4'; document.head.appendChild(l); }
  var BASE = L.BASE = document.currentScript.src.replace(/kit\/live\.js.*$/, '');
  L.css = css;
  var EYE = L.EYE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  function mk() {
    if (chip) return;
    chip = document.createElement('button'); chip.id = 'lvChip'; chip.type = 'button'; chip.hidden = true; chip.setAttribute('aria-label', 'Người đang xem'); chip.innerHTML = EYE + '<b data-noi18n></b><i hidden></i>';
    chip.addEventListener('pointerdown', function (e) { e.stopPropagation(); }); chip.onclick = function (e) { e.stopPropagation(); open(); };
    if (A.eye) chip.style.top = A.eye; document.body.appendChild(chip);
  }
  function dot(on) { if (chip) chip.querySelector('i').hidden = !on; }
  // lời nhắn lướt qua phía trên, không nhận chạm nên không cản tay đang chơi
  L.say = say;
  function say(name, x, sys, rieng) {
    css(); var b = document.getElementById('lvSay'); if (!b) { b = document.createElement('div'); b.id = 'lvSay'; document.body.appendChild(b); }
    var p = document.createElement('p'); p.innerHTML = '<b data-noi18n>' + esc(name) + '</b>' + (rieng ? '<em>riêng</em>' : '') + '<span' + (sys ? '' : ' data-noi18n') + '>' + esc(x) + '</span>';
    b.appendChild(p); while (b.children.length > 2) b.firstChild.remove(); setTimeout(function () { p.classList.add('out'); setTimeout(function () { p.remove(); }, 400); }, 4500);
  }
  var float = L.float = function (ch, box, ten) {
    css(); if (!ch) return; var s = document.createElement('span'); s.className = 'lvFly'; s.textContent = ch; s.style.left = 8 + Math.random() * 22 + '%'; s.style.setProperty('--dx', (Math.random() * 60 - 20) + 'px');
    if (ten) { var b = document.createElement('small'); b.setAttribute('data-noi18n', ''); b.textContent = ten; s.appendChild(b); }
    (box || document.body).appendChild(s); setTimeout(function () { s.remove(); }, 2600);
  };
  function chatOf() { return chat || (chat = L.chat({ tabs: tabs(), say: function (x) { send({ t: 'say', x: x }); } })); }
  function open() {
    if (sheet) return; css(); dot(0);
    sheet = document.createElement('div'); sheet.id = 'lvSheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true');
    sheet.innerHTML = '<div class="lvIn"><div class="lvHead"><h3>Đang xem bạn</h3><button type="button" class="lvX" aria-label="Đóng">×</button></div><div class="lvWho"></div></div>';
    sheet.querySelector('.lvIn').appendChild(chatOf().el);
    var off = document.createElement('button'); off.type = 'button'; off.className = 'lvOff'; off.textContent = 'Ngừng cho xem'; sheet.querySelector('.lvIn').appendChild(off);
    off.onclick = function () { L.call('watchset', { on: false }).then(function (r) { if (!r || !r.ok) return; nw = true; if (ws) ws.close(1000); close(); say('', 'Đã ngừng cho xem. Bật lại trong bảng Bạn bè.', true); }); };
    sheet.querySelector('.lvX').onclick = close; sheet.addEventListener('click', function (e) { if (e.target === sheet) close(); });
    ['pointerdown', 'pointermove', 'pointerup', 'touchstart', 'keydown'].forEach(function (t) { sheet.addEventListener(t, function (e) { e.stopPropagation(); }); });   // game bên dưới không nhận chạm và phím
    document.body.appendChild(sheet); who(); chat.seen();
  }
  function close() { if (sheet) { sheet.remove(); sheet = null; } }
  function who() {
    var b = sheet.querySelector('.lvWho'); b.innerHTML = list.length ? list.map(function (v) { return '<span><i style="background-image:url(' + av(v.av) + ')"></i><b data-noi18n>' + esc(v.name) + '</b><button type="button" data-c="' + esc(v.c) + '" aria-label="Mời ra">×</button></span>'; }).join('') : '<p>Chưa có ai xem.</p>';
    b.querySelectorAll('button').forEach(function (x) { x.onclick = function () { send({ t: 'kick', c: x.dataset.c }); }; });
  }
  var av = L.av = function (a) { return BASE + 'img/av-' + ((document.documentElement.getAttribute('data-app') === 'card' ? /^(p[1-4]|s[1-6]|ba|bin|hung|khang|linh|long|mai|phu|tuan|vy)$/ : /^(p[1-6]|phu|bin)$/).test(a) ? a : 'p1') + '.webp'; };
  // bảng mở thì game đứng yên như khi hộp hỏi mở; nút Back đóng bảng trước
  addEventListener('DOMContentLoaded', function () {
    if (window.LumaConfirm) { var o = LumaConfirm.isOpen; LumaConfirm.isOpen = function () { return !!sheet || o(); }; }
    if (window.LumaBack && LumaBack.add) LumaBack.add(function () { if (!sheet) return false; close(); return true; });
  });

  /* ---- khung trò chuyện dùng chung: thẻ "Cả phòng" + tin riêng từng người ---- */
  L.chat = function (o) {
    var el = document.createElement('div'), cur = '', T = o.tabs, log = { '': [] }, got = {}, un = {};
    el.className = 'lvChat';
    el.innerHTML = '<div class="lvTabs" role="tablist"></div><div class="lvLog" aria-live="polite"></div><form><input maxlength="200" autocomplete="off" enterkeyhint="send" placeholder="Nhắn tin…" aria-label="Nhắn tin"><button type="submit" aria-label="Gửi"><svg viewBox="0 0 24 24"><path d="M12 20V5M6 11l6-6 6 6"/></svg></button></form>';
    var tb = el.querySelector('.lvTabs'), lg = el.querySelector('.lvLog'), inp = el.querySelector('input');
    function pt() {
      tb.innerHTML = T.map(function (t) { return '<button type="button" role="tab" data-c="' + esc(t.c) + '" aria-selected="' + (t.c === cur) + '"' + (t.raw ? ' data-noi18n' : '') + '>' + esc(t.n) + (un[t.c] ? '<i></i>' : '') + '</button>'; }).join('');
      tb.querySelectorAll('button').forEach(function (b) { b.onclick = function () { pick(b.dataset.c); }; });
    }
    function pl() { lg.innerHTML = (log[cur] || []).map(function (m) { return '<p class="' + (m.o ? 'me' : '') + '">' + (m.o || cur ? '' : '<b data-noi18n>' + esc(m.n) + '</b>') + '<span data-noi18n>' + esc(m.x) + '</span></p>'; }).join('') || '<em>' + (cur ? 'Chỉ hai người thấy.' : 'Mọi người trong phòng cùng thấy.') + '</em>'; lg.scrollTop = 1e6; }
    function hist(c) { got[c] = 1; L.call('chat', { with: c }).then(function (r) { if (r && r.msgs) { log[c] = r.msgs.slice(-40).map(function (m) { return { o: m.o, x: m.x }; }); if (c === cur) pl(); } }); }
    function pick(c) { cur = c; delete un[c]; if (c && !got[c]) hist(c); pt(); pl(); }
    var api = {
      el: el, pick: pick, get cur() { return cur; },
      add: function (c, m) { (log[c] = log[c] || []).push(m); log[c] = log[c].slice(-60); if (c !== cur || !el.isConnected) un[c] = 1; pt(); if (c === cur) pl(); },
      tabs: function (t) { T = t; if (!T.some(function (x) { return x.c === cur; })) cur = ''; pt(); pl(); },
      seen: function () { delete un[cur]; pt(); pl(); }
    };
    el.querySelector('form').onsubmit = function (e) {
      e.preventDefault(); var x = inp.value.trim(); if (!x) return; inp.value = '';
      if (!cur) return o.say(x);
      var c = cur, m = { o: 1, x: x }; api.add(c, m);
      L.call('msg', { to: c, text: x }).then(function (r) { if (!r || r.err) { log[c] = log[c].filter(function (y) { return y !== m; }); inp.value = inp.value || x; if (c === cur) { pl(); lg.insertAdjacentHTML('beforeend', '<em>' + esc(r && r.err || 'Chưa gửi được, thử lại nhé.') + '</em>'); lg.scrollTop = 1e6; } } });
    };
    pt(); pl(); return api;
  };
})();
