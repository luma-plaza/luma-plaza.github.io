/* Trang xem bạn chơi (xem.html?c=<mã bạn>): nối phòng xem của bạn, đưa trạng thái ván vào khung game ?xem=1, kèm trò chuyện và cảm xúc.
   Bạn đổi sang game khác thì khung đổi theo; bạn thoát thì chờ, mở game lại là xem tiếp. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, L = LumaLive, who = (new URLSearchParams(location.search).get('c') || '').toUpperCase();
  var DIR = { blocks: 'blocks', reef: 'fish', swim: 'swim', poker: 'poker', bonbon: 'bonbon', roe: 'roe' }, NAME = { blocks: 'LUMA BLOCKS', reef: 'LUMA REEF', swim: 'LUMA SWIM', poker: 'LUMA CARD', bonbon: 'LUMA BONBON', roe: 'LUMA ROE' };
  var BG = { blocks: 'zone-blocks', reef: 'zone-adventure', swim: 'zone-swim', bonbon: 'zone-bonbon', roe: 'zone-roe', poker: 'nu-lounge' };
  // phần trên cùng của game đáng xem (bỏ hàng nút dưới đáy): khung cao hơn chỗ nhìn, cắt đáy để bàn chơi to hơn
  var CAT = { blocks: .82, bonbon: .92, reef: .8, swim: .86, roe: .97, poker: .94 };
  function co() { if (!fr) return; var v = $('view'), h = v.clientHeight; fr.style.height = Math.round(Math.max(h, Math.min(h / CAT[g], v.clientWidth * 1.95))) + 'px'; }
  addEventListener('resize', function () { if (!/INPUT/.test((document.activeElement || {}).tagName)) co(); });
  var ws = null, g = '', fr = null, ready = false, tries = 0, stop = false, tm = 0, name = '', tapped = false, got = 0;
  var t = function (s) { return window.LpT ? LpT(s) : s; }, fmt = function (n) { return Number(n).toLocaleString(); };
  L.css();
  var chat = L.chat({ tabs: [{ c: '', n: 'Cả phòng' }, { c: who, n: 'Nói riêng' }], say: function (x) { send({ t: 'say', x: x }); } });
  $('bot').insertBefore(chat.el, $('em'));
  L.EM.forEach(function (e, k) { var b = document.createElement('button'); b.type = 'button'; b.textContent = e; b.setAttribute('aria-label', 'Thả cảm xúc'); b.onclick = function () { send({ t: 'em', k: k }); }; $('em').appendChild(b); });
  function send(o) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); }
  function cap(a, b, btn) { $('cap').hidden = !a; $('c1').textContent = a || ''; $('c2').textContent = b || ''; $('c3').hidden = !btn; }
  function leave() { stop = true; if (ws) ws.close(1000); LumaBack.back(); }
  $('x').onclick = $('c3').onclick = leave;
  function people(n) { $('nw').innerHTML = L.EYE + '<b data-noi18n>' + n + '</b>'; }
  function place(ng, s) {
    $('dot').classList.toggle('on', !!ng); $('gm').textContent = ng ? NAME[ng] + (s ? ' · ' + t(s) : '') : t('Đang chờ');
    if (!ng || ng === g) return;
    g = ng; ready = false; got = 0; if (fr) fr.remove();
    $('bg').style.backgroundImage = 'url(img/' + BG[g] + '.webp)'; cap('Đang vào xem…', NAME[g]);
    fr = document.createElement('iframe'); fr.title = NAME[g]; fr.tabIndex = -1; fr.setAttribute('allow', 'autoplay'); fr.src = DIR[g] + '/index.html?xem=1'; $('view').insertBefore(fr, $('cap')); co();
  }
  function state(d) {
    if (!ready) return;
    fr.contentWindow.postMessage({ lx: 's', d: d }, location.origin);
    if (!got && !d.full) return; got = 1; fr.classList.add('on');
    var sc = d.sc != null ? 'Điểm: ' + fmt(d.sc) : '';
    if (d.st === 'paused') cap('Đang tạm dừng', sc); else if (d.st === 'over') cap('Hết ván', sc); else if (d.st === 'ready') cap('Đang ở màn chờ', 'Ván mới bắt đầu là bạn thấy ngay.'); else cap('');
  }
  addEventListener('message', function (e) { if (e.origin !== location.origin || !fr || e.source !== fr.contentWindow || !e.data || !e.data.lx) return; if (e.data.ready) { ready = true; send({ t: 'need' }); if (tapped) fr.contentWindow.postMessage({ lx: 'tap' }, location.origin); } });
  addEventListener('pointerdown', function () { if (tapped) return; tapped = true; if (ready) fr.contentWindow.postMessage({ lx: 'tap' }, location.origin); });
  function on(m) {
    if (m.t === 's') return state(m.d);
    if (m.t === 'hi') { name = m.name; $('nm').textContent = name; $('av').style.backgroundImage = 'url(' + L.av(m.av) + ')'; (m.log || []).forEach(line); if (m.on) place(m.g, m.s); else off(); }
    else if (m.t === 'w') people(m.list.length);
    else if (m.t === 'on') { var cu = g; place(m.g, m.s); if (cu === m.g) { got = 0; if (!got || !$('c3').hidden) cap('Đang vào xem…', NAME[g]); send({ t: 'need' }); } }
    else if (m.t === 'off') off();
    else if (m.t === 'say') line(m);
    else if (m.t === 'pm') { chat.add(who, { o: 0, x: m.x }); L.call('chat', { with: who }); }
    else if (m.t === 'em') L.float(L.EM[m.k]);
    else if (m.t === 'bye') { stop = true; off(); $('nw').innerHTML = ''; $('bot').hidden = true; cap('Phòng xem đã đóng', m.why === 'friend' ? 'Hai bạn không còn là bạn bè.' : 'Bạn của bạn đang muốn chơi riêng.', true); }
  }
  var toi = (function () { try { return JSON.parse(localStorage.getItem('lpMe')).c; } catch (e) { return ''; } })();
  function line(m) { chat.add('', { o: m.c === toi ? 1 : 0, n: m.c ? m.name : name, x: m.x }); }
  function off() { place(''); if (fr) fr.classList.remove('on'); cap('Bạn của bạn vừa rời game', 'Mở game khác là bạn xem tiếp ngay tại đây.', true); }
  function connect() {
    if (stop) return;
    L.call('watch', { who: who }).then(function (r) {
      if (stop) return;
      if (!r) return again();
      if (!r.tk) { place(''); cap(r.err || 'Chưa vào xem được.', '', true); if (/vừa rời/.test(r.err || '')) again(1); return; }
      var w = ws = L.open(who, r.tk);
      w.onopen = function () { tries = 0; clearInterval(tm); tm = setInterval(function () { if (w.readyState === 1) w.send('ping'); }, 25000); };
      w.onmessage = function (e) { if (e.data !== 'pong') on(JSON.parse(e.data)); };
      w.onclose = function (e) { clearInterval(tm); if (ws !== w || stop) return; if (e.code === 4000) { stop = true; place(''); return cap('Bạn đang xem ở nơi khác', '', true); } again(); };
    });
  }
  function again(q) { if (tries++ > 40) return; if (!q) { $('dot').classList.remove('on'); $('gm').textContent = t('Đang nối lại…'); } setTimeout(connect, q ? 15000 : Math.min(20000, 1500 * tries)); }
  // bàn phím bật lên: giữ nguyên cỡ khung game, chỉ che bớt phần dưới
  document.addEventListener('focusout', function () { setTimeout(co, 300); });
  addEventListener('pagehide', function () { if (ws) ws.close(1000); });
  addEventListener('pageshow', function (e) { if (e.persisted) location.reload(); });
  people(0);
  if (/^[A-Z0-9]{8}$/.test(who) && toi) connect(); else cap('Chưa vào xem được.', 'Mở lại từ danh sách Bạn bè nhé.', true);
})();
