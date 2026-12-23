/* LUMA POKER — đợt 2 học từ ảnh Sếp chụp (hình và chữ của LUMA):
 * Hồ sơ (phong cách chơi, bảng ghi, Sit & Go, bài đẹp nhất), Thành tích, Xem lại 20 ván, Tay chơi hàng đầu,
 * bảng điểm danh 7 ngày, mini-game Đoán lá, trong bàn: bảng thứ hạng bài, cảm xúc + câu nói nhanh (bot đáp lại). */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const A = G.api, ECO = A.ECO, K = A.K, W = () => A.W(), fmt = A.fmt, S = (n, o) => A.S(n, o), save = () => A.saveW();
  const SUIT = ['♠', '♥', '♦', '♣'], RK = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
  const mini = (c, cls) => c == null ? `<i class="mc back${cls ? ' ' + cls : ''}"></i>` : `<i class="mc${(c & 3) === 1 || (c & 3) === 2 ? ' red' : ''}${cls ? ' ' + cls : ''}">${RK[c >> 2]}<em>${SUIT[c & 3]}</em></i>`;
  const pct = (a, b) => b ? (a / b * 100).toFixed(1).replace('.', LpLang.dec) + '%' : '–';

  // ================= HỒ SƠ =================
  let ptab = 'me';
  G.openProf = function (t) { ptab = t || 'me'; if ($('goldP')) $('goldP').remove(); $('prof').hidden = false; paintProf(); S('open'); };
  document.querySelectorAll('#prof .otabs [data-pt]').forEach(b => b.onclick = () => { ptab = b.dataset.pt; paintProf(); S('tap'); });
  $('pfClose').onclick = () => { $('prof').hidden = true; };
  // ví ở góc trên: bấm dòng nào hiện chú thích dòng đó
  const tip = document.createElement('div'); tip.id = 'pTip'; tip.hidden = true; $('lobby').appendChild(tip); let tipT = 0;
  document.querySelectorAll('.ltop .purse [data-tip]').forEach(sp => sp.onclick = e => {
    e.stopPropagation(); const same = !tip.hidden && tip.dataset.k === sp.dataset.tip; clearTimeout(tipT);
    if (same) { tip.hidden = true; return; }
    const r = sp.getBoundingClientRect(), L = $('lobby').getBoundingClientRect(), k = L.width / $('lobby').offsetWidth;
    tip.innerHTML = sp.dataset.tip; tip.dataset.k = sp.dataset.tip; tip.hidden = false;
    tip.style.top = ((r.bottom - L.top) / k + 8) + 'px'; tip.style.setProperty('--ax', ((r.left + r.width / 2 - L.left) / k) + 'px');
    S('tap'); tipT = setTimeout(() => tip.hidden = true, 4000);
  });
  document.addEventListener('click', () => { tip.hidden = true; });
  $('lMe').onclick = $('lWho').onclick = () => G.openProf('me');
  $('lEdit').onclick = () => G.openMeEdit(); $('lProf').onclick = () => G.openProf('me'); $('lTop').onclick = () => G.openProf('top');
  function paintProf() {
    document.querySelectorAll('#prof .otabs [data-pt]').forEach(b => b.classList.toggle('on', b.dataset.pt === ptab));
    $('pfBody').innerHTML = ({ me: profMe, ach: profAch, emo: profEmo, hist: profHist, top: profTop })[ptab]();
    $('pfBody').scrollTop = 0;
    $('pfBody').querySelectorAll('[data-xl]').forEach(el => el.onclick = () => G.xemLai(JSON.parse(LP.ls.get('lpHist') || '[]')[+el.dataset.xl]));
    $('pfBody').querySelectorAll('[data-art]').forEach(el => A.avatarStyle(el, { art: el.dataset.art, name: '?', ci: 1 }));
    $('pfBody').querySelectorAll('[data-claim]').forEach(b => b.onclick = () => { const r = ECO.claim(W(), A.today(), 'side', b.dataset.claim); if (!r) return; save(); S('gem'); LP.toast('+' + r.chips.toLocaleString('vi-VN') + ' chip' + (r.gold ? ' · +' + r.gold + ' vàng' : '')); paintProf(); A.paintLobby(); });
  }
  function head() {
    const w = W(), rk = G.rank.r();
    return `<div class="phead"><div class="pav" data-art="${A.heroArt()}"></div><div class="pinfo"><b>${A.esc(A.heroName())} <button class="pedit" id="pEdit" aria-label="Sửa tên và ảnh"><svg class="li"><use href="#li-pen"/></svg></button></b>
      <div class="badges"><span><small>Rank</small>${G.rank.huy(rk, 'nho')}</span><span><small>Tuần này</small>${G.rank.st().p.toLocaleString()}</span><span aria-label="Vàng"><small><i class="goldI"></i></small>${w.gold || 0}</span></div>
      <div class="pchips"><i class="chipI"></i>${w.chips.toLocaleString('vi-VN')}</div></div></div>`;
  }
  function profMe() {
    const w = W(), P = Object.assign({ hands: 0, wins: 0, acts: 0, raises: 0, folds: [0, 0, 0, 0], bigPot: 0, best: 0, won: 0, lost: 0 }, w.prof || {});
    const fTot = P.folds.reduce((a, b) => a + b, 0), rf = P.acts ? P.raises / P.acts : 0, ff = P.hands ? fTot / P.hands : 0;
    // phong cách: hay tố → "nóng", hay bỏ → "lạnh"
    const heat = Math.max(0, Math.min(1, .5 + (rf - .18) * 1.6 - (ff - .5) * .6)), style = P.hands < 10 ? 'Chưa đủ ván' : heat < .25 ? 'Rất chặt' : heat < .45 ? 'Chặt chẽ' : heat < .6 ? 'Cân bằng' : heat < .78 ? 'Năng nổ' : 'Máu lửa';
    const ang = -90 + heat * 180;
    const C = Object.assign({ n: 0, good: 0, err: {} }, P.coach || {}), ERR = { fold: ['Bỏ bài quá sớm', 'Bạn hay bỏ khi bài vẫn đủ mạnh để theo. Nhìn "cần bao nhiêu %" trước khi bỏ.'], call: ['Theo quá rộng', 'Bạn hay theo khi tỉ lệ thắng thấp hơn mức cần. Bài yếu cứ bỏ, đừng tiếc chip đã bỏ vào.'], pass: ['Quá thụ động', 'Bạn hay chỉ xem/theo khi bài đang dẫn. Hãy tố để người bài yếu phải trả tiền.'], raise: ['Tố quá tay', 'Bạn hay tố khi bài chưa đủ mạnh. Tố cần có bài tốt hoặc lý do rõ ràng.'] };
    const top = Object.keys(C.err).filter(k => ERR[k] && C.err[k] > 0).sort((a, b) => C.err[b] - C.err[a]).slice(0, 3);
    const errs = C.n < 5 ? '<p class="pnote">Bật AI Tool vài ván, hồ sơ sẽ chỉ ra lỗi bạn hay mắc nhất.</p>' : top.length ? '<div class="perrs">' + top.map(k => `<div><b>${ERR[k][0]} <em>${C.err[k]} lần</em></b><small>${ERR[k][1]}</small></div>`).join('') + '</div>' : '<p class="pnote">Chưa thấy lỗi lớn nào. Chơi tốt lắm!</p>';
    const sng = (P.sng || {}), sRows = (LP_MODES.SNG).map(r => { const x = sng[r.id]; return `<tr><td>${r.name.replace('Sit & Go ', '')}</td><td>${x ? x.n : '–'}</td><td>${x ? x.top : '–'}</td><td>${x ? x.win : '–'}</td></tr>`; }).join('');
    return head() + `<h3 class="psec">Phong cách chơi</h3>
      <div class="gauge"><svg viewBox="0 0 200 110"><defs><linearGradient id="gg" x1="0" x2="1"><stop offset="0" stop-color="#2b7ec9"/><stop offset=".5" stop-color="#af74eb"/><stop offset="1" stop-color="#f65657"/></linearGradient></defs>
        <path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="url(#gg)" stroke-width="14" stroke-linecap="round"/>
        <g transform="rotate(${ang} 100 100)"><path d="M100 28 L94 44 L106 44 Z" fill="#fff"/></g></svg><b>${style}</b></div>
      <div class="pstat"><div><span>Tần suất tố</span><b>${pct(P.raises, P.acts)}</b></div><div><span>Tần suất bỏ bài</span><b>${pct(fTot, P.hands)}</b></div>
        <div class="fsplit">${['Trước flop', 'Flop', 'Turn', 'River'].map((n, k) => `<span><b>${pct(P.folds[k], fTot)}</b>${n}</span>`).join('')}</div></div>
      <h3 class="psec">Báo cáo tuần</h3>${baoCao()}
      <h3 class="psec">Bảng ghi</h3>
      <div class="prec"><div><span>Tổng số ván</span><b>${P.hands}</b></div><div><span>Lãi mỗi ván</span><b>${P.hands ? fmt(Math.round((P.won - P.lost) / P.hands)) : 0}</b></div>
        <div><span>Tỉ lệ thắng</span><b>${pct(P.wins, P.hands)}</b></div><div><span>Pot lớn nhất đã thắng</span><b>${fmt(P.bigPot)}</b></div>
        <div><span>Tổng chip thắng</span><b>${fmt(P.won)}</b></div><div><span>Bài đẹp nhất</span><b class="bestc">${P.bestCards ? P.bestCards.map(c => mini(c)).join('') + `<small>${K.CAT[K.category(P.best)]}</small>` : '–'}</b></div></div>
      <h3 class="psec">Thống kê chi tiết</h3>
      <div class="prec"><div><span>Vào pot trước flop</span><b>${pct(P.vpip || 0, P.hands)}</b></div><div><span>Thắng khi phải lật bài${P.sd ? ' (' + P.sd + ' lần)' : ''}</span><b>${pct(P.sdWin || 0, P.sd || 0)}</b></div>
        <div><span>Chuỗi thắng dài nhất</span><b>${P.bestStreak || 0} ván</b></div><div><span>Ván thua nặng nhất</span><b>${fmt(P.bigLoss || 0)}</b></div>
        <div><span>AI chấm đúng</span><b>${C.n >= 5 ? pct(C.good, C.n) : '–'}</b></div><div><span>Số lần AI chấm</span><b>${C.n}</b></div></div>
      <h3 class="psec">Lỗi hay mắc</h3>${errs}
      <h3 class="psec">Sit &amp; Go</h3><table class="ptab"><tr><th></th><th>Số giải</th><th>Vào top</th><th>Vô địch</th></tr>${sRows}</table>`;
  }
  // báo cáo tuần (core/luyen.js, ghi ở recordHand trong app.js)
  function baoCao() {
    let t = null; try { t = JSON.parse(LP.ls.get('lpTuan') || 'null'); } catch (e) {} const r = LP_LUYEN.baoCao(t, LP_RANK.week(Date.now()));
    if (!r.du) return `<p class="pnote">Chơi đủ ${LP_LUYEN.TOI_THIEU} ván trong tuần để có báo cáo. Tuần này: ${r.n} ván.</p>`;
    const V = ['Trước flop', 'Flop', 'Turn', 'River'], P = { early: 'Sớm', mid: 'Giữa', late: 'Muộn', btn: 'Nút (D)', sb: 'Blind nhỏ', bb: 'Blind lớn' }, so = x => `<b data-noi18n>${x > 0 ? '+' : x < 0 ? '−' : ''}${Math.abs(Math.round(x)).toLocaleString()} BB</b>`;
    const KHUYEN = ['Vào ít bài hơn, nhất là khi ngồi sớm. Theo rẻ nhiều lần cộng lại thành khoản lớn.', 'Không trúng gì ở flop thì bỏ sớm, đừng theo để xem thêm một lá.', 'Tới turn cược thường gấp đôi. Chỉ đi tiếp khi bài mạnh hoặc đủ lá ăn.', 'Bị cược to ở river thường là gặp bài thật. Một đôi thì nên bỏ.'];
    return `<div class="prec"><div><span>Mỗi 100 ván</span>${so(r.tram)}</div><div><span>Tuần trước</span>${r.truoc == null ? '<b>–</b>' : so(r.truoc)}</div>
      ${r.tot ? `<div><span>Lời nhất khi ngồi</span><b>${P[r.tot]}</b></div>` : ''}${r.xau ? `<div><span>Lỗ nhất khi ngồi</span><b>${P[r.xau]}</b></div>` : ''}
      <div><span>Mất chip nhiều nhất ở</span><b>${V[r.vong]}</b></div><div><span>Số ván</span><b>${r.n}</b></div></div><p class="pnote">${KHUYEN[r.vong]}</p>`;
  }
  const ACH_ICON = { 'a-hands100': '🎴', 'a-hands1000': '🃏', 'a-fh': '🏠', 'win-quads': '4️⃣', 'a-sf': '🌈', 'a-bluff': '🎭', 'a-sng10': '🏆' };
  function profAch() {
    const q = ECO.quests(W(), A.today());
    return head() + `<h3 class="psec">Thành tích</h3><div class="achs">` + q.side.map(x => {
      const done = x.prog >= x.n, cls = x.claimed ? 'got' : done ? 'ready' : '';
      return `<div class="ach ${cls}"><div class="ai">${ACH_ICON[x.id] || '⭐'}</div><b>${x.label}</b><small><i class="chipI"></i> ${x.chips.toLocaleString('vi-VN')}${x.unlocks ? ' + khung ảnh' : ''}</small>
        <div class="qbar"><i style="width:${Math.min(100, x.prog / x.n * 100)}%"></i></div><span>${Math.min(x.prog, x.n)}/${x.n}</span>
        ${x.claimed ? '<em>Đã nhận ✓</em>' : done ? `<button class="gold" data-claim="${x.id}">Nhận</button>` : ''}</div>`;
    }).join('') + '</div>';
  }
  function profEmo() {
    const w = W(), es = ECO.emotes(w), img = n => A.ART['emo-' + String(n).padStart(2, '0')];
    const cell = e => `<div class="ec ${e.open ? 'op' : ''}">${img(e.n) ? `<img src="${img(e.n)}" alt="">` : '<b>?</b>'}${e.open ? '<i>✓</i>' : `<small>${EMO_NEED[e.track](e.need)}</small>`}</div>`;
    return `<h3 class="psec">Cảm xúc của Lumi</h3>
      <div class="etrack"><h4>Có sẵn</h4><div class="egrid">${es.slice(0, ECO.EMO.free).map(cell).join('')}</div></div>` +
      ECO.EMO.tracks.map(t => { const v = es[t.from - 1].have; return `<div class="etrack"><h4>${t.name} <span>${t.key === 'won' ? fmt(v) : v}</span></h4><div class="egrid">${es.slice(t.from - 1, t.from + 5).map(cell).join('')}</div></div>`; }).join('');
  }
  // điểm Thầy trung bình các ván có chấm
  function avgCoach(h) { const c = h.filter(x => x.coach && x.coach.s); if (c.length < 3) return ''; const m = c.reduce((a, x) => a + x.coach.s, 0) / c.length; return ' · AI ★ ' + m.toFixed(1).replace('.', LpLang.dec) + '/3'; }
  function profHist() {
    const h = JSON.parse(LP.ls.get('lpHist') || '[]');
    if (!h.length) return `<h3 class="psec">Xem lại bài</h3><p class="pempty">Chưa có ván nào. Chơi vài ván rồi quay lại xem nhé.</p>`;
    return `<h3 class="psec">Xem lại bài</h3><p class="pnote">20 ván gần nhất${avgCoach(h)} · chạm để xem từng nước</p>` + h.map((x, k) => {
      const res = x.folded ? '<b class="rf">BỎ BÀI</b>' : x.net > 0 ? '<b class="rw">THẮNG</b>' : '<b class="rl">THUA</b>';
      const board = [0, 1, 2, 3, 4].map(i => mini(x.board[i], x.best && x.best.includes(x.board[i]) ? 'hl' : '')).join('');
      const co = x.coach ? `<div class="hcoach" title="AI Tool chấm"><svg class="li"><use href="#li-ai"/></svg>${'★★★'.slice(0, x.coach.s)}<em>${'★★★'.slice(x.coach.s)}</em></div>` : '';
      return `<div class="hrow${x.r ? ' coR' : ''}" ${x.r ? `role="button" tabindex="0" data-xl="${k}"` : ''}><div class="hno">#${h.length - k}</div>${co}<div class="hres">${res}</div>
        <div class="hmid"><small>${String(x.room || '').replace(/^Phòng /, '')} · ${fmt(x.sb)}/${fmt(x.bb)}</small><span class="hnm">${x.nm || ''}</span>${x.coach && x.coach.e ? `<span class="herr">Lỗi: ${A.esc(x.coach.e)}</span>` : ''}<div class="hcards"><span>${x.hole.map(c => mini(c, x.best && x.best.includes(c) ? 'hl' : '')).join('')}</span><span>${board}</span></div></div>
        <div class="hnet ${x.net > 0 ? 'p' : x.net < 0 ? 'n' : ''}">${x.net > 0 ? '+' : x.net < 0 ? '−' : ''}${fmt(Math.abs(x.net))}</div></div>`;
    }).join('');
  }
  // tay chơi hàng đầu: bot tạo từ hạt cố định theo mùa (tháng), mình ghim ở đáy
  function profTop() {
    const w = W(), now = new Date(), season = now.getFullYear() + '-' + (now.getMonth() + 1), per = LP_BOT.PERSONAS, P = w.prof || {};
    const daysLeft = Math.ceil((new Date(now.getFullYear(), now.getMonth() + 1, 1) - now) / 864e5);
    const gen = (cat, scale) => { const r = ECO.seeded(season + cat), out = []; for (let i = 0; i < 30; i++) { const p = per[Math.floor(r() * per.length)]; out.push({ art: p.id, name: LP_NAMES.make(p.id, ECO.seeded(cat + i + season)), v: Math.round(scale * Math.pow(.86, i) * (.9 + r() * .2)) }); } return out.sort((a, b) => b.v - a.v); };
    const cats = [['Chip kiếm được', gen('won', 9e9), P.won || 0, fmt], ['Sit & Go', gen('sng', 4200), (w.stats.sngTop || 0) * 30 + (w.stats.sngWin || 0) * 70, v => v + ' điểm'], ['Vốn chip', gen('cap', 3e10), w.chips, fmt]];
    const champ = gen('champ' + (now.getMonth()), 8e9)[0];
    const c0 = cats[0], rankOf = (list, v) => { const i = list.findIndex(x => v >= x.v); return i < 0 ? '999+' : i + 1; };
    return `<h3 class="psec">Tay chơi hàng đầu</h3><p class="pnote">Mùa ${now.getMonth() + 1}/${now.getFullYear()} · còn ${daysLeft} ngày</p>
      <div class="champ"><div class="cav" data-art="${champ.art}"></div><div><small>Nhà vô địch mùa trước</small><b>${champ.name}</b><em>${fmt(champ.v)}</em></div></div>
      <div class="tops">${cats.map(c => `<div class="tc"><small>${c[0]}</small><div class="tav" data-art="${c[1][0].art}"></div><b>${c[1][0].name}</b><em>${c[3](c[1][0].v)}</em><span>#1</span></div>`).join('')}</div>
      <div class="tlist">${c0[1].slice(1, 15).map((x, i) => `<div class="rrow"><span class="rk">${i + 2}</span><span class="rav" data-art="${x.art}"></span><span class="rn">${x.name}</span><span class="rs">${fmt(x.v)}</span></div>`).join('')}</div>
      <div class="rrow me pin"><span class="rk">${rankOf(c0[1], c0[2])}</span><span class="rav" data-art="${A.heroArt()}"></span><span class="rn">${A.esc(A.heroName())}</span><span class="rs">${fmt(c0[2])}</span></div>`;
  }

  // ================= ĐIỂM DANH 7 NGÀY =================
  G.showCheckin = function (g) {
    const w = W(), day = g ? g.day : w.login.streak, cur = ((day - 1) % 7) + 1;
    $('ciSub').textContent = g ? 'Hôm nay là ngày ' + cur + '. Vào game mỗi ngày để nhận nhiều hơn!' : 'Đã nhận hôm nay. Quay lại ngày mai nhé!';
    $('ciList').innerHTML = ECO.LOGIN.map((x, k) => k + 1).reverse().map(d => {
      const x = ECO.LOGIN[d - 1], st = d < cur ? 'done' : d === cur ? 'now' : '';
      return `<div class="ci ${st}"><span class="cd">NGÀY ${d}</span><i class="cpile p${Math.min(4, Math.ceil(d / 2))}"></i><b>${fmt(x.chips)}</b><small><i class="goldI"></i>${x.gold}</small>${st === 'done' ? '<em>✓</em>' : ''}</div>`;
    }).join('');
    $('ciGo').textContent = g ? `NHẬN +${fmt(g.chips)} chip · +${g.gold} vàng` : 'ĐÓNG';
    $('ciGo').dataset.g = g ? 1 : '';
    $('checkin').hidden = false; S('open');
  };
  $('ciGo').onclick = () => { if ($('ciGo').dataset.g) { S('coin'); LP.buzz('mid'); FX.coins(225, 450, 30); } $('checkin').hidden = true; A.paintLobby(); };
  $('ciClose').onclick = () => { $('checkin').hidden = true; };
  $('lCheck').onclick = () => G.showCheckin(null);

  // ================= MINI-GAME ĐOÁN LÁ =================
  const GU = ECO.GUESS; let gbet = +LP.ls.get('lpGuBet') || GU.bets[0], gbusy = false, lastPick = null;
  function paintGuess() {
    const fr = ECO.guessFree(W(), A.today());
    $('guFree').textContent = fr ? `· ${fr} lượt miễn phí` : '';
    $('guBal').textContent = fmt(fr ? GU.freeBet : gbet);
    $('guBets').innerHTML = GU.bets.map(b => `<button class="${b === gbet ? 'on' : ''}" data-b="${b}">${fmt(b)}</button>`).join('');
    $('guBets').querySelectorAll('button').forEach(b => b.onclick = () => { if (gbusy) return; gbet = +b.dataset.b; LP.ls.set('lpGuBet', gbet); paintGuess(); S('tap'); });
    $('guLast').innerHTML = '<small>Lá vừa ra</small>' + (W().guess.last || []).slice(0, 8).map(c => c >= 52 ? '<i class="mc jk">★</i>' : mini(c)).join('');
    $('guAgain').disabled = !lastPick;
  }
  G.openGuess = function () { const bk = A.ART[W().eq.back]; $('guCard').querySelector('.gb').style.setProperty('--back', bk ? `url(${bk}) center/cover` : ''); $('guess').hidden = false; $('guCard').classList.remove('up'); $('guWin').textContent = '0'; $('guMsg').textContent = 'Chọn mức cược rồi đoán lá sắp lật'; paintGuess(); S('open'); };
  const oldClose = G.closeSlot; G.closeSlot = function () { oldClose(); if (!$('guess').hidden && !gbusy) $('guess').hidden = true; };
  $('guClose').onclick = () => { if (!gbusy) { $('guess').hidden = true; A.paintLobby(); } };
  async function play(k) {
    if (gbusy) return;
    const free = ECO.guessFree(W(), A.today()) > 0, r = ECO.guess(W(), A.today(), k, gbet, Math.random, free);
    if (typeof r === 'string') { LP.toast(r); return; }
    save(); gbusy = true; lastPick = k; const card = $('guCard');
    card.classList.remove('up'); $('guMsg').textContent = '...'; S('shuffle'); await A.wait(450);
    const rd = (r.card & 3) === 1 || (r.card & 3) === 2, rk = RK[r.card >> 2], su = SUIT[r.card & 3];
    card.querySelector('.gf').innerHTML = r.joker ? (A.ART['card-joker'] ? `<div class="jkimg" style="background-image:url(${A.ART['card-joker']})"></div>` : '<div class="jk">★<small>JOKER</small></div>')
      : `<div class="cface${rd ? ' red' : ''}"><span class="cix">${rk}<em>${su}</em></span><em class="cbig">${su}</em><span class="cix r">${rk}<em>${su}</em></span></div>`;
    card.classList.add('up'); S('flip'); await A.wait(500);
    if (r.hit) { FX.count($('guWin'), 0, r.win, 600, fmt); S(r.win >= r.bet * 10 ? 'bigwin' : 'win'); $('guMsg').innerHTML = `<b class="ok">Trúng! +${fmt(r.win)}</b>`; if (r.win >= r.bet * 10) { FX.confetti(40); FX.coins(225, 300, 30); } }
    else { $('guWin').textContent = '0'; S('lose', { gain: .4 }); $('guMsg').innerHTML = '<b class="no">Chưa trúng</b>' + (r.free ? ' (lượt miễn phí)' : ''); }
    gbusy = false; paintGuess();
  }
  document.querySelectorAll('.gpicks button').forEach(b => b.onclick = () => play(b.dataset.k));
  $('guAgain').onclick = () => lastPick && play(lastPick);

  // danh sách mini-game ở sảnh + nút 🎰 trong bàn mở bảng chọn
  const oldMini = document.querySelector('#ltabs [data-pg="Mini"]');
  function miniCards() {
    const ml = $('miniList'); if (!ml || !$('mSlot') || $('mGuess')) return;
    const fr = ECO.guessFree(W(), A.today());
    $('mSlot').insertAdjacentHTML('afterend', `<button class="mcard" id="mGuess"><div class="mimg guess"></div><div><b>Đoán lá LUMA</b><small>Đen/Đỏ ×1.9 · Át ×13 · Joker ×26 · ${fr} lượt miễn phí hôm nay</small></div></button>`);
    $('mGuess').onclick = () => G.openGuess();
  }
  oldMini.addEventListener('click', () => setTimeout(miniCards, 0));
  // bảng mini-game trong bàn: thả từ trên xuống, 2 huy hiệu tròn có tranh + số lượt miễn phí
  const drop = document.createElement('div'); drop.id = 'miniDrop';
  drop.innerHTML = `<div class="mdHead"><b>MINI-GAME</b><small>Chơi ngay trong bàn · vẫn xem được ván đang chơi</small>
      <button class="px" id="mdX" aria-label="Đóng"><svg class="li"><use href="#li-x"/></svg></button></div>
    <div class="mdGames"><button class="mdG" id="mdSlot"><span class="mdI" data-a="mini-slot"></span><em></em><b>Máy xèng</b></button>
      <button class="mdG" id="mdGuess"><span class="mdI" data-a="mini-guess"></span><em></em><b>Đoán lá</b></button></div>
    <label class="mdAuto"><input type="checkbox" class="sw" id="mdAuto"><span>Tự mở khi bạn bỏ bài</span></label>`;
  $('table').appendChild(drop);
  const closeDrop = () => drop.classList.remove('on'); G.closeMiniDrop = closeDrop;
  G.openMiniDrop = function () {
    if ($('table').hidden) return;
    const w = W(), fs = ECO.slotFree(w, A.today()), fg = ECO.guessFree(w, A.today());
    drop.querySelectorAll('.mdI').forEach(el => { const u = A.ART[el.dataset.a]; if (u) el.style.backgroundImage = `url(${u})`; });
    const [e1, e2] = drop.querySelectorAll('.mdG em'); e1.textContent = fs || ''; e1.hidden = !fs; e2.textContent = fg || ''; e2.hidden = !fg;
    $('mdAuto').checked = LP.ls.get('lpMiniAuto') === '1';
    $('chatP').classList.remove('on'); $('handsP').classList.remove('on');
    drop.classList.add('on'); S('open');
  };
  $('tSlot').onclick = e => { e.stopPropagation(); $('tSide').classList.remove('open'); drop.classList.contains('on') ? closeDrop() : G.openMiniDrop(); };
  $('mdX').onclick = e => { e.stopPropagation(); closeDrop(); S('tap'); };
  $('mdSlot').onclick = () => { closeDrop(); $('evSlot').click(); };
  $('mdGuess').onclick = () => { closeDrop(); G.openGuess(); };
  $('mdAuto').onchange = () => { LP.ls.set('lpMiniAuto', $('mdAuto').checked ? '1' : '0'); S('tap'); };
  drop.addEventListener('click', e => e.stopPropagation());
  $('table').addEventListener('click', closeDrop);
  G.miniAuto = () => LP.ls.get('lpMiniAuto') === '1';
  // nút quay lại trong mini-game: ở bàn thì về bảng chọn 2 mini-game, ở sảnh thì về sảnh
  ['slClose', 'guClose'].forEach(id => $(id).addEventListener('click', () => setTimeout(() => {
    if ($('slot').hidden && $('guess').hidden) G.openMiniDrop();
  }, 0)));
  const oc2 = G.closeSlot; G.closeSlot = function () { closeDrop(); oc2(); };

  // ================= TRONG BÀN: thứ hạng bài, cảm xúc, câu nói nhanh =================
  const HR = [['Thùng phá sảnh', [48, 44, 40, 36, 32]], ['Tứ quý', [48, 49, 50, 51, 44]], ['Cù lũ', [44, 45, 46, 40, 41]], ['Thùng', [49, 37, 25, 21, 9]], ['Sảnh', [36, 33, 30, 27, 24]],
    ['Sám cô', [32, 33, 34, 48, 21]], ['Thú (hai đôi)', [44, 45, 28, 29, 50]], ['Đôi', [40, 41, 51, 26, 13]], ['Mậu thầu', [48, 41, 34, 19, 8]]];
  $('handsL').innerHTML = HR.map(([n, cs], k) => `<div><b>${9 - k}. ${n}</b><span>${cs.map(c => mini(c)).join('')}</span></div>`).join('');
  $('tHands').onclick = e => { e.stopPropagation(); $('tSide').classList.remove('open'); $('chatP').classList.remove('on'); $('handsP').classList.toggle('on'); S('tap'); };
  const EMO = ['😀', '😂', '😎', '🤔', '😱', '😤', '😭', '🥳', '😴', '🤑', '😇', '🙄', '😡', '🤯', '😏', '👍', '👏', '🙏', '🔥', '💰', '🍀', '💪', '🫡', '🤝'];
  const TXT = ['Xin chào!', 'Bài đẹp!', 'Cảm ơn!', 'Chơi hay!', 'Quá may!', 'Nhanh tay lên!', 'Bluff à?', 'Cố lên!', 'Ối!', 'Tuyệt vời!', 'Bỏ bài hay đấy', 'Sát nút!', 'Rất tiếc!', 'Haha', 'Chúc may mắn!', 'Tạm biệt!'];
  let ctab = 'emo';
  const lumi = () => !!A.ART['emo-01'];
  const EMO_NEED = { hand: n => n + ' ván', won: n => fmt(n) + ' chip thắng', days: n => n + ' ngày' };
  function paintChat() {
    document.querySelectorAll('#chatP .ctabs button').forEach(b => b.classList.toggle('on', b.dataset.c === ctab));
    if (ctab === 'emo' && lumi()) {
      $('chatL').className = 'lumi';
      $('chatL').innerHTML = ECO.emotes(W()).map(e => `<button data-n="${e.n}" class="${e.open ? '' : 'lk'}"><img src="${A.ART['emo-' + String(e.n).padStart(2, '0')] || ''}" alt="">${e.open ? '' : `<small>🔒 ${EMO_NEED[e.track](e.need)}</small>`}</button>`).join('');
      $('chatL').querySelectorAll('button').forEach(b => b.onclick = e => {
        e.stopPropagation(); if (b.classList.contains('lk')) { LP.toast('Mở khóa khi đạt ' + b.querySelector('small').textContent.replace('🔒 ', '')); return; }
        $('chatP').classList.remove('on');
        if (G.mode === 'online' && G.sendChat) { G.sendChat('L:' + b.dataset.n); return; } // online: máy chủ phát lại cho cả bàn (bong bóng hiện ở mọi máy)
        say(A.HERO, 'L:' + b.dataset.n, true); botReply('L');
      });
      return;
    }
    $('chatL').className = ctab; $('chatL').innerHTML = (ctab === 'emo' ? EMO : TXT).map(x => `<button>${x}</button>`).join('');
    $('chatL').querySelectorAll('button').forEach(b => b.onclick = () => { $('chatP').classList.remove('on'); if (G.mode === 'online' && G.sendChat) { G.sendChat(b.textContent); return; } say(A.HERO, b.textContent, ctab === 'emo'); botReply(b.textContent); });
  }
  document.querySelectorAll('#chatP .ctabs button').forEach(b => b.onclick = e => { e.stopPropagation(); ctab = b.dataset.c; paintChat(); });
  $('tChat').onclick = e => { e.stopPropagation(); $('tSide').classList.remove('open'); $('handsP').classList.remove('on'); $('chatP').classList.toggle('on'); paintChat(); S('tap'); };
  $('table').addEventListener('click', e => { if (!e.target.closest('#chatP,#handsP,#tSide')) { $('chatP').classList.remove('on'); $('handsP').classList.remove('on'); } });
  G.seatSay = (i, t, e) => say(i, t, e);
  function say(i, text, emo, raw) {
    const s = $('seat' + i); if (!s || G.biIm && G.biIm(i)) return; const old = s.querySelector('.chat'); if (old) old.remove();
    const d = document.createElement('div'); if (raw) d.setAttribute('data-noi18n', ''); d.className = 'chat' + (emo ? ' emo' : '') + (G.pos[i][0] > 225 ? ' r' : '');
    if (/^L:\d+$/.test(text)) { d.classList.add('lumi'); d.innerHTML = `<img src="${A.ART['emo-' + text.slice(2).padStart(2, '0')]}" alt="">`; } else d.textContent = text;
    s.appendChild(d);
    S(emo ? 'tap' : 'tap'); setTimeout(() => d.remove(), 2800);
  }
  G.chatSay = say;
  G.sayAt = say;
  // người máy trả lời chat của người chơi theo độ nói của từng người (core/nguoi.js): đa số im, vài người đáp, gõ xong mới hiện
  const RPK = { 'Xin chào!': 'replyHi', 'Cảm ơn!': 'replyThanks', 'Chúc may mắn!': 'replyLuck', 'Bluff à?': 'replyBluff', 'Tạm biệt!': 'replyBye' };
  function botReply(t) {
    if (!G.T || !G.botSay) return;
    const alive = G.T.seats.map((s, i) => i).filter(i => i !== A.HERO && G.T.seats[i] && !G.T.seats[i].out && G.people[i] && G.people[i].ng);
    for (let k = alive.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [alive[k], alive[j]] = [alive[j], alive[k]]; }
    let n = 0, gap = 0;
    for (const i of alive) {
      if (n >= 2) break;
      const kind = t === 'L' ? 'replyAny' : (RPK[t] || 'replyAny');
      if (G.botSay(i, kind, gap)) { n++; gap += 1200 + Math.random() * 1800; }
    }
  }
  // A4: bot phản ứng cảm xúc, KHÔNG dùng lời (chỉ hình/biểu tượng), hiếm, mỗi bot nghỉ 12 giây giữa hai lần. Gọi từ app qua G.botReact.
  // l = số hình Lumi (1-24), e = biểu tượng thay thế khi chưa có bộ hình. Tắt khi "Giảm chuyển động" và ở bàn online.
  const RX = {
    shock: { p: .45, l: [6, 16, 22], e: ['😱', '😮', '🤯'] },      // bạn all-in / lên bài rất mạnh
    sweat: { p: .4, l: [16, 5, 12], e: ['😰', '🤔', '🙏'] },       // đang phải quyết trước cú all-in của bạn
    smug: { p: .3, l: [14, 4, 17], e: ['😏', '😎', '😜'] },        // bạn bỏ bài trước cú tố của bot
    win: { p: .3, l: [4, 10, 11, 20, 21], e: ['😎', '🤑', '🥳', '💪'] },
    lose: { p: .35, l: [7, 8, 22, 18], e: ['😭', '😤', '🤯', '😡'] },
    bluffed: { p: .3, l: [14, 8, 5], e: ['🙄', '😤', '🤔'] },       // bạn thắng pot lớn mà không ai thấy bài
    praise: { p: .35, l: [2, 23, 11], e: ['👏', '👍', '🙌'] }
  };
  const rxLast = {};
  G.botReact = function (kind, i) {
    const q = G.people[i], lv = q && q.ng ? [.25, 1, 1.6][q.ng.chat || 0] : 1; // người im lặng hiếm khi gửi biểu cảm
    const c = RX[kind]; if (!c || i === A.HERO || G.mode === 'online' || (window.LP && LP.P && LP.P.calm) || Math.random() > c.p * lv) return;
    const now = Date.now(); if (now - (rxLast[i] || 0) < 12000) return; rxLast[i] = now;
    const k = Math.floor(Math.random() * c.l.length);
    setTimeout(() => { if (!G.T || !$('seat' + i)) return; if (lumi()) say(i, 'L:' + c.l[k], true); else say(i, c.e[k], true); }, 500 + Math.random() * 900);
  };
  G.botEmote = (i, good) => G.botReact(good ? 'win' : 'lose', i);
})();
