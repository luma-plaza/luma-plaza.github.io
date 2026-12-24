/* LUMA PLAZA — trung tâm siêu game: sảnh 450×900, tài khoản Google, ví VAULT, Bạn bè (/p), Cài đặt chung (lpPrefs), Góp ý (/feedback), Ghi công */
(function () {
  'use strict';
  const C = window.PLAZA_CORE;
  const $ = id => document.getElementById(id);
  /* Chế độ nhúng (?embed=1): sảnh 3D đặt trang này trong khung trong suốt phía trên phòng 3D; chỉ hiện các bảng (Kho Vàng, Điểm danh, Bạn bè, Cài đặt, Hồ sơ, Sự kiện, Góp ý, Ghi công),
     nhận lệnh mở qua postMessage {lp:'open', id}, báo {lp:'closed'} khi đóng hết, {lp:'nav', url} khi cần chuyển trang (vào game từ bảng Bạn bè...). */
  const EMBED = /[?&]embed=1/.test(location.search);
  const LQ = window.LumaQuests, GD = window.LumaGuide;
  const EMBED_SILENT = false;
  if (!EMBED && window.LumaSound) LumaSound.music('audio/bgm-plaza.m4a');   // nhạc sảnh (2D); Sảnh 3D tự phát nhạc ở trang của nó
  if (EMBED) document.documentElement.classList.add('embed');
  if (/[?&]game=1/.test(location.search)) document.documentElement.classList.add('trongGame');   // bảng mở trên game (kit/bang.js)
  const toParent = m => { try { parent.postMessage(Object.assign({ lp: 1 }, m), location.origin); } catch (e) {} };
  const go = url => { if (EMBED) toParent({ nav: new URL(url, location.href).href, mo: layMo() }); else if (window.LumaScene) LumaScene.go(url); else location.href = url; };
  // ngón tay vừa chạm thẻ game: vẽ sẵn lớp phủ chuyển cảnh, nhả tay là chạy ngay (kit/scene.js)
  if (!EMBED) document.addEventListener('pointerdown', e => { const t = e.target.closest && e.target.closest('.pHero,.phGo'), b = t && (t.matches('.phGo') ? t : t.querySelector('.phGo')), g = b && { btnPlayPoker: 'poker', btnPlayReef: 'fish', btnPlayBlocks: 'blocks', btnPlaySwim: 'swim', btnPlayBonbon: 'bonbon', btnPlaySlice: 'slice' }[b.id]; if (g && window.LumaScene) LumaScene.prep(g + '/index.html'); }, true);
  const K_STATE = 'lpPlazaState', K_ACCT = 'lpPlazaAcct', K_PREFS = 'lpPrefs', K_ME = 'lpMe', K_SW = 'lpSharedWallet';

  // Thu phóng khung 450×900 vừa màn hình (y hệt LUMA POKER)
  // Khung điện thoại dọc do kit/phone.js đặt (--k, --sh): rộng 450, cao theo màn

  // Kéo chuột như vuốt điện thoại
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
  const lsJ = k => { try { return JSON.parse(ls.get(k) || 'null'); } catch (e) { return null; } };
  function loadState() {
    return Object.assign(C.freshState(), lsJ(K_STATE) || {});
  }
  function loadAcct() {
    const a = lsJ(K_ACCT) || lsJ('lpAcct');
    return a && a.token && a.exp > Date.now() ? a : null;
  }

  // Cài đặt chung toàn Plaza (dùng chung khóa lpPrefs với LUMA POKER)
  const prefs = Object.assign({ sfx: true, music: true, hap: true, calm: false, mvol: .8, svol: .9 }, lsJ(K_PREFS) || {});
  const savePrefs = () => { ls.set(K_PREFS, JSON.stringify(prefs)); document.body.classList.toggle('calm', !!prefs.calm); };
  document.body.classList.toggle('calm', !!prefs.calm);

  let st = loadState();
  let acct = loadAcct();
  let gisReady = false, syncing = false, toastT = 0;

  // ---------- ví chung toàn Plaza (lpSharedWallet) — luôn trùng tuyệt đối với LUMA POKER ----------
  const readSW = () => {
    const o = lsJ(K_SW);
    return o && typeof o.chips === 'number' && typeof o.gold === 'number' ? o : null;
  };
  function readPokerLegacy() {
    try {
      const packed = lsJ('lpWallet');
      const d = packed && typeof packed.d === 'string' ? JSON.parse(packed.d) : null;
      if (!d || typeof d.chips !== 'number') return null;
      let seat = 0;
      const s = lsJ('lpSeat');
      if (s && s.chips > 0) seat = Math.floor(s.chips);
      return { chips: Math.max(0, Math.floor(d.chips) + seat), gold: Math.max(0, Math.floor(d.gold || 0)) };
    } catch (e) { return null; }
  }
  function writeSW(src) {
    const now = Date.now();
    st.walletAt = now;
    ls.set(K_SW, JSON.stringify({
      chips: Math.max(0, Math.floor(st.chips || 0)),
      gold: Math.max(0, Math.floor(st.gold || 0)),
      updatedAt: now,
      source: src || 'plaza'
    }));
  }
  function syncSharedWallet() {
    const sw = readSW();
    if (sw) {
      if ((sw.updatedAt || 0) >= (st.walletAt || 0) && (st.chips !== Math.floor(sw.chips) || st.gold !== Math.floor(sw.gold) || (sw.updatedAt || 0) > (st.walletAt || 0))) {
        st.chips = Math.max(0, Math.floor(sw.chips));
        st.gold = Math.max(0, Math.floor(sw.gold));
        st.walletAt = sw.updatedAt || Date.now();
        ls.set(K_STATE, JSON.stringify(st));
        return true;
      }
      return false;
    }
    const pk = readPokerLegacy();
    if (pk && !(st.syncedAt > 0)) {
      if (pk.chips !== 20000 || st.chips === 20000) st.chips = pk.chips;
      st.gold = Math.max(st.gold || 0, pk.gold);
    }
    writeSW('plaza');
    ls.set(K_STATE, JSON.stringify(st));
    return true;
  }
  syncSharedWallet();

  const saveSt = () => { writeSW('plaza'); ls.set(K_STATE, JSON.stringify(st)); };
  // Vàng đã đổi từ Chip hôm nay (ngày UTC như máy chủ), dùng chung khóa với bảng Vàng trong Card (poker/game/vang.js)
  const K_SOLD = 'lpDoiChip', utc = () => new Date().toISOString().slice(0, 10);
  const sold = () => { const o = lsJ(K_SOLD); return o && o.day === utc() ? Math.max(0, o.n | 0) : 0; };
  const soldSet = (n, day) => { if (!day || day === utc()) ls.set(K_SOLD, JSON.stringify({ day: utc(), n: Math.max(sold(), n) })); };
  function applyServerVault(data) {
    if (data && data.cap && typeof data.cap.sellLeft === 'number') soldSet(C.SELL_DAY - data.cap.sellLeft, data.cap.day);
    C.applyVault(st, data); LumaShop.nhanSo(data);
    ls.set('lpSrvW', JSON.stringify({ chips: st.chips, gold: st.gold }));
  }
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
  async function copyText(t, label) {
    try { await navigator.clipboard.writeText(t); toast('Đã chép ' + (label || t)); }
    catch (e) { prompt('Chép mã:', t); }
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
      // Vàng/Chip kiếm hoặc tiêu ở game con chưa lên máy chủ: gửi phần chênh so với lần khớp trước (lpSrvW) chứ không lấy số máy chủ đè lên
      syncSharedWallet();
      const b = lsJ('lpSrvW'), snap = { chips: st.chips, gold: st.gold };
      const lech = b && typeof b.chips === 'number' && typeof b.gold === 'number' && (b.chips !== snap.chips || b.gold !== snap.gold);
      const r = lech ? await api('POST', '/wallet', { op: 'sync', dChips: snap.chips - b.chips, dGold: snap.gold - b.gold }) : await api('GET', '/wallet');
      if (!r.ok) { if (loud) toast('Không tải được ví từ máy chủ.'); return false; }
      if (!r.data.seeded) {
        const s = await api('POST', '/wallet', { op: 'sync', seedChips: st.chips, seedGold: st.gold });
        if (s.ok) applyServerVault(s.data);
      } else {
        syncSharedWallet();                                       // vừa kiếm thêm trong lúc chờ máy chủ: giữ lại, lần sau gửi
        const dc = st.chips - snap.chips, dg = st.gold - snap.gold;
        applyServerVault(r.data);
        st.chips = Math.max(0, st.chips + dc); st.gold = Math.max(0, st.gold + dg);
      }
      saveSt(); paint();
      if (loud) toast('Đã đồng bộ ví với máy chủ.');
      return true;
    } catch (e) {
      if (loud && e.message !== '401') toast('Chưa nối được máy chủ.');
      return false;
    } finally { syncing = false; }
  }

  LumaShop.init({ ls, st: () => st, saveSt, paint: () => paint(), loggedIn, api, applyServerVault, syncWallet, toast, esc, fmt: C.fmt, anh: () => avatarUrl(heroArt()), ten: () => heroName(), today: () => today(), embed: EMBED, hoSo: () => frPoll(false), mo: () => openOvl('shopOvl', 'hub') });
  async function doLogin(idToken) {
    const r = await api('POST', '/auth', { idToken });
    if (!r.ok || !r.data.token) throw new Error('auth');
    const p = jwt(idToken);
    acct = { token: r.data.token, exp: r.data.exp, email: p.email || '', name: p.name || p.given_name || '' };
    saveAcct();
    if (ls.get('lpSrvWho') !== acct.email) ls.del('lpSrvW');       // tài khoản khác: mốc khớp ví cũ không dùng được
    ls.set('lpSrvWho', acct.email);
    await syncWallet(false);
    paint(); LumaShop.luuMay();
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
    if (LumaTuoi.chanGg(box, renderGisBtn)) return;                  // chưa hỏi tuổi hoặc dưới 13: chưa tải gì của Google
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
    google.accounts.id.renderButton(box, { theme: 'filled_black', size: 'large', shape: 'pill', text: 'signin_with', locale: (window.LpLang && LpLang.isEn) ? 'en' : 'vi', width: 260 });
  }

  // ---------- Bạn bè chung LUMA Plaza (POST /p, dùng chung lpMe với LUMA POKER) ----------
  let frMe = lsJ(K_ME), frData = null, helloInFlight = null;
  const fmtCode = c => c ? c.slice(0, 4) + ' ' + c.slice(4) : '…';
  function genKey() { const a = new Uint8Array(24); crypto.getRandomValues(a); return [...a].map(b => b.toString(16).padStart(2, '0')).join(''); }
  // ---------- hồ sơ người chơi chung (1 hồ sơ cho cả Plaza và mọi game con: lpName, lpAvatar, lpPhoto) ----------
  const AVATARS = ['p1', 'p2', 'p3', 'p4', 'linh', 'mai', 'tuan', 'khang', 'vy', 'long', 'hung', 'ba'];
  const heroName = () => ls.get('lpName') || (acct && acct.name) || 'Bạn';
  const heroArt = () => ls.get('lpAvatar') || 'p1';
  function avatarUrl(art) {
    if (art === 'photo') { const ph = ls.get('lpPhoto'); if (ph) return ph; }
    const d = LumaDeo.anh(art); if (d) return d.replace(/^.*\/img\//, 'img/');
    return 'img/av-' + (AVATARS.includes(art) || art === 'phu' || art === 'bin' ? art : 'p1') + '.webp';
  }
  function pokerStats() {
    try {
      const packed = JSON.parse(ls.get('lpWallet') || 'null');
      const d = packed && typeof packed.d === 'string' ? JSON.parse(packed.d) : null;
      const hands = (d && d.stats && d.stats.hand) || 0;
      const lv = Math.max(1, Math.floor(Math.sqrt(hands / 3)) + 1);
      return { hands, lv, chips: st.chips };
    } catch (e) { return { hands: 0, lv: 1, chips: st.chips }; }
  }
  function plazaProgress() {
    return Object.assign(LumaQuests.level(localStorage), { pk: pokerStats() });      // điểm từ mọi game, công thức ở kit/quests.js
  }
  const dayInt = () => parseInt(today().replace(/-/g, ''), 10);
  const tuanInt = () => { const d = new Date(today() + 'T00:00:00Z'); return parseInt(new Date(d - (d.getUTCDay() + 6) % 7 * 864e5).toISOString().slice(0, 10).replace(/-/g, ''), 10); };      // thứ Hai của tuần này
  // ---------- Bảng điểm (#boardOvl): bạn bè và mình, thiết kế ở docs/superpowers/specs/2026-12-23-bang-diem-design.md ----------
  const BOARDS = {
    poker: ['Card', 'card', [['rk', 'Rank'], ['pc', 'Chip'], ['pw', 'Pot thắng'], ['ph', 'Số ván']]],
    blocks: ['Blocks', 'blocks', [['bb', 'Kỷ lục'], ['bd', 'Hôm nay'], ['bs', 'Sprint'], ['bu', 'Ultra']]],
    swim: ['Swim', 'swim', [['sb', 'Kỷ lục'], ['sd', 'Hôm nay'], ['nr', 'Nước rút'], ['sn', 'Săn ngọc'], ['sh', 'Hành trình']]],
    bonbon: ['Bonbon', 'bonbon', [['hd', 'Hôm nay'], ['ht', 'Tiệm tuần'], ['gv', 'Giờ vàng'], ['hs', 'Hầm'], ['dt', 'Đấu bếp']]],
    slice: ['Slice', 'slice', [['lb', 'Kỷ lục'], ['ld', 'Hôm nay'], ['lg', '60 giây'], ['lw', 'Đợt xa nhất']]],
    roe: ['Roe', 'roe', [['rb', 'Kỷ lục'], ['rd', 'Hôm nay'], ['ro', 'Giải đố']]],
    reef: ['Reef', 'reef', [['rl', 'Cấp trại'], ['rs', 'Cá đã bán']]]
  }, NGAY = { bd: 'by', sd: 'sy', hd: 'hy', ht: 'hw', rd: 'ry', ld: 'ly' },        // bảng theo ngày: khóa giữ ngày của điểm đó
    GIO = ['bs', 'nr'], NGUOC = ['bs', 'nr', 'rk'];             // tính bằng thời gian; số nhỏ hơn là hạng cao hơn
  const gameCua = k => Object.keys(BOARDS).find(g => BOARDS[g][2].some(m => m[0] === k));
  let frBoard = ls.get('lpBangDiem'), lbHtml = {}; if (!gameCua(frBoard)) frBoard = 'rk';
  function chonBang(k) { frBoard = k; ls.set('lpBangDiem', k); paintBoard(); const L = $('lbList'); L.scrollTop = 0; L.classList.remove('vao'); void L.offsetWidth; L.classList.add('vao'); }
  // chỉ vẽ lại phần đã đổi: bảng tự làm mới mỗi 30 giây không được nuốt cú chạm
  function veLb(id, html) { if (lbHtml[id] === html) return false; lbHtml[id] = html; $(id).innerHTML = html; return true; }
  function paintBoard() {
    const friends = (!frOff() && frData && frData.friends) || [], game = gameCua(frBoard), nguoc = NGUOC.includes(frBoard), gio = GIO.includes(frBoard), art = heroArt(), s0 = myStats(), deo = LumaDeo.cua();
    const me = Object.assign({}, deo, { name: heroName(), me: 1, av: art, s: s0, rk: s0.ph > 0 ? LumaHuy.cua() : 0 }), ngay = frBoard === 'ht' ? tuanInt() : dayInt();
    const val = p => { const s = p.s || {}; return frBoard === 'rk' ? p.rk | 0 : NGAY[frBoard] && s[NGAY[frBoard]] !== ngay ? 0 : Math.floor(+s[frBoard]) || 0; };
    const rows = [me].concat(friends).map(p => ({ p, v: val(p) })).filter(r => r.v > 0).sort((a, b) => nguoc ? a.v - b.v : b.v - a.v);
    const phut = v => Math.floor(v / 6000) + ':' + String(Math.floor(v / 100) % 60).padStart(2, '0') + '.' + String(v % 100).padStart(2, '0');
    const so = v => gio ? phut(v) : v >= 1e7 ? C.fmt(v) : v.toLocaleString(), fmt = v => frBoard === 'rk' ? 'Rank ' + v : so(v);
    const mat = p => `<span class="av" style="background-image:url(${esc(avatarUrl(p.av === 'photo' && !p.me ? 'p1' : p.av))})">${LumaDeo.vong(p.fr, p.rk || (p.me ? LumaHuy.cua() : 0))}${p.rk ? LumaHuy.html(p.rk, 'nho') : ''}</span>`;
    const ten = p => `<b data-noi18n>${esc(p.name)}</b>`, on = p => p.on || p.room ? '<i class="liveDot on"></i>' : '';
    const nut = p => p.me ? '' : ` role="button" tabindex="0" data-ban="${esc(p.code)}"`;
    const tab = (k, ruot, bat, d, nhan) => `<button class="lbTab${bat ? ' on' : ''}" role="tab" aria-selected="${bat}" data-${d}="${k}"${nhan ? ` aria-label="${nhan}"` : ''}>${ruot}</button>`;
    if (veLb('lbGame', Object.keys(BOARDS).map(g => tab(g, `<img src="img/game-${BOARDS[g][1]}.webp" alt="" draggable="false"><span data-noi18n>${BOARDS[g][0]}</span>`, g === game, 'lg', 'LUMA ' + BOARDS[g][0].toUpperCase())).join('')))
      $('lbGame').querySelectorAll('.lbTab').forEach(b => b.onclick = () => chonBang(BOARDS[b.dataset.lg][2][0][0]));
    if (veLb('lbMuc', BOARDS[game][2].map(([k, n]) => tab(k, n, k === frBoard, 'lb')).join('')))
      $('lbMuc').querySelectorAll('.lbTab').forEach(b => b.onclick = () => chonBang(b.dataset.lb));

    const pod = i => { const r = rows[i]; return r ? `<div class="lbPod p${i + 1}${r.p.me ? ' me' : ''}"${nut(r.p)}><div class="lbNg">${i ? '' : '<u class="lbMien"></u>'}${mat(r.p)}<span class="lbT">${on(r.p)}${ten(r.p)}</span></div><div class="lbMat"><i data-noi18n>${i + 1}</i><em data-noi18n>${fmt(r.v)}</em></div></div>` : `<div class="lbPod trong p${i + 1}"><div class="lbMat"><i data-noi18n>${i + 1}</i></div></div>`; };
    const hang = (r, i) => i < 3 || r.p.me ? '' : `<div class="lbRow"${nut(r.p)}><i class="lbN" data-noi18n>${i + 1}</i>${mat(r.p)}<span class="lbT">${ten(r.p)}${on(r.p)}</span><em data-noi18n>${fmt(r.v)}</em></div>`;
    const vang = friends.length === 0 && (frData || frOff());   // chưa hỏi xong máy chủ thì khoan nói là chưa có bạn
    if (veLb('lbList', `<div class="lbBuc">${[0, 1, 2].map(pod).join('')}</div>${rows.map(hang).join('')}`
      + (rows.length ? '' : '<p class="frEmpty">Chưa ai có kết quả ở mục này. Mở hàng nhé!</p><button class="gold" id="lbGo">Chơi</button>')
      + (vang ? '<p class="frEmpty">Kết bạn để so điểm với nhau.</p><button class="lbMoi" id="lbMoi">Mở Bạn bè</button>' : ''))) {
      if ($('lbMoi')) $('lbMoi').onclick = () => openOvl('friendsOvl', 'friends');
      if ($('lbGo')) $('lbGo').onclick = () => go(GAME_GO[game]);
      $('lbList').querySelectorAll('[data-ban]').forEach(e => { e.onclick = () => moBan(e.dataset.ban); e.onkeydown = k => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); moBan(e.dataset.ban); } }; });
    }
    // hàng của mình ghim ở đáy: hơn kém người liền kề bao nhiêu
    const k = rows.findIndex(r => r.p.me), kia = k > 0 ? rows[k - 1] : rows[1], cach = k >= 0 && kia ? Math.abs(kia.v - rows[k].v) : 0, chu = cach && (frBoard === 'rk' ? cach + ' rank' : so(cach));
    const loi = k < 0 ? 'Bạn chưa có kết quả ở mục này' : !kia ? 'Chưa có bạn nào ở mục này' : !cach ? `Bằng ${esc(kia.p.name)}` : k ? `Kém ${chu} so với ${esc(kia.p.name)}` : `Hơn ${chu} so với ${esc(kia.p.name)}`;
    $('lbMe').hidden = !rows.length;
    if (veLb('lbMe', `<i class="lbN" data-noi18n>${k < 0 ? '–' : k + 1}</i>${mat(me)}<p>${ten(me)}${k < 0 ? '' : `<em data-noi18n>${fmt(rows[k].v)}</em>`}<small>${loi}</small></p><button class="lbVao" id="lbVao" aria-label="Vào chơi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg></button>`))
      $('lbVao').onclick = () => go(GAME_GO[gameCua(frBoard)]);
  }
  // mở thẻ của một người bạn từ Bảng điểm; Back quay lại đúng mục đang xem
  function moBan(c) { if (!frOf(c)) return; const t = nay(); hienO('friendsOvl', 'friends'); frChat = ''; frView = c; paintFriendsList(); nhoLai(t); }
  // thống kê công khai gửi kèm hồ sơ: tính ở kit/friends-live.js để mọi game gửi được, không đợi về sảnh
  const myStats = () => { const s = window.LumaFriendsLive ? LumaFriendsLive.stats() : {}; if (!readSW()) s.pc = pokerStats().chips || 0; return s; };
  function myProf() { const p = plazaProgress(), art = heroArt(); return Object.assign({ name: heroName() === 'Bạn' ? 'Khách ' + (ls.get('lpKhach') || (k => (ls.set('lpKhach', k), k))(String(1000 + Math.floor(Math.random() * 9000)))) : heroName(), lv: p.lv, av: AVATARS.includes(art) || LumaDeo.anh(art) ? art : 'p1', s: myStats() }, DEO0, LumaDeo.cua()); }
  const DEO0 = { fr: '', cd: '', tt: '' };                     // gửi đủ ba mã để máy chủ biết món nào vừa tháo

  const frOff = () => ls.get('lpFrOff') === '1';               // đã xóa hồ sơ bạn bè: không tự tạo lại (kit/friends-live.js forget)
  async function frCall(a, body) {
    if (frOff()) { frMe = frData = null; return null; }
    if (LumaTuoi.tre()) { frData = null; paintFriendsBadge(); return null; }      // dưới 13: không bạn bè, không nhắn tin
    const luu = lsJ(K_ME); if (luu && luu.k) frMe = luu;   // tab khác vừa đổi mã
    if (!frMe) { frMe = { k: genKey() }; ls.set(K_ME, JSON.stringify(frMe)); }
    const b = Object.assign({ a, c: frMe.c, k: frMe.k, g: 'plaza', gs: '' }, body || {});
    if (a !== 'hello' && !frMe.c) return null;
    if (a === 'hello' && !frMe.c && helloInFlight) return helloInFlight;
    const run = async () => {
      let r = null;
      try {
        const x = await fetch(apiBase() + '/p', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
        r = await x.json();
      } catch (e) { return null; }
      if (r && r.gone && a !== 'hello') { delete frMe.c; ls.set(K_ME, JSON.stringify(frMe)); return frCall('hello', Object.assign({ room: null }, myProf())); }
      if (r && r.code) {
        if (frMe.c !== r.code) { frMe.c = r.code; ls.set(K_ME, JSON.stringify(frMe)); }
        if (r.qua || r.doiTen || r.thu) nhanQuanTri(r);
        frData = r; if (LQ && Array.isArray(r.friends)) LQ.friends(localStorage, r.friends.length); paintFriendsBadge();
        if (!$('friendsOvl').hidden) paintFriendsList();
        if (!$('boardOvl').hidden) paintBoard();
      }
      return r;
    };
    if (a === 'hello' && !frMe.c) {
      helloInFlight = run().finally(() => { helloInFlight = null; });
      return helloInFlight;
    }
    return run();
  }
  function congQua(g) { st.gold = (st.gold || 0) + g; saveSt(); paint(); syncGoldDelta(g); }
  // thư trả lời góp ý: mỗi lần hiện một thư ở sảnh, bấm nút mới ghi đã đọc và cộng Vàng kèm. Đang ở trong game thì để dành (LumaThu chỉ có ở sảnh)
  let thuMo = false;
  function nhanThu(ds) {
    let W = window; try { if (EMBED) W = window.top; } catch (e) {} if (thuMo || !W.LumaThu) return;
    const da = lsJ('lpQua') || [], q = ds.find(x => x.i && !da.includes(x.i)); if (!q) { frCall('thuok', { ids: ds.map(x => x.i) }); return; }
    thuMo = W.LumaThu.show(q, () => {
      thuMo = false; const da = lsJ('lpQua') || [];
      if (!da.includes(q.i)) { ls.set('lpQua', JSON.stringify(da.concat(q.i).slice(-60))); if (q.g > 0) { syncSharedWallet(); congQua(Math.floor(q.g)); if (W.LumaReward) W.LumaReward.show({ title: 'Quà từ LUMA Lab', name: 'Cảm ơn góp ý của bạn', gold: q.g }); } }
      frCall('thuok', { ids: [q.i] });
    });
  }
  // quà và tên do người quản trị đặt (server/src/admin.js). Ghi mã quà đã nhận trước khi cộng: hai tab cùng mở, hay rớt mạng lúc báo lại, cũng chỉ cộng một lần
  function nhanQuanTri(r) {
    const d = r.doiTen; if (d && heroName().replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 18) === d.cu) { ls.set('lpName', d.n); paint(); toast('Tên của bạn đã được quản trị viên đổi.'); }
    if (document.hidden) return; if (r.thu) nhanThu(r.thu); if (!r.qua) return;
    const da = lsJ('lpQua') || [], moi = r.qua.filter(q => q.i && !da.includes(q.i) && q.g > 0);          // không có mã thì không cộng: không nhớ được là đã nhận, sẽ cộng mãi
    if (moi.length) {
      ls.set('lpQua', JSON.stringify(da.concat(moi.map(q => q.i)).slice(-60))); syncSharedWallet();
      congQua(moi.reduce((a, q) => a + Math.floor(q.g), 0));
      let W = window; try { if (EMBED && window.top.LumaReward) W = window.top; } catch (e) {}
      moi.forEach(q => W.LumaReward && W.LumaReward.show({ title: 'Quà từ LUMA Lab', name: q.x || 'Tặng bạn', gold: q.g }));
    }
    frCall('quaok', { ids: r.qua.map(q => q.i) });
  }
  let frSig = '', frView = ''; // frView: mã bạn đang xem thẻ chi tiết ('' = xem danh sách)
  async function frPoll(full) {
    if (document.hidden) return null;
    if (!frMe || !frMe.c) { const r = await frCall('hello', Object.assign({ room: null }, myProf())); if (!full || !r || r.err) return r; }
    const sig = JSON.stringify(myProf()); // hồ sơ (tên, ảnh, cấp, thống kê) đổi thì báo lại máy chủ để bạn bè thấy
    if (sig !== frSig) { frSig = sig; await frCall('hello', Object.assign({ room: null }, JSON.parse(sig))); }
    const r = await frCall('me', { full: 1, room: null });
    if (r && r.friends && FL && !EMBED) FL.feed(r.friends, $('friendsOvl').hidden ? '' : frChat);
    return r;
  }
  // thông báo bạn lên/xuống mạng, tin nhắn mới, đầu phiên đang có ai online: kit/friends-live.js (trong Sảnh 3D thì trang 3D tự báo)
  const FL = window.LumaFriendsLive;
  if (FL) { FL.api.chat = c => openFriendChat(c); FL.api.all = () => openOvl('friendsOvl', 'friends'); }
  const eye = '<svg class="lpic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const moiBan = '<svg class="lpic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="8" r="3.5"/><path d="M3.5 20a6.5 6.5 0 0 1 13 0M19 8v6M16 11h6"/></svg>';
  const co = '<svg class="lpic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V4M6 5h11l-2.500 4L17 13H6"/></svg>';
  const watchBtn = f => f.w ? `<button class="frEye" data-a="watch" aria-label="Vào xem" title="Vào xem">${eye}</button>` : '';
  // ---- nhắn tin: màn chat ở plaza/nhan-tin.js; đường báo tin dùng chung của trang ngoài cùng (Sảnh 3D, game) khi đang nhúng ----
  let frChat = '';
  const TOPFL = (() => { try { return EMBED && window.top.LumaFriendsLive || FL; } catch (e) { return FL; } })();
  const frOf = c => ((frData && frData.friends) || []).find(x => x.code === c);
  LumaDM.init({ deo: LumaDeo, host: $('friendsOvl'), call: frCall, live: TOPFL, toast, avatar: a => avatarUrl(a === 'photo' ? 'p1' : a),
    doing: f => f.room || f.on ? FL.doing(f) : f.seen ? ago(f.seen) : 'Ngoại tuyến',
    back: () => lui(), profile: c => { const t = nay(); frChat = ''; frView = c; paintFriendsList(); nhoLai(t); }, watch: f => FL.watch(f), play: g => { if (GAME_GO[g]) go(GAME_GO[g]); } });
  function frHear(m) {                                         // tin tới: cập nhật số chưa đọc và dòng tin cuối ngay, không chờ lần hỏi sau
    if (m.t === 'rmf' || m.t === 'qt') return void frPoll(true);
    const f = frOf(m.c); if (!f || (m.t !== 'dm' && m.t !== 'mr')) return;
    if (m.t === 'mr') f.u = 0; else { f.lm = m.m.x; f.lt = m.m.t; f.lo = m.m.o; if (!m.m.o) f.u = frChat === m.c ? 0 : m.u; }
    paint(); if (!$('friendsOvl').hidden && !frView && !frChat) paintFriendsList();
  }
  TOPFL.on(frHear); addEventListener('pagehide', () => { TOPFL.off(frHear); TOPFL.api.open = ''; });
  async function openFriendChat(code) {
    const t = nay(); hienO('friendsOvl', 'friends'); frView = '';
    if (!await LumaTuoi.hoi({ min: 13 })) return LumaTuoi.tre() ? nhoLai(t) : undefined;
    if (!frOf(code)) await frPoll(true);
    if (!frOf(code)) { nhoLai(t); return toast('Chưa mở được cuộc trò chuyện này.'); }
    frChat = code; paintFriendsList(); nhoLai(t);
  }
  function paintFriendsBadge() {
    const n = frData ? (frData.reqIn || []).length + (frData.inv || []).length + (frData.friends || []).reduce((a, f) => a + (f.u | 0), 0) : 0;
    const el = $('frN');
    if (el) { el.hidden = !n; el.textContent = n; }
  }
  const GAME_PING = [['blocks', 'Blocks'], ['reef', 'Reef'], ['swim', 'Swim'], ['bonbon', 'Bonbon'], ['slice', 'Slice'], ['roe', 'Roe'], ['poker', 'Card']];
  const GAME_NAME2 = { blocks: 'LUMA BLOCKS', reef: 'LUMA REEF', swim: 'LUMA SWIM', bonbon: 'LUMA BONBON', slice: 'LUMA SLICE', roe: 'LUMA ROE', poker: 'LUMA CARD' };
  // thời gian trôi qua: "vừa xong", "5 phút trước", "3 giờ trước", "2 ngày trước"
  const askUnfriend = name => LumaConfirm.ask({ kicker: 'BẠN BÈ', title: 'Hủy kết bạn với ' + name + '?', lines: ['Hai bên sẽ không còn thấy nhau trong danh sách.'], okText: 'HỦY KẾT BẠN', cancelText: 'GIỮ LẠI', giu: true });
  function ago(t) {
    const m = Math.max(0, Math.floor((Date.now() - t) / 60000));
    return m < 1 ? 'vừa xong' : m < 60 ? m + ' phút trước' : m < 1440 ? Math.floor(m / 60) + ' giờ trước' : Math.floor(m / 1440) + ' ngày trước';
  }
  const MODE_LIST = [['b', 1, 'Marathon'], ['b', 2, 'Sprint'], ['b', 4, 'Ultra'], ['b', 8, 'Ngày'], ['b', 16, 'Bot'], ['s', 1, 'Thường'], ['s', 2, 'Ngày']];
  const ACT_TXT = { bb: v => 'Kỷ lục Blocks ' + C.fmt(v), bs: v => 'Sprint kỷ lục ' + Math.floor(v / 6000) + ':' + String(Math.floor(v / 100) % 60).padStart(2, '0'), bu: v => 'Ultra kỷ lục ' + C.fmt(v), sb: v => 'Kỷ lục Swim ' + C.fmt(v), lb: v => 'Kỷ lục Slice ' + C.fmt(v), rl: v => 'Reef lên cấp ' + v, ad: v => 'Đạt ' + v + ' thành tựu', rb: v => 'Kỷ lục ROE ' + C.fmt(v), ph: v => 'Chơi Poker · ' + v + ' ván' };
  const GAME_ACT = { blocks: ['Blocks', 'tetris'], reef: ['Reef', 'fish'], swim: ['Swim', 'fish'], bonbon: ['Bonbon', 'cube'], slice: ['Slice', 'slice'], roe: ['Roe', 'fish'], poker: ['Card', 'spin'] };
  const choi = (n, m) => m < 60 ? `Chơi ${n} · ${m} phút` : `Chơi ${n} · ${Math.floor(m / 60)} giờ ${m % 60} phút`;
  const ACT_IC = { bb: 'tetris', bs: 'clock', bu: 'bolt', sb: 'fish', rb: 'fish', lb: 'slice', rl: 'fish', ad: 'trophy', ph: 'spin' };
  function frActHtml(f) {
    const s = f.s || {}, ic = n => (window.LpIc ? LpIc(n) : '');
    const grp = (g, icn, title, extra) => {
      const chips = MODE_LIST.filter(m => m[0] === g && (((g === 'b' ? s.bm : s.sm) | 0) & m[1])).map(m => `<em>${m[2]}</em>`).join('') + (extra || '');
      return chips ? `<div class="mdRow" title="${title}"><i aria-label="${title}">${ic(icn)}</i>${chips}</div>` : '';
    };
    const co = ds => ds.filter(d => (s[d[0]] | 0) > 0).map(d => `<em>${d[1]}</em>`).join('');       // chế độ đã có thành tích
    const modes = grp('b', 'tetris', 'LUMA BLOCKS') + grp('s', 'fish', 'LUMA SWIM', co([['sh', 'Hành trình'], ['nr', 'Nước rút'], ['sn', 'Săn ngọc']])) +
      grp('n', 'cube', 'LUMA BONBON', co([['hd', 'Ngày'], ['ht', 'Tiệm'], ['gv', 'Giờ vàng'], ['hs', 'Hầm'], ['dt', 'Đấu đầu bếp']])) +
      grp('e', 'fish', 'LUMA ROE', co([['rb', 'Vô tận'], ['ro', 'Giải đố'], ['rd', 'Ngày']])) +
      ((s.ph | 0) > 0 ? `<div class="mdRow" title="LUMA CARD"><i aria-label="LUMA CARD">${ic('spin')}</i><em>${C.fmt(s.ph)} ván</em></div>` : '') +
      ((s.lb | 0) > 0 ? `<div class="mdRow" title="LUMA SLICE"><i aria-label="LUMA SLICE">${ic('slice')}</i><em>Đợt ${s.lw | 0}</em></div>` : '') +
      ((s.rl | 0) > 0 ? `<div class="mdRow" title="LUMA REEF"><i aria-label="LUMA REEF">${ic('cube')}</i><em>Cấp ${s.rl}</em></div>` : '');
    const acts = (f.act || []).filter(a => a.k === 'g' ? GAME_ACT[a.g] : ACT_TXT[a.k]).map(a => `<div class="actRow"><i>${ic(a.k === 'g' ? GAME_ACT[a.g][1] : ACT_IC[a.k] || 'star')}</i><b>${esc(a.k === 'g' ? choi(GAME_ACT[a.g][0], Math.floor(a.v / 60000)) : ACT_TXT[a.k](a.v))}</b><small>${ago(a.t)}</small></div>`).join('');
    return `<div class="dsec"><span>Hoạt động</span></div>
      <div class="frModes">${modes || '<small>Chưa chơi mode nào</small>'}</div>
      ${acts ? `<div class="frActs">${acts}</div>` : '<p class="frEmpty">Chưa có hoạt động gần đây.</p>'}`;
  }
  function paintFriendDetail(code) {
    const L = $('frList'), f = ((frData && frData.friends) || []).find(x => x.code === code);
    if (!f) { frView = ''; return paintFriendsList(); }
    L.classList.add('det');
    const s = f.s, n = k => C.fmt((s && s[k]) || 0), since = f.since ? new Date(f.since).toLocaleDateString('vi-VN') : '';
    const live = f.room || f.on ? `<span data-noi18n>${esc(FL.doing(f))}</span>` : f.seen ? 'Online lần cuối ' + ago(f.seen) : 'Ngoại tuyến';
    const g = (name, txt) => `<div class="pfG"><div class="pfGh"><b>${name}</b></div><small>${txt}</small></div>`;
    const dot = f.room || f.on ? 'on' : '', ic = nm => (window.LpIc ? LpIc(nm) : '');
    const lastSeen = f.on || f.room ? '' : f.seen ? (d => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ' ' + d.getDate() + '/' + (d.getMonth() + 1))(new Date(f.seen)) : '';
    const hasS = !!s;
    const stat = (icn, name, val, sub) => `<div class="stRow"><i>${ic(icn)}</i><b>${name}</b><span>${val}</span>${sub ? `<small>${sub}</small>` : ''}</div>`;
    const cu = L.querySelector('.frDet'), giu = cu && cu.dataset.c === code ? { y: L.scrollTop, mo: [...cu.querySelectorAll('details')].map(d => d.open) } : null;   // tự làm mới thì giữ chỗ đang đọc
    L.innerHTML = `<div class="frDet" data-c="${esc(code)}">
      <button class="frBack" data-a="back" aria-label="Về danh sách bạn">‹</button>
      <div class="frBig${LumaDeo.nen(f.cd).lop}"${LumaDeo.nen(f.cd).kieu}><div class="av" style="background-image:url(${esc(avatarUrl(f.av === 'photo' ? 'p1' : f.av))})">${LumaDeo.vong(f.fr, f.rk)}${f.rk ? LumaHuy.html(f.rk) : ''}</div>
        <b>${esc(f.name)}</b>${LumaDeo.hieu(f.tt)}<small>Cấp ${f.lv | 0}</small>
        <em class="${dot ? 'frOn' : ''}"><i class="liveDot ${dot}"></i>${live}${lastSeen ? `<span class="lsAt"> · ${lastSeen}</span>` : ''}</em></div>
      <div class="frBal">
        <span title="Chip"><i class="chipI"></i><b>${hasS ? n('pc') : '—'}</b></span>
        <span title="Vàng"><i class="goldI"></i><b>${hasS ? n('gd') : '—'}</b></span>
        <span title="Thành tựu">${ic('trophy')}<b>${hasS ? n('ad') + '/' + n('aa') : '—'}</b></span>
      </div>
      <div class="frAct">${f.room ? `<button class="gold" data-a="go" data-r="${esc(f.room.code)}">Vào cùng</button>` : ''}${watchBtn(f)}<button data-a="chat" aria-label="Nhắn tin">${ic('chat')}${f.u ? `<i class="frBadge">${f.u}</i>` : ''}</button></div>
      <div class="frPing"><small>Mời</small>${GAME_PING.map(([k, n]) => `<button data-a="ping" data-g="${k}" data-n="${n}" data-tip="${n}" aria-label="${n}"><img src="img/game-${k === 'poker' ? 'card' : k}.webp" alt=""></button>`).join('')}</div>
      <details class="frAcc" open><summary>${ic('clock')}<b>Hoạt động</b></summary>${frActHtml(f)}</details>
      ${hasS ? `<details class="frAcc"><summary>${ic('tetris')}<b>Thông số từng game</b></summary>
        ${stat('spin', 'LUMA CARD' + (f.rk ? ' · Rank ' + (f.rk | 0) : ''), n('ph') + ' ván', 'thắng ' + n('pw') + ' pot')}
        ${stat('tetris', 'LUMA BLOCKS', C.fmt(s.bb | 0), 'xóa ' + n('bl') + ' dòng')}
        ${stat('fish', 'LUMA SWIM', C.fmt(s.sb | 0), n('sp') + ' ngọc trai')}
        ${stat('cube', 'LUMA REEF', 'Cấp ' + n('rl'), 'bán ' + n('rs') + ' cá')}
        ${stat('cube', 'LUMA BONBON', C.fmt(s.gv | 0), 'Hầm sâu ' + n('hs') + ' m · thắng ' + n('dt') + ' trận Đấu bếp')}
        ${stat('slice', 'LUMA SLICE', C.fmt(s.lb | 0), 'xa nhất đợt ' + n('lw'))}
        ${stat('fish', 'LUMA ROE', C.fmt(s.rb | 0), n('ro') + ' sao Giải đố')}</details>` : '<p class="frEmpty">Bạn này cần mở Plaza bản mới nhất một lần để có thông số.</p>'}
      <details class="frAcc"><summary>${ic('home')}<b>Tài khoản</b></summary>
        <div class="stRow"><b>Mã bạn</b><span>${esc(fmtCode(f.code))}</span></div>
        ${since ? `<div class="stRow"><b>Bạn từ</b><span>${since}</span></div>` : ''}
        <div class="frAct frXau"><button data-a="xau">Báo xấu</button><button data-a="chan">Chặn</button><button data-a="rm">Hủy kết bạn</button></div></details></div>`;
    L.querySelectorAll('button').forEach(b => b.onclick = async () => {
      const a = b.dataset.a;
      if (a === 'back') lui();
      else if (a === 'chat') openFriendChat(code);
      else if (a === 'watch') FL.watch(f);
      else if (a === 'go') launchPoker(b.dataset.r);
      else if (a === 'ping') { b.disabled = true; const r = await frCall('ping', { to: f.code, game: b.dataset.g }); toast(r && r.err ? r.err : `Đã mời ${f.name} chơi ${b.dataset.n}.`); setTimeout(() => { b.disabled = false; }, 2500); }
      else if (a === 'xau' || a === 'chan') { if (await LumaBaoXau[a === 'xau' ? 'banBe' : 'chanLuon']({ call: frCall, toast, code, ten: f.name })) lui(); }
      else if (a === 'rm') { if (!await askUnfriend(f.name)) return; await frCall('remove', { who: code }); lui(); toast('Đã hủy kết bạn.'); }
    });
    if (giu) L.querySelectorAll('details').forEach((d, i) => { if (i in giu.mo) d.open = giu.mo[i]; });
    L.scrollTop = giu ? giu.y : 0;
  }
  function paintFriendsList() {
    const L = $('frList'); if (!L) return;
    $('friendsOvl').classList.toggle('frNo', frOff());
    if (LumaTuoi.chanBan(L, () => { if (!$('friendsOvl').hidden) { paintFriendsList(); frPoll(true); } }, () => { if (!$('friendsOvl').hidden) lui(); })) { frChat = frView = ''; LumaDM.close(); L.classList.remove('det'); $('friendsOvl').classList.add('frNo'); return; }
    if (frOff()) {
      frChat = frView = ''; LumaDM.close(); L.classList.remove('det'); L.innerHTML = '<p class="frEmpty">Bạn đã xóa hồ sơ bạn bè. Tạo hồ sơ mới thì bạn có mã mới và kết bạn lại từ đầu.</p><button class="gold" id="frNew">Tạo hồ sơ mới</button>';
      $('frNew').onclick = async () => { ls.del('lpFrOff'); frMe = null; L.innerHTML = '<p class="frEmpty">Đang tải danh sách bạn bè…</p>'; await frPoll(true); paintFriendsList(); };
      return;
    }
    if (frChat && frOf(frChat)) return LumaDM.open(frOf(frChat));
    frChat = ''; LumaDM.close();
    if (frView && frData) return paintFriendDetail(frView);
    L.classList.remove('det');
    $('frMyCode').textContent = frData ? fmtCode(frData.code) : '…';
    if (!frData) { L.innerHTML = '<p class="frEmpty">Chưa nối được máy chủ bạn bè. Kiểm tra mạng rồi thử lại nhé.</p>'; return; }
    const status = f => f.room || f.on ? `<em class="frOn" data-noi18n>${esc(FL.doing(f))}</em>` : f.seen ? `<em>${ago(f.seen)}</em>` : '<em>Ngoại tuyến</em>';
    const row = (f, btns) => `<div class="frRow${f.u ? ' moi' : ''}${LumaDeo.nen(f.cd).lop}"${LumaDeo.nen(f.cd).kieu} data-c="${esc(f.code)}"><div class="av" style="background-image:url(${esc(avatarUrl(f.av === 'photo' ? 'p1' : f.av))})">${LumaDeo.vong(f.fr, f.rk)}${f.rk ? LumaHuy.html(f.rk, 'nho') : ''}</div><p><b>${esc(f.name)}</b>${LumaDeo.hieu(f.tt)}${f.lt ? '' : `<small>Cấp ${f.lv | 0}</small>`}${f.st || ''}${f.lt ? `<em class="frLast">${f.lo ? '<i>Bạn:</i> ' : ''}<span data-noi18n>${esc(FL.preview(f.lm))}</span></em>` : ''}</p>${f.lt ? `<time data-noi18n>${luc(f.lt)}</time>` : ''}${btns}</div>`;
    const luc = t => { const d = new Date(t); return d.toDateString() === new Date().toDateString() ? d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric' }); };
    const chatBtn = f => `<button class="frMsg" data-a="chat" aria-label="Nhắn tin">${window.LpIc ? LpIc('chat') : ''}${f.u ? `<i class="frBadge" data-noi18n>${f.u}</i>` : ''}</button>`;
    let h = '';
    if ((frData.inv || []).length) {
      h += '<div class="dsec"><span>Lời mời chơi</span></div>' + frData.inv.map(i => {
        const fr = (frData.friends || []).find(x => x.code === i.from);
        return row({ code: i.from, name: i.name, lv: (fr && fr.lv) || 1, rk: fr && fr.rk, fr: fr && fr.fr, cd: fr && fr.cd, tt: fr && fr.tt, av: i.av || (fr && fr.av), st: `<em class="frOn">${i.dc ? 'mời đấu Blocks 1-1' : i.game ? 'mời chơi ' + GAME_NAME2[i.game] : 'mời vào ' + esc(i.room && i.room.rn || 'bàn')}</em>` },
          (i.game ? `<button class="gold" data-a="gogame" data-g="${esc(i.game)}" data-dc="${esc(i.dc || '')}">${i.dc ? 'Vào' : 'Chơi'}</button>` : `<button class="gold" data-a="go" data-r="${esc(i.room && i.room.code || '')}">Vào</button>`) + `<button class="frX" data-a="dis" aria-label="Bỏ qua">×</button>`);
      }).join('');
    }
    if ((frData.reqIn || []).length) {
      h += '<div class="dsec"><span>Lời kết bạn</span></div>' + frData.reqIn.map(r => row(r, `<button class="gold" data-a="ok">Đồng ý</button><button class="frEye" data-a="xau" aria-label="Báo xấu, chặn" data-tip="Báo xấu, chặn">${co}</button><button class="frX" data-a="no" aria-label="Từ chối">×</button>`)).join('');
    }
    const friends = (frData.friends || []).slice().sort((a, b) => (b.u ? 1 : 0) - (a.u ? 1 : 0));   // có tin chưa đọc lên đầu
    h += `<div class="dsec"><span>Bạn bè Plaza</span><small>${friends.length} người</small></div>`;
    h += friends.length
      ? friends.map(f => row(Object.assign({ st: status(f) }, f), (f.room ? `<button class="gold" data-a="go" data-r="${esc(f.room.code)}">Vào cùng</button>` : '') + watchBtn(f) + chatBtn(f))).join('')
      : '<img class="frTrong" src="img/ban-be.webp" alt=""><p class="frEmpty">Chưa có bạn nào. Gửi mã của bạn, hoặc nhập mã của họ ở trên.</p>';
    if ((frData.reqOut || []).length) h += `<p class="frEmpty">Đang chờ ${frData.reqOut.length} người đồng ý.</p>`;
    if (friends.length) h += `<button class="frSee" data-a="nw" aria-pressed="${!frData.nw}">${eye}<span>${frData.nw ? 'Bạn bè không xem được bạn chơi' : 'Bạn bè xem được bạn chơi'}</span><b>${frData.nw ? 'Bật' : 'Tắt'}</b></button>`;
    h += `<button class="frSee" data-a="nk" aria-pressed="${!frData.nk}">${moiBan}<span>${frData.nk ? 'Không nhận lời kết bạn' : 'Đang nhận lời kết bạn'}</span><b>${frData.nk ? 'Bật' : 'Tắt'}</b></button>`;
    if ((frData.chan || []).length) h += '<div class="dsec"><span>Đã chặn</span></div>' + frData.chan.map(c => `<div class="frRow" data-c="${esc(c.code)}"><div class="av" style="background-image:url(${esc(avatarUrl(c.av === 'photo' ? 'p1' : c.av))})"></div><p><b data-noi18n>${esc(c.name)}</b></p><button class="frMo" data-a="mochan">Bỏ chặn</button></div>`).join('');
    h += '<button class="frSee" data-a="bye"><span>Hồ sơ bạn bè trên máy chủ</span><b>Xóa</b></button>';
    L.innerHTML = h;
    L.querySelectorAll('.frRow').forEach(r => r.onclick = e => { // chạm vào hàng (không phải nút) → thẻ chi tiết của bạn
      if (e.target.closest('button') || !friends.some(f => f.code === r.dataset.c)) return;
      const t = nay(); frView = r.dataset.c; paintFriendDetail(frView); nhoLai(t);
    });
    L.querySelectorAll('button').forEach(b => b.onclick = async () => {
      if (b.dataset.a === 'nw') { const r = await frCall('watchset', { on: !!frData.nw }); if (r && r.ok) { frData.nw = r.nw; paintFriendsList(); } else toast('Chưa nối được máy chủ, thử lại nhé.'); return; }
      if (b.dataset.a === 'nk') { const r = await frCall('addset', { on: !!frData.nk }); if (r && r.ok) { frData.nk = r.nk; paintFriendsList(); } else toast('Chưa nối được máy chủ, thử lại nhé.'); return; }
      if (b.dataset.a === 'bye') {
        if (!await LumaConfirm.ask({ kicker: 'BẠN BÈ', title: 'Xóa hồ sơ bạn bè?', lines: ['Mã bạn, danh sách bạn và mọi tin nhắn bị xóa vĩnh viễn, cả ở phía bạn bè.', 'Ví và tiến trình chơi vẫn giữ.'], okText: 'NHẤN GIỮ ĐỂ XÓA', cancelText: 'GIỮ LẠI', giu: true, hold: true })) return;
        const ok = await FL.forget(); if (ok) { frMe = frData = null; paintFriendsBadge(); paintFriendsList(); } toast(ok ? 'Đã xóa hồ sơ bạn bè.' : 'Chưa xóa được, thử lại sau.'); return;
      }
      const c = b.closest('.frRow').dataset.c, a = b.dataset.a;
      if (a === 'chat') openFriendChat(c);
      else if (a === 'watch') FL.watch(friends.find(f => f.code === c));
      else if (a === 'go') {
        if ((frData.inv || []).some(i => i.from === c)) {
          await Promise.race([frCall('dismiss', { from: c }), new Promise(r => setTimeout(r, 800))]);
        }
        launchPoker(b.dataset.r);
      }
      else if (a === 'gogame') { await Promise.race([frCall('dismiss', { from: c }), new Promise(r => setTimeout(r, 800))]); go(GAME_GO[b.dataset.g] + (b.dataset.dc ? '?dau=' + encodeURIComponent(b.dataset.dc) : '')); }
      else if (a === 'dis') await frCall('dismiss', { from: c });
      else if (a === 'ok') { b.disabled = true; const r = await frCall('accept', { from: c }); if (r && r.err) toast(r.err); else { toast('Đã thành bạn bè Plaza.'); frPoll(true); } }
      else if (a === 'no') await frCall('decline', { from: c });
      else if (a === 'xau') { const q = frData.reqIn.find(r => r.code === c); if (q) await LumaBaoXau.banBe({ call: frCall, toast, code: c, ten: q.name, chan: true }); }
      else if (a === 'mochan') { b.disabled = true; const r = await frCall('mochan', { who: c }); toast(!r || r.err ? r && r.err || 'Chưa nối được máy chủ, thử lại nhé.' : 'Đã bỏ chặn.'); b.disabled = false; }
    });
  }

  // ---------- chuyển cảnh mượt sang LUMA POKER ----------
  function launchPoker(joinCode) {
    const poker = C.gameById('poker');
    let url = C.resolveUrl(poker, isLocal);
    if (!url) return;
    if (joinCode) url += '?join=' + encodeURIComponent(joinCode);
    go(url);
  }

  // ---------- dựng giao diện ----------
  const ART = {
    blocks: '../img/zone-blocks.webp',
    swim: '../img/zone-swim.webp',
    slice: '../img/zone-slice.webp',
    fish: '../img/zone-adventure.webp',
    adventure: '../img/zone-adventure.webp'
  };

  // Hero Reef: hiện cá đang nuôi + thời gian còn lại (đọc lpFishState, tính bù lúc vắng mặt trên bản sao).
  function reefFmt(sec) { const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60; return h ? `${h}g ${m}p` : m ? `${m}p ${s}s` : `${s}s`; }
  function paintReefLine() {
    const el = document.querySelector('#reefCard .phSub'); const A = window.AQUARIUM_CORE;
    if (!el || !A) return;
    let raw = null; try { raw = JSON.parse(localStorage.getItem('lpFishState') || 'null'); } catch (e) {}
    if (!raw) return;
    const cp = A.normalizeState(JSON.parse(JSON.stringify(raw)));
    A.tick(cp, Date.now());
    if (!cp.fish.length) { el.textContent = 'Hồ trống — chọn cá giống đầu tiên'; return; }
    const rows = cp.fish.map(f => ({ sp: A.byId(f.speciesId), i: A.fishStage(f) })).filter(r => r.sp);
    const ready = rows.filter(r => r.i.mature).length, hungry = rows.filter(r => r.i.hungry).length;
    const grow = rows.filter(r => !r.i.mature && !r.i.hungry).sort((a, b) => a.i.remainSec - b.i.remainSec)[0];
    const bits = [];
    if (grow) bits.push(`🐟 ${grow.sp.name} · còn ${reefFmt(grow.i.remainSec)}`);
    if (hungry) bits.push(`${hungry} cá đang đói`);
    if (ready) bits.push(`${ready} cá sẵn sàng bán`);
    if (!bits.length) bits.push(`${rows.length} cá đang lớn`);
    el.textContent = (hungry ? bits.find(b => /đói/.test(b)) : ready ? bits.find(b => /sẵn sàng/.test(b)) : bits[0]).replace('🐟 ', '');   // một dòng: việc gấp nhất
  }
  setInterval(paintReefLine, 1000);
  addEventListener('storage', e => { if (e.key === 'lpFishState') paintReefLine(); });

  function gameLines() {
    const m = myStats(), f = n => Number(n).toLocaleString('vi-VN');
    return {
      blocks: m.bb ? 'Kỷ lục ' + f(m.bb) + ' điểm' : 'Xếp khối, ăn hàng, săn mốc điểm',
      swim: m.sb ? 'Kỷ lục ' + f(m.sb) + ' m' : 'Bơi dưới biển, né lưới, ăn ngọc trai',
      bonbon: bonbonStars() ? 'Đã có {0} sao'.replace('{0}', bonbonStars()) : 'Ghép kẹo sô-cô-la, 80 màn',
      slice: m.lb ? 'Kỷ lục ' + f(m.lb) + ' điểm' : 'Vuốt chém quả, né gai, chọn phép',
      roe: roeLine(f)
    };
  }
  function roeLine(f) {
    const v = lsJ('lpRoeState') || {}, sao = Object.values(v.man || {}).reduce((n, x) => n + (+x || 0), 0);
    return v.best ? 'Kỷ lục ' + f(v.best) + ' điểm' : sao ? 'Đã có {0} sao'.replace('{0}', sao) : 'Bắn trứng cá dưới biển sâu';
  }
  function bonbonStars() {
    try { const v = JSON.parse(localStorage.getItem('lpBonbonState') || 'null'); return v && v.levels ? Object.values(v.levels).reduce((n, x) => n + (+x || 0), 0) : 0; } catch (e) { return 0; }
  }
  function paintGames() {
    const L = gameLines();
    $('featured').innerHTML = `<div class="pHero" id="pokerCard">
      <div class="phArt"></div><div class="phShade"></div>
      <div class="phTitle">LUMA CARD</div>
      <p class="phSub">Poker · Sit &amp; Go</p>
      <div class="phFoot"><button class="go phGo" id="btnPlayPoker">VÀO CHƠI</button></div>
    </div>
    <div class="pHero reefHero" id="reefCard">
      <div class="phArt"></div><div class="phShade"></div>
      <div class="phTitle">LUMA REEF</div>
      <p class="phSub">Nuôi cá, giao đơn, sưu tầm biến thể</p>
      <div class="phFoot"><button class="go phGo" id="btnPlayReef">VÀO CHƠI</button></div>
    </div>
    <div class="pHero blocksHero" id="blocksCard">
      <div class="phArt"></div><div class="phShade"></div>
      <div class="phTitle">LUMA BLOCKS</div>
      <p class="phSub">${esc(L.blocks)}</p>
      <div class="phFoot"><button class="go phGo" id="btnPlayBlocks">VÀO CHƠI</button></div>
    </div>
    <div class="pHero swimHero" id="swimCard">
      <div class="phArt"></div><div class="phShade"></div>
      <div class="phTitle">LUMA SWIM</div>
      <p class="phSub">${esc(L.swim)}</p>
      <div class="phFoot"><button class="go phGo" id="btnPlaySwim">VÀO CHƠI</button></div>
    </div>
    <div class="pHero bonbonHero" id="bonbonCard">
      <div class="phArt"></div><div class="phShade"></div>
      <div class="phTitle">LUMA BONBON</div>
      <p class="phSub">${esc(L.bonbon)}</p>
      <div class="phFoot"><button class="go phGo" id="btnPlayBonbon">VÀO CHƠI</button></div>
    </div>
    <div class="pHero sliceHero" id="sliceCard">
      <div class="phArt"></div><div class="phShade"></div>
      <div class="phTitle">LUMA SLICE</div>
      <p class="phSub">${esc(L.slice)}</p>
      <div class="phFoot"><button class="go phGo" id="btnPlaySlice">VÀO CHƠI</button></div>
    </div>
    <div class="pHero roeHero" id="roeCard">
      <div class="phArt"></div><div class="phShade"></div>
      <div class="phTitle">LUMA ROE</div>
      <p class="phSub">${esc(L.roe)}</p>
      <div class="phFoot"><button class="go phGo" id="btnPlayRoe">VÀO CHƠI</button></div>
    </div>`;
    paintReefLine();
    $('btnPlayPoker').onclick = e => { e.stopPropagation(); launchPoker(); };
    $('pokerCard').onclick = () => launchPoker();
    const launchReef = () => { writeSW('plaza'); go('fish/index.html'); };
    $('btnPlayReef').onclick = e => { e.stopPropagation(); launchReef(); };
    $('reefCard').onclick = launchReef;
    const launchBlocks = () => { writeSW('plaza'); go('blocks/index.html'); };
    $('btnPlayBlocks').onclick = e => { e.stopPropagation(); launchBlocks(); };
    $('blocksCard').onclick = launchBlocks;
    const launchSwim = () => { writeSW('plaza'); go('swim/index.html'); };
    $('btnPlaySwim').onclick = e => { e.stopPropagation(); launchSwim(); };
    $('swimCard').onclick = launchSwim;
    const launchBonbon = () => { writeSW('plaza'); go('bonbon/index.html'); };
    $('btnPlayBonbon').onclick = e => { e.stopPropagation(); launchBonbon(); };
    $('bonbonCard').onclick = launchBonbon;
    const launchSlice = () => { writeSW('plaza'); go('slice/index.html'); };
    $('btnPlaySlice').onclick = e => { e.stopPropagation(); launchSlice(); };
    $('sliceCard').onclick = launchSlice;
    const launchRoe = () => { writeSW('plaza'); go('roe/index.html'); };
    $('btnPlayRoe').onclick = e => { e.stopPropagation(); launchRoe(); };
    $('roeCard').onclick = launchRoe;

    const others = C.GAMES.filter(g => !['poker', 'fish', 'blocks', 'swim', 'bonbon', 'slice', 'roe'].includes(g.id));
    $('zones').hidden = !others.length;
    $('zones').innerHTML = others.map(g => `<button class="zCard" data-gid="${g.id}">
      <div class="zArt" style="--art:url(${ART[g.id] || '../img/zone-adventure.webp'})"></div>
      <span class="zReward" aria-label="Kiếm Vàng"><i class="goldI"></i></span>
      <div class="zn"><b>${esc(g.name)}</b><small>${esc(g.sub.split('·')[0].trim())}</small></div>
      <span class="zBtn">${g.status === 'live' ? 'VÀO CHƠI' : esc(g.badge)}</span>
    </button>`).join('');
    $('zones').querySelectorAll('[data-gid]').forEach(b => {
      b.onclick = () => {
        const g = C.gameById(b.dataset.gid);
        const url = g && g.status === 'live' ? C.resolveUrl(g, isLocal) : null;
        if (url) { writeSW('plaza'); go(url); return; }
        openGameInfo(b.dataset.gid);
      };
    });
  }

  let nextMakeupDay = 0;
  function paintCheckin() {
    const td = today();
    const prevMonth = st.checkin && st.checkin.month;
    const info = C.ensureCheckinMonth(st, td);
    if (st.checkin.month !== prevMonth) saveSt();
    const c = st.checkin;
    const pk = pokerStats();
    const quota = C.makeupQuota(st, td, pk.hands);
    const doneToday = c.days.includes(info.d);
    const todayGold = C.dayReward(info.d, info.daysInMonth);
    const miles = C.monthMilestones(info.daysInMonth);
    const hasReadyMile = miles.some(m => c.days.length >= m.need && !c.milestones.includes(m.need));

    // Tìm ngày bị lỡ gần nhất để nút chính hỗ trợ điểm danh bù nhanh
    let missed = [];
    for (let d = 1; d < info.d; d++) if (!c.days.includes(d)) missed.push(d);
    nextMakeupDay = missed.length ? missed[missed.length - 1] : 0;

    if ($('evCheckT')) $('evCheckT').textContent = doneToday ? `${c.days.length}/${info.daysInMonth} ngày` : `+${todayGold} Vàng`;
    if ($('evCheck')) $('evCheck').classList.toggle('ready', !doneToday || hasReadyMile);
    $('ckTitle').textContent = `${c.days.length}/${info.daysInMonth}`;
    $('ckSub').innerHTML = !doneToday
      ? `+${todayGold}<i class="gI"></i>`
      : hasReadyMile ? '<span class="tdGift">★</span>' : (nextMakeupDay && quota.left > 0 ? `↺${quota.left}` : '<svg class="ib" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>');
    $('evBan').setAttribute('aria-label', !doneToday ? `Điểm danh hôm nay, thưởng ${todayGold} Vàng` : hasReadyMile ? 'Có mốc thưởng điểm danh' : 'Điểm danh');

    $('ciMonth').textContent = `Điểm danh tháng ${info.m}/${info.y}`;
    $('ciMeta').innerHTML = `<span class="calPill" title="Số ngày đã điểm danh" aria-label="Đã điểm danh ${c.days.length}/${info.daysInMonth} ngày"><svg class="ib" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><b>${c.days.length}/${info.daysInMonth}</b></span>
      <span class="calPill" title="Lượt điểm danh bù còn lại" aria-label="Còn ${quota.left}/${quota.total} lượt điểm danh bù"><svg class="ib" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5"/></svg><b>${quota.left}/${quota.total}</b></span>
      <button type="button" class="infoBtn" id="ciInfo" aria-label="Cách điểm danh bù" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/></svg></button>`;
    $('ciInfo').onclick = () => { const h = $('ciHint'); h.hidden = !h.hidden; $('ciInfo').setAttribute('aria-expanded', !h.hidden); };

    $('ciMiles').innerHTML = miles.map((m, i) => {
      const claimed = c.milestones.includes(m.need);
      const ready = !claimed && c.days.length >= m.need;
      return `<button class="calM${claimed ? ' claimed' : ''}${ready ? ' ready' : ''}" data-mile="${m.need}" ${ready ? '' : 'disabled'}>
        <img src="img/qua-${Math.min(4, i + 1)}.webp" alt="">
        <small>${m.need === info.daysInMonth ? 'Đủ tháng' : m.need + ' ngày'}</small>
        <b>${claimed ? '✓' : `<i class="goldI"></i>+${m.gold}`}</b>
      </button>`;
    }).join('');
    $('ciMiles').querySelectorAll('[data-mile]').forEach(b => {
      b.onclick = () => doClaimMilestone(+b.dataset.mile);
    });
    $('ciBarFill').style.width = Math.min(100, Math.round(100 * c.days.length / info.daysInMonth)) + '%';

    let cells = '';
    for (let k = 0; k < info.firstDow; k++) cells += '<div class="calEmpty" aria-hidden="true"></div>';
    for (let d = 1; d <= info.daysInMonth; d++) {
      const rw = C.dayReward(d, info.daysInMonth);
      const isDone = c.days.includes(d);
      const isMakeup = c.makeupDays.includes(d);
      const isToday = d === info.d;
      const isMissed = d < info.d && !isDone;
      const isFuture = d > info.d;
      const isSpec = rw > 5;
      if (isDone) {
        cells += `<div class="calCell done${isSpec ? ' special' : ''}" title="Ngày ${d}: đã điểm danh">${isMakeup ? '<span class="cMk">Bù</span>' : ''}<span class="cD">${d}</span><span class="cOk">✓</span></div>`;
      } else if (isToday) {
        cells += `<button class="calCell today" data-today="1" title="Điểm danh hôm nay (+${rw} Vàng)"><span class="cD">${d}</span><span class="cR"><i class="goldI"></i>+${rw}</span></button>`;
      } else if (isMissed) {
        cells += `<button class="calCell missed${isSpec ? ' special' : ''}" data-makeup="${d}" title="Điểm danh bù ngày ${d} (+${rw} Vàng)"><span class="cD">${d}</span><span class="cTag" aria-hidden="true">↺</span></button>`;
      } else {
        cells += `<div class="calCell future${isSpec ? ' special' : ''}" title="Ngày ${d}: +${rw} Vàng"><span class="cD">${d}</span>${isSpec ? `<span class="cR"><i class="goldI"></i>+${rw}</span>` : ''}</div>`;
      }
    }
    $('ciList').innerHTML = cells;
    $('ciList').querySelectorAll('[data-today]').forEach(b => { b.onclick = doCheckin; });
    $('ciList').querySelectorAll('[data-makeup]').forEach(b => { b.onclick = () => doMakeup(+b.dataset.makeup); });

    const go = $('ciGo');
    if (!doneToday) {
      go.disabled = false;
      go.dataset.mode = 'today';
      go.innerHTML = `Điểm danh <b>+${todayGold}</b><i class="goldI"></i>`;
    } else if (nextMakeupDay && quota.left > 0) {
      const mrw = C.dayReward(nextMakeupDay, info.daysInMonth);
      go.disabled = false;
      go.dataset.mode = 'makeup';
      go.innerHTML = `Bù ngày ${nextMakeupDay} <b>+${mrw}</b><i class="goldI"></i>`;
    } else {
      go.disabled = true;
      go.dataset.mode = 'done';
      go.textContent = nextMakeupDay ? 'Hết lượt bù' : 'Đã điểm danh hôm nay';
    }
    $('ciHint').hidden = true; $('ciHint').textContent = `Chạm ô ngày có biểu tượng ↺ để điểm danh bù · Miễn phí ${C.MAKEUP_FREE} lượt/tháng, chơi mỗi ${C.MAKEUP_HANDS_PER} ván Poker +1 lượt (tối đa ${C.MAKEUP_MAX}).`;
  }

  function paintVaultModal() {
    $('mGold').textContent = C.fmt(st.gold);
    $('mChips').textContent = C.fmt(st.chips);
    $('exList').innerHTML = C.EXCHANGE.map(x => `<button class="gx${st.gold >= x.gold ? '' : ' poor'}" data-ex="${x.id}">
      <span><i class="goldI"></i>${x.gold}</span><em>→</em><b><i class="chipI"></i>${C.fmt(x.chips)}</b>
    </button>`).join('');
    $('exList').querySelectorAll('[data-ex]').forEach(b => {
      b.onclick = () => exchange(b.dataset.ex, b);
    });
    const left = Math.max(0, C.SELL_DAY - sold());
    $('sellSub').textContent = `Phí 10%, hôm nay còn đổi được ${left} vàng`;
    $('sellList').innerHTML = C.SELL.map(x => `<button class="gx${st.chips >= x.chips && left >= x.gold ? '' : ' poor'}" data-sell="${x.id}">
      <span><i class="chipI"></i>${C.fmt(x.chips)}</span><em>→</em><b><i class="goldI"></i>${x.gold}</b>
    </button>`).join('');
    $('sellList').querySelectorAll('[data-sell]').forEach(b => { b.onclick = () => sellChips(b.dataset.sell, b); });
    $('vInfo').onclick = () => { const s = $('vSub'); s.hidden = !s.hidden; $('vInfo').setAttribute('aria-expanded', !s.hidden); };
    const cap = $('capBox');
    if (loggedIn() && st.cap) {
      cap.hidden = false;
      cap.innerHTML = `<i class="goldI"></i><b>${C.fmt(st.cap.goldLeft)}/${C.fmt(st.cap.maxGold)}</b> <i class="chipI"></i><b>${C.fmt(st.cap.chipsLeft)}/${C.fmt(st.cap.maxChips)}</b>`; cap.title = 'Hạn mức đồng bộ hôm nay (UTC ' + esc(st.cap.day) + ')';
    } else cap.hidden = true;
  }

  function paintPrefsUI() {
    $('oSfx').checked = !!prefs.sfx;
    $('oMusic').checked = !!prefs.music;
    $('oHap').checked = !!prefs.hap;
    $('oCalm').checked = !!prefs.calm;
    if ($('oGuide') && window.LumaGuide) $('oGuide').checked = LumaGuide.enabled();
    document.querySelectorAll('[data-gset]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.gset === (prefs.gfx | 0)));
    $('oMvol').value = Math.round((prefs.mvol == null ? .8 : prefs.mvol) * 100);
    $('oSvol').value = Math.round((prefs.svol == null ? .9 : prefs.svol) * 100);
  }

  function paint() {
    const prog = plazaProgress();
    $('vGold').textContent = C.fmt(st.gold);
    $('vChips').textContent = C.fmt(st.chips);
    if (window.LumaGuide && st.checkin && (st.checkin.days || []).length) LumaGuide.mark('checkin');
    try { paintQuestDot(); } catch (e) {}
    const on = loggedIn();
    $('lAv').style.backgroundImage = `url(${avatarUrl(heroArt())})`;
    { const rk = LumaHuy.cua(), e = $('lMyLv'); if (+e.dataset.r !== rk) { e.dataset.r = rk; e.innerHTML = LumaHuy.html(rk, 'nho'); } }   // avatar hiện rank LUMA CARD, cấp Plaza ở dòng dưới tên
    { const k = LumaShop.khung(); document.documentElement.style.setProperty('--khung', k ? `url(${k})` : 'none'); document.body.classList.toggle('coKhung', !!k); }   // khung ảnh: theo rank hoặc mua ở Shop Plaza
    $('lXp').style.width = prog.pct + '%';
    $('lName').textContent = heroName();
    $('acctBadge').textContent = `Cấp ${prog.lv}` + (on ? ' ✓' : '');
    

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
    paintPrefsUI();
    paintFriendsBadge();
    LumaShop.ghiVang(st.gold || 0);
    if (!$('vaultOvl').hidden) paintVaultModal();
    if (EMBED) {
      const td = today(), ci = st.checkin || {}, info = C.parseDay(td);
      toParent({ hud: { gold: st.gold, chips: st.chips, lv: prog.lv, rk: LumaHuy.cua(), khung: LumaShop.khung(), avatar: avatarUrl(heroArt()).replace(/^img\//, '../img/'), name: heroName(),
        xpPct: $('lXp') ? $('lXp').style.width : '0%', sub: $('acctBadge') ? $('acctBadge').textContent : 'Cấp 1',
        dailyReady: !(ci.month === info.ym && (ci.days || []).indexOf(info.d) >= 0) && ls.get('lpCiSeen') !== td, luckyN: luckyLeft(), friendsN: Number(($('frN') && !$('frN').hidden && $('frN').textContent) || 0), questN: qUnseen() + aUnseen() } });
    }
  }

  async function syncGoldDelta(dGold) {
    if (!loggedIn() || !dGold) return;
    for (let i = 0; syncing && i < 40; i++) await new Promise(r => setTimeout(r, 100));   // đang khớp ví dở thì chờ xong, khỏi gửi trùng
    await syncWallet(false);                                      // phần vừa nhận đã nằm trong ví máy, gửi cả chênh lệch một lần
  }

  // quà lớn: nghi thức chung (kit/look.js); việc nhỏ từng món thì Vàng bay thẳng về ví
  const reward = o => window.LumaReward ? LumaReward.show(o) : (window.LumaGold && o.gold && LumaGold.gain(o.gold));
  async function doCheckin() {
    const g = C.checkin(st, today());
    if (!g) { toast('Hôm nay bạn đã điểm danh rồi.'); return; }
    saveSt(); paint(); reward({ title: 'Điểm danh', name: `Ngày ${g.day}`, gold: g.gold, tier: 2 });
    await syncGoldDelta(g.gold);
  }

  async function doMakeup(day) {
    const pk = pokerStats();
    const r = C.makeupCheckin(st, today(), day, pk.hands);
    if (!r.ok) { toast(r.err); return; }
    saveSt(); paint(); if (window.LumaGold) LumaGold.gain(r.gold);
    await syncGoldDelta(r.gold);
    toast(`Đã điểm danh bù ngày ${r.day}: +${r.gold} vàng! (còn ${r.left} lượt bù)`);
  }

  async function doClaimMilestone(need) {
    const r = C.claimMilestone(st, today(), need);
    if (!r.ok) { toast(r.err); return; }
    saveSt(); paint(); reward({ title: 'Mốc điểm danh', name: `${r.need} ngày`, gold: r.gold, tier: 4 });
    await syncGoldDelta(r.gold);
  }

  async function exchange(id, btn) {
    const pack = C.EXCHANGE.find(x => x.id === id); if (!pack) return;
    if ((st.gold || 0) < pack.gold) { toast('Chưa đủ Vàng.'); return; }
    if (!await LumaConfirm.ask({kicker:'ĐỔI VÀNG → CHIP POKER', title:'+' + C.fmt(pack.chips) + ' Chip', lines:['Đổi ngược Chip ra Vàng mất phí 10%.'], cost:pack.gold, gold:st.gold || 0, okText:'ĐỔI NGAY'})) return;
    if (loggedIn()) {
      btn.disabled = true;
      try {
        const r = await api('POST', '/wallet', { op: 'exchange', id });
        if (r.data && typeof r.data.chips === 'number') applyServerVault(r.data);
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

  async function sellChips(id, btn) {
    const pack = C.SELL.find(x => x.id === id); if (!pack) return;
    const thu = C.sellLocal({ chips: st.chips, gold: 0 }, id, sold());
    if (!thu.ok) { toast(thu.err); return; }
    if (!await LumaConfirm.ask({kicker:'ĐỔI CHIP → VÀNG', title:`+${pack.gold} Vàng`, lines:['Đã gồm phí 10%.'], cost:pack.chips, gold:st.chips || 0, currency:'chip', okText:'ĐỔI NGAY'})) return;
    if (loggedIn()) {
      btn.disabled = true;
      try {
        if (!await syncWallet(false)) { toast('Chưa nối được máy chủ.'); return; }   // gửi phần vừa thắng lên trước, kẻo bị số máy chủ đè
        const r = await api('POST', '/wallet', { op: 'sell', id });
        if (r.data && typeof r.data.chips === 'number') applyServerVault(r.data);
        saveSt(); paint();
        if (!r.ok) { toast(r.data && r.data.err || 'Không đổi được.'); return; }
      } catch (e) { if (e.message !== '401') toast('Chưa nối được máy chủ.'); return; }
      finally { btn.disabled = false; }
    } else {
      const r = C.sellLocal(st, id, sold());
      if (!r.ok) { toast(r.err); return; }
      soldSet(sold() + pack.gold); saveSt(); paint();
    }
    toast(`Đã đổi ${C.fmt(pack.chips)} chip → ${pack.gold} vàng`);
  }

  function paintAvGrid() {
    const photo = ls.get('lpPhoto'), cur = heroArt();
    $('pfAvGrid').innerHTML = '<button class="avPick avAdd" id="avAdd" type="button" aria-label="Thêm ảnh từ máy"><svg class="li"><use href="#li-plus"/></svg></button>' +
      (photo ? `<button class="avPick${cur === 'photo' ? ' on' : ''}" data-av="photo" style="--av:url(${photo})" aria-label="Ảnh của bạn"></button>` : '') +
      LumaShop.anhCo().concat(AVATARS).map(id => `<button class="avPick${id === cur ? ' on' : ''}" data-av="${id}" style="--av:url(../img/av-${id}.webp)" aria-label="Ảnh ${id}"></button>`).join('');
    $('avAdd').onclick = () => $('avFile').click();
    $('pfAvGrid').querySelectorAll('[data-av]').forEach(b => {
      b.onclick = () => {                                   // chọn là đổi luôn, đóng hộp nổi
        pickAv = b.dataset.av; ls.set('lpAvatar', pickAv);
        $('pfAv').style.backgroundImage = `url(${avatarUrl(pickAv)})`;
        $('avPop').hidden = true; paint(); frPoll(false); toast('Đã đổi ảnh đại diện.');
      };
    });
  }
  let pickAv = heroArt();
  function paintProfileModal() {
    const prog = plazaProgress();
    pickAv = heroArt();
    $('pfAv').style.backgroundImage = `url(${avatarUrl(pickAv)})`;
    $('pfNameIn').value = heroName();
    $('pfSub').textContent = `Cấp ${prog.lv} · còn ${prog.left} điểm`;
    { const d = LumaDeo.cua(), n = LumaDeo.nen(d.cd), h = document.querySelector('.pfHead'); h.classList.toggle('deoT', !!n.lop); h.style.setProperty('--the', n.lop ? `url(${LumaDeo.the(d.cd)})` : 'none'); $('pfHieu').innerHTML = LumaDeo.hieu(d.tt); }
    paintAvGrid(); $('avPop').hidden = true;
    $('pfXp').style.width = prog.pct + '%';
    { const k = LumaHuy.tin(), bac = ['Đồng', 'Bạc', 'Vàng', 'Bạch kim', 'Kim cương'][k.bac];   // rank LUMA CARD
      $('pfRank').innerHTML = `${LumaHuy.html(k.r)}<div><small>LUMA CARD</small><b><span>Rank ${k.r}</span><i>${bac}</i></b>${k.best < k.r ? `<small>Cao nhất: rank ${k.best}</small>` : ''}</div>
        <div class="pfRs"><b data-noi18n>${k.pos ? `#${k.pos}<i>/${k.N}</i>` : k.p.toLocaleString()}</b><small>${k.pos ? `${k.p.toLocaleString()} điểm tuần này` : 'điểm tuần này'}</small>${k.n < 30 ? `<small>Còn ${30 - k.n} ván để vào bảng</small>` : ''}</div>`; }
    $('pfKh').innerHTML = LumaShop.bac();
    if (LQ) {
      const P = LQ.profile(localStorage, today()), c = P.cur, g = k => P.per[k] || { done: 0, all: 0 }, f = C.fmt;
      $('pfPct').textContent = P.pct + '%'; $('pfPctBar').style.width = P.pct + '%';
      $('pfAchTxt').innerHTML = `<svg class="ib" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v4M8.5 20h7"/></svg>${P.ach.done}/${P.ach.all} <i class="goldI"></i>${P.ach.gold}/${P.ach.goldAll}`;
      const row = (name, stat, k) => `<div class="pfG"><div class="pfGh"><b>${name}</b><em>${g(k).done}/${g(k).all} thành tựu</em></div><small>${stat}</small><div class="pfBar"><i style="width:${g(k).all ? Math.round(100 * g(k).done / g(k).all) : 0}%"></i></div></div>`;
      $('pfGames').innerHTML =
        row('LUMA PLAZA', `Cấp ${prog.lv} · điểm danh ${c['plaza.checkin']} ngày tháng này`, 'plaza') +
        row('LUMA CARD', `${f(c['poker.hand'])} ván · thắng ${f(c['poker.win'])} pot · vô địch ${f(c['poker.sngWin'])} Sit & Go · ${f(prog.pk.chips)} chip`, 'poker') +
        row('LUMA BLOCKS', `${f(c['blocks.games'])} ván · xóa ${f(c['blocks.lines'])} dòng · kỷ lục ${f(c['blocks.best'])} điểm`, 'blocks') +
        row('LUMA SWIM', `${f(c['swim.games'])} lượt · kỷ lục ${f(c['swim.best'])} · ${f(c['swim.pearls'])} ngọc trai`, 'swim') +
        row('LUMA REEF', `Cấp ${c['reef.level']} · bán ${f(c['reef.sold'])} cá · ${f(c['reef.orders'])} đơn hàng · ${c['reef.ranman']}/15 màn Giữ Rạn`, 'reef') +
        row('LUMA BONBON', `Qua ${c['bonbon.lv']} màn · ${c['bonbon.stars']} sao`, 'bonbon') +
        row('LUMA SLICE', `${f(c['slice.games'])} ván · chém ${f(c['slice.qua'])} quả · kỷ lục ${f(c['slice.best'])} điểm`, 'slice') +
        row('LUMA ROE', `${f(c['roe.games'])} ván · kỷ lục ${f(c['roe.best'])} điểm · ${c['roe.sao']} sao`, 'roe');
      const d = $('pfAchDot'); if (d) d.hidden = !LQ.unseen(localStorage, today(), 'ach');
    }
  }

  // ---------- Bảng: Back và nút X lùi đúng một bước ----------
  // chong = các bảng đã đi qua, nằm dưới bảng đang mở. Thẻ bạn, cuộc trò chuyện, Tủ đồ là những chỗ riêng trong bảng Bạn bè, Shop.
  // Thẻ ở thanh dưới mở lại từ đầu (Back về sảnh). Rời sang game rồi quay lại thì mở lại đúng cả chồng (layMo, khoiPhuc).
  const OVLS = ['checkinOvl', 'vaultOvl', 'shopOvl', 'friendsOvl', 'boardOvl', 'settingsOvl', 'fbOvl', 'credOvl', 'gameOvl', 'profileOvl', 'guideOvl', 'luckyOvl'];
  let chong = [], qWant = 'quest';
  function nay() {
    const i = OVLS.find(id => !$(id).hidden); if (!i) return null;
    const ban = i === 'friendsOvl', tab = document.querySelector('#ltabs button.on'), cuon = [...$(i).querySelectorAll('[id]')].find(e => e.scrollTop > 0);
    return { i, t: tab ? tab.dataset.tab : 'hub', v: ban ? frView : '', c: ban ? frChat : '', s: i === 'shopOvl' && LumaShop.laTu() ? 1 : 0, q: i === 'guideOvl' ? qTab : '', y: cuon ? [cuon.id, cuon.scrollTop] : 0 };
  }
  const khoa = s => [s.i, s.v, s.c, s.s].join();
  function nhoLai(t) {                                       // vừa đi từ chỗ t sang chỗ đang mở; quay lại chỗ đã có trong chồng thì cắt về đó
    const n = nay(); if (!n) return;
    if (t && khoa(t) !== khoa(n)) chong.push(t);
    const k = chong.findIndex(x => khoa(x) === khoa(n)); if (k >= 0) chong.length = k;
  }
  function hienLai(s) {
    anHet(); qWant = s.q || 'quest';
    if (s.i === 'luckyOvl') openEvents(); else if (s.s) LumaShop.tuDo('frame'); else hienO(s.i, s.t);
    if (s.i === 'friendsOvl' && (s.c || s.v)) { frChat = s.c; frView = s.v; paintFriendsList(); if (!frData) frPoll(true).then(() => { if (!$('friendsOvl').hidden && !frChat && !frView) { frChat = s.c; frView = s.v; paintFriendsList(); } }); }
    if (s.y) requestAnimationFrame(() => { const e = $(s.y[0]); if (e) e.scrollTop = s.y[1]; });
  }
  function lui() { const s = chong.pop(); if (s) hienLai(s); else closeAll(); }
  function layMo() { const n = nay(); return n && n.i !== 'gameOvl' ? JSON.stringify([...chong, n]) : ''; }
  function khoiPhuc(chu) {
    let a = []; try { a = JSON.parse(chu).filter(s => s && OVLS.includes(s.i)); } catch (e) {}
    if (!a.length) return closeAll();
    const s = a.pop(); chong = a; hienLai(s);
  }
  if (window.LumaBack) LumaBack.layMo = layMo;
  function closeAll() { chong = []; anHet(); if (EMBED) toParent({ closed: 1 }); }
  function anHet() {
    LumaShop.dong(); OVLS.forEach(id => { $(id).hidden = true; });
    document.querySelectorAll('#ltabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === 'hub'));
    frChat = ''; LumaDM.close();
  }
  function openOvl(id, tabName) { const t = nay(); hienO(id, tabName); nhoLai(t); }
  function hienO(id, tabName) {
    anHet();
    $(id).hidden = false;
    if (tabName) document.querySelectorAll('#ltabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tabName));
    if (window.LumaSound && !EMBED_SILENT) LumaSound.open();
    if (id === 'vaultOvl') { paintVaultModal(); if (window.LumaGuide) LumaGuide.mark('vault'); }
    if (id === 'shopOvl') { LumaShop.paint(); if (window.LumaGuide) LumaGuide.mark('vault'); }
    if (id === 'guideOvl') { paintGuide(); setQTab(qWant); qWant = 'quest'; }
    if (id === 'checkinOvl') { ls.set('lpCiSeen', today()); paint(); }
    if (id === 'checkinOvl') paintCheckin();
    if (TOPFL && (id === 'friendsOvl' || id === 'boardOvl')) TOPFL.hide();      // thông báo đang hiện thì cất, khỏi che nút đóng
    if (id === 'friendsOvl') { if (!frChat) frView = ''; paintFriendsList(); frPoll(true); }
    if (id === 'boardOvl') { paintBoard(); if (!frOff()) frPoll(true); }
    if (id === 'settingsOvl') { paintPrefsUI(); if (!loggedIn()) renderGisBtn(); }
    if (id === 'profileOvl') paintProfileModal();
  }
  function openGameInfo(gid) {
    const g = C.gameById(gid); if (!g) return;
    $('gmHero').style.setProperty('--hero', `url(${ART[g.id] || '../img/bg-lobby.webp'})`);
    $('gmTitle').textContent = g.name;
    $('gmSub').textContent = g.sub;
    $('gmDesc').hidden = false;
    $('gmDesc').textContent = g.desc;
    $('gmMeta').innerHTML = '<span title="Sắp mở" aria-label="Sắp mở">' + (window.LpIc ? LpIc('clock') : '⏳') + '</span><span title="Chơi game nào cũng kiếm Vàng chung">+<i class="goldI"></i></span>';
    openOvl('gameOvl', 'hub');
  }
  const EV_SPIN_PRIZES = [
    { label: '+1 Vàng', gold: 1, w: 30 },
    { label: '+5K Chip', chip: 5000, w: 28 },
    { label: '+2 Vàng', gold: 2, w: 20 },
    { label: '+3 Vàng', gold: 3, w: 12 },
    { label: '+5 Vàng', gold: 5, w: 7 },
    { label: 'JACKPOT +10 Vàng', gold: 10, w: 3 }
  ];
  const EV_CHEST_NAMES = ['Sapphire', 'Hồng Ngọc', 'Hoàng Kim'];
  const EV_CHEST_PRIZES = [
    { label: '+1 Vàng', gold: 1 },
    { label: '+2 Vàng', gold: 2 },
    { label: '+8K Chip', chip: 8000 }
  ];
  const prizeTier = p => p.w ? (p.w <= 3 ? 5 : p.w <= 7 ? 4 : p.w <= 20 ? 3 : 2) : p.gold === 1 ? 2 : 3;   // càng hiếm ánh sáng càng rực
  let evSpinning = false;
  function evPickWeighted() {
    const sum = EV_SPIN_PRIZES.reduce((a, p) => a + p.w, 0);
    let r = Math.random() * sum;
    for (let i = 0; i < EV_SPIN_PRIZES.length; i++) {
      r -= EV_SPIN_PRIZES[i].w;
      if (r <= 0) return i;
    }
    return 0;
  }
  const luckyLeft = () => (ls.get('lpEvSpinDay') === today() ? 0 : 1) + (ls.get('lpEvChestDay') === today() ? 0 : 1);
  function paintLuckyDot() { const n = luckyLeft(), b = $('lkBan'); if (b) { b.classList.toggle('glow', n > 0); $('lkBanSub').innerHTML = n ? `<span class="tdN">${n}</span>` : '<svg class="ib" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'; b.setAttribute('aria-label', n ? `Vòng quay và Rương, còn ${n} lượt hôm nay` : 'Vòng quay và Rương, đã dùng hết'); } }
  function evGrant(prize, src, show) {
    syncSharedWallet();
    if (prize.gold) st.gold = (st.gold || 0) + prize.gold;
    if (prize.chip) st.chips = (st.chips || 0) + prize.chip;
    ls.set(K_STATE, JSON.stringify(st));
    writeSW(src);
    paint();
    if (show) reward(Object.assign({ gold: prize.gold, chips: prize.chip }, show));
    else if (prize.gold && window.LumaGold) LumaGold.gain(prize.gold);
  }
  // ---------- Vòng quay & Rương: bảng riêng ----------
  const CHEST_IMG = m => `<span class="lkSvg"><img class="rg0" src="img/ruong-${m}-dong.webp" alt="" draggable="false"><img class="rg1" src="img/ruong-${m}-mo.webp" alt="" draggable="false"></span>`, CHEST_MAU = ['lam', 'hong', 'vang'];
  const SEG_COL = ['#7a1236', '#1c2f78', '#5a2a9a', '#8a5a0e', '#0f5f74', '#a3182f'];
  let lkDrawn = false, lkAngle = 0;
  // biểu tượng trên vòng quay: dùng đúng ảnh Vàng / Chip có sẵn của Plaza (img/gold.webp, img/chip.webp)
  const LK_IMG = {}; ['gold', 'chip'].forEach(k => { const im = new Image(); im.onload = () => { if (lkDrawn) lkDraw(); }; im.src = 'img/' + k + '.webp'; LK_IMG[k] = im; });
  function lkIcon(c, kind, x, y, r) {
    const im = LK_IMG[kind === 'chip' ? 'chip' : 'gold']; if (!im.complete || !im.naturalWidth) return;
    c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 8; c.shadowOffsetY = 3; c.drawImage(im, x - r, y - r, r * 2, r * 2); c.restore();
  }
  function lkDraw() {
    const cv = $('lkCv'), c = cv.getContext('2d'), W = cv.width, R = W / 2, n = EV_SPIN_PRIZES.length, a0 = -Math.PI / 2, seg = Math.PI * 2 / n;
    c.clearRect(0, 0, W, W);
    c.save(); c.translate(R, R);
    for (let i = 0; i < n; i++) {
      const p = EV_SPIN_PRIZES[i], a = a0 + i * seg;
      const g = c.createRadialGradient(0, 0, R * .1, 0, 0, R * .9); g.addColorStop(0, SEG_COL[i % SEG_COL.length]); g.addColorStop(1, i === 5 ? '#d99a1e' : SEG_COL[i % SEG_COL.length]);
      c.fillStyle = i === 5 ? (() => { const j = c.createRadialGradient(0, 0, R * .1, 0, 0, R * .9); j.addColorStop(0, '#b97a10'); j.addColorStop(1, '#ffd35e'); return j; })() : g;
      c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R * .86, a, a + seg); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,225,150,.75)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * R * .86, Math.sin(a) * R * .86); c.stroke();
      c.save(); c.rotate(a + seg / 2 + Math.PI / 2); c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = i === 5 ? '#3a1d00' : '#fff3c8'; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 6;
      const big = p.label.replace('JACKPOT ', '').replace(' Vàng', '').replace(' Chip', '');
      c.font = '800 64px "Baloo 2","Be Vietnam Pro",sans-serif'; c.fillText(big, 0, -R * .6);
      c.shadowBlur = 0; lkIcon(c, p.gold ? 'gold' : 'chip', 0, -R * .43, i === 5 ? 38 : 32);
      c.restore();
    }
    // vành vàng, núm, kim: ảnh img/vong-*.webp đặt đè lên (kit/aaa.css)
    c.restore(); lkDrawn = true;
  }
  function lkRender() {
    const td = today(), spun = ls.get('lpEvSpinDay') === td, prize = ls.get('lpEvSpinPrize') || '';
    const sp = $('lkSpin'); sp.disabled = spun || evSpinning; sp.innerHTML = spun ? '<svg class="ib" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>' : evSpinning ? '…' : '<svg class="ib" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5"/></svg>'; sp.setAttribute('aria-label', spun ? 'Mai quay tiếp' : 'Bấm để quay'); sp.hidden = spun;
    const hn = $('lkHint'); if (hn) { hn.hidden = spun || evSpinning; }
    $('lkRes').innerHTML = spun ? `<svg class="ib" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><b>${esc(prize)}</b>` : '';
    $('lkSpinSub').hidden = true;
    const chestToday = ls.get('lpEvChestDay') === td, res = lsJ('lpEvChestRes');
    $('lkChSub').hidden = true;
    $('lkChests').innerHTML = EV_CHEST_NAMES.map((nm, i) => {
      const open = chestToday && res, pk = open && res.pick === i, pz = open ? res.items[i] : null;
      return `<button type="button" class="lkCh${open ? ' open' : ''}${pk ? ' picked' : ''}" data-chest="${i}"${open ? ' disabled' : ''} aria-label="Rương ${nm}">${CHEST_IMG(CHEST_MAU[i])}<span class="lkRays"></span><span class="lkGlow"></span><small>${pz ? esc(pz.label) : ''}</small>${pk ? '<em class="lkBadge">VỪA MỞ</em>' : ''}</button>`;
    }).join('');
    $('lkChests').querySelectorAll('[data-chest]').forEach(b => { b.onclick = () => lkChest(+b.dataset.chest, b); });
    if (!lkDrawn) lkDraw();
  }
  function lkChest(pick, btn) {
    if (ls.get('lpEvChestDay') === today() || evSpinning) return;
    const items = EV_CHEST_PRIZES.slice().sort(() => Math.random() - 0.5), prize = items[pick];
    ls.set('lpEvChestDay', today()); ls.set('lpEvChestRes', JSON.stringify({ pick, items }));
    if (window.LumaSound) LumaSound.pick();
    $('lkChests').querySelectorAll('.lkCh').forEach(x => { x.disabled = true; });
    btn.classList.add('shake'); btn.classList.add('mine');
    $('lkChests').querySelectorAll('.lkCh').forEach(x => { if (x !== btn) x.classList.add('away'); });
    setTimeout(() => {
      btn.classList.remove('shake'); btn.classList.add('open', 'picked');
      btn.insertAdjacentHTML('beforeend', '<em class="lkBadge">VỪA MỞ</em>');
      btn.querySelector('small').textContent = prize.label;
      // phần thưởng bật lên khỏi rương + tia lấp lánh
      const pop = document.createElement('span'); pop.className = 'lkPop'; pop.innerHTML = `<i class="${prize.gold ? 'gI' : 'chipSm'}"></i>${esc(prize.label)}`; btn.appendChild(pop);
      for (let k = 0; k < 14; k++) { const sp = document.createElement('span'); sp.className = 'lkSp'; btn.appendChild(sp); const a = -Math.PI / 2 + (Math.random() - .5) * 2.4, r = 40 + Math.random() * 50; sp.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) scale(0)`, opacity: 0 }], { duration: 700 + Math.random() * 500, easing: 'cubic-bezier(.2,.8,.3,1)', delay: Math.random() * 120 }).onfinish = () => sp.remove(); }
      evGrant(prize, 'ev-chest', { title: 'Rương may mắn', name: EV_CHEST_NAMES[pick], tier: prizeTier(prize) });
      setTimeout(() => { $('lkChests').querySelectorAll('.lkCh').forEach((x, i) => { if (x !== btn) { x.classList.remove('away'); x.classList.add('open'); x.querySelector('small').textContent = items[i].label; } }); setTimeout(() => { pop.remove(); }, 400); }, 1300);
    }, 700);
  }
  // Quay bằng cách CHẠM GIỮ vòng rồi KÉO theo ngón tay; thả tay thì quay tiếp theo đà, chậm dần rồi dừng ở ô trúng. Nút "Quay" chỉ là phương án dự phòng.
  const lkSet = a => { lkAngle = a; $('lkWheel').style.transform = `rotate(${a}deg)`; };
  let lkLast = -1;
  function lkTickAt(a) {
    const n = EV_SPIN_PRIZES.length, seg = 360 / n, idx = Math.floor((((-a) % 360) + 360) % 360 / seg);
    if (idx !== lkLast) { if (lkLast >= 0 && window.LumaSound) LumaSound.hover(); lkLast = idx; const p = document.querySelector('.lkPtr'); p.classList.remove('tick'); void p.offsetWidth; p.classList.add('tick'); }
  }
  function lkRelease(v) {           // v: độ/giây (dương = chiều kim đồng hồ)
    if (evSpinning || ls.get('lpEvSpinDay') === today()) return;
    evSpinning = true; lkRender();
    const n = EV_SPIN_PRIZES.length, win = evPickWeighted(), seg = 360 / n, jit = (Math.random() - .5) * seg * .6;
    const dir = v < 0 ? -1 : 1, power = Math.max(.45, Math.min(1.6, Math.abs(v) / 900)), turns = 3 + Math.round(power * 3);
    const c = (win + .5) * seg + jit, A0 = lkAngle;
    const rem = dir > 0 ? ((((-c - A0) % 360) + 360) % 360) : ((((A0 + c) % 360) + 360) % 360);
    const target = A0 + dir * (360 * turns + rem), dur = 3400 + power * 1900, t0 = performance.now();
    $('lkRes').textContent = ''; document.querySelector('.lkStage').classList.add('spin');
    const ease = u => 1 - Math.pow(1 - u, 4);
    const step = now => {
      const u = Math.min(1, (now - t0) / dur); lkSet(A0 + (target - A0) * ease(u)); lkTickAt(lkAngle);
      if (u < 1) return requestAnimationFrame(step);
      lkSet(((target % 360) + 360) % 360); evSpinning = false; document.querySelector('.lkStage').classList.remove('spin');
      const prize = EV_SPIN_PRIZES[win]; ls.set('lpEvSpinDay', today()); ls.set('lpEvSpinPrize', prize.label);
      evGrant(prize, 'ev-spin', { title: 'Vòng quay may mắn', name: prize.w <= 3 ? 'JACKPOT' : '', tier: prizeTier(prize) }); lkRender();
      document.querySelector('.lkStage').classList.add('won');
    };
    requestAnimationFrame(step);
  }
  function lkSpinGo() { lkRelease(900); }
  (function lkDrag() {
    const st = document.querySelector('.lkStage'); let drag = null;
    const ang = (e, r) => Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI;
    st.addEventListener('pointerdown', e => {
      if (evSpinning || ls.get('lpEvSpinDay') === today()) return;
      const r = st.getBoundingClientRect(); drag = { r, a: ang(e, r), s: [{ t: performance.now(), a: lkAngle }], moved: 0, id: e.pointerId };
      try { st.setPointerCapture(e.pointerId); } catch (_) {}
      st.classList.add('grab'); st.classList.remove('won'); e.preventDefault();
    });
    st.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      let d = ang(e, drag.r) - drag.a; if (d > 180) d -= 360; if (d < -180) d += 360;
      drag.a = ang(e, drag.r); drag.moved += Math.abs(d); lkSet(lkAngle + d); lkTickAt(lkAngle);
      const t = performance.now(); drag.s.push({ t, a: lkAngle }); while (drag.s.length > 2 && t - drag.s[0].t > 120) drag.s.shift();
    });
    const up = e => {
      if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; st.classList.remove('grab');
      if (d.moved < 14) { const h = $('lkHint'); h.classList.remove('nudge'); void h.offsetWidth; h.classList.add('nudge'); return; }   // chỉ chạm: nhắc kéo
      const f = d.s[0], l = d.s[d.s.length - 1], dt = Math.max(16, l.t - f.t);
      lkRelease((l.a - f.a) / dt * 1000 || 700);
    };
    st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
  })();
  $('lkSpin').onclick = lkSpinGo;
  function openEvents() { lkRender(); paintLuckyDot(); openOvl('luckyOvl', 'hub'); document.querySelector('.lkStage').classList.remove('won'); }


  // ---------- Hướng dẫn người mới: Hành trình tân thủ (kit/guide.js) ----------
  function guideStep(t) {
    if (t.act === 'checkin') openOvl('checkinOvl', 'checkin');
    else if (t.act === 'shop') openOvl('shopOvl', 'hub');
    else if (t.go) go(t.go);
  }
  function qRow(o) {
    const row = document.createElement('div'); row.className = 'gdRow' + (o.done ? ' done' : '') + (o.claimed ? ' claimed' : '');
    const pr = o.n > 1 && !o.done ? ` <em class="gdPr">${o.prog.toLocaleString()}/${o.n.toLocaleString()}</em>` : '';
    const bar = o.n > 1 && !o.claimed ? `<i class="gdBar"><u style="width:${Math.min(100, Math.round(o.prog / o.n * 100))}%"></u></i>` : '';
    const lead = o.g ? `<span class="gdG g-${o.g}" role="img" aria-label="${esc(o.sub)}" title="${esc(o.sub)}"></span>` : `<span class="gdNo"><i>${o.claimed ? '✓' : o.no}</i></span>`;
    row.innerHTML = `${lead}<span class="gdT"><b>${esc(o.title)}${pr}</b>${bar}${o.g ? '' : `<small>${esc(o.sub)}</small>`}</span>`;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'gdBtn';
    const rw = `+${o.gold}<i class="gI"></i>` + (o.chips ? ` +${C.fmt(o.chips)}<i class="chipSm"></i>` : '');
    if (o.claimed) { b.innerHTML = '<svg class="ib" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'; b.setAttribute('aria-label', 'Đã nhận'); }
    else if (o.done) { b.className += ' claim'; b.innerHTML = rw; b.setAttribute('aria-label', 'Nhận thưởng'); b.onclick = o.onClaim; }
    else if (o.onGo) { b.innerHTML = `${rw}<span class="gdGo" aria-hidden="true">›</span>`; b.setAttribute('aria-label', 'Đi làm nhiệm vụ'); b.onclick = o.onGo; }
    else { b.innerHTML = `<small style="font-weight:600">${rw}</small>`; b.disabled = true; }
    row.appendChild(b); return row;
  }
  const GAME_GO = { poker: 'poker/index.html', blocks: 'blocks/index.html', swim: 'swim/index.html', reef: 'fish/index.html', bonbon: 'bonbon/index.html', slice: 'slice/index.html', roe: 'roe/index.html' };
  let achG = '';
  function paintGuide() {
    const list = $('gdList'); if (!list) return;
    // Hành trình tân thủ (ẩn khi xong hết hoặc tắt hướng dẫn)
    const jp = GD ? GD.progress() : { done: 0, total: 0, bonus: true };
    $('gdJourney').hidden = !GD || !GD.enabled() || (jp.done >= jp.total && jp.bonus);
    list.innerHTML = '';
    if (GD) {
      GD.TASKS.forEach((t, i) => list.appendChild(qRow({ no: i + 1, title: t.title, sub: t.why, n: 1, prog: GD.isDone(t.id) ? 1 : 0, gold: t.gold, done: GD.isDone(t.id), claimed: GD.isClaimed(t.id), onClaim: () => guideClaim(t.id), onGo: () => guideStep(t) })));
      $('gdLead').textContent = jp.done >= jp.total ? 'Xong hết rồi! Nhận quà hoàn tất bên dưới.' : 'Việc dành cho người mới, bấm “Đi” để tới đúng chỗ.';
      const old = $('gdBonusRow'); if (old) old.remove();
      if (jp.done >= jp.total && !jp.bonus) {
        const d = document.createElement('div'); d.id = 'gdBonusRow'; d.className = 'gdBonus';
        d.innerHTML = `Hoàn tất cả ${jp.total} việc: <button type="button" class="gdBtn claim" style="margin-left:8px">Nhận +${GD.BONUS}<i class="gI"></i></button>`;
        d.querySelector('button').onclick = guideClaimBonus; list.after(d);
      }
    }
    if (!LQ) return;
    const v = LQ.view(localStorage, today());
    const qr = (kind, q, i) => qRow({ no: i + 1, title: q.t, sub: q.game, n: q.n, prog: q.prog, g: q.g, gold: q.gold, chips: q.chips, done: q.done, claimed: q.claimed, onClaim: () => questClaim(kind, q.id), onGo: GAME_GO[q.g] ? () => go(GAME_GO[q.g]) : null });
    const dl = $('qdList'), wl = $('qwList'), mc = $('qdMoc'), all = v.daily.length; dl.innerHTML = wl.innerHTML = '';
    if (v.late) dl.appendChild(qRow({ g: 'plaza', title: 'Thưởng trước chưa nhận', sub: 'LUMA PLAZA', n: 1, prog: 1, gold: v.late.gold, chips: v.late.chips, done: true, onClaim: () => questClaim('late', 'late') }));
    v.daily.forEach((q, i) => dl.appendChild(qr('daily', q, i)));
    v.weekly.forEach((q, i) => wl.appendChild(qr('weekly', q, i)));
    $('qdLeft').textContent = `${v.done}/${all}`; $('qwLeft').textContent = v.daysLeft > 1 ? `còn ${v.daysLeft} ngày` : 'ngày cuối';
    // thanh ngày: xong 3 việc và 5 việc có rương thêm
    mc.innerHTML = `<i class="qMb"><u style="width:${100 * v.done / all}%"></u></i>` + v.moc.map(m => `<button type="button" data-m="${m.id}" class="${m.claimed ? 'got' : m.done ? 'san' : ''}" style="left:${100 * m.need / all}%" aria-label="Rương ${m.need} việc"><img src="img/i6-chest.webp" alt=""><b data-noi18n>+${m.gold}${m.claimed ? '<svg class="ib" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : '<i class="gI"></i>'}</b></button>`).join('');
    mc.querySelectorAll('button').forEach(b => { const m = v.moc.find(x => x.id === b.dataset.m); b.onclick = () => m.done && !m.claimed ? questClaim('moc', m.id) : m.claimed || toast(`Xong ${m.need} việc trong ngày để mở rương này.`); });
    paintClaimAll();
    { const P = LQ.profile(localStorage, today()); $('achPct').textContent = P.pct + '%'; $('achBar').style.width = P.pct + '%'; $('achTxt').innerHTML = `<svg class="ib" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v4M8.5 20h7"/></svg>${P.ach.done}/${P.ach.all} <i class="goldI"></i>${P.ach.gold}/${P.ach.goldAll}`; }
    // hàng biểu tượng lọc theo game: chạm để chỉ xem một game, chạm lại để xem hết
    const P = LQ.profile(localStorage, today()).per, loc = $('achLoc');
    loc.innerHTML = ['poker', 'blocks', 'swim', 'reef', 'bonbon', 'slice', 'roe', 'plaza'].map(g => `<button type="button" data-g="${g}" class="${g === achG ? 'on' : ''}" aria-pressed="${g === achG}" aria-label="${LQ.GAME_NAME[g]}"><span class="gdG g-${g}"></span><small data-noi18n>${P[g].done}/${P[g].all}</small></button>`).join('');
    loc.querySelectorAll('button').forEach(b => { b.onclick = () => { if (window.LumaSound) LumaSound.tap(); achG = achG === b.dataset.g ? '' : b.dataset.g; paintGuide(); }; });
    const al = $('qaList'); al.innerHTML = '';
    const order = v.ach.filter(a => !achG || a.g === achG).sort((a, b) => (a.claimed - b.claimed) || (b.done - a.done) || ((b.prog / b.n) - (a.prog / a.n)));
    order.forEach((a, i) => al.appendChild(qRow({ no: i + 1, title: a.t, sub: a.game, n: a.n, prog: a.prog, g: a.g, gold: a.gold, done: a.done, claimed: a.claimed, onClaim: () => questClaim('ach', a.id), onGo: GAME_GO[a.g] ? () => go(GAME_GO[a.g]) : null })));
  }
  // ---- chấm đỏ "có gì mới": hiện khi có việc đã xong mà chưa từng thấy trong bảng; mở bảng là tắt ----
  let qTab = 'quest';
  const journeyIds = () => GD && GD.enabled() ? GD.TASKS.filter(t => GD.isDone(t.id) && !GD.isClaimed(t.id)).map(t => 'j:' + t.id).concat((() => { const p = GD.progress(); return p.done >= p.total && !p.bonus ? ['j:bonus'] : []; })()) : [];
  const qUnseen = () => LQ ? LQ.unseen(localStorage, today(), 'quest', journeyIds()) : 0;
  const aUnseen = () => LQ ? LQ.unseen(localStorage, today(), 'ach') : 0;
  function setQTab(t) {
    qTab = t; $('qtQuest').hidden = t !== 'quest'; $('qtAch').hidden = t !== 'ach';
    document.querySelectorAll('.qTabs [data-qt]').forEach(b => { b.classList.toggle('on', b.dataset.qt === t); b.setAttribute('aria-selected', b.dataset.qt === t); });
    if (!$('guideOvl').hidden && LQ) { LQ.markSeen(localStorage, today(), t, t === 'quest' ? journeyIds() : undefined); }
    paint();
  }
  document.querySelectorAll('.qTabs [data-qt]').forEach(b => { b.onclick = () => { if (window.LumaSound) LumaSound.tap(); setQTab(b.dataset.qt); }; });
  // Nhận tất cả: gom mọi phần thưởng đang chờ của tab (nhiệm vụ ngày và tuần + rương + thưởng cũ + hành trình tân thủ, hoặc mọi thành tựu) thành MỘT lần nhận
  function claimableAll(group) {
    const out = { n: 0, gold: 0, chips: 0 };
    if (!LQ) return out;
    const v = LQ.view(localStorage, today());
    if (group === 'ach') v.ach.forEach(a => { if (a.done && !a.claimed) { out.n++; out.gold += a.gold; } });
    else {
      LQ.waiting(v).forEach(q => { out.n++; out.gold += q.gold; out.chips += q.chips; });
      if (GD && GD.enabled()) {
        GD.TASKS.forEach(t => { if (GD.isDone(t.id) && !GD.isClaimed(t.id)) { out.n++; out.gold += t.gold; } });
        const p = GD.progress(); if (p.done >= p.total && !p.bonus) { out.n++; out.gold += GD.BONUS; }
      }
    }
    return out;
  }
  async function claimAll(group) {
    let gold = 0, chips = 0, n = 0;
    if (group === 'ach') {
      LQ.view(localStorage, today()).ach.forEach(a => { if (a.done && !a.claimed) { const r = LQ.claim(localStorage, today(), 'ach', a.id); if (r) { gold += r.gold; chips += r.chips || 0; n++; } } });
    } else {
      LQ.waiting(LQ.view(localStorage, today())).forEach(q => { const r = LQ.claim(localStorage, today(), q.kind, q.id); if (r) { gold += r.gold; chips += r.chips; n++; } });
      if (GD && GD.enabled()) {
        GD.TASKS.forEach(t => { if (GD.isDone(t.id) && !GD.isClaimed(t.id)) { const g = GD.claim(t.id); if (g) { gold += g; n++; } } });
        const p = GD.progress(); if (p.done >= p.total && !p.bonus) { const g = GD.claimBonus(); if (g) { gold += g; n++; } }
      }
    }
    if (!n) return;
    evGrant({ gold, chip: chips }, 'quest', { title: 'Phần thưởng nhiệm vụ', name: `${n} phần thưởng` });
    await syncGoldDelta(gold);
    if (LQ) LQ.markSeen(localStorage, today(), group === 'ach' ? 'ach' : 'quest', group === 'ach' ? undefined : journeyIds());
    paintGuide(); paintGuideBanner();
  }
  function paintClaimAll() {
    [['qAllQ', 'quest'], ['qAllA', 'ach']].forEach(([id, grp]) => {
      const b = $(id); if (!b) return; const c = claimableAll(grp);
      b.hidden = c.n < 1;                          // có thưởng chờ là hiện, để luôn thấy nút ở đúng một chỗ
      b.innerHTML = `Nhận tất cả +${c.gold}<i class="goldI"></i>` + (c.chips ? ` +${C.fmt(c.chips)}<i class="chipI"></i>` : ''); b.setAttribute('aria-label', 'Nhận tất cả phần thưởng');
      b.onclick = () => claimAll(grp);
    });
  }
  async function questClaim(kind, id) {
    const r = LQ.claim(localStorage, today(), kind, id); if (!r) return; if (window.LumaSound) LumaSound.claim();
    evGrant({ gold: r.gold, chip: r.chips }, 'quest');
    await syncGoldDelta(r.gold);
    if (LQ) LQ.markSeen(localStorage, today(), kind === 'ach' ? 'ach' : 'quest', kind === 'ach' ? undefined : journeyIds());
    toast(`Xong nhiệm vụ: +${r.gold} Vàng` + (r.chips ? ` · +${C.fmt(r.chips)} Chip` : '') + '!'); paintGuide(); paintGuideBanner();
  }
  async function guideClaim(id) {
    const g = GD.claim(id); if (!g) return; if (window.LumaSound) LumaSound.claim();
    syncSharedWallet(); st.gold = (st.gold || 0) + g; ls.set(K_STATE, JSON.stringify(st)); writeSW('guide'); paint(); if (window.LumaGold) LumaGold.gain(g);
    await syncGoldDelta(g);
    toast(`Xong nhiệm vụ: +${g} Vàng!`); paintGuide(); paintGuideBanner();
  }
  async function guideClaimBonus() {
    const g = GD.claimBonus(); if (!g) return;
    syncSharedWallet(); st.gold = (st.gold || 0) + g; ls.set(K_STATE, JSON.stringify(st)); writeSW('guide'); paint(); reward({ title: 'Hoàn tất hành trình tân thủ', gold: g, tier: 5 });
    await syncGoldDelta(g);
    paintGuide(); paintGuideBanner();
  }
  function paintQuestDot() {
    const open = !$('guideOvl').hidden, q = qUnseen(), ac = aUnseen();
    const n = q + ac, d = $('qDot');
    if (d) { d.hidden = !n; d.textContent = ''; }
    const dq = $('qtDotQ'), da = $('qtDotA');
    if (dq) dq.hidden = !(q && !(open && qTab === 'quest')); if (da) da.hidden = !(ac && !(open && qTab === 'ach'));
    const ci = $('ciDot'); if (ci) { const info = C.parseDay(today()), c = st.checkin || {}; ci.hidden = (c.month === info.ym && (c.days || []).indexOf(info.d) >= 0) || ls.get('lpCiSeen') === today(); }
    paintLuckyDot();
    return n;
  }
  function paintGuideBanner() {
    paintQuestDot();
    const b = $('gdBan'); if (!b || !GD) return;
    const p = GD.progress(), nx = GD.next(), qn = LQ ? LQ.ready(localStorage, today()) : 0;
    const ready = qUnseen() > 0;
    const jDone = p.done >= p.total && p.bonus;
    b.hidden = !GD.enabled() || (jDone && !qn);
    $('gdTitle').textContent = jDone ? '' : `${p.done}/${p.total}`;
    $('gdSub').innerHTML = ready ? '<span class="tdGift">★</span>' : ''; $('gdBan').title = nx ? `Tiếp theo: ${nx.title} (+${nx.gold} Vàng)` : '';
    b.classList.toggle('glow', ready);
  }
  const TOUR_2D = [
    { sel: '#ltabs button[data-tab="settings"]', title: 'Đăng nhập Google', text: 'Vào Cài đặt để lưu Vàng, Chip, cá, kỷ lục khi đổi máy.' },
    { title: 'Chào mừng đến LUMA Plaza', text: 'Sảnh chung của nhiều game. Chạm “Tiếp” nhé.' },
    { sel: '#btnGold', title: 'Vàng và Chip', text: 'Chơi, điểm danh, làm nhiệm vụ để có Vàng. Vàng đổi được sang Chip để chơi LUMA CARD; đổi Chip về Vàng mất phí 10%.' },
    { sel: '#evBan', title: 'Quà mỗi ngày', text: 'Điểm danh mỗi ngày, đủ 7 ngày thưởng lớn.' },
    { sel: '#pokerCard', title: 'Chọn game để chơi', text: 'Mỗi thẻ là một game. Thanh dưới: Kho Vàng, Nhiệm vụ, Bạn bè, Cài đặt.' },
    { title: 'Xong rồi! Nhận thêm Vàng nhé', text: 'Hoàn thành “Hành trình tân thủ” nhận 13 Vàng.', cta: 'Xem hành trình' }
  ];
  function startTour2d() {
    if (!GD || EMBED) return;
    const t = TOUR_2D.slice();
    GD.tour(t, 'lobby2d', { laterText: 'Để sau', onEnd: ok => { if (ok) openOvl('guideOvl', 'hub'); } });
  }
  if (GD) {
    if ($('gdBan')) $('gdBan').onclick = () => openOvl('guideOvl', 'hub');
    if ($('lkBan')) { $('lkBan').onclick = openEvents; $('lkBan').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') openEvents(); }; }
    if ($('pfAch')) $('pfAch').onclick = () => { qWant = 'ach'; openOvl('guideOvl', 'events'); };
    if ($('gdReplay')) $('gdReplay').onclick = () => { closeAll(); if (EMBED) toParent({ tour: 1 }); else startTour2d(); };
    if ($('oGuide')) $('oGuide').onchange = () => { GD.setEnabled($('oGuide').checked); paintGuideBanner(); toParent({ guide: GD.enabled() ? 1 : 0 }); toast(GD.enabled() ? 'Đã bật hướng dẫn gợi ý.' : 'Đã tắt hướng dẫn. Bật lại bất cứ lúc nào trong Cài đặt.'); };
    if ($('btnFullscreen')) {
      const fsDoc = () => { try { return (window.top && window.top.document) || document; } catch (e) { return document; } };
      const syncFs = () => { const d = fsDoc(); const on = !!(d.fullscreenElement || d.webkitFullscreenElement), sp = $('btnFullscreen').querySelector('span'); if (sp) sp.textContent = on ? 'Thu nhỏ' : 'Toàn màn hình'; $('btnFullscreen').setAttribute('aria-label', on ? 'Thoát toàn màn hình' : 'Toàn màn hình'); };
      $('btnFullscreen').onclick = () => {
        const d = fsDoc(), root = d.documentElement;
        if (d.fullscreenElement || d.webkitFullscreenElement) {
          const ex = d.exitFullscreen || d.webkitExitFullscreen;
          if (ex) ex.call(d);
        } else {
          const req = root.requestFullscreen || root.webkitRequestFullscreen;
          if (!req) { toast('Trình duyệt này không hỗ trợ toàn màn hình (trên iPhone hãy Thêm vào MH chính).'); return; }
          try { const p = req.call(root, { navigationUI: 'hide' }); if (p && p.catch) p.catch(() => toast('Không bật được toàn màn hình.')); } catch (e) { toast('Không bật được toàn màn hình.'); }
        }
      };
      try { fsDoc().addEventListener('fullscreenchange', syncFs); } catch (e) {}
      syncFs();
    }
    document.addEventListener('lpguide', () => { paintGuide(); paintGuideBanner(); });
    addEventListener('focus', () => { paintGuideBanner(); });
    addEventListener('pageshow', () => { paintGuideBanner(); });
    paintGuideBanner();
    if (!EMBED && /^(?:|\/|.*\/index\.html)$/.test(location.pathname) && !(document.getElementById('lobby').hidden)) GD.autoTour(TOUR_2D, 'lobby2d', { laterText: 'Để sau', onEnd: ok => { if (ok) openOvl('guideOvl', 'hub'); } }, 1800);
  }

  // ---------- gắn sự kiện ----------
  $('evBan').onclick = () => openOvl('checkinOvl', 'checkin');
  if ($('evCheck')) $('evCheck').onclick = () => openOvl('checkinOvl', 'checkin');
  $('ciGo').onclick = () => {
    if ($('ciGo').dataset.mode === 'makeup' && nextMakeupDay) doMakeup(nextMakeupDay);
    else doCheckin();
  };
  $('btnGold').onclick = $('btnChip').onclick = () => openOvl('vaultOvl', 'vault');
  $('vShop').onclick = () => openOvl('shopOvl', 'hub');
  if ($('evVault')) $('evVault').onclick = () => openOvl('vaultOvl', 'vault');
  $('lMe').onclick = $('lWho').onclick = () => openOvl('profileOvl', 'hub');
  function saveNameNow() {
    const nm = $('pfNameIn').value.trim().slice(0, 18) || 'Bạn';
    $('pfNameIn').value = nm;
    ls.set('lpName', nm);
    paint();
    $('pfNameIn').blur();
    toast('Đã đổi tên thành "' + nm + '".');
    frPoll(false);
  }
  if ($('pfNameSave')) $('pfNameSave').onclick = saveNameNow;
  if ($('pfNameIn')) $('pfNameIn').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); saveNameNow(); } };
  $('avFile').onchange = e => {                                // ảnh từ máy → vuông 192 px, cắt giữa, JPEG; chỉ lưu trên máy này
    const file = e.target.files && e.target.files[0]; e.target.value = '';
    if (!file || !/^image\//.test(file.type)) { if (file) toast('Hãy chọn một tệp ảnh'); return; }
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const n = 192, c = document.createElement('canvas'); c.width = c.height = n;
      const k = Math.min(im.naturalWidth, im.naturalHeight), sx = (im.naturalWidth - k) / 2, sy = (im.naturalHeight - k) / 2.6;
      c.getContext('2d').drawImage(im, sx, Math.max(0, sy), k, k, 0, 0, n, n); URL.revokeObjectURL(url);
      try { ls.set('lpPhoto', c.toDataURL('image/jpeg', .86)); ls.set('lpAvatar', 'photo'); } catch (err) { toast('Máy hết chỗ lưu ảnh'); return; }
      pickAv = 'photo'; $('pfAv').style.backgroundImage = `url(${avatarUrl('photo')})`; $('avPop').hidden = true; paint(); toast('Đã đặt ảnh của bạn làm avatar.');
    };
    im.onerror = () => { URL.revokeObjectURL(url); toast('Không đọc được ảnh này'); };
    im.src = url;
  };
  const openAvPop = () => { paintAvGrid(); $('avPop').hidden = false; };
  $('pfAv').onclick = openAvPop; $('pfAv').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openAvPop(); } };
  $('avPopX').onclick = () => { $('avPop').hidden = true; };
  $('avPop').onclick = e => { if (e.target === $('avPop')) $('avPop').hidden = true; };
  $('pfSave').onclick = () => {
    const nm = $('pfNameIn').value.trim().slice(0, 18) || 'Bạn';
    ls.set('lpName', nm);
    paint(); lui();
    toast('Đã lưu hồ sơ chung cho toàn LUMA Plaza.');
    frPoll(false);
  };
  if ($('pfOpenAcct')) $('pfOpenAcct').onclick = () => openOvl('settingsOvl', 'settings');
  if ($('evEvent')) $('evEvent').onclick = openEvents;
  $('acctSync').onclick = () => syncWallet(true);
  $('acctLogout').onclick = () => {
    try { window.google && google.accounts && google.accounts.id.disableAutoSelect(); } catch (e) {}
    acct = null; ls.del('lpSrvW'); saveAcct(); paint();
    toast('Đã đăng xuất khỏi LUMA Plaza.');
  };
  if ($('acctDel')) $('acctDel').onclick = async () => {
    if (!await LumaConfirm.ask({ kicker: 'TÀI KHOẢN', title: 'Xóa dữ liệu trên máy chủ?', lines: ['Ví, bản lưu, hồ sơ bạn bè và tin nhắn trên máy chủ bị xóa vĩnh viễn, rồi đăng xuất.', 'Tiến trình trên máy này vẫn giữ.'], okText: 'NHẤN GIỮ ĐỂ XÓA', cancelText: 'GIỮ LẠI', giu: true, hold: true })) return;
    try {
      if (!await FL.forget()) { toast('Chưa xóa được, thử lại sau.'); return; }
      frMe = frData = null; paintFriendsBadge();
      const r = await api('DELETE', '/save');
      if (r.ok) { acct = null; ls.del('lpSrvW'); saveAcct(); paint(); toast('Đã xóa dữ liệu trên máy chủ và đăng xuất.'); }
      else toast('Chưa xóa được, thử lại sau.');
    } catch (e) { toast('Chưa xóa được, thử lại sau.'); }
  };

  // Cài đặt chung toàn Plaza (lpPrefs)
  [['oSfx', 'sfx'], ['oMusic', 'music'], ['oHap', 'hap'], ['oCalm', 'calm']].forEach(([id, k]) => {
    $(id).onchange = () => { prefs[k] = $(id).checked; savePrefs(); };
  });
  document.querySelectorAll('[data-gset]').forEach(b => { b.onclick = () => { prefs.gfx = +b.dataset.gset; if (!prefs.gfx) localStorage.removeItem('lpGfxAuto'); savePrefs(); if (window.LumaGfx) LumaGfx.refresh(); paintPrefsUI(); }; });
  $('oMvol').oninput = () => { prefs.mvol = +$('oMvol').value / 100; savePrefs(); };
  $('oSvol').oninput = () => { prefs.svol = +$('oSvol').value / 100; savePrefs(); };

  // Góp ý & Ghi công Plaza
  $('btnOpenFb').onclick = () => { openOvl('fbOvl', 'settings'); setTimeout(() => $('fbMsg').focus(), 120); };
  $('btnOpenCred').onclick = () => openOvl('credOvl', 'settings');
  // Hướng dẫn cài ra màn hình (ẩn khi đã mở từ màn hình chính)
  if ($('btnInstall')) {
    const inst = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
    if (inst) $('btnInstall').hidden = true;
    $('btnInstall').onclick = () => { const u = new URL('cai-dat.html', location.href).href; if (document.documentElement.classList.contains('trongGame')) return go(u); try { const W = window.top || window; if (W.LumaBack) { W.LumaBack.bang = layMo(); W.LumaBack.ghi(); } W.location.href = u; } catch (e) { location.href = u; } };
  }
  // Kiểu sảnh: mặc định 3D. Ở Sảnh 3D chỉ đổi sang 2D được tại đây (Cài đặt, ngay dưới mức đồ họa); Sảnh 2D có thêm nút 3D ở ngoài. Mở từ trong game thì ẩn hàng này.
  const doiSanh = k => { if (k === '2d') ls.set('lpSanh2d', '1'); else ls.del('lpSanh2d'); if (k === (EMBED ? '3d' : '2d')) return; go(k === '2d' ? 'index.html?lobby=2d' : 'sanh3d/index.html'); };
  document.querySelectorAll('[data-sanh]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.sanh === (EMBED ? '3d' : '2d')); b.onclick = () => doiSanh(b.dataset.sanh); });
  $('btnGo3d').onclick = () => doiSanh('3d');
  if (EMBED) {     // trong sảnh 3D: giữ listener postMessage mở/đóng bảng
    addEventListener('message', e => {
      if (e.origin !== location.origin || !e.data || !e.data.lp) return;
      const m = { vault: ['vaultOvl', 'vault'], shop: ['shopOvl', 'hub'], checkin: ['checkinOvl', 'checkin'], friends: ['friendsOvl', 'friends'], board: ['boardOvl', 'hub'], settings: ['settingsOvl', 'settings'], profile: ['profileOvl', 'hub'],
        feedback: ['fbOvl', 'settings'], credits: ['credOvl', 'settings'], guide: ['guideOvl', 'hub'] }[e.data.open];
      if (e.data.open) chong = [];
      if (/^mo:/.test(e.data.open)) khoiPhuc(e.data.open.slice(3)); else if (/^chat:/.test(e.data.open)) openFriendChat(e.data.open.slice(5)); else if (e.data.open === 'events') openOvl('guideOvl', 'events'); else if (e.data.open === 'lucky') openEvents(); else if (m) openOvl(m[0], m[1]); else if (e.data.close) closeAll();
    });
  }
  $('fbSend').onclick = async () => {
    const msg = $('fbMsg').value.trim();
    if (msg.length < 3) { toast('Viết vài chữ trước khi gửi nhé.'); $('fbMsg').focus(); return; }
    const b = $('fbSend'); b.disabled = true; b.textContent = 'Đang gửi…';
    try {
      const r = await fetch(apiBase() + '/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ msg, contact: $('fbWho').value.trim(), ver: 'plaza ' + $('lpVer').textContent.trim(), plat: /iPhone|iPad|iPod/.test(navigator.userAgent) ? 'ios-web' : 'web', ...(frOff() ? {} : { c: (lsJ(K_ME) || {}).c, k: (lsJ(K_ME) || {}).k }) })
      });
      if (r.status === 429) toast('Bạn đã gửi nhiều góp ý, nghỉ một lát rồi gửi tiếp nhé.');
      else if (!r.ok) throw new Error(r.status);
      else { $('fbMsg').value = ''; lui(); toast('Cảm ơn bạn! Góp ý đã tới tác giả.'); }
    } catch (e) { toast('Chưa gửi được (mạng?). Lời nhắn vẫn còn, thử lại nhé.'); }
    finally { b.disabled = false; b.textContent = 'Gửi góp ý'; }
  };

  // Bạn bè Plaza
  $('frIn').oninput = () => { $('frIn').value = $('frIn').value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8); };
  const doAddFriend = async () => {
    const c = $('frIn').value;
    if (c.length !== 8) { toast('Mã bạn có 8 chữ.'); return; }
    $('frAddB').disabled = true;
    const r = await frCall('add', { to: c });
    $('frAddB').disabled = false;
    if (!r) toast('Chưa nối được máy chủ bạn bè.');
    else if (r.err) toast(r.err);
    else { $('frIn').value = ''; toast((r.friends || []).some(f => f.code === c) ? 'Đã thành bạn bè Plaza.' : 'Đã gửi lời kết bạn.'); frPoll(true); }
  };
  $('frAddB').onclick = doAddFriend;
  $('frIn').onkeydown = e => { if (e.key === 'Enter') doAddFriend(); };
  $('frCopy').onclick = () => frData && copyText(frData.code, 'mã bạn ' + frData.code);
  $('frShare').onclick = () => {
    if (!frData) return;
    const text = `Kết bạn với mình trên LUMA Plaza: mở Bạn bè, nhập mã ${frData.code}`;
    if (navigator.share) navigator.share({ title: 'LUMA Plaza', text }).catch(() => {}); else copyText(frData.code, 'mã bạn ' + frData.code);
  };

  document.querySelectorAll('[data-close]').forEach(b => { b.onclick = lui; });
  $('pfTu').onclick = $('pfKh').onclick = () => LumaShop.tuDo('frame');
  if (EMBED) { document.addEventListener('click', e => { if (e.target === document.documentElement || e.target === document.body || e.target === $('stageWrap')) lui(); }); }
  $('lbBan').onclick = () => openOvl('boardOvl', 'hub');
  document.querySelectorAll('.ovl').forEach(o => { o.onclick = e => { if (e.target === o) lui(); }; });
  document.querySelectorAll('#ltabs button').forEach(b => {
    b.onclick = () => {
      const t = b.dataset.tab; chong = []; anHet();
      if (t === 'vault') openOvl('vaultOvl', 'vault');
      else if (t === 'checkin') openOvl('checkinOvl', 'checkin');
      else if (t === 'events') openOvl('guideOvl', 'events');
      else if (t === 'friends') openOvl('friendsOvl', 'friends');
      else if (t === 'settings') openOvl('settingsOvl', 'settings');
      else closeAll();
    };
  });

  if ('serviceWorker' in navigator && !isLocal) navigator.serviceWorker.register('sw.js').catch(() => {});
  addEventListener('storage', e => { if (e.key === K_SW && syncSharedWallet()) paint(); });
  addEventListener('pageshow', () => { if (syncSharedWallet()) paint(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && syncSharedWallet()) paint(); });
  paint();
  if (EMBED) toParent({ ready: 1 });
  dragScroll($('zones'), 'x');
  dragScroll($('pgHome'), 'y');
  if (loggedIn()) syncWallet(false).then(() => LumaShop.luuMay());
  setTimeout(() => { frPoll(false); setInterval(() => frPoll(!$('friendsOvl').hidden || !$('boardOvl').hidden), 30000); }, 1600);

  // Hỗ trợ mở thẳng bảng từ link của game con (?open=settings|feedback|credits|friends)
  const thamSo = new URLSearchParams(location.search), openQ = thamSo.get('open') || (() => { try { const m = EMBED ? null : sessionStorage.getItem('lpMo'); if (m) sessionStorage.removeItem('lpMo'); return m; } catch (e) { return null; } })();
  if (!EMBED && !openQ && window.LumaBack && LumaBack.moLai) khoiPhuc(LumaBack.moLai);      // lùi từ game về: mở lại đúng bảng đã đi ra
  if (openQ === 'settings') openOvl('settingsOvl', 'settings');
  else if (openQ === 'feedback') openOvl('fbOvl', 'settings');
  else if (openQ === 'credits') openOvl('credOvl', 'settings');
  else if (openQ === 'friends') openOvl('friendsOvl', 'friends');
  else if (openQ === 'board') openOvl('boardOvl', 'hub');
  else if (openQ === 'quests') openOvl('guideOvl', 'events');
  if (!EMBED && !window.lpDi && (openQ || thamSo.get('chat'))) { const u = new URL(location.href); u.searchParams.delete('open'); u.searchParams.delete('chat'); history.replaceState(history.state, '', u.href); }   // tải lại trang không mở bảng lần nữa
  { const chatQ = thamSo.get('chat'); if (chatQ && /^[A-Z0-9]{8}$/.test(chatQ)) openFriendChat(chatQ); }
})();
