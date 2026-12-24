/* Biểu đồ cho trang quản trị. QT.cot(ds, {don, viet}) → HTML; ds: [{nhan, v số, phu dòng chi tiết}] cũ trước, mới sau.
   don: đơn vị ghi sau số; viet (không bắt buộc): tự viết số thành chữ. Chạm một cột thì đổi dòng chi tiết, mặc định cột mới nhất.
   Mỗi màn chỉ một biểu đồ. Cột không phải <button>: 14 cột không thể rộng đủ 44px, bù lại vùng chạm cao trọn biểu đồ. */
(function () {
  'use strict';
  const Q = window.QT, { S, esc, so } = Q;
  const khung = () => S.muc + ' ' + S.ai + ' ' + (S.xemG || '');                                                // nhớ cột đang chọn qua lần tải lại 30 giây, đổi màn thì thôi
  Q.cot = (ds, o) => {
    const max = Math.max(0, ...ds.map(x => x.v)), viet = o.viet || (v => so(v) + ' ' + o.don), cuoi = ds.length - 1;
    let chon = S.cot && S.cot.k === khung() ? ds.findIndex(x => x.nhan === S.cot.n) : -1; if (chon < 0) chon = cuoi;
    const cao = v => v > 0 ? Math.max(3, v / max * 100) + '%' : '2px';
    return `<div class="bd"><p class="max">Cao nhất: ${esc(viet(max))}</p>
      <div class="cot" role="group" aria-label="${esc('Biểu đồ ' + ds.length + ' ngày, chạm một cột để xem chi tiết')}">${ds.map((x, i) => `<span data-v="cot" data-i="${i}" data-n="${esc(x.nhan)}"${i === chon ? ' class="on"' : ''}><i${x.v > 0 ? '' : ' class="khong"'} style="height:${cao(x.v)}"></i></span>`).join('')}</div>
      <div class="truc" style="grid-template-columns:repeat(${ds.length},minmax(0,1fr))">${[0, ds.length >> 1, cuoi].map(i => ds[i] ? `<span style="grid-column:${i + 1}">${esc(ds[i].nhan)}</span>` : '').join('')}</div>
      <div class="ct" aria-live="polite">${ds.map((x, i) => `<p${i === chon ? ' class="on"' : ''}><b>${esc(x.nhan)}: ${esc(viet(x.v))}</b>${x.phu ? '<br>' + esc(x.phu) : ''}</p>`).join('')}</div></div>`;     // mọi dòng chồng một chỗ: cao bằng dòng dài nhất, không nhảy
  };
  Q.nut.cot = b => {
    const bd = b.closest('.bd'), i = +b.dataset.i; S.cot = { k: khung(), n: b.dataset.n };
    bd.querySelectorAll('.cot span').forEach((x, j) => x.classList.toggle('on', j === i)); bd.querySelectorAll('.ct p').forEach((x, j) => x.classList.toggle('on', j === i));
  };
})();
