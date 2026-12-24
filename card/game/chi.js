/* LUMA CARD — chỉ tay (24/12/2026): soi sáng đúng chỗ cần nhìn, bàn tay chỉ chỗ chạm, gần như không chữ.
 * Lớp phủ không bao giờ chặn tay: chạm đâu ăn đó, chạm là tắt. Hai nơi dùng:
 *   1. bàn tập (app.js gọi G.chi.soi theo từng bước của core/hd.js)
 *   2. bàn thật: mỗi mẹo hiện ĐÚNG MỘT LẦN, đúng lúc cần, chỉ trong 25 ván đầu (lpMeo). Ai bỏ qua ván đầu vẫn biết dần. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), S = $('stage'), A = G.api;
  const E = document.createElement('div'); E.id = 'chi'; E.hidden = true; E.setAttribute('aria-hidden', 'true'); E.innerHTML = '<i class="lo"></i><b></b><img src="img/tay-chi.webp" alt="" draggable="false">'; $('table').appendChild(E);
  const lo = E.children[0], chu = E.children[1], tay = E.children[2]; let cur = null, iv = 0, tt = 0, moi = 0;
  const hop = L => { // khung bao các phần tử, theo tọa độ của bàn
    const g = $('table').getBoundingClientRect(), k = g.width / 450 || 1; let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    L.forEach(e => { const r = e.getBoundingClientRect(); if (!r.width || !r.height) return; a = Math.min(a, r.left); b = Math.min(b, r.top); c = Math.max(c, r.right); d = Math.max(d, r.bottom); });
    return c < a ? null : { x: (a - g.left) / k, y: (b - g.top) / k, w: (c - a) / k, h: (d - b) / k, H: g.height / k };
  };
  function ve() {
    const L = cur && cur.o(), r = L && L.length && hop(L); if (!r) { E.classList.remove('on'); return; }
    const p = cur.le == null ? 8 : cur.le, tron = Math.min(26, r.h / 2 + p);
    lo.style.cssText = `left:${r.x - p}px;top:${r.y - p}px;width:${r.w + 2 * p}px;height:${r.h + 2 * p}px;border-radius:${tron}px`;
    const duoi = r.y + r.h / 2 < r.H * .45; chu.style.top = duoi ? r.y + r.h + p + 16 + 'px' : ''; chu.style.bottom = duoi ? '' : r.H - r.y + p + (cur.day || 14) + 'px';
    chu.style.left = Math.max(150, Math.min(300, r.x + r.w / 2)) + 'px';
    tay.style.left = r.x + r.w * (cur.tay === 'keo' ? .12 : .56) + 'px'; tay.style.top = r.y + r.h * .55 + 'px'; tay.style.setProperty('--keo', r.w * .62 + 'px');
    if (moi) { moi = 0; void E.offsetWidth; } E.classList.add('on');
  }
  // o(): trả danh sách phần tử cần soi. t: tay 'cham' | 'giu' | 'keo'; chu; ms: tự tắt sau
  function soi(o, t) {
    clearTimeout(tt); if (E.hidden) { E.hidden = false; moi = 1; lo.style.transition = 'none'; requestAnimationFrame(() => requestAnimationFrame(() => { lo.style.transition = ''; })); }
    cur = Object.assign({ o: typeof o === 'function' ? o : () => [].concat(o) }, t); chu.textContent = cur.chu || ''; chu.hidden = !cur.chu; E.className = 'tay-' + (cur.tay || 'khong') + (E.classList.contains('on') ? ' on' : '') + (cur.nhat ? ' nhat' : '');
    ve(); clearInterval(iv); iv = setInterval(ve, 120); if (cur.ms) tt = setTimeout(tat, cur.ms);
  }
  function tat() { clearTimeout(tt); clearInterval(iv); cur = null; E.classList.remove('on'); tt = setTimeout(() => { E.hidden = true; }, 260); }
  G.chi = { soi, tat, dang: () => !!cur };

  // ---------- mẹo một lần ở bàn thật ----------
  let da = {}; try { da = JSON.parse(LP.ls.get('lpMeo') || '{}'); } catch (e) {}
  const can = k => !da[k] && !G.tut && !G.spectate && !window.LumaXem && (A.W().stats.hand || 0) < 25;
  const xong = k => { da[k] = 1; LP.ls.set('lpMeo', JSON.stringify(da)); };
  const NUT = { nut: () => ['aFold', 'aCall', 'aRaise'].map($).filter(b => !b.disabled) };
  document.addEventListener('pointerdown', () => { if (cur && !G.tut) tat(); }, { capture: true, passive: true });
  const cu = G.onHeroTurn;
  G.onHeroTurn = L => {
    if (cu) cu(L);
    setTimeout(() => {
      if (G.L !== L || $('actions').classList.contains('off') || G.paused()) return;
      if (L.canCheck) { if (can('xem')) { xong('xem'); soi($('aCall'), { tay: 'cham', chu: 'Miễn phí', ms: 5000, nhat: 1 }); } }
      else if (can('nut')) { xong('nut'); nhan(); soi(NUT.nut, { ms: 6000, nhat: 1, le: 6 }); }
      else if ($('possible').style.opacity > 0 && can('cho')) { xong('cho'); soi($('possible'), { chu: 'Lá đang chờ', ms: 4000, nhat: 1 }); }
    }, 350);
  };
  const cuA = G.onHeroAct; G.onHeroAct = (a, L) => { if (!G.tut) tat(); if (cuA) cuA(a, L); };
  // nặn bài: ai cũng được chỉ một lần (tính năng mới), kể cả người chơi lâu
  G.onUp = o => { if (!da.nan && !G.tut) setTimeout(() => { if (G.nan.dang() && !cur) { xong('nan'); soi(o, { tay: 'len', chu: 'Kéo để nặn bài', ms: 4500, nhat: 1, le: -4 }); } }, 250); };
  // ba chữ nhỏ trên ba nút, bám đúng nút, tắt cùng lớp soi
  function nhan() {
    document.querySelectorAll('.chiN').forEach(x => x.remove());
    [['aFold', 'Thôi ván này'], ['aCall', 'Trả để ở lại'], ['aRaise', 'Đẩy giá lên']].forEach(([id, t]) => { const r = hop([$(id)]); if (!r || $(id).disabled) return; const d = document.createElement('i'); d.className = 'chiN'; d.textContent = t; d.style.cssText = `left:${r.x + r.w / 2}px;top:${r.y + r.h + 12}px`; E.appendChild(d); });
    const m = new MutationObserver(() => { if (!E.classList.contains('on') && !cur) { document.querySelectorAll('.chiN').forEach(x => x.remove()); m.disconnect(); } }); m.observe(E, { attributes: true });
  }
  G.onKhay = () => { if (can('khay')) { xong('khay'); setTimeout(() => { if ($('raisePanel').classList.contains('on')) soi($('rTrack'), { tay: 'keo', ms: 4200, nhat: 1, le: 14 }); }, 260); } };
  G.onDayKhay = () => { if (can('giu')) { xong('giu'); soi($('rOk'), { tay: 'giu', ms: 4200, nhat: 1 }); } };
})();
