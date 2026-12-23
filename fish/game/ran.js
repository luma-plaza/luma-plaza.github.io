/* LUMA REEF — Giữ Rạn: màn chọn, điều khiển, cửa hàng trong ván, kết quả, ví. Luật: core/ran.js. Vẽ: ran-ve.js.
   Màn (stage data-man): chon · choi · dung (tạm dừng) · het. Thử: ran.html?man=5 vào thẳng màn 5; RAN là cửa cho bài thử. */
(function () {
  'use strict';
  const R = window.RAN_CORE, $ = id => document.getElementById(id), st = $('stage'), man = $('man'), XEM = !!window.LumaXem;
  const lsJ = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }, lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const homNay = () => new Date().toLocaleDateString('sv-SE'), so = n => Number(n).toLocaleString('vi-VN'), phut = s => { s = Math.floor(s); return (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); };
  const prefs = () => lsJ('lpPrefs') || {}, buzz = p => { try { const q = prefs(); if (!XEM && q.hap !== false && !q.calm && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p); } catch (e) {} };
  let luu = R.docLuu(lsJ('lpRanState')); const ghiLuu = () => { if (!XEM) lsSet('lpRanState', luu); };

  /* ví chung Plaza */
  const vi = () => { const w = lsJ('lpSharedWallet'); return w && typeof w.gold === 'number' ? {chips: Math.max(0, Math.floor(w.chips || 0)), gold: Math.max(0, Math.floor(w.gold))} : {chips: 20000, gold: 5}; };
  const hienVang = () => { $('goldNum').textContent = so(vi().gold); };
  function congVang(n) { if (!n || XEM) return; const w = vi(); lsSet('lpSharedWallet', {chips: w.chips, gold: w.gold + n, updatedAt: Date.now(), source: 'fish'}); hienVang(); if (window.LumaGold) LumaGold.gain(n, {from: {x: innerWidth / 2, y: innerHeight * .5}}); }

  /* tiếng và nhạc: game/ran-tieng.js */
  const Am = window.RanTieng, tieng = (n, x, to) => Am.play(n, {x: x === undefined ? undefined : x / R.W, to}), not = Am.not;
  const GAM = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760];

  /* giờ trong bể: ban ngày cho dễ nhìn; Biển đêm thì chạng vạng */
  const NGAY = {h: 12, tint: [1, 1, 1], night: 0, sun: [1, 1, 1]}, TOI = {h: 21, tint: [.44, .52, .88], night: .62, sun: [.6, .75, 1]}; let gioBe = NGAY; window.ReefGio = () => gioBe;
  const opt = {rays: true, calm: !!prefs().calm}, nuoc = reefWater($('water'), opt), ve = RanVe($('ca'), $('ve'));
  const dich = s => window.LpLang ? LpLang.t(s) : s, meoN = (ten, mo) => '<b>' + dich(ten) + '</b> ' + dich(mo);   // lời hiện khi nhấn giữ (kit/hold-tip.js): dịch từng phần
  let g = null, chon = Math.min(R.moToi(luu), 15), cho = 0, top = 64, bot = 780, cao = 900, last = 0, kq = null;
  const manNay = () => st.dataset.man, dat = m => { st.dataset.man = m; };

  $('tien').setAttribute('data-tip', meoN('Ngọc', 'Tiền trong ván này. Cá nhả ra, bạn vuốt để nhặt, dùng mua cá, thức ăn, giáo và mảnh Ngọc Triều.')); $('gio').setAttribute('data-tip', meoN('Thời gian', 'Thắng trước mốc giờ thì được thêm một sao.'));
  function doKhung() {
    const cs = getComputedStyle(document.documentElement); cao = parseFloat(cs.getPropertyValue('--sh')) || 900; const k = parseFloat(cs.getPropertyValue('--k')) || 1;
    ve.co(cao, k); const h = $('hud').offsetHeight || 56, d = $('hang').offsetHeight || 92; top = h + 8; bot = cao - d - 20; ve.dich(34, h - 26);
    if (g && !XEM && (g.top !== top || g.bot !== bot)) { g.top = top; g.bot = bot; datBao(); }
  }
  addEventListener('resize', () => requestAnimationFrame(doKhung)); if (window.LumaGfx) LumaGfx.on(doKhung); new ResizeObserver(doKhung).observe(st);
  function doiBe(id) { nuoc.go(id, 1, 0); gioBe = NGAY; Am.be(id); }

  /* ---------- lời ---------- */
  const THU_CHU = {map: 'Khi nó há miệng, bắn liền hai phát là cắt được cú đớp.', nhong: 'Nó đứng nhắm trước khi lao. Bắn đúng lúc đó thì nó choáng.', muc: 'Nó cướp ngọc rồi bỏ chạy. Hạ nó, ngọc trả lại gấp rưỡi.', sua: 'Lúc nó phát sáng thì đừng bắn, giáo sẽ bị tê.', vuc: 'Đèn trên trán hút cá lại gần. Bắn vỡ đèn là cá tỉnh ra.'};
  const CA_CHU = {guppy: 'Rẻ, lớn nhanh, nhanh đói.', goldfish: 'Lâu đói, dễ nuôi.', neon: 'Mua một lần được ba con, ăn ít.', betta: 'Lớn lên là xông vào cắn thú dữ.', angel: 'Lớn lên tự nhặt ngọc quanh mình.', koi: 'Lớn hẳn thì nhả hồng ngọc.', discus: 'Cá bơi gần nó lâu đói hơn.', arowana: 'Ăn cá nhỏ thay mồi, nhả ngọc quý nhất.'};
  const anhBao = k => 'decor/' + k + '.webp', anhO = k => k === 'an' ? 'food/' + ['algae', 'worm', 'meat'][Math.min(2, (g ? g.an : 0) + 1)] + '.webp' : k === 'giao' ? 'ran/giao.webp' : k === 'manh' ? 'ran/trieu.webp' : 'sprites/' + k + '-normal.webp';
  const SAO = '<path d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9z"/>', sao3 = b => '<span class="sao3" aria-hidden="true">' + [1, 2, 4].map(k => '<svg viewBox="0 0 24 24"' + (b & k ? ' class="co"' : '') + '>' + SAO + '</svg>').join('') + '</span>';
  let nhacT = 0; function nhac(s, ms) { const e = $('nhac'); if (!s) { e.hidden = true; return; } e.textContent = s; e.hidden = true; void e.offsetWidth; e.hidden = false; clearTimeout(nhacT); if (ms) nhacT = setTimeout(() => { e.hidden = true; }, ms); }

  /* ---------- chọn màn ---------- */
  function moChon() {
    g = null; ve.moi(); dat('chon'); $('baoVat').innerHTML = ''; nhac(''); hienVang(); const mo = R.moToi(luu); if (chon > mo) chon = mo; const m = R.manOf(chon); doiBe(m.be); veChon();
  }
  function veChon() {
    const mo = R.moToi(luu), dem = R.demMo(luu), m = R.manOf(chon), n = R.soBao(luu, chon), co = R.baoMo(luu); let bay = luu.bao.filter(k => co.includes(k)).slice(0, n);
    const thu = m.dem ? ['map', 'nhong', 'muc', 'sua', 'vuc'] : [...new Set(m.dot.map(d => d[1]))];
    const loi = m.dem ? 'Không có đích. Thú dữ mạnh dần, giữ đàn được bao lâu thì giữ.' : THU_CHU[m.moi] || CA_CHU[m.moi] || m.moi;
    man.innerHTML = '<h1>Giữ Rạn</h1><div class="luoi" role="group" aria-label="Chọn màn">' + R.MAN.map(x => '<button data-m="' + x.id + '" class="' + (x.id === chon ? 'chon' : x.id > mo ? 'khoa' : '') + '" data-tip="' + meoN(x.ten, x.id > mo ? 'Thắng màn trước để mở.' : 'Ba sao: thắng, đúng giờ, giữ đàn.') + '"' + (x.id > mo ? ' aria-disabled="true"' : '') + '><b data-noi18n>' + x.id + '</b>' + sao3(luu.sao[x.id] || 0) + '</button>').join('') + '</div>' +
      '<div class="ct"><h2>' + m.ten + '</h2><div class="hinh">' + m.ca.map(k => '<img src="sprites/' + k + '-normal.webp" alt="" data-tip="' + meoN(R.LOAI[k].ten, CA_CHU[k]) + '">').join('') + '<i aria-hidden="true"></i>' + thu.map(k => '<img src="ran/' + k + '.webp" alt="" data-tip="' + meoN(R.THU[k].ten, THU_CHU[k]) + '">').join('') + '</div><p>' + loi + '</p></div>' +
      (n ? '<div class="bv" role="group" aria-label="Bảo vật mang theo">' + Object.keys(R.BAO).map(k => { const mk = co.includes(k); return '<button data-b="' + k + '" class="' + (bay.includes(k) ? 'co' : mk ? '' : 'khoa') + '" data-tip="' + meoN(R.BAO[k].ten, mk ? R.BAO[k].chu : 'Bảo vật này mở ở màn ' + R.BAO[k].mo + '.') + '" aria-label="' + R.BAO[k].ten + '"><img src="' + anhBao(k) + '" alt="">' + (mk ? '' : '<small data-noi18n>' + R.BAO[k].mo + '</small>') + '</button>'; }).join('') + '</div>' : '') +
      '<button class="gold" id="batDau">BẮT ĐẦU</button><button class="nut" id="dem"' + (dem ? '' : ' disabled') + '>' + (chon === 0 ? 'Về 15 màn' : 'Biển đêm') + '<small>' + (dem ? luu.best ? 'Kỷ lục: ' + so(luu.best) : 'Chơi mãi, tính điểm' : 'Mở sau màn 5') + '</small></button>';
    man.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => { const i = +b.dataset.m; if (i > mo) { nhac('Thắng màn trước để mở.', 1800); return; } chon = i; tieng('nut'); doiBe(R.manOf(i).be); veChon(); }; });
    man.querySelectorAll('[data-b]').forEach(b => { b.onclick = () => { const k = b.dataset.b; if (!co.includes(k)) { nhac('Bảo vật này mở ở màn ' + R.BAO[k].mo + '.', 1800); return; } bay = bay.includes(k) ? bay.filter(x => x !== k) : bay.concat(k).slice(-n); luu.bao = bay; ghiLuu(); tieng('nut'); nhac(R.BAO[k].chu, 2600); veChon(); }; });
    $('dem').onclick = () => { chon = chon === 0 ? mo : 0; tieng('nut'); veChon(); }; $('batDau').onclick = () => batDau(chon);
  }

  /* ---------- ván ---------- */
  function batDau(id, seed) {
    const m = R.manOf(id); chon = id; kq = null; dat('choi'); dungHang(m); g = null; doKhung(); ve.moi(); nhac(''); doiBe(m.be); if (m.dem) gioBe = TOI; khua = yen = 0;
    g = R.moVan(m, {top, bot, seed: seed || Math.random() * 1e9 | 0, bao: R.baoMo(luu).filter(k => luu.bao.includes(k)).slice(0, R.soBao(luu, id))}); ve.san([...new Set([...m.ca, ...m.dau])]);
    tienHien = g.tien; tienChu = -1; chayTien(0); datBao(); veDich(); hud(true); tut = id === 1 && !luu.sao[1] ? 1 : 0; if (tut) nhac('Cá đói thì chạm vào nước để rắc mồi.'); else nhac(m.ten, 2200); if (window.LumaLive) LumaLive.full(); tieng('lon');
  }
  function datBao() { $('baoVat').innerHTML = g.bao.map(k => { const p = R.viTri(g, k); return '<img src="' + anhBao(k) + '" alt="" style="left:' + p.x + 'px;top:' + (p.y + 22) + 'px">'; }).join(''); }
  function veDich() { const d = $('dich'), m = R.manOf(g.man); if (m.dem) { d.innerHTML = '<b data-noi18n>' + so(g.diem) + '</b>'; d.setAttribute('data-tip', meoN('Điểm', 'Nhặt ngọc và hạ thú dữ để tăng điểm.')); } else { d.innerHTML = [0, 1, 2].map(i => '<img src="ran/trieu.webp" alt=""' + (i < g.manh ? ' class="co"' : '') + '>').join(''); d.setAttribute('data-tip', meoN('Ngọc Triều', 'Gom đủ ba mảnh là thắng màn.')); } }
  let nut = []; const nutGiao = () => (nut.find(n => n.k === 'giao') || nut[0]).b;
  function dungHang(m) {
    const ds = [...m.ca, 'an', 'giao', 'manh']; $('hang').innerHTML = ds.map(k => '<button data-o="' + k + '"><i></i><img alt=""><span data-noi18n></span></button>').join('');
    nut = [...$('hang').children].map(b => ({k: b.dataset.o, b, img: b.querySelector('img'), chu: b.querySelector('span'), cap: b.querySelector('i'), dau: ''}));
    for (const n of nut) { const L = R.LOAI[n.k]; n.b.setAttribute('data-tip', L ? meoN(L.ten, CA_CHU[n.k]) : n.k === 'an' ? meoN('Thức ăn', 'Nâng cấp: thả được nhiều mồi hơn, mỗi miếng no lâu hơn.') : n.k === 'giao' ? meoN('Giáo', 'Nâng cấp: bắn thú dữ đau hơn.') : m.dem ? meoN('Ngọc Triều', 'Dâng một con sóng: đánh mọi thú dữ, cả đàn no.') : meoN('Mảnh Ngọc Triều', 'Đủ ba mảnh là thắng. Mỗi mảnh dâng một con sóng đánh thú dữ.')); n.b.setAttribute('aria-label', L ? L.ten : n.k === 'an' ? 'Thức ăn' : n.k === 'giao' ? 'Giáo' : 'Mảnh Ngọc Triều'); n.b.onclick = () => muaO(n); }
  }
  function muaO(n) { if (!g || manNay() !== 'choi' || XEM) return; const r = R.mua(g, n.k); if (r.ok) { buzz(12); nhayLai(n.b, 'mua', 400); hud(true); } else if (r.vi === 'tien') { thieuTien(); not(180, .12, 'triangle', .06); } else if (r.vi === 'day') nhac('Bể đã đủ cá.', 1500); }
  let cu = '', tienHien = 0, tienChu = -1;
  function chayTien(dt) { const d = g.tien - tienHien; tienHien = Math.abs(d) < 1 ? g.tien : tienHien + d * Math.min(1, dt * 14); const n = Math.round(tienHien); if (n !== tienChu) { tienChu = n; $('tienN').textContent = so(n); } }      // số Ngọc chạy tới, không nhảy cóc
  function hud(ep) {
    const m = R.manOf(g.man), dau = [g.tien, g.t | 0, g.manh, g.an, g.giao, g.ca.length, m.dem ? g.diem : 0].join(); if (dau === cu && !ep) return; cu = dau;
    $('gioN').textContent = phut(g.t); $('gio').classList.toggle('tre', !!m.gio && g.t > m.gio); if (m.dem) veDich();
    for (const n of nut) { const q = R.o(g, n.k), k = q.het ? 'het' : q.day ? 'chua day' : g.tien < q.gia ? 'chua' : '', s = [k, q.gia, g.an, g.giao].join(); if (s === n.dau) continue; const len = n.dau.startsWith('chua') && !k; n.dau = s; n.b.className = k + (len ? ' sang' : ''); n.b.setAttribute('aria-disabled', k ? 'true' : 'false'); n.chu.textContent = q.het ? '✓' : so(q.gia); const src = anhO(n.k); if (n.img.getAttribute('src') !== src) n.img.src = src; if (n.k === 'an' || n.k === 'giao') { const c = n.k === 'an' ? [g.an, 2] : [g.giao, 3]; n.cap.innerHTML = Array.from({length: c[1]}, (_, i) => '<u' + (i < c[0] ? ' class="co"' : '') + '></u>').join(''); } }
  }

  /* dạy chơi ở màn 1, và một câu cho mỗi thú dữ gặp lần đầu */
  let tut = 0;
  function hoc(e) {
    if (tut === 1 && e.e === 'an') { tut = 2; nhac('Cho ăn đủ, cá lớn và nhả ngọc.', 4000); }
    else if (tut && tut < 3 && e.e === 'nha') { tut = 3; nhac('Vuốt ngang qua ngọc để nhặt.'); }
    else if (tut === 3 && e.e === 'nhat') { tut = 4; nhac(''); }
    if (e.e === 'bao' && !luu.gap[e.k] && !XEM) { luu.gap[e.k] = 1; ghiLuu(); nhac(dich(R.THU[e.k].ten) + ' · ' + dich(tut ? 'Chạm liên tục vào nó để đuổi.' : THU_CHU[e.k]), 6500); }
  }
  /* khựng một nhịp khi trúng đòn hiểm: ván và hiệu ứng chậm lại vài phần trăm giây, tay vẫn nhận bình thường */
  let khua = 0; const khung0 = s => { if (!XEM && !opt.calm) khua = Math.max(khua, s); };
  const VAO = {map: ['gam', 1, 1], nhong: ['lao', .7, .8], muc: ['muc', 1, .8], sua: ['dien', .55, .8], vuc: ['vuc', 1, 1]};
  function su(e) {
    ve.su(e, g); hoc(e); const x = e.x === undefined ? undefined : e.x / R.W;
    switch (e.e) {
      case 'tha': tieng('rac', e.x, .8); break; case 'dayMoi': not(230, .08, 'triangle', .04); break; case 'hetTien': thieuTien(); break;
      case 'nhat': { const c = Math.max(0, e.c - 1), f = GAM[Math.min(9, c + (e.k > 2 ? 2 : 0))]; Am.play('ngoc', {x, dung: 1, cao: Math.pow(2, Math.min(9, c) / 18) * (e.k > 2 ? 1.12 : 1), to: e.k > 2 ? 1 : .6}); Am.chuong(e.k, f, {x}); if (e.c === 6 || e.c === 12) { buzz(10); [0, 2, 4].forEach((k, i) => Am.chuong(e.c === 12 ? 4 : 2, GAM[5 + k], {x, to: .8, tre: .06 + i * .07})); } break; }
      case 'mua': if (R.LOAI[e.k]) tieng('tom', undefined, .9); else { tieng('mua'); if (e.k !== 'manh') tieng('lon', undefined, .7); } break;
      case 'song': tieng('song', undefined, 1.1); Am.nhun(.55, 1.4); not(70, 1.1, 'sine', .2, 150); buzz([20, 30, 40, 30, 60]); veDich(); break;
      case 'bao': Am.play('coi', {x: e.ben < 0 ? 0 : 1, dung: 1, cao: e.k === 'vuc' ? .8 : 1}); Am.nhun(.45, 1.2); buzz([30, 60, 30]); break;
      case 'vao': { const v = VAO[e.k]; Am.play(v[0], {x: e.ben < 0 ? 0 : 1, to: v[1], cao: v[2]}); if (e.k === 'vuc') { Am.nhun(.7, 2.2); buzz([60, 40, 120]); } break; }
      case 'haMieng': Am.play('ha', {x, cao: e.k === 'vuc' ? .72 : 1}); break; case 'nham': Am.play('nham', {x}); break; case 'lao': Am.play('lao', {x}); break;
      case 'trung': if (e.chi) { Am.play('chi', {x}); buzz(14); khung0(.035); } else Am.play('trung', {x, cao: e.k === 'vuc' ? .8 : e.k === 'nhong' || e.k === 'muc' ? 1.12 : 1}); break;
      case 'cat': Am.play('chi', {x, cao: .85, to: 1.1}); not(990, .3, 'triangle', .07, 330, 0, x); buzz(24); khung0(.08); break; case 'tatDen': Am.play('vo', {x}); buzz(24); khung0(.08); break;
      case 'ha': if (XEM) LumaLive.hay(3); Am.play('guc', {x, cao: e.k === 'vuc' ? .7 : e.k === 'map' ? .9 : 1.12, to: e.k === 'vuc' ? 1.4 : 1}); [523, 659, 784].forEach((f, i) => Am.chuong(2, f, {x, to: .7, tre: .1 + i * .08})); buzz(e.k === 'vuc' ? [40, 30, 90] : [15, 25, 30]); khung0(e.k === 'vuc' ? .22 : .09); break;
      case 'mat': if (e.vi === 'an') { Am.duc(700, .3); Am.nhun(.5, .5); buzz(60); khung0(.07); chopDo(); } else if (e.vi === 'moi') tieng('dop', e.x, 1.6); else { tieng('roi', e.x); not(300, .6, 'sine', .07, 130, 0, x); } break; case 'dop': Am.play('can', {x, cao: e.k === 'vuc' ? .75 : e.k === 'nhong' ? 1.15 : 1}); break;
      case 'an': tieng('dop', e.x); break; case 'lon': tieng('lon', e.x, e.co === 2 ? 1.1 : .8); (e.co === 2 ? [659, 880, 1319] : [659, 880]).forEach((f, i) => Am.chuong(1, f, {x, to: .6, tre: .04 + i * .07})); break; case 'giat': Am.play('dien', {x}); buzz(50); break; case 'giatCa': Am.play('dien', {x, to: .6}); break; case 'sang': Am.play('dien', {x, to: .3, cao: 1.3}); break;
      case 'can': Am.play('trung', {x, to: .5, cao: 1.35}); break; case 'trom': Am.play('muc', {x, to: .7}); break; case 'che': tieng('lon', e.x, 1); break; case 'la': not(330, .3, 'sine', .07, 220, 0, x); not(330, .3, 'sine', .07, 220, .34, x); break;
      case 'pha': not(1200, .12, 'sine', .03, 700, 0, x); break; case 'nha': case 'so': case 'sanHo': tieng('giot', e.x); break; case 'chim': not(196, .16, 'sine', .035, 140, 0, x); break;
      case 'thang': [0, 2, 4, 5, 7, 9].forEach((k, i) => Am.chuong(4, GAM[k], {to: .6, tre: .3 + i * .09, x: i / 5})); het(); break; case 'thua': het(); break;
    }
  }
  const nhayLai = (e, k, ms) => { e.classList.remove(k); void e.offsetWidth; e.classList.add(k); if (ms) setTimeout(() => e.classList.remove(k), ms); };
  const thieuTien = () => nhayLai($('tien'), 'thieu', 700), chopDo = () => nhayLai($('nguy'), 'dau', 500);
  /* ngọc về tới ô thì ô nảy lên kèm tiếng khẽ, ngọc chạm đáy có tiếng gõ nhỏ: thưa lại khi quá dày */
  let toiT = 0, roiT = 0; ve.toi(k => { nhayLai($('tien'), 'nay'); const n = performance.now(); if (n - toiT > 70) { toiT = n; Am.chuong(1, 1568 + k * 130, {x: .1, to: .28}); } });
  ve.roi((x, k) => { const n = performance.now(); if (n - roiT > 90) { roiT = n; Am.chuong(5, 480 + k * 60 + Math.random() * 90, {x: x / R.W}); } });
  /* cảnh âm thanh và viền đỏ đi theo ván: có thú dữ trong nước hay sắp vào thì nhạc dồn */
  let yen = 0;
  function canhAm(dt) {
    const m = manNay(); let nguy = false; if (g && m === 'choi' && g.st === 'play') { if (g.sap || g.thu.some(b => !b.di)) yen = 1.2; else yen = Math.max(0, yen - dt); nguy = yen > 0; } else if (m !== 'dung') yen = 0;
    Am.canh(m === 'choi' ? nguy ? 'nguy' : 'choi' : m); $('nguy').classList.toggle('co', nguy && !!(g.sap || g.thu.some(b => b.k === 'vuc' && !b.di)));
  }
  function het() {
    if (XEM) return; const v = g, r = kq = R.ghi(luu, v, homNay()); luu.tut = 1; ghiLuu();
    nhac(''); setTimeout(() => { if (g !== v) return; dat('het'); veHet(v, r); if (v.st === 'thang') { tieng('lon', undefined, 1.6); [523, 659, 784, 1047, 1319].forEach((f, i) => { Am.chuong(i === 4 ? 4 : 2, f, {to: 1.3, tre: i * .1}); not(f / 2, .5, 'sine', .06, 0, i * .1); }); [1, 2, 4].filter(b => r.sao & b).forEach((b, i) => Am.play('ngoc', {to: 2.6, dung: 1, cao: 1 + i * .18, tre: .62 + i * .22})); buzz([20, 60, 20, 60, 40]); } else { not(220, .9, 'sine', .09, 110); not(165, 1.1, 'sine', .07, 82, .18); } congVang(r.vang); }, v.st === 'thang' ? 1300 : 900);
  }
  const dongVang = (r, dem) => r.vang ? '<div class="thuong"><i class="xu"></i><b data-noi18n>+' + r.vang + '</b></div>' : '<div class="thuong"><small>' + (r.tran ? 'Hôm nay đã đủ trần Vàng của Giữ Rạn' : dem ? 'Giữ được 50 giây thì có Vàng' : 'Giữ được trên 90 giây thì có Vàng') + '</small></div>';
  function veHet(v, r) {
    const m = R.manOf(v.man), thang = v.st === 'thang', tiep = thang && v.man < 15;
    man.innerHTML = m.dem ? '<h1>' + (r.kyLuc ? 'Kỷ lục mới!' : 'Biển đã lặng') + '</h1><h2 data-noi18n>' + so(v.diem) + '</h2><p>' + 'Giữ được ' + phut(v.t) + ', hạ ' + v.ha + ' thú dữ' + '</p>' :
      '<h1>' + (thang ? 'Rạn đã yên!' : 'Rạn vắng bóng cá') + '</h1><h2>' + m.ten + '</h2>' + (thang ? '<div class="saoKQ">' + [[1, 'Thắng'], [2, 'Trước ' + phut(m.gio)], [4, m.giu ? 'Mất tối đa ' + m.giu + ' con' : 'Không mất con nào']].map(x => '<div class="' + (r.sao & x[0] ? 'co' : '') + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + SAO + '</svg>' + x[1] + '</div>').join('') + '</div>' : '<p>' + meo(v) + '</p>');
    man.innerHTML += dongVang(r, m.dem) + '<button class="gold" id="kTiep">' + (tiep ? 'MÀN TIẾP' : 'CHƠI LẠI') + '</button><div class="hang2">' + (tiep ? '<button class="nut" id="kLai">Chơi lại</button>' : '') + '<button class="nut" id="kChon">Chọn màn</button></div>';
    $('kTiep').onclick = () => { if (!tiep) return batDau(v.man); chon = v.man + 1; moChon(); }; if ($('kLai')) $('kLai').onclick = () => batDau(v.man); $('kChon').onclick = moChon;
  }
  const meo = v => v.thuVao && v.mat > 2 ? 'Nâng Giáo sớm một cấp, thú dữ sẽ không kịp ăn.' : 'Mua thêm cá con ngay từ đầu, rồi mới để dành mua mảnh.';

  /* ---------- tạm dừng ---------- */
  function tamDung() {
    if (manNay() !== 'choi' || !g || g.st !== 'play' || XEM) return; dat('dung'); tay.clear(); nhac('');
    man.innerHTML = '<h1>Tạm dừng</h1><h2>' + R.manOf(g.man).ten + '</h2><button class="gold" id="pTiep">CHƠI TIẾP</button><button class="nut" id="pLai">Chơi lại</button><button class="nut" id="pChon">Chọn màn</button><button class="nut" id="pCai">Cài đặt</button>';
    $('pTiep').onclick = tiepTuc; $('pLai').onclick = async () => { if (await LumaConfirm.lose({title: 'Chơi lại từ đầu?', okText: 'CHƠI LẠI'})) batDau(g.man); }; $('pChon').onclick = boVan; $('pCai').onclick = () => LumaBang.open('settings');
  }
  const tiepTuc = () => { if (manNay() === 'dung') { dat('choi'); last = 0; } };
  async function boVan() { if (await LumaConfirm.lose({title: 'Bỏ ván này?', okText: 'CHỌN MÀN'})) moChon(); }
  const dangVan = () => !!g && g.st === 'play' && (manNay() === 'choi' || manNay() === 'dung');
  if (window.LumaConfirm) LumaConfirm.risk(() => dangVan() ? {lines: ['Ván đang chơi sẽ mất, chưa được Vàng.']} : null);
  function lui() { const m = manNay(); if (m === 'choi') { if (g && g.st === 'play') tamDung(); } else if (m === 'dung') boVan(); else if (m === 'het') moChon(); else return false; return true; }      // ở màn chọn: kit/back.js đưa về nơi đã đi vào (cửa Reef, Nhiệm vụ…)
  if (window.LumaBack) LumaBack.add(lui); $('lui').onclick = () => { if (window.LumaBack) LumaBack.back(); }; $('dung').onclick = tamDung;
  document.addEventListener('visibilitychange', () => { if (document.hidden) tamDung(); }); addEventListener('blur', () => { if (document.hidden) tamDung(); }); addEventListener('pagehide', tamDung); addEventListener('lumabang', e => { if (e.detail) tamDung(); else { opt.calm = !!prefs().calm; hienVang(); } });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !LumaConfirm.isOpen() && manNay() !== 'chon') lui(); }); addEventListener('storage', () => { hienVang(); opt.calm = !!prefs().calm; });

  /* ---------- tay: chạm thú = bắn (giữ thì bắn liền) · chạm hoặc vuốt qua ngọc = nhặt · chạm nước = rắc mồi (giữ thì rắc tiếp) ---------- */
  const tay = new Map(), cham = $('cham'), dem = e => { const r = st.getBoundingClientRect(), k = r.width / R.W; return {x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k}; };
  function banO(p) { const q = R.ban(g, p.x, p.y); if (q && q !== 'cho' && q !== 'te') { Am.play('ban', {x: p.x / R.W}); nhayLai(nutGiao(), 'giat'); ve.giao(p.x, p.y, q); if (window.LumaLive) LumaLive.ev({b: [p.x | 0, p.y | 0, q]}); } return q; }
  cham.addEventListener('pointerdown', e => { if (!g || manNay() !== 'choi' || g.st !== 'play') return; try { cham.setPointerCapture(e.pointerId); } catch (x) {} const p = dem(e), t = {x: p.x, y: p.y, x0: p.x, y0: p.y, t: 0, kieu: 'cho'}; if (R.thuTai(g, p.x, p.y)) { t.kieu = 'ban'; banO(t); } else if (R.vuot(g, p.x, p.y, p.x, p.y)) t.kieu = 'nhat'; else ve.cham(p.x, p.y); tay.set(e.pointerId, t); });
  cham.addEventListener('pointermove', e => { const t = tay.get(e.pointerId); if (!t || !g) return; const p = dem(e); if (t.kieu !== 'ban') { R.vuot(g, t.x, t.y, p.x, p.y); ve.tay(e.pointerId, p.x, p.y); } t.x = p.x; t.y = p.y; if (t.kieu === 'cho' && Math.hypot(p.x - t.x0, p.y - t.y0) > 12) t.kieu = 'nhat'; });
  cham.addEventListener('pointerup', e => { const t = tay.get(e.pointerId); tay.delete(e.pointerId); ve.tay(e.pointerId); if (t && g && t.kieu === 'cho') R.tha(g, t.x, t.y); }); cham.addEventListener('pointercancel', e => { tay.delete(e.pointerId); ve.tay(e.pointerId); });
  function nhipTay(dt) { for (const t of tay.values()) { t.t += dt; if (t.kieu === 'ban') banO(t); else if (t.kieu === 'cho' && t.t > .15) { t.kieu = 'rac'; t.t = 0; R.tha(g, t.x, t.y); } else if (t.kieu === 'rac' && t.t > .35) { t.t = 0; R.tha(g, t.x, t.y); } } }

  /* ---------- nhịp ---------- */
  function buoc(dt) { nhipTay(dt); R.step(g, dt); const ds = g.ev; g.ev = []; ds.forEach(su); }
  function khung(now) {
    requestAnimationFrame(khung); const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now; if (document.hidden) return; const m = manNay(); if (m !== 'chon' && g) canhAm(dt); else Am.canh('chon'); if (m === 'chon') return;
    const chay = m === 'choi' && !(window.LumaConfirm && LumaConfirm.isOpen());
    let dtV = dt; if (g && chay) { const cham = khua > 0 ? .08 : 1; khua = Math.max(0, khua - dt); dtV = dt * cham; const n = Math.max(1, Math.ceil(dtV / .034)); for (let i = 0; i < n && g; i++) buoc(dtV / n); if (g) { hud(); chayTien(dt); } if (tut === 4 && g && g.tien >= 100) { tut = 5; nhac('Dùng Ngọc mua thêm cá ở hàng dưới.', 4500); } else if (tut === 5 && g && g.tien >= R.o(g, 'manh').gia) { tut = 6; nhac('Đủ Ngọc rồi: mua mảnh Ngọc Triều. Ba mảnh là thắng.', 6000); } }
    if (g) ve.khung(g, chay ? dtV : 0);
  }

  /* cho bạn bè xem (kit/live.js): gửi cả ván, máy người xem tự chạy tiếp cùng luật giữa hai lần nhận */
  const gon = (k, v) => typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 100) / 100 : k === 'ev' ? [] : v;
  if (window.LumaLive) LumaLive.game({id: 'reef', rate: 3, label: () => 'Giữ Rạn',
    snap: () => g ? {ran: 1, st: g.st !== 'play' ? 'over' : manNay() === 'dung' ? 'paused' : 'play', sc: g.diem, kq: g.st !== 'play' && kq ? R.manOf(g.man).dem ? {n: g.diem, u: 'd', rec: kq.kyLuc ? 1 : 0} : g.st === 'thang' ? {k: 'man', w: 1, sao: R.dem(kq.sao)} : {k: 'thua', w: 0} : undefined, g: JSON.parse(JSON.stringify(g, gon))} : {ran: 1, st: 'ready'},
    apply: d => { if (!d.ran) { location.replace((d.vua ? 'vua' : 'index') + '.html?xem=1'); return; } if (!d.g) { g = null; dat('chon'); return; } const moi = !g || g.man !== d.g.man || g.t > d.g.t + 5; g = d.g; g.ev = []; if (moi) { dat('choi'); dungHang(R.manOf(g.man)); doKhung(); ve.moi(); doiBe(R.manOf(g.man).be); if (R.manOf(g.man).dem) gioBe = TOI; veDich(); datBao(); } if (moi) { tienHien = g.tien; tienChu = -1; } dat(d.st === 'paused' ? 'dung' : 'choi'); if (d.st === 'paused') man.innerHTML = ''; veDich(); hud(true); (d.ev || []).forEach(e => { if (e.b) ve.giao(e.b[0], e.b[1], e.b[2]); }); }});

  window.RAN = {get g() { return g; }, get luu() { return luu; }, batDau, moChon, tamDung, tiepTuc, buoc, ve};
  doKhung(); const thu = +(/[?&]man=(\d+)/.exec(location.search) || [])[1]; if (XEM) dat('chon'); else if (thu >= 1 && thu <= 15) batDau(thu); else moChon();
  if (window.LumaScene && LumaScene.wait) { const i = new Image(); LumaScene.wait(new Promise(r => { i.onload = i.onerror = r; i.src = 'ran/ran-hero.webp'; setTimeout(r, 2500); })); }
  requestAnimationFrame(khung);
})();
