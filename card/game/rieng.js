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
  // hình của từng loại việc, và nơi đi tới khi muốn làm ngay
  const HINH = { hand: 'ic-cards', win: 'sy3-chip', sd: 'i6-cards', allin: 'chip-obsidian', sng: 'ic-rank', sngTop: 'ic-crown', sngWin: 'hieu-champ', throw: 'throw-tomato', coach: 'ai-tool', bluff: 'hieu-bluff', cat5: 'sy3-star', cat6: 'gem', cat7: 'card-joker', cat8: 'hieu-top', dq: 'ic-quest', '+hoc': 'ic-scroll', '+ngay': 'ic-calendar', '+ban': 'hieu-host' };
  const HINH_ID = { 't-rk16': 'rk-16', 't-rk12': 'rk-12', 't-rk8': 'rk-8', 't-rk4': 'rk-4', 't-rk1': 'rk-1', 't-ngay21': 'hieu-regular', 't-ban1': 'ic-profile' }, hinh = x => `img/${HINH_ID[x.id] || HINH[x.ev] || 'ic-quest'}.webp`;
  const bam = s => document.querySelector(s).click(), choi = () => { G.toiTrang('Home'); bam('#choiNgay'); };
  const DI = { sng: ['Chọn giải', () => { G.toiTrang('Home'); if (G.sanh3) G.sanh3.chon('sng'); else $('roomsS').scrollIntoView({ block: 'center' }); }], ban: ['Mở Bạn bè', () => bam('#frB')], bac: ['Xem Rank', () => G.toiTrang('Rank')], hoc: ['Vào học', () => { G.toiTrang('Home'); bam('#evRules'); }], ngay: ['Điểm danh', () => { G.toiTrang('Home'); bam('#evCheck'); }], choi: ['Vào bàn', choi] };
  const di = x => /^sng/.test(x.ev) ? 'sng' : x.ev === 'dq' ? '' : x.ev[0] === '+' ? x.ev.slice(1) : 'choi';
  const so = x => `${Math.min(x.prog, x.n).toLocaleString()}/${x.n.toLocaleString()}`;
  let xemId = '';                                                     // việc đang chạm xem chi tiết
  // một huy hiệu: vòng tiến độ quanh hình, dưới là tên và thưởng. Đủ thì sáng lên, chạm là nhận; chưa đủ thì chạm để xem chi tiết
  function huy(x) {
    const p = Math.min(1, x.prog / x.n), co = xong(x);
    return `<button type="button" class="nvO${x.claimed ? ' roi' : co ? ' co' : ''}${!co && xemId === x.kind + x.id ? ' xem' : ''}" ${co ? `data-k="${x.kind}" data-id="${x.id}"` : `data-xem="${x.kind + x.id}"`}><span class="nvV" style="--p:${p}"><img src="${hinh(x)}" alt="" loading="lazy">${x.claimed ? '<em data-noi18n>✓</em>' : ''}</span><b>${x.label}</b>${co ? '<strong>Nhận</strong>' : `<small data-noi18n>${x.claimed ? '' : so(x)}</small>`}<span class="nvC" data-noi18n>${chip(x.chips)}</span></button>`;
  }
  // dòng chi tiết dưới hàng huy hiệu: món mở ra, còn bao nhiêu, nút đi làm
  function chiTiet(ds) {
    const x = ds.find(y => xemId === y.kind + y.id); if (!x || xong(x)) return ''; const it = x.mo && ECO.item(x.mo), d = !x.claimed && di(x);
    return `<div class="nvCt"><p><b>${x.label}</b><small>${it ? `<span>${LOAI[it.slot]}</span> · <span>${it.name}</span>` : ''}${x.claimed ? ' <span>Đã nhận</span>' : ` <span data-noi18n>${so(x)}</span>`}</small></p>${d ? `<button type="button" data-di="${d}"><span>${DI[d][0]}</span> ›</button>` : ''}</div>`;
  }
  // rương: mỗi việc xong sáng một nấc, đủ thì chạm rương để mở
  function ruong(x, k) {
    const co = xong(x), hop = `<img src="img/rk-ruong-${k}-${co || x.claimed ? 'mo' : 'dong'}.webp" alt="">`;
    return `<div class="nvRu${x.claimed ? ' roi' : co ? ' co' : ''}"><div class="nvN" aria-hidden="true">${Array.from({ length: x.n }, (_, i) => `<i${i < x.prog ? ' class="on"' : ''}></i>`).join('')}</div>${co ? `<button type="button" data-k="${x.kind}" data-id="${x.id}" aria-label="Mở rương">${hop}</button>` : hop}<p><span data-noi18n>${chip(x.chips)}</span><small>${x.claimed ? 'Đã nhận' : co ? 'Mở rương' : `Xong cả ${x.n} việc`}</small></p></div>`;
  }
  const hangO = (ds, r, k) => `<div class="nvO${ds.length > 3 ? '4' : '3'}s">${ds.map(huy).join('')}</div>${chiTiet(ds)}${ruong(r, k)}`;
  // thành tích: tường huy chương theo nhóm
  const NHOM = [['Ván bài', /^(hand|win|sd|allin|bluff|throw|coach)$/], ['Bài đẹp', /^cat/], ['Giải đấu', /^sng/], ['Rank', /^\+bac/], ['Gắn bó', /^\+(hoc|ngay|ban)/]];
  G.nvBang = () => { const t = viec().tich; return NHOM.map(([ten, q]) => { const ds = t.filter(x => q.test(x.ev)).sort((a, b) => a.ev === b.ev ? a.n - b.n : 0), hangs = []; for (let i = 0; i < ds.length; i += 3) hangs.push(ds.slice(i, i + 3)); return `<h3>${ten} <small data-noi18n>${ds.filter(x => x.claimed || x.prog >= x.n).length}/${ds.length}</small></h3>${hangs.map(h => `<div class="nvO3s tuong">${h.map(huy).join('')}</div>${chiTiet(h)}`).join('')}`; }).join(''); };
  // gắn việc bấm cho mọi chỗ vẽ huy hiệu (trang Nhiệm vụ, hồ sơ)
  G.nvGan = (o, ve) => {
    o.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { if (G.nvNhan([{ kind: b.dataset.k, id: b.dataset.id }])) ve(); });
    o.querySelectorAll('[data-xem]').forEach(b => b.onclick = () => { S('tap'); const y = o.scrollTop, cu = o.closest('.lpage'), y2 = cu ? cu.scrollTop : 0; xemId = xemId === b.dataset.xem ? '' : b.dataset.xem; ve(); o.scrollTop = y; if (cu) cu.scrollTop = y2; });
    o.querySelectorAll('[data-di]').forEach(b => b.onclick = () => { S('tap'); if ($('prof') && !$('prof').hidden) $('prof').hidden = true; xemId = ''; DI[b.dataset.di][1](); });
  };
  // cấp: huy hiệu số cấp có vòng điểm, quà chờ nhận
  const dongCap = c => `<div class="nvCap"><span class="nvV" style="--p:${c.pct / 100}"><b data-noi18n>${c.lv}</b></span><p><b>Cấp ${c.lv}</b><small>Còn ${c.left.toLocaleString()} điểm tới cấp sau</small></p>${xong(c) ? `<button type="button" data-k="cap" data-id="cap"><span data-noi18n>${chip(c.chips)}</span><strong>Nhận</strong></button>` : `<span class="nvC" data-noi18n>${chip(TT.quaCap(c.lv + 1))}</span>`}</div>`;
  // từng bước: việc đang làm nổi to, tám nấc phía dưới
  function buoc(v) {
    const x = v.main[0]; if (!x) return ''; const co = xong(x), d = di(x);
    return `<h3>Từng bước <small data-noi18n>${v.buoc.step}/${v.buoc.of}</small></h3><div class="nvBu${co ? ' co' : ''}"><span class="nvV" style="--p:${Math.min(1, x.prog / x.n)}"><img src="${hinh(x)}" alt=""></span><p><b>${x.label}</b><span class="nvC" data-noi18n>${chip(x.chips)}${co || x.n < 2 ? '' : `<small>${so(x)}</small>`}</span></p>${co ? `<button type="button" data-k="main" data-id="${x.id}">Nhận</button>` : `<button type="button" data-di="${d}"><span>${DI[d][0]}</span> ›</button>`}</div>
      <div class="nvN" aria-hidden="true">${Array.from({ length: v.buoc.of }, (_, i) => `<i${i < v.buoc.step - 1 ? ' class="on"' : i === v.buoc.step - 1 ? ' class="nay"' : ''}></i>`).join('')}</div>`;
  }
  const noCu = x => x ? `<div class="nvBu co"><span class="nvV" style="--p:1"><img src="img/ic-gift.webp" alt=""></span><p><b>${x.label}</b><span class="nvC" data-noi18n>${chip(x.chips)}</span></p><button type="button" data-k="${x.kind}" data-id="${x.id}">Nhận</button></div>` : '';
  let nvTab = 'viec';
  function ve() {
    const v = viec(), cho = TT.phang(v).filter(xong), sum = cho.reduce((a, x) => a + x.chips, 0), cham = ds => ds.some(xong) ? ' class="cho"' : '', tich = v.tich;
    $('nvBox').innerHTML = dongCap(v.cap) + (cho.length > 1 ? `<div class="nvAll"><button type="button" class="gold" id="nvAll">Nhận tất cả +${fmt(sum)}<i class="chipI"></i></button></div>` : '') +
      `<div class="nvTab" role="tablist"><button type="button" role="tab" data-nt="viec" aria-selected="${nvTab === 'viec'}"><span${cham(TT.phang(v).filter(x => tich.indexOf(x) < 0))}>Nhiệm vụ</span></button><button type="button" role="tab" data-nt="tich" aria-selected="${nvTab === 'tich'}"><span${cham(tich)}>Thành tích</span><i data-noi18n>${tich.filter(x => x.prog >= x.n || x.claimed).length}/${tich.length}</i></button></div>` +
      (nvTab === 'tich' ? G.nvBang() : noCu(v.noNgay) + noCu(v.no) + buoc(v) + `<h3>Hôm nay</h3>${hangO(v.daily, v.ngay, 1)}<h3>Tuần này <small>Còn ${conNgay()} ngày</small></h3>${hangO(v.tuan, v.rtuan, 3)}`);
    G.nvGan($('nvBox'), ve);
    $('nvBox').querySelectorAll('[data-nt]').forEach(b => b.onclick = () => { nvTab = b.dataset.nt; xemId = ''; S('tap'); ve(); });
    if ($('nvAll')) $('nvAll').onclick = () => { G.nvNhan(cho); ve(); };
  }
  const conNgay = () => Math.max(1, Math.ceil((LP_RANK.weekEnd(tuan()) - Date.now()) / 864e5));
  // nhận thưởng một hoặc nhiều việc: trả tổng Chip
  G.nvNhan = ds => {
    const n = ngoai(), c = ds.reduce((a, x) => a + TT.nhan(W(), homNay(), tuan(), x.kind, x.id, n), 0); if (!c) return 0;
    A.saveW(); S('coin'); LP.buzz('mid'); if (window.FX && FX.coins) FX.coins(225, 450, 20);
    A.paintLobby(); if (G.reskin) G.reskin(); return c;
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
      delete q.cc; localStorage.setItem('lpQuests', JSON.stringify(q)); W().chips += c; A.saveW(); A.paintLobby();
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
    // lần đầu tới, chưa có ván nào: vào ván đầu một lần, bỏ qua thì không hiện lại
    if (!G.moiHoc && !(W().stats.hand || 0) && !LP.ls.get('lpPokerTut') && Date.now() - Math.max(vao, G.vaoSanh || 0) > 900 && !window.LumaXem && !G.goOnline && !/[?&]join=/.test(location.search) && !banViec()) {
      G.moiHoc = 1; G.startTut('van');      // không hỏi: vào thẳng một ván thắng, có nút Bỏ qua
    }
    // người đã chơi ít nhất một ván mới tự hiện, để người mới vào thẳng bàn học
    if (chuaNhan() && !G.luotSanh && Date.now() - Math.max(vao, G.vaoSanh || 0) > 2500 && (W().stats.hand || 0) > 0 && !window.LumaXem && !banViec()) { G.luotSanh = 1; G.showCheckin(); }
  };
})();
