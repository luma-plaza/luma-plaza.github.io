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
      if (D && r.friends) r.friends.forEach(f => { if (!('on' in f)) { const o = D.friends.find(x => x.code === f.code); if (o) { f.on = o.on; f.room = o.room; f.g = o.g; f.w = o.w; } } }); // trả lời ngắn: giữ trạng thái cũ
      D = r; paint();
    }
    return r;
  }
  function hello() { const p = prof(); sent = JSON.stringify(p); return call('hello', Object.assign({ room: room() }, p)); }
  async function poll(full) {
    if (document.hidden) return;
    if (!ME || !ME.c || JSON.stringify(prof()) !== sent) { const r = await hello(); if (!full || !r || r.err) return r; }
    return call('me', { full: full ? 1 : 0, room: room() });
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
      <p><b>${esc(f.name)}</b>${LumaDeo.hieu(f.tt)}<small>${f.rk ? 'Rank ' + f.rk : ''}</small>${f.st || ''}</p>${btns}</div>`;
  }
  function avs(root) { root.querySelectorAll('.frRow .av').forEach(el => { A.avatarStyle(el, { art: el.dataset.av, name: el.dataset.nm, ci: 0 }); el.insertAdjacentHTML('beforeend', LumaDeo.vong(el.dataset.deo, +el.dataset.rk)); }); }
  function fill() {
    if (panel && !panel.isConnected) panel = null; // bảng đã bị đóng chỗ khác
    const L = panel && panel.querySelector('#frList'); if (!L) return;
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
    h += D.friends.length ? D.friends.map(f => row(Object.assign({ st: status(f) }, f), (f.room ? `<button class="gold" data-a="go" data-r="${esc(f.room.code)}">Vào cùng</button>` : '') + (f.w ? '<button class="frX frEye" data-a="watch" aria-label="Vào xem" title="Vào xem"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button>' : '') + `<button class="frX frEye" data-a="chat" aria-label="Nhắn tin"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/></svg>${f.u ? `<i class="frN" data-noi18n>${f.u | 0}</i>` : ''}</button>` + '<button class="frX" data-a="rm" aria-label="Hủy kết bạn">⋯</button>')).join('')
      : '<p class="frEmpty">Chưa có bạn nào. Gửi mã của bạn cho bạn bè, hoặc nhập mã của họ ở trên.</p>';
    if (D.reqOut.length) h += `<p class="frEmpty">Đang chờ ${D.reqOut.length} người đồng ý.</p>`;
    L.innerHTML = h; avs(L);
    L.querySelectorAll('button').forEach(b => b.onclick = async () => {
      const c = b.closest('.frRow').dataset.c, a = b.dataset.a; S('tap');
      if (a === 'go') { close(); if (D.inv.some(i => i.from === c)) call('dismiss', { from: c }); G.online.join(b.dataset.r); }
      else if (a === 'dis') { const r = await call('dismiss', { from: c }); if (!r) LP.toast('Chưa nối được máy chủ.'); }
      else if (a === 'ok') { b.disabled = true; const r = await call('accept', { from: c }); if (r && r.err) LP.toast(r.err); else if (r) { LP.toast('Đã thành bạn bè.'); poll(true); } }
      else if (a === 'no') call('decline', { from: c });
      else if (a === 'chat') { close(); LumaFriendsLive.api.chat(c); }
      else if (a === 'watch') { const f = D.friends.find(x => x.code === c); if (f) { close(); LumaFriendsLive.watch(f); } }
      else if (a === 'rm') {
        const f = D.friends.find(x => x.code === c); if (!f) return;
        if (await LumaConfirm.ask({ kicker: 'BẠN BÈ', title: 'Hủy kết bạn với ' + f.name + '?', lines: ['Hai bạn sẽ không mời nhau vào bàn được nữa.'], okText: 'HỦY KẾT BẠN', cancelText: 'GIỮ LẠI', giu: true })) await call('remove', { who: c });
      }
    });
  }
  function close() { if (panel) { panel.remove(); panel = null; } }
  function open() {
    S('open'); close();
    panel = A.panel(`<h2>Bạn bè Plaza</h2>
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
      if (!D) return; const text = `Kết bạn với mình trên LUMA Plaza / LUMA POKER: vào Bạn bè, nhập mã ${D.code}`;
      if (navigator.share) navigator.share({ title: 'LUMA Plaza', text }).catch(() => {}); else G.online.copy(D.code);
    };
    panel.querySelector('#frClose').onclick = () => { close(); S('tap'); };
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
