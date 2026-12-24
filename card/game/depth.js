/* LUMA POKER — lớp 2.5D: nền tách lớp chuyển động theo nghiêng máy / chuột (parallax), đèn chùm lấp lánh, chồng chip pot nổi khối.
 * Tắt hết khi bật "Giảm chuyển động" (body.calm).
 */
(function () {
  'use strict';
  const D = window.DEPTH = {};
  const calm = () => document.body.classList.contains('calm');
  let tx = 0, ty = 0, cx = 0, cy = 0, lastTilt = 0, raf = 0, bg, dealer, t0 = performance.now(), nextTw = 0;

  // ---------- parallax ----------
  function onPointer(e) {
    if (performance.now() - lastTilt < 1500) return; // có cảm biến nghiêng thì ưu tiên cảm biến
    tx = (e.clientX / innerWidth - .5) * 2; ty = (e.clientY / innerHeight - .5) * 2;
  }
  function onTilt(e) {
    if (e.gamma == null) return; lastTilt = performance.now();
    tx = Math.max(-1, Math.min(1, e.gamma / 25)); ty = Math.max(-1, Math.min(1, (e.beta - 45) / 25));
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (calm() || document.hidden) return;
    const t = (now - t0) / 1000, ix = Math.sin(t * .23) * .35, iy = Math.cos(t * .17) * .25; // thở nhẹ khi không nghiêng
    cx += (tx + ix - cx) * .06; cy += (ty + iy - cy) * .06;
    if (bg) bg.style.transform = `translate3d(${-cx * 12}px,${-cy * 8}px,0) scale(1.04)`;
    if (dealer && !dealer.hidden) dealer.style.translate = `${-cx * 5}px ${-cy * 3}px`;
    // đèn chùm lấp lánh (vùng trên ảnh nền)
    if (now > nextTw && window.FX && FX.twinkle) {
      nextTw = now + 160 + Math.random() * 260;
      FX.twinkle(150 + Math.random() * 150 - cx * 12, 8 + Math.random() * 100 - cy * 8);
    }
  }
  D.init = function () {
    bg = document.getElementById('bgLayer'); dealer = document.getElementById('dealer');
    addEventListener('pointermove', onPointer, { passive: true });
    addEventListener('deviceorientation', onTilt, { passive: true });
    if (!raf) raf = requestAnimationFrame(frame);
  };

  // ---------- chồng chip pot ----------
  // mệnh giá theo BB: đen 50, tím 10, xanh 5, đỏ 1, xanh dương 0.5
  const DEN = [[50, '#322e38', '#635e69'], [10, '#7c31ba', '#c39cf0'], [5, '#4f8d21', '#88ec3d'], [1, '#dc2936', '#f88f89'], [.5, '#2b7ec9', '#7ab6f4']];
  const DEN0 = DEN.map(d => [d[1], d[2]]);
  // bộ chip người chơi chọn trong Shop: 5 cặp màu (mệnh giá lớn → nhỏ); không có thì về màu gốc
  D.skin = den => DEN.forEach((d, i) => { const c = den && den[i] || DEN0[i]; d[1] = c[0]; d[2] = c[1]; });
  let shown = {};
  // tách số chip thành các chồng theo mệnh giá (tính theo BB)
  D.split = function (amt, bb, maxStacks, maxPer) {
    let rest = amt / bb; const out = [];
    for (const d of DEN) { const n = Math.floor(rest / d[0] + 1e-9); if (n > 0) { out.push([d, Math.min(maxPer, n), n]); rest -= n * d[0]; } if (out.length === maxStacks) break; }
    if (!out.length) out.push([DEN[4], 1, 1]);
    return out;
  };
  // danh sách từng đồng [màu, màu sáng] của một khoản chip (để bay), rút gọn còn n đồng, lớn nhất trước
  D.pairs = function (amt, bb, n) {
    const flat = []; D.split(amt, bb, 5, 60).forEach(([d, , c]) => { for (let j = 0; j < Math.min(c, 40); j++) flat.push([d[1], d[2]]); });
    n = Math.max(1, Math.min(n || 6, flat.length)); if (flat.length <= n) return flat;
    const out = []; for (let k = 0; k < n; k++) out.push(flat[Math.floor(k * flat.length / n)]); return out;
  };
  D.count = (amt, bb) => { let c = 0; D.split(amt, bb, 5, 60).forEach(s => c += Math.min(s[2], 40)); return c; };
  // chồng chip cược trước mỗi ghế: el.querySelector('.bStk'); đồng mới có hiệu ứng đặt xuống
  D.bet = function (el, amt, bb) {
    const stk = el.querySelector('.bStk'); if (!stk) return;
    if (!amt || !bb) { stk.innerHTML = ''; el._shown = {}; return; }
    const st = D.split(amt, bb, 2, 8), old = el._shown || {}, now = {}, html = [];
    st.forEach(([d, n], si) => {
      const cx = (si - (st.length - 1) / 2) * 24;
      for (let j = 0; j < n; j++) {
        const key = d[0] + ':' + j, isNew = !old[key]; now[key] = 1;
        html.push(`<i class="c3${isNew && !calm() ? ' settle' : ''}" style="left:${cx - 15}px;top:${-9 - j * 4}px;--cc:${d[1]};--cl:${d[2]};animation-delay:${isNew ? j * 40 : 0}ms;z-index:${j}"></i>`);
      }
    });
    el._shown = now; stk.innerHTML = html.join('');
  };
  // đống chip giữa bàn: mỗi mệnh giá một cột cố định, chip cũ giữ nguyên chỗ, chip mới rơi xuống thêm vào.
  // Khi đủ chip nhỏ để đổi thành mệnh giá lớn hơn: chip nhỏ trượt vào nhau rồi chip lớn bật ra (D.onMerge báo cho âm thanh).
  D.onMerge = null;
  D.pile = function (amt, bb) {
    const el = document.getElementById('potPile'); if (!el) return;
    const map = el._m || (el._m = {});
    if (!amt || !bb) { el.innerHTML = ''; el._m = {}; return; }
    const st = D.split(amt, bb, 5, 10), want = {}, cols = st.map(s => 2 - DEN.indexOf(s[0]));
    const off = -(Math.min.apply(null, cols) + Math.max.apply(null, cols)) / 2 * 24;
    st.forEach(([d, n], si) => { for (let j = 0; j < n; j++) want[d[0] + ':' + j] = { x: cols[si] * 24 + off - 15, y: -9 - j * 4, d, j }; });
    const removed = Object.keys(map).filter(k => !want[k]), added = Object.keys(want).filter(k => !map[k]);
    const maxRem = removed.reduce((m, k) => Math.max(m, parseFloat(k)), 0), big = added.filter(k => parseFloat(k) > maxRem);
    const merge = removed.length && big.length && maxRem > 0 && !calm();
    let tg = null;
    if (merge) tg = want[big[big.length - 1]];
    removed.forEach(k => {
      const e = map[k]; delete map[k];
      if (merge) { e.style.transition = 'left .3s cubic-bezier(.5,0,.9,.5),top .3s cubic-bezier(.5,0,.9,.5),opacity .3s,transform .3s'; e.style.left = tg.x + 'px'; e.style.top = tg.y + 'px'; e.style.opacity = 0; e.style.transform = 'scale(.6)'; setTimeout(() => e.remove(), 340); }
      else e.remove();
    });
    Object.keys(map).forEach(k => { const w = want[k], e = map[k]; e.style.left = w.x + 'px'; e.style.top = w.y + 'px'; e.style.zIndex = w.j; });
    added.forEach((k, ai) => {
      const w = want[k], e = document.createElement('i'), isBig = merge && big.indexOf(k) >= 0;
      e.className = 'c3 ' + (isBig ? 'merge' : calm() ? '' : 'drop');
      e.style.cssText = `left:${w.x}px;top:${w.y}px;--cc:${w.d[1]};--cl:${w.d[2]};z-index:${w.j};` + (isBig ? '' : `animation-delay:${ai * 30}ms`);
      el.appendChild(e); map[k] = e;
    });
    if (merge) {
      const r = document.createElement('i'); r.className = 'mRing'; r.style.left = (tg.x + 15) + 'px'; r.style.top = (tg.y + 9) + 'px'; r.style.setProperty('--cc', tg.d[1]); el.appendChild(r); setTimeout(() => r.remove(), 900);
      setTimeout(() => { if (window.FX) FX.burst(225 + tg.x + 15, (D.py || 450) + tg.y + 4, { n: 16, max: 190, up: 120, s1: 3, l1: 800, colors: ['#fff3cf', '#fbc543', tg.d[2]] }); if (D.onMerge) D.onMerge(tg.d[0]); }, 300);
    }
  };
})();
