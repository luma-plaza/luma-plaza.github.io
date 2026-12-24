/* Mục Tổng quan: việc cần xem, hôm nay so với hôm qua, 14 ngày, tỉ lệ quay lại */
(function () {
  'use strict';
  const Q = window.QT, { TEN, GAME, esc, phut, dm, luiNgay } = Q;
  const muc = (ten, phu, m, them, canh) => `<button type="button" class="hang" data-v="den" data-m="${m}"${them || ''}><span><b>${ten}</b><small${canh ? ' class="canh"' : ''}>${phu}</small></span><em>›</em></button>`;
  const choi = x => x ? GAME.reduce((a, k) => a + (x.g[k] ? x.g[k].ms : 0), 0) : 0, nguoi = x => x ? Object.keys(x.u).length : 0;
  // chỉ gộp những ngày đã đủ hạn để biết; ít người thì ghi số người, không ghi phần trăm cho khỏi hiểu lầm
  function quay(ql, k) { const a = ql.filter(x => x[k] !== null), n = a.reduce((s, x) => s + x.n, 0), c = a.reduce((s, x) => s + x[k], 0); return !n ? ['Chưa rõ', 'chưa đủ ngày để tính'] : n < 20 ? [c + '/' + n, 'người mới'] : [Math.round(c / n * 100) + '%', 'trong ' + n + ' người mới']; }
  Q.man.tong = () => {
    const D = Q.D, theo = Object.fromEntries(D.ngay.map(x => [x.d, x])), nay = theo[D.nay], qua = theo[luiNgay(D.nay, 1)], loi = D.loi.filter(x => !x.done), gy = D.gy.filter(x => !x.done), dong = Object.keys(D.cfg.dong);
    const viec = (loi.length ? muc(loi.length + ' lỗi trong game', esc((TEN[loi[0].g] || loi[0].g) + ': ' + loi[0].msg).slice(0, 220), 'hopthu', ' data-hop="loi"', 1) : '') + (gy.length ? muc(gy.length + ' góp ý chưa xử lý', esc(gy[0].msg.slice(0, 90)), 'hopthu', ' data-hop="gopy"') : '') + (dong.length ? muc('Đang đóng ' + dong.map(g => TEN[g] || g).join(', '), 'Người chơi chưa vào được', 'dat', '', 1) : '');
    const ds = Array.from({ length: 14 }, (_, i) => { const d = luiNgay(D.nay, 13 - i), x = theo[d]; return { nhan: dm(d), v: nguoi(x), phu: x ? x.n + ' người mới, chơi ' + phut(choi(x)) : 'không ai vào' }; });
    const top = nay ? GAME.filter(k => nay.g[k] && nay.g[k].ms).sort((a, b) => nay.g[b].ms - nay.g[a].ms).slice(0, 3) : [], [a1, b1] = quay(D.ql, 'd1'), [a7, b7] = quay(D.ql, 'd7');
    return `<h2>Cần xem</h2>${viec || '<p class="phu">Không có việc nào chờ Sếp.</p>'}
      <h2>Bàn Card online</h2>${D.ban.length ? `<p class="phu">${D.ban.length} bàn, ${D.ban.reduce((a, b) => a + b.n, 0)} người đang ngồi.</p>` + D.ban.map(b => `<div class="hang"><span><b>${esc(b.r)}</b><small>${b.m === 'sng' ? 'Sit & Go' : 'Bàn thường'}, mở ${Q.truoc(b.t0)}</small></span><em>${b.n} người${b.may ? '<br>' + b.may + ' ghế máy' : ''}</em></div>`).join('') : '<p class="phu">Chưa có bàn nào đang mở.</p>'}
      <h2>Người vào mỗi ngày</h2>${Q.cot(ds, { don: 'người' })}
      <h2>Hôm nay và hôm qua</h2><table><thead><tr><th></th><th>Hôm nay</th><th>Hôm qua</th></tr></thead><tbody><tr><td>Người vào</td><td>${nguoi(nay)}</td><td>${nguoi(qua)}</td></tr><tr><td>Người mới</td><td>${nay ? nay.n : 0}</td><td>${qua ? qua.n : 0}</td></tr><tr><td>Thời gian chơi</td><td>${phut(choi(nay))}</td><td>${phut(choi(qua))}</td></tr></tbody></table>
      ${top.length ? `<p class="phu">Chơi nhiều nhất hôm nay: ${top.map(k => TEN[k] + ' ' + phut(nay.g[k].ms)).join(', ')}.</p>` : ''}
      <h2>Người mới có quay lại không</h2><div class="so hai"><p><b>${a1}</b>${a1 === 'Chưa rõ' ? '' : 'vào lại hôm sau, '}${b1}</p><p><b>${a7}</b>${a7 === 'Chưa rõ' ? '' : 'vào lại trong 7 ngày, '}${b7}</p></div>
      <p class="phu">Tính người vào lần đầu trong 28 ngày qua. Người đã xóa hồ sơ không còn trong số này.</p>`;
  };
})();
