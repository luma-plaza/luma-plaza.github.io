/* LUMA CARD — hệ Rank ở máy người chơi: giữ điểm, gửi lên máy chủ, trang Rank, tổng kết tuần. Luật ở core/rank.js, máy chủ ở server/src/rank.js.
 * Mất mạng vẫn chơi và thấy điểm: ván nằm trong hàng chờ `q`, có mạng thì gửi. Máy chủ là nơi quyết định rank và thưởng.
 * lpRank = {st trạng thái (core/rank.js), q ván chưa gửi, dv mã máy, skew lệch giờ so với máy chủ, id mã sổ, pos, N, due thưởng chờ nhận, nonce, paid}
 *   G.rank.r() rank hiện tại · note(e) ghi một ván · huy(r, lớp) huy hiệu · paint() trang Rank · soon(ms) hẹn gửi · near() rank cho người máy */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), R = LP_RANK, A = G.api, ECO = A.ECO, fmt = A.fmt, S = n => A.S(n), KEY = 'lpRank';
  const xem = !!window.LumaXem;                                   // khung xem bạn chơi: không lưu, không gọi máy chủ
  const SRV = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && (/[?&]srv=(dev|\d+)/.exec(location.search) || [])[1] ? +/[?&]srv=(\d+)/.exec(location.search)?.[1] || 8787 : 0;   // ?srv=dev hoặc ?srv=<cổng>: máy chủ chạy thử
  const API = () => SRV ? 'http://127.0.0.1:' + SRV : (LP.cfg && LP.cfg.api) || 'https://luma-poker.haiduy2405.workers.dev';
  const J = k => { try { return JSON.parse(LP.ls.get(k) || 'null'); } catch (e) { return null; } };
  let D, live = false, busy = null, timer = 0, sentAt = 0;
  const old = () => { const l = A.W().league; return l && l.week ? R.OLD[l.tier | 0] || 20 : 20; };   // hạng cũ Đồng…Kim cương
  function load() { D = J(KEY); if (!D || !D.st) D = { st: R.fresh(old(), Date.now()), q: [], skew: 0, due: [] }; if (!D.dv) D.dv = Math.random().toString(36).slice(2, 12); D.q = D.q || []; D.due = D.due || []; }
  load();
  const save = () => { if (!xem) LP.ls.set(KEY, JSON.stringify(D)); };
  const now = () => Date.now() + (D.skew || 0);
  // sang tuần khi chưa có mạng: điểm về đầu tuần, rank chờ máy chủ chốt. Không có hồ sơ trên máy chủ (đã xóa) thì máy này tự chốt
  function turn() {
    const wk = R.week(now()); if (!(D.st.wk < wk)) return;
    if (!noi()) {
      const st = D.st, a = st.n >= R.MIN_HANDS ? R.board(st.wk, st.r, [meRow()], R.weekEnd(st.wk) - 1) : null, x = R.roll(st, a ? { pos: a.findIndex(y => y.id === 'me') + 1, n: a.length } : null, now());
      if (x) { if (x.r === 1 && x.pos === 1) D.champ = x.wk; x.loc = 1; D.due = D.due.concat(x).slice(-6); } D.pos = 0; D.q = []; save(); return;
    }
    { D.st.wk = wk; D.st.p = R.BASE; D.st.n = 0; D.pos = 0; save(); }
  }
  function note(e) {
    if (xem) return; const o = J(KEY); if (o && o.st && o.dv === D.dv) D = o;               // tab khác vừa ghi
    turn(); e.t = Math.max(now(), D.last ? D.last + 1 : 0); D.last = e.t; e.b = Math.round(e.b * 10) / 10;
    api.gain = R.score(D.st, e); D.q.push(e); if (D.q.length > 2000) D.q.shift(); save();
    soon(Math.max(1500, 60000 - (Date.now() - sentAt)));
  }
  const noi = () => !!key() || !!(G.srvWallet && G.srvWallet.on());        // có chỗ trên máy chủ
  const key = () => { const m = J('lpMe'); return m && m.k || ''; };
  async function call(b) {
    const k = key(), t = G.srvWallet && G.srvWallet.on() ? G.srvWallet.token() : ''; if (xem || (!k && !t)) return null;
    try { const r = await fetch(API() + '/rank', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ k, t: t || undefined }, b)) }); const j = await r.json(); return j && !j.err ? j : null; } catch (e) { return null; }
  }
  function take(v) {
    if (!v || !v.wk) return; live = true; D.skew = Math.abs(v.now - Date.now()) > 5000 ? v.now - Date.now() : 0; D.id = v.id;
    D.st = { r: v.r, wk: v.wk, p: v.p, n: v.n, d: v.d, dn: v.dn, od: v.od, idle: v.idle, best: v.best, fw: v.fw }; D.pos = v.pos; D.N = v.N; D.due = v.due; D.champ = v.champ;
  }
  function sync() {
    if (busy) return busy; clearTimeout(timer); timer = 0; sentAt = Date.now();
    return busy = (async () => {
      const art = A.heroArt(), v = await call({ a: 'sync', name: A.heroName(), av: art === 'photo' ? 'p1' : art, dv: D.dv, mig: old(), ev: D.q.slice(0, 150) });
      if (v) {
        const o = J(KEY); if (o && o.dv === D.dv) D = o;                                      // ván ghi thêm trong lúc chờ
        const loc = D.due.filter(y => y.loc); take(v); D.due = loc.concat(D.due); D.q = D.q.filter(e => e.t > v.last && R.week(e.t) === v.wk); D.q.forEach(e => R.score(D.st, e)); save();
        if (D.q.length >= 150) soon(1500);
      }
      busy = null; if (!$('lobby').hidden) { A.paintLobby(); if (!$('pgRank').hidden) paint(); tongKet(); } return !!v;
    })();
  }
  function soon(ms) { if (xem) return; clearTimeout(timer); timer = setTimeout(sync, ms); }

  // ---------- huy hiệu: hình Codex (tools/lam_rank.py), số rank viết đè lên mặt men giữa hình ----------
  // lop: 'nho' ghế ngồi (hình rút gọn theo bậc) · 'to' hình lớn (mất mạng mà chưa có thì dùng hình nhỏ) · trống: hình nhỏ
  const huy = (r, lop) => LumaHuy.html(r, lop);                         // hình và số: kit/huy.js (dùng chung với Plaza)
  const ruong = pos => pos === 1 ? 3 : pos <= 3 ? 2 : 1;                // rương vàng cho hạng 1, men đen hạng 2–3, gỗ gụ hạng 4–10
  // ---------- khung ảnh đi theo rank (ECO.frameOf); ở đây chỉ báo khi lần đầu tới bậc mới và trao khung Quán quân một tuần ----------
  function khung() {
    if (xem || D.due.length) return; const w = A.W(), moi = R.frames(D.st).filter(k => !w.owned[k]), het = R.weekEnd(D.st.wk), vua = D.champ && D.champ === R.addWeek(D.st.wk, -1) && !(w.owned['frame-champ'] >= het);
    moi.forEach(k => { w.owned[k] = 1; }); const dong = moi[0] === 'frame-rk0'; if (dong) moi.shift(); if (vua) { w.owned['frame-champ'] = het; moi.push('frame-champ'); }
    if (!moi.length) { const het2 = !ECO.owns(w, w.eq.frame); if (het2) ECO.unequip(w, 'frame'); if (het2 || dong) { A.saveW(); G.reskin(); } return; }
    const k = moi[moi.length - 1], c = ECO.item(k); if (vua && w.eq.frame !== 'frame-rank') ECO.equip(w, k);
    A.saveW(); G.reskin(); S('gem'); LumaReward.show({ title: 'Khung ảnh mới', name: c.name, tier: c.tier, quiet: true, art: `<img alt="" src="img/${k}.webp">` });
  }

  // ---------- trang Rank ----------
  let coi = 0; const kho = {};
  const con = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), z = n => String(n).padStart(2, '0'); return d ? `${d} ngày ${h} giờ` : z(h) + ':' + z(Math.floor(s % 3600 / 60)) + ':' + z(s % 60); };
  const tien = g => g ? `<i class="chipI"></i>${fmt(g.chips)}<i class="goldI"></i>${g.gold}` : '';
  const icon = z => `<i class="rz z${z}"></i>`;
  const meRow = () => ({ id: 'me', name: A.heroName(), av: A.heroArt(), p: D.st.p, t: 0 });
  function local(r) { const a = R.board(D.st.wk, r, r === D.st.r && D.st.n >= R.MIN_HANDS ? [meRow()] : [], now()); return { n: a.length, rows: R.slice(a, 'me') }; }
  function mine() { if (D.st.n < R.MIN_HANDS) return null; const b = kho[D.st.r], x = b && b.wk === D.st.wk && b.rows.find(y => y.me); if (x && x.p === Math.round(D.st.p)) return { pos: x.pos, n: b.n }; if (D.pos && !D.q.length) return { pos: D.pos, n: D.N }; const l = local(D.st.r); return { pos: l.rows.find(y => y.me).pos, n: l.n }; }
  async function fetchB(r, ep) { const c = kho[r]; if (!ep && c && Date.now() - c.at < 60000) return; kho[r] = Object.assign(c || {}, { at: Date.now() }); const v = await call({ a: 'board', rank: r }); if (v && v.rows) { kho[r] = { at: Date.now(), wk: v.wk, n: v.n, rows: v.rows }; if (!$('pgRank').hidden && coi === r) paint(true); } else if (kho[r] && !kho[r].rows) delete kho[r]; }
  const thu = () => D.st.wk < R.SEASON0;                             // tuần chạy thử trước mùa đầu
  function time() { const e = $('rkTime'); if (e) e.textContent = con(R.weekEnd(R.week(now())) - now()); }
  function paint(giu) {
    turn(); if (!coi) coi = D.st.r; const r = coi, st = D.st, cua = r === st.r, c = kho[r], B = c && c.rows && c.wk === st.wk ? c : local(r), cut = R.cut(B.n), m = cua ? mine() : null, box = $('rankBox'), page = $('pgRank'), y = page.scrollTop;
    time(); if (!xem) fetchB(r);
    const z = m ? R.zone(r, m.pos, m.n) : 0, nr = m ? R.next(r, m.pos, m.n) : r, g = m && R.reward(r, m.pos);
    const thieu = R.MIN_HANDS - st.n, goc = !cua ? (r < st.r ? `Rank của bạn: ${st.r}` : `Bạn đã ở trên rank này`) : !m ? `Chơi thêm ${thieu} ván để vào bảng` : z > 0 ? `Đang lên rank ${nr}` : z < 0 ? `Đang tụt xuống rank ${nr}` : `Đang giữ rank ${r}`;
    const row = x => { const v = R.zone(r, x.pos, B.n), gg = R.reward(r, x.pos); return `<div class="rrow${x.me ? ' me' : ''}"><span class="rk">${x.pos}</span>${icon(v)}<span class="rav" data-art="${A.esc(x.me ? A.heroArt() : x.av)}"></span><span class="rn" data-noi18n>${A.esc(x.me ? A.heroName() : x.name)}</span><span class="rg">${tien(gg)}</span><span class="rs">${x.p.toLocaleString()}</span></div>`; };
    const pod = [1, 0, 2].map(i => { const x = B.rows[i], gg = R.reward(r, i + 1); return `<div class="pod p${i + 1}${x.me ? ' me' : ''}"><div class="pav"><span class="rav" data-art="${A.esc(x.me ? A.heroArt() : x.av)}"></span>${i ? '' : '<i class="crown"></i>'}</div><b data-noi18n>${A.esc(x.me ? A.heroName() : x.name)}</b><em>${x.p.toLocaleString()}</em><div class="pstep"><span>${i + 1}</span><small>${tien(gg)}</small></div></div>`; }).join('');
    const vach = (cls, txt) => `<div class="rcut ${cls}">${txt}</div>`;
    let ds = '', pre = 3; B.rows.slice(3).forEach(x => {
      if (r > 1 && pre <= cut.up && x.pos > cut.up) ds += vach('up', `Trên vạch này lên rank ${r - 1}`);
      if (r < R.MAX && pre <= B.n - cut.down && x.pos > B.n - cut.down) ds += vach('down', `Dưới vạch này tụt xuống rank ${r + 1}`);
      if (x.pos > pre + 1) ds += '<div class="rgap">⋯</div>'; pre = x.pos; ds += row(x);
    });
    const meR = B.rows.find(x => x.me);
    box.innerHTML = `<div class="rdai" id="rkDai" role="tablist" aria-label="Chọn rank">${[...Array(R.MAX)].map((_, i) => `<button role="tab" data-r="${R.MAX - i}" class="${R.MAX - i === r ? 'on' : ''}${R.MAX - i === st.r ? ' toi' : ''}" aria-selected="${R.MAX - i === r}">${huy(R.MAX - i)}</button>`).join('')}</div>
      <div class="rtop"><button class="rbig" id="rkInfo" aria-label="Luật tính điểm">${huy(r, 'to')}</button><div class="rci"><small><span>${R.TIERS[R.tier(r)].name}</span>${thu() ? '<span>· tuần chạy thử</span>' : ''}</small><b data-noi18n>${m ? '#' + m.pos + `<i>/${m.n}</i>` : cua ? st.n + `<i>/${R.MIN_HANDS}</i>` : 'Rank ' + r}</b><em class="z${z}">${m ? icon(z) : ''}<span>${goc}</span></em>${cua ? `<p><span data-noi18n>${st.p.toLocaleString()}</span><span>điểm</span>${st.dn >= R.DAY_HANDS ? '<span>· hôm nay đủ ván</span>' : ''}</p>` : ''}</div>
        <button class="rruong" id="rkGift" aria-label="Thưởng tuần"><i class="ru${m && m.pos <= R.TOP ? ruong(m.pos) : cua && m ? 1 : 3}"></i><small>${g && !thu() ? tien(g) : 'Thưởng'}</small></button></div>
      ${!live && !xem && !(c && c.rows) ? `<p class="rnote">${noi() ? 'Chưa nối máy chủ, bảng tạm tính.' : 'Tạo hồ sơ trong Bạn bè để vào bảng chung.'}</p>` : ''}
      <div class="podium">${pod}</div><div class="rlist">${ds}</div>${meR && meR.pos > 3 ? row(meR).replace('rrow', 'rrow pin') : ''}`;
    box.querySelectorAll('.rav').forEach(el => A.avatarStyle(el, { art: el.dataset.art, name: '?', ci: 1 }));
    if (!A.ART['av-p1'] && !paint.cho) { paint.cho = 1; setTimeout(() => { paint.cho = 0; if (!page.hidden) paint(true); }, 900); }   // ảnh mặt chưa tải xong
    const dai = $('rkDai'), on = dai.querySelector('.on'); dai.scrollLeft = on.offsetLeft - (dai.clientWidth - on.offsetWidth) / 2; page.scrollTop = giu ? y : 0;
    dai.querySelectorAll('button').forEach(b => b.onclick = () => { coi = +b.dataset.r; S('tap'); paint(); });
    $('rkGift').onclick = () => thuong(r); $('rkInfo').onclick = luat;
  }
  const hop = (html, lop) => { const p = A.panel(`<button class="px" aria-label="Đóng"><svg class="li"><use href="#li-x"/></svg></button>` + html); p.classList.add('rkP'); if (lop) p.classList.add(lop); p.querySelector('.px').onclick = () => { p.remove(); S('tap'); }; S('open'); return p; };
  function thuong(r) {
    const o = i => `<div><b data-noi18n>#${i}</b><span>${tien(R.reward(r, i))}</span></div>`, nhom = (k, a, b) => `<section><i class="ru${k}"></i><div class="rkG">${[...Array(b - a + 1)].map((_, i) => o(a + i)).join('')}</div></section>`;
    hop(`<h2>Thưởng tuần · Rank ${r}</h2>${nhom(3, 1, 1)}${nhom(2, 2, 3)}${nhom(1, 4, R.TOP)}`, 'rkTh');
  }
  function luat() {
    const ph = ['Phòng Đồng', 'Phòng Bạc', 'Phòng Vàng', 'Phòng Kim Cương'][R.minRoom(D.st.r)];
    hop(`<h2>Cách tính rank</h2><ul class="rkL">
      <li>Mỗi tuần ai cũng bắt đầu với ${(1000).toLocaleString()} điểm. Thứ Hai chốt bảng.</li>
      <li>Mỗi ván được 1 điểm, cộng số big blind thắng hoặc trừ số big blind thua, tối đa 50.</li>
      <li>Sit & Go và Hũ: lãi gấp mấy lần phí thì được mấy chục điểm, tối đa 100. Thua trừ 10.</li>
      <li>20% đầu bảng lên rank, 30% cuối tụt rank. Từ rank 20 đến 11, top 3 lên hai rank.</li>
      <li>Cần 30 ván trong tuần để vào bảng. Nghỉ từ tuần thứ hai thì mỗi tuần tụt một rank.</li>
      <li>Từ ván 151 trong ngày không tính điểm nữa, cả thắng lẫn thua. Bàn mời bạn cộng tối đa 50 điểm một ngày.</li>
      <li>Rank của bạn tính đủ điểm từ ${ph} trở lên. Phòng thấp hơn: điểm thắng còn một nửa.</li></ul>`);
  }

  // ---------- tổng kết tuần ----------
  let dangMo = false;
  function tongKet(tuMo) {
    if (xem || dangMo || $('lobby').hidden || document.querySelector('#stage .panel,.modal.on,.ov:not([hidden])')) return;
    if (!D.due.length) { khung(); return; }
    if (!tuMo && (G.luotSanh || window.LumaGuide && LumaGuide.running && LumaGuide.running())) return;   // lần vào sảnh này đã có một bảng tự bật: chỉ để chấm đỏ ở nút Rank
    G.luotSanh = 1;
    dangMo = true; const x = D.due[D.due.length - 1], chips = D.due.reduce((a, y) => a + y.chips, 0), gold = D.due.reduce((a, y) => a + y.gold, 0), z = Math.sign(x.r - x.nr), co = chips || gold, hd = Math.min(...D.due.map(y => y.chips || y.gold ? y.pos : 99));
    const p = hop(`<small class="rkK">Tổng kết tuần</small><div class="rkMo z${z}"><div class="rkCu">${huy(x.r, 'to')}</div><div class="rkMoi">${huy(x.nr, 'to')}</div></div>
      <h2>${z > 0 ? `Lên rank ${x.nr}!` : z < 0 ? `Xuống rank ${x.nr}` : `Giữ rank ${x.nr}`}</h2><p>${x.pos ? `<b data-noi18n>#${x.pos}</b>/${x.n} · ${Math.round(x.p).toLocaleString()} điểm` : 'Bạn nghỉ hơn một tuần nên tụt rank. Chơi 30 ván để vào bảng lại nhé.'}</p>
      ${co ? `<div class="rkRu"><i class="ru${ruong(hd)}"></i><i class="ru${ruong(hd)} mo"></i></div><div class="rkT">${tien({ chips, gold })}</div>` : ''}<div class="btns"><button class="gold" id="rkOk">${co ? 'Nhận thưởng' : 'Vào tuần mới'}</button></div>`, 'rkTK');
    p.querySelector('.px').onclick = () => { p.remove(); setTimeout(() => { dangMo = false; }, 600000); };       // đóng thì lát nữa nhắc lại
    if (z > 0) setTimeout(() => { S('levelup'); LP.buzz('mid'); }, 500);
    const b = p.querySelector('#rkOk'); b.onclick = async () => {
      b.disabled = true; if (!D.nonce) { D.nonce = Math.random().toString(36).slice(2) + Date.now().toString(36); save(); }
      const loc = D.due.filter(y => y.loc), v = D.due.length > loc.length ? await call({ a: 'claim', nonce: D.nonce }) : { due: [], pay: null }; if (!v) { b.disabled = false; LP.toast('Chưa nối được máy chủ, thử lại nhé.'); return; }
      const g = v.pay, non = D.nonce; D.due = v.due; D.nonce = '';
      if (g && !g.srv && D.paid !== non) { ECO.addChips(A.W(), g.chips); ECO.addGold(A.W(), g.gold); }
      loc.forEach(y => { ECO.addChips(A.W(), y.chips); ECO.addGold(A.W(), y.gold); });
      D.paid = non; save(); if (loc.length || g && !g.srv) A.saveW();
      if (co) { p.classList.add('mo'); S('coin'); LP.buzz('mid'); await new Promise(r => setTimeout(r, 1100)); }      // rương mở rồi mới đóng bảng
      p.remove(); dangMo = false; if (co && FX.coins) FX.coins(225, 450, 24);
      if (g && g.srv) { await G.srvWallet.push(); await G.srvWallet.pull(); } A.paintLobby(); if (!$('pgRank').hidden) paint(); khung();
    };
  }

  // ---------- sảnh ----------
  function lobby() {
    { const b = document.querySelector('#ltabs [data-pg=Rank]'); if (b) b.classList.toggle('cham', D.due.length > 0); }
    turn(); const st = D.st, m = mine(), z = m ? R.zone(st.r, m.pos, m.n) : 0, k = st.r + '/' + (m ? m.pos + '/' + m.n : st.n); if (!$('pgRank').hidden) time();
    if (lobby.k === k) return; lobby.k = k; if (G.reskin) G.reskin(); $('lMyLv').innerHTML = huy(st.r, 'nho');
    $('lXp').style.width = Math.round(100 * (m ? 1 - (m.pos - 1) / Math.max(1, m.n - 1) : st.n / R.MIN_HANDS)) + '%';
    $('lXpT').innerHTML = m ? `${icon(z)}<span data-noi18n>#${m.pos}/${m.n}</span>` : `<span>Còn ${R.MIN_HANDS - st.n} ván</span>`;
  }
  // rank người máy: quanh rank của mình (cộng trừ 2), cùng một người thì lệch như nhau
  const near = uid => { let h = 7; for (const c of String(uid || Math.random())) h = (h * 31 + c.charCodeAt(0)) >>> 0; return Math.max(1, Math.min(R.MAX, D.st.r + h % 5 - 2)); };
  const api = G.rank = { r: () => D.st.r, st: () => D.st, note, sync, soon, huy, paint, open: () => { coi = 0; paint(); if (D.due.length) tongKet(true); }, lobby, near, tongKet, id: () => D.id || '', name: r => R.TIERS[R.tier(r)].name, gain: null, state: () => D };
  if (xem) return;
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (D.q.length) sync(); } else if (Date.now() - sentAt > 60000) soon(500); });
  setTimeout(sync, 2600);                                           // sau khi bạn bè (friends.js) có khóa lpMe
})();
