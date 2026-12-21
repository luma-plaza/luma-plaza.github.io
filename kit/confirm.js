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
        '<div class="cfmPrice"><span><i class="cfmCur ' + (chip ? 'chip' : 'gold') + '"></i><b>' + fmt(cost) + '</b> ' + (chip ? 'Chip' : 'Vàng') + '</span>' +
        (o.gold === undefined ? '' : '<small>Còn lại ' + fmt(have) + ' <em>›</em> <b>' + fmt(Math.max(0, have - cost)) + '</b></small>') + '</div>' +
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
  window.LumaConfirm = { ask, esc };
})();
