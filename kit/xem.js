/* Trang xem bạn chơi (xem.html?c=<mã bạn>): nối phòng xem của bạn, đưa trạng thái ván vào khung game ?xem=1, kèm trò chuyện và cảm xúc.
   Bạn đổi sang game khác thì khung đổi theo; bạn thoát thì chờ, mở game lại là xem tiếp. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, L = LumaLive, who = (new URLSearchParams(location.search).get('c') || '').toUpperCase();
  var DIR = { blocks: 'blocks', reef: 'fish', swim: 'swim', poker: 'poker', bonbon: 'bonbon', slice: 'slice', roe: 'roe' }, NAME = { blocks: 'LUMA BLOCKS', reef: 'LUMA REEF', swim: 'LUMA SWIM', poker: 'LUMA CARD', bonbon: 'LUMA BONBON', slice: 'LUMA SLICE', roe: 'LUMA ROE' };
  var BG = { blocks: 'zone-blocks', reef: 'zone-adventure', swim: 'zone-swim', bonbon: 'zone-bonbon', slice: 'zone-slice', roe: 'zone-roe', poker: 'nu-lounge' };
  // phần trên cùng của game đáng xem (bỏ hàng nút dưới đáy): phần này nằm trọn phía trên hàng cảm xúc (HANG), khung kéo dài quá đáy cho game rộng hết màn
  var CAT = { blocks: .82, bonbon: .92, reef: .8, swim: .86, slice: .94, roe: .97, poker: .94 };
  var HANG = 52;
  function co() {
    if (!fr) return; var v = $('view'), h = v.clientHeight, H = Math.round(Math.max(h, Math.min((h - HANG) / CAT[g], v.clientWidth * 1.95))); fr.style.height = H + 'px';
    document.querySelector('.xmAll').style.setProperty('--fl', g === 'poker' ? Math.round(h - H * .75) + 'px' : '');      // Card: ghế của bạn mình ở đáy, tin nổi nằm giữa bài chung và ghế đó
  }
  addEventListener('resize', function () { if (!/INPUT/.test((document.activeElement || {}).tagName)) co(); });
  var ws = null, g = '', fr = null, ready = false, tries = 0, stop = false, tm = 0, name = '', tapped = false, got = 0, ds = [];
  var t = function (s) { return window.LpT ? LpT(s) : s; }, fmt = function (n) { return Number(n).toLocaleString(); };
  L.css();
  var chat = L.chat({ tabs: [{ c: '', n: 'Cả phòng' }, { c: who, n: 'Nói riêng' }], say: function (x) { send({ t: 'say', x: x }); } });
  $('bot').insertBefore(chat.el, $('em'));
  // chat: đóng thì tin mới là chữ nổi tự mờ, mở thì có thẻ và ô gõ
  function mo(on) { document.body.classList.toggle('chat', on); $('mo').setAttribute('aria-expanded', on); if (on) { $('mo').querySelector('i').hidden = true; $('fl').textContent = ''; chat.seen(); } else if (document.activeElement) document.activeElement.blur(); }
  var dangMo = function () { return document.body.classList.contains('chat'); };
  $('mo').onclick = function () { mo(!dangMo()); };
  $('view').addEventListener('click', function (e) { if (!e.target.closest('button') && !$('bot').hidden) mo(!dangMo()); });
  LumaBack.add(function () { if (!dangMo()) return false; mo(false); return true; });
  function noi(m, rieng) {
    if (dangMo() || m.o) return; $('mo').querySelector('i').hidden = false;
    var p = document.createElement('p'), b = document.createElement('b'), x = document.createElement('span'); b.textContent = m.n || name; x.textContent = m.x; b.setAttribute('data-noi18n', ''); x.setAttribute('data-noi18n', '');
    p.appendChild(b); if (rieng) { var r = document.createElement('em'); r.textContent = t('riêng'); p.appendChild(r); } p.appendChild(x);
    $('fl').appendChild(p); while ($('fl').children.length > 3) $('fl').firstChild.remove(); setTimeout(function () { p.classList.add('out'); setTimeout(function () { p.remove(); }, 450); }, 6000);
  }
  // pha hay: hàng cảm xúc sáng lên vài giây, cảm xúc hợp nhất nhún mời thả
  var hayT = 0;
  function hay(k) { var e = $('em'), b = e.children[k]; clearTimeout(hayT); e.querySelectorAll('.goi').forEach(function (x) { x.classList.remove('goi'); }); e.classList.add('hay'); if (b) b.classList.add('goi'); hayT = setTimeout(thoiHay, 4000); }
  function thoiHay() { $('em').classList.remove('hay'); $('em').querySelectorAll('.goi').forEach(function (x) { x.classList.remove('goi'); }); }
  L.EM.forEach(function (e, k) { var b = document.createElement('button'); b.type = 'button'; b.textContent = e; b.setAttribute('aria-label', 'Thả cảm xúc'); b.onclick = function () { send({ t: 'em', k: k }); thoiHay(); }; $('em').insertBefore(b, $('mo')); });
  function send(o) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); }
  function cap(a, b, btn) { $('sao').hidden = $('rec').hidden = true; khac(!!btn); $('cap').hidden = !a; $('c1').textContent = a || ''; $('c2').textContent = b || ''; $('c3').hidden = !btn; }
  function leave() { stop = true; if (ws) ws.close(1000); LumaBack.back(); }
  // kết quả ván: máy chơi gửi mã, ở đây viết thành lời theo ngôn ngữ của người xem
  var KQ = { thang: 'Thắng rồi!', thua: 'Thua ván này', man: 'Qua màn!', dich: 'Về đích!', luot: 'Hết lượt', gio: 'Hết giờ' }, vuaXong = false;
  function ketVan(q, sc) {
    var n = q && q.n, so = n == null ? '' : q.u === 's' ? (window.LpLang && LpLang.dec ? n.toFixed(2).replace('.', LpLang.dec) : n.toFixed(2)) : fmt(n);
    cap(!q ? 'Hết ván' : q.k === 'hang' ? (q.h === 1 ? 'Về nhất!' : 'Về thứ ' + q.h) : KQ[q.k] || 'Hết ván', !q ? sc : !so ? '' : q.u === 'm' ? so + ' m' : q.u === 's' ? so + ' giây' : q.u === 'k' ? 'Đã phục vụ ' + so + ' khách' : 'Điểm: ' + so);
    if (!q) return;
    $('rec').hidden = !q.rec; if (q.sao != null) { $('sao').hidden = false; $('sao').setAttribute('aria-label', t(q.sao + ' sao')); $('sao').innerHTML = [1, 2, 3].map(function (i) { return '<u class="' + (q.sao >= i ? 'co' : '') + '">★</u>'; }).join(''); }
    if (!vuaXong) { vuaXong = true; if (q.w || q.rec) hay(1); }
  }
  // bạn rời game hoặc đóng phòng: ai khác đang chơi thì chạm là sang xem ngay
  var khT = 0, khOn = false;
  function khac(on) { if (on === khOn) return; khOn = on; clearInterval(khT); $('khac').hidden = true; $('khac').textContent = ''; if (on) { timKhac(); khT = setInterval(timKhac, 10000); } }
  function timKhac() {
    if (document.hidden) return;
    L.call('me', { full: 1 }).then(function (r) {
      if (!khOn || !r || !r.friends) return; var ds = r.friends.filter(function (f) { return f.w && f.code !== who; }).slice(0, 3), b = $('khac'); b.hidden = !ds.length;
      b.innerHTML = '<h4>Bạn khác đang chơi</h4>' + ds.map(function (f) { var o = f.g || {}; return '<button type="button" data-c="' + L.esc(f.code) + '"><i style="background-image:url(' + L.av(f.av) + ')"></i><p><b data-noi18n>' + L.esc(f.name) + '</b><small data-noi18n>' + L.esc((NAME[o.g] || '') + (o.s ? ' · ' + t(o.s) : '')) + '</small></p>' + L.EYE + '</button>'; }).join('');
      b.querySelectorAll('button').forEach(function (x) { x.onclick = function () { stop = true; if (ws) ws.close(1000); LumaBack.go('xem.html?c=' + encodeURIComponent(x.dataset.c) + (/[?&]srv=dev/.test(location.search) ? '&srv=dev' : '')); }; });
    });
  }
  // vào chơi cùng: Card thì ngồi vào đúng bàn online của bạn (bàn chưa mở online thì nhắn xin, bạn mời ai là bàn thành online và nút đổi thành Vào bàn), Blocks thì mở phòng đấu 1-1 rồi mời bạn. Game chơi một mình không có nút
  var ban = '', cho = '', choiT = 0, xin = 0, dev = /[?&]srv=dev/.test(location.search);
  function di(u) { stop = true; if (ws) ws.close(1000); LumaBack.go(u + (dev ? '&srv=dev' : '')); }
  function choi(ng, s) { cho = ng === 'blocks' && s !== 'Đấu bạn' ? 'dau' : ng === 'poker' && s && s !== 'Sảnh Card' ? 'ban' : ''; ban = ''; clearInterval(choiT); veChoi(); if (cho === 'ban') { hoiBan(); choiT = setInterval(hoiBan, 8000); } }
  function veChoi() { var b = $('choi'); b.hidden = !cho; b.disabled = cho === 'ban' && !ban && Date.now() < xin; b.textContent = cho === 'dau' ? 'Đấu 1-1' : ban ? 'Vào bàn' : b.disabled ? 'Đã xin' : 'Xin vào bàn'; }
  function hoiBan() { if (document.hidden) return; L.call('me', { full: 1 }).then(function (r) { if (cho !== 'ban' || !r || !r.friends) return; var f = r.friends.filter(function (x) { return x.code === who; })[0]; ban = f && f.room ? f.room.code : ''; veChoi(); }); }
  function loiChoi(x) { veChoi(); L.say('', x, true); }
  $('choi').onclick = function () {
    if (cho === 'ban' && !ban) { send({ t: 'say', x: t('Cho mình vào bàn với, chạm ghế trống để mời mình nhé!') }); xin = Date.now() + 30000; return loiChoi('Đã nhắn xin vào bàn. Bạn ấy mời là nút Vào bàn hiện ngay.'); }
    if (cho === 'ban') return di('poker/index.html?join=' + encodeURIComponent(ban));
    $('choi').disabled = true;
    fetch(L.API + '/duel', { method: 'POST' }).then(function (r) { return r.json(); }).then(function (r) {
      if (!r || !r.code) throw 0;
      return L.call('ping', { to: who, game: 'blocks', dc: r.code }).then(function (q) { if (!q || q.err) return loiChoi(q && q.err || 'Không gửi được lời mời.'); di('blocks/index.html?dau=' + r.code); });
    }).catch(function () { loiChoi('Chưa nối được máy chủ, thử lại nhé.'); });
  };
  $('x').onclick = $('c3').onclick = leave;
  function people(n) { $('nw').innerHTML = L.EYE + '<b data-noi18n>' + n + '</b>'; }
  function place(ng, s) {
    $('dot').classList.toggle('on', !!ng); $('gm').textContent = ng ? NAME[ng].slice(5) + (s ? ' · ' + t(s) : '') : t('Đang chờ');
    choi(ng, s); if (!ng || ng === g) return;
    g = ng; ready = false; got = 0; if (fr) fr.remove();
    $('bg').style.backgroundImage = 'url(img/' + BG[g] + '.webp)'; cap('Đang vào xem…', NAME[g]);
    fr = document.createElement('iframe'); fr.title = NAME[g]; fr.tabIndex = -1; fr.setAttribute('allow', 'autoplay'); fr.src = DIR[g] + '/index.html?xem=1'; $('view').insertBefore(fr, $('cap')); co();
  }
  function state(d) {
    if (!ready) return;
    fr.contentWindow.postMessage({ lx: 's', d: d }, location.origin);
    if (!got && !d.full) return; got = 1; fr.classList.add('on');
    if (d.st !== 'over') vuaXong = false;
    var sc = d.sc != null ? 'Điểm: ' + fmt(d.sc) : '';
    if (d.st === 'paused') cap('Đang tạm dừng', sc); else if (d.st === 'over') ketVan(d.kq, sc); else if (d.st === 'ready') cap('Đang ở màn chờ', 'Ván mới bắt đầu là bạn thấy ngay.'); else cap('');
  }
  addEventListener('message', function (e) { if (e.origin !== location.origin || !fr || e.source !== fr.contentWindow || !e.data || !e.data.lx) return; if (e.data.hay != null) hay(e.data.hay); if (e.data.ready) { ready = true; send({ t: 'need' }); if (tapped) fr.contentWindow.postMessage({ lx: 'tap' }, location.origin); } });
  addEventListener('pointerdown', function () { if (tapped) return; tapped = true; if (ready) fr.contentWindow.postMessage({ lx: 'tap' }, location.origin); });
  function on(m) {
    if (m.t === 's') return state(m.d);
    if (m.t === 'hi') { name = m.name; $('nm').textContent = name; $('av').style.backgroundImage = 'url(' + L.av(m.av) + ')'; (m.log || []).forEach(line); if (m.on) place(m.g, m.s); else off(); }
    else if (m.t === 'w') { ds = m.list; people(m.list.length); }
    else if (m.t === 'on') { var cu = g; place(m.g, m.s); if (cu === m.g) { got = 0; if (!got || !$('c3').hidden) cap('Đang vào xem…', NAME[g]); send({ t: 'need' }); } }
    else if (m.t === 'off') off();
    else if (m.t === 'say') { line(m); noi({ o: m.c === toi, n: m.c ? m.name : name, x: m.x }); }
    else if (m.t === 'pm') { chat.add(who, { o: 0, x: m.x }); noi(m, true); L.call('chat', { with: who }); }
    else if (m.t === 'em') L.float(L.EM[m.k], null, m.c === toi ? '' : (ds.filter(function (v) { return v.c === m.c; })[0] || {}).name);
    else if (m.t === 'bye') { stop = true; off(); $('nw').innerHTML = ''; mo(false); $('bot').hidden = true; cap('Phòng xem đã đóng', m.why === 'friend' ? 'Hai bạn không còn là bạn bè.' : 'Bạn của bạn đang muốn chơi riêng.', true); }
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
