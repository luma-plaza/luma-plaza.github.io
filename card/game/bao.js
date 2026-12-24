/* LUMA CARD — thông báo ba bậc, tổng kết phiên, nút Chơi ngay (docs/KE-HOACH-CARD-2.md, Đợt 3).
 * Nhẹ: một dòng dưới tên phòng, lần lượt từng câu. LP.toast khi đang ở bàn tự chuyển vào đây. Lượt mình chỉ bậc này được hiện.
 * Vừa: thẻ kết ván (handResult trong app.js), chạm để qua.
 * Nặng: bảng che bàn (hết chip, hết giải, rời bàn): G.nang(mo) xếp hàng, không bao giờ hai bảng chồng nhau, không bật giữa lượt mình.
 */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), A = G.api, MD = A.MD, fmt = A.fmt, S = n => A.S(n), xem = !!window.LumaXem;

  // ---------- lớp trạng thái cho CSS ----------
  // Thay cho #table:has(...): đo 23/12, :has() ở bàn làm máy yếu tính kiểu lâu gấp bốn. Mỗi lớp chỉ đổi khi trạng thái đổi.
  const B = $('table'), ST = $('stage'), dat = (el, c, v) => { if (el.classList.contains(c) !== v) el.classList.toggle(c, v); };
  const coi = (el, f, o) => { f(); new MutationObserver(f).observe(el, o || { attributes: true, attributeFilter: ['class', 'hidden'] }); };
  coi($('raisePanel'), () => { const c = $('raisePanel').classList; dat(B, 'oTo', c.contains('on')); dat(B, 'oGo', c.contains('go')); });
  coi($('handEnd'), () => dat(B, 'oKet', $('handEnd').classList.contains('on')));
  coi($('themGio'), () => dat(B, 'oGio', !$('themGio').hidden)); coi($('sngGo'), () => dat(B, 'oSng', !$('sngGo').hidden));
  coi(ST, () => { dat(ST, 'oBang', !!ST.querySelector(':scope>.panel')); dat(ST, 'oXL', !!$('xemLai')); }, { childList: true });
  document.querySelectorAll('.modal').forEach(m => coi(m, () => dat(ST, 'oModal', !!document.querySelector('.modal.on'))));

  // ---------- nhẹ ----------
  const o = document.createElement('div'); o.id = 'bNhe'; o.setAttribute('role', 'status'); $('table').appendChild(o);
  let q = [], dang = '';
  function tiep() {
    const m = q.shift(); if (!m) { dang = ''; return; }
    dang = m.t; o.textContent = m.t; o.classList.add('on');
    setTimeout(() => { o.classList.remove('on'); setTimeout(tiep, 180); }, q.length ? Math.min(m.ms, 1500) : m.ms);
  }
  G.nhe = (t, ms) => {
    t = String(t || ''); if (!t || t === dang || q.some(x => x.t === t)) return;
    if (q.length >= 4) q.shift(); q.push({ t, ms: ms || Math.max(2000, t.length * 50) }); if (!dang) tiep();
  };
  const HOP = '.modal.on,.ov:not([hidden]),#stage>.panel,#stage .cfm:not(.out),#coachP.on,#buyin:not([hidden])';
  const toast = LP.toast; LP.toast = (t, ms) => { if (!$('table').hidden && !document.querySelector(HOP)) G.nhe(t, ms); else toast(t, ms); };

  // ---------- nặng ----------
  const luot = () => !$('actions').classList.contains('off'), hang = []; let chay = false;
  G.nang = mo => { hang.push({ mo, T: G.room }); if (!chay) xep(); };
  async function xep() {
    chay = true;
    while (hang.length) {
      const x = hang[0]; if (x.T !== G.room && $('table').hidden) { hang.shift(); continue; }   // đã rời bàn đó
      if (luot() || document.querySelector('#stage>.panel,#stage .cfm:not(.out)')) { await FX.wait(200); continue; }
      hang.shift(); const p = x.mo(); while (p && p.isConnected) await FX.wait(150);
    }
    chay = false;
  }

  // ---------- tổng kết phiên ----------
  // f: {n: số ván, mua: tổng chip đã mang vào, ra: chip mang về, rk: điểm rank, hay: ván thắng đậm nhất}
  G.tongPhien = f => {
    if (!f.n) return; G.luotSanh = 1; const lai = f.ra - f.mua, h = f.hay;
    const la = c => `<span class="cc${(c & 3) === 1 || (c & 3) === 2 ? ' red' : ''}">${A.K.name(c).replace('T', '10')}</span>`;
    const p = A.panel(`<h2>Tổng kết phiên</h2><div class="tpS ${lai > 0 ? 'len' : lai < 0 ? 'xuong' : ''}" data-noi18n>${lai > 0 ? '+' : lai < 0 ? '−' : '±'}${fmt(Math.abs(lai))}<i class="chipI"></i></div>
      <p class="tpD"><span><b data-noi18n>${f.n}</b> ván</span>${f.rk ? `<span aria-label="Điểm rank">${G.rank.huy(G.rank.r(), 'nho')}<b data-noi18n>${f.rk > 0 ? '+' : '−'}${Math.abs(f.rk).toLocaleString()}</b></span>` : ''}</p>
      ${h ? `<div class="tpH"><small>Ván hay nhất</small><div>${h.hole.map(la).join('')}<b data-noi18n>+${fmt(h.net)}</b><button type="button" id="tpX">Xem lại</button></div></div>` : ''}
      <div class="btns"><button class="gold" id="tpO">Xong</button></div>`); p.classList.add('tpP');
    p.querySelector('#tpO').onclick = () => { p.remove(); S('tap'); };
    if (h) p.querySelector('#tpX').onclick = () => { S('tap'); G.xemLai(h); };
    S(lai > 0 ? 'win' : 'open');
  };

  // ---------- chơi ngay ----------
  // phòng vừa chơi nếu ví còn đủ mức đầy; không thì phòng lớn nhất mà ví chịu được bốn lần mua vào; không nữa thì phòng nhỏ nhất vào được
  G.phongHop = v => {
    const ds = MD.CASH.filter(r => v >= r.buyMin); if (!ds.length) return null;
    const cu = ds.find(r => r.id === LP.ls.get('lpPhong')); if (cu && v >= cu.buyMax) return cu;
    return ds.filter(r => v >= 4 * r.buyMax).pop() || ds[0];
  };
  if (!xem) {
    const b = document.createElement('button'); b.type = 'button'; b.id = 'choiNgay'; b.className = 'gold'; $('pgHome').insertBefore(b, $('pgHome').querySelector('.sec'));
    const buy = r => { const v = A.W().chips, nho = +LP.ls.get('lpBuy_' + r.id) || r.buyMax; return Math.min(v, Math.max(r.buyMin, Math.min(r.buyMax, nho))); };
    const ve = () => {
      const v = A.W().chips, r = G.phongHop(v), s = !r && MD.SNG.find(x => v >= x.fee); b.hidden = !r && !s; if (b.hidden) return;
      const k = (r || s).id + (r ? buy(r) : 0); if (b.dataset.k === k) return; b.dataset.k = k;
      b.innerHTML = `<b>Chơi ngay</b><small>${r ? `<span>${r.name}</span> <i class="chipI"></i>${fmt(buy(r))}` : s.name}</small>`;
      b.onclick = () => { LP.ac(); S('tap'); if (r) A.startSession('cash', r, buy(r)); else A.startSession('sng', s); };
    };
    const cu = G.onLobby; G.onLobby = () => { if (cu) cu(); ve(); }; ve();
  }
})();
