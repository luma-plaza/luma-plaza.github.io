/* LUMA PLAZA — hộp xác nhận chung và cửa ra chung của mọi game. Không khung, nền tối phủ màn, chữ nổi.
   Hỏi theo MỨC MẤT MÁT (Sếp duyệt 22/12/2026):
     1. Không mất gì (màn chờ, hết ván, Reef, sảnh Card): đi thẳng, không hỏi.
     2. Mất ván/lượt (rời game, chơi lại, đổi màn): hỏi một lần, ghi rõ mất gì, nút vàng là Ở lại → leave() hoặc lose().
     3. Tốn Vàng/Chip: hộp giá có số dư còn lại, nút vàng là Mua → ask({cost, gold}).
     4. Không lấy lại được: nút vàng là giữ lại; xóa dữ liệu phải nhấn giữ → ask({giu:true, hold:true}).
   LumaConfirm.ask({kicker, art, title, lines:[html], cost, gold, currency:'gold'|'chip', okText, cancelText, giu, hold}) -> Promise<boolean>
   LumaConfirm.risk(fn): mỗi game khai "đang có gì để mất". fn() trả null (không mất gì) hoặc {lines:[html], done}; done() chạy khi người chơi chịu rời game (trả chip về ví…).
     fn nhận true khi là rời game, false khi bỏ ván mà vẫn ở trong game: game giữ được ván dở (Bonbon) thì rời game không mất gì.
   LumaConfirm.leave(o): mọi đường rời game (nút Plaza, Back, Cài đặt, Nhiệm vụ, tin nhắn) đi qua đây. lose(o): bỏ ván nhưng vẫn ở trong game. */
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
      el.className = 'cfm' + (o.giu ? ' giu' : '') + (o.hold ? ' hold' : ''); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
      el.innerHTML =
        '<div class="cfmIn">' +
        (o.kicker ? '<small class="cfmKick">' + esc(o.kicker) + '</small>' : '') +
        (o.art ? '<div class="cfmArt">' + o.art + '</div>' : '') +
        '<h3 class="cfmTitle">' + esc(o.title || 'Xác nhận') + '</h3><i class="cfmOrn"></i>' +
        (o.lines || []).map(l => '<p class="cfmLine">' + l + '</p>').join('') +
        (o.cost == null ? '' : '<div class="cfmPrice"><span><i class="cfmCur ' + (chip ? 'chip' : 'gold') + '"></i><b>' + fmt(cost) + '</b> ' + (chip ? 'Chip' : 'Vàng') + '</span>' +
        (o.gold === undefined ? '' : '<small>Còn lại ' + fmt(have) + ' <em>›</em> <b>' + fmt(Math.max(0, have - cost)) + '</b></small>') + '</div>') +
        '<button class="cfmOk" type="button">' + esc(o.okText || 'XÁC NHẬN') + (o.hold ? '<i class="cfmBar"></i>' : '') + '</button>' +
        '<button class="cfmNo" type="button">' + esc(o.cancelText || 'Để sau') + '</button></div>';
      let ht = 0;
      const close = v => {
        document.removeEventListener('keydown', key, true); clearTimeout(ht);
        el.classList.add('out'); open = null;
        setTimeout(() => el.remove(), 220);
        if (o.root) o.root.inert = false;
        resolve(v);
      };
      const key = e => { if (e.key === 'Escape') { e.stopPropagation(); close(false); } else if (e.key === 'Enter') { e.stopPropagation(); e.preventDefault(); const a = document.activeElement, no = a && a.classList.contains('cfmNo'), ok = a && a.classList.contains('cfmOk'); if (ok && o.hold) { if (!e.repeat) press(); return; } const v = ok || (!no && !o.giu); if (v) tick(); close(v); } };
      const okB = el.querySelector('.cfmOk');
      // nhấn giữ 1,2 giây mới làm (thả sớm là hủy)
      const press = () => { clearTimeout(ht); okB.classList.add('on'); ht = setTimeout(() => { tick(); close(true); }, 1200); }, rel = () => { clearTimeout(ht); okB.classList.remove('on'); };
      if (o.hold) { okB.addEventListener('pointerdown', press); ['pointerup', 'pointercancel', 'pointerleave', 'keyup', 'blur'].forEach(t => okB.addEventListener(t, rel)); okB.addEventListener('contextmenu', e => e.preventDefault()); }
      else okB.onclick = () => { tick(); close(true); };
      el.querySelector('.cfmNo').onclick = () => close(false);
      el.addEventListener('click', e => { if (e.target === el) close(false); });
      document.addEventListener('keydown', key, true);
      if (o.root) o.root.inert = true;
      (document.getElementById('stage') || document.body).append(el);
      open = el;
      el.querySelector(o.giu ? '.cfmNo' : '.cfmOk').focus({preventScroll: true});
    });
  }
  let riskFn = null;
  async function guard(o, exit) {
    const r = riskFn && riskFn(!!exit);
    if (!r) return !open;                                   // không mất gì: đi thẳng
    if (!await ask(Object.assign({ lines: r.lines, cancelText: 'Ở LẠI', giu: true }, o))) return false;
    if (exit && r.done) await r.done();
    return true;
  }
  const leave = o => guard(Object.assign({ kicker: 'RỜI GAME', title: 'Về sảnh Plaza?', okText: 'VỀ PLAZA' }, o), true);
  const lose = o => guard(Object.assign({ kicker: 'BỎ VÁN' }, o), false);
  // game đang chạy đứng yên khi hộp mở (isOpen)
  window.LumaConfirm = { ask, esc, risk: fn => { riskFn = fn; }, risky: () => !!(riskFn && riskFn(true)), leave, lose, isOpen: () => !!open };
  // Trang game con (Reef, Blocks, Swim): mọi liên kết về Plaza (nút Plaza, logo, menu tạm dừng) đều đi qua leave().
  // Nút Back của điện thoại: kit/back.js.
  const gm = location.pathname.match(/^(.*\/)(?:fish|blocks|swim|bonbon|slice|roe)\//);
  if (gm) document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || a.target === '_blank') return;
    let u; try { u = new URL(a.getAttribute('href'), location.href); } catch (x) { return; }
    if (u.origin !== location.origin || (u.pathname !== gm[1] && u.pathname !== gm[1] + 'index.html')) return;
    e.preventDefault(); e.stopPropagation();
    if (a.matches('.bxBack,.rnBack,.rBack') && window.LumaBack && window.top === window) return LumaBack.back();      // nút ‹ là nút Back; "Về Plaza" trong bảng thì về thẳng sảnh
    const bang = u.searchParams.get('open'); if (bang && window.LumaBang) return LumaBang.open(bang);      // ?open=settings…: mở bảng ngay trên game, không rời đi
    leave().then(ok => { if (ok) { if (window.LumaScene) LumaScene.go(u.href); else location.href = u.href; } });
  }, true);
})();
