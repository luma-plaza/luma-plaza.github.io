/* Trang quản trị LUMA Plaza: phần khung (đăng nhập, tải dữ liệu, gửi lệnh, đổi mục). Mỗi mục một tệp trong man/, đăng ký vào QT.man và QT.nut.
   Máy chủ (server/src/admin.js) kiểm quyền ở mọi lệnh; trang này không giữ bí mật nào.
   Dữ liệu từ ngoài vào (tên, góp ý, chế độ, câu lỗi) luôn qua QT.esc() trước khi vẽ.

   Viết một mục:  QT.man.x = () => 'chuỗi HTML'  (đọc QT.D, QT.S; không tự gắn sự kiện)
                  nút có data-v="tên" → QT.nut.tên(nút) · ô nhập có data-go="tên" → QT.go.tên(ô) mỗi lần gõ
   QT.D  dữ liệu máy chủ trả về:
     now, nay 'yyyy-mm-dd' (giờ Việt Nam)
     ng    [{c mã, name, lv, rk, av, g game, s chế độ, gd Vàng, pc Chip, q quà chờ, khoa, on, seen, t0 vào đầu, cu 1 = không rõ ngày vào đầu, ng số ngày đã vào, tg {game: ms}}]
     ngay  14 ngày, mới nhất trước, có thể thiếu ngày không ai vào: [{d, n người mới, u {mã: ms chơi trong ngày}, g {game: {ms, u [mã]}}}]   (game 'plaza' = đứng ở sảnh; ms trong u tính cả sảnh)
     ql    tỉ lệ quay lại theo ngày vào đầu, chỉ có ngày có người mới, mới nhất trước: [{d, n, d1, d7}] (d1: vào lại hôm sau; d7: vào lại trong 7 ngày sau; null = chưa đủ ngày)
     loi   lỗi game tự báo, chưa xử lý trước: [{k, g, msg, src 'tệp:dòng', ver bản gần nhất, n lần, u số máy, may {ios, android, pc: lần}, t0, t, done, lai 1 = đã xử lý mà gặp lại}]
     gy    góp ý [{k, t, msg, contact, ver, plat, done, c + name người gửi (chỉ khi gửi kèm mã), tl câu trả lời [{i, x, g, t}]}] · cfg {tb {x, het}, hen {x, tu, het} tin hẹn giờ | null, dong {game: {x, t, mo giờ tự mở}}} · log nhật ký [{t, a, x, c}]
     vang  {ngay [{d, v tổng Vàng | null, c tổng Chip | null, vt, vg, ct, cg tăng giảm}], top {v1, v7, c1, c7: [{c mã, n tăng ròng, m ngày tăng nhiều nhất}]}} · ngay[].m {game: {chế độ: ms}}
     ban   bàn Card online đang có người: [{n người, may ghế máy, m 'cash'|'sng', r tên phòng, t0}]
     dot   đợt quà nhiều người, mới nhất trước: [{i, nhom, g, x, t, n số người, xong, bo không nhận được, con còn chờ gửi}] */
