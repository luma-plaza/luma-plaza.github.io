/* LUMA WORLD — màn nhắn tin 1-1, kín khung điện thoại, nằm trong bảng Bạn bè (#friendsOvl). Plan: docs/KE-HOACH-CHAT.md
   LumaDM.init({host, call, live, toast, avatar, doing, back, profile, play, watch}) một lần, rồi open(bạn) · sync(bạn) · close().
     call(a, body)  gọi POST /p · live = LumaFriendsLive của trang ngoài cùng (giữ đường báo tin WebSocket)
   Tin gửi đi nằm trong hàng chờ `out` (nhớ ở sessionStorage) tới khi máy chủ nhận, nên rớt mạng hay đóng bảng giữa chừng không mất tin. */
(function () {
  'use strict';
  const EM = ['❤️', '👏', '😂', '🔥', '😮', '👍'], QUICK = ['Chào bạn 👋', 'Vào chơi không?', 'Đợi mình chút', 'Hay quá!', 'GG', '👍'];
  const GAMES = [['blocks', 'LUMA BLOCKS'], ['bonbon', 'LUMA BONBON'], ['swim', 'LUMA SWIM'], ['reef', 'LUMA REEF'], ['slice', 'LUMA SLICE'], ['roe', 'LUMA ROE'], ['poker', 'LUMA CARD']], GN = Object.fromEntries(GAMES);
  const GAP = 5 * 60000, KEY = 'lpDm', STK = new URL('../img/stk/', document.currentScript.src).href;
  // nhãn dán và bong bóng mua ở Shop Plaza (danh mục: poker/core/economy.js). Mã lạ thì coi như tin thường
  const stkOf = m => window.LP_ECO && LP_ECO.sticker(m.stk), bbOf = m => window.LP_ECO && !m.d && !m.g && !stkOf(m) && LP_ECO.bubble(m.bb) || '';
  const viToi = () => window.LP_ECO ? LP_ECO.unpack(localStorage.getItem('lpWallet') || 'null') : null;
  const nhanCo = () => { const w = viToi(); return w ? Object.keys(LP_ECO.STICKER).filter(k => LP_ECO.owns(w, LP_ECO.STICKER[k].pack)) : []; };
  const imgStk = (k, ten) => `<img src="${STK}${k}.webp" alt="${ten}" draggable="false">`;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), T = x => (window.LpT ? LpT(x) : x);
  const svg = p => '<svg class="lpic" viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';
  const IC = {
    send: svg('<path d="M12 20V5M6 11l6-6 6 6"/>'), down: svg('<path d="M12 4v15M6 13l6 6 6-6"/>'), x: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
    stk: svg('<path d="M20 12a8 8 0 1 1-8-8c0 4.500 3.500 8 8 8z"/><path d="M12 4c4.500.500 7.500 3.500 8 8M8.500 14.500c1.800 1.800 4.700 1.800 6.500 0M8.800 10h.01"/>'),
    game: svg('<path d="M8 7h8a5 5 0 0 1 5 5.2c0 3-1 5.3-2.8 5.3-1.7 0-2.2-2.5-4-2.5H9.8c-1.8 0-2.3 2.5-4 2.5C4 17.5 3 15.2 3 12.2A5 5 0 0 1 8 7z"/><path d="M8.5 9.8v3.400M6.8 11.5h3.400M15.5 10.5h.01M17.5 12.8h.01"/>'),
    eye: svg('<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    rep: svg('<path d="M10 6L4 12l6 6M4 12h9a7 7 0 0 1 7 7"/>'), copy: svg('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'), undo: svg('<path d="M5 7h14M9.5 7V4.5h5V7M7 7l1 13h8l1-13"/>'), co: svg('<path d="M6 21V4M6 5h11l-2.500 4L17 13H6"/>')
  };
  const newId = () => [...crypto.getRandomValues(new Uint8Array(6))].map(b => b.toString(16).padStart(2, '0')).join('');
  const hour = t => new Date(t).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  const dayN = t => { const d = new Date(t); return Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - 0) / 864e5); };
  function dayName(t) { const k = dayN(Date.now()) - dayN(t), d = new Date(t); return k <= 0 ? 'Hôm nay' : k === 1 ? 'Hôm qua' : d.toLocaleDateString('vi-VN', Object.assign({ day: 'numeric', month: 'numeric' }, d.getFullYear() === new Date().getFullYear() ? {} : { year: 'numeric' })); }
  const bigEmoji = x => /^(?:\p{Extended_Pictographic}[\ufe0f\u200d\u{1f3fb}-\u{1f3ff}]*\s?){1,3}$/u.test(x);
  const link = x => esc(x).replace(/https:\/\/[^\s]+/g, u => '<a href="' + u + '" target="_blank" rel="noopener noreferrer nofollow">' + u + '</a>');

  let D = null, el = null, cur = '', F = null, M = [], rd = 0, unAt = '', un = 0, reply = null, pick = null, tab = '', tyT = 0, tySent = 0, pollT = 0, readT = 0, busy = false, loaded = false, fresh = new Set(), miss = 0;
  const cache = {};
  let S = { d: {}, out: [] }; try { S = Object.assign(S, JSON.parse(sessionStorage.getItem(KEY) || '{}')); S.out.forEach(m => { m.st = 0; m.n = 0; }); } catch (e) {}
  const keep = () => { try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const $ = s => el.querySelector(s);

  function mount() {
    el = document.createElement('div'); el.id = 'dm'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Nhắn tin');
    el.innerHTML = `<div class="dmTop"><button type="button" data-a="back" aria-label="Quay lại">‹</button><div class="dmWho"><i class="dmAv"></i><p><b data-noi18n></b><small></small></p></div><button type="button" data-a="watch" aria-label="Vào xem" hidden>${IC.eye}</button></div>
      <div class="dmNhac" hidden><span>Đừng gửi mật khẩu, số điện thoại hay địa chỉ. Ai làm bạn khó chịu thì báo xấu hoặc chặn.</span><button type="button" data-a="hieu">Đã hiểu</button></div>
      <div class="dmMid"><div class="dmLog" role="log" aria-live="polite"></div><button type="button" class="dmDown" data-a="down" aria-label="Xuống tin mới nhất" hidden>${IC.down}<b></b></button></div>
      <div class="dmMenu" hidden></div>
      <div class="dmRep" hidden><i>${IC.rep}</i><span data-noi18n></span><button type="button" data-a="norep" aria-label="Bỏ trả lời">${IC.x}</button></div>
      <div class="dmRow"></div>
      <form class="dmForm"><button type="button" data-a="game" aria-label="Rủ chơi game">${IC.game}</button><button type="button" data-a="stks" aria-label="Nhãn dán" hidden>${IC.stk}</button><textarea rows="1" maxlength="500" autocomplete="off" enterkeyhint="send"></textarea><button type="submit" data-a="send" aria-label="Gửi">${IC.send}</button></form>`;
    D.host.appendChild(el);
    const inp = $('textarea'), log = $('.dmLog'); inp.placeholder = T('Nhắn tin…'); inp.setAttribute('aria-label', T('Nhắn tin'));
    inp.oninput = () => { grow(); S.d[cur] = inp.value; if (!inp.value) delete S.d[cur]; keep(); row(); if (inp.value && Date.now() - tySent > 2500) { tySent = Date.now(); D.live && D.live.send({ t: 'ty', c: cur }); } };
    inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); submit(); } };
    inp.onfocus = () => { menu(null); setTimeout(fit, 60); setTimeout(fit, 350); }; inp.onblur = () => setTimeout(fit, 150);
    $('form').onsubmit = e => { e.preventDefault(); submit(); };
    $('[data-a=send]').addEventListener('mousedown', e => e.preventDefault());       // bấm Gửi không làm bàn phím sập xuống
    log.onscroll = () => { if (near()) { miss = 0; down(); } else down(); };
    el.onclick = e => {
      const b = e.target.closest('[data-a]'), a = b && b.dataset.a;
      if (!b) { if (e.target.closest('a')) return; const m = e.target.closest('.dmM'); if (e.target.closest('.dmWho')) return D.profile(cur); if (m && e.target.closest('.dmB')) { const x = find(m.dataset.i); if (x && x.st === 2) return retry(x); return menu(x && x.i && !x.d && !('st' in x) && (!pick || pick.i !== x.i) ? x : null); } return menu(null); }
      if (a === 'hieu') $('.dmNhac').hidden = true; else if (a === 'back') lui(); else if (a === 'watch') D.watch(F); else if (a === 'down') bottom(true); else if (a === 'norep') { reply = null; rep(); }
      else if (a === 'game' || a === 'stks') { const k = a === 'game' ? 'game' : 'stk', o = near(); tab = tab === k ? '' : k; row(); if (o) bottom(); }     // mở khay mà đang ở cuối thì vẫn thấy tin mới nhất
      else if (a === 'stk') { const s = LP_ECO.sticker(b.dataset.k); tab = ''; if (s) push({ stk: b.dataset.k, x: 'Nhãn dán: ' + s.name }); row(); } else if (a === 'invite') { tab = ''; push({ g: b.dataset.g, x: 'Rủ bạn chơi ' + GN[b.dataset.g] }); row(); }
      else if (a === 'q') push({ x: b.textContent }); else if (a === 'play') D.play(b.dataset.g); else if (a === 'em') react(+b.dataset.e);
      else if (a === 'rep') { reply = pick; menu(null); rep(); inp.focus(); } else if (a === 'copy') copy(pick); else if (a === 'undo') undo(pick); else if (a === 'bao') bao(pick);
    };
    const vv = outer().visualViewport; if (vv) ['resize', 'scroll'].forEach(t => vv.addEventListener(t, fit)); addEventListener('resize', fit);
    addEventListener('pagehide', () => { if (vv) ['resize', 'scroll'].forEach(t => vv.removeEventListener(t, fit)); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && cur) load(); }); addEventListener('online', again);
    if (D.live) D.live.on(hear);
  }
  // ----- bám theo bàn phím: trang nhúng (Sảnh 3D, trong game) phải đọc khung nhìn của trang ngoài cùng -----
  function outer() { try { if (window.top.location.origin === location.origin) return window.top; } catch (e) {} return window; }
  function fit() {
    if (!cur) return; const vv = outer().visualViewport, r = D.host.getBoundingClientRect(), k = r.width / 450 || 1; if (!vv) return;
    const top = Math.max(r.top, vv.offsetTop), bot = Math.min(r.bottom, vv.offsetTop + vv.height), stick = near(), kb = r.bottom - bot > 80;
    el.style.top = kb ? (top - r.top) / k + 'px' : '0'; el.style.height = kb ? (bot - top) / k + 'px' : '100%'; el.classList.toggle('kb', kb); if (stick) bottom();
  }
  const grow = () => { const i = $('textarea'); i.style.height = 'auto'; i.style.height = Math.min(112, i.scrollHeight) + 'px'; };
  const near = () => { const l = $('.dmLog'); return l.scrollHeight - l.scrollTop - l.clientHeight < 70; };
  function bottom(smooth) { const l = $('.dmLog'); l.scrollTo({ top: l.scrollHeight, behavior: smooth && !document.documentElement.classList.contains('lk-calm') ? 'smooth' : 'auto' }); miss = 0; down(); }
  function down() { const b = $('.dmDown'); b.hidden = near(); b.querySelector('b').textContent = miss || ''; }
  const pend = () => S.out.filter(m => m.c === cur), find = i => pend().concat(M).find(m => m.i === i);

  // ----- vẽ -----
  function head() {
    $('.dmAv').style.backgroundImage = 'url("' + D.avatar(F.av) + '")'; $('.dmWho b').textContent = F.name;
    if (D.deo) { const n = D.deo.nen(F.cd), t = $('.dmTop'); $('.dmAv').innerHTML = D.deo.vong(F.fr, F.rk); t.classList.toggle('deoT', !!n.lop); t.style.setProperty('--the', n.lop ? `url(${D.deo.the(F.cd)})` : 'none'); }
    const s = $('.dmWho small'), ty = Date.now() < tyT; s.className = ty ? 'ty' : F.on || F.room ? 'on' : ''; s.textContent = ty ? 'đang soạn tin…' : D.doing(F); $('[data-a=watch]').hidden = !F.w;
  }
  function body(m) {
    if (m.d) return '<em class="dmDel">Tin đã thu hồi</em>';
    const q = m.q ? `<q><b>${m.q.o ? 'Bạn' : `<span data-noi18n>${esc(F.name)}</span>`}</b><span data-noi18n>${esc(m.q.x)}</span></q>` : '';
    if (m.g && GN[m.g]) return `<span class="dmGame">${IC.game}<span>${m.o ? 'Bạn rủ chơi' : 'Rủ bạn chơi'} <b>${GN[m.g]}</b></span></span>`;
    const s = stkOf(m); if (s) return q + `<span class="dmStk">${imgStk(m.stk, s.name)}<b>${s.name}</b></span>`;
    return q + `<span class="dmX${!q && bigEmoji(m.x) ? ' to' : ''}" data-noi18n>${link(m.x)}</span>`;
  }
  function paint(mode) {
    const L = $('.dmLog'), stick = mode === 'open' || near(), A = M.concat(pend()); let h = '', lastMe = -1;
    A.forEach((m, i) => { if (m.o && !('st' in m)) lastMe = m.d ? -1 : i; });
    A.forEach((m, i) => {
      const p = A[i - 1], n = A[i + 1], day = !p || dayN(p.t) !== dayN(m.t), line = unAt && m.i === unAt;
      const first = day || line || !p || p.o !== m.o || m.t - p.t > GAP, last = !n || n.o !== m.o || n.t - m.t > GAP || dayN(n.t) !== dayN(m.t) || (unAt && n.i === unAt);
      if (day) h += `<div class="dmDay">${dayName(m.t)}</div>`; if (line) h += '<div class="dmNew"><span>Tin mới</span></div>';
      const e = [m.rt, m.rm].filter(x => x >= 0 && x < EM.length), st = 'st' in m ? (m.st === 2 ? '<small class="dmSt loi">Chưa gửi được. Chạm để gửi lại</small>' : '<small class="dmSt">Đang gửi…</small>') : i === lastMe ? `<small class="dmSt">${m.t <= rd ? 'Đã xem' : 'Đã gửi'}</small>` : '';
      h += `<div class="dmM ${m.o ? 'me' : 'ban'}${first ? ' dau' : ''}${last ? ' cuoi' : ''}${fresh.has(m.i) ? ' vao' : ''}${pick && pick.i === m.i ? ' chon' : ''}${m.st === 0 ? ' cho' : ''}" data-i="${esc(m.i || '')}">${m.o ? '' : `<i class="dmAv"${last ? ` style="background-image:url(&quot;${esc(D.avatar(F.av))}&quot;)"` : ''}></i>`}<div class="dmB${bbOf(m) ? ' ' + bbOf(m) : ''}">${body(m)}${e.length ? `<span class="dmE" data-noi18n>${[...new Set(e)].map(x => EM[x]).join('')}</span>` : ''}</div>${m.g && !m.o && !m.d ? `<button type="button" data-a="play" data-g="${esc(m.g)}">Chơi</button>` : ''}${last ? `<time data-noi18n>${hour(m.t)}</time>` : ''}${st}</div>`;
    });
    L.innerHTML = A.length ? h : `<p class="dmNo">${loaded ? 'Chưa có tin nhắn. Gửi lời chào nhé.' : 'Đang tải…'}</p>`; fresh.clear();
    if (mode === 'open' && unAt && $('.dmNew')) { L.scrollTop = $('.dmNew').offsetTop - 50; down(); } else if (stick || mode === 'end') bottom(); else down();
  }
  function row() {
    const r = $('.dmRow'), typing = !!$('textarea').value;
    const co = nhanCo(); $('[data-a=stks]').hidden = !co.length; $('[data-a=stks]').setAttribute('aria-pressed', tab === 'stk');
    r.hidden = tab ? false : typing || !!reply || !!pick; r.className = 'dmRow' + (tab === 'game' ? ' g' : tab === 'stk' ? ' stk' : ''); $('[data-a=game]').setAttribute('aria-pressed', tab === 'game'); $('[data-a=send]').classList.toggle('co', typing);
    if (tab === 'stk') { r.innerHTML = co.map(k => `<button type="button" data-a="stk" data-k="${k}" aria-label="${LP_ECO.STICKER[k].name}">${imgStk(k, '')}</button>`).join(''); return; }
    r.innerHTML = tab ? GAMES.map(g => `<button type="button" data-a="invite" data-g="${g[0]}" aria-label="Rủ chơi ${g[1]}">${g[1].slice(5)}</button>`).join('') : QUICK.map(q => `<button type="button" data-a="q">${q}</button>`).join('');
  }
  function rep() { $('.dmRep').hidden = !reply; if (reply) $('.dmRep span').textContent = reply.g ? T(reply.x) : reply.x; row(); }
  function menu(m) {
    if (!m && !pick) return; pick = m; const b = $('.dmMenu'); b.hidden = !m; el.querySelectorAll('.dmM').forEach(x => x.classList.toggle('chon', !!m && x.dataset.i === m.i)); row(); if (!m) return;
    b.innerHTML = '<div class="dmEm" data-noi18n>' + EM.map((e, i) => `<button type="button" data-a="em" data-e="${i}" aria-pressed="${m.rm === i}">${e}</button>`).join('') + '</div><div class="dmAc">' +
      `<button type="button" data-a="rep">${IC.rep}<b>Trả lời</b></button>` + (m.stk ? '' : `<button type="button" data-a="copy">${IC.copy}<b>Sao chép</b></button>`) + (m.o && Date.now() - m.t < 864e5 ? `<button type="button" data-a="undo">${IC.undo}<b>Thu hồi</b></button>` : '') + (!m.o && !m.g ? `<button type="button" data-a="bao">${IC.co}<b>Báo xấu</b></button>` : '') + '</div>';
    const x = el.querySelector('.dmM.chon'), l = $('.dmLog'); if (x && x.offsetTop + x.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = x.offsetTop + x.offsetHeight - l.clientHeight + 10;
  }
  function lui() { if (pick) return menu(null); if (tab) { tab = ''; return row(); } if (reply) { reply = null; return rep(); } D.back(); }

  // nhắc an toàn: chỉ ở cuộc trò chuyện đầu tiên được mở trên máy này
  function nhac() { let da = '1'; try { da = localStorage.getItem('lpDmNhac'); if (!da) localStorage.setItem('lpDmNhac', '1'); } catch (e) {} $('.dmNhac').hidden = !!da; }
  // ----- gửi -----
  function submit() { const i = $('textarea'), x = i.value.trim(); if (!x) return; i.value = ''; delete S.d[cur]; grow(); push({ x }); }
  function push(o) {
    const m = Object.assign({ c: cur, o: 1, i: newId(), t: Date.now(), st: 0, n: 0 }, o); if (!m.g && !m.stk) { const w = viToi(), bb = w && LP_ECO.bubble(w.eq.bubble); if (bb && LP_ECO.owns(w, bb)) m.bb = bb; } if (reply && !m.g) { m.qi = reply.i; m.q = { o: reply.o, x: reply.x.slice(0, 60) }; }
    reply = null; unAt = ''; S.out.push(m); keep(); fresh.add(m.i); rep(); paint('end'); pump();
  }
  function retry(m) { m.st = 0; m.n = 0; paint(); pump(); }
  function again() { let k = 0; S.out.forEach(m => { if (m.st === 2 && m.net) { m.st = 0; m.n = 0; k = 1; } }); if (k && cur) paint(); pump(); }
  async function pump() {
    if (busy) return; busy = true;
    try {
      for (let m; (m = S.out.find(x => x.st === 0));) {
        const r = await D.call('msg', Object.assign({ to: m.c, i: m.i }, m.g ? { game: m.g } : { text: m.x }, m.stk ? { stk: m.stk } : {}, m.bb ? { bb: m.bb } : {}, m.qi ? { q: m.qi } : {}));
        if (r && !r.err) { S.out = S.out.filter(x => x !== m); keep(); const done = { o: 1, i: m.i, t: r.at || m.t, x: m.x }; if (m.g) done.g = m.g; if (m.stk) done.stk = m.stk; if (m.bb) done.bb = m.bb; if (m.q) done.q = m.q; put(m.c, done); if (m.c === cur) paint(); continue; }
        if (r && !r.slow) { m.st = 2; m.net = 0; if (m.c === cur) { paint(); D.toast(r.err); } keep(); continue; }
        if (!r && ++m.n > 3) { m.st = 2; m.net = 1; keep(); if (m.c === cur) paint(); continue; }      // mất mạng: để lại, có mạng thì tự gửi tiếp
        await new Promise(z => setTimeout(z, r ? 1300 : 900 * m.n));
      }
    } finally { busy = false; }
  }
  function put(c, m) {                                               // thêm hoặc cập nhật theo mã tin
    const A = c === cur ? M : cache[c] && cache[c].m; if (!A) return false;
    const j = A.findIndex(x => x.i === m.i && x.o === m.o); if (j >= 0) { A[j] = Object.assign({}, A[j], m); return false; } A.push(m); return true;
  }
  async function react(e) { const m = pick; menu(null); if (!m) return; const old = m.rm, v = old === e ? -1 : e; if (v < 0) delete m.rm; else m.rm = v; paint(); const r = await D.call('react', { with: cur, i: m.i, e: v }); if (!r || r.err) { if (old >= 0) m.rm = old; else delete m.rm; paint(); D.toast(r && r.err || 'Chưa nối được máy chủ, thử lại nhé.'); } }
  function copy(m) { menu(null); const no = () => D.toast('Máy này không cho sao chép.'); try { navigator.clipboard.writeText(m.x).then(() => D.toast('Đã chép tin nhắn.'), no); } catch (e) { no(); } }
  async function undo(m) {
    menu(null); const c = cur; if (!await LumaConfirm.ask({ kicker: 'NHẮN TIN', title: 'Thu hồi tin này?', lines: ['Tin sẽ mất ở cả hai máy.'], okText: 'THU HỒI', cancelText: 'GIỮ LẠI', giu: true })) return;
    const r = await D.call('unsend', { with: c, i: m.i }); if (!r || r.err) return D.toast(r && r.err || 'Chưa nối được máy chủ, thử lại nhé.'); gone(m); if (c === cur) paint();
  }
  async function bao(m) { menu(null); const f = F; if (await LumaBaoXau.banBe({ call: D.call, toast: D.toast, code: f.code, ten: f.name, i: m.i }) && cur === f.code) D.back(); }
  const gone = m => { m.x = ''; m.d = 1; ['g', 'q', 'rm', 'rt', 'stk', 'bb'].forEach(k => delete m[k]); };

  // ----- nhận -----
  async function load(mode) {
    const c = cur; clearTimeout(pollT); if (!c) return;
    if (!document.hidden) {
      const r = await D.call('chat', { with: c }); if (c !== cur) return;
      if (r && r.msgs) { const had = new Set(M.map(m => m.i)), old = JSON.stringify([M, rd]);
        if (loaded) r.msgs.forEach(m => { if (m.i && !had.has(m.i)) { fresh.add(m.i); if (!m.o && !near()) miss++; } });
        const wait = new Set(S.out.map(m => m.i)), got = r.msgs.filter(m => m.o && wait.has(m.i)).map(m => m.i); if (got.length) S.out = S.out.filter(m => !got.includes(m.i));
        M = r.msgs; rd = r.rd || 0; const first = !loaded; loaded = true;
        if (first && r.un) { const inc = M.filter(m => !m.o); unAt = (inc[Math.max(0, inc.length - r.un)] || {}).i || ''; }
        if (first || got.length || old !== JSON.stringify([M, rd])) paint(first ? 'open' : mode); }
      else if (!loaded && r === null) { loaded = false; const p = $('.dmNo'); if (p) p.textContent = 'Chưa nối được máy chủ, đang thử lại…'; }
    }
    pollT = setTimeout(load, D.live && D.live.live() && loaded ? 45000 : 5000);     // có đường báo tin thì chỉ hỏi lại thưa thớt cho chắc
  }
  function hear(m) {
    if (m.t === 'on') { again(); if (cur) load(); return; }
    if (m.t === 'dm') {
      const nu = put(m.c, m.m); if (m.c !== cur) return; if (!m.m.o) tyT = 0; if (nu) { fresh.add(m.m.i); if (!m.m.o && !near()) miss++; } S.out = S.out.filter(x => !(m.m.o && x.i === m.m.i)); paint(); head();
      if (!m.m.o && !document.hidden) { clearTimeout(readT); readT = setTimeout(() => cur === m.c && D.call('read', { with: m.c }), 250); }
    } else if (m.c !== cur) { if (m.t === 're' || m.t === 'un') delete cache[m.c]; }
    else if (m.t === 'rd') { rd = m.rd; paint(); } else if (m.t === 'ty') { tyT = Date.now() + 4000; head(); setTimeout(() => cur && F && head(), 4100); }
    else if (m.t === 'un') { M.filter(x => x.i === m.i).forEach(gone); if (pick && pick.i === m.i) menu(null); paint(); }
    else if (m.t === 're') { M.filter(x => x.i === m.i).forEach(x => { const k = m.by ? 'rm' : 'rt'; if (m.e < 0) delete x[k]; else x[k] = m.e; }); paint(); }
    else if (m.t === 'rmf') D.back();
  }

  window.LumaDM = {
    init(o) { D = o; mount(); if (S.out.length) setTimeout(pump, 1500); },
    open(f) {
      if (cur === f.code) return this.sync(f); this.close(); cur = f.code; F = f; const c = cache[cur]; M = c ? c.m : []; rd = c ? c.rd : 0; loaded = false; unAt = ''; miss = 0; tab = ''; reply = pick = null; tyT = 0; fresh.clear();
      if (D.live) { D.live.api.open = cur; D.live.hide(); } D.host.classList.add('dmOn'); el.hidden = false; $('.dmMenu').hidden = true; $('textarea').value = S.d[cur] || ''; head(); nhac(); rep(); grow(); fit(); paint('open'); load();
    },
    sync(f) { F = f; head(); },
    close() { if (!cur) return; cache[cur] = { m: M, rd }; $('textarea').blur(); cur = ''; clearTimeout(pollT); clearTimeout(readT); if (D.live) D.live.api.open = ''; el.hidden = true; el.style.top = el.style.height = ''; D.host.classList.remove('dmOn'); },
    get on() { return cur; }
  };
})();
