/* LUMA POKER — đăng nhập Google + đồng bộ tiến trình (trình duyệt).
 * Lấy từ Bí Trận Kỳ 1.0.3 (index.html, phần "tài khoản Google"), đã chạy thật trên web 20/12/2026:
 *  - Web: Google Identity Services (nút chính thức của Google).
 *  - App Android: plugin @capgo/capacitor-social-login (Credential Manager), chỉ bật Google.
 *  - Máy chủ (server/src/vault.js) xác minh ID token, cấp khóa phiên 180 ngày, chỉ lưu mã tài khoản (sub) + tiến trình.
 *  - Gộp hai phía bằng LP_SYNC, chỉ tải lên khi có thay đổi, tự đẩy mỗi 30 giây và khi ẩn app.
 * Rủi ro đã biết: iPhone "Thêm vào màn hình chính" (PWA) hay chặn popup đăng nhập → M4 phải thử trên iPhone thật.
 * Cần LP.setup trước. Gọi LP.acctSetup({clientId, sync, onReload}).
 */
(function () {
  'use strict';
  const LP = window.LP, $ = LP.$, C = LP.cfg;
  let A = null, SY = null, CID = '', onReload = () => {}, lastSynced = null, busy = false, gisReady = false;
  const KEY = () => C.key + 'Acct';
  const on = () => !!(CID && C.api && A && A.token && A.exp > Date.now());
  const store = () => A ? LP.ls.set(KEY(), JSON.stringify(A)) : LP.ls.del(KEY());
  function jwt(t) { try { const b = t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'); return JSON.parse(decodeURIComponent(escape(atob(b + '==='.slice((b.length + 3) % 4))))); } catch (e) { return {}; } }
  async function api(method, path, body) {
    const r = await fetch(C.api + path, { method, headers: Object.assign({ 'Content-Type': 'application/json' }, A && path !== '/auth' ? { Authorization: 'Bearer ' + A.token } : {}), body: body ? JSON.stringify(body) : undefined });
    if (r.status === 401 && path !== '/auth') { A = null; store(); paint(); LP.toast('Phiên đăng nhập đã hết, hãy đăng nhập lại để lưu tiến trình.'); throw new Error('401'); }
    if (!r.ok) throw new Error('http ' + r.status); return r.json();
  }
  async function sync(loud) {
    if (!on() || busy) return false; busy = true;
    try {
      const g = await api('GET', '/save'), local = SY.collect(LP.ls.get), merged = SY.merge(local, g.blob);
      if (!SY.same(merged, local)) { SY.apply(merged, LP.ls.set); onReload(); }
      if (!g.blob || !SY.same(merged, g.blob)) await api('PUT', '/save', { blob: merged });
      lastSynced = merged; A.at = Date.now(); store(); paint();
      if (window.G && G.srvWallet) G.srvWallet.pull();
      return true;
    } catch (e) { if (loud && e.message !== '401') LP.toast('Chưa đồng bộ được (mạng?). Sẽ tự thử lại sau.'); return false; }
    finally { busy = false; }
  }
  function push() { if (!on()) return; if (lastSynced && SY.same(SY.collect(LP.ls.get), lastSynced)) return; sync(false); }
  async function login(idToken) {
    const r = await api('POST', '/auth', { idToken }), p = jwt(idToken);
    A = { token: r.token, exp: r.exp, email: p.email || '', name: p.name || p.given_name || '', pic: p.picture || '' }; store();
    const ok = await sync(true); paint();
    if (ok) { LP.sfx('coin'); LP.toast('Đã lưu tiến trình vào tài khoản ' + (A.email || 'Google') + '.'); }
  }
  function gisLoad() {
    return new Promise((res, rej) => {
      if (window.google && google.accounts && google.accounts.id) return res();
      const sc = document.createElement('script'); sc.src = 'https://accounts.google.com/gsi/client'; sc.async = true; sc.onload = () => res(); sc.onerror = () => rej(new Error('gsi')); document.head.appendChild(sc);
    });
  }
  async function gisButton() {
    try { await gisLoad(); } catch (e) { $('gBtn').textContent = 'Không tải được nút đăng nhập Google (kiểm tra mạng).'; return; }
    if (!gisReady) {
      gisReady = true;
      google.accounts.id.initialize({ client_id: CID, auto_select: false, cancel_on_tap_outside: true,
        callback: resp => login(resp.credential).catch(() => LP.toast('Đăng nhập chưa thành công, thử lại nhé.')) });
    }
    $('gBtn').innerHTML = '';
    google.accounts.id.renderButton($('gBtn'), { theme: 'filled_black', size: 'large', shape: 'pill', text: 'signin_with', locale: (window.LpLang && LpLang.isEn) ? 'en' : 'vi', width: Math.min(300, Math.max(200, $('gBtn').clientWidth || 260)) });
  }
  async function nativeLogin() {
    const SL = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.SocialLogin;
    if (!SL) { LP.toast('Bản app này chưa có đăng nhập Google. Hãy cập nhật bản mới.'); return; }
    try {
      await SL.initialize({ google: { webClientId: CID, skipAuthOnlyAuthorizationAfterSignIn: true } });
      const r = await SL.login({ provider: 'google', options: {} }), t = r && r.result && r.result.idToken;
      if (!t) throw new Error('token'); await login(t);
    } catch (e) { LP.toast('Đăng nhập chưa thành công, thử lại nhé.'); }
  }
  function paint() {
    const box = $('acct'); if (!box) return;
    box.hidden = !(CID && C.api); if (box.hidden) return;
    const o = on(); $('acctOut').hidden = o; $('acctOn').hidden = !o;
    if (o) {
      $('acctName').textContent = A.email || A.name || 'Tài khoản Google';
      $('acctSt').textContent = A.at ? 'Đã đồng bộ với LUMA Plaza lúc ' + new Date(A.at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : 'Đang đồng bộ…';
      $('acctDel').textContent = 'Xóa dữ liệu đã lưu trên máy chủ';
    } else {
      $('acctIn').hidden = true; $('gBtn').hidden = true;
    }
  }
  LP.acctSetup = function (cfg) {
    CID = cfg.clientId || ''; SY = cfg.sync; onReload = cfg.onReload || onReload;
    try { A = JSON.parse(LP.ls.get(KEY()) || 'null') || JSON.parse(LP.ls.get('lpPlazaAcct') || 'null'); } catch (e) {}
    LP.acct = { paint, sync, login, on, get info() { return A; } };
    if (!$('acct')) return;
    const goPlaza = () => { if (window.G && G.goPlaza) { LP.close('settings'); G.goPlaza('settings'); return; } location.href = '../index.html?open=settings'; };
    if ($('acctPlaza')) $('acctPlaza').onclick = goPlaza;
    if ($('acctPlaza2')) $('acctPlaza2').onclick = goPlaza;
    $('acctIn').onclick = () => nativeLogin();
    $('acctSync').onclick = async () => { $('acctSt').textContent = 'Đang đồng bộ…'; if (await sync(true)) LP.toast('Đã đồng bộ.'); };
    $('acctLogout').onclick = () => {
      try { window.google && google.accounts && google.accounts.id.disableAutoSelect(); } catch (e) {}
      try { const SL = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.SocialLogin; SL && SL.logout({ provider: 'google' }); } catch (e) {}
      A = null; lastSynced = null; store(); paint(); if (window.G && G.srvWallet) G.srvWallet.clear(); LP.toast('Đã đăng xuất. Tiến trình trên máy này vẫn giữ nguyên.');
    };
    $('acctDel').onclick = async () => {
      if (!await LumaConfirm.ask({ kicker: 'TÀI KHOẢN', title: 'Xóa dữ liệu trên máy chủ?', lines: ['Ví, bản lưu, hồ sơ bạn bè và tin nhắn trên máy chủ bị xóa vĩnh viễn, rồi đăng xuất.', 'Tiến trình trên máy này vẫn giữ.'], okText: 'NHẤN GIỮ ĐỂ XÓA', cancelText: 'GIỮ LẠI', giu: true, hold: true })) return;
      try { if (!window.LumaFriendsLive || !await LumaFriendsLive.forget()) throw new Error('bye'); await api('DELETE', '/save'); A = null; lastSynced = null; store(); paint(); if (window.G && G.srvWallet) G.srvWallet.clear(); LP.toast('Đã xóa bản lưu trên máy chủ và đăng xuất. Tiến trình trên máy này vẫn giữ.'); }
      catch (e) { LP.toast('Chưa xóa được, thử lại sau.'); }
    };
    setInterval(push, 30000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') push(); });
    if (on()) setTimeout(() => sync(false), 1200);
    paint();
  };
})();
