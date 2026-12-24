/* Vàng và Chip toàn Plaza (mục Game, S.xemG 'vang') và tải số liệu ra CSV (nút ở Cài đặt).
   S.tien: 'v' Vàng | 'c' Chip · S.kt: 1 hôm nay | 7 bảy ngày. Mốc để ý: 1.000 Vàng/ngày là trần cả Plaza, 100 triệu Chip/ngày là trần ví ngoài mạng. */
(function () {
  'use strict';
  const Q = window.QT, { S, TEN, GAME, esc, so, dm } = Q, MOC = Q.MOC = { v: 1000, c: 1e8 };
  const nut = (v, ds, dang) => `<div class="chon">${ds.map(([k, t]) => `<button type="button" data-v="${v}" data-n="${k}" aria-pressed="${k === dang}">${t}</button>`).join('')}</div>`;
  Q.vang = () => {
    const D = Q.D, L = S.tien || 'v', V = D.vang, dv = L === 'v' ? 'Vàng' : 'Chip', ds = V.ngay, i = ds.findIndex(x => x[L] !== null), dau = ds[i], kt = S.kt || 1, top = V.top[L + kt], nguoi = Object.fromEntries(D.ng.map(p => [p.c, p]));
    if (!dau) return nut('tien', [['v', 'Vàng'], ['c', 'Chip']], L) + '<p class="trong">Chưa có số liệu. Số liệu bắt đầu từ lúc bản này lên web.</p>';
    return nut('tien', [['v', 'Vàng'], ['c', 'Chip']], L) + `<p class="to">${so(dau[L])} ${dv}</p><p class="phu">Tổng trong ví mọi người, tính theo lần gần nhất từng người mở game.</p>
      <h2>Ai tăng nhiều nhất</h2>${nut('kt', [['1', 'Hôm nay'], ['7', '7 ngày']], String(kt))}
      ${top.map(x => `<button type="button" class="hang" data-v="ai" data-c="${esc(x.c)}">${Q.anhN(nguoi[x.c] || {})}<span><b>${esc((nguoi[x.c] || { name: x.c }).name)}</b>${x.m >= MOC[L] ? `<small class="canh">Có ngày tăng ${so(x.m)} ${dv}, nên xem</small>` : ''}</span><em>+${so(x.n)}</em></button>`).join('') || '<p class="phu">Chưa ai tăng.</p>'}
      <p class="phu">Số này do máy người chơi tự báo, và tính cả quà Sếp tặng, thưởng rank, đăng nhập sang ví khác. Đây là dấu hiệu để xem, không phải bằng chứng gian lận.</p>
      <h2>${dv} tăng mỗi ngày</h2>${Q.cot(ds.filter(x => x[L] !== null).reverse().map(x => ({ nhan: dm(x.d), v: x[L + 't'], phu: `Giảm ${gon(x[L + 'g'])}, tổng cuối ngày ${gon(x[L])}` })), { don: dv, viet: v => gon(v) + ' ' + dv })}
      ${Q.gap('vang', 'Bảng từng ngày', `<table><thead><tr><th>Ngày</th><th>Tổng</th><th>Tăng</th><th>Giảm</th></tr></thead><tbody>${ds.filter(x => x[L] !== null).map(x => `<tr><td>${dm(x.d)}</td><td>${gon(x[L])}</td><td>${gon(x[L + 't'])}</td><td>${gon(x[L + 'g'])}</td></tr>`).join('')}</tbody></table>`)}`;
  };
  const gon = n => n >= 1e9 ? (n / 1e9).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' tỷ' : n >= 1e6 ? (n / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' tr' : so(n);

  // ---- CSV: dấu phẩy, có BOM để Excel đọc đúng tiếng Việt; ô chữ bắt đầu bằng = + - @ thêm dấu nháy để Excel không coi tên người chơi là công thức ----
  const o = v => { let s = String(v == null ? '' : v); if (typeof v !== 'number' && /^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const gio = t => t ? new Date(t + 7 * 3600e3).toISOString().slice(0, 16).replace('T', ' ') : '', phut = ms => Math.round((ms || 0) / 60000);
  Q.csv = loai => {
    const D = Q.D, V = Object.fromEntries(D.vang.ngay.map(x => [x.d, x]));
    const h = loai === 'nguoi' ? [['Mã bạn', 'Tên', 'Vào lần đầu', 'Lần cuối', 'Số ngày đã vào', 'Cấp', 'Rank Card', 'Vàng', 'Chip', 'Đang khóa', ...GAME.map(g => 'Phút ' + TEN[g])], ...D.ng.map(p => [p.c, p.name, (p.cu ? 'trước ' : '') + gio(p.t0), gio(p.seen), p.ng, p.lv, p.rk || '', p.gd, p.pc, p.khoa ? 'có' : '', ...GAME.map(g => phut(p.tg[g]))])]
      : [['Ngày', 'Người vào', 'Người mới', 'Tổng Vàng', 'Vàng tăng', 'Vàng giảm', 'Tổng Chip', 'Chip tăng', 'Chip giảm', ...GAME.map(g => 'Phút ' + TEN[g])], ...D.ngay.map(x => { const v = V[x.d] || {}; return [x.d, Object.keys(x.u).length, x.n, v.v, v.vt, v.vg, v.c, v.ct, v.cg, ...GAME.map(g => phut(x.g[g] && x.g[g].ms))]; })];
    return '\ufeff' + h.map(r => r.map(o).join(',')).join('\r\n') + '\r\n';
  };
  async function tai(loai) {
    const ten = `luma-${loai === 'nguoi' ? 'nguoi-choi' : 'theo-ngay'}-${Q.D.nay}.csv`, f = new File([Q.csv(loai)], ten, { type: 'text/csv' });
    if (/iPhone|iPad/.test(navigator.userAgent) && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (e) { if (e.name !== 'AbortError') Q.bao('Chưa lưu được tệp.'); } return; }      // trang ghim trên iPhone không tải tệp thẳng được, mở bảng chia sẻ để lưu
    const a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = ten; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000); Q.bao('Đã tải ' + ten);
  }
  Object.assign(Q.nut, { tien: b => { S.tien = b.dataset.n; Q.ve(); }, kt: b => { S.kt = +b.dataset.n; Q.ve(); }, csv: b => tai(b.dataset.n) });
})();
