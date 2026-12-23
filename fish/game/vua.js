/* LUMA REEF — Vua Rạn: các màn, điều khiển, tiếng. Luật: core/vua.js. Vẽ: vua-ve.js.
   Màn (stage data-man): chon · choi · loai (chọn loài tiến hóa) · dung (tạm dừng) · het. Thử: vua.html?choi=1 vào thẳng ván; VUA là cửa cho bài thử. */
(function () {
  'use strict';
  const V = window.VUA_CORE, $ = id => document.getElementById(id), st = $('stage'), man = $('man'), XEM = !!window.LumaXem;
  const lsJ = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }, lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const so = n => Number(n).toLocaleString('vi-VN'), phut = s => { s = Math.floor(s); return (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); }, prefs = () => lsJ('lpPrefs') || {};
  const buzz = p => { try { const q = prefs(); if (!XEM && q.hap !== false && !q.calm && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p); } catch (e) {} };
  const luu = V.docLuu(lsJ('lpVuaState')), Am = window.RanTieng, ve = VuaVe($('nen'), $('ca'), $('ve')); window.ReefGio = () => ({h: 12, tint: [1, 1, 1], night: 0, sun: [1, 1, 1]});
  let calm = !!prefs().calm, g = null, cao = 900, last = 0, khua = 0, kq = null, day = 0, dayT = 0, anDau = 0;
  const manNay = () => st.dataset.man, dat = m => { st.dataset.man = m; };
  const LOAI = {guppy: ['Cá Bảy Màu', ''], neon: ['Cá Neon', 'Ba con nhỏ bơi theo, tự đi ăn giúp bạn.'], goldfish: ['Cá Vàng', 'Hút mồi nhỏ ở trước miệng.'], betta: ['Cá Betta', 'Lướt là cắn được cá to bằng mình, húc cá dữ thì nó choáng.'], angel: ['Cá Thiên Thần', 'Nấp trong rong thì cá dữ không thấy.']};
  const TEN = {vang: 'Cá dữ nhỏ', koi: 'Cá dữ lớn', nhong: 'Cá nhồng', map: 'Cá mập'};

  function doKhung() { const cs = getComputedStyle(document.documentElement); cao = parseFloat(cs.getPropertyValue('--sh')) || 900; ve.co(cao, parseFloat(cs.getPropertyValue('--k')) || 1); if (g && !XEM) g.cao = cao; if (nen) nen.cao = cao; }
  addEventListener('resize', () => requestAnimationFrame(doKhung)); if (window.LumaGfx) LumaGfx.on(doKhung); new ResizeObserver(doKhung).observe(st);
  let nhacT = 0; function nhac(s, ms) { const e = $('nhac'); clearTimeout(nhacT); if (!s) { e.hidden = true; return; } e.hidden = true; e.textContent = s; void e.offsetWidth; e.hidden = false; if (ms) nhacT = setTimeout(() => { e.hidden = true; }, ms); }

  /* ---------- màn chờ: một đàn cá bơi thật phía sau ---------- */
  let nen = null;
  function moChon() {
    g = null; kq = null; dat('chon'); nhac(''); ve.moi(); nen = V.moVan({seed: 7, cao}); nen.me.mien = 1e9;
    man.innerHTML = '<h1>Vua Rạn</h1><p>Ăn con nhỏ hơn để lớn lên. Tránh miệng cá dữ. Lớn đủ thì quay lại nuốt cá mập.</p>' + (luu.best ? '<p>Kỷ lục: <b data-noi18n>' + so(luu.best) + '</b></p>' : '') + '<button class="gold" id="batDau">BẮT ĐẦU</button>'; $('batDau').onclick = () => batDau();
  }

  /* ---------- ván ---------- */
  const TIM = '<path d="M12 20.6S3.4 15.4 3.4 9.3A4.7 4.7 0 0 1 12 6.7a4.7 4.7 0 0 1 8.6 2.6c0 6.1-8.6 11.3-8.6 11.3z"/>';
  let cuTim = -1, cuDiem = -1, diemHien = 0;
  function hud(dt) {
    if (g.tim !== cuTim) { cuTim = g.tim; $('tim').innerHTML = Array.from({length: V.TIM}, (_, i) => '<svg viewBox="0 0 24 24" aria-hidden="true"' + (i < g.tim ? '' : ' class="mat"') + '>' + TIM + '</svg>').join(''); }
    diemHien = Math.abs(g.diem - diemHien) < 2 ? g.diem : diemHien + (g.diem - diemHien) * Math.min(1, dt * 12); const n = Math.round(diemHien); if (n !== cuDiem) { cuDiem = n; $('diem').textContent = so(n); }
    const L = $('lon'); L.firstChild.style.transform = 'scaleX(' + (g.vua ? 1 : Math.min(1, g.no / V.BAC[g.bac].can)).toFixed(3) + ')'; L.lastChild.style.transform = 'scaleX(' + g.cuong.toFixed(3) + ')'; L.classList.toggle('cuong', g.cuongT > 0); $('vien').classList.toggle('cuong', g.cuongT > 0);
  }
  function batDau(seed) {
    g = V.moVan({seed: seed || Math.random() * 1e9 | 0, cao}); kq = null; nen = null; ve.moi(); ve.san(); cuTim = cuDiem = -1; diemHien = 0; khua = 0; anDau = 0; tay.clear(); dat('choi'); hud(0); day = luu.van ? 9 : 1; dayT = 0; nhac(day === 1 ? 'Kéo ngón tay để bơi. Ăn con nhỏ hơn mình.' : ''); if (window.LumaLive) LumaLive.full(); Am.play('lon');
  }
  /* dạy từng việc đúng lúc gặp, chỉ ở ván đầu tiên */
  function hoc(e) {
    if (day > 5) return; if (day === 1 && e.e === 'an' && ++anDau >= 3) { day = 2; dayT = 0; nhac('Lớn dần rồi đó. Vuốt nhanh rồi nhả để lướt.', 4500); }
    else if (e.e === 'haMieng' && !hoc.ha) { hoc.ha = 1; nhac('Viền đỏ là cá dữ. Nó há miệng là sắp lao thẳng: lách sang bên.', 5000); }
    else if (e.e === 'dop' && !hoc.dop) { hoc.dop = 1; nhac('Nhặt lại mồi vàng vừa rơi để lấy lại sức.', 3500); }
  }
  const GAM = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760], vang = (f, d, to, tre) => Am.not(f, d, 'triangle', to, 0, tre);
  const khung0 = s => { if (!XEM && !calm) khua = Math.max(khua, s); }, nhayLai = (e, k, ms) => { e.classList.remove(k); void e.offsetWidth; e.classList.add(k); setTimeout(() => e.classList.remove(k), ms); };
  function su(e) {
    ve.su(e, g); if (!XEM) hoc(e); const x = e.x === undefined ? undefined : Math.max(0, Math.min(1, .5 + (e.x - g.cam.x) * g.z / 450));
    switch (e.e) {
      case 'an': { const to = e.L / g.me.L, f = GAM[Math.min(9, (e.c - 1) % 14)]; Am.play('dop', {x, to: .7 + to, cao: 1.25 - to * .4}); Am.not(f, .14, 'sine', .035, 0, 0, x); if (to > .55) { Am.play('can', {x, to: .5, cao: 1.2}); buzz(12); khung0(.03); } if (e.c % 10 === 0) { [0, 2, 4].forEach((k, i) => vang(GAM[4 + k], .2, .05, i * .05)); buzz(15); } break; }
      case 'haMieng': Am.play('ha', {x, cao: e.k === 'map' ? .8 : e.k === 'vang' ? 1.35 : 1.1}); break; case 'lao': Am.play('lao', {x, to: .8}); break; case 'luot': Am.play('lao', {to: .4, cao: 1.6}); break;
      case 'dop': Am.play('can', {x, to: 1.2}); Am.duc(700, .35); Am.nhun(.5, .5); buzz([70, 30, 40]); khung0(.09); nhayLai($('vien'), 'dau', 560); nhayLai($('tim'), 'nay', 420); break;
      case 'choang': Am.play('chi', {x}); buzz(20); khung0(.05); break; case 'manh': Am.play('ngoc', {x, dung: 1, to: 1.2}); break;
      case 'cuong': Am.play('song', {to: .8, cao: 1.3}); [0, 2, 4, 7].forEach((k, i) => vang(GAM[k], .26, .06, i * .06)); buzz([20, 30, 50]); break;
      case 'map': if (!g.vua) { Am.play('gam', {to: 1}); if (!hoc.map && day < 9) { hoc.map = 1; nhac('Cá mập đang quanh đây. Lớn đủ thì nuốt được nó.', 4000); } } break;
      case 'lenBac': khung0(.12); buzz([15, 25, 30]); setTimeout(() => { if (g && g.st === 'loai' && manNay() === 'choi') moLoai(); }, calm ? 100 : 420); break;
      case 'hoa': Am.play('lon', {to: 1.6}); [523, 659, 784, 1047].forEach((f, i) => vang(f, .4, .07, i * .08)); break;
      case 'vua': Am.play('vuc', {to: .8, cao: 1.3}); [392, 523, 659, 784, 1047].forEach((f, i) => vang(f, .5, .08, i * .1)); buzz([40, 30, 90]); khung0(.2); nhac('Bạn là Vua Rạn. Đuổi theo mũi tên vàng, cắn cá mập ba lần!', 5000); break;
      case 'canMap': Am.play('chi', {x, to: 1.2}); Am.play('gam', {x, to: .7, cao: 1.4}); buzz(40); khung0(.12); break;
      case 'thang': case 'thua': het(e.e === 'thang'); break;
    }
  }
  function moLoai() {
    dat('loai'); tay.clear(); nhac(''); Am.play('lon', {to: 1.2}); const ds = g.chon;
    man.innerHTML = '<h1>Lớn rồi!</h1><p>Chọn loài bạn sẽ thành</p><div class="haiLoai">' + ds.map(k => '<button class="loai" data-k="' + k + '"><img src="sprites/' + k + '-normal.webp" alt=""><b>' + LOAI[k][0] + '</b><span>' + LOAI[k][1] + '</span></button>').join('') + '</div>';
    const mo = performance.now(); man.querySelectorAll('.loai').forEach(b => { b.onclick = () => { if (XEM || performance.now() - mo < 350) return; if (V.chonLoai(g, b.dataset.k)) { dat('choi'); last = 0; xuLy(); } }; });      // chờ một nhịp để ngón tay đang bơi không chọn nhầm
  }
  function het(thang) {
    if (XEM) return; const v = g; kq = V.ghi(luu, v); lsSet('lpVuaState', luu); nhac(''); setTimeout(() => { if (g !== v) return; dat('het');
      if (thang) { Am.play('lon', {to: 1.6}); [523, 659, 784, 1047, 1319].forEach((f, i) => { vang(f, .5, .08, i * .1); Am.not(f / 2, .5, 'sine', .06, 0, i * .1); }); buzz([20, 60, 20, 60, 40]); } else { Am.not(220, .9, 'sine', .09, 110); Am.not(165, 1.1, 'sine', .07, 82, .18); }
      man.innerHTML = '<h1>' + (thang ? 'Vua của rạn!' : 'Bị nuốt mất rồi') + '</h1>' + (thang ? '' : '<p>' + TEN[v.vi] + '</p>') + '<div class="chuoiLoai">' + v.qua.map(k => '<img src="sprites/' + k + '-normal.webp" alt="' + LOAI[k][0] + '">').join('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l8 7-8 7"/></svg>') + '</div><div class="diemTo" data-noi18n>' + so(v.diem) + '</div><h2>' + (kq.kyLuc ? 'Kỷ lục mới!' : 'Kỷ lục: ' + so(luu.best)) + '</h2>' +
        '<div class="so3"><div><b data-noi18n>' + phut(v.t) + '</b>Thời gian</div><div><b data-noi18n>' + v.soAn + '</b>Cá đã ăn</div><div><b data-noi18n>' + v.daiNhat + '</b>Chuỗi dài nhất</div></div><button class="gold" id="kLai">CHƠI LẠI</button><button class="nut" id="kVe">Về màn chờ</button>'; $('kLai').onclick = () => batDau(); $('kVe').onclick = moChon; }, thang ? 1500 : 900);
  }

  /* ---------- tạm dừng, đường lui ---------- */
  function tamDung() {
    if (manNay() !== 'choi' || !g || g.st !== 'play' || XEM) return; dat('dung'); tay.clear(); nhac('');
    man.innerHTML = '<h1>Tạm dừng</h1><button class="gold" id="pTiep">CHƠI TIẾP</button><button class="nut" id="pLai">Chơi lại</button><button class="nut" id="pChon">Về màn chờ</button><button class="nut" id="pCai">Cài đặt</button>';
    $('pTiep').onclick = tiepTuc; $('pLai').onclick = async () => { if (await LumaConfirm.lose({title: 'Chơi lại từ đầu?', okText: 'CHƠI LẠI'})) batDau(); }; $('pChon').onclick = boVan; $('pCai').onclick = () => LumaBang.open('settings');
  }
  const tiepTuc = () => { if (manNay() === 'dung') { dat('choi'); last = 0; } };
  async function boVan() { if (await LumaConfirm.lose({title: 'Bỏ ván này?', okText: 'BỎ VÁN'})) moChon(); }
  const dangVan = () => !!g && (g.st === 'play' || g.st === 'loai'); if (window.LumaConfirm) LumaConfirm.risk(() => dangVan() ? {lines: ['Ván đang chơi sẽ mất.']} : null);
  function lui() { const m = manNay(); if (m === 'choi') tamDung(); else if (m === 'dung' || m === 'loai') boVan(); else if (m === 'het') moChon(); else return false; return true; }
  if (window.LumaBack) LumaBack.add(lui); $('lui').onclick = () => { if (window.LumaBack) LumaBack.back(); }; $('dung').onclick = tamDung;
  document.addEventListener('visibilitychange', () => { if (document.hidden) tamDung(); }); addEventListener('pagehide', tamDung); addEventListener('lumabang', e => { if (e.detail) tamDung(); else calm = !!prefs().calm; }); addEventListener('storage', () => { calm = !!prefs().calm; });

  /* ---------- tay: kéo ở đâu cũng được, cá bơi theo hướng kéo; vuốt nhanh rồi nhả, chạm nhanh, hoặc chạm ngón thứ hai là lướt ---------- */
  const tay = new Map(), phim = new Set(), cham = $('cham'), R0 = 46, dem = e => { const r = st.getBoundingClientRect(), k = r.width / 450; return {x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k}; }, dangChoi = () => g && !XEM && manNay() === 'choi' && g.st === 'play';
  cham.addEventListener('pointerdown', e => { if (!dangChoi()) return; try { cham.setPointerCapture(e.pointerId); } catch (x) {} const p = dem(e); if (tay.size) { const v = vao(); V.luot(g, v.x, v.y); } tay.set(e.pointerId, {x0: p.x, y0: p.y, x: p.x, y: p.y, sx: p.x, sy: p.y, luc: performance.now()}); });
  cham.addEventListener('pointermove', e => { const t = tay.get(e.pointerId); if (!t) return; const p = dem(e); t.x = p.x; t.y = p.y; const dx = t.x - t.x0, dy = t.y - t.y0, q = Math.hypot(dx, dy), xa = R0 * 1.25; if (q > xa) { t.x0 = t.x - dx / q * xa; t.y0 = t.y - dy / q * xa; } });      // gốc kéo đi theo tay nên đổi hướng luôn nhạy
  const nha = e => { const t = tay.get(e.pointerId); tay.delete(e.pointerId); if (!t || !dangChoi() || e.type === 'pointercancel') return; const p = dem(e), dx = p.x - t.sx, dy = p.y - t.sy, q = Math.hypot(dx, dy); if (performance.now() - t.luc < 240) { if (q > 20) V.luot(g, dx, dy); else if (q < 12) V.luot(g, 0, 0); } };
  cham.addEventListener('pointerup', nha); cham.addEventListener('pointercancel', nha);
  const PHIM = {ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1]};
  addEventListener('keydown', e => { if (e.key === 'Escape' && !LumaConfirm.isOpen() && manNay() !== 'chon') return lui(); if (PHIM[e.key]) phim.add(e.key); else if (e.key === ' ' && dangChoi()) { e.preventDefault(); const v = vao(); V.luot(g, v.x, v.y); } }); addEventListener('keyup', e => phim.delete(e.key)); addEventListener('blur', () => { phim.clear(); tay.clear(); });
  const can = () => { const t = tay.values().next().value; if (!t) return null; let x = (t.x - t.x0) / R0, y = (t.y - t.y0) / R0; const q = Math.hypot(x, y); if (q > 1) { x /= q; y /= q; } return {x0: t.x0, y0: t.y0, x, y}; };
  function vao() { const t = can(); if (t) return Math.hypot(t.x, t.y) < .14 ? {x: 0, y: 0} : t; let x = 0, y = 0; for (const k of phim) { x += PHIM[k][0]; y += PHIM[k][1]; } return {x, y}; }

  /* ---------- nhịp ---------- */
  function xuLy() { const ds = g.ev; g.ev = []; for (const e of ds) { su(e); if (!g) return; } }
  function buoc(dt, v) { V.step(g, dt, v || vao()); xuLy(); }
  let yen = 0;
  function khung(now) {
    requestAnimationFrame(khung); const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now; if (document.hidden) return; const m = manNay();
    if (m === 'chon') { Am.canh('chon'); if (nen) { nen.me.L = 40; nen.no = 0; V.step(nen, dt / 2, {x: Math.cos(now / 2600), y: Math.sin(now / 1900) * .5}); nen.ev = []; nen.st = 'play'; ve.khung(nen, dt, null); } return; }
    if (!g) return; const chay = m === 'choi' && !(window.LumaConfirm && LumaConfirm.isOpen()); let dv = 0;
    if (chay) { const cham1 = khua > 0 ? .08 : 1; khua = Math.max(0, khua - dt); dv = dt * cham1; const n = Math.max(1, Math.ceil(dv / .02)); for (let i = 0; i < n && g; i++) buoc(dv / n); if (!g) return; hud(dt); if (day < 6 && (dayT += dt) > 9 && day === 1) dayT = 0; }
    const nguy = g.st === 'play' && g.ca.some(f => (f.m === 'san' || f.m === 'ha' || f.m === 'lao') && V.doa(g, f)); yen = nguy || g.vua || g.cuongT > 0 ? 1.4 : Math.max(0, yen - dt); Am.canh(m === 'choi' ? yen > 0 ? 'nguy' : 'choi' : m === 'loai' ? 'dung' : m);
    ve.khung(g, m === 'loai' || m === 'dung' ? 0 : dv, chay ? can() : null);
  }
  window.VUA = {get g() { return g; }, get luu() { return luu; }, batDau, moChon, moLoai, tamDung, tiepTuc, buoc, ve};
  doKhung(); if (/[?&]choi=1/.test(location.search)) batDau(); else moChon(); requestAnimationFrame(khung);
})();
