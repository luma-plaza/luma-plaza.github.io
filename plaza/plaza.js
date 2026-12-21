/* LUMA PLAZA — trình điều khiển sảnh siêu game + tài khoản Google + đồng bộ ví VAULT */
(function () {
  'use strict';
  const C = window.PLAZA_CORE;
  const $ = id => document.getElementById(id);
  const K_STATE = 'lpPlazaState', K_ACCT = 'lpPlazaAcct';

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
  const saveAcct = () => acct ? ls.set(K_ACCT, JSON.stringify(acct)) : ls.del(K_ACCT);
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

  // ---------- giao diện ----------
  const ICON = { poker: 'ic-spade', farm: 'ic-farm', arena: 'ic-arena', adventure: 'ic-adv' };

  function paintGames() {
    const poker = C.gameById('poker');
    $('featured').innerHTML = `<article class="featCard">
      <div class="fcTop">
        <div class="fcBrand">
          <div class="fcIcon"><svg><use href="#${ICON.poker}"/></svg></div>
          <div><h3>${esc(poker.name)}</h3><small>${esc(poker.sub)}</small></div>
        </div>
        <span class="badge">${esc(poker.badge)}</span>
      </div>
      <p class="fcDesc">${esc(poker.desc)}</p>
      <div class="fcFoot">
        <span class="fcCur"><i class="chipI"></i>Đang có <b>${C.fmt(st.chips)}</b> chip</span>
        <button class="gold fcGo" id="btnPlayPoker">Vào bàn ngay</button>
      </div>
    </article>`;
    $('btnPlayPoker').onclick = () => {
      const url = C.resolveUrl(poker, isLocal);
      if (url) location.href = url;
    };

    const others = C.GAMES.filter(g => g.id !== 'poker');
    $('gameGrid').innerHTML = others.map(g => `<button class="gCard" data-gid="${g.id}" data-ac="${g.accent}">
      <div class="gIco"><svg><use href="#${ICON[g.id] || 'ic-adv'}"/></svg></div>
      <div><b>${esc(g.name)}</b><small>${esc(g.badge)}</small></div>
    </button>`).join('');
    $('gameGrid').querySelectorAll('[data-gid]').forEach(b => {
      b.onclick = () => openGameInfo(b.dataset.gid);
    });
  }

  function paintCheckin() {
    const done = st.checkin && st.checkin.day === today();
    const nextIdx = st.checkin && st.checkin.streak ? (st.checkin.streak % C.CHECKIN_GOLD.length) : 0;
    const nextGold = C.CHECKIN_GOLD[nextIdx];
    $('ckTitle').textContent = done ? `Đã điểm danh ngày ${st.checkin.streak}` : 'Quà Vàng hằng ngày';
    $('ckSub').textContent = done ? `Quay lại ngày mai để nhận +${nextGold} vàng` : `Hôm nay: +${nextGold} vàng dùng chung cả Plaza`;
    $('btnCheckin').disabled = !!done;
    $('btnCheckin').textContent = done ? 'Đã nhận' : `+${nextGold} Vàng`;
  }

  function paintVaultModal() {
    $('mGold').textContent = C.fmt(st.gold);
    $('mChips').textContent = C.fmt(st.chips);
    $('exList').innerHTML = C.EXCHANGE.map(x => `<button class="exBtn${st.gold >= x.gold ? '' : ' poor'}" data-ex="${x.id}">
      <span><i class="goldI"></i>${x.gold}</span><em>→</em><b><i class="chipI"></i>${C.fmt(x.chips)}</b>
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
    $('acctBadge').textContent = on ? (acct.email || acct.name || 'Đã đăng nhập Google') : 'Chưa đăng nhập Google';
    $('syncTag').textContent = on ? 'Ví máy chủ · VAULT' : 'Ví máy · khách';
    $('vaultInfo').textContent = on
      ? `Đã nối tài khoản ${acct.email || 'Google'}. Số dư Vàng và Chip dùng chung trực tiếp với LUMA POKER.`
      : 'Đăng nhập Google để đồng bộ Vàng và Chip trên máy chủ giữa LUMA Plaza và LUMA POKER.';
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
    if ($('vaultModal').classList.contains('on')) paintVaultModal();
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

  function openModal(id) {
    document.querySelectorAll('.modal').forEach(m => m.classList.remove('on'));
    $(id).classList.add('on');
    if (id === 'vaultModal') paintVaultModal();
    if (id === 'acctModal' && !loggedIn()) renderGisBtn();
  }
  function closeModal(id) { $(id).classList.remove('on'); }
  function openGameInfo(gid) {
    const g = C.gameById(gid); if (!g) return;
    $('gmTitle').textContent = g.name;
    $('gmSub').textContent = g.sub;
    $('gmDesc').textContent = g.desc;
    $('gmMeta').innerHTML = g.earnGold
      ? 'Trạng thái: <b>Sắp mở</b> · Phần thưởng: <b>Vàng chung toàn Plaza</b> (mang sang đổi Chip Poker hoặc mua trang trí).'
      : 'Trạng thái: <b>Đang mở</b>';
    openModal('gameModal');
  }

  // ---------- sự kiện ----------
  $('btnCheckin').onclick = async () => {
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
  };
  $('btnGold').onclick = $('btnOpenVault').onclick = () => openModal('vaultModal');
  $('btnChip').onclick = () => openModal('vaultModal');
  $('btnAcct').onclick = $('btnOpenAcct').onclick = () => openModal('acctModal');
  $('btnSyncNow').onclick = () => loggedIn() ? syncWallet(true) : openModal('acctModal');
  $('acctSync').onclick = () => syncWallet(true);
  $('acctLogout').onclick = () => {
    try { window.google && google.accounts && google.accounts.id.disableAutoSelect(); } catch (e) {}
    acct = null; saveAcct(); paint();
    toast('Đã đăng xuất khỏi LUMA Plaza.');
  };
  document.querySelectorAll('[data-close]').forEach(b => { b.onclick = () => closeModal(b.dataset.close); });
  document.querySelectorAll('.modal').forEach(m => { m.onclick = e => { if (e.target === m) m.classList.remove('on'); }; });
  document.querySelectorAll('.tabs button').forEach(b => {
    b.onclick = () => {
      document.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === b));
      const t = b.dataset.tab;
      if (t === 'vault') openModal('vaultModal');
      else if (t === 'acct') openModal('acctModal');
      else document.querySelectorAll('.modal').forEach(m => m.classList.remove('on'));
    };
  });

  if ('serviceWorker' in navigator && !isLocal) navigator.serviceWorker.register('sw.js').catch(() => {});
  paint();
  if (loggedIn()) syncWallet(false);
})();
