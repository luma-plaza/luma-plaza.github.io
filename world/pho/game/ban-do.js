/* PHỐ LUMA — bản đồ: vẽ đúng lòng phố từ BAN.ranh, chạm nơi nào là vào thẳng nơi đó. Hàng dưới mở Nhiệm vụ, Bạn bè, Cài đặt (kit/bang.js). */
import P from './loi.js';
const ICON = {
  khachsan: 'M5 21V8.5C5 5 8 3 12 3s7 2 7 5.5V21M3 21h18M12 8v13', reef: 'M3 12c3-5 9-6 13-2l5-3v10l-5-3c-4 4-10 3-13-2zM8 11h.01', blocks: 'M4 4h6v6H4zM14 4h6v6h-6zM14 14h6v6h-6zM4 14h6v6H4z',
  swim: 'M3 9c3-3 6 3 9 0s6 3 9 0M3 15c3-3 6 3 9 0s6 3 9 0', bonbon: 'M8 12a4 4 0 1 0 8 0 4 4 0 0 0-8 0zM8 12L3 9v6zM16 12l5-3v6z', slice: 'M6.2 17.8A8.2 8.2 0 0 1 17.8 6.2M18.9 8.3A8.2 8.2 0 0 1 8.3 18.9M3 21L21 3',
  roe: 'M8 14a3.5 3.5 0 1 0 0 .01zM16 14a3.5 3.5 0 1 0 0 .01zM12 7.5a3.5 3.5 0 1 0 0 .01z', shop: 'M6 8h12l1 12H5zM9 10.5V7a3 3 0 0 1 6 0v3.5', nha: 'M3 11l9-7 9 7M5.5 9.500V20h13V9.500M10 20v-6h4v6',
  thoitrang: 'M12 9V7.7a2.3 2.3 0 1 0-2.3-2.3M12 9l9 6.5c1 .8.5 2.5-.9 2.500H3.900c-1.400 0-1.900-1.700-.9-2.500z', benho: 'M4 21c5-9 9-13 15-17M19 4v9M19 13a2.500 2.500 0 1 1-2.500 2.500',
  events: 'M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 9h6M9 13h6M9 17h3', friends: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 19c0-3 3-5 6-5s6 2 6 5M17 10a2.5 2.5 0 1 0 0-5M16 14c3 0 5 2 5 5', board: 'M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v3M8.5 20h7M10 17h4v3h-4z'
};
const MAU = { khachsan: '#ffe08a', reef: '#7fe3e8', bonbon: '#ffb3c6', blocks: '#cdb4ff', slice: '#ff9c8f', swim: '#8fd0ff', roe: '#ffd27a', shop: '#ffc6e4', nha: '#b6f0a8', thoitrang: '#ff9fc0', benho: '#9fe6ff' };
const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`, rang = '<svg class="rg" viewBox="0 0 24 24" aria-hidden="true"><use href="#lpRang"/></svg>';
export function taoBanDo(cha, { toi, vaoNoi, tieng, den5, tong, toi_da }) {
  const e = document.createElement('div'); e.id = 'banDo'; e.hidden = true; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'Bản đồ'); cha.appendChild(e);
  const B = P.BAN; let on = false;
  /* z từ khách sạn (trên) xuống bến câu (dưới); bề ngang phóng rộng cho dễ nhìn */
  const Z0 = -40, Z1 = 47, doc = z => (z - Z0) / (Z1 - Z0) * 100, ngang = x => 50 + x * 2;
  const net = i => B.ranh.map(r => `${ngang(r[i]).toFixed(2)},${doc(r[0]).toFixed(2)}`);
  function ve() {
    const noi = B.noi.map(n => { const h = B.nha[n.id], giua = !h, trai = h && h.x < 0; return `<button type="button" data-id="${n.id}" class="${giua ? 'giua' : trai ? 'trai' : 'phai'}" style="top:${doc(h ? h.z : n.z).toFixed(2)}%;--m:${MAU[n.id]}">${svg(n.id)}<b>${n.ten.replace(/^LUMA (?!Plaza)/, '')}${den5(n.id)}</b></button>`; }).join('');
    e.innerHTML = `<button type="button" class="dg" aria-label="Đóng">×</button><div class="tongDen" role="img" aria-label="Đèn phố" data-tip="&lt;b&gt;Đèn phố&lt;/b&gt; Chơi game nào thì khu của game đó sáng dần, mỗi khu 5 mức."><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.6.500 1 1.200 1 2.100h5c0-.900.400-1.600 1-2.100A6 6 0 0 0 12 3z"/></svg><b>${tong()}/${toi_da}</b></div><div class="tam"><i class="mep" style="top:${doc(38).toFixed(2)}%"></i><svg class="duong" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="lo" d="M${net(1).join('L')}L${net(2).reverse().join('L')}Z"/><path class="cau" d="M50 ${doc(37)}V${doc(46)}"/></svg><i class="day" style="left:${ngang(toi.ng.x)}%;top:${doc(toi.ng.z)}%"></i>${noi}</div>
      <div class="hang"><button type="button" data-b="events">${svg('events')}<b>Nhiệm vụ</b></button><button type="button" data-b="friends">${svg('friends')}<b>Bạn bè</b></button><button type="button" data-b="board">${svg('board')}<b>Bảng điểm</b></button><button type="button" data-b="settings">${rang}<b>Cài đặt</b></button></div>`;
  }
  e.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.b) { LumaBang.open(b.dataset.b); return; } dong(); if (b.dataset.id) vaoNoi(B.noi.find(n => n.id === b.dataset.id)); });
  function mo() { if (on) return; ve(); on = true; e.hidden = false; document.body.classList.add('coBanDo'); requestAnimationFrame(() => e.classList.add('on')); tieng('cham', .5); }
  function dong() { if (!on) return false; on = false; document.body.classList.remove('coBanDo'); e.classList.remove('on'); setTimeout(() => { if (!on) e.hidden = true; }, 220); return true; }
  return { mo, dong, get on() { return on; } };
}
