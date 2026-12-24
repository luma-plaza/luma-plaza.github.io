/* LUMA CARD — hai mini game toàn màn hình ở sảnh: Máy xèng (máy 3D dựng bằng Blender, trống cuộn vẽ canvas) và Đoán lá (bàn có người chia bài).
 * Luật, tỉ lệ và tiền ở core/economy.js; ở đây chỉ vẽ và gọi. Kết quả có ngay lúc bấm và đã lưu, phần còn lại là trình diễn: thoát giữa chừng không mất gì.
 * Đang ngồi ở bàn (body.atTable) thì vẫn dùng bản thu gọn trong extra.js / extra2.js. Hình: tools/blender/build_mini.py + tools/mini_webp.py. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), ECO = LP_ECO, A = G.api, W = () => A.W(), fmt = A.fmt, S = (n, o) => A.S(n, o), calm = () => document.body.classList.contains('calm');
  const oBan = () => document.body.classList.contains('atTable'), IMG = n => `img/${n}.webp`, wait = ms => new Promise(r => setTimeout(r, ms));
  const vx = () => { const s = $('stage').getBoundingClientRect(); return s.width / 450 || 1; }, cho = el => { const s = $('stage').getBoundingClientRect(), r = el.getBoundingClientRect(), k = vx(); return [(r.left + r.width / 2 - s.left) / k, (r.top + r.height / 2 - s.top) / k]; };
  const lech = () => ($('stage').offsetHeight - 900) / 2;                               // lớp hạt #fx là vùng 450×900 nằm giữa khung
  const LUI = '<svg class="li"><use href="#li-back"/></svg>', DAU = (id, ten) => `<div class="mnTop"><button class="mgx" id="${id}X" aria-label="Quay lại">${LUI}</button><b class="mnTen">${ten}</b><span class="mnVi" title="Chip Poker"><i class="chipI"></i><b id="${id}Vi">0</b></span></div>`;
  const cuoc = (el, ds, dang, chon) => { el.innerHTML = ds.map(b => `<button type="button" class="${b === dang ? 'on' : ''}" data-b="${b}">${fmt(b)}</button>`).join(''); el.querySelectorAll('button').forEach(b => b.onclick = () => chon(+b.dataset.b)); };

  /* =============== MÁY XÈNG =============== */
  const SL = ECO.SLOT, TEN = { J: 'cherry', Q: 'bell', K: 'star', A: 'seven', chip: 'chip', gem: 'diamond', luma: 'luma' }, NHAN = { J: 'Anh đào', Q: 'Chuông', K: 'Sao', A: 'Số 7', chip: 'Chip', gem: 'Kim cương', luma: 'LUMA' };
  const bieu = {}, nhoe = {}; let bet = +LP.ls.get('lpSlotBet') || SL.bets[0], nap = null, mo = false, raf = 0;
  const hop = document.createElement('div'); hop.className = 'xg'; hop.innerHTML = DAU('xg', '') +
    `<div class="xgMay"><canvas id="xgTrong" width="1" height="1"></canvas><img src="${IMG('xeng-may')}" alt="" draggable="false"><canvas id="xgDen" width="1" height="1"></canvas>
      <div class="xgTen"><small>Nổ hũ <b>×${SL.PAY3.luma}</b></small><strong>MÁY XÈNG</strong></div><div class="xgSo"><small>THẮNG</small><b id="xgWin">0</b></div><button type="button" id="xgCan" aria-label="Cần gạt" data-silent></button></div>
    <div class="mnBet" id="xgBet" aria-label="Cược mỗi lượt"></div><button type="button" class="gold" id="xgQuay" data-silent></button>
    <div class="xgThuong">${SL.SYM.slice().reverse().map(s => `<span title="${LpT(NHAN[s])}" data-tip="<b>${LpT(NHAN[s])}</b> ${LpT(SL.PAY2[s] ? `Ba ô ×${SL.PAY3[s]}, hai ô đầu ×${SL.PAY2[s]}` : `Ba ô ×${SL.PAY3[s]}`)}"><img src="${IMG('sy3-' + TEN[s])}" alt="" draggable="false"><b>×${SL.PAY3[s]}</b></span>`).join('')}</div>
    <div class="xgLon" hidden><i></i><strong></strong><b></b></div>`;
  $('slot').appendChild(hop);
  const cvT = $('xgTrong'), cvD = $('xgDen'), cT = cvT.getContext('2d'), cD = cvD.getContext('2d');
  const RW = 312, RH = 306, COT = [51, 156, 261], NUA = 48 * Math.PI / 180, BUOC = 32 * Math.PI / 180, Y = d => 153 + 153 * Math.sin(d * BUOC) / Math.sin(NUA);   // trống cong: d = lệch so với hàng giữa
  const cuon = [0, 1, 2].map(() => ({ day: [], pos: 1, chay: null })), rnd = () => SL.SYM[Math.floor(Math.random() * SL.SYM.length)];
  const tt = { che: 'cho', hit: null, duong: [], tHit: 0, can: 0, canDen: 0, nhanh: 1, ho: 0, lan: 0 };
  // 48 bóng đèn quanh cửa cuộn, đúng vị trí trong build_mini.py (hàm BONG), xếp theo vòng để đèn chạy
  const BONG = (() => { const x0 = 42.5, y0 = 184.5, x1 = 381.5, y1 = 517.5, o = []; for (let i = 0; i < 12; i++) o.push([x0 + (x1 - x0) * i / 12, y0]); for (let i = 0; i < 12; i++) o.push([x1, y0 + (y1 - y0) * i / 12]); for (let i = 0; i < 12; i++) o.push([x1 - (x1 - x0) * i / 12, y1]); for (let i = 0; i < 12; i++) o.push([x0, y1 - (y1 - y0) * i / 12]); return o; })();
  const quang = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fffbe6'); g.addColorStop(.16, '#ffe9a0'); g.addColorStop(.34, 'rgba(255,186,70,.5)'); g.addColorStop(1, 'rgba(255,140,30,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; })();
  const naAnh = new Image(); naAnh.src = IMG('xeng-nam');
  function napHinh() {
    return nap || (nap = Promise.all(SL.SYM.map(s => new Promise(r => { const im = new Image(); im.onload = () => {
      bieu[s] = im; const c = document.createElement('canvas'); c.width = 128; c.height = 230; const x = c.getContext('2d'); x.globalAlpha = .13;       // bản nhoè dọc, dùng khi cuộn quay nhanh
      for (let i = 0; i < 13; i++) x.drawImage(im, 0, i * 8.5, 128, 128); nhoe[s] = c; r(); }; im.onerror = () => { nap = null; r(); }; im.src = IMG('sy3-' + TEN[s]); }))));
  }
  function coCanvas() { const k = Math.min(3, Math.max(1, vx() * (devicePixelRatio || 1))); if (cvT.width !== Math.round(RW * k)) { cvT.width = Math.round(RW * k); cvT.height = Math.round(RH * k); cvD.width = Math.round(450 * k); cvD.height = Math.round(650 * k); } cT.setTransform(k, 0, 0, k, 0, 0); cD.setTransform(k, 0, 0, k, 0, 0); }
  let nenT = null;
  function nenTrong() {                                                                  // mặt trống ngà, tối dần về hai mép, vẽ một lần
    const c = document.createElement('canvas'); c.width = RW; c.height = RH; const x = c.getContext('2d'); x.fillStyle = '#120812'; x.fillRect(0, 0, RW, RH);
    COT.forEach(cx => { const g = x.createLinearGradient(0, 0, 0, RH); [[0, '#6f5a49'], [.12, '#b9a68c'], [.3, '#f3e8d0'], [.5, '#fffaf0'], [.7, '#f1e4ca'], [.88, '#b09a80'], [1, '#5d4a3d']].forEach(([p, m]) => g.addColorStop(p, m)); x.fillStyle = g; x.fillRect(cx - 49, 0, 98, RH);
      const v = x.createLinearGradient(cx - 49, 0, cx + 49, 0); v.addColorStop(0, 'rgba(60,30,20,.45)'); v.addColorStop(.12, 'rgba(60,30,20,0)'); v.addColorStop(.88, 'rgba(60,30,20,0)'); v.addColorStop(1, 'rgba(60,30,20,.45)'); x.fillStyle = v; x.fillRect(cx - 49, 0, 98, RH); });
    return c;
  }
  let bongDo = null;
  function doBong() { const c = document.createElement('canvas'); c.width = 1; c.height = RH; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, RH); [[0, .72], [.1, .34], [.26, 0], [.74, 0], [.9, .34], [1, .76]].forEach(([p, a]) => g.addColorStop(p, `rgba(20,6,16,${a})`)); x.fillStyle = g; x.fillRect(0, 0, 1, RH); return c; }
  function veTrong(now) {
    cT.drawImage(nenT = nenT || nenTrong(), 0, 0);
    cuon.forEach((c, i) => {
      const nhanhLam = c.v > 7, i0 = Math.floor(c.pos) - 2;
      for (let k = i0; k <= i0 + 4; k++) {
        const s = c.day[k]; if (!s || !bieu[s]) continue; const d = k - c.pos; if (Math.abs(d) > 1.95) continue;
        const y = Y(d), sq = Math.cos(d * BUOC), hang = Math.round(d + 1), trung = tt.hit && tt.hit.has(i + ',' + hang), w = (s === 'luma' ? 98 : 90) * (trung ? 1.07 + .07 * Math.sin((now - tt.tHit) / 110) : 1);
        cT.globalAlpha = tt.hit && !trung ? .3 : 1;
        if (nhanhLam) cT.drawImage(nhoe[s], COT[i] - w / 2, y - w * .9 * sq, w, w * 1.8 * sq);
        else { if (trung) { cT.globalCompositeOperation = 'multiply'; const g = cT.createRadialGradient(COT[i], y, 4, COT[i], y, 58); g.addColorStop(0, '#ffc94a'); g.addColorStop(1, '#ffffff'); cT.fillStyle = g; cT.fillRect(COT[i] - 47, y - 52, 94, 104); cT.globalCompositeOperation = 'source-over'; }
          cT.drawImage(bieu[s], COT[i] - w / 2, y - w / 2 * sq, w, w * sq); }
      }
      cT.globalAlpha = 1;
      if (tt.ho && i === 2 && c.chay) { cT.globalCompositeOperation = 'multiply'; cT.fillStyle = `rgba(255,190,60,${.35 + .25 * Math.sin(now / 90)})`; cT.fillRect(COT[2] - 49, 0, 98, RH); cT.globalCompositeOperation = 'source-over'; }
    });
    cT.drawImage(bongDo = bongDo || doBong(), 0, 0, RW, RH);
    if (tt.ho) { cT.fillStyle = 'rgba(12,2,14,.42)'; cT.fillRect(0, 0, 209, RH); }          // chờ cuộn cuối: hai cuộn đầu tối lại
  }
  function veDen(now) {
    cD.clearRect(0, 0, 450, 650); cD.globalCompositeOperation = 'lighter';
    const t = now / 1000, tinh = calm();
    BONG.forEach(([x, y], i) => { let a; if (tinh) a = .75; else if (tt.che === 'thang') a = (i + Math.floor(t * 9)) % 2 ? 1 : .15; else if (tt.che === 'quay') a = Math.pow(1 - ((i / 12 - t * 3.2) % 1 + 1) % 1, 1.6); else a = .35 + .6 * Math.pow(1 - ((i / 24 - t * .45) % 1 + 1) % 1, 2);
      const r = 15 + 7 * a; cD.globalAlpha = a; cD.drawImage(quang, x - r, y - r, r * 2, r * 2); });
    cD.globalAlpha = 1; cD.globalCompositeOperation = 'source-over';
    if (tt.duong.length && tt.che === 'thang') {                                          // đường thắng: chạy lần lượt từng đường
      const e = now - tt.tHit, l = tt.duong[Math.floor(e / 900) % tt.duong.length], L = SL.LINES[l.k], P = L.map(p => [56 + COT[p[0]], 198 + Y(p[1] - 1)]), kq = Math.min(1, (e % 900) / 260) * (l.n - 1);
      cD.beginPath(); cD.moveTo(P[0][0], P[0][1]); for (let i = 1; i < l.n; i++) { const u = Math.max(0, Math.min(1, kq - i + 1)); cD.lineTo(P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u); }
      cD.lineCap = cD.lineJoin = 'round'; cD.strokeStyle = 'rgba(255,150,30,.45)'; cD.lineWidth = 15; cD.stroke(); cD.strokeStyle = '#ffd24a'; cD.lineWidth = 6; cD.stroke(); cD.strokeStyle = '#fffbe2'; cD.lineWidth = 2; cD.stroke();
    }
    // cần gạt: thanh vàng quay quanh trục, nhìn thẳng nên chỉ thấy dài ngắn; nắm đỏ to dần khi hạ về phía người chơi
    tt.can += (tt.canDen - tt.can) * (tt.canDen > tt.can ? .3 : .16); const g = (16 + 116 * tt.can) * Math.PI / 180, py = 372, by = py - 128 * Math.cos(g), r = 19 * (1 + .2 * Math.sin(g));
    const v = cD.createLinearGradient(405, 0, 415, 0); v.addColorStop(0, '#7a4a10'); v.addColorStop(.35, '#fff0b0'); v.addColorStop(.6, '#e7a93a'); v.addColorStop(1, '#6b3d0c'); cD.fillStyle = v; cD.fillRect(405.5, Math.min(py, by), 9, Math.abs(by - py)); cD.beginPath(); cD.arc(410, py, 8, 0, 7); cD.fill();
    if (naAnh.complete && naAnh.naturalWidth) cD.drawImage(naAnh, 412 - r * 1.15, by - r * 1.15, r * 2.3, r * 2.3);
  }
  // một cuộn: lùi nhẹ lấy đà → tăng tốc → chạy đều → hãm, lố một chút rồi nảy về đúng ô
  const DA = .12, TANG = .2, HAM = .46, C1 = 1.5, VE = u => { const p = u - 1; return 1 + (C1 + 1) * p * p * p + C1 * p * p; };
  function buocCuon(c, dt) {
    const r = c.chay; if (!r) { c.v = 0; return; } r.t += dt * tt.nhanh; const truoc = c.pos, d2 = r.V * HAM / (3 + C1), deu = (r.N - d2 - r.V * TANG / 2) / r.V; let t = r.t, q;
    if (t < DA) q = -.22 * Math.sin(t / DA * Math.PI / 2); else { t -= DA; if (t < TANG) q = -.22 * (1 - t / TANG) + r.V * t * t / TANG / 2; else if (t < TANG + deu) q = r.V * TANG / 2 + r.V * (t - TANG); else { const u = Math.min(1, (t - TANG - deu) / HAM); q = r.N - d2 + d2 * VE(u); if (u > .42 && !r.keu) { r.keu = 1; r.dung(); } if (u >= 1) { c.pos = 1; c.v = 0; c.chay = null; c.day.length = 3; r.xong(); return; } } }
    c.pos = r.N + 1 - q; c.v = Math.abs(c.pos - truoc) / Math.max(dt, .001);
  }
  let cu = 0;
  function vong(now) {
    raf = 0; if (!mo) return; const dt = Math.min(.05, (now - cu) / 1000 || 0); cu = now;
    cuon.forEach(c => buocCuon(c, dt)); veTrong(now); veDen(now); raf = requestAnimationFrame(vong);
  }
  function veMay() {
    const fr = ECO.slotFree(W(), A.today()); if (!SL.bets.includes(bet)) bet = SL.bets[0];
    cuoc($('xgBet'), SL.bets, bet, b => { if (tt.lan) return; bet = b; LP.ls.set('lpSlotBet', b); veMay(); }); $('xgBet').classList.toggle('mo', fr > 0);
    $('xgQuay').innerHTML = fr ? `QUAY MIỄN PHÍ <small>còn ${fr} lượt hôm nay</small>` : `QUAY <small>${fmt(bet)} chip</small>`; if (!tt.lan) $('xgVi').textContent = fmt(W().chips);
  }
  function moMay() { $('slot').hidden = false; mo = true; tt.che = 'cho'; tt.hit = null; tt.duong = []; $('xgWin').textContent = '0'; hop.querySelector('.xgLon').hidden = true; cuon.forEach(c => { if (!c.day.length || c.chay) { c.day = [rnd(), rnd(), rnd()]; c.pos = 1; c.chay = null; } }); tt.lan = tt.ho = 0; veMay(); coCanvas(); napHinh(); S('open'); cu = performance.now(); if (!raf) raf = requestAnimationFrame(vong); }
  let phien = 0;
  function dongMay() { mo = false; phien++; tt.lan = tt.ho = 0; hop.classList.remove('quay'); cuon.forEach(c => { c.chay = null; if (c.day.length > 3) { c.day.length = 3; c.pos = 1; } }); }
  async function quay() {
    if (tt.lan) { tt.nhanh = 3.5; return; }                                              // chạm lần nữa trong lúc quay: dừng nhanh
    const free = ECO.slotFree(W(), A.today()) > 0, r = ECO.spin(W(), A.today(), bet, Math.random, free); if (typeof r === 'string') { LP.toast(r); tt.canDen = 0; return; }
    A.saveW(); const ma = ++phien; tt.lan = 1; tt.nhanh = calm() ? 3 : 1; tt.hit = null; tt.duong = []; tt.che = 'quay'; hop.querySelector('.xgLon').hidden = true; hop.classList.add('quay'); veMay(); $('xgWin').textContent = '0'; $('xgVi').textContent = fmt(W().chips - r.win);
    tt.canDen = 1; setTimeout(() => tt.canDen = 0, 260); S('whoosh'); LP.buzz('mid');
    await napHinh(); if (ma !== phien) return;
    // hai cuộn đầu đã trùng ô quý trên một đường: cuộn cuối quay lâu hơn cho hồi hộp (kết quả đã có từ trước, không đổi)
    const ho = !calm() && SL.LINES.some(L => { const a = r.grid[0][L[0][1]]; return a === r.grid[1][L[1][1]] && SL.PAY3[a] >= 28; });
    const N = [16, 26, ho ? 62 : 36], keu = setInterval(() => { if (ma !== phien || !tt.lan) return clearInterval(keu); S('tick', { gain: .22, rate: .7 + Math.random() * .2 }); }, 85);
    await Promise.all(cuon.map((c, i) => new Promise(xong => {
      const cuDay = c.day.slice(0, 3), day = r.grid[i].slice(); for (let k = 3; k < N[i]; k++) day.push(rnd()); c.day = day.concat(cuDay, [rnd(), rnd()]); c.pos = N[i] + 1;
      c.chay = { t: -i * .05, N: N[i], V: ho && i === 2 ? 21 : 26, xong, dung() { S('check', { gain: .8, rate: 1 - i * .06 }); S('chip', { gain: .5, rate: .7 + i * .1 }); LP.buzz('light'); if (i === 1 && ho && ma === phien) { tt.ho = 1; S('heartbeat'); const h = setInterval(() => { if (!tt.ho || ma !== phien) return clearInterval(h); S('heartbeat'); }, 620); } if (i === 2) tt.ho = 0; } };
    }))); clearInterval(keu); if (ma !== phien) return; tt.ho = 0; hop.classList.remove('quay');
    if (r.win) {
      tt.hit = new Set(); r.lines.forEach(l => SL.LINES[l.k].slice(0, l.n).forEach(p => tt.hit.add(p[0] + ',' + p[1]))); tt.duong = r.lines; tt.tHit = performance.now(); tt.che = 'thang';
      const he = r.win / r.bet, hu = r.lines.some(l => l.sym === 'luma' && l.n === 3), lon = he >= 5 || hu, [vxx, vy] = cho($('xgWin'));
      S(lon ? 'bigwin' : he >= 1 ? 'win' : 'coin'); LP.buzz(lon ? 'heavy' : 'mid'); FX.burst(vxx, vy - lech(), { n: 18, max: 180 });
      if (lon) thangLon(hu ? 'NỔ HŨ' : he >= 20 ? 'THẮNG CỰC LỚN' : 'THẮNG LỚN', r.win, hu || he >= 20);
      FX.count($('xgWin'), 0, r.win, lon ? 1500 : 650, fmt); const [bx, by] = cho($('xgVi')); FX.chips(vxx, vy, bx, by, lon ? 8 : 4, null, { onLand: () => S('coin', { gain: .35 }) }); FX.count($('xgVi'), W().chips - r.win, W().chips, lon ? 1500 : 800, fmt);
      await wait(lon ? 1700 : 500); if (ma !== phien) return;
    } else tt.che = 'cho';
    tt.lan = 0; veMay();
  }
  function thangLon(ten, so, cuc) {
    const o = hop.querySelector('.xgLon'), ma = phien; o.hidden = false; o.classList.toggle('cuc', cuc); o.querySelector('strong').textContent = ten; FX.count(o.querySelector('b'), 0, so, 1400, fmt); FX.shake();
    FX.confetti(cuc ? 90 : 45); for (let i = 0; i < (cuc ? 5 : 3); i++) setTimeout(() => { if (ma === phien && mo) FX.coins(110 + Math.random() * 230, 330, 22); }, i * 260);
    o.onclick = () => { o.hidden = true; }; setTimeout(() => { if (ma === phien) o.hidden = true; }, cuc ? 3600 : 2600);
  }
  $('xgQuay').onclick = quay; $('xgX').onclick = () => $('slClose').click();
  { const c = $('xgCan'); let y0 = null, da = false;                                      // kéo cần xuống, hoặc chỉ chạm
    c.addEventListener('pointerdown', e => { if (tt.lan) return; y0 = e.clientY; da = false; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', e => { if (y0 == null || da) return; const k = Math.max(0, Math.min(1, (e.clientY - y0) / vx() / 110)); tt.canDen = tt.can = k; if (k > .8) { da = true; quay(); } });
    const tha = () => { if (y0 != null && !da) tt.canDen = 0; y0 = null; }; c.addEventListener('pointerup', tha); c.addEventListener('pointercancel', tha); c.onclick = () => { if (!da) quay(); da = false; }; }
  new MutationObserver(() => { if ($('slot').hidden && mo) dongMay(); }).observe($('slot'), { attributes: true, attributeFilter: ['hidden'] });
  addEventListener('resize', () => { if (mo) coCanvas(); });

  /* =============== ĐOÁN LÁ =============== */
  const GU = ECO.GUESS, RK = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'], SU = ['♠', '♥', '♦', '♣']; let gb = +LP.ls.get('lpGuBet') || GU.bets[0], ban = 0, truoc = null, chuoi = 0, gp = 0, voi = 1;
  const doC = c => (c & 3) === 1 || (c & 3) === 2, la = (c, cls) => c >= 52 ? `<i class="dlc jk ${cls || ''}"></i>` : `<i class="dlc ${doC(c) ? 'red ' : ''}${cls || ''}"><b>${RK[c >> 2]}</b><em>${SU[c & 3]}</em></i>`;
  const dl = document.createElement('div'); dl.className = 'dl'; dl.innerHTML = `<img class="dlCo" src="${IMG('dealer')}" alt="" draggable="false"><div class="dlBan"></div>` + DAU('dl', 'ĐOÁN LÁ') +
    `<div class="dlNoi" id="dlNoi" role="status"></div><div class="dlBo" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="dlQua" id="dlQua"></div><div class="dlChuoi" id="dlChuoi" hidden></div>
    <div class="dlLa" id="dlLa"><div class="dlXoay"><div class="dlMat"></div><div class="dlLung"></div></div></div>
    <div class="dlCua">${[['black', 'ĐEN', la(48) + la(51)], ['red', 'ĐỎ', la(49) + la(50)], ['ace', 'ÁT', la(49, 'at') + la(48, 'at')], ['joker', 'JOKER', la(52)]].map(([k, t, h]) => `<button type="button" data-k="${k}" data-silent><span>${h}</span><b>${t}</b><small>×${GU.pay[k]}</small></button>`).join('')}</div>
    <div class="mnBet" id="dlBet" aria-label="Cược mỗi lượt"></div><div class="dlCuoi"><span id="dlFree"></span><button type="button" id="dlLai" data-silent>↻ Cược lại</button></div>`;
  $('guess').appendChild(dl); const LA = $('dlLa'), XO = LA.querySelector('.dlXoay');
  const NOI = { chao: ['Mời bạn chọn cửa'], rut: ['Lá này là gì đây…', 'Xem nào…', 'Hồi hộp chưa…'], trung: ['Trúng rồi! +{0}', 'Đẹp quá! +{0}', 'Bạn đoán hay thật! +{0}'], truot: ['Hụt rồi, ván sau nhé', 'Chưa phải lần này'] };
  const noi = (loai, so) => { const d = NOI[loai], el = $('dlNoi'); el.className = 'dlNoi ' + loai; el.textContent = d[Math.floor(Math.random() * d.length)].replace('{0}', so || ''); if (!calm()) el.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'ease-out' }); };
  function veDoan() {
    const fr = ECO.guessFree(W(), A.today()); if (!GU.bets.includes(gb)) gb = GU.bets[0]; cuoc($('dlBet'), GU.bets, gb, b => { if (ban) return; gb = b; LP.ls.set('lpGuBet', b); veDoan(); }); $('dlBet').classList.toggle('mo', fr > 0);
    $('dlFree').textContent = fr ? `Còn ${fr} lượt miễn phí` : `Cược ${fmt(gb)} chip`; $('dlVi').textContent = fmt(W().chips); $('dlQua').innerHTML = (W().guess.last || []).slice(ban ? 1 : 0, 8 + (ban ? 1 : 0)).map(c => la(c)).join(''); $('dlLai').disabled = !truoc;
    $('dlChuoi').hidden = chuoi < 2; $('dlChuoi').innerHTML = `<b>${chuoi}</b><small>trúng liền</small>`;
  }
  function moDoan() { const bk = A.ART[W().eq.back]; dl.style.setProperty('--lung', bk ? `url(${bk})` : `url(${IMG('back-royal')})`); $('guess').hidden = false; ban = 0; gp++; chuoi = 0; dl.classList.remove('dang'); LA.className = 'dlLa'; LA.getAnimations({ subtree: true }).forEach(a => a.cancel()); dl.querySelectorAll('.dlCua button').forEach(b => b.className = ''); veDoan(); noi('chao'); S('open'); }
  async function doan(k) {
    if (ban) { voi = .3; return; }
    const free = ECO.guessFree(W(), A.today()) > 0, r = ECO.guess(W(), A.today(), k, gb, Math.random, free); if (typeof r === 'string') { LP.toast(r); return; }
    A.saveW(); const ma = ++gp, con = () => ma === gp && !$('guess').hidden, em = calm(), nut = dl.querySelector(`.dlCua [data-k=${k}]`), nghi = async ms => { const t0 = performance.now(); while (performance.now() - t0 < ms * voi) await wait(16); return con(); };
    ban = 1; truoc = k; voi = em ? .35 : 1; dl.classList.add('dang'); dl.querySelectorAll('.dlCua button').forEach(b => { b.className = b === nut ? 'chon' : 'mo'; }); veDoan(); $('dlVi').textContent = fmt(W().chips - r.win);
    const [vX, vY] = cho($('dlVi')), [nx, ny] = cho(nut.querySelector('span')); S('chip'); LP.buzz('light'); if (!free) FX.chips(vX, vY, nx, ny, 3, null, { dur: 300, onLand: () => S('chip', { gain: .5 }) });
    // rút lá từ bộ bài ra giữa bàn
    XO.getAnimations().forEach(a => a.cancel()); LA.className = 'dlLa'; XO.querySelector('.dlMat').innerHTML = r.joker ? `<img src="${IMG('card-joker')}" alt="">` : matLa(r.card); XO.querySelector('.dlMat').className = 'dlMat' + (!r.joker && doC(r.card) ? ' red' : '') + (r.joker ? ' jk' : '');
    const [bx, by] = cho(dl.querySelector('.dlBo')), [lx, ly] = cho(LA); S('slide'); noi('rut');
    LA.animate([{ transform: `translate(${bx - lx}px,${by - ly}px) rotate(14deg) scale(.42)` }, { transform: `translate(${(bx - lx) * .4}px,${(by - ly) * .4 - 34}px) rotate(-7deg) scale(.86)`, offset: .55 }, { transform: 'none' }], { duration: 430 * voi, easing: 'cubic-bezier(.3,.6,.3,1)' }); if (!await nghi(460)) return;
    // nặn bài: nghiêng dần cho hé mép, tim đập, rồi lật phắt
    const nan = !em; if (nan) { S('squeeze', { gain: .6 }); S('heartbeat', { gain: .8 }); const a = XO.animate([{ transform: 'none' }, { transform: 'translateZ(40px) rotateY(-20deg) rotateX(8deg)', offset: .35 }, { transform: 'translateZ(60px) rotateY(-34deg) rotateX(4deg)', offset: .6 }, { transform: 'translateZ(60px) rotateY(-30deg) rotateX(9deg)', offset: .75 }, { transform: 'translateZ(80px) rotateY(-58deg) rotateX(2deg)' }], { duration: 900, easing: 'ease-in-out', fill: 'forwards' }); const t = setInterval(() => { a.playbackRate = voi < 1 ? 4 : 1; }, 50); setTimeout(() => clearInterval(t), 1000); if (!await nghi(560)) return; S('heartbeat', { gain: 1 }); LP.buzz('light'); if (!await nghi(360)) return; }
    S('flip'); LP.buzz('mid'); XO.animate([{ transform: nan ? 'translateZ(80px) rotateY(-58deg)' : 'none' }, { transform: 'translateZ(90px) rotateY(-150deg)', offset: .5 }, { transform: 'translateZ(20px) rotateY(-188deg)', offset: .8 }, { transform: 'rotateY(-180deg)' }], { duration: em ? 200 : 380, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'forwards' }); if (!await nghi(240)) return;
    const [, cy] = [0, ly - lech()], to = r.win >= r.bet * 10;
    if (r.hit) { chuoi++; LA.classList.add('trung'); nut.className = 'chon trung'; noi('trung', fmt(r.win)); S(to ? 'bigwin' : 'win'); LP.buzz(to ? 'heavy' : 'mid'); FX.burst(lx, cy, { n: to ? 60 : 30, max: to ? 420 : 300, l1: 1500 }); if (to) { FX.confetti(80); FX.coins(lx, cy, 40); FX.shake(); }
      await nghi(260); FX.chips(nx, ny, vX, vY, to ? 8 : 5, null, { onLand: () => S('coin', { gain: .35 }) }); FX.count($('dlVi'), W().chips - r.win, W().chips, to ? 1300 : 800, fmt); if (!await nghi(to ? 1300 : 760)) return; }
    else { chuoi = 0; LA.classList.add('truot'); nut.className = 'truot'; noi('truot'); S('fold', { gain: .7 }); if (!free) FX.chips(nx, ny, 225, 300 + lech(), 3, null, { dur: 380 }); if (!await nghi(560)) return; }
    ban = 0; dl.classList.remove('dang'); dl.querySelectorAll('.dlCua button').forEach(b => { b.className = b === nut ? 'vua' : ''; }); veDoan();
  }
  // mặt lá to: chất xếp đúng kiểu bài thật, J Q K là chữ lớn lồng chất
  const COTL = { 1: [[50, 50]], 2: [[50, 20], [50, 80]], 3: [[50, 20], [50, 50], [50, 80]], 4: [[30, 20], [70, 20], [30, 80], [70, 80]], 5: [[30, 20], [70, 20], [50, 50], [30, 80], [70, 80]], 6: [[30, 20], [70, 20], [30, 50], [70, 50], [30, 80], [70, 80]], 7: [[30, 20], [70, 20], [50, 35], [30, 50], [70, 50], [30, 80], [70, 80]], 8: [[30, 20], [70, 20], [50, 35], [30, 50], [70, 50], [50, 65], [30, 80], [70, 80]], 9: [[30, 20], [70, 20], [30, 40], [70, 40], [50, 50], [30, 60], [70, 60], [30, 80], [70, 80]], 10: [[30, 20], [70, 20], [50, 30], [30, 40], [70, 40], [30, 60], [70, 60], [50, 70], [30, 80], [70, 80]] };
  function matLa(c) { const h = c >> 2, s = SU[c & 3], g = `<span class="goc"><b>${RK[h]}</b><em>${s}</em></span>`, giua = h === 12 ? `<i class="to">${s}</i>` : h >= 9 ? `<i class="hinh">${RK[h]}<em>${s}</em></i>` : COTL[h + 2].map(([x, y]) => `<i style="left:${x}%;top:${y}%${y > 50 ? ';rotate:180deg' : ''}">${s}</i>`).join(''); return g + `<span class="giua">${giua}</span>` + g.replace('goc', 'goc duoi'); }
  dl.querySelectorAll('.dlCua button').forEach(b => b.onclick = () => doan(b.dataset.k)); $('dlLai').onclick = () => truoc && doan(truoc); LA.onclick = () => { if (ban) voi = .3; }; $('dlX').onclick = () => { gp++; ban = 0; $('guClose').click(); };

  /* =============== SẢNH: hai tấm mời chơi =============== */
  let doi = 0;
  G.miniSanh = function () {
    const w = W(), fs = ECO.slotFree(w, A.today()), fg = ECO.guessFree(w, A.today()), moi = (id, hinh, ten, phu, fr) => `<button type="button" class="mnMoi ${id}" id="${id}"><span class="mnHinh" aria-hidden="true">${hinh}</span><span class="mnChu"><b>${ten}</b><small>${phu}</small>${fr ? `<em>${fr} lượt miễn phí</em>` : ''}<strong>CHƠI ›</strong></span></button>`;
    $('miniList').innerHTML = moi('mSlot', `<span class="mnO">${['seven', 'seven', 'luma'].map(n => `<i><img src="${IMG('sy3-' + n)}" alt=""></i>`).join('')}</span><img class="mnMay" src="${IMG('xeng-may')}" alt=""><img class="mnNam" src="${IMG('xeng-nam')}" alt="">`, 'Máy xèng LUMA', `5 đường · thưởng tới ×${SL.PAY3.luma}`, fs) +
      moi('mGuess', `<span class="mnQuat">${la(50)}${la(51)}${la(52)}${la(49)}${la(48)}</span>`, 'Đoán lá LUMA', 'Đen/Đỏ ×1.9 · Át ×13 · Joker ×26', fg);
    $('mSlot').onclick = () => G.miniMo('slot'); $('mGuess').onclick = () => G.miniMo('guess');
    clearInterval(doi); if (!calm()) doi = setInterval(() => { const o = document.querySelectorAll('#mSlot .mnO i'); if (!o.length || $('pgMini').hidden || $('lobby').hidden || mo || document.hidden) { if (!o.length) clearInterval(doi); return; }
      o.forEach((el, i) => setTimeout(() => { const im = el.firstChild; im.src = IMG('sy3-' + TEN[rnd()]); im.animate([{ transform: 'translateY(-110%)' }, { transform: 'translateY(8%)', offset: .7 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); }, i * 170)); }, 3200);
  };
  G.miniMo = loai => { if (oBan()) return false; loai === 'slot' ? moMay() : moDoan(); return true; };
  const moCu = G.openGuess; G.openGuess = () => { if (!G.miniMo('guess')) moCu(); };
})();
