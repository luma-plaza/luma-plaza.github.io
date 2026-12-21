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
  let shown = {};
  D.pile = function (amt, bb) {
    const el = document.getElementById('potPile'); if (!el) return;
    if (!amt || !bb) { el.innerHTML = ''; shown = {}; return; }
    let rest = amt / bb; const stacks = [];
    for (const d of DEN) { const n = Math.min(9, Math.floor(rest / d[0] + 1e-9)); if (n > 0) { stacks.push([d, n]); rest -= n * d[0]; } if (stacks.length === 4) break; }
    if (!stacks.length) stacks.push([DEN[4], 1]);
    const w = stacks.length * 31, html = [], now = {};
    stacks.forEach(([d, n], si) => {
      for (let j = 0; j < n; j++) {
        const key = d[0] + ':' + j, isNew = !shown[key]; now[key] = 1;
        html.push(`<i class="c3${isNew && !calm() ? ' drop' : ''}" style="left:${si * 31 - w / 2 + 15}px;top:${-j * 4.2}px;--cc:${d[1]};--cl:${d[2]};animation-delay:${isNew ? j * 35 + si * 60 : 0}ms;z-index:${j}"></i>`);
      }
    });
    shown = now; el.innerHTML = html.join('');
  };
})();
