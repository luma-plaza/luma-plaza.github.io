/* LUMA POKER — giao diện AI Tool (trước gọi là Thầy chỉ bài; Sếp 21/12 đổi tên).
 * Miễn phí 10 ván mỗi ngày, hết thì cần VIP (core/aitool.js). Bài học luôn miễn phí.
 * Tới lượt: thẻ nhỏ góc phải dưới ("NÊN THEO · thắng 61% · cần 14%"), nút nên bấm có viền vàng mảnh.
 * Hết ván: thẻ đổi thành điểm sao, chạm xem lại từng quyết định. Bảng chi tiết có 3 thẻ: Lượt này, Ván vừa rồi, Bài học.
 * Thầy chỉ dùng Table.view của ghế người chơi (LP_COACH không bao giờ thấy bài úp của bot).
 * Sổ tay đối thủ (lpBook): Thầy tự học cử chỉ và lối chơi từng bot qua hành động ai cũng thấy và bài đã lật ở showdown.
 */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const A = G.api, K = A.K, TB = window.LP_TABLE, CO = window.LP_COACH, HERO = A.HERO, fmt = A.fmt, S = (n, o) => A.S(n, o), esc = A.esc;
  const on = () => LP.ls.get('lpCoach') !== '0'; // mặc định bật
  // ---------- lượt miễn phí / VIP ----------
  const AI = window.LP_AITOOL;
  let ai = {}; try { ai = JSON.parse(LP.ls.get('lpAi') || '{}') || {}; } catch (e) {}
  const saveAi = () => { try { LP.ls.set('lpAi', JSON.stringify(ai)); } catch (e) {} };
  let handId = null;
  const usedHere = () => handId != null && ai.last === handId;     // ván này đã dùng AI
  const allowed = () => AI.canUse(ai, Date.now(), handId);
  const quota = () => AI.isVip(ai, Date.now()) ? `<b class="vip">VIP</b> còn ${AI.vipLeftText(ai, Date.now())}` : `Miễn phí hôm nay: <b>${AI.freeLeft(ai, Date.now())}/${AI.FREE_PER_DAY}</b> ván`;
  // Vàng do phần ví làm: G.gold = { have(): số vàng, spend(n, lý do): true nếu trừ được }. Chưa có thì báo sắp có.
  // Trừ Vàng và cộng hạn VIP; dùng chung cho bảng AI Tool và Shop Card. Trả về null nếu xong, chuỗi lỗi nếu chưa mua được.
  async function muaVip(p) {
    const srv = G.srvWallet && G.srvWallet.on() ? await G.srvWallet.op('vip', { id: p.id }) : null;
    if (srv && !srv.offline) { if (!srv.ok) return srv.err || ('Cần ' + p.gold + ' vàng cho VIP ' + p.label); }
    else if (!G.gold || typeof G.gold.spend !== 'function') return 'Vàng sắp có: chưa mua VIP được.';
    else if (!G.gold.spend(p.gold, 'AI Tool VIP ' + p.label)) return 'Cần ' + p.gold + ' vàng cho VIP ' + p.label;
    AI.buy(ai, Date.now(), p.id); saveAi(); paint(); if (G.L && !$('actions').classList.contains('off')) G.onHeroTurn(G.L);
    return null;
  }
  G.aiTool = { mua: muaVip, con: () => AI.vipLeftText(ai, Date.now()) };
  async function buyVip(id) {
    const p = AI.PLANS.find(x => x.id === id); if (!p) return;
    const have = G.gold && G.gold.have ? G.gold.have() : 0;
    if (have >= p.gold && !await LumaConfirm.ask({ kicker: 'AI TOOL VIP', title: 'VIP ' + p.label, lines: ['Dùng AI Tool không giới hạn số ván.'], cost: p.gold, gold: have, okText: 'MUA' })) return;   // thiếu Vàng thì đi tiếp để báo thiếu
    const e = await muaVip(p);
    if (e) { if (G.needGold) G.needGold(e); else LP.toast(e); return; }
    S('coin'); LP.toast('Đã mở VIP AI Tool ' + p.label + '.'); tab = 'now'; paint();
  }
  let adv = null, steps = [], tells = [], last = null, tab = 'now';
  let book = {}; try { book = JSON.parse(LP.ls.get('lpBook') || '{}') || {}; } catch (e) {}
  const hv = () => G.heroView ? G.heroView() : TB.view(G.T, HERO); // bàn online: view máy chủ gửi cho ghế mình
  const keyOf = i => { const s = G.T.seats[i]; return s ? s.id : null; };
  const card = c => `<span class="cc${(c & 3) === 1 || (c & 3) === 2 ? ' red' : ''}">${K.name(c).replace('T', '10')}</span>`;
  // [[thuật ngữ]] → chữ chạm được
  const rich = t => esc(t).replace(/\[\[(.+?)\]\]/g, (_, k) => `<u data-t="${k}">${k}</u>`);
  const VERB = { fold: 'BỎ BÀI', check: 'XEM', call: 'THEO', raise: 'TỐ' };
  const BTN = { fold: 'aFold', check: 'aCall', call: 'aCall', raise: 'aRaise' };

  function clearHint() { ['aFold', 'aCall', 'aRaise'].forEach(id => $(id).classList.remove('coachHint')); G.coachTo = 0; }
  function showChip(html, cls) { const c = $('coach'); c.className = cls || ''; c.innerHTML = html; c.hidden = false; }
  function hideChip() { $('coach').hidden = true; }

  function ask(L, it) {
    const v = hv(); if (!v.legal) return null;
    // cử chỉ ván này của người còn trong bài, đọc theo những gì Thầy đã học
    const tl = tells.filter(t => v.players[t.seat] && !v.players[t.seat].folded).slice(-2).map(t => CO.readTell(book, t.key, t.text));
    // lối chơi của người đang tố (người có cược cao nhất)
    const notes = [];
    if (L.toCall > 0) v.players.forEach((p, i) => { if (p && i !== HERO && !p.folded && p.bet === v.highBet && notes.length < 1) { const n = CO.styleNote(CO.style(book, p.id)); if (n) notes.push(n); } });
    return CO.advise(v, { iters: it || 900, tells: tl, notes });
  }
  G.onHandStart = () => { handId = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); steps = []; tells = []; adv = null; clearHint(); if (!$('coach').classList.contains('rev')) hideChip(); }; // thẻ chấm điểm ván trước giữ tới lượt kế của mình
  G.onTell = (i, p, t) => { tells.push({ seat: i, key: keyOf(i), text: t.text }); };
  G.onHeroTurn = L => {
    if (!on()) return;
    if (!allowed()) { showChip(`<i aria-label="AI Tool"><svg class="li"><use href="#li-ai"/></svg></i><b>HẾT LƯỢT</b><small>Hết ${AI.FREE_PER_DAY} ván miễn phí hôm nay · Mua VIP ›</small>`, 'lock'); return; }
    // tính sau một nhịp để nút bấm hiện ra trước
    setTimeout(() => {
      if (G.L !== L || $('actions').classList.contains('off')) return;
      adv = ask(L); if (!adv) return;
      if (!usedHere()) { if (!AI.use(ai, Date.now(), handId)) { adv = null; return; } saveAi(); }
      const b = adv.best;
      showChip(`<i aria-label="AI Tool"><svg class="li"><use href="#li-ai"/></svg></i><b>NÊN ${VERB[b]}</b><small>${adv.street === 'preflop' ? 'Bài ' + Math.max(0, adv.chen) + '/20 · ' + adv.pos.name : 'Thắng ' + Math.round(adv.eqA * 100) + '%' + (adv.toCall ? ' · cần ' + Math.round(adv.need * 100) + '%' : '')}</small>`, 'b-' + b);
      $(BTN[b]).classList.add('coachHint');
      if (b === 'raise' && adv.to) G.coachTo = adv.to;
      if ($('coachP').classList.contains('on')) paint();
    }, 30);
  };
  G.onHeroAct = (a, L) => {
    clearHint();
    if (tab === 'now') close(); else G.holdTurn = false;
    if (!on()) { const ng = ask(L, 400); adv = null; if (ng) steps.push({ adv: ng, action: { type: a.type, to: a.to } }); return; }   // AI tắt: chỉ âm thầm nhớ chỗ sai cho mục Luyện lỗi, không hiện gì
    const ad = adv && adv.toCall === L.toCall && adv.pot === L.pot ? adv : ask(L); // hành động đặt trước: tính lúc này
    adv = null;
    if (ad) steps.push({ adv: ad, action: { type: a.type, to: a.to } });
    hideChip();
  };
  // ghi sổ tay: chỉ hành động công khai + bài đã lật (lấy qua Table.view của mình)
  function learn() {
    const H = G.T.hand, v = hv(), seats = [], acts = [], shown = {};
    v.players.forEach((p, i) => { seats.push(p && i !== HERO && H.p[i] && p.bot !== false ? { key: p.id, name: p.name } : null); if (p && i !== HERO && p.cards) shown[i] = p.cards; });
    let st = 'preflop'; H.events.forEach(e => { if (e.t === 'street') st = e.street; if (e.t === 'act') acts.push({ seat: e.seat, kind: e.kind, street: st }); });
    CO.noteHand(book, { seats, acts, tells: tells.map(t => ({ seat: t.seat, text: t.text })), shown, board: v.board });
    // mỗi bot ngồi vào bàn là một người mới (id riêng): sổ tay chỉ giữ 40 người gặp gần nhất
    const now = Date.now(); seats.forEach(x => { if (x && book[x.key]) book[x.key].at = now; });
    const ks = Object.keys(book); if (ks.length > 40) ks.sort((a, b) => (book[a].at || 0) - (book[b].at || 0)).slice(0, ks.length - 40).forEach(k => delete book[k]);
    try { LP.ls.set('lpBook', JSON.stringify(book)); } catch (e) {}
  }
  // quyết định sai của ván này vào sổ Luyện lỗi (core/luyen.js), hỏi lại ở Tình huống
  function luuLoi() {
    try {
      const LY = window.LP_LUYEN; let ds = JSON.parse(LP.ls.get('lpLoi') || '[]'); const n0 = ds.length;
      steps.forEach(st => { const g = CO.grade(st.adv, st.action); if (g.level === 'sai') ds = LY.them(ds, LY.tuBuoc(st.adv, st.action, g, Date.now())); });
      if (ds.length !== n0 || steps.length) LP.ls.set('lpLoi', JSON.stringify(ds));
    } catch (e) {}
  }
  // điểm Thầy vào lịch sử ván (lpHist do app.js ghi ngay trước)
  function saveScore(r) {
    if (G.mode === 'online') return; // bàn online không ghi lpHist
    try {
      const h = JSON.parse(LP.ls.get('lpHist') || '[]');
      if (!h[0] || Date.now() - h[0].t > 5000) return;
      h[0].coach = { s: r.stars, e: r.worst && r.worst.level === 'sai' ? r.worst.text : '', c: r.items.map(x => [x.level, x.text, x.tip]) };
      LP.ls.set('lpHist', JSON.stringify(h));
    } catch (e) {}
  }
  G.onHandEnd = () => {
    G.lastReview = null;
    if (G.T.hand && G.T.hand.p[HERO]) learn();
    luuLoi();
    if (!on() || !steps.length || !usedHere()) return; // chỉ chấm ván đã dùng AI
    const H = G.T.hand, me = H.p[HERO], net = (H.result.won[HERO] || 0) - me.total;
    let wn = '', wh = '';
    if (H.result.showdown && net <= 0) { // bài đã lật ở showdown: ai cũng thấy
      let best = -1, who = -1; Object.keys(H.hole).forEach(i => { if (H.p[i] && !H.p[i].folded) { const sc = K.evaluate(H.hole[i].concat(H.board)); if (sc > best) { best = sc; who = +i; } } });
      if (who >= 0 && who !== HERO) { wn = G.T.seats[who].name; wh = K.describe(best); }
    }
    last = CO.review(steps, { net, folded: me.folded, winnerName: wn, winnerHand: wh });
    last.hole = H.hole[HERO].slice(); last.board = H.board.slice(); last.net = net;
    G.lastReview = last;
    // thống kê lỗi hay mắc (chỉ ván có dùng AI Tool): hồ sơ hiện top lỗi
    try {
      const w = A.W(), P = (w.prof = w.prof || {}), C = (P.coach = Object.assign({ n: 0, good: 0, err: {} }, P.coach || {}));
      steps.forEach(st => {
        const g = CO.grade(st.adv, st.action), t = st.action.type, best = st.adv.best; C.n++;
        if (g.level === 'tot') { C.good++; return; }
        if (g.level !== 'sai') return;
        const k = t === 'fold' ? 'fold' : t === 'call' ? (best === 'raise' ? 'pass' : 'call') : t === 'check' ? 'pass' : 'raise';
        C.err[k] = (C.err[k] || 0) + 1;
      });
      A.saveW();
    } catch (e) {}
    saveScore(last);
    const st = '★★★'.slice(0, last.stars) + '<em>' + '★★★'.slice(last.stars) + '</em>';
    showChip(`<i>AI CHẤM</i><b class="stars">${st}</b><small>${last.worst && last.worst.level === 'sai' ? 'Có lỗi lớn ›' : 'Xem lại ván ›'}</small>`, 'rev' + (last.worst && last.worst.level === 'sai' ? ' bad' : ''));
    if ($('coachP').classList.contains('on')) { tab = 'rev'; paint(); }
  };

  // ---------- bảng chi tiết ----------
  function paintNow() {
    if (!adv) return `<p class="cEmpty">${on() ? 'Khi tới lượt bạn, AI Tool sẽ tính tỉ lệ thắng, mức cần để theo và gợi ý nên làm gì.' : 'AI Tool đang tắt. Bật ở dưới để nhận gợi ý mỗi lượt.'}</p>`;
    const a = adv, pre = a.street === 'preflop';
    const stat = (k, v, s) => `<div class="cStat"><small>${k}</small><b>${v}</b>${s ? `<em>${s}</em>` : ''}</div>`;
    let h = `<div class="cHead b-${a.best}"><span>AI khuyên</span><b>${VERB[a.best]}${a.best === 'raise' && a.to ? ' <small>tới ' + fmt(a.to) + '</small>' : ''}</b></div>`;
    h += '<div class="cStats">' + stat('Tỉ lệ thắng', Math.round(a.eqA * 100) + '%', a.toCall && Math.abs(a.eq - a.eqA) > .02 ? 'bài ngẫu nhiên: ' + Math.round(a.eq * 100) + '%' : 'trước ' + a.opp + ' người')
      + (a.toCall ? stat('Cần để theo', Math.round(a.need * 100) + '%', fmt(a.toCall) + ' / ' + fmt(a.pot + a.toCall)) : stat('Theo', 'Miễn phí', 'được xem'))
      + (pre ? stat('Điểm bài', Math.max(0, a.chen) + '/20', a.pos.name) : stat('Lá ăn', a.outs.n || '–', a.outs.n ? '≈ ' + Math.min(99, a.outs.n * 2) + '% lá kế' : 'chưa có')) + '</div>';
    if (!pre && a.toCall) {
      const w = Math.round(a.eqA * 100), n = Math.round(a.need * 100);
      h += `<div class="cBar"><i style="width:${w}%"></i><s style="left:${n}%"></s></div><p class="cBarT">Vạch trắng là mức cần. Thanh vàng vượt vạch thì theo có lời.</p>`;
    }
    if (a.outs && a.outs.list.length) h += '<div class="cOuts">' + a.outs.list.map(x => `<span><b>${x.name}</b>${x.ranks.length <= 4 ? 'lá ' + x.ranks.join(', ') : x.outs + ' lá'}</span>`).join('') + '</div>';
    h += '<ul class="cWhy">' + a.why.map(t => `<li>${rich(t)}</li>`).join('') + '</ul>';
    return h;
  }
  function paintRev() {
    if (!last) return '<p class="cEmpty">Chơi xong một ván có dùng AI Tool (ít nhất một lượt của bạn) để AI chấm.</p>';
    const r = last;
    let h = `<div class="cRevTop"><span>${r.hole.map(card).join('')}</span><span class="cBoard">${r.board.map(card).join('')}</span><b class="${r.net > 0 ? 'up' : r.net < 0 ? 'dn' : ''}">${r.net > 0 ? '+' : ''}${fmt(r.net)}</b></div>`;
    h += `<p class="cSum">${esc(r.summary)}</p>`;
    h += '<ol class="cSteps">' + r.items.map(it => `<li class="lv-${it.level}"><small>${it.street}</small><b>${esc(it.text)}</b><span>${esc(it.tip)}</span>${it === r.worst && it.level === 'sai' ? `<details><summary>Vì sao?</summary>${it.why.map(t => `<p>${rich(t)}</p>`).join('')}</details>` : ''}</li>`).join('') + '</ol>';
    return h;
  }
  function paintVip(locked) {
    const now = Date.now(), vip = AI.isVip(ai, now); locked = locked || (!vip && !AI.freeLeft(ai, now));
    let h = `<div class="cVip"><div class="cVipT"><b>AI TOOL VIP</b><small>${locked ? `Bạn đã dùng hết ${AI.FREE_PER_DAY} ván miễn phí hôm nay.` : vip ? 'VIP đang bật: dùng AI Tool không giới hạn.' : `Mỗi ngày dùng miễn phí ${AI.FREE_PER_DAY} ván.`}</small></div>`;
    h += '<ul class="cVipL"><li>Gợi ý mỗi lượt: tỉ lệ thắng, mức cần để theo, nên làm gì</li><li>Chấm điểm từng quyết định sau ván</li><li>Sổ tay đối thủ: lối chơi, dấu hiệu từng người</li><li>Không giới hạn số ván</li></ul>';
    h += '<div class="cPlans">' + AI.PLANS.map(p => `<button data-vip="${p.id}"><span>${p.label}</span><b><i class="gold"></i>${p.gold} vàng</b></button>`).join('') + '</div>';
    h += `<p class="cNote">${vip ? 'Mua thêm thì cộng dồn vào hạn VIP đang còn.' : `Lượt miễn phí đầy lại mỗi ngày (${AI.FREE_PER_DAY} ván). Bài học luôn miễn phí.`}</p></div>`;
    return h;
  }
  function paintLearn() {
    return '<div class="cLessons">' + CO.LESSONS.map(l => `<details><summary>${esc(l.title)}</summary><p>${esc(l.body)}</p></details>`).join('') + '</div>'
      + '<h5>Thuật ngữ</h5><div class="cTerms">' + Object.keys(CO.TERMS).filter(k => k !== '%' && k !== 'cần').map(k => `<u data-t="${k}">${k}</u>`).join('') + '</div>';
  }
  function paintOpp() {
    const v = hv(), rows = [];
    v.players.forEach((p, i) => {
      if (!p || i === HERO || p.out) return;
      const b = book[p.id], st = CO.style(book, p.id);
      const tl = b ? Object.keys(b.tells).map(t => CO.readTell(book, p.id, t)) : [];
      const MEAN = { strong: ['mạnh', 'up'], bluff: ['hay tố lừa', 'dn'], mixed: ['không chắc', ''], unknown: ['chưa rõ', ''] };
      rows.push(`<div class="cOpp"><b>${esc(p.name)}</b><small>${b ? b.hands + ' ván' : 'mới gặp'}</small>
        <p>${st ? esc(st.say.replace(p.name + ' ', '')) : b ? 'Cần thêm ' + Math.max(1, 8 - b.hands) + ' ván để biết lối chơi.' : 'Chưa chơi ván nào với người này.'}</p>
        ${tl.map(t => `<span class="cTell ${MEAN[t.means][1]}">(${esc(t.text)}) <em>${MEAN[t.means][0]}</em> · thấy ${t.seen} lần, lật bài ${t.n}</span>`).join('')}</div>`);
    });
    return '<p class="cNote">AI chỉ ghi những gì ai cũng thấy: ai theo, ai tố, nghĩ lâu hay bấm nhanh, emoji, và bài đã lật lúc so bài.</p>' + (rows.join('') || '<p class="cEmpty">Bàn chưa có ai.</p>');
  }
  function paint() {
    document.querySelectorAll('#coachP .ctabs [data-k]').forEach(b => b.classList.toggle('on', b.dataset.k === tab));
    const locked = tab !== 'learn' && tab !== 'vip' && !allowed() && !usedHere();
    $('coachL').innerHTML = (tab === 'vip' || locked ? paintVip(locked) : tab === 'now' ? paintNow() : tab === 'rev' ? paintRev() : tab === 'opp' ? paintOpp() : paintLearn());
    $('coachQ').innerHTML = quota();
    $('coachL').scrollTop = 0; $('coachTerm').classList.remove('on');
    $('coachOn').checked = on();
  }
  function open(t) {
    tab = t || (adv ? 'now' : last && usedHere() ? 'rev' : !allowed() ? 'vip' : last ? 'rev' : 'learn');
    $('chatP').classList.remove('on'); $('handsP').classList.remove('on'); $('tSide').classList.remove('open');
    paint(); $('coachP').classList.add('on'); G.holdTurn = true; S('open');
  }
  G.openCoach = open;
  function close() { $('coachP').classList.remove('on'); G.holdTurn = false; }
  $('coach').onclick = e => { e.stopPropagation(); const c = $('coach').classList; $('coachP').classList.contains('on') ? close() : open(c.contains('lock') ? 'vip' : c.contains('rev') ? 'rev' : 'now'); S('tap'); };
  $('tCoach').onclick = e => { e.stopPropagation(); $('coachP').classList.contains('on') ? close() : open(); };
  $('coachX').onclick = e => { e.stopPropagation(); close(); S('tap'); };
  document.querySelectorAll('#coachP .ctabs [data-k]').forEach(b => b.onclick = e => { e.stopPropagation(); tab = b.dataset.k; paint(); S('tap'); });
  $('coachP').addEventListener('click', e => {
    e.stopPropagation();
    const bv = e.target.closest('[data-vip]'); if (bv) { buyVip(bv.dataset.vip); return; }
    const u = e.target.closest('u[data-t]'); const T = $('coachTerm');
    if (!u) { T.classList.remove('on'); return; }
    const k = u.dataset.t, d = CO.term(k) || CO.term(k.toLowerCase());
    if (!d) return;
    T.innerHTML = `<b>${esc(/%$/.test(k) ? 'Tỉ lệ ' + k : k)}</b>${esc(d)}`; T.classList.add('on'); S('tap');
  });
  $('coachOn').onchange = () => {
    LP.ls.set('lpCoach', $('coachOn').checked ? '1' : '0'); S('tap');
    if (!on()) { clearHint(); hideChip(); adv = null; } else if (G.L && !$('actions').classList.contains('off')) G.onHeroTurn(G.L);
    paint(); $('tCoach').classList.toggle('off', !on());
  };
  $('tCoach').classList.toggle('off', !on());
  $('table').addEventListener('click', e => { if (!e.target.closest('#coachP,#coach,#tSide')) close(); });
})();
