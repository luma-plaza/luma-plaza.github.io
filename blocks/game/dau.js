/* LUMA BLOCKS — đấu bạn 1-1 online: nối phòng (server/src/duel.js), màn phòng chờ, màn kết quả.
 * Luật chơi vẫn ở core/tetris.js, vòng lặp ở blocks.js; tệp này chỉ nói chuyện với máy chủ và vẽ hai màn trên.
 * BlocksDau.noi(ui) nhận từ blocks.js: {overlay, toast, vao(tt), bat(seed, ms, tên), het(thắng) → thống kê, ban(bàn), rac(n), ve(), van()} */
(function () {
  'use strict';
  if (window.LumaXem) return;
  const $ = id => document.getElementById(id), DEV = /[?&]srv=dev/.test(location.search), API = DEV ? 'http://127.0.0.1:8787' : 'https://luma-poker.haiduy2405.workers.dev', WEB = 'https://luma-plaza.github.io/blocks/index.html';
  const ls = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, lsJ = k => { try { return JSON.parse(ls(k) || 'null'); } catch (e) { return null; } };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), T = x => window.LpT ? LpT(x) : x;
  const FL = () => window.LumaFriendsLive, avt = a => FL() ? FL().avatar(a) : '../img/av-p1.webp';
  const ten = () => String(ls('lpName') || (lsJ('lpAcct') || {}).name || 'Khách').slice(0, 18), hinh = () => { const a = ls('lpAvatar') || 'p1'; return a === 'photo' ? 'p1' : a; };
  const khoa = () => { let k = ''; try { k = sessionStorage.getItem('lpDauK') || ''; } catch (e) {} if (!k) { k = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join(''); try { sessionStorage.setItem('lpDauK', k); } catch (e) {} } return k; };
  let ui = null, code = '', ws = null, S = null, tm = 0, nhip = 0, tries = 0, van = 0, xong = true, gui = 0, nhan = 0, thua = false, lastB = '', lastBt = 0, luc = 0, lucBan = 0;      // luc: lần cuối nghe máy chủ, lucBan: lần cuối thấy bàn đối thủ
  const moi = new Map();                                                    // bạn đã mời → lúc mời
  const send = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
  const foe = () => S && S.p[1 - S.me] || null;

  async function tao() {
    ui.vao(); code = ''; S = null; phong();
    let r = null; try { r = await (await fetch(API + '/duel', {method: 'POST'})).json(); } catch (e) {}
    if (!ui.dangCho()) return;                                              // đã bấm rời trong lúc chờ
    if (!r || !r.code) { ui.toast('Chưa nối được máy chủ, thử lại nhé.'); return ui.ve(); }
    vao(r.code);
  }
  function vao(c) { dut(); code = c; S = null; van = 0; xong = true; tries = 0; moi.clear(); ui.vao(); phong(); noiMay(); }
  function noiMay() {
    clearTimeout(tm); if (!code) return;
    const w = ws = new WebSocket(API.replace(/^http/, 'ws') + '/duel/' + code + '/ws?k=' + khoa() + '&n=' + encodeURIComponent(ten()) + '&av=' + encodeURIComponent(hinh()));
    luc = lucBan = Date.now(); clearInterval(nhip); nhip = setInterval(() => {
      if (ws !== w || document.hidden) return; const now = Date.now();
      if (now - luc > 11000) { try { w.close(); } catch (e) {} return roiMang(w, 0); }                 // ổ còn mở mà im hẳn: mạng đã đứt, đừng chờ trình duyệt báo
      if (w.readyState === 1) w.send('ping');
      const f = foe(); if (!xong && f && f.on && now - lucBan > 12000) send({t: 'im'});
    }, 5000);
    w.onopen = () => { if (document.hidden) send({t: 'an'}); };
    w.onmessage = e => { luc = Date.now(); if (ws !== w || e.data === 'pong') return; let m; try { m = JSON.parse(e.data); } catch (x) { return; } nghe(m); };
    w.onclose = e => roiMang(w, e.code);
  }
  function roiMang(w, ma) {
    if (ws !== w) return; ws = null; clearInterval(nhip); if (!code) return;
    if (ma === 4000) { ui.toast('Phòng đấu đang mở ở nơi khác.'); return bo(); }
    if (++tries > 25) { ui.toast('Mất kết nối với phòng đấu.', 3000); return bo(); }
    if (tries === 1) ui.toast('Mất mạng, đang nối lại…', 2600);
    tm = setTimeout(noiMay, Math.min(3000, 400 * tries));
  }
  function dut() { clearTimeout(tm); clearInterval(nhip); code = ''; const w = ws; ws = null; if (w) try { w.close(1000); } catch (e) {} }
  function bo() { dut(); S = null; xong = true; ui.ve(); }
  function roi() { send({t: 'leave'}); bo(); }

  function nghe(m) {
    if (m.t === 'err') { ui.toast(m.why === 'full' ? 'Phòng đấu đã đủ hai người.' : 'Phòng đấu này không còn.', 3000); return bo(); }
    if (m.t === 'b') { lucBan = Date.now(); if (!xong) ui.ban(m); return; }
    if (m.t === 'at') { if (m.v === van) nhanRac(m.tot); return; }
    if (m.t !== 's') return;
    const cu = S; S = m; tries = 0;
    if (m.st === 'choi' && m.van !== van) { van = m.van; lucBan = Date.now() + m.in; xong = thua = false; gui = nhan = 0; lastB = ''; ui.bat(m.seed, m.in, foe() ? foe().n : ''); }
    if (m.st === 'choi') {
      nhanRac(m.tot); if (m.my < gui) send({t: 'at', v: van, tot: gui}); if (thua) send({t: 'over', v: van});       // vừa nối lại: gửi bù
      const f = foe(), fc = cu && cu.st === 'choi' && cu.p[1 - cu.me]; if (f && fc && f.on !== fc.on) ui.toast(f.on ? 'Đối thủ đã quay lại.' : 'Đối thủ rớt mạng, chờ tối đa 20 giây.', 2600);
      return;
    }
    if (!xong) { xong = true; return ketQua(m.win === m.me, m.why); }
    if (cu && cu.p.length === 1 && m.p.length === 2) ui.toast('Đối thủ đã vào phòng!');
    if ($('dauKq')) nutKq(); else phong();
  }
  function nhanRac(tot) { if (tot > nhan) { ui.rac(tot - nhan); nhan = tot; } }

  /* ---- hai màn ---- */
  const nguoi = (p, ta) => '<div class="dauNg' + (p && p.rd ? ' rd' : '') + (p && !p.on ? ' xa' : '') + '"><i class="dauAv"' + (p ? ' style="background-image:url(' + esc(avt(p.av)) + ')"' : '') + '></i>' +
    (p ? '<b data-noi18n>' + esc(p.n) + '</b>' : '<b>Đang chờ…</b>') + '<small>' + (!p ? 'Mời một người bạn' : p.rd ? 'Sẵn sàng' : !p.on ? 'Mất kết nối' : ta ? 'Bạn' : 'Đã vào phòng') + '</small></div>';
  const haiBen = () => { const a = S ? S.p[S.me] : {n: ten(), av: hinh(), on: true, rd: false, w: 0}, b = foe(); return '<div class="dauHai">' + nguoi(a, 1) + '<div class="dauTi" data-noi18n>' + (b ? a.w + ' : ' + b.w : 'VS') + '</div>' + nguoi(b) + '</div>'; };
  function phong() {
    const b = foe(), a = S && S.p[S.me], ds = b || !FL() ? [] : FL().list().slice().sort((x, y) => (y.on ? 1 : 0) - (x.on ? 1 : 0)).slice(0, 20);
    const cuon = $('dauDs') ? $('dauDs').scrollTop : 0;
    const than = (b ? '<p class="rdySub">Hai người nhận <b>cùng một dãy khối</b>, càng lâu rơi càng nhanh</p><p class="rdyMeta">Xóa hàng để gửi rác, ai đầy bàn trước là thua · thắng +3, thua +1 Vàng</p>'
        : ds.length ? '<div class="dauDs" id="dauDs">' + ds.map(f => '<div class="dauR"><i class="dauAv" style="background-image:url(' + esc(avt(f.av)) + ')"></i><p><b data-noi18n>' + esc(f.name) + '</b><small' + (f.on ? ' class="on"' : '') + ' data-noi18n>' + esc(f.on ? FL().doing(f) : T('Ngoại tuyến')) + '</small></p><button type="button" data-c="' + esc(f.code) + '"' + (moi.has(f.code) || !S ? ' disabled' : '') + '>' + (moi.has(f.code) ? 'Đã mời' : 'Mời') + '</button></div>').join('') + '</div>'
          : '<p class="rdySub">Gửi link cho bạn, chạm vào là đấu ngay, không cần kết bạn trước</p>') +
      (!b ? '<button class="btnGold" id="dauLink"' + (S ? '' : ' disabled') + '>GỬI LINK MỜI</button>' : a.rd ? '<p class="dauCho">Đang chờ đối thủ sẵn sàng…</p>' : '<button class="btnGold" id="dauGo">SẴN SÀNG</button>') +
      '<div class="rdyMore"><button type="button" id="dauRoi">Rời phòng</button></div>';
    const cu = $('dauPh'); if (cu && cu.than === than) { cu.querySelector('.dauHai').outerHTML = haiBen(); return; }     // chỉ đổi phần hai người: vẽ lại nút đang bị ngón tay đè là mất cú chạm
    ui.overlay('<div id="dauPh"><p class="choTen">Đấu bạn</p>' + haiBen() + than + '</div>'); $('dauPh').than = than;
    if ($('dauDs')) $('dauDs').scrollTop = cuon;
    if ($('dauLink')) $('dauLink').onclick = link; if ($('dauGo')) $('dauGo').onclick = () => send({t: 'rd'}); $('dauRoi').onclick = roi;
    $('overlay').querySelectorAll('.dauR button').forEach(n => n.onclick = () => moiBan(n.dataset.c));
  }
  async function moiBan(c) {
    const me = lsJ('lpMe'); if (!me || !S || moi.has(c)) return; moi.set(c, Date.now()); phong(); let r = null;
    try { r = await (await fetch(API + '/p', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({a: 'ping', c: me.c, k: me.k, to: c, game: 'blocks', dc: code})})).json(); } catch (e) {}
    const loi = !r || r.err; ui.toast(loi ? (r && r.err) || 'Không gửi được lời mời.' : 'Đã gửi lời mời.');
    setTimeout(() => { moi.delete(c); if ($('dauDs')) phong(); }, loi ? 0 : 30000);      // máy chủ cho mời lại sau 30 giây
  }
  async function link() {
    const goc = /^(https:\/\/localhost|capacitor:)/.test(location.origin) ? WEB : location.origin + location.pathname, u = goc + '?dau=' + code + (DEV ? '&srv=dev' : '');
    if (navigator.share) { try { await navigator.share({title: 'LUMA BLOCKS', text: T('Vào đấu LUMA BLOCKS với mình!'), url: u}); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(u); ui.toast('Đã chép link, gửi cho bạn nhé.'); } catch (e) { ui.toast(u, 9000); }
  }
  const VI = {day: ['Đối thủ đã đầy bàn', 'Bàn của bạn đã đầy'], bo: ['Đối thủ đã rời ván', 'Bạn đã rời ván'], mat: ['Đối thủ mất kết nối quá lâu', 'Bạn mất kết nối quá lâu']};
  function ketQua(thang, why) {
    const chiSo = ui.het(thang);
    ui.overlay('<div id="dauKq"><p class="endTag' + (thang ? ' rec' : '') + '">' + (thang ? 'Bạn thắng!' : 'Bạn thua') + '</p><p class="endSub">' + (VI[why] || VI.day)[thang ? 0 : 1] + '</p><div id="dauTi2"></div>' + chiSo + '<div id="dauNut"></div>' +
      '<div class="rdyMore"><button type="button" id="dauRoi">Rời phòng</button></div></div>');
    $('dauRoi').onclick = roi; nutKq();
  }
  function nutKq() {
    const b = foe(), a = S.p[S.me]; $('dauTi2').innerHTML = b ? haiBen() : '';
    const nut = !b ? '<button class="btnGold" id="dauGo">MỜI NGƯỜI KHÁC</button>' : a.rd ? '<p class="dauCho">Đang chờ đối thủ đấu lại…</p>' : '<button class="btnGold" id="dauGo">ĐẤU LẠI</button>';
    if ($('dauNut').nut !== nut) { $('dauNut').innerHTML = nut; $('dauNut').nut = nut; }      // như trên: không vẽ lại nút khi không đổi
    if ($('dauGo')) $('dauGo').onclick = b ? () => send({t: 'rd'}) : phong;
  }

  addEventListener('online', () => { if (code && !ws) { tries = 0; noiMay(); } });
  document.addEventListener('visibilitychange', () => { if (!code) return; luc = lucBan = Date.now(); if (!document.hidden && !ws) { tries = 0; return noiMay(); } send({t: document.hidden ? 'an' : 've'}); });
  addEventListener('pagehide', e => { if (code && !e.persisted) { send({t: 'leave'}); dut(); } });
  window.BlocksDau = {
    noi(x) { ui = x; const c = (new URLSearchParams(location.search).get('dau') || '').toUpperCase(); if (!/^[A-Z0-9]{6}$/.test(c)) return; const u = new URL(location.href); u.searchParams.delete('dau'); history.replaceState(history.state, '', u); vao(c); },
    tao, roi, trong: () => !!code,
    danh(n) { gui += n; send({t: 'at', v: van, tot: gui}); },
    thua() { thua = true; send({t: 'over', v: van}); },
    nhip(g, now) {                                                          // gửi bàn của mình, tối đa 5 lần mỗi giây, chỉ khi có đổi
      if (now - lastBt < 200) return; const p = g.piece, K = window.BLOCKS_CORE.KINDS;
      const s = JSON.stringify({t: 'b', b: g.board.map(r => r.join('')).join(''), p: p ? [K.indexOf(p.kind), p.rot, p.x, p.y] : null, g: g.garbage}); if (s === lastB) return; lastB = s; lastBt = now; if (ws && ws.readyState === 1) ws.send(s);
    }
  };
})();
