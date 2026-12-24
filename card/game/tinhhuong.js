/* LUMA POKER — giao diện thử thách ngày "Tình huống" (lõi: core/tinhhuong.js).
 * Ô "Tình huống" ở sảnh (thay ô Sự kiện sắp có). Mỗi ngày 5 câu, một lượt; xong nhận Vàng theo điểm (tối đa 3/ngày).
 * Lưu trong ví: W.scen = { day, ans:[fold|call|raise,...], done, gold }.
 */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const A = G.api, SC = window.LP_SCEN, K = A.K, ECO = A.ECO, S = (n, o) => A.S(n, o), esc = A.esc;
  if (!SC || !$('scen')) return;
  const NAME = { fold: 'BỎ BÀI', call: 'THEO', raise: 'TỐ' }, ST = { preflop: 'TRƯỚC FLOP', flop: 'FLOP', turn: 'TURN', river: 'RIVER' };
  let day = '', set = null, W = null;

  function load() {
    W = A.W(); const t = A.today();
    if (!W.scen || W.scen.day !== t) W.scen = { day: t, ans: [], done: false, gold: 0 };
    if (day !== t || !set) { day = t; set = SC.make(t); }
    return W.scen;
  }
  const scoreOf = (st) => st.ans.map((a, i) => SC.grade(set.items[i], a).score);
  function tile() {
    const st = load(), t = $('evEventT'), b = $('evEvent'); if (!t) return;
    b.querySelector('b').textContent = 'Tình huống';
    t.textContent = st.done ? SC.total(scoreOf(st)) + '/' + SC.MAX : st.ans.length + '/5';
    b.classList.toggle('scDone', !!st.done);
  }
  const head = (st, idx) => `<div class="scHead"><h2>Tình huống hôm nay</h2><div class="scDots">${[0, 1, 2, 3, 4].map(i => {
    const a = st.ans[i], g = a ? SC.grade(set.items[i], a).score : -1;
    return `<i class="${i === idx ? 'now ' : ''}${g === 2 ? 'g2' : g === 1 ? 'g1' : g === 0 ? 'g0' : ''}"></i>`;
  }).join('')}</div><button class="ox" id="scX" aria-label="Đóng">✕</button></div>`;
  const cardsHTML = it => {
    const mk = (c, cls) => A.makeCard(c, cls, true).outerHTML;
    return `<div class="scBoard">${it.board.length ? it.board.map(c => mk(c, 'md')).join('') : '<span class="scNo">Chưa có lá chung</span>'}</div>
      <div class="scHole">${it.hole.map(c => mk(c, 'lg')).join('')}</div>` +
      (it.board.length >= 3 ? `<p class="scNow">Bạn đang có: <b>${esc(K.best5(it.hole.concat(it.board)).name)}</b></p>` : '');
  };
  function reason(it) {
    const e = Math.round(it.eq * 100), n = Math.round(it.need * 100);
    if (it.best === 'fold') return `Bạn chỉ thắng khoảng <b>${e}%</b> mà cần ít nhất <b>${n}%</b> để theo có lời. Bỏ bài là đúng.`;
    if (it.best === 'call') return `Thắng khoảng <b>${e}%</b> ≥ <b>${n}%</b> cần có: theo sẽ có lời về lâu dài.`;
    return `Thắng khoảng <b>${e}%</b>, hơn xa <b>${n}%</b> cần có: tố để người bài yếu hơn phải trả thêm.`;
  }
  function ask(st) {
    const i = st.ans.length, it = set.items[i], p = $('scen').querySelector('.scMain');
    p.innerHTML = head(st, i) + `<div class="scBody">
      <div class="scMeta"><b>${ST[it.street]}</b><span>${it.opp} đối thủ</span></div>
      ${cardsHTML(it)}
      <div class="scNums"><div><b>${it.pot}</b><small>POT (BB)</small></div><div><b>${it.toCall}</b><small>CẦN THEO (BB)</small></div></div>
      <div class="scAns"><button data-a="fold" class="f">BỎ BÀI</button><button data-a="call" class="c">THEO</button><button data-a="raise" class="r">TỐ</button></div>
      <p class="scHint">Đối thủ vừa cược ${it.toCall} BB. Bạn làm gì?</p></div>`;
    wire(); p.querySelectorAll('.scAns button').forEach(b => b.onclick = () => answer(st, b.dataset.a));
  }
  function answer(st, a) {
    const i = st.ans.length, it = set.items[i], g = SC.grade(it, a); st.ans.push(a); A.saveW();
    S(g.score === 2 ? 'win' : g.score === 1 ? 'chip' : 'fold'); if (g.score === 2) LP.buzz('light');
    const last = st.ans.length >= 5, p = $('scen').querySelector('.scMain');
    p.innerHTML = head(st, i) + `<div class="scBody"><div class="scRes s${g.score}"><i>${g.score === 2 ? '✓' : g.score === 1 ? '≈' : '✗'}</i><b>${g.score === 2 ? 'Chuẩn!' : g.score === 1 ? 'Chấp nhận được' : 'Chưa đúng'}</b></div>
      <p class="scBest">Nên: <b>${NAME[it.best]}</b>${g.score < 2 ? ` · bạn chọn <b>${NAME[a]}</b>` : ''}</p>
      <p class="scWhy">${reason(it)}</p>
      <div class="scBoard">${it.board.map(c => A.makeCard(c, 'md', true).outerHTML).join('')}</div>
      <div class="scHole">${it.hole.map(c => A.makeCard(c, 'lg', true).outerHTML).join('')}</div>
      <button class="gold scNext" id="scNext">${last ? 'XEM KẾT QUẢ' : 'CÂU TIẾP ›'}</button></div>`;
    wire(); $('scNext').onclick = () => { S('tap'); last ? finish(st) : ask(st); };
    tile();
  }
  function finish(st) {
    if (!st.done) {
      st.done = true; const tot = SC.total(scoreOf(st)); st.gold = SC.gold(tot);
      if (st.gold > 0) ECO.addChips(W, st.gold * ECO.GOLD_CHIPS);
      A.saveW(); if (st.gold > 0) { S('coin'); LP.buzz('mid'); A.paintLobby(); }
    }
    tile(); summary(st, true);
  }
  function summary(st, moi) {
    const tot = SC.total(scoreOf(st)), p = $('scen').querySelector('.scMain'), loi = denHan();
    p.innerHTML = head(st, -1) + `<div class="scBody"><div class="scScore"><b>${tot}</b><span>/${SC.MAX}</span></div>
      <div class="scGold${moi ? ' moi' : ''}">${st.gold > 0 ? `+${(st.gold * ECO.GOLD_CHIPS).toLocaleString()} <i class="chipI"></i>` : 'Chưa đủ 5 điểm để nhận Chip'}</div>
      <div class="scList">${set.items.map((it, i) => { const a = st.ans[i], g = SC.grade(it, a);
        return `<div class="r s${g.score}"><i>${g.score === 2 ? '✓' : g.score === 1 ? '≈' : '✗'}</i><span>${ST[it.street]}</span><em>${NAME[a]}${g.score < 2 ? ' → nên ' + NAME[it.best] : ''}</em><b>${Math.round(it.eq * 100)}%</b></div>`; }).join('')}</div>
      <p class="scHint">Mai có 5 tình huống mới. Mốc Chip: 5 điểm +3.000 · 7 điểm +6.000 · 9 điểm +9.000.</p>
      ${loi.length ? `<button class="gold scNext" id="scLuyen">LUYỆN LỖI CỦA BẠN</button><button class="scPhu" id="scNext">XONG</button>` : '<button class="gold scNext" id="scNext">XONG</button>'}</div>`;
    wire(); $('scNext').onclick = close; if (loi.length) $('scLuyen').onclick = () => { S('tap'); luyen(loi, 0); };
  }
  // ----- luyện lỗi của mình: tối đa 2 câu mỗi ngày từ ván đã đánh sai, không thưởng Vàng (core/luyen.js) -----
  const LY = window.LP_LUYEN, soLoi = () => { try { return JSON.parse(LP.ls.get('lpLoi') || '[]'); } catch (e) { return []; } }, NAME0 = a => a === 'check' ? 'XEM' : NAME[a];
  const denHan = () => LY.chon(soLoi(), A.today(), 2);
  function luyen(ds, i) {
    const it = ds[i], p = $('scen').querySelector('.scMain'), d = new Date(it.t), bb = x => (Math.round(x * 10) / 10).toLocaleString();
    const dau = `<div class="scHead"><h2>Luyện lỗi của bạn</h2><div class="scDots">${ds.map((x, k) => `<i class="${k === i ? 'now ' : ''}${x.kq != null ? 'g' + x.kq : ''}"></i>`).join('')}</div><button class="ox" id="scX" aria-label="Đóng">✕</button></div>`;
    p.innerHTML = dau + `<div class="scBody">
      <div class="scMeta"><b>${ST[it.street]}</b><span>${it.opp} đối thủ</span></div>
      <p class="scHint">Ván của bạn ngày ${d.getDate()}/${d.getMonth() + 1}</p>
      ${cardsHTML(it)}
      <div class="scNums"><div><b>${bb(it.pot)}</b><small>POT (BB)</small></div><div><b>${bb(it.toCall)}</b><small>CẦN THEO (BB)</small></div></div>
      <div class="scAns">${it.toCall > 0 ? '<button data-a="fold" class="f">BỎ BÀI</button><button data-a="call" class="c">THEO</button>' : '<button data-a="check" class="c">XEM</button>'}<button data-a="raise" class="r">TỐ</button></div></div>`;
    wire(); p.querySelectorAll('.scAns button').forEach(b => b.onclick = () => {
      const a = b.dataset.a, sc = LY.cham(it, a); it.kq = sc; LP.ls.set('lpLoi', JSON.stringify(LY.xong(soLoi(), it.id, sc, A.today()))); S(sc === 2 ? 'win' : sc === 1 ? 'chip' : 'fold');
      p.innerHTML = dau + `<div class="scBody"><div class="scRes s${sc}"><i>${sc === 2 ? '✓' : sc === 1 ? '≈' : '✗'}</i><b>${sc === 2 ? 'Chuẩn!' : sc === 1 ? 'Chấp nhận được' : 'Chưa đúng'}</b></div>
        <p class="scBest">Nên: <b>${NAME0(it.best)}</b></p><p class="scBest">Lần trước bạn chọn <b>${NAME0(it.did)}</b></p>
        <p class="scWhy">${esc(it.why)}</p>
        <div class="scBoard">${it.board.map(c => A.makeCard(c, 'md', true).outerHTML).join('')}</div><div class="scHole">${it.hole.map(c => A.makeCard(c, 'lg', true).outerHTML).join('')}</div>
        <button class="gold scNext" id="scNext">${i + 1 < ds.length ? 'CÂU TIẾP ›' : 'XONG'}</button></div>`;
      wire(); $('scNext').onclick = () => { S('tap'); i + 1 < ds.length ? luyen(ds, i + 1) : summary(load()); };
    });
  }
  function wire() { const x = $('scX'); if (x) x.onclick = () => { S('tap'); close(); }; }
  function close() { $('scen').hidden = true; A.paintLobby(); }
  function open() {
    const st = load(); S('open');
    if (!$('scen').querySelector('.scMain')) $('scen').querySelector('.obox').innerHTML = '<div class="scMain"></div>';
    $('scen').hidden = false;
    if (st.done || st.ans.length >= 5) { if (!st.done) finish(st); else summary(st); } else ask(st);
  }
  G.openScen = open;
  $('evEvent').onclick = open;
  tile();
  // ván cuối ngày: nhãn ô cập nhật khi mở lại sảnh
  const old = A.paintLobby; void old;
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tile(); });
})();
