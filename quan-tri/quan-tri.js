/* Trang quản trị LUMA Plaza. Máy chủ (server/src/admin.js) kiểm quyền ở mọi lệnh; trang này không giữ bí mật nào.
   Dữ liệu người chơi gõ (tên, góp ý, chế độ) luôn qua esc() trước khi vẽ. */
(function () {
  'use strict';
  const $ = i => document.getElementById(i), DEV = /[?&]srv=dev/.test(location.search), API = DEV ? 'http://127.0.0.1:8787' : 'https://luma-poker.haiduy2405.workers.dev';
  const TEN = { plaza: 'Sảnh', blocks: 'Blocks', reef: 'Reef', swim: 'Swim', poker: 'Card', bonbon: 'Bonbon', slice: 'Slice', roe: 'Roe' }, GAME = Object.keys(TEN).slice(1), DUONG = { reef: 'fish' };
  const VIEC = { qua: 'Tặng', ten: 'Đổi tên', khoa: 'Khóa', mokhoa: 'Mở khóa', tb: 'Gửi thông báo', gotb: 'Gỡ thông báo', dong: 'Đóng', mo: 'Mở lại' };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), so = n => (Math.floor(n) || 0).toLocaleString('vi-VN');
  const doc = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const khoa = () => { for (const k of ['lpAdm', 'lpPlazaAcct', 'lpAcct']) { const a = doc(k); if (a && a.token && a.exp > Date.now()) return a.token; } return ''; };
  let D = null, muc = 'nguoi', ai = '', form = '', ky = 1, hen = 0, ban = false;

  const phut = ms => { const m = Math.round(ms / 60000); return m < 60 ? m + ' phút' : Math.floor(m / 60) + ' giờ ' + (m % 60 ? m % 60 + ' phút' : ''); };
  const truoc = t => { const m = Math.floor((D.now - t) / 60000); return m < 1 ? 'vừa xong' : m < 60 ? m + ' phút trước' : m < 1440 ? Math.floor(m / 60) + ' giờ trước' : Math.floor(m / 1440) + ' ngày trước'; };
  const VN = { timeZone: 'Asia/Ho_Chi_Minh' }, ngay = t => new Date(t).toLocaleDateString('vi-VN', VN), gio = t => new Date(t + 7 * 3600e3).toISOString().replace(/^\d+-(\d+)-(\d+)T(\d+:\d+).*$/, '$3 $2/$1');
  function bao(x) { const b = $('bao'); b.textContent = x; b.classList.add('on'); clearTimeout(bao.t); bao.t = setTimeout(() => b.classList.remove('on'), 2800); }

  async function goi(o) {
    const r = await fetch(API + '/admin', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + khoa() }, body: JSON.stringify(o) });
    const j = await r.json(); if (r.status === 401 || r.status === 403) throw Object.assign(new Error('quyen'), { st: r.status, id: j.id }); return j;
  }
  async function tai(im) {
    clearTimeout(hen); hen = setTimeout(() => tai(true), 30000);
    if (im && (document.hidden || ban)) return;
    if (!khoa()) return cua();
    try { D = await goi({ a: 'xem' }); }
    catch (e) { if (e.st) return cua(e); if (!D) $('ruot').innerHTML = '<div class="vao"><p>Chưa nối được máy chủ.</p><button type="button" data-v="tai">Thử lại</button></div>'; else if (!im) bao('Chưa nối được máy chủ.'); return; }
    $('dau').hidden = $('muc').hidden = false; dauTrang();
    if (!(im && form)) ve();                                       // đang gõ dở thì chỉ cập nhật đầu trang
  }
  // gửi một lệnh rồi tải lại; trả true nếu xong
  async function lam(o, xong, nut) {
    if (ban) return false; ban = true; if (nut) nut.disabled = true;
    try { const r = await goi(o); if (r.err) { bao(r.err); return false; } bao(xong); form = ''; D = await goi({ a: 'xem' }); dauTrang(); ve(); return true; }
    catch (e) { if (e.st) cua(e); else bao('Chưa gửi được, thử lại nhé.'); return false; }
    finally { ban = false; if (nut) nut.disabled = false; }
  }
  function dauTrang() {
    const n = D.ngay.find(x => x.d === D.nay), g = D.gy.filter(x => !x.done).length;
    $('sOn').textContent = D.ng.filter(p => p.on).length; $('sNay').textContent = n ? n.u.length : 0; $('sMoi').textContent = n ? n.n : 0;
    $('luc').textContent = new Date(D.now).toLocaleTimeString('vi-VN', Object.assign({ hour: '2-digit', minute: '2-digit' }, VN)); $('gyN').hidden = !g; $('gyN').textContent = g;
  }
  const dang = p => p.on ? (TEN[p.g] || 'Đang online') + (p.s ? ', ' + p.s : '') : (p.g && TEN[p.g] ? TEN[p.g] + ', ' : '') + truoc(p.seen);

  const MAN = {
    nguoi() {
      const p = ai && D.ng.find(x => x.c === ai); if (p) return mot(p); ai = '';
      return D.ng.map(p => `<button type="button" class="hang${p.on ? ' on' : ''}" data-v="ai" data-c="${esc(p.c)}"><i class="cham"></i><span><b>${esc(p.name)}</b><small>${esc(dang(p))}</small></span><em>${p.khoa ? '<span class="canh">Đang khóa</span><br>' : ''}cấp ${p.lv | 0}</em></button>`).join('')
        || '<p class="trong">Chưa có ai trong sổ. Bạn bè đã vào trước đây sẽ hiện ra khi mở lại game.</p>';
    },
    game() {
      const ds = D.ngay.filter(x => (Date.parse(D.nay) - Date.parse(x.d)) / 864e5 < ky), g = GAME.map(k => { const u = new Set(); let ms = 0; ds.forEach(x => { const y = x.g[k]; if (y) { ms += y.ms; y.u.forEach(c => u.add(c)); } }); return { k, n: u.size, ms }; }).sort((a, b) => b.ms - a.ms);
      return `<div class="chon">${[[1, 'Hôm nay'], [7, '7 ngày'], [14, '14 ngày']].map(([n, t]) => `<button type="button" data-v="ky" data-n="${n}" aria-pressed="${n === ky}">${t}</button>`).join('')}</div>
        <table><thead><tr><th>Game</th><th>Người chơi</th><th>Thời gian</th></tr></thead><tbody>${g.map(x => `<tr><td>${TEN[x.k]}</td><td>${x.n}</td><td>${phut(x.ms)}</td></tr>`).join('')}</tbody></table>
        <h2>Từng ngày</h2><table><thead><tr><th>Ngày</th><th>Người vào</th><th>Mới</th><th>Thời gian</th></tr></thead><tbody>${D.ngay.map(x => `<tr><td>${x.d.slice(8)}/${x.d.slice(5, 7)}</td><td>${x.u.length}</td><td>${x.n}</td><td>${phut(GAME.reduce((a, k) => a + (x.g[k] ? x.g[k].ms : 0), 0))}</td></tr>`).join('')}</tbody></table>
        <p class="phu">Thời gian chơi không tính lúc đứng ở sảnh.</p>`;
    },
    gopy() {
      const o = x => `<article class="gy${x.done ? ' xong' : ''}"><small>${gio(x.t)}${x.contact ? ', ' + esc(x.contact) : ''}${x.ver ? ', ' + esc(x.ver) : ''}</small><p>${esc(x.msg)}</p><button type="button" data-v="gopy" data-k="${esc(x.k)}" data-on="${x.done ? '' : 1}">${x.done ? 'Đánh dấu chưa xử lý' : 'Đã xử lý'}</button></article>`;
      const m = D.gy.filter(x => !x.done), c = D.gy.filter(x => x.done);
      return (m.map(o).join('') || '<p class="trong">Không còn góp ý nào chờ xử lý.</p>') + (c.length ? '<h2>Đã xử lý</h2>' + c.map(o).join('') : '');
    },
    dat() {
      const b = D.cfg.tb && D.cfg.tb.het > D.now ? D.cfg.tb : null, dong = D.cfg.dong;
      return `<h2>Thông báo</h2>${form === 'tb' ? `<label>Lời nhắn, mỗi người thấy một lần ở sảnh<textarea id="fx" maxlength="200"></textarea></label><div class="chon" id="fn">${[1, 3, 7].map(n => `<button type="button" data-v="ngay" data-n="${n}" aria-pressed="${n === 1}">${n} ngày</button>`).join('')}</div><button type="button" class="chinh" data-v="guitb">Gửi tới mọi người</button><button type="button" data-v="huy">Thôi</button>`
        : b ? `<p>${esc(b.x)}</p><p class="phu">Hiện đến ${gio(b.het)}</p><div class="viec"><button type="button" data-v="form" data-f="tb">Gửi tin khác</button><button type="button" data-v="gotb">Gỡ</button></div>` : '<p class="phu">Chưa có thông báo nào đang hiện.</p><div class="viec"><button type="button" data-v="form" data-f="tb">Viết thông báo</button></div>'}
        <h2>Mở và đóng game</h2><p class="phu">Ván đang chơi không bị cắt, lần mở sau mới bị chặn.</p>${GAME.map(g => form === 'dong:' + g ? `<label>Lý do đóng ${TEN[g]} (không bắt buộc)<input id="fx" maxlength="120"></label><button type="button" class="chinh" data-v="dong" data-g="${g}">Đóng ${TEN[g]}</button><button type="button" data-v="huy">Thôi</button>`
          : `<div class="hang"><span><b>${TEN[g]}</b><small${dong[g] ? ' class="canh"' : ''}>${dong[g] ? 'Đang đóng' + (dong[g].x ? ': ' + esc(dong[g].x) : '') : 'Đang mở'}</small></span>${dong[g] ? `<button type="button" data-v="thu" data-g="${g}">Mở thử</button><button type="button" data-v="mo" data-g="${g}">Mở lại</button>` : `<button type="button" data-v="form" data-f="dong:${g}">Tạm đóng</button>`}</div>`).join('')}
        <h2>Nhật ký</h2>${D.log.map(l => `<div class="hang"><span><b>${VIEC[l.a] || esc(l.a)}</b><small>${esc(l.a === 'dong' || l.a === 'mo' ? String(l.x).replace(/^\w+/, g => TEN[g] || g) : l.x)}</small></span><em>${gio(l.t)}</em></div>`).join('') || '<p class="phu">Chưa chỉnh gì.</p>'}`;
    }
  };
  function mot(p) {
    const tg = Object.entries(p.tg).filter(x => TEN[x[0]]).sort((a, b) => b[1] - a[1]), hang = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`;
    const f = form === 'qua' ? '<label>Số Vàng, từ 1 đến 500<input id="fg" type="number" inputmode="numeric" min="1" max="500"></label><label>Lời nhắn (không bắt buộc)<input id="fx" maxlength="120"></label><button type="button" class="chinh" data-v="qua">Tặng Vàng</button><button type="button" data-v="huy">Thôi</button>'
      : form === 'ten' ? `<label>Tên mới<input id="fx" maxlength="18" value="${esc(p.name)}"></label><button type="button" class="chinh" data-v="ten">Đổi tên</button><button type="button" data-v="huy">Thôi</button>`
      : form === 'khoa' ? '<p>Người này sẽ không kết bạn, nhắn tin, mời bạn hay ngồi bàn Card online được, vẫn chơi một mình bình thường.</p><button type="button" class="chinh" data-v="huy">Không khóa</button><button type="button" data-v="khoa" data-on="1">Khóa phần online</button>'
      : `<div class="viec"><button type="button" data-v="form" data-f="qua">Tặng Vàng</button><button type="button" data-v="form" data-f="ten">Đổi tên</button>${p.khoa ? '<button type="button" data-v="khoa">Mở khóa</button>' : '<button type="button" data-v="form" data-f="khoa">Khóa phần online</button>'}</div>`;
    return `<button type="button" class="lui" data-v="lui">‹ Người chơi</button><p class="to">${esc(p.name)}</p><p class="phu">${esc((p.on ? 'Đang online: ' : 'Lần cuối: ') + dang(p))}${p.khoa ? ' <span class="canh">Đang khóa phần online</span>' : ''}</p>${f}
      <h2>Hồ sơ</h2><table><tbody>${hang('Vào lần đầu', p.cu ? 'trước ' + ngay(p.t0) : ngay(p.t0))}${hang('Số ngày đã vào', p.ng)}${hang('Cấp Plaza', p.lv | 0)}${p.rk ? hang('Rank Card', p.rk) : ''}${hang('Vàng', so(p.gd))}${hang('Chip', so(p.pc))}${p.q ? hang('Quà chưa nhận', p.q) : ''}${hang('Mã bạn', esc(p.c))}</tbody></table>
      <h2>Đã chơi</h2>${tg.length ? `<table><tbody>${tg.map(x => hang(TEN[x[0]], phut(x[1]))).join('')}</tbody></table>` : '<p class="phu">Chưa ghi được phút nào.</p>'}`;
  }
  function ve() { document.querySelectorAll('#muc button').forEach(b => { if (b.dataset.m === muc) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }); $('ruot').innerHTML = MAN[muc](); }

  // ---- cửa đăng nhập ----
  function cua(e) {
    clearTimeout(hen); D = null; form = ''; $('dau').hidden = $('muc').hidden = true;
    $('ruot').innerHTML = `<div class="vao"><h1>Quản trị LUMA Plaza</h1>${e && e.st === 403 ? `<p>Tài khoản này chưa có quyền. Mã tài khoản:</p><code>${esc(e.id)}</code><p class="phu">Thêm mã này vào bí mật ADMIN_SUBS trên máy chủ, hoặc đăng nhập tài khoản khác.</p>` : '<p>Đăng nhập bằng tài khoản Google của chủ game.</p>'}<div id="gg"></div>${e && e.st === 403 ? '<button type="button" data-v="tai">Thử lại</button>' : ''}</div>`;
    const nut = () => { google.accounts.id.initialize({ client_id: PLAZA_CORE.GOOGLE_CLIENT_ID, callback: vao }); if ($('gg')) google.accounts.id.renderButton($('gg'), { theme: 'filled_black', size: 'large', shape: 'pill', text: 'signin_with', locale: 'vi', width: 260 }); };
    if (window.google && google.accounts) return nut();
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = nut; s.onerror = () => { if ($('gg')) $('gg').textContent = 'Không tải được nút đăng nhập Google.'; }; document.head.appendChild(s);
  }
  async function vao(r) {
    try { const j = await (await fetch(API + '/auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: r.credential }) })).json(); if (!j.token) throw 0; localStorage.setItem('lpAdm', JSON.stringify({ token: j.token, exp: j.exp })); tai(); }
    catch (e) { bao('Đăng nhập chưa thành công, thử lại nhé.'); }
  }

  const NUT = {
    tai: () => tai(), ai: b => { ai = b.dataset.c; form = ''; ve(); $('ruot').scrollTop = 0; }, lui: () => { ai = form = ''; ve(); }, ky: b => { ky = +b.dataset.n; ve(); },
    form: b => { form = b.dataset.f; ve(); const f = $('fg') || $('fx'); if (f) f.focus({ preventScroll: true }); const c = document.querySelector('.chinh'); if (c) c.scrollIntoView({ block: 'center' }); }, huy: () => { form = ''; ve(); },
    ngay: b => $('fn').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)),
    qua: b => { const g = Number($('fg').value); if (!(g >= 1 && g <= 500)) return bao('Nhập số Vàng từ 1 đến 500.'); lam({ a: 'qua', c: ai, g, x: $('fx').value }, 'Đã gửi quà. Vàng vào ví khi người này mở sảnh.', b); },
    ten: b => { if (!$('fx').value.trim()) return bao('Tên không được trống.'); lam({ a: 'ten', c: ai, name: $('fx').value }, 'Đã đổi tên.', b); },
    khoa: b => lam({ a: 'khoa', c: ai, on: !!b.dataset.on }, b.dataset.on ? 'Đã khóa phần online.' : 'Đã mở khóa.', b),
    gopy: b => lam({ a: 'gopy', k: b.dataset.k, on: !!b.dataset.on }, 'Đã lưu.', b),
    guitb: b => { const x = $('fx').value.trim(); if (!x) return bao('Viết lời nhắn trước nhé.'); lam({ a: 'tb', x, ngay: +$('fn').querySelector('[aria-pressed=true]').dataset.n }, 'Đã gửi thông báo.', b); },
    gotb: b => lam({ a: 'tb', x: '' }, 'Đã gỡ thông báo.', b), dong: b => lam({ a: 'dong', g: b.dataset.g, x: $('fx').value }, 'Đã đóng ' + TEN[b.dataset.g] + '.', b), mo: b => lam({ a: 'dong', g: b.dataset.g, x: null }, 'Đã mở lại ' + TEN[b.dataset.g] + '.', b),
    thu: b => { location.href = '../' + (DUONG[b.dataset.g] || b.dataset.g) + '/index.html?mo=1' + (DEV ? '&srv=dev' : ''); }
  };
  $('ruot').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b && !b.disabled && NUT[b.dataset.v]) NUT[b.dataset.v](b); });
  $('muc').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) { muc = b.dataset.m; ai = form = ''; ve(); $('ruot').scrollTop = 0; } });
  $('taiLai').onclick = () => tai(); document.addEventListener('visibilitychange', () => { if (!document.hidden) tai(true); });
  tai();
})();
