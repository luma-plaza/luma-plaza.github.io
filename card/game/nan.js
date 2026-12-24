/* LUMA CARD — nặn bài (24/12/2026): hai lá được chia nằm úp, kéo thì lá phóng to và cong theo ngón tay, hé dần chân bài.
 * Kéo về hướng nào thì mép đối diện bong lên hướng đó. Chạm một cái là lật cả hai. Tới lượt mà chưa xem thì tự lật.
 * Chỉ là cách mở bài mình trên máy mình: không đổi luật, không giữ ván lại (người khác vẫn đánh tiếp).
 *   G.nan.up(mine, lat)  bài vừa chia xong, lat() = lật sáng tại chỗ     G.nan.xong()  lật ngay     G.nan.khi(fn)  chạy khi đã xem bài */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), W = 196, H = 274, S = (n, o) => LP.sfx(n, o);
  const RK = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'], SU = ['♠', '♥', '♦', '♣'];
  const Tay = document.createElement('div'); Tay.id = 'nanH'; Tay.hidden = true;
  const O = document.createElement('div'); O.id = 'nan'; O.hidden = true;
  O.innerHTML = `<div class="nCho"></div><div class="nLa" style="width:${W}px;height:${H}px"><div class="nU"></div><div class="nBong"><div class="nF"></div></div></div>`;
  $('table').append(Tay, O);
  const La = O.querySelector('.nLa'), U = O.querySelector('.nU'), Bo = O.querySelector('.nBong'), F = O.querySelector('.nF'), Cho = O.querySelector('.nCho');
  let mine = null, lat = null, cho = [], k = 0, ban = 0, D = [0, 0], C = null, goc = null, keo = 0, raf = 0, nac = 0, hen = 0;

  // mặt lá đủ chân như lá thật: đang hé thì giấu số ở góc, nhìn chân mà đoán; ngửa hẳn mới hiện số (lớp ro)
  const Y = { a: 17, b: 50, c: 83 }, CH = { 0: 'Ca Cc', 1: 'Ca Cb Cc', 2: 'La Ra Lc Rc', 3: 'La Ra Lc Rc Cb', 4: 'La Ra Lb Rb Lc Rc', 5: 'La Ra Lb Rb Lc Rc C33', 6: 'La Ra Lb Rb Lc Rc C33 C67', 7: 'La Ra L39 R39 L61 R61 Lc Rc Cb', 8: 'La Ra L39 R39 L61 R61 Lc Rc C28 C72' };
  function mat(c) {
    const r = c >> 2, s = SU[c & 3], g = `<b>${RK[r]}</b><i>${s}</i>`;
    const than = r === 12 ? `<u class="at">${s}</u>` : r > 8 ? `<div class="hinh"><em>${RK[r]}</em><u>${s}</u><u class="n">${s}</u></div>` : CH[r].split(' ').map(p => { const x = { L: 30, C: 50, R: 70 }[p[0]], y = Y[p.slice(1)] || +p.slice(1); return `<u style="left:${x}%;top:${y}%"${y > 51 ? ' class="n"' : ''}>${s}</u>`; }).join('');
    F.className = 'nF f su' + (c & 3) + ((c & 3) === 1 || (c & 3) === 2 ? ' red' : ''); F.innerHTML = `<span class="g">${g}</span><span class="g n">${g}</span>${than}<s></s>`;
  }
  // cắt khung lá theo nếp gấp (m, n); phia = 1: phần còn nằm, -1: phần bong lên
  function cat(m, n, phia) {
    const P = [[0, 0], [W, 0], [W, H], [0, H]], R = [], d = p => ((p[0] - m[0]) * n[0] + (p[1] - m[1]) * n[1]) * phia;
    P.forEach((p, i) => { const q = P[(i + 1) % 4], a = d(p), b = d(q); if (a >= 0) R.push(p); if (a * b < 0) { const t = a / (a - b); R.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } });
    return R;
  }
  const dien = P => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2 / (W * H);
  const poly = P => P.length > 2 ? 'polygon(' + P.map(p => p[0].toFixed(1) + 'px ' + p[1].toFixed(1) + 'px').join(',') + ')' : 'polygon(0 0,0 0,0 0)';
  let bongLen = 0;
  function ve() {
    const l = Math.hypot(D[0], D[1]); if (l < 1 || !C) { U.style.clipPath = ''; Bo.style.visibility = 'hidden'; bongLen = 0; return; }
    const n = [D[0] / l, D[1] / l], m = [C[0] + D[0] / 2, C[1] + D[1] / 2], lenP = cat(m, n, -1); bongLen = dien(lenP);
    U.style.clipPath = poly(cat(m, n, 1)); Bo.style.visibility = '';
    // phần bong = mặt lá soi qua nếp gấp: gương của mặt lá (nhìn từ sau) rồi gương qua nếp
    const xx = 1 - 2 * n[0] * n[0], xy = -2 * n[0] * n[1], yy = 1 - 2 * n[1] * n[1], t = 2 * (m[0] * n[0] + m[1] * n[1]);
    F.style.transform = `matrix(${-xx},${-xy},${xy},${yy},${W * xx + t * n[0]},${W * xy + t * n[1]})`;
    F.style.clipPath = poly(lenP.map(p => [W - p[0], p[1]]));
    // bóng cong dọc nếp gấp
    const d = [n[0], -n[1]], a = Math.atan2(d[0], -d[1]), G2 = Math.abs(W * Math.sin(a)) + Math.abs(H * Math.cos(a)), at = (((W - m[0]) - W / 2) * d[0] + (m[1] - H / 2) * d[1]) / G2 * 100 + 50;
    F.lastChild.style.background = `linear-gradient(${a}rad,rgba(30,10,0,.42) ${at}%,rgba(255,255,255,.75) ${at + 5}%,rgba(255,255,255,0) ${at + 13}%,rgba(40,20,0,.14) ${at + 40}%)`;
  }
  const chay = (tu, den, ms, xong) => { cancelAnimationFrame(raf); const t0 = performance.now(); (function f(t) { const q = Math.max(0, Math.min(1, (t - t0) / ms)), e = 1 - Math.pow(1 - q, 3); D = [tu[0] + (den[0] - tu[0]) * e, tu[1] + (den[1] - tu[1]) * e]; ve(); if (q < 1) raf = requestAnimationFrame(f); else if (xong) xong(); })(t0); };

  function dat() { // đặt lá thứ k lên bàn nặn
    ban = 0; D = [0, 0]; C = null; nac = 0; mat(mine[k]); F.style.transition = 'none'; U.style.opacity = 1; ve(); Cho.hidden = k > 0; La.classList.remove('vao'); void La.offsetWidth; La.classList.add('vao');
  }
  function moTo() {
    if (!O.hidden) return; clearTimeout(hen); k = 0; O.querySelectorAll('.nXem').forEach(x => x.remove()); O.hidden = false; void O.offsetWidth; O.classList.add('on'); S('slide', { gain: .5 }); LP.buzz('light'); if (G.chi && !G.tut) G.chi.tat(); dat();
    LP.music.duck(2500);
  }
  function hetLa() { // bong đủ rồi: lá tự lật nốt, ngửa phẳng ra
    if (ban) return; ban = 1; goc = null; const l = Math.hypot(D[0], D[1]) || 1, n = [D[0] / l, D[1] / l], xa = 2.05 * (Math.abs(n[0]) * W + Math.abs(n[1]) * H), so = k;
    S('flip', { vang: .2 }); LP.tram(.55); LP.buzz([16, 26, 38]);
    chay(D, [n[0] * xa, n[1] * xa], 170, () => {
      if (!mine || so !== k) return; F.classList.add('ro'); F.style.clipPath = ''; F.lastChild.style.background = ''; U.style.opacity = 0; void F.offsetWidth; F.style.transition = 'transform .3s cubic-bezier(.2,.8,.3,1.12)'; F.style.transform = 'matrix(1,0,0,1,0,0)';
      const c = mine[k] >> 2; if (c >= 8) { LP.chuong(c - 4, { gain: .06 }); FX.ring(225, La.offsetTop + H / 2, { r: 190, w: 6 }); }
      setTimeout(() => {
        if (!mine) return;
        if (k === 0) { const x = document.createElement('div'); x.className = 'nXem nF ' + F.className; x.innerHTML = F.innerHTML; x.style.cssText = `width:${W}px;height:${H}px;left:${La.offsetLeft}px;top:${La.offsetTop}px`; O.insertBefore(x, Cho); void x.offsetWidth; x.classList.add('gon'); S('slide', { gain: .35 }); k = 1; dat(); }
        else xong();
      }, k === 0 ? 480 : 620);
    });
  }
  function xong() { // lật sáng hai lá nhỏ, đóng bàn nặn
    if (!mine) return; clearTimeout(hen); cancelAnimationFrame(raf); const f = lat; mine = null; lat = null; goc = null; Tay.hidden = true; G.baiUp = false; document.body.classList.remove('baiUp');
    if (!O.hidden) { O.classList.remove('on'); setTimeout(() => { if (!mine) O.hidden = true; }, 200); }
    f(); const Q = cho; cho = []; Q.forEach(g => g());
  }
  const xuong = e => { if (!mine || ban || e.button) return; goc = [e.clientX, e.clientY, performance.now()]; keo = 0; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) {} cancelAnimationFrame(raf); };
  const di = e => {
    if (!goc || !mine || ban) return; const z = $('table').getBoundingClientRect().width / 450 || 1, dx = (e.clientX - goc[0]) / z, dy = (e.clientY - goc[1]) / z, l = Math.hypot(dx, dy);
    if (!keo) { if (l < 9) return; keo = 1; moTo(); if (ban) return; const x = dx / l, y = dy / l; C = [Math.abs(x) < .36 ? W / 2 : x > 0 ? 0 : W, Math.abs(y) < .36 ? H / 2 : y > 0 ? 0 : H]; }
    D = [dx * 1.15, dy * 1.15]; ve(); const s = Math.floor(l / 20); if (s > nac) { S('squeeze', { gain: .3 + Math.min(.4, s * .04), rate: .9 + s * .04 }); LP.buzz('light'); } nac = s;
    if (bongLen > .47) hetLa();
  };
  const nha = () => { if (!goc) return; const t = performance.now() - goc[2]; goc = null; if (!mine || ban) return; if (!keo) { if (t < 500) { if (O.hidden) { S('tap'); xong(); } else { C = [W / 2, H]; D = [0, -2]; hetLa(); } } return; } nac = 0; chay(D, [0, 0], 190); if (G.nanLuot) henLat(5000); };
  [Tay, O].forEach(x => { x.addEventListener('pointerdown', xuong); x.addEventListener('pointermove', di); x.addEventListener('pointerup', nha); x.addEventListener('pointercancel', nha); });
  const henLat = ms => { clearTimeout(hen); hen = setTimeout(() => { if (mine && !goc && !ban) xong(); else if (mine) henLat(1500); }, ms); };
  G.nan = {
    bat: () => LP.ls.get('lpNan') !== '0' && !LP.P.calm && !G.tut && !G.spectate && !window.LumaXem,
    up(m, f) {
      mine = m; lat = f; ban = 0; goc = null; cho = []; G.baiUp = true; G.nanLuot = false; document.body.classList.add('baiUp'); O.hidden = true; O.classList.remove('on');
      const c = document.querySelector('#cards .card[data-seat="0"]'), r = c && c.style.transform.match(/translate\(([-\d.]+)px,\s*([-\d.]+)px/); Tay.style.left = (r ? +r[1] : 164) - 14 + 'px'; Tay.style.top = (r ? +r[2] : 726) - 14 + 'px'; Tay.hidden = false;
      if (G.onUp) G.onUp(Tay);
    },
    xong, khi(f) { if (mine) cho.push(f); else f(); }, luot() { if (mine) { G.nanLuot = true; henLat(3800); } }, dang: () => !!mine
  };
})();
