/* Mục Người chơi: danh sách và hồ sơ một người */
(function () {
  'use strict';
  const Q = window.QT, { S, TEN, GAME, esc, so, phut, truoc, ngay, lam, bao, dm, luiNgay, $ } = Q;
  const dang = p => p.on ? (TEN[p.g] || 'Đang online') + (p.s ? ', ' + p.s : '') : (p.g && TEN[p.g] ? TEN[p.g] + ', ' : '') + truoc(p.seen);
  const MOI = 60, TUAN = 7 * 864e5;                                          // vẽ trước 60 người; S.het: đang vẽ tới bao nhiêu
  const homNay = () => { const x = Q.D.ngay.find(x => x.d === Q.D.nay); return homNay.x === x ? homNay.s : (homNay.x = x, homNay.s = new Set(x ? Object.keys(x.u) : [])); };
  const tongPhut = p => GAME.reduce((a, g) => a + (p.tg[g] || 0), 0);
  // xếp theo gì thì cột phải hiện số đó; '' giữ thứ tự máy chủ (đang online, rồi mới vào gần nhất)
  const XEP = { '': ['Vào gần nhất', null, p => 'cấp ' + (p.lv | 0)], t0: ['Người mới', p => p.cu ? 0 : p.t0, p => p.cu ? 'người cũ' : 'từ ' + Q.gio(p.t0).slice(6)], tg: ['Chơi nhiều', tongPhut, p => phut(tongPhut(p))], gd: ['Nhiều Vàng', p => p.gd || 0, p => so(p.gd) + ' Vàng'], pc: ['Nhiều Chip', p => p.pc || 0, p => so(p.pc) + ' Chip'], lv: ['Cấp cao', p => p.lv | 0, p => 'cấp ' + (p.lv | 0)] };
  const LOC = [['', 'Tất cả', () => true], ['on', 'Online', p => p.on], ['nay', 'Hôm nay', p => homNay().has(p.c)], ['moi', 'Mới 7 ngày', p => !p.cu && Q.D.now - p.t0 <= TUAN], ['lau', 'Vắng hơn 7 ngày', p => !p.on && Q.D.now - p.seen > TUAN], ['khoa', 'Đang khóa', p => p.khoa]];
  const tron = x => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().trim();      // tìm không kể hoa thường và dấu
  const hangNguoi = p => `<button type="button" class="hang${p.on ? ' on' : ''}" data-v="ai" data-c="${esc(p.c)}"><span class="anh">${Q.anhN(p)}<i class="cham"></i></span><span><b>${esc(p.name)}</b><small>${esc(dang(p))}</small></span><em>${p.khoa ? '<span class="canh">Đang khóa</span><br>' : ''}${(XEP[S.xep] || XEP[''])[2](p)}</em></button>`;
  function danhSach() {
    const t = tron(S.tim), dung = (LOC.find(x => x[0] === S.loc) || LOC[0])[2], a = Q.D.ng.filter(p => dung(p) && (!t || tron(p.name).includes(t) || tron(p.c).includes(t) || tron(TEN[p.g] || (p.on ? TEN.plaza : '')) === t)), x = (XEP[S.xep] || XEP[''])[1], het = S.het || MOI;
    if (x) a.sort((p, q) => x(q) - x(p));
    return a.slice(0, het).map(hangNguoi).join('') + (a.length > het ? `<button type="button" class="them" data-v="them">Xem thêm (còn ${so(a.length - het)})</button>` : '')
      || `<p class="trong">${t ? 'Không tìm thấy ai.' : 'Không có ai trong nhóm này.'}</p>`;
  }
  // ---- quà cho nhiều người: S.form 'nhom' điền → 'nhom2' xem trước (NH) → gửi từng lượt tới hết ----
  const NHOM = { nay: 'vào hôm nay', '7ng': 'vào 7 ngày qua' }; let NH = null, nhap = { nhom: 'nay', g: '', x: '' };
  const vang = n => `${so(n)} Vàng`;
  const dotQua = ds => ds.map(x => `<p class="phu${x.con ? ' canh' : ''}">${x.con ? 'Đợt quà đang gửi dở' : 'Đợt quà'} (${Q.gio(x.t)}): ${vang(x.g)} mỗi người, đã gửi ${so(x.xong)}/${so(x.n)}${x.bo ? ', ' + so(x.bo) + ' người không nhận được' : ''}</p>${x.con ? `<div class="viec"><button type="button" data-v="guiNhom" data-i="${esc(x.i)}">Gửi tiếp</button></div>` : ''}`).join('');
  function quaNhom() {
    const D = Q.D;
    if (S.form === 'nhom') return `<button type="button" class="lui" data-v="huy">‹ Người chơi</button><p class="to">Quà cho nhiều người</p><div class="chon" id="fn">${Object.keys(NHOM).map(k => `<button type="button" data-v="chonNhom" data-n="${k}" aria-pressed="${k === nhap.nhom}">${k === 'nay' ? 'Vào hôm nay' : 'Vào 7 ngày qua'}</button>`).join('')}</div><label>Số Vàng mỗi người, từ 1 đến 100<input id="fg" type="number" inputmode="numeric" min="1" max="100" value="${esc(nhap.g)}"></label>${Q.mucVang([5, 10, 20, 50, 100])}<label>Lời nhắn (không bắt buộc)<input id="fx" maxlength="120" value="${esc(nhap.x)}"></label><button type="button" class="chinh" data-v="xemNhom">Xem trước</button><p class="phu">Chưa gửi gì ở bước này.</p>${dotQua(D.dot.slice(0, 5))}`;
    if (S.form === 'nhom2' && NH) return `<button type="button" class="lui" data-v="form" data-f="nhom">‹ Sửa lại</button><p class="to">${so(NH.n)} người, tổng ${vang(NH.vang)}</p><p>Mỗi người ${NHOM[NH.nhom]} nhận ${vang(NH.g)}${NH.x ? ', kèm lời nhắn: ' + esc(NH.x) : ', không kèm lời nhắn'}.</p><p class="phu">Danh sách đã chốt lúc xem trước. Vàng vào ví khi từng người mở sảnh. Gửi rồi không lấy lại được.</p><button type="button" class="chinh" data-v="guiNhom" data-i="${esc(NH.i)}">Gửi cho ${so(NH.n)} người</button><button type="button" data-v="huy">Thôi</button>`;
    return dotQua(D.dot.filter(x => x.con));
  }
  Q.man.nguoi = () => {
    const D = Q.D, p = S.ai && D.ng.find(x => x.c === S.ai); if (p) return mot(p); S.ai = '';
    if (!D.ng.length) return '<p class="trong">Chưa có ai trong sổ. Bạn bè đã vào trước đây sẽ hiện ra khi mở lại game.</p>';
    if (S.form === 'nhom' || S.form === 'nhom2' && NH) return quaNhom();
    return quaNhom() + `<div class="dinh"><input class="tim" type="search" placeholder="Tìm tên, mã bạn hoặc game" aria-label="Tìm tên, mã bạn hoặc game" data-go="tim" value="${esc(S.tim)}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
      <div class="chon loc truot">${LOC.map(([k, t, dung]) => [k, t, D.ng.filter(dung).length]).filter(x => x[2] || x[0] === S.loc || !x[0]).map(([k, t, n]) => `<button type="button" data-v="loc" data-n="${k}" aria-pressed="${k === S.loc}">${t}<em>${so(n)}</em></button>`).join('')}</div></div>
      <div class="xep"><label>Xếp theo<select data-go="xep">${Object.keys(XEP).map(k => `<option value="${k}"${k === S.xep ? ' selected' : ''}>${XEP[k][0]}</option>`).join('')}</select></label><button type="button" class="co" data-v="form" data-f="nhom">${Q.net.qua}Tặng quà</button></div><div id="dsNg">${danhSach()}</div>`;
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
    const form = S.form, tg = Object.entries(p.tg).filter(x => TEN[x[0]]).sort((a, b) => b[1] - a[1]);
    const f = form === 'qua' ? '<label>Số Vàng, từ 1 đến 500<input id="fg" type="number" inputmode="numeric" min="1" max="500"></label>' + Q.mucVang([10, 20, 50, 100, 500]) + '<label>Lời nhắn (không bắt buộc)<input id="fx" maxlength="120"></label><button type="button" class="chinh" data-v="qua">Tặng Vàng</button><button type="button" data-v="huy">Thôi</button>'
      : form === 'ten' ? `<label>Tên mới<input id="fx" maxlength="18" value="${esc(p.name)}"></label><button type="button" class="chinh" data-v="ten">Đổi tên</button><button type="button" data-v="huy">Thôi</button>`
      : form === 'khoa' ? '<p>Người này sẽ không kết bạn, nhắn tin, mời bạn hay ngồi bàn Card online được, vẫn chơi một mình bình thường.</p><button type="button" class="chinh" data-v="huy">Không khóa</button><button type="button" data-v="khoa" data-on="1">Khóa phần online</button>'
      : `<div class="viec ba"><button type="button" data-v="form" class="co" data-f="qua">${Q.net.qua}Tặng Vàng</button><button type="button" data-v="form" class="co" data-f="ten">${Q.net.but}Đổi tên</button>${p.khoa ? '<button type="button" class="co" data-v="khoa">' + Q.net.khoa + 'Mở khóa</button>' : '<button type="button" data-v="form" class="co" data-f="khoa">' + Q.net.khoa + 'Khóa online</button>'}</div>`;
    const max = tg.length ? tg[0][1] : 1;
    return `<button type="button" class="lui" data-v="lui">‹ ${Q.MUC[S.tuMuc] || 'Người chơi'}</button><div class="ho">${Q.anhN(p)}<div><p class="to">${esc(p.name)}</p><p class="phu">${esc((p.on ? 'Đang online: ' : 'Lần cuối: ') + dang(p))}${p.khoa ? ' <span class="canh">Đang khóa phần online</span>' : ''}</p></div></div>${f}
      <div class="bon"><p><b>${so(p.gd)}</b>Vàng</p><p><b>${so(p.pc)}</b>Chip</p><p><b>${p.lv | 0}</b>cấp Plaza${p.rk ? ', rank Card ' + esc(p.rk) : ''}</p><p><b>${so(p.ng)} ngày</b>đã vào, từ ${p.cu ? 'trước ' : ''}${ngay(p.t0)}</p></div>${p.q ? `<p class="phu canh">Quà chưa nhận: ${esc(p.q)}</p>` : ''}
      <h2>14 ngày qua</h2>${haiTuan(p.c)}<p class="phu">Thời gian mỗi ngày tính cả lúc đứng ở sảnh.</p>
      <h2>Đã chơi</h2>${tg.map(x => `<div class="hang tt">${Q.anhG(x[0])}<span><b>${TEN[x[0]]}</b><u class="thanh" style="--t:${x[1] / max * 100}%"></u></span><em>${phut(x[1])}</em></div>`).join('') || '<p class="phu">Chưa ghi được phút nào.</p>'}
      <div class="xep"><p class="phu">Mã bạn: ${esc(p.c)}</p><button type="button" data-v="chepMa" data-c="${esc(p.c)}">Chép mã</button></div>`;
  }
  Q.go.tim = o => { S.tim = o.value; S.het = MOI; $('dsNg').innerHTML = danhSach(); };
  Q.go.xep = o => { S.xep = o.value; S.het = MOI; $('dsNg').innerHTML = danhSach(); };
  Object.assign(Q.nut, {
    chepMa: async b => { try { await navigator.clipboard.writeText(b.dataset.c); bao('Đã chép mã bạn.'); } catch (e) { bao('Máy không cho chép, giữ vào mã để chép nhé.'); } },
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
    ai: b => { S.cuon = $('ruot').scrollTop; S.tuMuc = S.muc; S.muc = 'nguoi'; S.ai = b.dataset.c; S.form = ''; Q.ve(); $('ruot').scrollTop = 0; }, lui: () => { S.ai = S.form = ''; S.muc = S.tuMuc || 'nguoi'; Q.ve(); $('ruot').scrollTop = S.cuon || 0; },
    loc: b => { S.loc = b.dataset.n; S.het = MOI; Q.ve(); }, them: () => { S.het = (S.het || MOI) + MOI; $('dsNg').innerHTML = danhSach(); },
    qua: b => { const g = Number($('fg').value); if (!(g >= 1 && g <= 500)) return bao('Nhập số Vàng từ 1 đến 500.'); lam({ a: 'qua', c: S.ai, g, x: $('fx').value }, 'Đã gửi quà. Vàng vào ví khi người này mở sảnh.', b); },
    ten: b => { if (!$('fx').value.trim()) return bao('Tên không được trống.'); lam({ a: 'ten', c: S.ai, name: $('fx').value }, 'Đã đổi tên.', b); },
    khoa: b => lam({ a: 'khoa', c: S.ai, on: !!b.dataset.on }, b.dataset.on ? 'Đã khóa phần online.' : 'Đã mở khóa.', b)
  });
})();
