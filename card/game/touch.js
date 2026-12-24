/* LUMA POKER — cảm giác app trên web: kéo bằng chuột như vuốt tay (có đà, dừng gọn vào thẻ),
 * không bôi đen chữ, không menu chuột phải, không kéo ảnh, nút lún ngay khi chạm. */
(function () {
  'use strict';
  // vùng cuộn được: dải thẻ ngang + các trang/bảng cuộn dọc
  const SEL = '#rooms,#roomsS,#roomsG,.lpage,#pfBody,#ciList,#qList,#handsL,#chatL,#shopList,#shHero,#rankBox,.scroll';
  let cur = null;

  function axisOf(el) {
    const cs = getComputedStyle(el);
    const x = el.scrollWidth > el.clientWidth + 2 && /auto|scroll/.test(cs.overflowX);
    const y = el.scrollHeight > el.clientHeight + 2 && /auto|scroll/.test(cs.overflowY);
    return { x, y };
  }
  document.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return; // tay chạm thì trình duyệt tự cuộn sẵn
    const el = e.target.closest(SEL); if (!el) return;
    const ax = axisOf(el); if (!ax.x && !ax.y) return;
    cur = { el, ax, x0: e.clientX, y0: e.clientY, sl: el.scrollLeft, st: el.scrollTop, moved: false, hist: [[e.clientX, e.clientY, performance.now()]] };
  });
  addEventListener('pointermove', e => {
    if (!cur) return;
    const dx = e.clientX - cur.x0, dy = e.clientY - cur.y0;
    if (!cur.moved) {
      if (Math.hypot(dx, dy) < 6) return;
      cur.moved = true; cur.el.classList.add('dragging');
      cur.snap = cur.el.style.scrollSnapType; cur.el.style.scrollSnapType = 'none'; cur.el.style.scrollBehavior = 'auto';
    }
    if (cur.ax.x) cur.el.scrollLeft = cur.sl - dx;
    if (cur.ax.y) cur.el.scrollTop = cur.st - dy;
    cur.hist.push([e.clientX, e.clientY, performance.now()]); if (cur.hist.length > 6) cur.hist.shift();
  });
  addEventListener('pointerup', () => {
    if (!cur) return; const c = cur; cur = null;
    if (!c.moved) return;
    // nuốt cú click ngay sau khi kéo để không bấm nhầm thẻ
    const eat = ev => { ev.stopPropagation(); ev.preventDefault(); }; addEventListener('click', eat, true); setTimeout(() => removeEventListener('click', eat, true), 0);
    const a = c.hist[0], b = c.hist[c.hist.length - 1], dt = Math.max(16, b[2] - a[2]);
    let vx = c.ax.x ? -(b[0] - a[0]) / dt * 16 : 0, vy = c.ax.y ? -(b[1] - a[1]) / dt * 16 : 0;
    const el = c.el;
    (function glide() {
      if (Math.abs(vx) < .5 && Math.abs(vy) < .5) {
        el.classList.remove('dragging'); el.style.scrollSnapType = c.snap || '';
        // bật lại snap: trình duyệt tự trượt gọn vào thẻ gần nhất
        if (c.ax.x && getComputedStyle(el).scrollSnapType.indexOf('x') >= 0) { const l = el.scrollLeft; el.scrollLeft = l + 1; el.scrollLeft = l; }
        return;
      }
      el.scrollLeft += vx; el.scrollTop += vy; vx *= .93; vy *= .93; requestAnimationFrame(glide);
    })();
  });
  addEventListener('pointercancel', () => { if (cur) { cur.el.classList.remove('dragging'); cur.el.style.scrollSnapType = cur.snap || ''; cur = null; } });
  // lăn chuột dọc trên dải ngang thì cuộn ngang
  document.addEventListener('wheel', e => {
    const el = e.target.closest('#rooms,#roomsS,#roomsG'); if (!el || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault(); el.scrollBy({ left: e.deltaY, behavior: 'smooth' });
  }, { passive: false });
  // bỏ dấu vết trang web
  document.addEventListener('contextmenu', e => { if (!e.target.closest('input,textarea')) e.preventDefault(); });
  document.addEventListener('dragstart', e => e.preventDefault());
  document.addEventListener('selectstart', e => { if (!e.target.closest || !e.target.closest('input,textarea')) e.preventDefault(); });
  document.addEventListener('dblclick', e => e.preventDefault());
  document.addEventListener('touchstart', () => {}, { passive: true }); // để :active ăn ngay khi chạm trên iOS
})();
