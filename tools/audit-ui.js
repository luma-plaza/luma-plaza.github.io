/* Kiểm giao diện tự động cho một trang đang mở (dán vào console hoặc chạy bằng javascript_tool).
 * Trả về danh sách lỗi dạng chữ; mảng rỗng = không thấy lỗi cơ bản. Chạy ở 360x640, 390x844, 412x915.
 * Bắt: nút méo (nút tròn không vuông), biểu tượng lệch tâm nút, nút nhỏ hơn 44px chạm, chữ bị cắt/tràn,
 * phần tử tràn ra ngoài màn hình, hai nút đè nhau, các phần tử cùng hàng lệch tâm dọc. */
(function () {
  const out = [], vw = innerWidth, vh = innerHeight;
  const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    if (!(r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && !e.closest('[hidden]'))) return false;
    // bảng đang đóng kiểu "mờ hẳn + không bấm được" (opacity 0 ở chính nó hoặc tổ tiên) thì coi như ẩn
    if (s.pointerEvents === 'none' && (r.bottom <= 0 || r.top >= vh || r.right <= 0 || r.left >= vw)) return false; // bảng đóng trượt ra ngoài màn
    // cảnh đang lùi mờ sau bảng nổi (kit/look.css) hoặc sau hộp hỏi lại: không bấm được, không tính
    if (document.documentElement.classList.contains('lk-behind') && s.pointerEvents === 'none' && !e.disabled) return false;
    if (document.querySelector('.cfm:not(.out)') && !e.closest('.cfm')) return false;
    { const h = [...document.querySelectorAll('#buyin:not([hidden]),#scen:not([hidden]),.modal.on')].pop(); if (h && !h.contains(e) && e.closest('#lobby')) return false; }   // đồ vật Sảnh 3D nằm mờ sau hộp mua vào, cài đặt (Card): lớp phủ kín, không bấm tới
    if (document.querySelector('.rvl:not(.out)') && !e.closest('.rvl')) return false;   // màn mở cá Reef che kín phía sau
    if (s.pointerEvents === 'none') for (let p = e; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).opacity === '0') return false;
    // nằm trong vùng cuộn nhưng đang cuộn khuất hẳn → chưa thấy, không tính
    for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) {
      const ps = getComputedStyle(p);
      if (/auto|scroll|hidden/.test(ps.overflowX + ps.overflowY)) { const pr = p.getBoundingClientRect(); if (r.bottom <= pr.top || r.top >= pr.bottom || r.right <= pr.left || r.left >= pr.right) return false; }
    }
    // bị lớp phủ (không phải nút) che kín tâm → không bấm được, không tính; bị NÚT khác che thì vẫn tính để bắt lỗi đè nhau
    const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
    if (cx > 0 && cy > 0 && cx < vw && cy < vh) { const t = document.elementFromPoint(cx, cy);
      if (t && !e.contains(t) && !t.contains(e) && !t.closest('button,a[href],[role=button],input,label')) return false; }
    return true; };
  // khung thấy được thật: cắt theo các vùng cuộn/ẩn tràn bao quanh
  const clip = e => { let r = e.getBoundingClientRect(); r = {left: r.left, top: r.top, right: r.right, bottom: r.bottom};
    for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const ps = getComputedStyle(p);
      if (/auto|scroll|hidden/.test(ps.overflowX + ps.overflowY)) { const q = p.getBoundingClientRect();
        r = {left: Math.max(r.left, q.left), top: Math.max(r.top, q.top), right: Math.min(r.right, q.right), bottom: Math.min(r.bottom, q.bottom)}; } }
    return r; };
  const name = e => (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : '') || e.tagName;
  const label = e => name(e) + ' "' + (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 18) + '"';
  const btns = [...document.querySelectorAll('button,a[href],[role=button],input,label')].filter(e => vis(e) && !e.closest('.sr'));
  // k = hệ số thu phóng của khung điện thoại (--k) để đổi về px thật trên màn
  const stage = document.getElementById('stage');
  const k = stage ? (stage.getBoundingClientRect().width / (stage.offsetWidth || 1)) || 1 : 1;
  const real = (x) => Math.round(x * 10) / 10;
  btns.forEach(b => {
    const r = b.getBoundingClientRect(), s = getComputedStyle(b), rad = parseFloat(s.borderTopLeftRadius) || 0;
    const round = s.borderTopLeftRadius.includes('%') ? parseFloat(s.borderTopLeftRadius) >= 50 : rad >= Math.min(r.width, r.height) / 2 - 1;
    if (round && r.width > r.height * 0.8 && r.width < r.height * 1.25 && Math.abs(r.width - r.height) > 1.5 && b.tagName === 'BUTTON' && !b.textContent.trim())
      out.push('NÚT MÉO (tròn mà ' + real(r.width) + 'x' + real(r.height) + '): ' + label(b));
    if (b.tagName === 'BUTTON' && (r.width < 40 * k - 1 || r.height < 40 * k - 1) && !b.closest('[aria-hidden=true]'))
      out.push('NÚT NHỎ (' + real(r.width / k) + 'x' + real(r.height / k) + ' đơn vị khung, cần ≥44): ' + label(b));
    const svg = b.querySelector(':scope > svg, :scope > img');
    if (svg && !b.textContent.trim() && !b.querySelector('input[type=range]')) {
      const q = svg.getBoundingClientRect(), dx = (q.x + q.width / 2) - (r.x + r.width / 2), dy = (q.y + q.height / 2) - (r.y + r.height / 2);
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) out.push('BIỂU TƯỢNG LỆCH TÂM (' + real(dx) + ',' + real(dy) + '): ' + label(b));
    }
    const chu = document.createRange(); chu.selectNodeContents(b);   // đo chữ thật, không tính vệt sáng ::after đang lướt
    if (b.scrollWidth > b.clientWidth + 2 && s.overflow !== 'visible' && chu.getBoundingClientRect().width > b.getBoundingClientRect().width + 1) out.push('CHỮ BỊ CẮT NGANG: ' + label(b));
    const rc = clip(b); // phần bị vùng cuộn che thì không tính là tràn
    if (rc.bottom > rc.top && (rc.right > vw + 1 || rc.left < -1 || rc.bottom > vh + 1)) out.push('TRÀN RA NGOÀI MÀN: ' + label(b) + ' [' + real(r.left) + ',' + real(r.top) + ',' + real(r.right) + ',' + real(r.bottom) + ']');
  });
  for (let i = 0; i < btns.length; i++) for (let j = i + 1; j < btns.length; j++) {
    const a = btns[i], b = btns[j]; if (a.contains(b) || b.contains(a)) continue;
    const p = clip(a), q = clip(b);
    const w = Math.min(p.right, q.right) - Math.max(p.left, q.left), h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
    if (w > 3 && h > 3) out.push('ĐÈ NHAU: ' + label(a) + ' và ' + label(b));
  }
  // hàng ngang: các phần tử con trực tiếp của vùng flex/grid ngang phải cùng tâm dọc
  document.querySelectorAll('header,.bxTop,.bxTopR,.bxPad,.bxStats,[class*=Bar],nav').forEach(row => {
    if (!vis(row)) return;
    const kids = [...row.children].filter(vis); if (kids.length < 2) return;
    const cs = getComputedStyle(row); if (cs.display !== 'flex' && cs.display !== 'grid') return;
    if (cs.display === 'grid' && cs.gridTemplateRows.split(' ').length > 1) return;   // lưới nhiều hàng (nút 3×2 của Blocks) không phải một hàng ngang
    const cy = kids.map(c => { const r = c.getBoundingClientRect(); return r.y + r.height / 2; });
    const spread = Math.max(...cy) - Math.min(...cy);
    if (spread > 2.5 && cs.flexDirection !== 'column') out.push('HÀNG LỆCH TÂM DỌC ' + real(spread) + 'px: ' + name(row));
  });
  // ảnh nền/ảnh lỗi
  document.querySelectorAll('img').forEach(i => { if (vis(i) && (!i.complete || i.naturalWidth === 0)) out.push('ẢNH KHÔNG TẢI: ' + (i.currentSrc || i.src)); });
  if (document.documentElement.scrollWidth > vw + 1) out.push('TRANG CUỘN NGANG: ' + document.documentElement.scrollWidth + ' > ' + vw);
  return out.length ? out : ['KHÔNG THẤY LỖI CƠ BẢN (' + btns.length + ' nút đã đo, ' + vw + 'x' + vh + ')'];
})();
