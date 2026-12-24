/* LUMA CARD — sự kiện theo ngày lễ, phần giao diện: treo trang trí ở sảnh, trang sự kiện (#pgSk), ghi dấu sau mỗi ván, nhận quà.
 * Luật và lịch: core/sukien.js. Đồ 3D: sanh/trang-tri.js. Đăng nhập Google thì máy chủ giữ sổ và phát quà (POST /wallet op 'sukien'), không thì lưu trong ví ở máy.
 * Giờ lấy theo máy chủ (GET /cau, trường sk) nên chỉnh đồng hồ máy không mở sớm được khi có mạng; cũng ở đó Sếp tắt nhanh từng sự kiện.
 * Xem trước ở trang thử hoặc máy mình: ?sk=tet-2027 (thêm &ngay=5 để đứng ở ngày thứ 5), tắt bằng ?sk=0. Lúc xem trước không gọi máy chủ. */
(function () {
  'use strict';
  G.skVe = () => {}; if (window.LumaXem) return;
  const $ = id => document.getElementById(id), A = G.api, ECO = A.ECO, SK = LP_SUKIEN, W = () => A.W(), fmt = A.fmt, S = (n, o) => A.S(n, o), NGAY = 864e5, HINH = (k, n) => `img/sk/${k}-${n}.webp`;
  let lech = 0, tat = [], thu = false, hoiLuc = 0, dungLoi = {};

  // ---------- xem trước ----------
  if (LumaMay.thu || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) {
    const q = new URLSearchParams(location.search), K = 'lpSkThu';
    try {
      if (q.has('sk')) { const e = SK.lay(q.get('sk')); if (e) sessionStorage.setItem(K, SK.dau0(e.tu) + (Math.max(1, Math.min(SK.soNgay(e) + 40, +q.get('ngay') || 1)) - 1) * NGAY + 9 * 3600e3 - Date.now()); else sessionStorage.removeItem(K); }
      const v = sessionStorage.getItem(K); if (v) { lech = +v; thu = true; }
    } catch (e) {}
  }
  const nay = () => Date.now() + lech, dangCo = () => SK.dang(nay(), tat);
  G.sk = { nay, dang: dangCo, get thu() { return thu; } };

  async function hoi() {
    if (thu || document.hidden || Date.now() - hoiLuc < 600000) return; hoiLuc = Date.now();
    try { const r = await fetch(LumaMay.api + '/cau'), o = r.ok ? await r.json() : null; if (o && o.sk) { if (o.sk.t > 0) lech = Math.abs(o.sk.t - Date.now()) > 60000 ? o.sk.t - Date.now() : 0; tat = Array.isArray(o.sk.tat) ? o.sk.tat : []; capNhat(); } } catch (e) {}
  }

  // ---------- máy chủ ----------
  const may = () => !thu && G.srvWallet && G.srvWallet.on();
  const goi = async (e, lay) => { const r = await G.srvWallet.op('sukien', { id: e.id, so: SK.soCua(W(), e), lay: lay ? 1 : 0 }); if (r.ok && r.data.sk) SK.gop(W(), e, r.data.sk, nay()); return r; };
  let hen = 0; const dongBo = ms => { if (!may() || hen) return; hen = setTimeout(async () => { hen = 0; const e = dangCo(); if (e && e.moc && (await goi(e)).ok) { A.saveW(true); if (!$('pgSk').hidden) ve(); } }, ms); };

  // ---------- ghi dấu sau mỗi ván (app.js gọi) ----------
  G.skVan = dem => {
    const e = dangCo(); if (!e || !e.moc) return; const cho = SK.cho(W(), e).length, d = SK.ghi(W(), e, nay(), dem); A.saveW(); dongBo(d ? 4000 : 25000);
    if (d) setTimeout(() => LP.toast(SK.cho(W(), e).length > cho ? `Đủ dấu mở quà ${LpT(e.ten)}. Về sảnh để nhận.` : `+${d} ${LpT(e.dau)}`, 2600), 1500);
  };

  // ---------- nhận quà ----------
  let dangNhan = false;
  async function nhan(e, im) {
    if (dangNhan) return false; dangNhan = true; let q;
    try {
      if (may()) { const r = await goi(e, 1); if (!r.ok) { if (!im) LP.toast(r.offline ? 'Cần có mạng để nhận quà. Thử lại sau nhé.' : r.err); return false; } q = r.data.qua; }
      else { q = SK.nhan(W(), e, nay()); ECO.addChips(W(), q.chips); }
      const cuoi = SK.soCua(W(), e).nhan[e.moc.length - 1], moi = cuoi ? e.mon.filter(k => !W().owned[k]) : []; moi.forEach(k => { W().owned[k] = 1; }); A.saveW(may()); A.paintLobby();
      if (!q.chips && !moi.length) return true;
      S(moi.length ? 'bigwin' : 'coin'); LP.buzz('mid');
      LumaReward.show({ title: im ? `Quà ${LpT(e.ten)} chưa nhận` : `Quà ${LpT(e.ten)}`, name: moi.length ? LpT('Trọn bộ Tết') : '', chips: q.chips, tier: moi.length ? 5 : 3, quiet: true, art: moi.length ? `<div class="skQua"><img alt="" src="img/back-${e.kieu}.webp"><img alt="" src="img/chip-${e.kieu}.webp"><img alt="" src="${HINH(e.kieu, 'dau')}"></div>` : `<img alt="" src="${HINH(e.kieu, 'dau')}">` });
      return true;
    } finally { dangNhan = false; }
  }

  // ---------- trang sự kiện ----------
  const chip = n => `<span data-noi18n><i class="chipI"></i>${fmt(n)}</span>`;
  function ve() {
    const e = dangCo(); if (!e || !e.moc) { if (!$('pgSk').hidden) G.toiTrang('Home'); return; }
    const x = SK.xem(W(), e, nay()), cho = x.moc.filter(m => m.du && !m.nhan), cuoi = x.moc[x.moc.length - 1], dau = `<img class="skI" src="${HINH(e.kieu, 'dau')}" alt="">`, truoc = x.moc.slice(0, -1), tong = cho.reduce((a, m) => a + m.chips, 0);
    // thanh đường quà: mốc cách đều nhau nên phần đã đi tính theo từng khoảng
    let di = 0; truoc.forEach((m, i) => { const a = i ? truoc[i - 1].can : 0; di += Math.max(0, Math.min(1, (x.dau - a) / (m.can - a))); });
    $('skBox').innerHTML = `<div class="skTranh" style="background-image:url(${HINH(e.kieu, 'tranh')})"></div><div class="skDau0"><h2>${e.ten}</h2><p>${x.con > 1 ? `Còn ${x.con} ngày` : 'Ngày cuối'}</p></div>
      <div class="skTong">${dau}<b data-noi18n>${Math.min(x.dau, cuoi.can).toLocaleString()}</b><small data-noi18n>/ ${cuoi.can.toLocaleString()}</small></div>
      <div class="skDuong" style="--di:${di / truoc.length}">${truoc.map(m => `<div class="skM${m.nhan ? ' roi' : m.du ? ' co' : ''}"><i>${m.nhan ? '✓' : ''}</i>${chip(m.chips)}<small data-noi18n>${m.can}</small></div>`).join('')}</div>
      <div class="skCuoi${cuoi.nhan ? ' roi' : cuoi.du ? ' co' : ''}"><div class="skMon">${cuoi.mon.map(k => `<button type="button" data-mon="${k}" aria-label="${ECO.item(k).name}">${G.artMon(k)}</button>`).join('')}</div><p><b>Trọn bộ Tết</b>${chip(cuoi.chips)}<small data-noi18n>${cuoi.nhan ? '✓' : cuoi.can}</small></p></div>
      ${cho.length ? `<div class="nvAll"><button type="button" class="gold" id="skNhan">Nhận quà +${fmt(tong)}<i class="chipI"></i></button></div>` : ''}
      <h3>Hôm nay</h3>${x.viec.map(v => `<div class="nvH${v.prog >= v.n ? ' roi' : ''}"><div class="nvT"><b>${v.label}</b><div class="nvB"><i style="width:${v.prog / v.n * 100}%"></i></div></div><div class="nvP"><span data-noi18n>${dau}${v.dau}</span><em data-noi18n>${v.prog >= v.n ? '✓' : v.prog + '/' + v.n}</em></div></div>`).join('')}
      <p class="skGhi">Chơi đủ ba việc trong ${Math.ceil(cuoi.can / 100)} ngày là có trọn bộ.</p>`;
    if ($('skNhan')) $('skNhan').onclick = async b => { b.currentTarget.disabled = true; await nhan(e); ve(); };
    $('skBox').querySelectorAll('[data-mon]').forEach(b => b.onclick = () => { S('tap'); G.xemMon(b.dataset.mon, cuoi.mon); });
  }
  G.skVe = () => { ve(); dongBo(300); };
  LumaBack.add(() => { if ($('lobby').hidden || $('pgSk').hidden || !$('shDet').hidden || document.querySelector('.modal.on,#stage .panel')) return false; G.toiTrang('Home'); return true; });
  $('evSk').onclick = () => G.toiTrang('Sk');

  // ---------- không khí: sảnh 3D và bàn chơi ----------
  function canhHoa(on) {                                              // cánh đào rơi rất thưa sau lá bài; CSS lo, "Giảm chuyển động" thì ẩn
    let h = $('skRoi'); if (!on) return h && h.remove(); if (h) return; h = document.createElement('div'); h.id = 'skRoi'; h.setAttribute('aria-hidden', 'true');
    h.innerHTML = [[8, 13, 0], [24, 17, 6], [41, 15, 11], [58, 19, 3], [73, 14, 8], [90, 16, 13]].map(([x, d, t]) => `<i style="left:${x}%;animation-duration:${d}s;animation-delay:-${t}s"></i>`).join(''); $('felt').after(h);
  }
  let kieuCu = '';
  function capNhat() {
    const e = dangCo(), k = e ? e.kieu : ''; if (k !== kieuCu) { kieuCu = k; document.body.dataset.sk = k; canhHoa(k === 'tet'); if (!$('pgSk').hidden) ve(); }
    const co = e && e.moc; $('evSk').hidden = !co; if (co) { $('evSkI').style.backgroundImage = `url(${HINH(k, 'dau')})`; $('evSk').classList.toggle('ready', SK.cho(W(), e).length > 0); }
    if (G.sanh3 && G.sanh3.treo) G.sanh3.treo(k, co ? e.ten : '', co && SK.cho(W(), e).length > 0);
  }
  const cu = G.onLobby;
  G.onLobby = () => {
    if (cu) cu(); capNhat(); if ($('lobby').hidden) return; hoi();
    // sự kiện đã xong mà quên nhận: trả luôn khi về sảnh
    const s = SK.sot(W(), nay()).find(e => !dungLoi[e.id]); if (s && !document.querySelector('#manCho.on:not(.ra),#cong18,.modal.on,.ov:not([hidden]),.lkRw')) { dungLoi[s.id] = 1; nhan(s, true); }
  };
  addEventListener('lpranh', () => setTimeout(() => { capNhat(); hoi(); dongBo(4000); }, 200)); setInterval(() => { if (!document.hidden) { capNhat(); hoi(); } }, 30000);
})();
