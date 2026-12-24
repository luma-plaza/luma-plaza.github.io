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
  // ---- quà cho nhiều người: S.form 'nhom' điền → 'nhom2' xem trước (NH) → gửi từng lượt tới hết ----
  const NHOM = { nay: 'vào hôm nay', '7ng': 'vào 7 ngày qua' }; let NH = null, nhap = { nhom: 'nay', g: '', x: '' };
  const vang = n => `${so(n)} Vàng`;
  function quaNhom() {
    const D = Q.D;
    if (S.form === 'nhom') return `<button type="button" class="lui" data-v="huy">‹ Người chơi</button><p class="to">Quà cho nhiều người</p><div class="chon" id="fn">${Object.keys(NHOM).map(k => `<button type="button" data-v="chonNhom" data-n="${k}" aria-pressed="${k === nhap.nhom}">${k === 'nay' ? 'Vào hôm nay' : 'Vào 7 ngày qua'}</button>`).join('')}</div><label>Số Vàng mỗi người, từ 1 đến 100<input id="fg" type="number" inputmode="numeric" min="1" max="100" value="${esc(nhap.g)}"></label><label>Lời nhắn (không bắt buộc)<input id="fx" maxlength="120" value="${esc(nhap.x)}"></label><button type="button" class="chinh" data-v="xemNhom">Xem trước</button><p class="phu">Chưa gửi gì ở bước này.</p>`;
    if (S.form === 'nhom2' && NH) return `<button type="button" class="lui" data-v="form" data-f="nhom">‹ Sửa lại</button><p class="to">${so(NH.n)} người, tổng ${vang(NH.vang)}</p><p>Mỗi người ${NHOM[NH.nhom]} nhận ${vang(NH.g)}${NH.x ? ', kèm lời nhắn: ' + esc(NH.x) : ', không kèm lời nhắn'}.</p><p class="phu">Danh sách đã chốt lúc xem trước. Vàng vào ví khi từng người mở sảnh. Gửi rồi không lấy lại được.</p><button type="button" class="chinh" data-v="guiNhom" data-i="${esc(NH.i)}">Gửi cho ${so(NH.n)} người</button><button type="button" data-v="huy">Thôi</button>`;
    return `<div class="viec"><button type="button" data-v="form" data-f="nhom">Tặng quà nhiều người</button></div>${D.dot.filter((x, k) => x.con || !k).map(x => `<p class="phu${x.con ? ' canh' : ''}">${x.con ? 'Đợt quà đang gửi dở' : 'Đợt quà gần nhất'} (${Q.gio(x.t)}): ${vang(x.g)} mỗi người, đã gửi ${so(x.xong)}/${so(x.n)}${x.bo ? ', ' + so(x.bo) + ' người không nhận được' : ''}</p>${x.con ? `<div class="viec"><button type="button" data-v="guiNhom" data-i="${esc(x.i)}">Gửi tiếp</button></div>` : ''}`).join('')}`;
  }
  Q.man.nguoi = () => {
    const D = Q.D, p = S.ai && D.ng.find(x => x.c === S.ai); if (p) return mot(p); S.ai = '';
    if (!D.ng.length) return '<p class="trong">Chưa có ai trong sổ. Bạn bè đã vào trước đây sẽ hiện ra khi mở lại game.</p>';
    if (S.form === 'nhom' || S.form === 'nhom2' && NH) return quaNhom();
    return quaNhom() + `<input class="tim" type="search" placeholder="Tìm theo tên hoặc mã bạn" aria-label="Tìm theo tên hoặc mã bạn" data-go="tim" value="${esc(S.tim)}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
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
    chonNhom: b => { nhap.nhom = b.dataset.n; $('fn').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); },
    xemNhom: b => {
      nhap.g = $('fg').value; nhap.x = $('fx').value; const g = Number(nhap.g); if (!(Number.isInteger(g) && g >= 1 && g <= 100)) return bao('Nhập số Vàng từ 1 đến 100.');
      b.disabled = true; return Q.chay(async () => { const x = nhap.x.trim(), r = await Q.goi({ a: 'xemnhom', nhom: nhap.nhom, g, x }); if (r.err) return bao(r.err); if (!r.n) return bao('Nhóm này chưa có ai.'); NH = Object.assign({ nhom: nhap.nhom, g, x }, r); S.form = 'nhom2'; Q.ve(); $('ruot').scrollTop = 0; }).finally(() => { b.disabled = false; });
    },
    guiNhom: b => {
      b.disabled = true;
      return Q.chay(async () => {
        let r; do { const cu = r && r.con; r = await Q.goi({ a: 'guinhom', i: b.dataset.i }); if (r.err) break; b.textContent = `Đang gửi ${so(r.xong)}/${so(r.n)}`; if (r.con && r.con === cu) { r = { err: 'Còn ' + r.con + ' người chưa gửi được, bấm Gửi tiếp nhé.' }; break; } } while (r.con);
        S.form = ''; if (!r.err) { NH = null; nhap = { nhom: 'nay', g: '', x: '' }; } await Q.lai(); $('ruot').scrollTop = 0; bao(r.err || `Đã gửi quà cho ${so(r.xong)} người.`);
      }).finally(() => { b.disabled = false; });
    },
    ai: b => { S.cuon = $('ruot').scrollTop; S.ai = b.dataset.c; S.form = ''; Q.ve(); $('ruot').scrollTop = 0; }, lui: () => { S.ai = S.form = ''; Q.ve(); $('ruot').scrollTop = S.cuon || 0; },
    loc: b => { S.loc = b.dataset.n; S.het = MOI; Q.ve(); }, them: () => { S.het = (S.het || MOI) + MOI; $('dsNg').innerHTML = danhSach(); },
    qua: b => { const g = Number($('fg').value); if (!(g >= 1 && g <= 500)) return bao('Nhập số Vàng từ 1 đến 500.'); lam({ a: 'qua', c: S.ai, g, x: $('fx').value }, 'Đã gửi quà. Vàng vào ví khi người này mở sảnh.', b); },
    ten: b => { if (!$('fx').value.trim()) return bao('Tên không được trống.'); lam({ a: 'ten', c: S.ai, name: $('fx').value }, 'Đã đổi tên.', b); },
    khoa: b => lam({ a: 'khoa', c: S.ai, on: !!b.dataset.on }, b.dataset.on ? 'Đã khóa phần online.' : 'Đã mở khóa.', b)
  });
})();
