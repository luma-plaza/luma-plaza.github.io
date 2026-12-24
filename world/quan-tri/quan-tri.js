/* Trang quản trị LUMA World: phần khung (đăng nhập, tải dữ liệu, gửi lệnh, đổi mục). Mỗi mục một tệp trong man/, đăng ký vào QT.man và QT.nut.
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
     bx    báo xấu, mới nhất trước: [{k, t, ly lý do, noi chat|hoso|ban, w mã + ten người bị báo, c mã + name người báo, x câu người báo gửi kèm, may 1 = người máy, done}]
     vang  {ngay [{d, v tổng Vàng | null, c tổng Chip | null, vt, vg, ct, cg tăng giảm}], top {v1, v7, c1, c7: [{c mã, n tăng ròng, m ngày tăng nhiều nhất}]}} · ngay[].m {game: {chế độ: ms}}
     ban   bàn Card online đang có người: [{n người, may ghế máy, m 'cash'|'sng', r tên phòng, t0}]
     dot   đợt quà nhiều người, mới nhất trước: [{i, nhom, g, x, t, n số người, xong, bo không nhận được, con còn chờ gửi}] */
(function () {
  'use strict';
  const $ = i => document.getElementById(i), DEV = /[?&]srv=dev/.test(location.search), API = LumaMay.api;
  const MAU = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && (location.search.match(/[?&]mau=(\d+)/) || [])[1];      // xem với dữ liệu mẫu, chỉ trên máy người làm: ?mau=<số người>
  const TEN = { plaza: 'Sảnh', blocks: 'Blocks', reef: 'Reef', swim: 'Swim', poker: 'Card', bonbon: 'Bonbon', slice: 'Slice', roe: 'Roe', pho: 'Phố' }, VN = { timeZone: 'Asia/Ho_Chi_Minh' };
  const doc = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  // phiên sống 180 ngày nhưng quản trị chỉ nhận phiên cấp trong 30 ngày gần đây: còn hơn 150 ngày mới dùng được
  const khoa = () => { for (const k of ['lpAdm', 'lpPlazaAcct', 'lpAcct']) { const a = doc(k); if (a && a.token && a.exp - Date.now() > 150 * 864e5) return a.token; } return ''; };
  const S = { muc: 'tong', ai: '', form: '', ky: 1, tim: '', loc: '', xep: '', hop: 'loi', xo: {} };                                            // trạng thái màn hình; đổi mục thì xóa ai, form
  let D = null, hen = 0, ban = false;
  const AV = /^(ba|bin|hung|khang|linh|long|mai|p[1-4]|phu|s[1-6]|tuan|vy)$/, net = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const Q = window.QT = {
    // hình dùng chung: huy hiệu game, ảnh người chơi, nét vẽ cho nút
    anhG: g => TEN[g] ? `<img class="ig" src="../img/game-${g === 'poker' ? 'card' : g}.webp" alt="" loading="lazy">` : '', anhN: p => `<img class="ig" src="../img/av-${AV.test(p.av) ? p.av : 'p1'}.webp" alt="" loading="lazy">`,
    net: { qua: net('<rect x="3.5" y="9" width="17" height="11" rx="1.5"/><path d="M12 9v11M3.5 13.5h17M12 9C9 9 7 7.8 7 6s3.5-2.6 5 3c1.5-5.6 5-4.8 5-3s-2 3-5 3"/>'), loa: net('<path d="M4 10v4h3l8 4V6l-8 4zM18.5 9a4 4 0 0 1 0 6"/>'), dong: net('<circle cx="12" cy="12" r="8.5"/><path d="M9.5 9v6M14.5 9v6"/>'), but: net('<path d="M5 19l1-4L16.5 4.500l3 3L9 18z"/>'), khoa: net('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>') },
    // phần gập: nhớ đang mở hay đóng qua lần tải lại 30 giây. dai: chữ dài thì cắt, bấm mới hiện hết
    gap: (k, ten, html) => `<button type="button" class="gap" data-v="xo" data-n="${Q.esc(k)}" aria-expanded="${!!S.xo[k]}">${ten}</button>${S.xo[k] ? html : ''}`,
    dai: (k, x, lop, toi) => { const d = String(x).length > toi || String(x).split('\n').length > 6; return `<p class="${lop}${d && !S.xo[k] ? ' cat' : ''}">${Q.esc(x)}</p>${d ? `<button type="button" class="het" data-v="xo" data-n="${Q.esc(k)}">${S.xo[k] ? 'Thu gọn' : 'Xem hết'}</button>` : ''}`; },
    mucVang: ds => `<div class="chon gv">${ds.map(n => `<button type="button" data-v="dienG" data-n="${n}">${n}</button>`).join('')}</div>`,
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
    if (!im) $('taiLai').classList.add('xoay');
    try { D = await goi({ a: 'xem' }); D.bx = D.bx || []; $('luc').classList.remove('canh'); }
    catch (e) { if (e.st) return cua(e); if (D) { $('luc').classList.add('canh'); $('luc').textContent = 'mất nối từ ' + luc(); } if (!D) $('ruot').innerHTML = '<div class="vao"><p>Chưa nối được máy chủ.</p><button type="button" data-v="tai">Thử lại</button></div>'; else if (!im) bao('Chưa nối được máy chủ.'); return; }
    finally { $('taiLai').classList.remove('xoay'); }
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
  const luc = () => new Date(D.now).toLocaleTimeString('vi-VN', Object.assign({ hour: '2-digit', minute: '2-digit' }, VN));
  function dauTrang() {
    const n = D.ngay.find(x => x.d === D.nay), q = D.ngay.find(x => x.d === Q.luiNgay(D.nay, 1)), on = D.ng.filter(p => p.on).length, g = D.gy.filter(x => !x.done).length + D.loi.filter(x => !x.done).length + D.bx.filter(x => !x.done).length;
    $('sOn').textContent = on; $('onN').textContent = on + ' online'; $('qNay').textContent = 'hôm qua ' + (q ? Object.keys(q.u).length : 0); $('qMoi').textContent = 'hôm qua ' + (q ? q.n : 0); $('sLuc').textContent = 'trong ' + Q.so(D.ng.length) + ' người'; $('sNay').textContent = n ? Object.keys(n.u).length : 0; $('sMoi').textContent = n ? n.n : 0;
    $('luc').textContent = luc(); $('gyN').hidden = !g; $('gyN').textContent = g > 99 ? '99+' : g;
  }
  // vẽ lại một mục; ô đang gõ dở và lựa chọn trong cùng một form được giữ nguyên
  let formCu = '';
  function ve() {
    const r = $('ruot'), giu = S.form && S.form === formCu ? [...r.querySelectorAll('input[id],textarea[id]')].map(x => [x.id, x.value]) : [], fn = giu.length && $('fn') ? [...$('fn').children].findIndex(x => x.getAttribute('aria-pressed') === 'true') : -1, tr = r.querySelector('.truot'), ngang = tr ? tr.scrollLeft : 0;
    formCu = S.form; $('tenMuc').textContent = MUC[S.muc]; $('hud').hidden = S.muc !== 'tong'; $('onN').hidden = S.muc === 'tong';
    document.querySelectorAll('#muc button').forEach(b => { if (b.dataset.m === S.muc) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }); r.innerHTML = Q.man[S.muc]();
    for (const [i, v] of giu) if ($(i)) $(i).value = v; if (fn >= 0 && $('fn')) [...$('fn').children].forEach((x, i) => x.setAttribute('aria-pressed', i === fn));
    if (ngang && r.querySelector('.truot')) r.querySelector('.truot').scrollLeft = ngang;
    if (sau() > nac) history.pushState({ qt: ++nac }, '');
  }

  // ---- nút Back của máy: lùi đúng một bước (form → bảng hoặc hồ sơ đang mở → mục → Tổng quan) thay vì thoát trang ----
  const MUC = Q.MUC = { tong: 'Tổng quan', nguoi: 'Người chơi', game: 'Game', hopthu: 'Hộp thư', dat: 'Cài đặt' };
  let nac = (history.state && history.state.qt) || 0;
  const mo = () => S.ai || S.muc === 'game' && S.xemG === 'rank' && S.rk, sau = () => (S.muc !== 'tong') + !!mo() + !!S.form;
  addEventListener('popstate', e => {
    nac = (e.state && e.state.qt) || 0; if (!D) return;
    if (sau() > nac) { while (sau() > nac) { if (S.form) { S.form = ''; ve(); } else if (S.ai) Q.nut.lui(); else if (mo()) { S.rk = 0; ve(); } else den('tong'); } } else if (nac) history.back();      // bậc thừa do đã lùi bằng nút trong trang
  });

  // ---- cửa đăng nhập ----
  function cua(e) {
    clearTimeout(hen); D = null; S.form = ''; $('dau').hidden = $('muc').hidden = true;
    $('ruot').innerHTML = `<div class="vao"><h1>Quản trị LUMA World</h1>${e && e.st === 403 ? `<p>Tài khoản này chưa có quyền. Mã tài khoản:</p><code>${Q.esc(e.id)}</code><p class="phu">Thêm mã này vào bí mật ADMIN_SUBS trên máy chủ, hoặc đăng nhập tài khoản khác.</p>` : '<p>Đăng nhập bằng tài khoản Google của chủ game.</p><p class="phu">Trang này hỏi lại đăng nhập mỗi 30 ngày.</p>'}<div id="gg"></div>${e && e.st === 403 ? '<button type="button" data-v="tai">Thử lại</button>' : ''}</div>`;
    const nut = () => { google.accounts.id.initialize({ client_id: PLAZA_CORE.GOOGLE_CLIENT_ID, callback: vao }); if ($('gg')) google.accounts.id.renderButton($('gg'), { theme: 'filled_black', size: 'large', shape: 'pill', text: 'signin_with', locale: 'vi', width: 260 }); };
    if (window.google && google.accounts) return nut();
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = nut; s.onerror = () => { if ($('gg')) $('gg').textContent = 'Không tải được nút đăng nhập Google.'; }; document.head.appendChild(s);
  }
  async function vao(r) {
    try { const j = await (await fetch(API + '/auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: r.credential }) })).json(); if (!j.token) throw 0; localStorage.setItem('lpAdm', JSON.stringify({ token: j.token, exp: j.exp })); tai(); }
    catch (e) { bao('Đăng nhập chưa thành công, thử lại nhé.'); }
  }

  Q.chay = async f => { if (ban) return; ban = true; try { await f(); } catch (e) { if (e.st) cua(e); else bao('Chưa gửi được, thử lại nhé.'); } finally { ban = false; } };      // việc gồm nhiều lệnh nối nhau (quà nhiều người, bảng rank)
  Q.lai = async () => { D = await goi({ a: 'xem' }); D.bx = D.bx || []; dauTrang(); ve(); };
  const den = (m, them) => { S.muc = m; if (m === 'hopthu' && !(them && them.hop)) S.hop = D.bx.some(x => !x.done) ? 'xau' : D.loi.some(x => !x.done) || !D.gy.some(x => !x.done) ? 'loi' : 'gopy'; S.ai = S.form = ''; Object.assign(S, them); ve(); $('ruot').scrollTop = 0; };
  Object.assign(Q.nut, {
    tai: () => tai(), huy: () => { S.form = ''; ve(); },
    // nhảy sang mục khác: data-m, kèm data-hop, data-loc, data-tim, data-g (xem bảng nào ở mục Game), data-f (mở sẵn form)
    den: b => { const d = b.dataset; den(d.m, Object.assign({}, d.hop ? { hop: d.hop } : {}, d.loc !== undefined ? { loc: d.loc, tim: d.tim || '', xep: d.xep || '', het: 0 } : {}, d.g ? { xemG: d.g, rk: 0 } : {})); if (d.f) Q.nut.form(b); },
    xo: b => { S.xo[b.dataset.n] = !S.xo[b.dataset.n]; ve(); }, dienG: b => { $('fg').value = b.dataset.n; },
    form: b => { S.form = b.dataset.f; ve(); const f = $('fg') || $('fx'); if (f) f.focus({ preventScroll: true }); const c = document.querySelector('.chinh'); if (c) c.scrollIntoView({ block: 'center' }); }
  });
  $('ruot').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b && !b.disabled && Q.nut[b.dataset.v]) Q.nut[b.dataset.v](b); });
  $('ruot').addEventListener('input', e => { const f = Q.go[e.target.dataset.go]; if (f) f(e.target); });
  $('dau').addEventListener('click', e => { const b = e.target.closest('[data-loc]'); if (b) den('nguoi', { loc: b.dataset.loc, xep: b.dataset.xep || '', tim: '', het: 0 }); });
  $('muc').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) den(b.dataset.m); });
  $('taiLai').onclick = () => tai(); document.addEventListener('visibilitychange', () => { if (!document.hidden) tai(true); });
  addEventListener('DOMContentLoaded', () => tai());
})();
