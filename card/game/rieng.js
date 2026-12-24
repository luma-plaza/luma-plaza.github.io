/* LUMA CARD — phần sảnh riêng của Card (docs/KE-HOACH-TACH-APP.md): trang Nhiệm vụ, điểm danh 7 ngày, chấm báo có thưởng.
 * Luật và mức thưởng: core/tientrinh.js, core/economy.js (login), thưởng chỉ có Chip. Tệp này chỉ vẽ và gọi.
 * Mỗi lần vào sảnh tối đa một bảng tự bật (G.luotSanh): tổng kết rank tuần được ưu tiên, sau đó mới tới điểm danh. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), A = G.api, ECO = A.ECO, W = () => A.W(), fmt = A.fmt, S = (n, o) => A.S(n, o);
  const chip = n => `<i class="chipI"></i>${fmt(n)}`;

  // ---------- nhiệm vụ, thành tích, cấp (luật: core/tientrinh.js) ----------
  const TT = LP_TIENTRINH, homNay = () => A.today(), tuan = () => LP_RANK.week(Date.now());
  // số liệu nằm ngoài ví
  function ngoai() {
    const w = W(), d = G.friends && G.friends.me(), n = d && d.friends ? d.friends.length : 0; if (n > (w.banMax || 0)) w.banMax = n;
    const st = G.rank ? G.rank.st() : {}; return { hoc: LP.ls.get('lpPokerTut') === '1' ? 1 : 0, ban: w.banMax || 0, bac: Math.min(st.best || 20, st.r || 20) };
  }
  const viec = () => TT.xem(W(), homNay(), tuan(), ngoai()), tatCa = () => TT.phang(viec());
  const xong = x => !x.claimed && x.prog >= x.n;
  G.nvReady = () => tatCa().filter(xong).length;
  G.capCua = () => TT.capCua(W());
  G.nvTich = () => viec().tich;

  const LOAI = { title: 'Danh hiệu', card: 'Thẻ tên', frame: 'Khung ảnh' };
  const moRa = x => { const it = x.mo && ECO.item(x.mo); return it ? `<small class="nvMo"><span>${LOAI[it.slot]}</span> · <span>${it.name}</span></small>` : ''; };
  function hang(x) {
    const p = Math.min(x.prog, x.n);
    return `<div class="nvH${x.claimed ? ' roi' : xong(x) ? ' co' : ''}"><div class="nvT"><b>${x.label}</b>${moRa(x)}<div class="nvB"><i style="width:${p / x.n * 100}%"></i></div></div>
      <div class="nvP"><span data-noi18n>${chip(x.chips)}</span>${x.claimed ? '<em>Đã nhận</em>' : xong(x) ? `<button type="button" data-k="${x.kind}" data-id="${x.id}">Nhận</button>` : `<em data-noi18n>${p.toLocaleString()}/${x.n.toLocaleString()}</em>`}</div></div>`;
  }
  const xep = ds => ds.slice().sort((a, b) => xong(b) - xong(a) || (a.claimed ? 1 : 0) - (b.claimed ? 1 : 0) || b.prog / b.n - a.prog / a.n);
  G.nvBang = () => xep(viec().tich).map(hang).join('');
  // cấp: số cấp, thanh điểm, quà chờ nhận
  const dongCap = c => `<div class="nvCap"><b><span>Cấp</span> <span data-noi18n>${c.lv}</span></b><div class="nvT"><div class="nvB"><i style="width:${c.pct}%"></i></div><small>Còn ${c.left.toLocaleString()} điểm tới cấp sau</small></div>
      ${xong(c) ? `<div class="nvP"><span data-noi18n>${chip(c.chips)}</span><button type="button" data-k="cap" data-id="cap">Nhận</button></div>` : ''}</div>`;
  let nvTab = 'viec';
  function ve() {
    const v = viec(), cho = TT.phang(v).filter(xong), sum = cho.reduce((a, x) => a + x.chips, 0), cham = ds => ds.some(xong) ? ' class="cho"' : '', tich = v.tich;
    $('nvBox').innerHTML = dongCap(v.cap) + (cho.length > 1 ? `<div class="nvAll"><button type="button" class="gold" id="nvAll">Nhận tất cả +${fmt(sum)}<i class="chipI"></i></button></div>` : '') +
      `<div class="nvTab" role="tablist"><button type="button" role="tab" data-nt="viec" aria-selected="${nvTab === 'viec'}"><span${cham(TT.phang(v).filter(x => tich.indexOf(x) < 0))}>Nhiệm vụ</span></button><button type="button" role="tab" data-nt="tich" aria-selected="${nvTab === 'tich'}"><span${cham(tich)}>Thành tích</span><i data-noi18n>${tich.filter(x => x.prog >= x.n || x.claimed).length}/${tich.length}</i></button></div>` +
      (nvTab === 'tich' ? xep(tich).map(hang).join('') :
        (v.no ? hang(v.no) : '') + (v.buoc ? `<h3>Từng bước <small data-noi18n>${v.buoc.step}/${v.buoc.of}</small></h3>${v.main.map(hang).join('')}` : '') +
        `<h3>Hôm nay</h3>${v.daily.concat(v.ngay).map(hang).join('')}<h3>Tuần này <small>Còn ${conNgay()} ngày</small></h3>${v.tuan.concat(v.rtuan).map(hang).join('')}`);
    $('nvBox').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { G.nvNhan([{ kind: b.dataset.k, id: b.dataset.id }]); ve(); });
    $('nvBox').querySelectorAll('[data-nt]').forEach(b => b.onclick = () => { nvTab = b.dataset.nt; S('tap'); ve(); });
    if ($('nvAll')) $('nvAll').onclick = () => { G.nvNhan(cho); ve(); };
  }
  const conNgay = () => Math.max(1, Math.ceil((LP_RANK.weekEnd(tuan()) - Date.now()) / 864e5));
  // nhận thưởng một hoặc nhiều việc: trả tổng Chip
  G.nvNhan = ds => {
    const n = ngoai(), c = ds.reduce((a, x) => a + TT.nhan(W(), homNay(), tuan(), x.kind, x.id, n), 0); if (!c) return 0;
    A.saveW(); S('coin'); LP.buzz('mid'); if (window.FX && FX.coins) FX.coins(225, 450, 20);
    LP.toast(`Nhận ${fmt(c)} chip`); A.paintLobby(); if (G.reskin) G.reskin(); return c;
  };
  G.paintQuest = ve;
  // danh hiệu, thẻ tên mở bằng thành tích: trao khi về sảnh
  function trao() {
    const ds = TT.traoMon(W(), homNay(), tuan(), ngoai()); if (!ds.length) return; A.saveW();
    const it = ECO.item(ds[ds.length - 1]); LP.toast(ds.length > 1 ? `Mở được ${ds.length} món mới. Xem ở Shop, mục Tủ đồ.` : `Mở được ${LpT(LOAI[it.slot])}: ${LpT(it.name)}`, 3600);
  }

  // xong việc ngay trong bàn: app.js gọi doneQuests() trước và questPop(trước) sau khi ghi ván
  const ma = x => x.kind + x.id + (x.lv || '');
  G.doneQuests = () => { const m = {}; tatCa().filter(xong).forEach(x => { m[ma(x)] = 1; }); return m; };
  G.questPop = truoc => {
    const moi = tatCa().filter(x => xong(x) && !truoc[ma(x)]); if (!moi.length) return; S('levelup');
    const cap = moi.find(x => x.kind === 'cap');
    LP.toast(cap && moi.length === 1 ? `Lên cấp ${cap.lv}. Quà ở Nhiệm vụ.` : moi.length > 1 ? `Xong ${moi.length} nhiệm vụ. Nhận thưởng ở Nhiệm vụ.` : `Xong nhiệm vụ: ${LpT(moi[0].label)}`, 3200);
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
  const banViec = () => document.querySelector('#manCho.on:not(.ra),#cong18,#stage .panel,.modal.on,.ov:not([hidden]),.cfm,.lgT') || !$('buyin').hidden || !$('slot').hidden;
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
    if (!vao) { vao = Date.now(); traNo(); } if (!window.LumaXem) trao();
    // lần đầu tới, chưa có ván nào: mời học một lần, chọn gì cũng không hỏi lại
    if (!G.moiHoc && !(W().stats.hand || 0) && !LP.ls.get('lpPokerTut') && Date.now() - Math.max(vao, G.vaoSanh || 0) > 1500 && !window.LumaXem && !G.goOnline && !/[?&]join=/.test(location.search) && !banViec()) {
      G.moiHoc = 1;
      LumaConfirm.ask({ title: 'Mới chơi poker?', lines: ['8 bài ngắn trên bàn tập, không tốn Chip. Nghỉ lúc nào cũng được.'], okText: 'HỌC CHƠI', cancelText: 'Tôi biết chơi rồi' }).then(v => { if (v) G.startTut(G.hoc.ke()); else if (!LP.ls.get('lpPokerTut')) LP.ls.set('lpPokerTut', '2'); });
    }
    // người đã chơi ít nhất một ván mới tự hiện, để người mới vào thẳng bàn học
    if (chuaNhan() && !G.luotSanh && Date.now() - Math.max(vao, G.vaoSanh || 0) > 2500 && (W().stats.hand || 0) > 0 && !window.LumaXem && !banViec()) { G.luotSanh = 1; G.showCheckin(); }
  };
})();
