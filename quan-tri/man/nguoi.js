/* Mục Người chơi: danh sách và hồ sơ một người */
(function () {
  'use strict';
  const Q = window.QT, { S, TEN, esc, so, phut, truoc, ngay, lam, bao, $ } = Q;
  const dang = p => p.on ? (TEN[p.g] || 'Đang online') + (p.s ? ', ' + p.s : '') : (p.g && TEN[p.g] ? TEN[p.g] + ', ' : '') + truoc(p.seen);
  Q.man.nguoi = () => {
    const D = Q.D, p = S.ai && D.ng.find(x => x.c === S.ai); if (p) return mot(p); S.ai = '';
    return D.ng.map(p => `<button type="button" class="hang${p.on ? ' on' : ''}" data-v="ai" data-c="${esc(p.c)}"><i class="cham"></i><span><b>${esc(p.name)}</b><small>${esc(dang(p))}</small></span><em>${p.khoa ? '<span class="canh">Đang khóa</span><br>' : ''}cấp ${p.lv | 0}</em></button>`).join('')
      || '<p class="trong">Chưa có ai trong sổ. Bạn bè đã vào trước đây sẽ hiện ra khi mở lại game.</p>';
  };
  function mot(p) {
    const form = S.form, tg = Object.entries(p.tg).filter(x => TEN[x[0]]).sort((a, b) => b[1] - a[1]), hang = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`;
    const f = form === 'qua' ? '<label>Số Vàng, từ 1 đến 500<input id="fg" type="number" inputmode="numeric" min="1" max="500"></label><label>Lời nhắn (không bắt buộc)<input id="fx" maxlength="120"></label><button type="button" class="chinh" data-v="qua">Tặng Vàng</button><button type="button" data-v="huy">Thôi</button>'
      : form === 'ten' ? `<label>Tên mới<input id="fx" maxlength="18" value="${esc(p.name)}"></label><button type="button" class="chinh" data-v="ten">Đổi tên</button><button type="button" data-v="huy">Thôi</button>`
      : form === 'khoa' ? '<p>Người này sẽ không kết bạn, nhắn tin, mời bạn hay ngồi bàn Card online được, vẫn chơi một mình bình thường.</p><button type="button" class="chinh" data-v="huy">Không khóa</button><button type="button" data-v="khoa" data-on="1">Khóa phần online</button>'
      : `<div class="viec"><button type="button" data-v="form" data-f="qua">Tặng Vàng</button><button type="button" data-v="form" data-f="ten">Đổi tên</button>${p.khoa ? '<button type="button" data-v="khoa">Mở khóa</button>' : '<button type="button" data-v="form" data-f="khoa">Khóa phần online</button>'}</div>`;
    return `<button type="button" class="lui" data-v="lui">‹ Người chơi</button><p class="to">${esc(p.name)}</p><p class="phu">${esc((p.on ? 'Đang online: ' : 'Lần cuối: ') + dang(p))}${p.khoa ? ' <span class="canh">Đang khóa phần online</span>' : ''}</p>${f}
      <h2>Hồ sơ</h2><table><tbody>${hang('Vào lần đầu', p.cu ? 'trước ' + ngay(p.t0) : ngay(p.t0))}${hang('Số ngày đã vào', p.ng)}${hang('Cấp Plaza', p.lv | 0)}${p.rk ? hang('Rank Card', p.rk) : ''}${hang('Vàng', so(p.gd))}${hang('Chip', so(p.pc))}${p.q ? hang('Quà chưa nhận', p.q) : ''}${hang('Mã bạn', esc(p.c))}</tbody></table>
      <h2>Đã chơi</h2>${tg.length ? `<table><tbody>${tg.map(x => hang(TEN[x[0]], phut(x[1]))).join('')}</tbody></table>` : '<p class="phu">Chưa ghi được phút nào.</p>'}`;
  }
  Object.assign(Q.nut, {
    ai: b => { S.ai = b.dataset.c; S.form = ''; Q.ve(); $('ruot').scrollTop = 0; }, lui: () => { S.ai = S.form = ''; Q.ve(); },
    qua: b => { const g = Number($('fg').value); if (!(g >= 1 && g <= 500)) return bao('Nhập số Vàng từ 1 đến 500.'); lam({ a: 'qua', c: S.ai, g, x: $('fx').value }, 'Đã gửi quà. Vàng vào ví khi người này mở sảnh.', b); },
    ten: b => { if (!$('fx').value.trim()) return bao('Tên không được trống.'); lam({ a: 'ten', c: S.ai, name: $('fx').value }, 'Đã đổi tên.', b); },
    khoa: b => lam({ a: 'khoa', c: S.ai, on: !!b.dataset.on }, b.dataset.on ? 'Đã khóa phần online.' : 'Đã mở khóa.', b)
  });
})();