(function () {
  'use strict';
  const $ = i => document.getElementById(i), DEV = /[?&]srv=dev/.test(location.search), API = DEV ? 'http://127.0.0.1:8787' : 'https://luma-poker.haiduy2405.workers.dev';
  const MAU = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && (location.search.match(/[?&]mau=(\d+)/) || [])[1];      // xem với dữ liệu mẫu, chỉ trên máy người làm: ?mau=<số người>
  const TEN = { plaza: 'Sảnh', blocks: 'Blocks', reef: 'Reef', swim: 'Swim', poker: 'Card', bonbon: 'Bonbon', slice: 'Slice', roe: 'Roe' }, VN = { timeZone: 'Asia/Ho_Chi_Minh' };
  const doc = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  // phiên sống 180 ngày nhưng quản trị chỉ nhận phiên cấp trong 30 ngày gần đây: còn hơn 150 ngày mới dùng được
  const khoa = () => { for (const k of ['lpAdm', 'lpPlazaAcct', 'lpAcct']) { const a = doc(k); if (a && a.token && a.exp - Date.now() > 150 * 864e5) return a.token; } return ''; };
  const S = { muc: 'tong', ai: '', form: '', ky: 1, tim: '', loc: '', hop: 'loi' };                                            // trạng thái màn hình; đổi mục thì xóa ai, form
  let D = null, hen = 0, ban = false;
  const Q = window.QT = {
    man: {}, nut: {}, go: {}, S, DEV, MAU, TEN, GAME: Object.keys(TEN).slice(1), get D() { return D; }, $,
    esc: s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), so: n => (Math.floor(n) || 0).toLocaleString('vi-VN'),
    phut: ms => { const m = Math.round(ms / 60000); return m < 60 ? m + ' phút' : Math.floor(m / 60) + ' giờ ' + (m % 60 ? m % 60 + ' phút' : ''); },
    truoc: t => { const m = Math.floor((D.now - t) / 60000); return m < 1 ? 'vừa xong' : m < 60 ? m + ' phút trước' : m < 1440 ? Math.floor(m / 60) + ' giờ trước' : Math.floor(m / 1440) + ' ngày trước'; },
    ngay: t => new Date(t).toLocaleDateString('vi-VN', VN), gio: t => new Date(t + 7 * 3600e3).toISOString().replace(/^\d+-(\d+)-(\d+)T(\d+:\d+).*$/, '$3 $2/$1'),
    luiNgay: (d, n) => new Date(Date.parse(d) - n * 864e5).toISOString().slice(0, 10), dm: d => d.slice(8) + '/' + d.slice(5, 7),
    ma: () => Array.from(crypto.getRandomValues(new Uint8Array(12)), x => (x % 36).toString(36)).join(''), goi,
    // ô chọn giờ luôn là giờ Việt Nam, dù điện thoại đang ở múi giờ nào. docGio: 0 = bỏ trống, null = giờ sai (đã báo)
    oGio: nhan => `<label>${nhan}<input id="ft" type="datetime-local" min="${new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16)}"></label>`,
    docGio: () => { const f = $('ft'); if (f.validity && f.validity.badInput) { bao('Chọn đủ ngày và giờ nhé.'); return null; } if (!f.value) return 0; const t = Date.parse(f.value.slice(0, 16) + ':00+07:00'); if (t > Date.now()) return t; bao('Giờ hẹn đã qua, chọn lại nhé.'); return null; }, ve, lam, bao
  };
  function bao(x) { const b = $('bao'); b.textContent = x; b.classList.add('on'); clearTimeout(bao.t); bao.t = setTimeout(() => b.classList.remove('on'), 2800); }

  async function goi(o) {
    if (MAU) { if (!window.MAU_QT) await new Promise((r, j) => { const s = document.createElement('script'); s.src = '../tools/mau-quan-tri.js'; s.onload = r; s.onerror = j; document.head.appendChild(s); }); return o.a === 'xem' ? MAU_QT(+MAU) : window.MAU_LENH && MAU_LENH(o, +MAU) || { ok: true }; }
    const r = await fetch(API + '/admin', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + khoa() }, body: JSON.stringify(o) });
    const j = await r.json(); if (r.status === 401 || r.status === 403) throw Object.assign(new Error('quyen'), { st: r.status, id: j.id }); return j;
  }
  async function tai(im) {
    clearTimeout(hen); hen = setTimeout(() => tai(true), 30000);
    if (im && (document.hidden || ban)) return;
    if (!MAU && !khoa()) return cua();
    try { D = await goi({ a: 'xem' }); }
    catch (e) { if (e.st) return cua(e); if (!D) $('ruot').innerHTML = '<div class="vao"><p>Chưa nối được máy chủ.</p><button type="button" data-v="tai">Thử lại</button></div>'; else if (!im) bao('Chưa nối được máy chủ.'); return; }
    $('dau').hidden = $('muc').hidden = false; dauTrang();
    if (!S.form && !(im && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName))) ve();      // đang gõ dở thì chỉ cập nhật đầu trang
  }
  // gửi một lệnh rồi tải lại; trả true nếu xong
  async function lam(o, xong, nut) {
    if (ban) return false; ban = true; if (nut) nut.disabled = true;
    try { const r = await goi(o); if (r.err) { bao(r.err); return false; } bao(xong); S.form = ''; D = await goi({ a: 'xem' }); dauTrang(); ve(); return true; }
    catch (e) { if (e.st) cua(e); else bao('Chưa gửi được, thử lại nhé.'); return false; }
    finally { ban = false; if (nut) nut.disabled = false; }
  }
  function dauTrang() {
    const n = D.ngay.find(x => x.d === D.nay), g = D.gy.filter(x => !x.done).length + D.loi.filter(x => !x.done).length;
    $('sOn').textContent = D.ng.filter(p => p.on).length; $('sNay').textContent = n ? Object.keys(n.u).length : 0; $('sMoi').textContent = n ? n.n : 0;
    $('luc').textContent = new Date(D.now).toLocaleTimeString('vi-VN', Object.assign({ hour: '2-digit', minute: '2-digit' }, VN)); $('gyN').hidden = !g; $('gyN').textContent = g > 99 ? '99+' : g;
  }
  function ve() { document.querySelectorAll('#muc button').forEach(b => { if (b.dataset.m === S.muc) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }); $('ruot').innerHTML = Q.man[S.muc](); }

  // ---- cửa đăng nhập ----
  function cua(e) {
    clearTimeout(hen); D = null; S.form = ''; $('dau').hidden = $('muc').hidden = true;
    $('ruot').innerHTML = `<div class="vao"><h1>Quản trị LUMA Plaza</h1>${e && e.st === 403 ? `<p>Tài khoản này chưa có quyền. Mã tài khoản:</p><code>${Q.esc(e.id)}</code><p class="phu">Thêm mã này vào bí mật ADMIN_SUBS trên máy chủ, hoặc đăng nhập tài khoản khác.</p>` : '<p>Đăng nhập bằng tài khoản Google của chủ game.</p><p class="phu">Trang này hỏi lại đăng nhập mỗi 30 ngày.</p>'}<div id="gg"></div>${e && e.st === 403 ? '<button type="button" data-v="tai">Thử lại</button>' : ''}</div>`;
    const nut = () => { google.accounts.id.initialize({ client_id: PLAZA_CORE.GOOGLE_CLIENT_ID, callback: vao }); if ($('gg')) google.accounts.id.renderButton($('gg'), { theme: 'filled_black', size: 'large', shape: 'pill', text: 'signin_with', locale: 'vi', width: 260 }); };
    if (window.google && google.accounts) return nut();
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = nut; s.onerror = () => { if ($('gg')) $('gg').textContent = 'Không tải được nút đăng nhập Google.'; }; document.head.appendChild(s);
  }
  async function vao(r) {
    try { const j = await (await fetch(API + '/auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: r.credential }) })).json(); if (!j.token) throw 0; localStorage.setItem('lpAdm', JSON.stringify({ token: j.token, exp: j.exp })); tai(); }
    catch (e) { bao('Đăng nhập chưa thành công, thử lại nhé.'); }
  }

  Q.chay = async f => { if (ban) return; ban = true; try { await f(); } catch (e) { if (e.st) cua(e); else bao('Chưa gửi được, thử lại nhé.'); } finally { ban = false; } };      // việc gồm nhiều lệnh nối nhau (quà nhiều người, bảng rank)
  Q.lai = async () => { D = await goi({ a: 'xem' }); dauTrang(); ve(); };
  const den = (m, them) => { S.muc = m; S.ai = S.form = ''; Object.assign(S, them); ve(); $('ruot').scrollTop = 0; };
  Object.assign(Q.nut, {
    tai: () => tai(), huy: () => { S.form = ''; ve(); },
    den: b => den(b.dataset.m, b.dataset.hop ? { hop: b.dataset.hop } : b.dataset.loc !== undefined ? { loc: b.dataset.loc, tim: '' } : {}),       // nhảy sang mục khác: data-m, kèm data-hop hoặc data-loc
    form: b => { S.form = b.dataset.f; ve(); const f = $('fg') || $('fx'); if (f) f.focus({ preventScroll: true }); const c = document.querySelector('.chinh'); if (c) c.scrollIntoView({ block: 'center' }); }
  });
  $('ruot').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b && !b.disabled && Q.nut[b.dataset.v]) Q.nut[b.dataset.v](b); });
  $('ruot').addEventListener('input', e => { const f = Q.go[e.target.dataset.go]; if (f) f(e.target); });
  $('muc').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) den(b.dataset.m); });
  $('taiLai').onclick = () => tai(); document.addEventListener('visibilitychange', () => { if (!document.hidden) tai(true); });
  addEventListener('DOMContentLoaded', () => tai());
})();
