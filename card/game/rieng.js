/* LUMA CARD — phần sảnh riêng của Card (docs/KE-HOACH-TACH-APP.md): trang Nhiệm vụ, điểm danh 7 ngày, chấm báo có thưởng.
 * Luật và mức thưởng: core/economy.js (quests, claim, login), thưởng chỉ có Chip. Tệp này chỉ vẽ và gọi.
 * Mỗi lần vào sảnh tối đa một bảng tự bật (G.luotSanh): tổng kết rank tuần được ưu tiên, sau đó mới tới điểm danh. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), A = G.api, ECO = A.ECO, W = () => A.W(), fmt = A.fmt, S = (n, o) => A.S(n, o);
  const chip = n => `<i class="chipI"></i>${fmt(n)}`;

  // ---------- nhiệm vụ ----------
  // mọi việc dưới dạng phẳng: {kind, id, label, n, prog, chips, claimed}
  function viec() {
    const q = ECO.quests(W(), A.today()), gan = kind => x => Object.assign({ kind }, x);
    return { main: q.main ? [gan('main')(q.main)] : [], daily: q.daily.map(gan('daily')), side: q.side.map(gan('side')), buoc: q.main };
  }
  const tatCa = () => { const v = viec(); return v.main.concat(v.daily, v.side); };
  const xong = x => !x.claimed && x.prog >= x.n;
  G.nvReady = () => tatCa().filter(xong).length;

  function hang(x) {
    const p = Math.min(x.prog, x.n);
    return `<div class="nvH${x.claimed ? ' roi' : xong(x) ? ' co' : ''}"><div class="nvT"><b>${x.label}</b><div class="nvB"><i style="width:${p / x.n * 100}%"></i></div></div>
      <div class="nvP"><span data-noi18n>${chip(x.chips)}</span>${x.claimed ? '<em>Đã nhận</em>' : xong(x) ? `<button type="button" data-k="${x.kind}" data-id="${x.id}">Nhận</button>` : `<em data-noi18n>${p.toLocaleString()}/${x.n.toLocaleString()}</em>`}</div></div>`;
  }
  function ve() {
    const v = viec(), cho = tatCa().filter(xong), sum = cho.reduce((a, x) => a + x.chips, 0);
    $('nvBox').innerHTML = (cho.length > 1 ? `<div class="nvAll"><button type="button" class="gold" id="nvAll">Nhận tất cả +${fmt(sum)}<i class="chipI"></i></button></div>` : '') +
      (v.buoc ? `<h3>Từng bước <small data-noi18n>${v.buoc.step}/${v.buoc.of}</small></h3>${v.main.map(hang).join('')}` : '') +
      `<h3>Hôm nay</h3>${v.daily.map(hang).join('')}<h3>Thành tích</h3>${v.side.sort((a, b) => xong(b) - xong(a) || (a.claimed ? 1 : 0) - (b.claimed ? 1 : 0)).map(hang).join('')}`;
    $('nvBox').querySelectorAll('[data-k]').forEach(b => b.onclick = () => nhan([{ kind: b.dataset.k, id: b.dataset.id }]));
    if ($('nvAll')) $('nvAll').onclick = () => nhan(cho);
  }
  function nhan(ds) {
    const c = ds.reduce((a, x) => { const r = ECO.claim(W(), A.today(), x.kind, x.id); return a + (r ? r.chips : 0); }, 0); if (!c) return ve();
    A.saveW(); S('coin'); LP.buzz('mid'); if (window.FX && FX.coins) FX.coins(225, 450, 20);
    LP.toast(`Nhận ${fmt(c)} chip`); A.paintLobby(); if (G.reskin) G.reskin(); ve();
  }
  G.paintQuest = ve;

  // xong việc ngay trong bàn: app.js gọi doneQuests() trước và questPop(trước) sau khi ghi ván
  const ma = x => x.kind + x.id;
  G.doneQuests = () => { const m = {}; tatCa().filter(xong).forEach(x => { m[ma(x)] = 1; }); return m; };
  G.questPop = truoc => {
    const moi = tatCa().filter(x => xong(x) && !truoc[ma(x)]); if (!moi.length) return; S('levelup');
    LP.toast(moi.length > 1 ? `Xong ${moi.length} nhiệm vụ. Nhận thưởng ở Nhiệm vụ.` : `Xong nhiệm vụ: ${LpT(moi[0].label)}`, 3200);
  };

  // ---------- điểm danh 7 ngày ----------
  const chuaNhan = () => W().login.day !== A.today();
  // chuỗi ngày nếu nhận hôm nay: hỏi thẳng luật trên một bản sao
  const chuoi = () => chuaNhan() ? ECO.login(JSON.parse(JSON.stringify(W())), A.today()).day : W().login.streak;
  G.showCheckin = () => {
    const cho = chuaNhan(), d = (chuoi() - 1) % 7 + 1, qua = ECO.LOGIN[d - 1].chips;
    $('ciSub').textContent = cho ? 'Vào game mỗi ngày để nhận nhiều hơn.' : 'Đã nhận hôm nay. Quay lại ngày mai nhé!';
    $('ciList').innerHTML = ECO.LOGIN.map((x, k) => { const n = k + 1, st = n < d || n === d && !cho ? 'done' : n === d ? 'now' : '';
      return `<div class="ci ${st}"><span class="cd">Ngày ${n}</span><i class="cpile p${Math.min(4, Math.ceil(n / 2))}"></i><b data-noi18n>${fmt(x.chips)}</b>${st === 'done' ? '<em aria-label="Đã nhận">✓</em>' : ''}</div>`; }).join('');
    $('ciGo').hidden = !cho; $('ciGo').textContent = `Nhận ${fmt(qua)} chip`;
    $('checkin').hidden = false; S('open');
  };
  $('ciGo').onclick = () => {
    const g = ECO.login(W(), A.today()); $('checkin').hidden = true; if (!g) return;
    A.saveW(); S('coin'); LP.buzz('mid'); if (window.FX && FX.coins) FX.coins(225, 450, 30); A.paintLobby();
  };
  $('ciClose').onclick = () => { $('checkin').hidden = true; S('tap'); };

  // ---------- sảnh ----------
  let vao = 0;
  const banViec = () => document.querySelector('#stage .panel,.modal.on,.ov:not([hidden]),.cfm,.lgT') || !$('buyin').hidden || !$('slot').hidden;
  // Chip thưởng chưa nhận từ hồi Card còn chung nhiệm vụ với Plaza (kit/quests.js cất ở lpQuests.cc): trả đúng một lần
  function traNo() {
    if (window.LumaXem) return;
    try {
      const q = JSON.parse(localStorage.getItem('lpQuests') || 'null'), c = q && Math.floor(+q.cc) || 0; if (c <= 0) return;
      delete q.cc; localStorage.setItem('lpQuests', JSON.stringify(q)); W().chips += c; A.saveW(); LP.toast(`Nhận ${fmt(c)} chip`); A.paintLobby();
    } catch (e) {}
  }
  const cu = G.onLobby;
  G.onLobby = () => {
    if (cu) cu();
    const n = G.nvReady(), nut = document.querySelector('#ltabs [data-pg="Quest"]');
    G.questReady = n > 0; nut.classList.toggle('dot', n > 0);
    $('evCheckT').textContent = chuaNhan() ? 'Nhận quà' : 'Đã nhận'; $('evCheck').classList.toggle('ready', chuaNhan());
    if ($('lobby').hidden) { vao = 0; return; }
    if (!vao) { vao = Date.now(); traNo(); }
    // người đã chơi ít nhất một ván mới tự hiện, để người mới vào thẳng bàn học
    if (chuaNhan() && !G.luotSanh && Date.now() - Math.max(vao, G.vaoSanh || 0) > 2500 && (W().stats.hand || 0) > 0 && !window.LumaXem && !banViec()) { G.luotSanh = 1; G.showCheckin(); }
  };
})();
