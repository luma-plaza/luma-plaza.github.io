/* LUMA PLAZA — hộp xác nhận chung: mọi chỗ trừ Vàng/Chip đều hỏi qua đây. Không khung, nền tối phủ màn, chữ nổi.
   LumaConfirm.ask({kicker, art, title, lines:[html], cost, gold, currency:'gold'|'chip', okText, cancelText}) -> Promise<boolean> */
(function () {
  'use strict';
  const esc = t => String(t).replace(/[&<>"]/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
  const lsJ = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  let ac;
  function tick() {
    const p = lsJ('lpPrefs') || {};
    if (p.sfx === false) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime, v = p.svol === undefined ? .9 : p.svol;
      [880, 1320].forEach((f, i) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(.0001, t + i * .07); g.gain.exponentialRampToValueAtTime(.12 * v, t + i * .07 + .01); g.gain.exponentialRampToValueAtTime(.0001, t + i * .07 + .16);
        o.connect(g).connect(ac.destination); o.start(t + i * .07); o.stop(t + i * .07 + .18);
      });
    } catch (e) {}
  }
  let open = null;
  function ask(o) {
    if (open) return Promise.resolve(false);
    const chip = o.currency === 'chip';
    const have = Math.max(0, Math.floor(o.gold === undefined ? 0 : o.gold)), cost = Math.floor(o.cost || 0);
    const fmt = n => n.toLocaleString('vi-VN');
    return new Promise(resolve => {
      const el = document.createElement('div');
      el.className = 'cfm'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
      el.innerHTML =
        '<div class="cfmIn">' +
        (o.kicker ? '<small class="cfmKick">' + esc(o.kicker) + '</small>' : '') +
        (o.art ? '<div class="cfmArt">' + o.art + '</div>' : '') +
        '<h3 class="cfmTitle">' + esc(o.title || 'Xác nhận') + '</h3><i class="cfmOrn"></i>' +
        (o.lines || []).map(l => '<p class="cfmLine">' + l + '</p>').join('') +
        (o.cost == null ? '' : '<div class="cfmPrice"><span><i class="cfmCur ' + (chip ? 'chip' : 'gold') + '"></i><b>' + fmt(cost) + '</b> ' + (chip ? 'Chip' : 'Vàng') + '</span>' +
        (o.gold === undefined ? '' : '<small>Còn lại ' + fmt(have) + ' <em>›</em> <b>' + fmt(Math.max(0, have - cost)) + '</b></small>') + '</div>') +
        '<button class="cfmOk" type="button">' + esc(o.okText || 'XÁC NHẬN') + '</button>' +
        '<button class="cfmNo" type="button">' + esc(o.cancelText || 'Để sau') + '</button></div>';
      const close = v => {
        document.removeEventListener('keydown', key, true);
        el.classList.add('out'); open = null;
        setTimeout(() => el.remove(), 220);
        if (o.root) o.root.inert = false;
        resolve(v);
      };
      const key = e => { if (e.key === 'Escape') { e.stopPropagation(); close(false); } else if (e.key === 'Enter') { e.stopPropagation(); e.preventDefault(); tick(); close(true); } };
      el.querySelector('.cfmOk').onclick = () => { tick(); close(true); };
      el.querySelector('.cfmNo').onclick = () => close(false);
      el.addEventListener('click', e => { if (e.target === el) close(false); });
      document.addEventListener('keydown', key, true);
      if (o.root) o.root.inert = true;
      (document.getElementById('stage') || document.body).append(el);
      open = el;
      el.querySelector('.cfmOk').focus();
    });
  }
  // Rời game về Plaza: luôn hỏi lại (không có giá). Dùng cho nút Plaza trong mọi game; game đang chạy đứng yên khi hộp mở (isOpen).
  const leave = () => ask({ kicker: 'RỜI GAME', title: 'Về sảnh Plaza?', lines: ['Bạn đang ở trong game. Thoát ra sảnh LUMA Plaza bây giờ?'], okText: 'VỀ PLAZA', cancelText: 'Ở LẠI' });
  window.LumaConfirm = { ask, esc, leave, isOpen: () => !!open };
  // Trang game con (Reef, Blocks, Swim): mọi liên kết về Plaza (nút Plaza, logo, menu tạm dừng) đều qua hộp xác nhận; liên kết có data-noconfirm (màn hết ván) thì đi thẳng.
  // Nút Back của điện thoại (hoặc cử chỉ vuốt lùi) trong game con: hỏi trước khi về Plaza, tránh mất ván vì chạm nhầm.
  // Cách làm: đặt thêm một mục lịch sử đệm; khi người dùng lùi lại thì hiện hộp xác nhận, đồng ý mới rời, "Ở lại" thì đặt lại mục đệm.
  const pm = location.pathname.match(/^(.*\/)(?:fish|blocks|swim|poker)\//);
  if (pm && window.history && history.pushState) {
    const home = pm[1] + 'index.html';
    let busy = false;
    history.replaceState({ lpGuard: 0 }, '');
    history.pushState({ lpGuard: 1 }, '');
    addEventListener('popstate', () => {
      if (busy || open) { if (!busy) history.pushState({ lpGuard: 1 }, ''); return; }
      busy = true;
      leave().then(ok => { busy = false; if (ok) { if (window.LumaScene) LumaScene.go(home, { replace: true }); else location.replace(home); } else history.pushState({ lpGuard: 1 }, ''); });
    });
  }
  const gm = location.pathname.match(/^(.*\/)(?:fish|blocks|swim)\//);
  if (gm) document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || a.hasAttribute('data-noconfirm') || a.target === '_blank') return;
    let u; try { u = new URL(a.getAttribute('href'), location.href); } catch (x) { return; }
    if (u.origin !== location.origin || (u.pathname !== gm[1] && u.pathname !== gm[1] + 'index.html')) return;
    e.preventDefault(); e.stopPropagation();
    leave().then(ok => { if (ok) { if (window.LumaScene) LumaScene.go(u.href); else location.href = u.href; } });
  }, true);
})();
