/* Mục Người chơi: danh sách và hồ sơ một người */
(function () {
  'use strict';
  const Q = window.QT, { S, TEN, GAME, esc, so, phut, truoc, ngay, lam, bao, dm, luiNgay, $ } = Q;
  const dang = p => p.on ? (TEN[p.g] || 'Đang online') + (p.s ? ', ' + p.s : '') : (p.g && TEN[p.g] ? TEN[p.g] + ', ' : '') + truoc(p.seen);
  const MOI = 60, TUAN = 7 * 864e5;                                          // vẽ trước 60 người; S.het: đang vẽ tới bao nhiêu
  const LOC = [['', 'Tất cả', () => true], ['on', 'Đang online', p => p.on], ['moi', 'Mới', p => !p.cu && Q.D.now - p.t0 <= TUAN], ['lau', 'Lâu chưa vào', p => !p.on && Q.D.now - p.seen > TUAN], ['khoa', 'Đang khóa', p => p.khoa]];
  const tron = x => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().trim();      // tìm không kể hoa thường và dấu
  const hangNguoi = p => `<button type="button" class="hang${p.on ? ' on' : ''}" data-v="ai" data-c="${esc(p.c)}"><i class="cham"></i><span><b>${esc(p.name)}</b><small>${esc(dang(p))}</small></span><em>${p.khoa ? '<span class="canh">Đang khóa</span><br>' : ''}cấp ${p.lv | 0}</em></button>`;
  function danhSach() {
    const t = tron(S.tim), dung = (LOC.find(x => x[0] === S.loc) || LOC[0])[2], a = Q.D.ng.filter(p => dung(p) && (!t || tron(p.name).includes(t) || tron(p.c).includes(t))), het = S.het || MOI;
    return a.slice(0, het).map(hangNguoi).join('') + (a.length > het ? `<button type="button" class="them" data-v="them">Xem thêm (còn ${so(a.length - het)})</button>` : '')
      || `<p class="trong">${t ? 'Không tìm thấy ai.' : 'Không có ai trong nhóm này.'}</p>`;
  }
  Q.man.nguoi = () => {
    const D = Q.D, p = S.ai && D.ng.find(x => x.c === S.ai); if (p) return mot(p); S.ai = '';
    if (!D.ng.length) return '<p class="trong">Chưa có ai trong sổ. Bạn bè đã vào trước đây sẽ hiện ra khi mở lại game.</p>';
    return `<input class="tim" type="search" placeholder="Tìm theo tên hoặc mã bạn" aria-label="Tìm theo tên hoặc mã bạn" data-go="tim" value="${esc(S.tim)}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
      <div class="chon loc">${LOC.map(([k, t, dung]) => `<button type="button" data-v="loc" data-n="${k}" aria-pressed="${k === S.loc}">${t}<em>${so(D.ng.filter(dung).length)}</em></button>`).join('')}</div><div id="dsNg">${danhSach()}</div>`;
  };
  // 14 ngày của một người: chỉ biết tổng phút mỗi ngày (tính cả sảnh) và những game có mặt, không biết phút từng game
  function haiTuan(c) {
    const D = Q.D, theo = Object.fromEntries(D.ngay.map(x => [x.d, x]));
    return Q.cot(Array.from({ length: 14 }, (_, i) => {
      const d = luiNgay(D.nay, 13 - i), x = theo[d], co = x && c in x.u, g = co ? GAME.filter(k => x.g[k] && x.g[k].u.includes(c)) : [];
      return { nhan: dm(d), v: co ? Math.ceil(x.u[c] / 60000) : 0, phu: !co ? 'Không vào' : g.length ? 'Chơi ' + g.map(k => TEN[k]).join(', ') : 'Chỉ đứng ở sảnh' };
    }), { don: 'phút', viet: m => phut(m * 60000) });
  }
  function mot(p) {
    const form = S.form, tg = Object.entries(p.tg).filter(x => TEN[x[0]]).sort((a, b) => b[1] - a[1]), hang = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`;
    const f = form === 'qua' ? '<label>Số Vàng, từ 1 đến 500<input id="fg" type="number" inputmode="numeric" min="1" max="500"></label><label>Lời nhắn (không bắt buộc)<input id="fx" maxlength="120"></label><button type="button" class="chinh" data-v="qua">Tặng Vàng</button><button type="button" data-v="huy">Thôi</button>'
      : form === 'ten' ? `<label>Tên mới<input id="fx" maxlength="18" value="${esc(p.name)}"></label><button type="button" class="chinh" data-v="ten">Đổi tên</button><button type="button" data-v="huy">Thôi</button>`
      : form === 'khoa' ? '<p>Người này sẽ không kết bạn, nhắn tin, mời bạn hay ngồi bàn Card online được, vẫn chơi một mình bình thường.</p><button type="button" class="chinh" data-v="huy">Không khóa</button><button type="button" data-v="khoa" data-on="1">Khóa phần online</button>'
      : `<div class="viec"><button type="button" data-v="form" data-f="qua">Tặng Vàng</button><button type="button" data-v="form" data-f="ten">Đổi tên</button>${p.khoa ? '<button type="button" data-v="khoa">Mở khóa</button>' : '<button type="button" data-v="form" data-f="khoa">Khóa phần online</button>'}</div>`;
    return `<button type="button" class="lui" data-v="lui">‹ Người chơi</button><p class="to">${esc(p.name)}</p><p class="phu">${esc((p.on ? 'Đang online: ' : 'Lần cuối: ') + dang(p))}${p.khoa ? ' <span class="canh">Đang khóa phần online</span>' : ''}</p>${f}
      <h2>14 ngày qua</h2>${haiTuan(p.c)}<p class="phu">Thời gian mỗi ngày tính cả lúc đứng ở sảnh.</p>
      <h2>Hồ sơ</h2><table><tbody>${hang('Vào lần đầu', p.cu ? 'trước ' + ngay(p.t0) : ngay(p.t0))}${hang('Số ngày đã vào', so(p.ng))}${hang('Cấp Plaza', p.lv | 0)}${p.rk ? hang('Rank Card', esc(p.rk)) : ''}${hang('Vàng', so(p.gd))}${hang('Chip', so(p.pc))}${p.q ? hang('Quà chưa nhận', esc(p.q)) : ''}${hang('Mã bạn', esc(p.c))}</tbody></table>
      <h2>Đã chơi</h2>${tg.length ? `<table><tbody>${tg.map(x => hang(TEN[x[0]], phut(x[1]))).join('')}</tbody></table>` : '<p class="phu">Chưa ghi được phút nào.</p>'}`;
  }
  Q.go.tim = o => { S.tim = o.value; S.het = MOI; $('dsNg').innerHTML = danhSach(); };
  Object.assign(Q.nut, {
    ai: b => { S.cuon = $('ruot').scrollTop; S.ai = b.dataset.c; S.form = ''; Q.ve(); $('ruot').scrollTop = 0; }, lui: () => { S.ai = S.form = ''; Q.ve(); $('ruot').scrollTop = S.cuon || 0; },
    loc: b => { S.loc = b.dataset.n; S.het = MOI; Q.ve(); }, them: () => { S.het = (S.het || MOI) + MOI; $('dsNg').innerHTML = danhSach(); },
    qua: b => { const g = Number($('fg').value); if (!(g >= 1 && g <= 500)) return bao('Nhập số Vàng từ 1 đến 500.'); lam({ a: 'qua', c: S.ai, g, x: $('fx').value }, 'Đã gửi quà. Vàng vào ví khi người này mở sảnh.', b); },
    ten: b => { if (!$('fx').value.trim()) return bao('Tên không được trống.'); lam({ a: 'ten', c: S.ai, name: $('fx').value }, 'Đã đổi tên.', b); },
    khoa: b => lam({ a: 'khoa', c: S.ai, on: !!b.dataset.on }, b.dataset.on ? 'Đã khóa phần online.' : 'Đã mở khóa.', b)
  });
})();
