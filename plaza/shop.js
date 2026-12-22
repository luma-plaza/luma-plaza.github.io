/* LUMA Plaza — Shop Plaza: món dùng chung mọi nơi, trả bằng Vàng. Hiện có khung ảnh đại diện (món nào chỉ dùng ở bàn bài thì bán trong LUMA CARD).
 * Giá, luật mua, khung theo rank: poker/core/economy.js. Đồ đã có và đang đeo nằm trong ví Card (lpWallet) nên Card đeo đúng khung mua ở đây.
 * plaza.js gọi LumaShop.init(ctx) một lần; paint() khi mở bảng; khung() trả địa chỉ hình khung đang đeo ('' là không khung). */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), ECO = LP_ECO, SLOT = 'frame';
  const HINH = new URL('../poker/img/', document.currentScript.src).href, src = id => HINH + id + '.webp';
  const BAC = [['Đồng', '20–17'], ['Bạc', '16–13'], ['Vàng', '12–9'], ['Bạch kim', '8–5'], ['Kim cương', '4–1']];
  let X = null, chon = '', ban = false;

  const docVi = () => ECO.unpack(X.ls.get('lpWallet') || 'null');
  const ghiVi = w => X.ls.set('lpWallet', ECO.pack(w));
  const khungId = () => ECO.frameOf(docVi(), LumaHuy.cua()), khung = () => { const f = khungId(); return f ? src(f) : ''; };
  const dangDeo = w => ECO.item(w.eq[SLOT]).unlock === 'rank' ? 'frame-rank' : w.eq[SLOT];       // khung bậc hay Quán quân đều là "theo rank"
  const LIST = () => { const c = ECO.COSMETIC.filter(x => x.slot === SLOT && x.unlock !== 'rank'), hang = x => x.id === 'frame-rank' ? -1 : x.id === 'frame-none' ? 1e7 : x.gold < 0 ? 1e6 : x.gold; return c.sort((a, b) => hang(a) - hang(b)); };
  const hinh = (id, lop) => { const f = id === 'frame-rank' ? ECO.frameOf(Object.assign(docVi(), { eq: { frame: id } }), LumaHuy.cua()) : id === 'frame-none' ? '' : id;
    return `<i class="kAv ${lop || ''}"><b style="background-image:url(${X.anh()})"></b>${f ? `<img src="${src(f)}" alt="" draggable="false">` : ''}</i>`; };
  const gia = (w, c) => c.id === dangDeo(w) ? '<em class="on" aria-label="Đang đeo">✓</em>' : ECO.owns(w, c.id) ? '' : c.gold < 0 ? '<em aria-label="Chưa mở">🔒</em>' : `<i class="goldI"></i>${c.gold.toLocaleString()}`;

  function paint() {
    const w = docVi(), L = LIST(); if (!L.some(c => c.id === chon)) chon = dangDeo(w);
    const c = ECO.item(chon), co = ECO.owns(w, chon), deo = chon === dangDeo(w), bac = Math.floor((20 - LumaHuy.cua()) / 4), vua = ECO.owns(w, 'frame-champ');
    $('spGold').textContent = X.fmt(X.st().gold);
    $('spXem').className = 't' + c.tier;
    $('spXem').innerHTML = `<div class="spTo">${hinh(chon, 'to')}${chon === 'frame-rank' ? LumaHuy.html(LumaHuy.cua(), 'nho') : ''}</div><h3>${X.esc(c.name)}</h3><p>${X.esc(c.desc)}</p>` +
      (chon === 'frame-rank' ? `<div class="spBac">${BAC.map((b, i) => `<span class="${!vua && i === bac ? 'on' : ''}"><img src="${src('frame-rk' + i)}" alt=""><b>${b[0]}</b><small data-noi18n>${b[1]}</small></span>`).join('')}<span class="${vua ? 'on' : ''}"><img src="${src('frame-champ')}" alt=""><b>Quán quân</b><small>Nhất rank 1</small></span></div>` : '') +
      (deo ? '<p class="spDeo">✓ Đang đeo</p>' : co ? '<button class="gold" id="spGo">ĐEO</button>' : c.gold > 0 ? `<button class="gold" id="spGo"><i class="goldI"></i>${c.gold.toLocaleString()} · MUA</button>` : '');
    $('spList').innerHTML = L.map(x => `<button type="button" class="spI t${x.tier}${x.id === chon ? ' chon' : ''}" data-k="${x.id}" aria-pressed="${x.id === chon}">${hinh(x.id)}<b>${X.esc(x.name)}</b><span>${gia(w, x)}</span></button>`).join('');
    $('spList').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { chon = b.dataset.k; const y = $('spList').scrollTop; paint(); $('spList').scrollTop = y; });
    if ($('spGo')) $('spGo').onclick = () => { if (ban) return; if (co) deoVao(chon); else mua(c); };
  }
  function xong() { X.paint(); paint(); luuMay(); }
  function deoVao(id) { const w = docVi(), e = ECO.equip(w, id); if (e) return X.toast(e); ghiVi(w); xong(); }
  async function mua(c) {
    const co = X.st().gold || 0; if (co < c.gold) { X.toast(`Thiếu ${X.fmt(c.gold - co)} Vàng.`); return; }
    if (!await LumaConfirm.ask({ kicker: 'SHOP PLAZA', title: c.name, lines: ['Mua một lần, giữ mãi.'], cost: c.gold, gold: co, okText: 'MUA' })) return;
    ban = true;
    try {
      if (X.loggedIn()) {                                             // ví nằm trên máy chủ: đẩy phần chưa gửi lên trước, rồi để máy chủ trừ Vàng
        if (!await X.syncWallet(false)) { X.toast('Chưa nối được máy chủ.'); return; }
        const r = await X.api('POST', '/wallet', { op: 'buy', id: c.id });
        if (r.data && typeof r.data.gold === 'number') X.applyServerVault(r.data);
        if (!r.ok) { X.saveSt(); X.paint(); paint(); X.toast(r.data && r.data.err || 'Không mua được.'); return; }
        const w = docVi(); w.owned[c.id] = 1; ECO.equip(w, c.id); w.gold = X.st().gold; ghiVi(w);
      } else {
        const w = docVi(); w.gold = X.st().gold; const e = ECO.buy(w, c.id); if (e) { X.toast(e); return; }
        ECO.equip(w, c.id); X.st().gold = w.gold; ghiVi(w);
      }
      X.saveSt();                                                     // ghi sau ví Card: số Vàng ở đây là số mới nhất
      LumaReward.show({ title: 'Khung ảnh mới', name: c.name, tier: c.tier, art: `<img alt="" src="${src(c.id)}">` });
      xong();
    } catch (e) { if (e.message !== '401') X.toast('Chưa nối được máy chủ.'); }
    finally { ban = false; }
  }
  // đồ đã có đi theo tài khoản Google: gộp hai chiều với bản lưu của Card (/save), không bỏ món nào, món đang đeo lấy lần đổi sau cùng
  let dangLuu = false;
  async function luuMay() {
    if (!X.loggedIn() || dangLuu) return; dangLuu = true;
    try {
      const g = await X.api('GET', '/save'); if (!g.ok) return;
      const b = g.data.blob || { v: 1, k: {} }, w = docVi(), m = b.k && b.k.lpWallet ? ECO.unpack(b.k.lpWallet) : null, truoc = JSON.stringify([w.owned, w.eq]);
      if (m) {
        const cu = JSON.stringify([m.owned, m.eq]), all = Object.assign({}, m.owned, w.owned); Object.keys(m.owned).forEach(k => { all[k] = Math.max(+all[k] || 0, +m.owned[k] || 0); });
        const moi = (m.eqAt || 0) > (w.eqAt || 0) ? m : w, eq = Object.assign({}, moi.eq), at = moi.eqAt; [m, w].forEach(x => { x.owned = Object.assign({}, all); x.eq = Object.assign({}, eq); if (at) x.eqAt = at; });
        if (JSON.stringify([w.owned, w.eq]) !== truoc) { ghiVi(w); X.paint(); if (!$('shopOvl').hidden) paint(); }
        if (JSON.stringify([m.owned, m.eq]) === cu) return;
        b.k.lpWallet = ECO.pack(m);
      } else { if (!X.ls.get('lpWallet')) return; b.k = Object.assign({}, b.k, { lpWallet: X.ls.get('lpWallet') }); }
      b.t = Date.now(); await X.api('PUT', '/save', { blob: b });
    } catch (e) {} finally { dangLuu = false; }
  }
  window.LumaShop = { init: ctx => { X = ctx; }, paint: () => { chon = ''; paint(); }, khung, luuMay };
})();
