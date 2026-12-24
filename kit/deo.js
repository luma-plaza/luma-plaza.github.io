/* LUMA Plaza — vẽ đồ một người đang đeo: khung ảnh (fr), thẻ tên (cd), danh hiệu (tt). Dùng chung cho Plaza và LUMA CARD, cho mình, bạn bè và người ở bàn.
 *   LumaDeo.cua()            → {fr, cd, tt} của người chơi trên máy này (ví lpWallet), gửi lên máy chủ kèm hồ sơ
 *   LumaDeo.khung(fr, rk)    → địa chỉ hình khung, '' là để trơn (rk: rank ở Card, cấp Plaza ở World) · LumaDeo.vong(fr, rk) → thẻ <img> đặt bên trong ô ảnh tròn
 *   LumaDeo.the(cd)          → địa chỉ hình thẻ tên · LumaDeo.nen(cd) → thuộc tính class/style cho dòng hoặc đầu hồ sơ có thẻ làm nền
 *   LumaDeo.hieu(tt)         → dòng danh hiệu dưới tên, '' là không có
 * Danh mục và luật: poker/core/economy.js (LP_ECO), nạp trước tệp này. */
(function () {
  'use strict';
  const ECO = window.LP_ECO, GOC = new URL('../', document.currentScript.src).href;
  const c = document.createElement('style');
  c.textContent = `.deoK{position:absolute;left:50%;top:50%;width:161%;height:161%;max-width:none;transform:translate(-50%,-50%);object-fit:contain;pointer-events:none;z-index:1}
.av:has(>.deoK),.dmAv:has(>.deoK){position:relative;box-shadow:none!important}.av>.deoK~.huy,.av>.huy:has(~.deoK){z-index:2}
.deoT{position:relative;isolation:isolate}.deoT::before{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,rgba(14,7,20,.72),rgba(14,7,20,.5) 45%,rgba(14,7,20,.12)),var(--the) center/cover no-repeat;-webkit-mask:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent);mask:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent);pointer-events:none}
.frRow.deoT button svg{filter:drop-shadow(0 0 2px #000) drop-shadow(0 0 5px #000)}
.frRow .av:has(>.deoK){margin:9px 9px 9px 11px}.dmWho .dmAv:has(>.deoK){margin:0 9px 0 11px}
.deoH{display:block;font:700 12px/1.25 var(--font,sans-serif);color:#ffd98a;font-style:normal;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}`;
  document.head.insertBefore(c, document.head.firstChild);
  const mon = (id, slot) => { const it = id && ECO.item(id); return it && it.slot === slot && !it.cho ? it : null; };
  const hang = x => window.LumaHuy && LumaHuy.hang ? LumaHuy.hang(x) : x;       // ở World x là cấp Plaza
  const khung = (fr, rk) => { const f = ECO.frameSee(fr, rk >= 1 ? hang(rk) : rk); return f ? GOC + 'poker/img/' + f + '.webp' : ''; };
  const vong = (fr, rk) => { const u = khung(fr, rk); return u ? `<img class="deoK" src="${u}" alt="" draggable="false">` : ''; };
  const the = cd => { const it = mon(cd, 'card'); return it && it.id !== 'card-none' ? GOC + 'img/' + it.id + '.webp' : ''; };
  const hieu = tt => { const it = mon(tt, 'title'); return it && it.id !== 'title-none' ? `<span class="deoH">${it.name}</span>` : ''; };
  const nen = cd => { const u = the(cd); return { lop: u ? ' deoT' : '', kieu: u ? ` style="--the:url(${u})"` : '' }; };
  const anh = art => { const it = mon('av-' + art, 'avatar'); return it ? GOC + 'img/' + it.id + '.webp' : ''; };
  const cua = () => { try { return ECO.look(ECO.unpack(localStorage.getItem('lpWallet') || 'null'), window.LumaHuy ? hang(LumaHuy.cua()) : 20); } catch (e) { return { fr: 'frame-rank' }; } };
  window.LumaDeo = { cua, khung, vong, the, nen, hieu, anh };
})();
