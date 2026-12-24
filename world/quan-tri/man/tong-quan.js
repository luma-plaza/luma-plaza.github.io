/* Mục Tổng quan: việc cần xem, hôm nay so với hôm qua, 14 ngày, tỉ lệ quay lại */
(function () {
  'use strict';
  const Q = window.QT, { TEN, GAME, esc, phut, dm, luiNgay } = Q;
  const muc = (ten, phu, m, them, canh, g) => `<button type="button" class="hang" data-v="den" data-m="${m}"${them || ''}>${/gold|chip/.test(g) ? `<img class="ig" src="../img/${g}.webp" alt="">` : Q.anhG(g || 'plaza')}<span><b>${ten}</b><small${canh ? ' class="canh"' : ''}>${phu}</small></span><em>›</em></button>`;
  const choi = x => x ? GAME.reduce((a, k) => a + (x.g[k] ? x.g[k].ms : 0), 0) : 0, nguoi = x => x ? Object.keys(x.u).length : 0;
  // chỉ gộp những ngày đã đủ hạn để biết; ít người thì ghi số người, không ghi phần trăm cho khỏi hiểu lầm
  function quay(ql, k) { const a = ql.filter(x => x[k] !== null), n = a.reduce((s, x) => s + x.n, 0), c = a.reduce((s, x) => s + x[k], 0); return !n ? ['Chưa rõ', 'chưa đủ ngày để tính'] : n < 20 ? [c + '/' + n, 'người mới'] : [Math.round(c / n * 100) + '%', 'trong ' + n + ' người mới']; }
  Q.man.tong = () => {
    const D = Q.D, theo = Object.fromEntries(D.ngay.map(x => [x.d, x])), nay = theo[D.nay], qua = theo[luiNgay(D.nay, 1)], loi = D.loi.filter(x => !x.done), gy = D.gy.filter(x => !x.done), dong = Object.keys(D.cfg.dong);
    const nghi = [['v', 'Vàng'], ['c', 'Chip']].map(([L, t]) => [L, t, D.vang.top[L + 1].filter(x => x.m >= Q.MOC[L])]).filter(x => x[2].length), qd = D.dot.find(x => x.con), ten = c => (D.ng.find(p => p.c === c) || { name: c }).name;
    const viec = (loi.length ? muc(loi.length + ' lỗi trong game', esc((TEN[loi[0].g] || loi[0].g) + ': ' + loi[0].msg.slice(0, 80)), 'hopthu', ' data-hop="loi"', 1, loi[0].g) : '') + (gy.length ? muc(gy.length + ' góp ý chưa xử lý', esc(gy[0].msg.slice(0, 80)), 'hopthu', ' data-hop="gopy"') : '')
      + (qd ? muc('Đợt quà đang gửi dở', `Còn ${Q.so(qd.con)} người chưa nhận`, 'nguoi', ' data-loc=""', 1) : '') + nghi.map(([L, t, a]) => muc(`${a.length} người tăng ${t} nhanh hôm nay`, `${esc(ten(a[0].c))}: +${Q.so(a[0].n)}`, 'game', ' data-g="vang"', 1, L === 'v' ? 'gold' : 'chip')).join('') + dong.map(g => muc('Đang đóng ' + (TEN[g] || g), D.cfg.dong[g].mo ? 'Tự mở lúc ' + Q.gio(D.cfg.dong[g].mo) : 'Người chơi chưa vào được', 'dat', '', 1, g)).join('');
    const on = {}; D.ng.forEach(p => { if (p.on) { const g = TEN[p.g] ? p.g : 'plaza'; on[g] = (on[g] || 0) + 1; } });
    const ds = Array.from({ length: 14 }, (_, i) => { const d = luiNgay(D.nay, 13 - i), x = theo[d]; return { nhan: dm(d), v: nguoi(x), phu: x ? x.n + ' người mới, chơi ' + phut(choi(x)) : 'không ai vào' }; });
    const top = nay ? GAME.filter(k => nay.g[k] && nay.g[k].ms).sort((a, b) => nay.g[b].ms - nay.g[a].ms).slice(0, 3) : [], [a1, b1] = quay(D.ql, 'd1'), [a7, b7] = quay(D.ql, 'd7');
    return `<h2>Đang chơi lúc này</h2>${Object.keys(on).length ? `<div class="dang">${Object.keys(on).sort((a, b) => on[b] - on[a]).map(g => `<button type="button" data-v="den" data-m="nguoi" data-loc="on" data-tim="${TEN[g]}" aria-label="${TEN[g]}: ${on[g]} người">${Q.anhG(g)}${on[g]}</button>`).join('')}</div>` : '<p class="phu">Chưa có ai online.</p>'}
      <h2>Cần xem</h2>${viec || '<p class="yen">Mọi thứ ổn, không có việc nào chờ Sếp.</p>'}
      <div class="nhanh"><button type="button" data-v="den" data-m="nguoi" data-f="nhom">${Q.net.qua}Tặng quà</button><button type="button" data-v="den" data-m="dat" data-f="tb">${Q.net.loa}Thông báo</button><button type="button" data-v="denDong">${Q.net.dong}Đóng game</button></div>
      <h2>Bàn Card online</h2>${D.ban.length ? `<p class="phu">${D.ban.length} bàn, ${D.ban.reduce((a, b) => a + b.n, 0)} người đang ngồi.</p>` + D.ban.map(b => `<div class="hang"><span><b>${esc(b.r)}</b><small>${b.m === 'sng' ? 'Sit & Go' : 'Bàn thường'}, mở ${Q.truoc(b.t0)}</small></span><em>${b.n} người${b.may ? '<br>' + b.may + ' ghế máy' : ''}</em></div>`).join('') : '<p class="phu">Chưa có bàn nào đang mở.</p>'}
      <h2>Người vào mỗi ngày</h2>${Q.cot(ds, { don: 'người' })}
      <h2>Chơi nhiều hôm nay</h2><p class="phu">Cả Plaza chơi ${phut(choi(nay))}, hôm qua cả ngày ${phut(choi(qua))}.</p>${top.map(k => `<button type="button" class="hang tt" data-v="den" data-m="game" data-g="gio">${Q.anhG(k)}<span><b>${TEN[k]}</b><u class="thanh" style="--t:${nay.g[k].ms / choi(nay) * 100}%"></u></span><em>${phut(nay.g[k].ms)}</em></button>`).join('')}
      <h2>Người mới có quay lại không</h2><div class="so hai"><p><b>${a1}</b>${a1 === 'Chưa rõ' ? '' : 'vào lại hôm sau, '}${b1}</p><p><b>${a7}</b>${a7 === 'Chưa rõ' ? '' : 'vào lại trong 7 ngày, '}${b7}</p></div>
      <p class="phu">Tính người vào lần đầu trong 28 ngày qua. Người đã xóa hồ sơ không còn trong số này.</p>`;
  };
  Q.nut.denDong = b => { b.dataset.m = 'dat'; Q.nut.den(b); const h = document.getElementById('mGame'); if (h) h.scrollIntoView(); };
})();
