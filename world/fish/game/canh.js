/* LUMA REEF — Bể Cảnh: các bảng, chăm bể, điều khiển, lưu. Luật: core/canh.js. Vẽ: canh-ve.js.
   Màn (stage data-man): be · nuoc (đang thay nước) · ca (một con) · dan (cả đàn, đem thêm về) · ten (đặt tên) · so (sổ kỷ niệm) · tien (chia tay).
   canh.html?mau=1: bể mẫu để thử, có nút tua giờ, không đọc và không ghi gì vào máy. CANH là cửa cho bài thử. */
(function () {
  'use strict';
  const C = window.CANH_CORE, A = window.AQUARIUM_CORE, $ = id => document.getElementById(id), stage = $('stage'), man = $('man'), cham = $('cham'), XEM = !!window.LumaXem, MAU = /[?&]mau=1/.test(location.search), TAM = MAU || XEM, tam = {};
  const lsJ = k => { if (TAM && k !== 'lpPrefs') return tam[k] ? JSON.parse(tam[k]) : null; try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const lsSet = (k, v) => { if (TAM) { tam[k] = JSON.stringify(v); return true; } try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const so = n => Number(n).toLocaleString('vi-VN'), esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c])), prefs = () => lsJ('lpPrefs') || {}, Am = window.RanTieng;
  const buzz = p => { try { const q = prefs(); if (!XEM && q.hap !== false && !q.calm && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p); } catch (e) {} };
  let lech = 0; const gio = () => Date.now() + lech;
  if (MAU) {
    const t = Date.now(), N = C.NGAY, k = (ma, sp, v, ten, doi, ngay) => ({ma, sp, v, ten, den: t - ngay * N, doi, song: ngay * N, no: .3, vui: .62, cs: [0, 0, 0], het: 0});
    tam.lpCanhState = JSON.stringify({cho: 3, t, nuoc: .62, reu: .55, hat: 7, ca: [k('a', 'koi', 'gold', 'Mít', .5, 9), k('b', 'angel', 'normal', '', .905, 5), k('c', 'betta', 'rainbow', '', .1, 1)], so: [{sp: 'goldfish', v: 'gold', ten: 'Bống', den: t - 9 * N, di: t - 5 * N, song: 4 * N, doi: 1, som: 0}, {sp: 'neon', v: 'normal', ten: '', den: t - 4 * N, di: t - 3 * N, song: N, doi: 1, som: 0}], da: []});
    const f = (id, speciesId, variant) => ({id, speciesId, variant, mature: true, rolled: true, elapsedMs: 9e9, feedCount: 2, tankId: 'freshwater'});
    tam.lpFishState = JSON.stringify({food: {algae: 8, worm: 12, meat: 0}, fish: [f(1, 'discus', 'rainbow'), f(2, 'arowana', 'gold'), f(3, 'guppy', 'normal')]}); tam.lpSharedWallet = JSON.stringify({chips: 0, gold: 120});
  }
  const vi = () => { const w = lsJ('lpSharedWallet'); return w && typeof w.gold === 'number' ? {chips: Math.max(0, Math.floor(w.chips || 0)), gold: Math.max(0, Math.floor(w.gold))} : {chips: 20000, gold: 5}; }, hienVang = () => { $('goldNum').textContent = so(vi().gold); };
  const trai = () => A.normalizeState(lsJ('lpFishState')), luu = () => XEM || lsSet('lpCanhState', st);
  let st = C.docLuu(lsJ('lpCanhState')), calm = !!prefs().calm || matchMedia('(prefers-reduced-motion: reduce)').matches, xemCa = '', last = 0, giay = 0, rut = null, nuocT = 0;
  const mon = {}; for (const f of A.FOODS) { mon[f.id] = new Image(); mon[f.id].src = 'food/' + f.id + '.webp'; }
  const ve = CanhVe({nuoc: $('nen'), ca: $('ca'), ve: $('ve'), reu: $('reu')}, {mon, dop: x => { Am.play('dop', {x}); }, roi: x => Am.play('giot', {x, to: .8})}); ve.calm(calm);
  const manNay = () => stage.dataset.man, ten = f => f.ten || A.byId(f.sp).name, tenHtml = f => f.ten ? '<span data-noi18n>' + esc(f.ten) + '</span>' : '<span>' + A.byId(f.sp).name + '</span>';
  const con = ma => st.ca.find(f => f.ma === ma), hinh = (sp, v) => '<img class="hinh v-' + v + '" src="sprites/' + sp + '-' + v + '.webp" alt="">';
  const lau_ = ms => ms >= 47.5 * C.GIO ? '<span>' + Math.round(ms / C.NGAY) + ' ngày</span>' : ms >= 1.5 * C.GIO ? '<span>' + Math.round(ms / C.GIO) + ' giờ</span>' : '<span>chừng một giờ</span>';
  let nhacT = 0; function nhac(s, ms) { const e = $('nhac'); clearTimeout(nhacT); e.hidden = true; if (!s) return; e.textContent = s; void e.offsetWidth; e.hidden = false; if (ms) nhacT = setTimeout(() => { e.hidden = true; }, ms); }

  function doKhung() { const cs = getComputedStyle(document.documentElement), k = parseFloat(cs.getPropertyValue('--k')) || 1, H = parseFloat(cs.getPropertyValue('--sh')) || 900; ve.co(H, k, 130, 200); }
  addEventListener('resize', () => requestAnimationFrame(doKhung)); if (window.LumaGfx) LumaGfx.on(doKhung); new ResizeObserver(doKhung).observe(stage);

  /* ---------- bảng ---------- */
  function mo(m, html) { stage.dataset.man = m; man.hidden = m === 'be' || m === 'nuoc'; man.className = 'm-' + m; man.innerHTML = html || ''; man.scrollTop = 0; }
  function dong() { xemCa = ''; rut = null; ve.reuMo(1); ve.ngon(null); nhac(''); mo('be'); lamMoi(); }
  const nut = (id, chu, vang) => '<button id="' + id + '" class="' + (vang ? 'gold' : 'nut') + '">' + chu + '</button>';
  /* số trên màn: ba thanh, chấm nhắc, màu nước. Gọi mỗi giây và sau mỗi việc */
  function lamMoi() {
    const q = C.chiSo(st), c = C.can(st), n = C.song(st).length, thanh = (id, x) => { const e = $(id); e.querySelector('u').style.transform = 'scaleX(' + x.toFixed(3) + ')'; e.classList.toggle('kem', n > 0 && x < C.KHA); };
    $('chiSo').style.visibility = n ? '' : 'hidden'; thanh('csNo', q.no); thanh('csNuoc', q.trong); thanh('csVui', q.vui);
    $('vAn').querySelector('.cham').hidden = !c.an; $('vNuoc').querySelector('.cham').hidden = !c.nuoc; $('soCa').textContent = st.ca.length + '/' + st.cho;
    const doi = C.song(st).sort((a, b) => a.no - b.no)[0], mn = doi ? A.byId(doi.sp).food : 'worm', im = $('vAn').querySelector('img'), src = 'food/' + mn + '.webp'; if (im.getAttribute('src') !== src) im.src = src; $('soAn').textContent = so(trai().food[mn] || 0);
    $('duc').style.opacity = Math.min(.62, Math.max(0, .9 - st.nuoc) * .72).toFixed(3); ve.datReu(st.reu, st.hat); hienVang();
    if (manNay() === 'be' && !st.ca.length) moTrong(); if (manNay() === 'ca') capNhatCa();
  }
  function moTrong() {
    const co = C.lonRoi(st, trai()).length; mo('be', '<h1>Bể Cảnh</h1><p>Đem cá đã lớn về đây làm cảnh. Cá sống theo giờ thật, chăm khéo thì ở với bạn lâu hơn.</p>' + (co ? nut('dem', 'ĐEM CÁ VỀ', 1) : '<p>Bạn chưa có con nào trưởng thành.</p>' + nut('nuoi', 'ĐI NUÔI CÁ', 1))); man.hidden = false; man.className = 'm-trong';
    if (co) $('dem').onclick = moDan; else $('nuoi').onclick = () => { LumaScene.go('index.html?vao=be'); };
  }
  function moCa(ma) {
    const f = con(ma); if (!f) return dong(); xemCa = ma; const v = A.VARIANTS[f.v];
    mo('ca', '<h2>' + tenHtml(f) + '</h2><p class="phu">' + (f.ten ? '<span>' + A.byId(f.sp).name + '</span> · ' : '') + '<span>' + v.name + '</span> · <b id="cTuoi"></b></p><p id="cCon"></p>' +
      '<div class="hai"><span class="cs to" id="cNo">' + $('csNo').querySelector('svg').outerHTML + '<i><u></u></i></span><span class="cs to" id="cVui">' + $('csVui').querySelector('svg').outerHTML + '<i><u></u></i></span></div>' +
      '<div class="hang">' + nut('cTen', 'Đặt tên') + nut('cTha', 'Thả về biển') + nut('cDong', 'Đóng') + '</div>');
    $('cTen').onclick = () => moTen(ma); $('cTha').onclick = () => tha(ma); $('cDong').onclick = dong; capNhatCa();
  }
  function capNhatCa() {
    const f = con(xemCa); if (!f) return dong(); if (f.het) return moTien(f); $('cTuoi').textContent = C.tuoi(f.doi).ten; const s = '<span>' + (f.doi >= C.SAP_VE ? 'Sắp về biển, còn khoảng' : 'Còn ở với bạn khoảng') + '</span> ' + lau_(C.conLai(st, f)); if ($('cCon').dataset.s !== s) { $('cCon').dataset.s = s; $('cCon').innerHTML = s; }
    for (const [id, x] of [['cNo', f.no], ['cVui', f.vui]]) { $(id).querySelector('u').style.transform = 'scaleX(' + x.toFixed(3) + ')'; $(id).classList.toggle('kem', x < C.KHA); }
  }
  function moTen(ma) {
    const f = con(ma); if (!f) return; mo('ten', '<h2>Đặt tên cho cá</h2><input id="oTen" maxlength="14" autocomplete="off" spellcheck="false" enterkeyhint="done" aria-label="Tên cá" data-noi18n><div class="hang">' + nut('tHuy', 'Để sau') + nut('tXong', 'LƯU TÊN', 1) + '</div>');
    const o = $('oTen'); o.value = f.ten; o.focus(); const xong = () => { C.datTen(f, o.value); o.blur(); luu(); Am.play('lon'); moCa(ma); ve.vui(ma); }; $('tXong').onclick = xong; $('tHuy').onclick = () => { o.blur(); moCa(ma); }; o.onkeydown = e => { if (e.key === 'Enter') xong(); e.stopPropagation(); };
  }
  async function tha(ma) {
    const f = con(ma); if (!f) return; const ok = await LumaConfirm.ask({giu: true, title: 'Thả về biển?', lines: ['Cá sẽ rời bể ngay hôm nay và không quay lại. Sổ kỷ niệm vẫn giữ một trang cho nó.'], okText: 'Thả về biển', cancelText: 'GIỮ LẠI'}); if (ok && con(ma)) tienDua(ma);
  }
  /* cả đàn: những con đang ở bể, rồi những con đã lớn bên chỗ nuôi */
  function moDan() {
    const ds = C.lonRoi(st, trai()), cho = st.cho - st.ca.length;
    mo('dan', '<h2>Cá trong bể <span class="dem" data-noi18n>' + st.ca.length + '/' + st.cho + '</span></h2><div class="ds">' + st.ca.map(f => '<button class="dong" data-ma="' + esc(f.ma) + '">' + hinh(f.sp, f.v) + '<span class="chu"><b>' + tenHtml(f) + '</b><small><span>' + C.tuoi(f.doi).ten + '</span> · ' + lau_(C.conLai(st, f)) + '</small></span></button>').join('') +
      '<h3>Cá đã lớn, chưa bán</h3>' + (ds.length ? ds.map((f, i) => '<div class="dong">' + hinh(f.speciesId, f.variant || 'normal') + '<span class="chu"><b><span>' + A.byId(f.speciesId).name + '</span></b><small><span>' + (A.VARIANTS[f.variant] || A.VARIANTS.normal).name + '</span> · <span>sống khoảng</span> ' + lau_(C.doiCa(f.speciesId, f.variant || 'normal', 1)) + '</small></span>' + (cho > 0 ? '<button class="nut ve" data-i="' + i + '">Đem về</button>' : '') + '</div>').join('') + (cho > 0 ? '' : '<p>Bể đã đủ cá. Khi có con về biển thì mới đón thêm được.</p>') : '<p>Chưa có con nào. Nuôi cá tới lúc trưởng thành rồi quay lại đây.</p>') + '</div>' + nut('dDong', 'Đóng'));
    man.querySelectorAll('button.dong').forEach(b => { b.onclick = () => moCa(b.dataset.ma); }); man.querySelectorAll('.ve').forEach(b => { b.onclick = () => demVe(ds[+b.dataset.i]); }); $('dDong').onclick = dong;
  }
  async function demVe(f) {
    if (!f) return; const ok = await LumaConfirm.ask({giu: true, art: hinh(f.speciesId, f.variant || 'normal'), title: 'Đem về Bể Cảnh?', lines: [((h) => h >= 47.5 ? `Cá sống khoảng ${Math.round(h / 24)} ngày rồi về biển.` : `Cá sống khoảng ${Math.round(h)} giờ rồi về biển.`)(C.doiCa(f.speciesId, f.variant || 'normal', 1) / C.GIO), 'Cá cho kỹ năng ở Swim và Roe, nhưng không bán được nữa.'], okText: 'Đem về', cancelText: 'ĐỂ LẠI NUÔI'}); if (!ok || XEM) return;
    const t = trai(), g = t.fish.find(x => x && C.maCua(x) === C.maCua(f)); const cu = JSON.stringify(st), r = C.demVe(st, g, gio()); if (!r.ok) return nhac(r.err, 2600);
    if (!luu()) { st = C.docLuu(JSON.parse(cu)); return nhac('Máy hết chỗ lưu, cá vẫn ở Trại Cá.', 3600); }      // ghi bể trước, dọn chỗ nuôi sau
    C.donTrai(st, t); lsSet('lpFishState', t); ve.dat(st.ca); dong(); Am.play('tom'); buzz(18); ve.sang(16); nhac('Chào mừng về nhà mới! Chạm vào cá để đặt tên.', 3600);
  }
  function moSo() {
    const ds = st.so.slice().reverse(); mo('so', '<h2>Sổ kỷ niệm</h2><div class="ds">' + (ds.length ? ds.map(x => '<div class="dong">' + hinh(x.sp, x.v) + '<span class="chu"><b>' + tenHtml(x) + '</b><small>' + (x.ten ? '<span>' + A.byId(x.sp).name + '</span> · ' : '') + '<span>ở với bạn</span> ' + lau_(x.song) + '</small></span><i class="ngoc v-' + x.v + '"></i></div>').join('') : '<p>Chưa có trang nào. Mỗi con cá về biển để lại một viên ngọc ở đây.</p>') + '</div>' + nut('dDong', 'Đóng')); $('dDong').onclick = dong;
  }

  /* ---------- chăm bể ---------- */
  async function choAn() {
    if (!C.song(st).length) return nhac('Bể chưa có cá.', 2000); const t = trai(), r = C.choAn(st, t.food), thieu = Object.keys(r.thieu);
    if (r.an.length) { C.chamNgay(st, gio()); lsSet('lpFishState', t); luu(); ve.an(r.an); Am.play('rac'); buzz(10); lamMoi(); if (!thieu.length) return; }
    if (!thieu.length) return nhac('Cá còn no, để dành cho bữa sau.', 2200);
    const fd = A.foodById(thieu[0]), w0 = vi(); if (w0.gold < fd.cost) return nhac('Hết ' + fd.name + ', và chưa đủ Vàng để mua thêm.', 3200);
    const ok = await LumaConfirm.ask({art: '<img class="monTo" src="food/' + fd.id + '.webp" alt="">', title: 'Hết ' + fd.name, lines: ['Mua thêm ' + fd.qty + ' phần cho kho thức ăn chung của Reef.'], cost: fd.cost, gold: w0.gold, okText: 'MUA'}); if (!ok || XEM) return;
    const w = vi(), t2 = trai(), q = A.buyFood(t2, fd.id, w.gold); if (!q.ok) return nhac(q.err, 2600); lsSet('lpSharedWallet', {chips: w.chips, gold: q.goldAfter, updatedAt: Date.now(), source: 'fish'}); lsSet('lpFishState', t2); choAn();
  }
  function moNuoc() { if (!C.song(st).length) return nhac('Bể chưa có cá.', 2000); if (st.nuoc > .93) return nhac('Nước còn trong, chưa cần thay.', 2200); mo('nuoc'); rut = {p: 0, giu: calm, day: false}; nhac(calm ? 'Đang thay nước…' : 'Giữ tay trên bể để rút nước cũ', 0); }
  function chayNuoc(dt) {
    if (!rut) { if (nuocT > 0) { nuocT = Math.max(0, nuocT - dt * .7); ve.nuoc(nuocT); } return; }
    if (rut.day) { rut.p = Math.max(0, rut.p - dt * .55); if (Math.random() < dt * 9) Am.play('giot', {to: .8}); if (!rut.p) { C.thayNuoc(st); C.chamNgay(st, gio()); luu(); ve.nuoc(nuocT = 0); ve.sang(26); Am.play('lon'); buzz(16); dong(); nhac('Nước mới trong veo!', 2200); return; } }
    else { rut.p = Math.min(1, Math.max(0, rut.p + dt * (rut.giu ? .48 : -.12))); if (rut.giu && Math.random() < dt * 5) Am.play('giot', {to: .5, cao: .7}); if (rut.p >= 1) { rut.day = true; nhac('Nước mới đang vào…', 0); Am.play('tom', {to: .6}); buzz(12); } }
    const p = rut.p; nuocT = p * p * (3 - 2 * p); ve.nuoc(nuocT);
  }

  /* ---------- chia tay ---------- */
  function moTien(f) { xemCa = f.ma; mo('tien', '<h2>' + tenHtml(f) + '</h2><p><span>Đã sống trọn một đời ở đây:</span> ' + lau_(f.song) + '.</p><p>Biển đang gọi. Một vòng quanh bể nữa rồi đi nhé.</p>' + nut('tBiet', 'TẠM BIỆT', 1)); $('tBiet').onclick = () => tienDua(f.ma); }
  function tienDua(ma) {
    if (XEM || ve.dangTien) return; nhac(''); mo('tien'); man.hidden = true; Am.play('quay', {to: .7}); [523, 659, 784].forEach((h, i) => Am.not(h, 1.1, 'sine', .05, 0, .5 + i * .5));
    ve.tien(ma, () => { const x = C.chiaTay(st, ma, gio()); luu(); ve.dat(st.ca); Am.chuong(2, 784); ve.sang(20); if (!x) return dong(); mo('tien', '<i class="ngoc to v-' + x.v + '"></i><h2>' + tenHtml(x) + '</h2><p>Để lại cho bạn một viên ngọc. Nó nằm trong Sổ kỷ niệm.</p>' + '<div class="hang">' + nut('tSo', 'Mở sổ') + nut('tXong', 'Về bể') + '</div>'); $('tSo').onclick = moSo; $('tXong').onclick = dong; });
  }

  /* ---------- tay ---------- */
  let tay = null; const cho = e => { const r = cham.getBoundingClientRect(); return {x: (e.clientX - r.left) / r.width * 450, y: (e.clientY - r.top) / r.height * r.height * 450 / r.width}; };
  cham.addEventListener('pointerdown', e => {
    if (tay || XEM || !e.isPrimary) return; const p = cho(e), m = manNay(); try { cham.setPointerCapture(e.pointerId); } catch (x) {} tay = {id: e.pointerId, x0: p.x, y0: p.y, x: p.x, y: p.y, di: 0, lau: false, m};
    if (m === 'nuoc') { if (rut && !rut.day) rut.giu = true; return; } if (m === 'be' && ve.coReu(p.x, p.y)) tay.reu = true;
  });
  cham.addEventListener('pointermove', e => {
    if (!tay || e.pointerId !== tay.id) return; const p = cho(e), d = Math.hypot(p.x - tay.x, p.y - tay.y); tay.di = Math.max(tay.di, Math.hypot(p.x - tay.x0, p.y - tay.y0)); if (tay.m !== 'be' || tay.di < 10) return;
    if (!tay.reu && !tay.lau && ve.coReu(p.x, p.y)) tay.reu = true;
    if (tay.reu) { tay.lau = true; const vet = e.getCoalescedEvents ? e.getCoalescedEvents() : []; let q = tay; for (const v of vet.length ? vet : [e]) { const n = cho(v); ve.lau(q.x, q.y, n.x, n.y); q = n; } tay.keu = (tay.keu || 0) + d; if (tay.keu > 110) { tay.keu = 0; Am.play('kinh', {x: p.x / 450, to: .7}); ve.loe(p.x, p.y, 2); buzz(5); } } else ve.ngon(p); tay.x = p.x; tay.y = p.y;
  });
  const nha = e => {
    if (!tay || e.pointerId !== tay.id) return; const t = tay; tay = null; ve.ngon(null); if (rut && !calm) rut.giu = false;
    if (t.lau) { const cu = st.reu, n = C.lau(st, ve.conReu()); if (cu > 0 && !n) C.chamNgay(st, gio()); luu(); if (cu > 0 && !n) { ve.sang(22); Am.play('lon'); buzz(14); nhac('Kính sạch bong!', 1800); } lamMoi(); return; }
    if (e.type === 'pointercancel' || t.di > 12) return; const m = t.m; if (m === 'nuoc') return; if (m !== 'be' && m !== 'ca') { if (m === 'dan' || m === 'so') dong(); return; }
    const ma = ve.gan(t.x0, t.y0); if (ma) { const f = con(ma); C.choi(st, f); ve.vui(ma); Am.play('quay', {x: t.x0 / 450}); buzz(8); luu(); if (f.het) moTien(f); else moCa(ma); } else if (m === 'ca') dong(); else { ve.loe(t.x0, t.y0, 4); Am.play('giot', {x: t.x0 / 450}); }
  };
  cham.addEventListener('pointerup', nha); cham.addEventListener('pointercancel', nha);
  $('vAn').onclick = () => { if (!ve.dangTien) choAn(); }; $('vNuoc').onclick = () => { if (!ve.dangTien) moNuoc(); }; $('vCa').onclick = () => { if (!ve.dangTien) moDan(); }; $('vSo').onclick = () => { if (!ve.dangTien) moSo(); };
  $('lui').onclick = () => { if (window.LumaBack) LumaBack.back(); };
  if (window.LumaBack) LumaBack.add(() => { const m = manNay(); if (m === 'be') return false; if (ve.dangTien) return true; if (m === 'ten') { moCa(xemCa); return true; } dong(); return true; });

  /* ---------- nhịp ---------- */
  function troi() { const het = C.tick(st, gio()); if (het.length) luu(); if (manNay() === 'be' && !ve.dangTien && !(window.LumaConfirm && LumaConfirm.isOpen && LumaConfirm.isOpen())) { const f = st.ca.find(x => x.het); if (f) moTien(f); } }
  function khung(now) {
    requestAnimationFrame(khung); const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now; if (document.hidden) return; chayNuoc(dt); if ((giay += dt) >= 1) { giay = 0; troi(); if (!tay) lamMoi(); if (now % 5000 < 1100) ve.dat(st.ca); } ve.khung(dt);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { luu(); return; } if (!TAM) { st = C.docLuu(lsJ('lpCanhState')); ve.dat(st.ca); } calm = !!prefs().calm || calm; troi(); lamMoi(); }); addEventListener('pagehide', luu); addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
  addEventListener('storage', e => { if (e.key === 'lpPrefs') { calm = !!prefs().calm; ve.calm(calm); } });

  if (!TAM) { const t = trai(); if (lsJ('lpFishState') && C.donTrai(st, t)) lsSet('lpFishState', t); }      // lần trước đứt giữa chừng thì dọn nốt
  C.tick(st, gio()); doKhung(); ve.dat(st.ca); mo('be'); lamMoi(); troi(); luu();
  const sap = C.song(st).find(f => f.doi >= C.SAP_VE); if (sap && manNay() === 'be') nhac(sap.ten ? sap.ten + ' sắp về biển.' : 'Có một con sắp về biển.', 3600);
  if (MAU) { const e = $('tua'); e.hidden = false; e.innerHTML = '<button data-h="3">+3h</button><button data-h="24">+1d</button>'; e.querySelectorAll('button').forEach(b => { b.onclick = () => { lech += b.dataset.h * C.GIO; troi(); ve.dat(st.ca); lamMoi(); }; }); }
  Am.canh('chon'); Am.be('tropical'); window.CANH = {get st() { return st; }, ve, moCa, moDan, moSo, moNuoc, choAn, dong, troi, lamMoi, luu, tua(h) { lech += h * C.GIO; troi(); ve.dat(st.ca); lamMoi(); }, get rut() { return rut; }};
  if (window.LumaScene && LumaScene.wait) { const i = new Image(); LumaScene.wait(new Promise(r => { i.onload = i.onerror = r; i.src = 'img/be-thuysinh.webp'; setTimeout(r, 2500); })); }
  requestAnimationFrame(khung);
})();
