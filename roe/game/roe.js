/* LUMA ROE — điều khiển: màn chờ, ngắm bắn, vòng lặp, kết quả, nối Plaza. Luật ở core/roe.js, vẽ ở game/ve.js. */
(function () {
  'use strict';
  const C = window.ROE_CORE, B = window.ROE_BOT, MAN = window.ROE_MAN, V = window.RoeVe, LV = window.LumaLive, $ = id => document.getElementById(id);
  const K_SAVE = 'lpRoeState', K_SW = 'lpSharedWallet', K_PREFS = 'lpPrefs', K_CA = 'lpRoeFish', Q = new URLSearchParams(location.search);
  const lsJ = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }, lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const todayIso = () => new Date().toLocaleDateString('sv-SE'), fmt = n => Number(n).toLocaleString();
  let pn = null, pt = -1e9; const prefs = () => { const t = performance.now(); if (!pn || t - pt > 500) { pt = t; pn = Object.assign({sfx: true, music: true, hap: true, calm: false, mvol: .8}, lsJ(K_PREFS) || {}); } return pn; };
  const it = matchMedia('(prefers-reduced-motion: reduce)'), calm = () => { const c = prefs().calm; return c === undefined || c === null ? it.matches : !!c; };
  const buzz = p => { try { if (prefs().hap && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p); } catch (e) {} };
  const Snd = (n, a) => { if (window.RoeSound) RoeSound.play(n, a); };
  const readWallet = () => { const s = lsJ(K_SW); return s && typeof s.gold === 'number' ? {chips: Math.max(0, Math.floor(s.chips || 0)), gold: Math.max(0, Math.floor(s.gold || 0))} : {chips: 20000, gold: 5}; };
  const addGold = n => { const c = readWallet(); if (n) lsSet(K_SW, {chips: c.chips, gold: c.gold + n, updatedAt: Date.now(), source: 'roe'}); };
  const showGold = () => { $('goldNum').textContent = fmt(readWallet().gold); };
  let save = C.normalizeSave(lsJ(K_SAVE)); C.rollDay(save, todayIso()); const persist = () => { if (!window.LumaXem) lsSet(K_SAVE, save); };

  /* ---------- cá trong Bể Cảnh ở Reef (cùng cách với Swim) ---------- */
  let caVan = null, conChuyen = 0;
  function caCo() {                                                               // loài → màu mạnh nhất đang có ở Bể Cảnh. Trong ván thì giữ nguyên như lúc vào: cá hết đời giữa ván vẫn trọn ván
    if (caVan && g && (mode === 'choi' || mode === 'dung')) return caVan;
    const k = CANH_CORE.kyNang({doc: lsJ, ghi: (a, b) => { if (!window.LumaXem) lsSet(a, b); }}, Date.now()), o = {}; conChuyen = k.con;
    for (const id in k.ca) if (C.PERKS[id]) { const c = k.ca[id]; o[id] = {pw: C.VARIANT_POWER[c.v] || 1, v: c.v, trai: c.trai}; } return caVan = o;
  }
  const dsCa = o => { const a = Object.keys(C.PERKS).filter(k => o[k]); return a.length ? a : ['none']; };
  const caNay = o => { const p = lsJ(K_CA), a = dsCa(o); return a.includes(p) ? p : a[0]; };
  const anhCa = (id, v) => '../fish/sprites/' + (id === 'none' ? 'guppy' : id) + '-' + (v === 'gold' || v === 'rainbow' ? v : 'normal') + '.webp';

  /* ---------- trạng thái ---------- */
  let g = null, g2 = null, bot = null, mode = 'cho', muc = 0, man = null, kq = null, dem = null, choBan = null, choT = 0, bangMo = false, botR = 1, ket = 0;      // mode: cho | choi | dung | xong | xem
  const ov = $('roOv');
  function man_(html, lop) { ov.className = 'roOv' + (lop ? ' ' + lop : ''); ov.innerHTML = html; ov.hidden = !html; ov.scrollTop = 0; document.body.classList.toggle('ov', !!html); }
  let machT = 0; function mach(t, s, cao) { const m = $('mach'); m.textContent = t; m.classList.toggle('cao', !!cao); m.hidden = !t; m.style.animation = 'none'; void m.offsetWidth; m.style.animation = ''; clearTimeout(machT); if (t) machT = setTimeout(() => { m.hidden = true; }, (s || 2.2) * 1000); }
  const VG = n => '<span class="vg"><i class="goldDot"></i>' + n + '</span>', SAO = '<path d="M12 2.6l2.9 6 6.600.900-4.800 4.600 1.200 6.500L12 17.500l-5.900 3.100 1.200-6.500L2.500 9.500l6.600-.900z"/>';

  /* ---------- màn chờ ---------- */
  const CD = [['vt', 'Vô tận'], ['gd', 'Giải đố'], ['ngay', 'Thử thách ngày'], ['dau', 'Đấu bot']], MUC = ['Dễ', 'Vừa', 'Khó'];
  function cdInfo() {
    const c = save.cheDo;
    if (c === 'gd') return '<p>Dọn sạch bàn với số trứng có hạn</p><p>Đã có <b>' + C.tongSao(save) + '</b>/90 sao, mỗi sao mới ' + VG('+1') + '</p>';
    if (c === 'ngay') return '<p>Mọi người chung một bàn, mỗi ngày một lượt, Vàng gấp đôi</p><p>' + (C.dailyLeft(save, todayIso()) ? 'Hôm nay chưa chơi' : 'Hôm nay <b>' + fmt(save.ngay.score) + '</b> điểm') + '</p>';
    if (c === 'dau') return '<div class="mucs" role="group" aria-label="Mức đối thủ">' + MUC.map((m, i) => '<button type="button" data-muc="' + i + '" class="' + (i === save.dau.muc ? 'on' : '') + '" aria-pressed="' + (i === save.dau.muc) + '">' + m + VG('+' + C.DAU_GOLD[i]) + '</button>').join('') + '</div><p>Nở nhiều một lúc để đẩy đàn trứng của bot xuống</p>';
    return '<p>' + (save.best ? 'Kỷ lục <b>' + fmt(save.best) + '</b>' : 'Đừng để trứng chạm vạch đỏ') + '</p><p class="moc">' + C.MOC.filter((m, i) => i % 2).map(m => '<span>' + fmt(m.score) + ' ' + VG('+' + m.gold) + '</span>').join('') + '</p>';
  }
  function caHtml() {
    const o = caCo(), id = caNay(o), p = C.PERKS[id], c = o[id] || {pw: 1, v: 'normal'}, nhieu = dsCa(o).length > 1, nut = (d, t, s) => nhieu ? '<button type="button" data-ca="' + d + '" aria-label="' + t + '">' + s + '</button>' : '';
    const st = id === 'none' ? null : C.perkStats(id, c.pw)[0];
    return '<div class="caAnh">' + nut(-1, 'Cá trước', '‹') + '<button type="button" class="caXem" data-go="the" data-notip aria-label="Xem kỹ năng cá"><img class="v-' + c.v + '" src="' + anhCa(id, c.v) + '" alt=""></button>' + nut(1, 'Cá sau', '›') + '</div><b>' + (id === 'none' ? C.PERKS.guppy.name : p.name) + '</b><p>' +
      (save.cheDo !== 'vt' ? 'Chế độ này không dùng kỹ năng cá' : id === 'none' ? 'Đem cá về Bể Cảnh ở Reef để có kỹ năng' : p.text + '<small>' + st.label + ' ' + st.val + '</small>') + '</p>' + (save.cheDo === 'vt' && c.trai ? '<p class="chuyen">Còn ' + conChuyen + ' ngày, nên đem cá về Bể Cảnh</p>' : '');
  }
  /* thẻ chi tiết cá: mở từ màn chờ hoặc giữa ván (ván tạm dừng) */
  const MEO = {guppy: 'Để dành cho cụm lớn đang thiếu đúng một màu.', goldfish: 'Dùng khi chuỗi đang dài, điểm nhân chồng lên nhau.', neon: 'Bắn vào chỗ lẫn nhiều màu, cả cụm quanh đó cùng nở.', betta: 'Bắn sâu vào giữa đàn để phần dưới rụng cả chùm.', angel: 'Để dành lúc trứng sắp chạm vạch đỏ.', koi: 'Dùng khi chuỗi đang dài hoặc cần thở một nhịp.', discus: 'Bắn xuyên lên gốc chùm, cả chùm phía dưới sẽ rụng.', arowana: 'Để dành lúc trứng sắp chạm vạch đỏ.'};
  function theCa() {
    const van = mode === 'choi', o = caCo(), id = van ? g.cid : caNay(o), c = o[id] || {pw: 1, v: 'normal'}, p = C.PERKS[id], st = id === 'none' ? null : C.perkStats(id, c.pw)[0], co = van && g.need > 0, day = co && C.skillReady(g);
    if (van) { mode = 'dung'; V.ngam = null; dem = null; V.keo = 0; nhac(); V.xoaChu(); V.ve(g, 0, giay, calm()); } Snd('ca', {id: id === 'none' ? 'guppy' : id, k: 'chao'}); buzz(8);
    man_('<img class="theAnh v-' + c.v + '" src="' + anhCa(id, c.v) + '" alt=""><h2>' + (id === 'none' ? C.PERKS.guppy.name : p.name) + '</h2>' + (id === 'none' ? '<p class="theKn">Đang bơi cổ vũ cho bạn</p><p>Đem cá về Bể Cảnh ở Reef để có kỹ năng</p>' :
      '<p class="theKn">' + p.text + '</p><p>' + MEO[id] + '</p><p class="theNap">' + st.label + ' <b>' + st.val + '</b></p>' + (st.val !== st.base ? '<p class="theNho">Màu hiếm nạp nhanh hơn, cá thường cần ' + st.base + '</p>' : '')) +
      (co ? '<div class="theVach" role="img" aria-label="Đã nạp ' + g.nap + '/' + g.need + '"><i style="width:' + (g.nap / g.need * 100).toFixed(1) + '%"></i></div><p>' + (day ? 'Đã đầy, dùng được rồi' : 'Đã nạp ' + g.nap + '/' + g.need) + (g.dungKn ? ' · Đã dùng ' + g.dungKn + ' lần' : '') + '</p>' : id !== 'none' && (van || save.cheDo !== 'vt') ? '<p>Chế độ này không dùng kỹ năng cá</p>' : '') +
      '<button type="button" class="btnGold" data-go="' + (day ? 'dungkn' : van ? 'tiep' : 'cho') + '">' + (day ? 'DÙNG NGAY' : van ? 'CHƠI TIẾP' : 'ĐÃ HIỂU') + '</button>' + (day ? '<button type="button" data-go="tiep">Chơi tiếp</button>' : ''), 'the');
  }
  const nutBd = () => save.cheDo === 'gd' ? 'CHỌN MÀN' : save.cheDo === 'ngay' && !C.dailyLeft(save, todayIso()) ? 'MAI CHƠI TIẾP' : 'BẮT ĐẦU';
  function showReady() {
    g = g2 = bot = null; mode = 'cho'; V.xoa(); hud(); C.rollDay(save, todayIso()); document.body.className = 'cho'; nhac();
    man_('<img class="roLogo" src="img/logo.webp?v=1" alt="LUMA ROE"><div class="caHop" id="caChon">' + caHtml() + '</div><div class="cds" role="group" aria-label="Chế độ chơi">' + CD.map(([id, t]) => '<button type="button" data-cd="' + id + '"><img src="img/cd-' + id + '.webp?v=1" alt="" draggable="false"><span>' + t + (id === 'ngay' && !C.dailyLeft(save, todayIso()) ? ' <em>✓</em>' : '') + '</span></button>').join('') + '</div><div id="cdInfo"></div><button type="button" class="btnGold" id="goBtn"></button><p>Hôm nay ' + VG(save.goldToday + '/' + C.DAILY_GOLD_CAP) + '</p><button type="button" data-go="hd">Hướng dẫn</button>', 'men'); chonCd(save.cheDo);
  }
  function chonCd(id) { save.cheDo = id; persist(); ov.querySelectorAll('[data-cd]').forEach(b => { const on = b.dataset.cd === id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); $('cdInfo').innerHTML = cdInfo(); $('caChon').innerHTML = caHtml(); $('goBtn').textContent = nutBd(); $('goBtn').disabled = id === 'ngay' && !C.dailyLeft(save, todayIso()); }
  const mo = i => i <= 1 || !!save.man[i - 1];
  function showMap() {
    g = null; mode = 'cho'; hud(); document.body.className = 'cho'; const nay = MAN.findIndex(m => !save.man[m.id]) + 1, co = caCo(), cid = caNay(co), cv0 = (co[cid] || {v: 'normal'}).v, caMap = '<img class="caMap v-' + cv0 + '" src="' + anhCa(cid, cv0) + '" alt="">';
    man_('<h2>Giải đố</h2><p>Đã có <b>' + C.tongSao(save) + '</b>/90 sao</p><div class="mans">' + MAN.map(m => { const s = save.man[m.id] || 0; return '<button type="button" data-man="' + m.id + '" class="' + (m.id === nay ? 'nay' : '') + '"' + (mo(m.id) ? '' : ' disabled') + ' aria-label="Màn ' + m.id + ', ' + s + ' sao"><i style="background-image:url(' + quaUrl('t' + (m.id - 1) % 6) + ')">' + m.id + '</i>' + (m.id === nay ? caMap : '') + '<small>' + '★'.repeat(s) + '</small></button>'; }).join('') + '</div><button type="button" data-go="cho">Đổi chế độ</button>', 'ban'); document.body.classList.remove('cho'); mode = 'map';
  }
  const quaN = {}, quaUrl = t => V.A.bo ? quaN[t] = quaN[t] || V.anhQua(t, 108) : V.anhQua(t, 108);
  function huongDan() {
    man_('<h2>Cách chơi</h2><p>Chạm lên bàn để ngắm, thả tay để bắn. Hoặc kéo ná lùi lại như ná thật.</p><p>Ba trứng cùng màu chạm nhau thì <b>nở</b>. Trứng mất chỗ bám <b>rụng cả chùm</b>, điểm gấp đôi.</p><p>Chạm trứng chờ bên phải để đổi viên đang cầm.</p><p>Nở liền tay thì điểm nhân tới <b>×5</b>.</p><p>Trứng chạm vạch đỏ, <b>cá mẹ</b> trồi lên: còn 2 giây để gỡ.</p><p><b>Trứng đá</b> không nở, chỉ rụng khi mất chỗ bám.</p><p>Bắn trúng <b>mực con</b> để lấy quà, để nó thoát thì nó phun mực đổi màu trứng.</p><p>Cá nuôi ở Reef bơi cạnh ná, trứng nở làm đầy vòng sáng quanh cá. <b>Chạm vào cá</b> để xem kỹ năng, vòng đầy thì chạm để dùng.</p><p><b>Đấu bot</b>: bàn nhỏ phía trên là của bot. Nở nhiều một lúc thì đàn trứng của bot tụt xuống.</p><button type="button" class="btnGold" data-go="cho">ĐÃ HIỂU</button>', 'hd');
  }

  /* ---------- bắt đầu, kết thúc ---------- */
  function start(o) {
    V.xoa(); kq = null; choBan = null; ket = 0; const co = caCo(), id = caNay(co); g2 = bot = null; man = null;
    const m = (o && o.mode) || save.cheDo, moi = Date.now() + '-' + Math.random();
    if (m === 'gd') { man = MAN[(o.man || 1) - 1]; g = C.make({mode: 'gd', man, seed: man.id}); }
    else if (m === 'ngay') { if (!C.dailyLeft(save, todayIso())) return showReady(); g = C.make({mode: 'ngay', seed: todayIso()}); g.ngay = todayIso(); }
    else if (m === 'dau') { muc = save.dau.muc; g = C.make({mode: 'dau', seed: moi}); g2 = C.make({mode: 'dau', seed: moi}); botR = C.hash(moi); bot = B.nguoi(g2, B.DAU[muc], () => { botR = (Math.imul(botR, 1103515245) + 12345) & 0x7fffffff; return botR / 0x7fffffff; }); }
    else g = C.make({mode: 'vt', seed: Q.get('hat') || moi, ca: id, pw: co[id] ? co[id].pw : 1});
    { const c = co[id] || {v: 'normal'}; g.cid = id; g.anh = [anhCa(id, c.v), c.v, id]; V.datCa(...g.anh); } vungBien(true);
    mode = 'choi'; man_(''); document.body.className = m === 'dau' ? 'dau' : ''; V.goc = undefined; dat(); hudK = ''; hud(); nhac(); Snd('cham'); if (LV && LV.full) LV.full();
    soSang = -9; if (save.hoc && !save.xemCa && g.need && !window.LumaXem) mach('Chạm vào cá để xem kỹ năng', 4);
    if (!save.hoc) { mach('Chạm lên bàn để ngắm, thả tay để bắn', 5); } else if (m === 'gd') mach('Dọn sạch bàn với ' + g.left + ' trứng');
  }
  /* vùng biển theo cấp: hai lớp nền thay nhau hiện */
  const VUNG = [['bg1', 'Rạn nông'], ['bg', 'Khe vực'], ['bg3', 'Cung điện chìm'], ['bg4', 'Vực lửa']]; let vungNay = -1, lopNen = 0;
  const vungCua = () => g.mode === 'gd' ? Math.min(3, Math.floor((g.man - 1) / 8)) : g.mode === 'dau' ? [0, 2, 3][muc] : g.lv >= 13 ? 3 : g.lv >= 8 ? 2 : g.lv >= 4 ? 1 : 0;
  function vungBien(im) {
    const v = vungCua(), url = k => 'img/' + VUNG[k][0] + '.webp?v=1'; if (v === vungNay) return; vungNay = v; V.vung = v; const n = document.querySelectorAll('.roNen'); lopNen ^= 1; n[lopNen].style.backgroundImage = 'url(' + url(v) + ')'; n[lopNen].classList.add('on'); n[lopNen ^ 1].classList.remove('on');
    if (!im) { V.chu(VUNG[v][1], 225, 330, 34, '#ffe9a8', .35); Snd('vung'); } if (v < 3 && g.mode !== 'gd' && g.mode !== 'dau') { const a = new Image(); a.src = url(v + 1); }
  }
  function dat() { const sh = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sh')) || 900; V.oy = g && g.mode === 'gd' ? 126 + (sh - 800) * .5 : sh - 670; $('stage').style.setProperty('--oy', V.oy + 'px'); }
  addEventListener('resize', () => setTimeout(dat, 0));
  function xongVan(thang) {                                                         // ghi kết quả ngay, rồi mới diễn
    if (mode !== 'choi') return; mode = 'xong'; V.ngam = null; dem = null; V.keo = 0; choBan = null;
    if (!window.LumaXem) { kq = C.nhan(save, g, g.ngay || todayIso(), {thang, muc}); kq.thang = thang; save.hoc = 1; persist(); addGold(kq.gold); }
    V.caSo(0); if (thang) { Snd('thang'); buzz([30, 60, 30]); ket = 1.3; if (g.mode === 'dau') { V.noHet(g); ket = 1.7; } setTimeout(() => V.caVui(), 250); } else if (g.mode === 'gd') { Snd('thua'); ket = 1; } else { V.quet(g); Snd('me'); buzz([60, 40, 120]); V.lac = 1; ket = 1.7; }
  }
  function showEnd() {
    if (window.LumaXem) return; ket = 0; const m = g.mode, gd = m === 'gd', so = [], sao = gd && g.won ? '<div class="saos" aria-label="' + g.stars + ' sao">' + [1, 2, 3].map(i => '<svg viewBox="0 0 24 24" class="' + (i <= g.stars ? 'on' : '') + '" style="animation-delay:' + (i * .22) + 's">' + SAO + '</svg>').join('') + '</div>' : '';
    const tua = gd ? (g.won ? 'Sạch bàn!' : 'Hết trứng rồi') : m === 'dau' ? (kq.thang ? 'Thắng rồi!' : 'Bot thắng ván này') : kq.kyLuc ? 'Kỷ lục mới!' : 'Cá mẹ đã về';
    so.push([g.no, 'trứng nở'], ['×' + C.heSo(g.maxCombo), 'chuỗi cao nhất'], [g.rung, 'trứng rụng']); const sau = gd && g.won && man.id < MAN.length;
    man_('<h2>' + tua + '</h2>' + sao + (gd ? (g.won ? '' : '<p>Còn ' + C.dem(g) + ' trứng trên bàn</p>') : m === 'dau' ? '' : '<div class="kqDiem' + (kq.kyLuc ? ' kl' : '') + '" id="kqDiem">' + fmt(g.score) + '</div>') + (!gd && m !== 'dau' && !kq.kyLuc && kq.cu ? '<p>Kỷ lục ' + fmt(Math.max(kq.cu, g.score)) + '</p>' : '') +
      (g.dungKn ? '<p>' + C.PERKS[g.ca].name + ' đã giúp ' + g.dungKn + ' lần</p>' : '') + '<div class="kqSo">' + so.map(x => '<div><b>' + x[0] + '</b>' + x[1] + '</div>').join('') + '</div>' + (kq.gold ? '<div class="kqVang"><i class="goldDot"></i>+' + kq.gold + '</div>' : '') + '<p>Hôm nay ' + save.goldToday + '/' + C.DAILY_GOLD_CAP + '</p>' +
      '<button type="button" class="btnGold" data-go="' + (sau ? 'sau' : m === 'ngay' ? 'cho' : 'lai') + '">' + (sau ? 'MÀN SAU' : m === 'ngay' ? 'XONG' : 'CHƠI LẠI') + '</button><div class="roHang">' + (sau && g.stars < 3 ? '<button type="button" data-go="lai">Chơi lại lấy 3 sao</button>' : '') + (gd ? '<button type="button" data-go="map">Chọn màn</button>' : m === 'ngay' ? '' : '<button type="button" data-go="cho">Đổi chế độ</button>') + '</div>' + (window.LumaGoiY ? LumaGoiY.html('roe') : ''), 'kq'); V.dieuHanh(g.no); Snd('ca', {id: g.cid === 'none' ? 'guppy' : g.cid, k: 'vui'}); demDiem();
    if (gd && g.won) for (let i = 0; i < g.stars; i++) setTimeout(() => Snd('sao', {i}), 220 + i * 220);
    if (kq.gold) { const v = kq.gold; setTimeout(() => { if (ov.hidden) return; Snd('vang'); showGold(); if (window.LumaGold) LumaGold.gain(v, {from: ov.querySelector('.kqVang .goldDot') || {x: innerWidth / 2, y: innerHeight / 2}, to: readWallet().gold}); }, 700); }
  }
  function demDiem() {                                                              // điểm chạy lên trong một giây
    const d = $('kqDiem'), n = g.score; if (!d || n < 50) return; const xong = () => { d.textContent = fmt(n); if (kq.kyLuc) { d.classList.add('no'); Snd('kyluc'); buzz([20, 40, 20, 40, 60]); } }; if (calm()) return xong();
    const t0 = performance.now(); let nac = -1; (function chay() { if (!d.isConnected) return; const u = Math.min(1, (performance.now() - t0) / 950), e = 1 - Math.pow(1 - u, 3); d.textContent = fmt(Math.round(n * e)); const k = Math.floor(e * 11); if (k !== nac) { nac = k; Snd('dem', {k}); } if (u < 1) requestAnimationFrame(chay); else xong(); })();
  }
  function dung() {
    if (mode !== 'choi') return; mode = 'dung'; V.ngam = null; dem = null; V.keo = 0; nhac();
    man_('<h2>Tạm dừng</h2>' + (g.mode === 'gd' ? '<p>Màn ' + man.id + '</p>' : g.mode === 'dau' ? '' : '<p>' + fmt(g.score) + ' điểm</p>') + '<button type="button" class="btnGold" data-go="tiep">CHƠI TIẾP</button>' + (g.mode === 'ngay' ? '' : '<button type="button" data-go="bo-lai">Chơi lại</button>') + '<button type="button" data-go="set">Cài đặt</button><button type="button" data-go="bo">' + (g.mode === 'ngay' ? 'Kết thúc lượt hôm nay' : g.mode === 'gd' ? 'Chọn màn' : 'Đổi chế độ') + '</button>', 'dg');
  }
  function tiep() { if (mode !== 'dung') return; mode = 'choi'; man_(''); nhac(); }

  /* ---------- nút trong các màn ---------- */
  ov.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
    if (b.id === 'goBtn') return save.cheDo === 'gd' ? showMap() : start();
    if (d.cd) { Snd('cham'); buzz(6); return chonCd(d.cd); }
    if (d.muc) { save.dau.muc = +d.muc; Snd('cham'); return chonCd('dau'); }
    if (d.ca) return doiCa(+d.ca);
    if (d.man) return start({mode: 'gd', man: +d.man});
    const go = d.go; if (!go) return;
    if (go === 'the') theCa(); else if (go === 'dungkn') { tiep(); dungKn(); } else if (go === 'hd') huongDan(); else if (go === 'cho') showReady(); else if (go === 'map') showMap(); else if (go === 'tiep') tiep(); else if (go === 'sau') start({mode: 'gd', man: man.id + 1});
    else if (go === 'lai') start({mode: g.mode, man: man && man.id}); else if (go === 'set') LumaBang.open('settings');
    else if (go === 'bo-lai') LumaConfirm.lose({title: 'Chơi lại từ đầu?', okText: 'CHƠI LẠI'}).then(ok => { if (ok) start({mode: g.mode, man: man && man.id}); });
    else if (go === 'bo') { if (g.mode === 'ngay') LumaConfirm.lose({title: 'Kết thúc lượt hôm nay?', okText: 'KẾT THÚC'}).then(ok => { if (ok) { mode = 'choi'; g.over = true; man_(''); xongVan(false); } }); else LumaConfirm.lose({title: g.mode === 'gd' ? 'Chọn màn khác?' : 'Đổi chế độ?', okText: g.mode === 'gd' ? 'CHỌN MÀN' : 'ĐỔI CHẾ ĐỘ'}).then(ok => { if (ok) { if (g.mode === 'gd') showMap(); else showReady(); } }); }
  });
  function doiCa(d) { const o = caCo(), a = dsCa(o); lsSet(K_CA, a[(a.indexOf(caNay(o)) + d + a.length) % a.length]); Snd('cham'); buzz(6); $('caChon').innerHTML = caHtml(); }
  { let v = null; ov.addEventListener('pointerdown', e => { v = ov.classList.contains('men') ? {x: e.clientX, y: e.clientY} : null; }); ov.addEventListener('pointerup', e => { if (!v) return; const dx = e.clientX - v.x, dy = e.clientY - v.y; v = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4 && dsCa(caCo()).length > 1) doiCa(dx < 0 ? 1 : -1); }); }

  /* ---------- ngắm bắn ---------- */
  const cv = $('cv'), toado = e => { const r = cv.getBoundingClientRect(), k = r.width / 450; return [(e.clientX - r.left) / k, (e.clientY - r.top) / k - V.oy]; };
  function huong(e) {                                                               // trả góc bắn, hoặc null khi đang ở vùng hủy
    const [px, py] = toado(e), dx = px - C.SX, dy = py - C.SY; if (dem.na && dy > 10) { const L = Math.hypot(dx, dy); if (L < 16) return null; V.keo = Math.min(1, L / 60); return Math.atan2(-dy, -dx); }
    if (dy > -26) return null; V.keo = Math.min(1, .55 + Math.hypot(dx, dy) / 900); return Math.atan2(dy, dx);
  }
  function ngam(e) { const a = huong(e); if (a === null) { V.ngam = null; V.goc = undefined; V.keo = 0; dem.a = null; return; } const b = C.kep(a); if (dem.a === null || Math.abs(b - dem.nac) > .06) { dem.nac = b; Snd('keo'); } dem.a = b; V.goc = b; V.ngam = g.cur ? C.trace(g, b) : null; }
  cv.addEventListener('pointerdown', e => { if (mode !== 'choi' || dem || bangMo || (e.button | 0) > 0) return; RoeSound.unlock(); const [px, py] = toado(e); if (py < -V.oy + 60) return; dem = {id: e.pointerId, a: null, nac: 9, na: py > C.SY - 26}; try { cv.setPointerCapture(e.pointerId); } catch (x) {} ngam(e); });
  cv.addEventListener('pointermove', e => { if (dem && dem.id === e.pointerId) ngam(e); });
  const nha = (e, bo) => { if (!dem || dem.id !== e.pointerId) return; const a = dem.a; dem = null; V.ngam = null; V.keo = 0; if (bo || a === null || mode !== 'choi') return; if (!ban(a)) { choBan = a; choT = .4; } };
  cv.addEventListener('pointerup', e => nha(e)); cv.addEventListener('pointercancel', e => nha(e, true));
  function ban(a) { if (!C.shoot(g, a)) return false; V.bat(); buzz(8); if (!save.hoc && g.shots === 2) mach('Chạm trứng chờ bên phải để đổi màu', 4); return true; }
  $('btnDoi').addEventListener('click', () => { if (mode === 'choi' && C.swap(g)) buzz(6); });
  function dungKn() { if (mode === 'choi' && !C.useSkill(g)) mach('Bắn viên phép đang cầm trước đã'); }
  { let t = 0, giu = false; const b = $('btnCa');                                   // chạm: đầy thì dùng, chưa đầy thì xem thẻ; nhấn giữ: luôn xem thẻ
    b.addEventListener('pointerdown', () => { giu = false; clearTimeout(t); t = setTimeout(() => { if (mode === 'choi') { giu = true; xemThe(); } }, 420); });
    for (const e of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(e, () => clearTimeout(t));
    b.addEventListener('click', () => { clearTimeout(t); if (giu) { giu = false; return; } if (mode !== 'choi') return; if (C.skillReady(g)) dungKn(); else xemThe(); }); }
  function xemThe() { if (!save.xemCa) { save.xemCa = 1; persist(); } theCa(); }
  addEventListener('keydown', e => { if (mode === 'choi' && e.code === 'Space') { e.preventDefault(); C.swap(g); } });

  /* ---------- sự kiện của luật → hình và tiếng ---------- */
  const TANG = {cau: 'Trứng bảy màu!', no: 'Nhum nổ!', dung: 'Đàn trứng đứng lại!'};
  let quetCa = false, soSang = -9, tiengT = -9, napT = -9, roiT = -9;
  V.khiNap = () => { if (giay - napT > .07) { napT = giay; Snd('nap', {k: g && g.need ? g.nap / g.need : 0}); } }; V.khiRoi = () => { if (giay - roiT > .045) { roiT = giay; Snd('nuoc'); } };
  function dien(ev) {
    const c = calm();
    for (let i = 0; i < ev.length; i++) { const e = ev[i];
      if (LV && LV.on && e.t !== 'tuong') LV.ev(e);
      if (e.t === 'ban') Snd('ban', e); else if (e.t === 'tuong') { Snd('tuong'); }
      else if (e.t === 'dap') { Snd('dap'); if (!c) V.dam(e.x, e.y, 7, e.x - e.tx + (e.vx || 0), e.y - e.ty + (e.vy || 0)); if (e.sp === 'no') { Snd('nhum'); V.vongTo(e.x, e.y, '#ff7a3c', 120); V.lac = .8; buzz(30); } }
      else if (e.t === 'no') { const nn = e.a.length + e.b.length; V.no(e, quetCa); quetCa = false; Snd('no', {n: e.a.length, combo: e.combo}); if (e.b.length) Snd('rung', {n: e.b.length}); if (g.need) V.caHut(e.a.concat(e.b));
        if (nn >= 8 || (e.x > soSang && e.x > 1)) { V.caVui(); if (giay - tiengT > 2.5) { tiengT = giay; Snd('ca', {id: g.cid === 'none' ? 'guppy' : g.cid, k: 'vui'}); } } soSang = e.x; if (e.b.length >= 8 && !c) V.chamT = .22; buzz(e.b.length > 5 ? [14, 30, 20] : 14); if (window.LumaXem && LV.hay && e.b.length > 7) LV.hay(3); if (e.b.length > 7) V.lac = Math.max(V.lac, .5); if (e.b.length >= 10) V.chu('Rụng ' + e.b.length + ' trứng!', 225, 300, 34, '#fff', .15); }
      else if (e.t === 'xuyen') { V.vongTo(e.x, e.y, '#7ff6ff', 30); Snd('dap'); }
      else if (e.t === 'doi') Snd('doi'); else if (e.t === 'dut') { if (e.combo > 2) Snd('dut'); }
      else if (e.t === 'cap') { Snd('cap'); vungBien(); V.chu('Cấp ' + e.lv, 225, 260, 30, '#8ff0ff', .2); }
      else if (e.t === 'muc') { Snd('muc'); if (save.muc < 2 && !g.muc) mach('Bắn trúng mực con để lấy quà'); }
      else if (e.t === 'bat') { Snd('bat'); V.vongTo(e.x, e.y, '#ff7ad9', 60); V.chu('+' + e.d, e.x, e.y, 26, '#ffd0f2'); mach(TANG[e.q]); buzz([10, 30, 10]); }
      else if (e.t === 'phun') { Snd('phun'); e.a.forEach(q => V.vongTo(q.x, q.y, '#5a2a8c', 36)); mach('Mực phun, trứng đổi màu'); }
      else if (e.t === 'kn') { Snd('kn'); Snd('ca', {id: e.id, k: 'kn'}); const kt = ev[i + 1], th = C.thap(g); quetCa = e.id === 'arowana'; V.caDien(e.id, quetCa && kt && kt.t === 'no' && kt.a.length ? kt.a.reduce((n, q) => n + q.y, 0) / kt.a.length : th < 0 ? 200 : C.cy(g, th)); mach(C.PERKS[e.id].text, 2.2, th < 0 || C.cy(g, th) < 380); buzz([12, 24, 30]); }
      else if (e.t === 'nguy') { V.caSo(1); Snd('nguy'); buzz([40, 60, 40]); mach('Cá mẹ đang tới, gỡ trứng ở vạch đỏ!', 2); }
      else if (e.t === 'thoat') { V.caSo(0); V.caVui(); Snd('cap'); mach('Thoát rồi!', 1.2); }
      else if (e.t === 'day' && g2 && mode === 'choi') { C.push(g2, e.n); if (e.n > .25 && giay - dayT > 1.5) { dayT = giay; V.chu('Đẩy bot xuống!', 225, 478, 22, '#ffd36a', .1); } }
      else if (e.t === 'het') { if (mode === 'choi') xongVan(!!e.won); else if (mode === 'xem' && !e.won && g.mode !== 'gd') { V.quet(g); Snd('me'); } }
    }
  }

  /* ---------- vòng lặp ---------- */
  let hudK = '', caK = '';
  function hud() {
    const c = g && mode !== 'cho' && mode !== 'map'; $('hud').hidden = !c; $('btnDoi').hidden = !c || !g.next; $('btnCa').hidden = !c; $('ban2').hidden = !(c && g2); if (!c) { hudK = ''; caK = ''; return; }
    const x = C.heSo(g.combo), k = [g.score, x, g.lv, g.left, Math.ceil(g.dung), Math.ceil(g.doi), g.mode, muc].join(); if (k !== hudK) { hudK = k;
      $('diem').textContent = g.mode === 'gd' ? 'Màn ' + g.man : g.mode === 'dau' ? 'Bot' : fmt(g.score); $('phu').innerHTML = (g.mode === 'gd' ? '<i>Còn ' + g.left + ' trứng</i>' : g.mode === 'dau' ? '<i>' + MUC[muc] + '</i>' : '<i>Cấp ' + g.lv + '</i>') + (x > 1 ? ' <em>×' + x + '</em>' : '') + (g.doi > 0 ? ' <em>Gấp đôi ' + Math.ceil(g.doi) + '</em>' : '') + (g.dung > 0 ? ' <em>Đứng yên ' + Math.ceil(g.dung) + '</em>' : ''); }
    { const k2 = C.skillReady(g) ? 1 : 0; if (k2 !== caK) { if (k2 && caK === 0) { Snd('day'); buzz([10, 30, 16]); } caK = k2; $('btnCa').setAttribute('aria-label', k2 ? 'Dùng kỹ năng cá' : 'Xem kỹ năng cá'); } }
  }
  /* trứng càng gần vạch đỏ thì tim đập càng nhanh, nhạc nền nhỏ lại */
  let timT = 0, timN = 0, nhoNhac = 0; function nhip(dt) { const k = mode === 'choi' && g && !g.over && !bangMo ? (g.dg > 0 ? 1 : V.gan) : 0; if (Math.abs(k - nhoNhac) > .12 || (!k && nhoNhac)) { nhoNhac = k; if (bgm && !bgm.paused && !keoNhac) keoNhac = setInterval(dan, 50); } if (k < .22) { timT = 0; return; } if ((timT -= dt) <= 0) { timT = 1.05 - .6 * k; Snd('tim', {k, n: timN++}); } }
  let cu = 0, giay = 0, dayT = -9; const doF = Q.has('fps') ? [] : null;
  function khung(now) {
    requestAnimationFrame(khung); let dt = Math.min(.05, (now - cu) / 1000 || 0); cu = now; giay += dt; if (V.chamT > 0) { V.chamT -= dt; dt *= .3; } nhip(dt);
    if ((mode === 'choi' || mode === 'xem') && g && !g.over && !bangMo) {
      if (mode === 'choi') {
        if (bot && !g2.over) { bot.buoc(dt); C.step(g2, dt); for (const e of C.drain(g2)) if (e.t === 'day') { C.push(g, e.n); mach('Bot đẩy đàn trứng xuống!', 1.2); Snd('xo'); V.lac = Math.max(V.lac, .3); } if (g2.over) { g.over = true; xongVan(true); } }
        C.step(g, dt); if (choBan !== null) { choT -= dt; if (ban(choBan) || choT < 0) choBan = null; } dien(C.drain(g)); if (dem && dem.a !== null && g.cur && !g.ball) V.ngam = C.trace(g, dem.a); else if (g.ball) V.ngam = null;
      } else { C.step(g, dt); C.drain(g); }
      hud(); if (g2) V.veBan2($('ban2'), g2);
    }
    if (mode !== 'cho' && mode !== 'map' && mode !== 'dung' && g) { const t0 = performance.now(); V.ve(g, dt, giay, calm()); if (doF) { doF.push(dt * 1000, performance.now() - t0); if (doF.length >= 240) { const f = doF.filter((x, i) => i % 2 === 0), w = doF.filter((x, i) => i % 2); $('fps').hidden = false; $('fps').textContent = 'lpz ' + Math.round(1000 / (f.reduce((a, b) => a + b, 0) / f.length)) + ' fps · vẽ ' + (w.reduce((a, b) => a + b, 0) / w.length).toFixed(1) + ' ms · ' + (window.LumaGfx ? LumaGfx.tier() : ''); doF.length = 0; } } }
    if (mode === 'xong' && ket > 0 && (ket -= dt) <= 0) showEnd();
  }

  /* ---------- nhạc ---------- */
  let bgm = null, cham = false, keoNhac = 0;
  const toNhac = () => { const p = prefs(); return Math.min(1, (p.mvol == null ? .8 : p.mvol) * (mode === 'choi' ? .55 * (1 - .5 * nhoNhac) : .35)); };
  // đổi giữa màn chờ và ván: độ to đi dần, không nhảy bậc
  function dan() { if (!bgm) { clearInterval(keoNhac); keoNhac = 0; return; } const v = LumaVol.get(bgm), d = toNhac() - v; if (Math.abs(d) <= .015) { LumaVol.set(bgm, toNhac()); clearInterval(keoNhac); keoNhac = 0; } else LumaVol.set(bgm, v + Math.sign(d) * .015); }
  function nhac() { const p = prefs(), on = cham && p.music !== false && !document.hidden && !window.LumaXem; if (!on) { if (bgm) bgm.pause(); return; } if (!bgm) { bgm = new Audio('audio/bgm-roe.m4a?v=1'); bgm.loop = true; LumaVol.set(bgm, 0); bgm.onerror = () => { bgm = null; cham = false; }; } if (!keoNhac) keoNhac = setInterval(dan, 50); const r = bgm.play(); if (r && r.catch) r.catch(() => {}); }
  addEventListener('pointerdown', () => { RoeSound.unlock(); if (!cham) { cham = true; nhac(); } }, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) dung(); nhac(); });
  addEventListener('storage', () => { pn = null; nhac(); showGold(); });
  addEventListener('lumabang', e => { bangMo = !!e.detail; pn = null; if (e.detail) dung(); else { showGold(); nhac(); if (mode === 'cho' && ov.classList.contains('men')) showReady(); } });

  /* ---------- nối Plaza ---------- */
  LumaConfirm.risk(() => !g || g.over || !['choi', 'dung'].includes(mode) || !g.shots ? null : {lines: [g.mode === 'ngay' ? 'Rời bây giờ là mất lượt Thử thách ngày hôm nay.' : g.mode === 'dau' ? 'Rời bây giờ là bỏ ván đấu này.' : 'Ván đang chơi sẽ bị bỏ.'], done: () => { if (g.mode === 'ngay') { mode = 'choi'; g.over = true; xongVan(false); } }});
  LumaBack.add(() => {                                                              // ‹ và Back của máy: lùi đúng một bước
    if (mode === 'choi') { dung(); return true; } if (mode === 'dung') { tiep(); return true; }
    if (mode === 'xong') { if (ket > 0) return true; if (g.mode === 'gd') showMap(); else showReady(); return true; }
    if (mode === 'map' || ov.classList.contains('hd') || ov.classList.contains('the')) { showReady(); return true; } return false;
  });
  const kqXem = () => g.mode === 'dau' ? {k: kq.thang ? 'thang' : 'thua', w: +!!kq.thang} : g.mode === 'gd' ? (g.won ? {k: 'man', w: 1, sao: g.stars} : {k: 'luot'}) : {k: 'luot', n: g.score, u: 'd', rec: kq.kyLuc ? 1 : 0};      // mã kết quả cho người xem: docs/KE-HOACH-XEM-BAN-2.md
  if (LV) LV.game({id: 'roe', rate: 5, label: () => g && mode !== 'cho' && mode !== 'map' ? CD.find(c => c[0] === g.mode)[1] : 'Màn chờ',
    snap: () => !g || mode === 'cho' || mode === 'map' ? {st: 'ready'} : {st: mode === 'dung' ? 'paused' : g.over ? 'over' : 'play', sc: g.score, kq: g.over && kq ? kqXem() : undefined, g: Object.assign({}, g, {ev: []}), b: g2 ? Object.assign({}, g2, {ev: []}) : null, m: muc, a: dem ? dem.a : null},
    apply: d => { if (!d.g) { g = g2 = null; mode = 'cho'; document.body.className = 'cho'; man_('<img class="roLogo" src="img/logo.webp?v=1" alt="LUMA ROE">', 'men'); return; } const moi = mode !== 'xem'; mode = 'xem'; if (moi) { man_(''); V.xoa(); } g = d.g; g.ev = []; g2 = d.b; muc = d.m | 0; document.body.className = g.mode === 'dau' ? 'dau' : ''; dat(); if (g.anh) V.datCa(...g.anh); vungBien(moi); V.caSo(g.dg > 0); if (d.st === 'paused') g.over = true; V.ngam = d.a !== null && d.a !== undefined && g.cur && !g.ball ? C.trace(g, d.a) : null; V.goc = d.a === null ? undefined : d.a; V.keo = V.ngam ? .8 : 0; hud(); if (d.ev) dien(d.ev); }});
  window.ROE_DEBUG = {C, B, V, MAN, start, showReady, get g() { return g; }, get g2() { return g2; }, get mode() { return mode; }, get save() { return save; }, ban, showEnd, showMap, dung, theCa, vungBien};
  showGold(); showReady(); requestAnimationFrame(khung);
})();
