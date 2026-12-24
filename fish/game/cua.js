/* LUMA REEF — cửa chọn game. Mỗi lúc một cảnh phủ kín màn, một nút vàng, hàng hình tròn ở đáy để đổi game.
 * THÊM GAME: thêm một mục vào GAMES (và bản dịch), không phải sửa bố cục.
 *   id · name · line (một dòng mô tả) · hinh (hình tròn 168×168) · anh (tranh dọc phủ màn) · pos (điểm giữ của tranh)
 *   url (trang của game; bỏ trống = nằm ngay trong trang này, fish.js mở) · nut (chữ nút vàng, mặc định VÀO)
 * Tình trạng từng game (cá đói, kỷ lục, sao) do fish.js đưa qua noi({tin}). */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), KEY = 'lpReefCua';
  const GAMES = [
    { id: 'nuoi', name: 'Trại Cá', line: 'Nuôi cá lớn để bán hoặc đem về làm cảnh', nut: 'VÀO TRẠI', hinh: 'cua/o-nuoi.webp', anh: 'img/be-ngot.webp' },
    { id: 'canh', name: 'Bể Cảnh', line: 'Cá của bạn sống thật từng ngày', hinh: 'cua/o-canh.webp', anh: 'cua/canh.webp', url: 'canh.html' },
    { id: 'vua', name: 'Vua Rạn', line: 'Cá lớn nuốt cá bé', hinh: 'cua/o-vua.webp', anh: 'vua/hero.webp', pos: '20% center', url: 'vua.html' },
    { id: 'ran', name: 'Giữ Rạn', line: 'Nhặt ngọc, bắn thú dữ', hinh: 'cua/o-ran.webp', anh: 'ran/ran-hero.webp', pos: 'center top', url: 'ran.html' }
  ];
  const cua = $('cua'), hang = $('cuaHang'), canh = $('cuaCanh'), vao = $('cuaVao');
  let dang = '', ban = false, noi = { tin: () => ({}), vaoBe() {}, tieng() {}, calm: () => false };
  const tim = id => GAMES.find(g => g.id === id);
  const dat = (el, html) => { if (el._html !== html) { el._html = html; el.innerHTML = html; } };
  const doc = () => { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } };

  function nap(g) { const c = canh.querySelector(`[data-game="${g.id}"]`); if (c._anh !== g.anh) { c._anh = g.anh; c.firstElementChild.style.backgroundImage = `url("${g.anh}")`; } }
  function dung(g) {      // một hình tròn và một lớp cảnh cho mỗi game
    const b = document.createElement('button'); b.className = 'cuaChon'; b.dataset.game = g.id;
    b.innerHTML = `<i><img src="${g.hinh}" alt="" draggable="false"></i><span>${g.name}</span><em class="tkDoi" hidden></em>`;
    b.onclick = () => { if (dang !== g.id) noi.tieng('quay'); chon(g.id); };
    hang.appendChild(b);
    const c = document.createElement('div'); c.className = 'cuaCanh'; c.dataset.game = g.id;
    c.innerHTML = '<i class="cuaTranh"></i>' + (g.id === 'nuoi' ? '<span class="cuaCa" id="cuaCa"></span>' : ''); c.firstElementChild.style.backgroundPosition = g.pos || '';
    canh.appendChild(c);
  }
  function chon(id) {
    const g = tim(id) || GAMES[0]; if (ban) return;
    dang = cua.dataset.game = g.id; nap(g);
    canh.querySelectorAll('.cuaCanh').forEach(c => c.classList.toggle('on', c.dataset.game === dang));
    hang.querySelectorAll('.cuaChon').forEach(b => {
      const on = b.dataset.game === dang; b.setAttribute('aria-pressed', on);
      if (on) hang.scrollTo({ left: b.offsetLeft - (hang.clientWidth - b.offsetWidth) / 2, behavior: noi.calm() || cua.hidden ? 'auto' : 'smooth' });
    });
    ve();
  }
  function ve() {      // gọi mỗi giây từ fish.js; chỉ đụng DOM khi chữ đổi
    if (cua.hidden || !dang) return;
    for (const g of GAMES) {
      const t = noi.tin(g.id) || {}, b = hang.querySelector(`[data-game="${g.id}"]`), so = b.querySelector('.tkDoi');
      if (t.anh && t.anh !== g.anh) { g.anh = t.anh; if (g.id === dang) nap(g); }
      so.hidden = !t.so; dat(so, t.so ? String(t.so) : '');
      if (t.tip && b._tip !== t.tip) { b._tip = t.tip; b.setAttribute('data-tip', t.tip); }
      if (g.id === dang) { dat($('cuaTen'), g.name); dat($('cuaTa'), g.line); dat($('cuaTin'), t.html || ''); dat(vao, g.nut || 'VÀO'); }
    }
  }
  function di() {
    if (ban) return; const g = tim(dang); ban = true;
    try { localStorage.setItem(KEY, dang); } catch (e) {}
    noi.tieng('quay');
    if (!g.url) return noi.vaoBe();
    if (noi.calm()) return LumaScene.go(g.url);
    cua.className = 'lan'; LumaScene.prep(g.url); setTimeout(() => LumaScene.go(g.url), 260);      // cảnh lặn xuống một nhịp rồi nước mới phủ lên
  }
  vao.onclick = di;

  // Vuốt ngang trên cảnh để đổi game. Bỏ qua sát mép màn (vuốt Back của máy) và hàng hình tròn (hàng đó tự cuộn).
  let bd = null;
  cua.addEventListener('pointerdown', e => { bd = e.isPrimary && !e.target.closest('#cuaHang,.cuaDau') && e.clientX > 22 && e.clientX < innerWidth - 22 ? { x: e.clientX, y: e.clientY } : null; });
  cua.addEventListener('pointerup', e => {
    if (!bd || !e.isPrimary) return; const x = e.clientX - bd.x, y = e.clientY - bd.y; bd = null;
    if (Math.abs(x) < 44 || Math.abs(x) < Math.abs(y) * 1.4) return;
    const g = GAMES[GAMES.findIndex(k => k.id === dang) + (x < 0 ? 1 : -1)]; if (g) { noi.tieng('quay'); chon(g.id); }
  });
  cua.addEventListener('pointercancel', () => { bd = null; });
  addEventListener('pageshow', e => { if (e.persisted) { ban = false; cua.className = ''; } });

  // Game đứng sẵn lúc mở trang: vừa từ game nào lùi về thì đứng ở game đó, không thì game vào gần nhất
  function dau() {
    const nv = performance.getEntriesByType('navigation')[0];
    const g = nv && nv.type !== 'reload' && GAMES.find(k => k.url && new RegExp('/fish/' + k.url.replace('.', '\\.') + '(\\?|#|$)').test(document.referrer));
    return g ? g.id : tim(doc()) ? doc() : GAMES[0].id;
  }
  function mo(id) { ban = false; cua.hidden = false; cua.className = ''; chon(id || dang || dau()); }

  GAMES.forEach(dung);
  window.ReefCua = {
    GAMES, chon, ve, mo, get dang() { return dang; },
    noi(o) { noi = Object.assign(noi, o); },
    them(g) { if (tim(g.id)) return; GAMES.push(g); dung(g); ve(); }
  };
  const ranh = window.requestIdleCallback || (f => setTimeout(f, 900));
  addEventListener('load', () => setTimeout(() => ranh(() => { if (!cua.hidden) GAMES.forEach(nap); }), 1200));
})();
