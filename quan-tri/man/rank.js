/* Bảng rank Card theo tuần, nằm trong mục Game (S.xemG 'rank'). Chỉ xem. Dữ liệu tải riêng bằng lệnh rank, khuôn ở server/src/rank.js rankAdmin.
   S.tuan: tuần đang xem ('' = tuần này) · S.rk: rank đang mở (0 = danh sách 20 rank) */
(function () {
  'use strict';
  const Q = window.QT, { S, esc, so, gio, dm } = Q;
  const TT = { roi: 'Đã nhận thưởng', cho: 'Chưa bấm nhận', chua: 'Chưa mở lại Card', mat: 'Sổ đã xóa hoặc chuyển sang tài khoản Google', khong: 'Không có thưởng' };
  let kho = {}, dangTai = '', loi = '';
  const khoa = () => (S.tuan || '') + '|' + (S.rk || 0);
  async function tai(k) {
    if (dangTai === k) return; dangTai = k; loi = '';
    try { const r = await Q.goi(Object.assign({ a: 'rank' }, S.tuan ? { wk: S.tuan } : {}, S.rk ? { r: S.rk } : {})); if (r.err) loi = r.err; else kho[k] = { t: Date.now(), r }; }
    catch (e) { loi = 'Chưa tải được bảng rank.'; }
    if (dangTai === k) dangTai = ''; if (S.muc === 'game' && S.xemG === 'rank' && k === khoa()) Q.ve();
  }
  const lui = (wk, n) => new Date(Date.parse(wk) + n * 7 * 864e5).toISOString().slice(0, 10);
  // tuần đang chạy đổi liên tục nên quá 25 giây thì tải lại ngầm; bấm nút tải lại ở đầu trang cũng đi qua đây
  Q.rank = () => {
    const k = khoa(), c = kho[k]; if (!loi && (!c || Date.now() - c.t > 25000)) setTimeout(() => tai(k));
    if (loi) { const l = loi; loi = ''; return `<p class="trong">${esc(l)}</p><button type="button" class="them" data-v="rkLai">Thử lại</button>`; }
    if (!c) return '<p class="trong">Đang tải bảng rank…</p>';
    const r = c.r, xong = r.xong;
    const dau = `<div class="tuan"><button type="button" data-v="rkTuan" data-n="${lui(r.wk, -1)}" aria-label="Tuần trước">‹</button><p><b>${dm(r.wk)} đến ${dm(Q.luiNgay(lui(r.wk, 1), 1))}</b>${xong ? 'Đã chốt lúc ' : 'Chốt lúc '}${gio(r.end)}</p><button type="button" data-v="rkTuan" data-n="${r.wk < r.nay ? lui(r.wk, 1) : ''}"${r.wk < r.nay ? '' : ' disabled'} aria-label="Tuần sau">›</button></div>${r.thuong ? '' : '<p class="phu">Tuần chạy thử, không lên xuống rank và không có thưởng. Mùa đầu bắt đầu 28/12/2026.</p>'}`;
    if (!S.rk) return dau + `<p class="phu">Số người thật có đủ 30 ván trong tuần. Chạm vào một rank để xem bảng.</p><div class="luoi">` + r.dem.map((n, i) => `<button type="button"${n ? '' : ' class="rong"'} data-v="rk" data-n="${i + 1}"><b>Rank ${i + 1}</b><small>${n ? so(n) + ' người' : 'trống'}</small></button>`).join('') + '</div>';
    const top = r.rows.filter(x => x.that && x.tt), nhan = top.filter(x => x.tt === 'roi').length;
    return `<button type="button" class="lui" data-v="rk" data-n="0">‹ Các rank</button><p class="to">Rank ${S.rk}</p>` + dau +
      (xong && r.thuong ? `<p class="phu">${top.length ? `${nhan}/${top.length} người thật trong top 10 đã nhận thưởng.` : 'Không có người thật nào trong top 10.'}</p>` : '') +
      r.rows.map(x => `<div class="hang rk${x.that ? '' : ' may'}"><i>${x.pos}</i><span><b>${esc(x.name)}</b><small${x.tt === 'cho' || x.tt === 'chua' ? ' class="canh"' : ''}>${x.that ? (x.tt ? TT[x.tt] || '' : 'Người thật') : 'Người máy'}</small></span><em>${so(x.p)} điểm${x.chips ? `<br>${so(x.gold)} Vàng, ${so(x.chips)} Chip` : ''}</em></div>`).join('') +
      `<p class="phu">Bảng có ${so(r.n)} chỗ, ${so(r.that)} người thật, còn lại là người máy lấp cho đủ. Ở đây hiện top 10 và mọi người thật.${r.thuong ? ' Vàng và Chip là phần thưởng của hạng đó.' : ''}</p>`;
  };
  Object.assign(Q.nut, {
    rk: b => { S.rk = +b.dataset.n; Q.ve(); Q.$('ruot').scrollTop = 0; }, rkTuan: b => { S.tuan = b.dataset.n; Q.ve(); }, rkLai: () => { kho = {}; Q.ve(); }
  });
})();
