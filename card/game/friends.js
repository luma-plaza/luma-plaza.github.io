/* LUMA POKER — bạn bè: mã bạn 8 chữ, kết bạn, danh sách bạn (online / đang chơi), mời bạn vào bàn không cần gõ mã.
 * Máy chủ: POST /p (server/src/friends.js). Máy này giữ {c: mã bạn, k: khóa bí mật} trong lpMe; khóa không bao giờ hiện ra.
 * Hỏi máy chủ mỗi 20 giây khi app đang mở (kèm bàn online đang ngồi, để bạn bè thấy "Đang chơi · Vào cùng"). */
(function () {
  'use strict';
  if (window.LumaXem) return;                                // khung xem bạn chơi
  const $ = id => document.getElementById(id), A = G.api, S = n => A.S(n), esc = A.esc;
  const POLL_MS = 20000;
  const lsJ = k => { try { return JSON.parse(LP.ls.get(k) || 'null'); } catch (e) { return null; } };
  const fmtCode = c => c ? c.slice(0, 4) + ' ' + c.slice(4) : '';
  let xem = '';                                             // mã của bạn đang mở thẻ chi tiết
  let ME = lsJ('lpMe'), D = null, pollT = 0, sent = '', seenInv = new Set(lsJ('lpInvSeen') || []), panel = null;

  function key() { const a = new Uint8Array(24); crypto.getRandomValues(a); return [...a].map(b => b.toString(16).padStart(2, '0')).join(''); }
  const prof = () => { const art = A.heroArt(); return Object.assign({ name: A.tenGui(), rk: G.rank.r(), av: art === 'photo' ? 'p1' : art, fr: '', cd: '', tt: '' }, LumaDeo.cua()); };
  function room() {
    if (G.mode !== 'online' || !G.online) return null;
    const st = G.online.state(); if (!st.code || st.me < 0) return null;
    return { code: st.code, mode: (st.S0 && st.S0.mode) || 'cash', rn: (G.room && G.room.name) || '' };
  }
  const off = () => LP.ls.get('lpFrOff') === '1';           // đã xóa hồ sơ bạn bè: không tự tạo lại
  async function call(a, body) {
    if (!G.online) return null;
    if (off()) { ME = D = null; return null; }
    const luu = lsJ('lpMe'); if (luu && luu.k) ME = luu;   // tab khác vừa đổi mã
    if (!ME) { ME = { k: key() }; LP.ls.set('lpMe', JSON.stringify(ME)); }
    const b = Object.assign({ a, c: ME.c, k: ME.k, g: 'poker', gs: window.LumaLive ? LumaLive.label() : '' }, body || {});
    if (a !== 'hello' && !ME.c) return null;
    let r = null;
    try { const x = await fetch(G.online.base() + '/p', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }); r = await x.json(); } catch (e) { return null; }
    if (r && r.gone && a !== 'hello') { delete ME.c; LP.ls.set('lpMe', JSON.stringify(ME)); return hello(); } // máy chủ mất hộp: đăng ký lại
    if (r && r.inv) r.inv = r.inv.filter(i => i.room);        // ở đây chỉ hiện lời mời vào bàn
    if (r && r.code) {
      if (ME.c !== r.code) { ME.c = r.code; LP.ls.set('lpMe', JSON.stringify(ME)); }
      if (D && r.friends) r.friends.forEach(f => { if (!('on' in f)) { const o = D.friends.find(x => x.code === f.code); if (o) { f.on = o.on; f.room = o.room; f.g = o.g; f.w = o.w; f.act = o.act; f.seen = o.seen; if (!f.cs) f.cs = o.cs; } } }); // trả lời ngắn: giữ trạng thái cũ
      D = r; paint();
    }
    return r;
  }
  // thành tích ở Card cho bạn bè xem (nghĩa từng khóa: CARD_KEYS ở server/src/friends.js)
  const goi = c => c && c.length === 5 ? c.reduce((a, x) => a * 53 + x + 1, 0) : 0;
  const moGoi = n => { const r = []; for (; n > 0; n = Math.floor(n / 53)) r.unshift(n % 53 - 1); return r.length === 5 && r.every(x => x >= 0) ? r : null; };
  function so() {
    const w = A.W(), P = w.prof || {}, sg = Object.values(P.sng || {}), tong = k => sg.reduce((a, x) => a + (x[k] | 0), 0), rk = G.rank ? G.rank.st() : {}, tt = G.nvTich ? G.nvTich() : [];
    return { lv: G.capCua ? G.capCua().lv : 1, h: P.hands | 0, w: P.wins | 0, p: Math.floor(P.bigPot || 0), b: P.best ? LP_CARDS.category(P.best) : 0, c: P.bestStreak | 0, n: tong('n'), t: tong('top'), v: tong('win'),
      ch: Math.max(0, Math.floor(w.chips || 0)), r: Math.min(rk.best || 20, rk.r || 20), tp: rk.p | 0, a: tt.filter(x => x.claimed || x.prog >= x.n).length, aa: tt.length, bc: goi(P.bestCards),
      vp: P.vpip | 0, ac: P.acts | 0, ra: P.raises | 0, fo: (P.folds || []).reduce((a, x) => a + (x | 0), 0), sd: P.sd | 0, sw: P.sdWin | 0 };
  }
  let soGui = '';
  const xemDuoc = f => !!(f.w && f.g && f.g.g === 'poker' && f.g.s !== 'Sảnh Card');      // đang ngồi ở một bàn Card và cho xem
  function hello() { const p = prof(); sent = JSON.stringify(p); return call('hello', Object.assign({ room: room() }, p)); }
  async function poll(full) {
    if (document.hidden) return;
    if (!ME || !ME.c || JSON.stringify(prof()) !== sent) { const r = await hello(); if (!full || !r || r.err) return r; }
    const s = so(), k = JSON.stringify(s), r = await call('me', Object.assign({ full: full ? 1 : 0, room: room() }, k !== soGui ? { cs: s } : {})); if (r && r.code) soGui = k; return r;
  }
  function start() { clearInterval(pollT); pollT = setInterval(() => poll(!!(panel && panel.isConnected)), POLL_MS); }

  // ---------- huy hiệu + lời mời nổi ở sảnh ----------
  function paint() {
    if (!D) return;
    const n = D.reqIn.length + D.inv.length, b = $('frN');
    if (b) { b.hidden = !n; b.textContent = n; }
    const fresh = D.inv.filter(i => !seenInv.has(i.from + i.t));
    if (fresh.length) {
      fresh.forEach(i => seenInv.add(i.from + i.t)); LP.ls.set('lpInvSeen', JSON.stringify([...seenInv].slice(-40)));
      const i = fresh[fresh.length - 1];
      if (G.T) LP.toast(`${i.name} mời bạn vào ${i.room.rn || 'bàn'} · xem ở sảnh › Bạn bè`);
      else banner(i);
      S('open');
    }
    if (panel) fill();
  }
  function banner(i) {
    if (!i.room) return;                                     // lời mời chơi game khác: xem ở Plaza
    let b = $('frInv');
    if (!b) { b = document.createElement('div'); b.id = 'frInv'; $('lobby').appendChild(b); }
    b.innerHTML = `<div class="av"></div><p><b>${esc(i.name)}</b> mời bạn vào<br><span>${esc(i.room.rn || (i.room.mode === 'sng' ? 'Sit & Go' : 'bàn'))}</span></p>
      <button class="gold" data-a="go">Vào</button><button class="frX" data-a="x" aria-label="Bỏ qua">×</button>`;
    const f = (D.friends || []).find(x => x.code === i.from);
    A.avatarStyle(b.querySelector('.av'), { art: (f && f.av) || 'p1', name: i.name, ci: 0 }); if (f) b.querySelector('.av').insertAdjacentHTML('beforeend', LumaDeo.vong(f.fr, f.rk));
    b.hidden = false;
    b.querySelector('[data-a=go]').onclick = () => { b.hidden = true; S('tap'); call('dismiss', { from: i.from }); G.online.join(i.room.code); };
    b.querySelector('[data-a=x]').onclick = () => { b.hidden = true; S('tap'); call('dismiss', { from: i.from }); };
    clearTimeout(b._t); b._t = setTimeout(() => { b.hidden = true; }, 30000);
  }

  // ---------- bảng Bạn bè ----------
  function status(f) { return f.room || f.on ? `<em class="frOn" data-noi18n>${esc(LumaFriendsLive.doing(f))}</em>` : '<em>Ngoại tuyến</em>'; }
  function row(f, btns) {
    const n = LumaDeo.nen(f.cd);
    return `<div class="frRow${n.lop}"${n.kieu} data-c="${esc(f.code)}"><div class="av" data-av="${esc(f.av || 'p1')}" data-nm="${esc(f.name)}" data-deo="${esc(f.fr || '')}" data-rk="${f.rk | 0}"></div>
      <p><b data-noi18n>${esc(f.name)}</b>${LumaDeo.hieu(f.tt)}<small>${f.rk ? 'Rank ' + f.rk : ''}</small>${f.st || ''}</p>${btns}</div>`;
  }
  function avs(root) { root.querySelectorAll('.frRow .av').forEach(el => { A.avatarStyle(el, { art: el.dataset.av, name: el.dataset.nm, ci: 0 }); el.insertAdjacentHTML('beforeend', LumaDeo.vong(el.dataset.deo, +el.dataset.rk)); }); }
  const luc = t => { const m = Math.floor((Date.now() - t) / 60000); return m < 1 ? 'vừa xong' : m < 60 ? m + ' phút trước' : m < 1440 ? Math.floor(m / 60) + ' giờ trước' : Math.floor(m / 1440) + ' ngày trước'; };
  // hoạt động gần đây ở Card: lượt chơi (act, chỉ lấy Card) và mốc mới (ca)
  const phut = m => m < 60 ? `${m} phút` : `${Math.floor(m / 60)} giờ ${m % 60} phút`;
  const MOC = { lv: v => ['Lên cấp', v], p: v => ['Pot lớn nhất', A.fmt(v)], b: v => ['Bài đẹp nhất', LP_CARDS.CAT[v]], v: v => ['Vô địch Sit & Go', 'lần ' + v], r: v => ['Rank mới', v], a: v => ['Thành tích đã đạt', v] };
  function dangLam(f) {
    const ds = (f.act || []).filter(x => x.k === 'g' && x.g === 'poker').map(x => ({ t: x.t, d: ['Chơi bài', phut(Math.max(1, Math.floor(x.v / 60000)))] }))
      .concat((f.ca || []).filter(x => MOC[x.k]).map(x => ({ t: x.t, d: MOC[x.k](x.v) }))).sort((x, y) => y.t - x.t).slice(0, 6);
    return ds.length ? `<ul class="frLam">${ds.map(x => `<li><span>${x.d[0]}</span><b>${x.d[1]}</b><small>${luc(x.t)}</small></li>`).join('')}</ul>` : '<p class="frEmpty">Chưa có hoạt động gần đây.</p>';
  }
  const muc = (ten, trong, mo) => `<details class="frMuc"${mo ? ' open' : ''}><summary>${ten}</summary>${trong}</details>`;
  // số liệu của bạn ấy so với mình; bản cũ chưa gửi mục nào thì bỏ dòng đó
  function sanh(f) {
    const b = f.cs, m = so(), cu = f.s || {}, n = x => (x | 0).toLocaleString(), pt = (x, y) => y ? Math.round(x / y * 100) + '%' : '–';
    if (!b) return (cu.ph ? `<div class="frBa"><span><b data-noi18n>${n(cu.ph)}</b>Ván đã chơi</span><span><b data-noi18n>${n(cu.pw)}</b>Pot đã thắng</span></div>` : '') + '<p class="frEmpty">Thành tích hiện ở đây khi bạn ấy mở LUMA CARD lần tới.</p>';
    const bang = ds => `<table class="frSo"><tr><th></th><td data-noi18n>${esc(f.name)}</td><td>Bạn</td></tr>${ds.filter(Boolean).map(d => `<tr><th>${d[0]}</th><td>${d[1]}</td><td>${d[2]}</td></tr>`).join('')}</table>`;
    const hang = o => o.h && o.b ? LP_CARDS.CAT[o.b] : '–', la = b.bc && moGoi(b.bc), du = 'ac' in b, ph = o => G.phong(o.h, o.ac ? o.ra / o.ac : 0, o.h ? o.fo / o.h : 0).ten;
    return ('ch' in b ? `<div class="frBa"><span><b data-noi18n><i class="chipI"></i>${A.fmt(b.ch)}</b>Chip</span><span><b data-noi18n>${n(b.a)}/${n(b.aa)}</b>Thành tích</span><span><b data-noi18n>${n(b.tp)}</b>Điểm tuần</span></div>` : '') +
      (la ? `<div class="frLa"><div>${la.map(c => G.laNho(c)).join('')}</div><small>Bài đẹp nhất</small><b>${hang(b)}</b></div>` : '') +
      muc('Hoạt động', dangLam(f), 1) +
      (b.h ? muc('So với bạn', bang([['Cấp', b.lv, m.lv], b.r && ['Rank cao nhất', b.r, m.r], ['Ván đã chơi', n(b.h), n(m.h)], ['Tỉ lệ thắng', pt(b.w, b.h), pt(m.w, m.h)], ['Pot lớn nhất', A.fmt(b.p), A.fmt(m.p)], ['Bài đẹp nhất', hang(b), hang(m)], ['Chuỗi thắng', n(b.c), n(m.c)]]), 1) : '<p class="frEmpty">Bạn ấy chưa chơi ván nào.</p>') +
      (b.h && du ? muc('Phong cách chơi', bang([['Lối chơi', ph(b), ph(m)], ['Vào pot trước flop', pt(b.vp, b.h), pt(m.vp, m.h)], ['Tần suất tố', pt(b.ra, b.ac), pt(m.ra, m.ac)], ['Tần suất bỏ bài', pt(b.fo, b.h), pt(m.fo, m.h)], ['Thắng khi lật bài', pt(b.sw, b.sd), pt(m.sw, m.sd)]])) : '') +
      (b.n || m.n ? muc('Sit &amp; Go', bang([['Số giải', n(b.n), n(m.n)], 't' in b && ['Vào top', n(b.t), n(m.t)], ['Vô địch', n(b.v), n(m.v)]])) : '');
  }
  // sang trang xem: đang ngồi bàn thì hỏi trước (rời bàn là mất ván)
  async function coi(f) { if (window.LumaConfirm && !await LumaConfirm.leave({ kicker: 'XEM BẠN CHƠI', title: 'Vào xem ' + f.name + '?', okText: 'VÀO XEM' })) return; location.href = 'xem.html?c=' + encodeURIComponent(f.code) + (/[?&]srv=dev/.test(location.search) ? '&srv=dev' : ''); }
  // thẻ của một người bạn: đồ đang đeo, đang làm gì, vào cùng, báo xấu, chặn, hủy kết bạn
  function the(L, f) {
    const n = LumaDeo.nen(f.cd), on = f.room || f.on;
    const cu = L.querySelector('.frThe'), giu = cu && cu.dataset.c === f.code ? { y: L.scrollTop, mo: [...cu.querySelectorAll('details')].map(d => [d.firstChild.textContent, d.open]) } : null;      // tự làm mới thì giữ chỗ đang đọc
    L.innerHTML = `<div class="frThe" data-c="${esc(f.code)}"><div class="frTo${n.lop}"${n.kieu}><div class="av"></div><b data-noi18n>${esc(f.name)}</b>${LumaDeo.hieu(f.tt)}
        ${f.rk ? `<div class="frRk">${G.rank.huy(f.rk, 'nho')}<span>Rank ${f.rk}</span></div>` : ''}
        ${on ? status(f) : f.seen ? `<em>Online lần cuối ${luc(f.seen)}</em>` : '<em>Ngoại tuyến</em>'}</div>
      ${f.room ? `<button class="gold" data-a="go">Vào cùng</button>` : xemDuoc(f) ? '<button class="gold" data-a="coi">Xem chơi</button>' : ''}
      ${f.room && xemDuoc(f) ? '<div class="frViec"><button data-a="coi">Xem chơi</button></div>' : ''}
      ${sanh(f)}
      ${muc('Tài khoản', `<dl><dt>Mã bạn</dt><dd data-noi18n>${esc(fmtCode(f.code))}</dd>${f.since ? `<dt>Bạn từ</dt><dd data-noi18n>${new Date(f.since).toLocaleDateString('vi-VN')}</dd>` : ''}</dl>
      <div class="frViec"><button data-a="xau">Báo xấu</button><button data-a="chan">Chặn</button><button data-a="rm">Hủy kết bạn</button></div>`)}</div>`;
    if (giu) L.querySelectorAll('details').forEach(d => { const o = giu.mo.find(x => x[0] === d.firstChild.textContent); if (o) d.open = o[1]; });
    L.scrollTop = giu ? giu.y : 0;
    A.avatarStyle(L.querySelector('.av'), { art: f.av || 'p1', name: f.name, ci: 0 }); L.querySelector('.av').insertAdjacentHTML('beforeend', LumaDeo.vong(f.fr, f.rk));
    L.querySelectorAll('button').forEach(b => b.onclick = async () => {
      const a = b.dataset.a; S('tap');
      if (a === 'go') { const c = f.room.code; close(); G.online.join(c); }
      else if (a === 'coi') coi(f);
      else if (a === 'xau' || a === 'chan') { if (await LumaBaoXau[a === 'xau' ? 'banBe' : 'chanLuon']({ call, toast: LP.toast, code: f.code, ten: f.name })) { xem = ''; poll(true); fill(); } }
      else if (a === 'rm') huy(f);
    });
  }
  async function huy(f) {
    if (await LumaConfirm.ask({ kicker: 'BẠN BÈ', title: 'Hủy kết bạn với ' + f.name + '?', lines: ['Hai bạn sẽ không mời nhau vào bàn được nữa.'], okText: 'HỦY KẾT BẠN', cancelText: 'GIỮ LẠI', giu: true })) { await call('remove', { who: f.code }); xem = ''; fill(); }
  }
  // một nấc lùi trong bảng: thẻ của bạn về danh sách. Trả true nếu có lùi (nút Đóng và Back của máy)
  function lui() { if (!xem || !panel || !panel.isConnected) return false; xem = ''; fill(); return true; }
  function fill() {
    if (panel && !panel.isConnected) panel = null; // bảng đã bị đóng chỗ khác
    const L = panel && panel.querySelector('#frList'); if (!L) return;
    const ban = xem && !off() && D && D.friends.find(f => f.code === xem); if (!ban) xem = '';
    panel.classList.toggle('coThe', !!ban); panel.querySelector('#frClose').textContent = ban ? 'Về danh sách' : 'Đóng'; if (ban) return the(L, ban);
    $('frMyCode').textContent = D ? fmtCode(D.code) : '…';
    panel.querySelectorAll('.frMe,.frAdd').forEach(e => { e.style.display = off() ? 'none' : ''; });
    if (off()) {
      L.innerHTML = '<p class="frEmpty">Bạn đã xóa hồ sơ bạn bè. Tạo hồ sơ mới thì bạn có mã mới và kết bạn lại từ đầu.</p><button class="gold" id="frNew" style="display:block;margin:14px auto 0">Tạo hồ sơ mới</button>';
      L.querySelector('#frNew').onclick = async () => { LP.ls.del('lpFrOff'); ME = null; await poll(true); fill(); }; return;
    }
    if (!D) { L.innerHTML = '<p class="frEmpty">Chưa nối được máy chủ. Kiểm tra mạng rồi thử lại nhé.</p>'; return; }
    let h = '';
    if (D.inv.length) h += '<div class="dsec">Lời mời vào bàn</div>' + D.inv.map(i => row({ ...(D.friends.find(f => f.code === i.from) || {}), code: i.from, name: i.name, st: `<em class="frOn">mời vào ${esc(i.room.rn || 'bàn')}</em>` },
      `<button class="gold" data-a="go" data-r="${esc(i.room.code)}">Vào</button><button class="frX" data-a="dis" aria-label="Bỏ qua">×</button>`)).join('');
    if (D.reqIn.length) h += '<div class="dsec">Lời kết bạn</div>' + D.reqIn.map(r => row(r, `<button class="gold" data-a="ok">Đồng ý</button><button class="frX" data-a="no" aria-label="Từ chối">×</button>`)).join('');
    h += `<div class="dsec">Bạn bè <small>${D.friends.length}</small></div>`;
    h += D.friends.length ? D.friends.map(f => row(Object.assign({ st: status(f) }, f), (f.room ? `<button class="gold" data-a="go" data-r="${esc(f.room.code)}">Vào cùng</button>` : xemDuoc(f) ? '<button class="gold" data-a="coi">Xem</button>' : '') + '<button data-a="xem">Hồ sơ</button>')).join('')
      : '<p class="frEmpty">Chưa có bạn nào. Gửi mã của bạn cho bạn bè, hoặc nhập mã của họ ở trên.</p>';
    if (D.reqOut.length) h += `<p class="frEmpty">Đang chờ ${D.reqOut.length} người đồng ý.</p>`;
    h += `<button class="frDong" data-a="nk"><span>${D.nk ? 'Không nhận lời kết bạn' : 'Đang nhận lời kết bạn'}</span><b>${D.nk ? 'Bật' : 'Tắt'}</b></button>`;
    h += `<button class="frDong" data-a="nw"><span>${D.nw ? 'Bạn bè không xem được bạn chơi' : 'Bạn bè xem được bạn chơi'}</span><b>${D.nw ? 'Bật' : 'Tắt'}</b></button>`;
    if ((D.chan || []).length) h += '<div class="dsec">Đã chặn</div>' + D.chan.map(c => `<div class="frRow" data-c="${esc(c.code)}"><div class="av" data-av="${esc(c.av || 'p1')}" data-nm="${esc(c.name)}" data-deo="frame-none" data-rk="0"></div><p><b data-noi18n>${esc(c.name)}</b></p><button data-a="mochan">Bỏ chặn</button></div>`).join('');
    h += '<button class="frDong" data-a="bye"><span>Hồ sơ bạn bè trên máy chủ</span><b>Xóa</b></button>';
    const y = L.scrollTop; L.innerHTML = h; avs(L); L.scrollTop = y;
    L.querySelectorAll('.frRow').forEach(o => { if (D.friends.some(f => f.code === o.dataset.c) && o.querySelector('[data-a=xem]')) o.onclick = e => { if (!e.target.closest('button')) { S('tap'); xem = o.dataset.c; fill(); } }; });
    L.querySelectorAll('button').forEach(b => b.onclick = async () => {
      const a = b.dataset.a; S('tap');
      if (a === 'nk') { const r = await call('addset', { on: !!D.nk }); if (r && r.ok) { D.nk = r.nk; fill(); } else LP.toast('Chưa nối được máy chủ.'); return; }
      if (a === 'nw') { const r = await call('watchset', { on: !!D.nw }); if (r && r.ok) { D.nw = r.nw; fill(); } else LP.toast('Chưa nối được máy chủ.'); return; }
      if (a === 'bye') {
        if (!await LumaConfirm.ask({ kicker: 'BẠN BÈ', title: 'Xóa hồ sơ bạn bè?', lines: ['Mã bạn và danh sách bạn bị xóa vĩnh viễn, cả ở phía bạn bè.', 'Ví và tiến trình chơi vẫn giữ.'], okText: 'NHẤN GIỮ ĐỂ XÓA', cancelText: 'GIỮ LẠI', giu: true, hold: true })) return;
        const x = await LumaFriendsLive.forget(); if (x) ME = D = null; LP.toast(x ? 'Đã xóa hồ sơ bạn bè.' : 'Chưa xóa được, thử lại sau.'); fill(); return;
      }
      const c = b.closest('.frRow').dataset.c;
      if (a === 'go') { close(); if (D.inv.some(i => i.from === c)) call('dismiss', { from: c }); G.online.join(b.dataset.r); }
      else if (a === 'dis') { const r = await call('dismiss', { from: c }); if (!r) LP.toast('Chưa nối được máy chủ.'); }
      else if (a === 'ok') { b.disabled = true; const r = await call('accept', { from: c }); if (r && r.err) LP.toast(r.err); else if (r) { LP.toast('Đã thành bạn bè.'); poll(true); } }
      else if (a === 'no') call('decline', { from: c });
      else if (a === 'xem') { xem = c; fill(); }
      else if (a === 'coi') coi(D.friends.find(f => f.code === c));
      else if (a === 'mochan') { b.disabled = true; const r = await call('mochan', { who: c }); LP.toast(r && !r.err ? 'Đã bỏ chặn.' : (r && r.err) || 'Chưa nối được máy chủ.'); b.disabled = false; }
    });
  }
  function close() { xem = ''; if (panel) { panel.remove(); panel = null; } }
  function open() {
    S('open'); close();
    panel = A.panel(`<h2>Bạn bè</h2>
      <div class="frMe"><small>Mã bạn của bạn</small><b id="frMyCode">…</b><button id="frCopy">Chép</button><button class="gold" id="frShare">Chia sẻ</button></div>
      <div class="frAdd"><input id="frIn" class="onIn" maxlength="9" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Mã bạn bè"><button class="gold" id="frAddB">Kết bạn</button></div>
      <div id="frList" class="frList"><p class="frEmpty">Đang tải…</p></div>
      <div class="btns"><button id="frClose">Đóng</button></div>`);
    panel.classList.add('frPanel');
    const inp = panel.querySelector('#frIn');
    inp.oninput = () => { inp.value = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8); };
    const add = async () => {
      const c = inp.value; if (c.length !== 8) { LP.toast('Mã bạn có 8 chữ.'); return; }
      const b = panel.querySelector('#frAddB'); b.disabled = true;
      const r = await call('add', { to: c }); b.disabled = false;
      if (!r) LP.toast('Chưa nối được máy chủ.'); else if (r.err) LP.toast(r.err);
      else { inp.value = ''; LP.toast(r.friends.some(f => f.code === c) ? 'Đã thành bạn bè.' : 'Đã gửi lời kết bạn.'); poll(true); }
    };
    panel.querySelector('#frAddB').onclick = add; inp.onkeydown = e => { if (e.key === 'Enter') add(); };
    panel.querySelector('#frCopy').onclick = () => D && G.online.copy(D.code);
    panel.querySelector('#frShare').onclick = () => {
      if (!D) return; const text = `Kết bạn với mình trên LUMA CARD: vào Bạn bè, nhập mã ${D.code}`;
      if (navigator.share) navigator.share({ title: 'LUMA CARD', text }).catch(() => {}); else G.online.copy(D.code);
    };
    panel.querySelector('#frClose').onclick = () => { S('tap'); if (!lui()) close(); };
    fill(); poll(true);
  }

  // ---------- trong bàn: bảng "Mời bạn" có danh sách bạn, mời thẳng ----------
  G.onShowCode = async (c, p) => {
    const box = document.createElement('div'); box.className = 'frList frInvList'; box.innerHTML = '<p class="frEmpty">Đang tải bạn bè…</p>';
    p.querySelector('.onCode').after(box);
    const r = await poll(true) || D;
    if (!r || !r.friends) { box.innerHTML = '<p class="frEmpty">Chưa nối được danh sách bạn bè.</p>'; return; }
    if (!r.friends.length) { box.innerHTML = '<p class="frEmpty">Chưa có bạn bè. Kết bạn ở sảnh › Bạn bè để mời nhanh lần sau.</p>'; return; }
    const st = G.online.state(), here = new Set(((st.S0 && st.S0.v && st.S0.v.players) || []).filter(Boolean).map(x => x.name));
    box.innerHTML = r.friends.map(f => row(Object.assign({ st: status(f) }, f), here.has(f.name) && f.room && f.room.code === c ? '<em class="frIn">Đã ở bàn</em>' : '<button class="gold" data-a="inv">Mời</button>')).join('');
    avs(box);
    box.querySelectorAll('[data-a=inv]').forEach(b => b.onclick = async () => {
      const fc = b.closest('.frRow').dataset.c; b.disabled = true; S('tap');
      const x = await call('invite', { to: fc, room: { code: c, mode: (st.S0 && st.S0.mode) || G.mode, rn: (G.room && G.room.name) || '' } });
      if (!x || x.err) { b.disabled = false; LP.toast((x && x.err) || 'Chưa gửi được.'); } else { b.textContent = 'Đã mời'; b.className = 'ghost'; }
    });
  };

  $('frB').onclick = () => { LP.ac && LP.ac(); open(); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) poll(!!panel); });
  const prevLobby = G.onLobby; G.onLobby = () => { if (prevLobby) prevLobby(); poll(false); };
  G.friends = { open, poll: () => poll(true), me: () => D };
  setTimeout(() => { poll(false); start(); }, 1500);
})();
