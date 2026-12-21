/* LUMA PLAZA — sảnh siêu game (thu phóng 450×900 như LUMA POKER + tài khoản Google + đồng bộ ví VAULT) */
(function () {
  'use strict';
  const C = window.PLAZA_CORE;
  const $ = id => document.getElementById(id);
  const K_STATE = 'lpPlazaState', K_ACCT = 'lpPlazaAcct';

  // Thu phóng khung 450×900 vừa màn hình (y hệt LUMA POKER)
  function fit() {
    const k = Math.min(innerWidth / 450, innerHeight / 900);
    document.documentElement.style.setProperty('--k', k.toFixed(4));
  }
  addEventListener('resize', fit);
  fit();

  // Kéo chuột như vuốt điện thoại (cảm giác app như LUMA POKER)
  function dragScroll(el, axis) {
    if (!el) return;
    let down = false, moved = false, start = 0, pos = 0;
    el.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false;
      start = axis === 'x' ? e.clientX : e.clientY;
      pos = axis === 'x' ? el.scrollLeft : el.scrollTop;
    });
    addEventListener('pointermove', e => {
      if (!down) return;
      const d = (axis === 'x' ? e.clientX : e.clientY) - start;
      if (Math.abs(d) > 6) moved = true;
      if (moved) {
        if (axis === 'x') el.scrollLeft = pos - d;
        else el.scrollTop = pos - d;
      }
    });
    addEventListener('pointerup', () => { down = false; });
  }

  const isLocal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) || location.protocol === 'file:';
  function apiBase() {
    const q = new URLSearchParams(location.search).get('srv');
    if (q === 'dev') return C.API.dev;
    if (q === 'live') return C.API.live;
    if (q && /^https?:\/\//.test(q)) return q.replace(/\/$/, '');
    return C.API.live;
  }
  const today = () => new Date().toLocaleDateString('sv-SE');

  // ---------- lưu cục bộ ----------
  const ls = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} },
    del: k => { try { localStorage.removeItem(k); } catch (e) {} }
  };
  function loadState() {
    try { return Object.assign(C.freshState(), JSON.parse(ls.get(K_STATE) || 'null') || {}); }
    catch (e) { return C.freshState(); }
  }
  function loadAcct() {
    try {
      const a = JSON.parse(ls.get(K_ACCT) || 'null') || JSON.parse(ls.get('lpAcct') || 'null');
      return a && a.token && a.exp > Date.now() ? a : null;
    } catch (e) { return null; }
  }

  let st = loadState();
  let acct = loadAcct();
  let gisReady = false, syncing = false, toastT = 0;

  const saveSt = () => ls.set(K_STATE, JSON.stringify(st));
  const saveAcct = () => {
    if (acct) { const raw = JSON.stringify(acct); ls.set(K_ACCT, raw); ls.set('lpAcct', raw); }
    else { ls.del(K_ACCT); ls.del('lpAcct'); }
  };
  const loggedIn = () => !!(acct && acct.token && acct.exp > Date.now());

  function toast(msg) {
    const el = $('toast');
    el.textContent = msg; el.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2800);
  }
  function esc(s) { return String(s || '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'); }
  function jwt(t) {
    try { const b = t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'); return JSON.parse(decodeURIComponent(escape(atob(b + '==='.slice((b.length + 3) % 4))))); }
    catch (e) { return {}; }
  }

  // ---------- gọi máy chủ VAULT ----------
  async function api(method, path, body) {
    const headers = { 'Content-Type': 'application/json' };
    if (loggedIn() && path !== '/auth') headers.Authorization = 'Bearer ' + acct.token;
    const r = await fetch(apiBase() + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
    if (r.status === 401 && path !== '/auth') {
      acct = null; saveAcct(); paint();
      toast('Phiên Google đã hết hạn, hãy đăng nhập lại.');
      throw new Error('401');
    }
    const j = await r.json().catch(() => ({}));
    return { ok: r.ok && j.ok !== false, status: r.status, data: j };
  }

  async function syncWallet(loud) {
    if (!loggedIn() || syncing) return false;
    syncing = true;
    try {
      const r = await api('GET', '/wallet');
      if (!r.ok) { if (loud) toast('Không tải được ví từ máy chủ.'); return false; }
      if (!r.data.seeded) {
        const s = await api('POST', '/wallet', { op: 'sync', seedChips: st.chips, seedGold: st.gold });
        if (s.ok) C.applyVault(st, s.data);
      } else {
        C.applyVault(st, r.data);
      }
      saveSt(); paint();
      if (loud) toast('Đã đồng bộ ví với máy chủ.');
      return true;
    } catch (e) {
      if (loud && e.message !== '401') toast('Chưa nối được máy chủ.');
      return false;
    } finally { syncing = false; }
  }

  async function doLogin(idToken) {
    const r = await api('POST', '/auth', { idToken });
    if (!r.ok || !r.data.token) throw new Error('auth');
    const p = jwt(idToken);
    acct = { token: r.data.token, exp: r.data.exp, email: p.email || '', name: p.name || p.given_name || '' };
    saveAcct();
    await syncWallet(false);
    paint();
    toast('Đã đăng nhập ' + (acct.email || 'Google') + ' · ví đã đồng bộ.');
  }

  function loadGis() {
    return new Promise((res, rej) => {
      if (window.google && google.accounts && google.accounts.id) return res();
      const sc = document.createElement('script');
      sc.src = 'https://accounts.google.com/gsi/client'; sc.async = true;
      sc.onload = () => res(); sc.onerror = () => rej(new Error('gis'));
      document.head.appendChild(sc);
    });
  }
  async function renderGisBtn() {
    const box = $('gBtn'); if (!box) return;
    try { await loadGis(); } catch (e) { box.textContent = 'Không tải được nút đăng nhập Google (kiểm tra mạng).'; return; }
    if (!gisReady) {
      gisReady = true;
      google.accounts.id.initialize({
        client_id: C.GOOGLE_CLIENT_ID,
        auto_select: false,
        cancel_on_tap_outside: true,
        callback: resp => doLogin(resp.credential).catch(() => toast('Đăng nhập chưa thành công, thử lại nhé.'))
      });
    }
    box.innerHTML = '';
    google.accounts.id.renderButton(box, { theme: 'filled_black', size: 'large', shape: 'pill', text: 'signin_with', locale: 'vi', width: 260 });
  }

  // ---------- dựng giao diện ----------
  const ART = {
    farm: '../img/zone-farm.webp',
    arena: '../img/zone-arena.webp',
    adventure: '../img/zone-adventure.webp'
  };

  function paintGames() {
    const poker = C.gameById('poker');
    $('featured').innerHTML = `<div class="pHero" id="pokerCard">
      <div class="phArt"></div><div class="phShade"></div>
      <span class="phTag">ĐANG MỞ</span>
      <span class="phGold"><i class="goldI"></i>Kiếm Vàng</span>
      <img src="img/logo.webp" alt="LUMA POKER" class="phLogo">
      <p class="phSub">Texas Hold'em &amp; Sit &amp; Go · chơi &amp; làm nhiệm vụ nhận cả Chip lẫn Vàng</p>
      <div class="phFoot">
        <span class="phChip"><i class="chipI"></i>${C.fmt(st.chips)} chip</span>
        <button class="go phGo" id="btnPlayPoker">VÀO CHƠI</button>
      </div>
    </div>`;
    const goPoker = () => {
      const url = C.resolveUrl(poker, isLocal);
      if (!url) return;
      const pt = $('portal'), stg = $('stage');
      try { sessionStorage.setItem('lpPortal', JSON.stringify({ from: 'plaza', to: 'poker', t: Date.now() })); } catch (e) {}
      if (pt) {
        pt.style.setProperty('--pbg', 'url(../img/bg-casino.webp)');
        pt.innerHTML = '<div class="pIn"><img src="img/logo.webp" alt="LUMA POKER" class="pLogo"><small>Đang bước vào Phòng Casino…</small><div class="pBar"><i></i></div></div>';
        pt.classList.remove('out');
        void pt.offsetWidth;
        pt.classList.add('on');
      }
      if (stg) stg.classList.add('launch-game');
      setTimeout(() => { location.href = url; }, 320);
    };
    $('btnPlayPoker').onclick = e => { e.stopPropagation(); goPoker(); };
    $('pokerCard').onclick = goPoker;

    const others = C.GAMES.filter(g => g.id !== 'poker');
    $('zones').innerHTML = others.map(g => `<button class="zCard" data-gid="${g.id}">
      <div class="zArt" style="--art:url(${ART[g.id]})"></div>
      <span class="zReward"><i class="goldI"></i>Kiếm Vàng</span>
      <div class="zn"><b>${esc(g.name)}</b><small>${esc(g.sub.split('·')[0].trim())}</small></div>
      <span class="zBtn">${esc(g.badge)}</span>
    </button>`).join('');
    $('zones').querySelectorAll('[data-gid]').forEach(b => {
      b.onclick = () => openGameInfo(b.dataset.gid);
    });
  }

  function paintCheckin() {
    const done = st.checkin && st.checkin.day === today();
    const curStreak = (st.checkin && st.checkin.streak) || 0;
    const nextIdx = curStreak ? (curStreak % C.CHECKIN_GOLD.length) : 0;
    const nextGold = C.CHECKIN_GOLD[nextIdx];
    $('evCheckT').textContent = done ? `Ngày ${curStreak}/7` : `+${nextGold} Vàng`;
    $('evCheck').classList.toggle('ready', !done);
    $('ckTitle').textContent = done ? `Đã điểm danh ngày ${curStreak}` : 'Quà Vàng Plaza';
    $('ckSub').textContent = done ? `Ngày mai +${nextGold}` : `+${nextGold} Vàng`;

    // danh sách 7 ngày trong modal Điểm danh
    const activeDay = done ? ((curStreak - 1) % 7) : nextIdx;
    $('ciList').innerHTML = C.CHECKIN_GOLD.map((g, i) => {
      const isDone = done ? i <= activeDay : i < activeDay;
      const isNow = !done && i === activeDay;
      return `<div class="ci${isDone ? ' done' : ''}${isNow ? ' now' : ''}">
        <span class="cd">Ngày ${i + 1}</span>
        <span class="cg"><i class="goldI"></i>+${g} Vàng</span>
      </div>`;
    }).join('');
    $('ciGo').disabled = !!done;
    $('ciGo').textContent = done ? 'Hôm nay đã nhận' : `Nhận +${nextGold} Vàng`;
  }

  function paintVaultModal() {
    $('mGold').textContent = C.fmt(st.gold);
    $('mChips').textContent = C.fmt(st.chips);
    $('exList').innerHTML = C.EXCHANGE.map(x => `<button class="gx${st.gold >= x.gold ? '' : ' poor'}" data-ex="${x.id}">
      <span><i class="goldI"></i>${x.gold} vàng</span><em>→</em><b><i class="chipI"></i>${C.fmt(x.chips)} chip</b>
    </button>`).join('');
    $('exList').querySelectorAll('[data-ex]').forEach(b => {
      b.onclick = () => exchange(b.dataset.ex, b);
    });
    const cap = $('capBox');
    if (loggedIn() && st.cap) {
      cap.hidden = false;
      cap.innerHTML = `Hạn mức đồng bộ offline hôm nay (${esc(st.cap.day)} UTC):<br>Còn <b>${C.fmt(st.cap.goldLeft)}/${C.fmt(st.cap.maxGold)}</b> vàng · <b>${C.fmt(st.cap.chipsLeft)}/${C.fmt(st.cap.maxChips)}</b> chip.`;
    } else {
      cap.hidden = true;
    }
  }

  function paint() {
    $('vGold').textContent = C.fmt(st.gold);
    $('vChips').textContent = C.fmt(st.chips);
    const on = loggedIn();
    $('lName').textContent = on ? (acct.name || 'LUMA PLAZA') : 'LUMA PLAZA';
    $('acctBadge').textContent = on ? (acct.email || 'Đã đồng bộ VAULT') : 'Chạm để đăng nhập';
    $('syncTag').textContent = on ? 'VAULT · Chơi nào cũng có Vàng' : 'Chơi game nào cũng có Vàng';
    $('vaultInfo').textContent = on
      ? `Đã nối tài khoản ${acct.email || 'Google'}. Đăng nhập, điểm danh và ví Vàng + Chip dùng chung cho mọi game trong Sảnh Game.`
      : 'Đăng nhập Google, điểm danh 7 ngày và ví Vàng chung nằm tại đây — mọi game trong Sảnh Game đều thưởng Vàng khi chơi.';
    $('acctOut').hidden = on;
    $('acctOn').hidden = !on;
    if (on) {
      $('acctName').textContent = acct.email || acct.name || 'Tài khoản Google';
      $('acctSt').textContent = st.syncedAt
        ? 'Đã đồng bộ lúc ' + new Date(st.syncedAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
        : 'Đang chờ đồng bộ…';
    }
    paintCheckin();
    paintGames();
    if (!$('vaultOvl').hidden) paintVaultModal();
  }

  async function doCheckin() {
    const g = C.checkin(st, today());
    if (!g) { toast('Hôm nay bạn đã nhận quà rồi.'); return; }
    saveSt(); paint();
    if (loggedIn()) {
      try {
        const r = await api('POST', '/wallet', { op: 'sync', dChips: 0, dGold: g.gold });
        if (r.ok) { C.applyVault(st, r.data); saveSt(); paint(); }
      } catch (e) {}
    }
    toast(`Điểm danh ngày ${g.day}: +${g.gold} vàng!`);
  }

  async function exchange(id, btn) {
    const pack = C.EXCHANGE.find(x => x.id === id); if (!pack) return;
    if (loggedIn()) {
      btn.disabled = true;
      try {
        const r = await api('POST', '/wallet', { op: 'exchange', id });
        if (r.data && typeof r.data.chips === 'number') C.applyVault(st, r.data);
        saveSt(); paint();
        if (!r.ok) { toast(r.data && r.data.err || 'Không đổi được.'); return; }
        toast(`Đã đổi ${pack.gold} vàng → +${C.fmt(pack.chips)} chip`);
        return;
      } catch (e) { btn.disabled = false; if (e.message !== '401') toast('Chưa nối được máy chủ.'); return; }
    }
    const r = C.exchangeLocal(st, id);
    if (!r.ok) { toast(r.err); return; }
    saveSt(); paint();
    toast(`Đã đổi ${pack.gold} vàng → +${C.fmt(pack.chips)} chip`);
  }

  function closeAll() {
    ['checkinOvl', 'vaultOvl', 'acctOvl', 'gameOvl'].forEach(id => { $(id).hidden = true; });
    document.querySelectorAll('#ltabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === 'hub'));
  }
  function openOvl(id, tabName) {
    closeAll();
    $(id).hidden = false;
    if (tabName) document.querySelectorAll('#ltabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tabName));
    if (id === 'vaultOvl') paintVaultModal();
    if (id === 'checkinOvl') paintCheckin();
    if (id === 'acctOvl' && !loggedIn()) renderGisBtn();
  }
  function openGameInfo(gid) {
    const g = C.gameById(gid); if (!g) return;
    $('gmHero').style.setProperty('--hero', `url(${ART[g.id] || '../img/bg-lobby.webp'})`);
    $('gmTitle').textContent = g.name;
    $('gmSub').textContent = g.sub;
    $('gmDesc').textContent = g.desc;
    $('gmMeta').innerHTML = 'Trạng thái: <b>Sắp mở</b> · Phần thưởng: <b>Vàng chung toàn Plaza</b> (mang sang đổi Chip Poker hoặc mua trang trí).';
    openOvl('gameOvl', 'hub');
  }
  function openEvents() {
    $('gmHero').style.setProperty('--hero', 'url(../img/bg-lobby.webp)');
    $('gmTitle').textContent = 'Lộ trình LUMA Plaza';
    $('gmSub').textContent = 'Một tài khoản · Một ví Vàng chung';
    $('gmDesc').textContent = 'LUMA POKER là thế giới đầu tiên đã mở cửa. Ba khu kiếm Vàng tiếp theo (Nông trại, Đấu trường, Phiêu lưu) đang được dựng để bạn cày Vàng tự do rồi mang về đổi Chip hoặc mua trang trí.';
    $('gmMeta').innerHTML = 'Hạn mức đồng bộ offline máy chủ hiện tại: <b>100M chip/ngày</b> &amp; <b>1.000 vàng/ngày</b>.';
    openOvl('gameOvl', 'events');
  }

  // ---------- sự kiện ----------
  $('evBan').onclick = $('evCheck').onclick = () => openOvl('checkinOvl', 'checkin');
  $('ciGo').onclick = doCheckin;
  $('btnGold').onclick = $('btnChip').onclick = $('evVault').onclick = () => openOvl('vaultOvl', 'vault');
  $('btnAcct').onclick = $('lMe').onclick = $('lWho').onclick = () => openOvl('acctOvl', 'acct');
  $('btnSyncNow').onclick = () => loggedIn() ? syncWallet(true) : openOvl('acctOvl', 'acct');
  $('evEvent').onclick = openEvents;
  $('acctSync').onclick = () => syncWallet(true);
  $('acctLogout').onclick = () => {
    try { window.google && google.accounts && google.accounts.id.disableAutoSelect(); } catch (e) {}
    acct = null; saveAcct(); paint();
    toast('Đã đăng xuất khỏi LUMA Plaza.');
  };
  if ($('acctDel')) $('acctDel').onclick = async () => {
    const b = $('acctDel');
    if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = 'Bấm lần nữa để xóa vĩnh viễn dữ liệu trên máy chủ'; setTimeout(() => { if (b.dataset.armed) { b.dataset.armed = ''; b.textContent = 'Xóa dữ liệu đã lưu trên máy chủ'; } }, 4000); return; }
    try {
      const r = await api('DELETE', '/save');
      if (r.ok) { acct = null; saveAcct(); paint(); toast('Đã xóa dữ liệu trên máy chủ và đăng xuất.'); }
      else toast('Chưa xóa được, thử lại sau.');
    } catch (e) { toast('Chưa xóa được, thử lại sau.'); }
  };
  document.querySelectorAll('[data-close]').forEach(b => { b.onclick = closeAll; });
  document.querySelectorAll('.ovl').forEach(o => { o.onclick = e => { if (e.target === o) closeAll(); }; });
  document.querySelectorAll('#ltabs button').forEach(b => {
    b.onclick = () => {
      const t = b.dataset.tab;
      if (t === 'vault') openOvl('vaultOvl', 'vault');
      else if (t === 'checkin') openOvl('checkinOvl', 'checkin');
      else if (t === 'events') openEvents();
      else if (t === 'acct') openOvl('acctOvl', 'acct');
      else closeAll();
    };
  });

  if ('serviceWorker' in navigator && !isLocal) navigator.serviceWorker.register('sw.js').catch(() => {});
  paint();
  dragScroll($('zones'), 'x');
  dragScroll($('pgHome'), 'y');
  if (loggedIn()) syncWallet(false);
  // Vén màn mượt nếu vừa từ game con (LUMA POKER) quay về Đại lộ LUMA Plaza
  if (document.documentElement.classList.contains('from-game')) {
    try { sessionStorage.removeItem('lpPortal'); } catch (e) {}
    const stg = $('stage'), pt = $('portal');
    setTimeout(() => {
      if (stg) stg.classList.add('enter-from-game');
      if (pt) { pt.classList.add('out'); document.documentElement.classList.remove('from-game'); }
      setTimeout(() => { if (pt) pt.classList.remove('out'); if (stg) stg.classList.remove('enter-from-game'); }, 480);
    }, 140);
  }
})();
