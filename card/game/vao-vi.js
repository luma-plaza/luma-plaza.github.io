/* LUMA CARD — Chip vào ví: MỌI chỗ được cộng Chip đều đi qua đây (Sếp chốt 24/12).
 * app.js gọi G.veVi(số) mỗi lần vẽ sảnh. Số tăng so với số đang hiện thì: chip bay từ chỗ vừa chạm về ví, số ví chạy lên, hiện rõ "+bao nhiêu".
 * Nơi cộng Chip chỉ cần cộng vào ví rồi A.paintLobby(), không tự làm hiệu ứng ví. Đang có bảng che ví thì đợi bảng đóng rồi mới chạy. */
(function () {
  'use strict';
  if (window.LumaXem) return;
  const $ = id => document.getElementById(id), num = $('lChips'), L = $('lobby'), fmt = n => LP.fmt ? LP.fmt(n) : G.api.fmt(n);
  let hien = null, that = 0, chay = 0, hen = 0, cham = null;
  document.addEventListener('pointerdown', e => { cham = { x: e.clientX, y: e.clientY, t: performance.now() }; }, true);
  const CHE = '#manCho.on:not(.ra),#cong18,.lkRw,.cfm:not(.out),#stage .panel,.modal.on,.ov:not([hidden]),.lgT,#buyin:not([hidden]),#slot:not([hidden]),#checkin:not([hidden]),#scen:not([hidden])';
  const ban = () => L.hidden || document.hidden || document.querySelector(CHE);

  G.veVi = n => {
    that = n; if (hien == null) { hien = n; num.textContent = fmt(n); return; }
    if (chay) return;                                                // đang chạy: xong lượt này sẽ xem lại
    if (n <= hien) { hien = n; num.textContent = fmt(n); return; }
    if (!hen) hen = setTimeout(thu, 60);
  };
  function thu() { hen = 0; if (chay || that <= hien) return; if (ban()) { hen = setTimeout(thu, 200); return; } bay(that - hien, hien); }
  // ngồi ở bàn: phí vào, mua thêm đã trừ thì lấy mức đó làm mốc, về sảnh sẽ thấy đúng số Chip quay về ví
  setInterval(() => { if (L.hidden) document.querySelectorAll('.viCong,.viChip').forEach(e => e.remove()); if (L.hidden && hien != null && G.api) hien = Math.min(hien, G.api.W().chips); }, 400);

  function bay(them, tu) {
    chay = 1; const calm = document.body.classList.contains('calm') || matchMedia('(prefers-reduced-motion:reduce)').matches, o = num.closest('span') || num, r = o.getBoundingClientRect(), ic = o.querySelector('.chipI').getBoundingClientRect(), S = LP.sfx || (() => {});
    const tag = document.createElement('b'); tag.className = 'viCong'; tag.dataset.noi18n = ''; tag.textContent = '+' + Math.round(them).toLocaleString(); tag.style.cssText = `right:${Math.max(8, innerWidth - r.right)}px;top:${r.bottom + 4}px`; document.body.append(tag);
    const xong = () => {
      hien = tu + them; num.textContent = fmt(hien); o.classList.remove('viSang'); void o.offsetWidth; o.classList.add('viSang'); tag.classList.add('ra'); setTimeout(() => tag.remove(), 1500);
      setTimeout(() => { chay = 0; G.veVi(that); }, 700);
    };
    if (calm) { setTimeout(xong, 500); return; }
    const moi = cham && performance.now() - cham.t < 6000, sx = moi ? cham.x : innerWidth / 2, sy = moi ? cham.y : innerHeight * .5, dx = ic.left + ic.width / 2, dy = ic.top + ic.height / 2, N = Math.max(7, Math.min(14, 5 + Math.round(Math.log10(them + 1) * 1.6))); let den = 0;
    for (let i = 0; i < N; i++) {
      const el = document.createElement('i'), a = i / N * 6.283 + Math.random() * .5, q = 34 + Math.random() * 46, bx = Math.cos(a) * q, by = Math.sin(a) * q - 24, tx = dx - sx, ty = dy - sy;
      el.className = 'viChip'; el.style.left = sx - 15 + 'px'; el.style.top = sy - 15 + 'px'; document.body.append(el);
      const an = el.animate([{ transform: 'translate(0,0) scale(.3)', opacity: 0 }, { transform: `translate(${bx}px,${by}px) scale(1.15) rotate(${a * 60}deg)`, opacity: 1, offset: .28, easing: 'cubic-bezier(.5,0,.9,.4)' },
        { transform: `translate(${tx * .55 + bx * .3}px,${ty * .5 + by * .4 - 40}px) rotate(300deg)`, opacity: 1, offset: .65 }, { transform: `translate(${tx}px,${ty}px) scale(.55) rotate(540deg)`, opacity: 1 }], { duration: 800, delay: 60 + i * 55, fill: 'both', easing: 'cubic-bezier(.4,.1,.5,1)' });
      an.onfinish = an.oncancel = () => { an.onfinish = an.oncancel = null; el.remove(); den++; num.textContent = fmt(tu + Math.round(them * den / N)); num.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 220 }); if (den % 2) G.api.S('coin', { gain: .4 }); if (den === N) { LP.buzz('mid'); xong(); } };
    }
  }

  // bảng kết giải: số thưởng chạy lên, xu tung. Dùng: chuỗi G.thuong(n) đặt trong bảng, rồi G.demThuong(bảng, n)
  G.thuong = n => `<div class="viThuong" data-noi18n><i class="chipI"></i><b>+${n.toLocaleString()}</b></div>`;
  G.demThuong = (p, n) => { const b = p && p.querySelector('.viThuong b'); if (!b || !n) return; if (!document.body.classList.contains('calm')) FX.count(b, 0, n, 900, v => '+' + v.toLocaleString()); FX.coins(225, 420, 26); G.api.S('coin'); };
})();
