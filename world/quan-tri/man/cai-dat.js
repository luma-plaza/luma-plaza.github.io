/* Mục Cài đặt: thông báo, tạm đóng game, nhật ký chỉnh */
(function () {
  'use strict';
  const Q = window.QT, { S, DEV, TEN, GAME, esc, gio, lam, bao, $ } = Q, DUONG = { reef: 'fish' };
  const VIEC = { qua: 'Tặng', ten: 'Đổi tên', khoa: 'Khóa', mokhoa: 'Mở khóa', tb: 'Gửi thông báo', gotb: 'Gỡ thông báo', dong: 'Đóng', mo: 'Mở lại', traloi: 'Trả lời góp ý', hentb: 'Hẹn thông báo', bohen: 'Bỏ hẹn thông báo', tumo: 'Tự mở lại', nhom: 'Tặng nhiều người' };
  Q.man.dat = () => {
    const D = Q.D, b = D.cfg.tb && D.cfg.tb.het > D.now ? D.cfg.tb : null, h = D.cfg.hen, dong = D.cfg.dong;
    return `<h2>Thông báo</h2>${S.form === 'tb' ? `<label>Lời nhắn, mỗi người thấy một lần ở sảnh<textarea id="fx" maxlength="200"></textarea></label><div class="chon" id="fn">${[1, 3, 7].map(n => `<button type="button" data-v="ngay" data-n="${n}" aria-pressed="${n === 1}">${n} ngày</button>`).join('')}</div>${Q.oGio('Giờ bắt đầu, giờ Việt Nam (bỏ trống: gửi ngay)')}<button type="button" class="chinh" data-v="guitb">Gửi tới mọi người</button><button type="button" data-v="huy">Thôi</button>`
      : b ? `${Q.dai('tb', b.x, 'tin', 160)}<p class="phu">Hiện đến ${gio(b.het)}</p><div class="viec"><button type="button" data-v="form" data-f="tb">Gửi tin khác</button><button type="button" data-v="gotb">Gỡ</button></div>` : '<p class="phu">Chưa có thông báo nào đang hiện.</p><div class="viec"><button type="button" data-v="form" data-f="tb">Viết thông báo</button></div>'}${h && S.form !== 'tb' ? `${Q.dai('hen', h.x, 'tin', 160)}<p class="phu">Hẹn gửi lúc ${gio(h.tu)}, hiện đến ${gio(h.het)}. Tin này thay tin đang hiện.</p><div class="viec"><button type="button" data-v="bohen">Bỏ hẹn</button></div>` : ''}
      <h2 id="mGame">Mở và đóng game</h2><p class="phu">Ván đang chơi không bị cắt, lần mở sau mới bị chặn.</p>${GAME.map(g => S.form === 'dong:' + g ? `<label>Lý do đóng ${TEN[g]} (không bắt buộc)<input id="fx" maxlength="120"></label>${Q.oGio('Tự mở lại lúc, giờ Việt Nam (bỏ trống: đến khi bấm Mở lại)')}<button type="button" class="chinh" data-v="dong" data-g="${g}">Đóng ${TEN[g]}</button><button type="button" data-v="huy">Thôi</button>`
        : `<div class="hang">${Q.anhG(g)}<span><b>${TEN[g]}</b><small${dong[g] ? ' class="canh"' : ''}>${dong[g] ? 'Đang đóng' + (dong[g].x ? ': ' + esc(dong[g].x) : '') + (dong[g].mo ? '. Tự mở lúc ' + gio(dong[g].mo) : '') : 'Đang mở'}</small></span>${dong[g] ? `<button type="button" data-v="thu" data-g="${g}">Mở thử</button><button type="button" data-v="mo" data-g="${g}">Mở lại</button>` : `<button type="button" data-v="form" data-f="dong:${g}">Tạm đóng</button>`}</div>`).join('')}
      <h2>Tải số liệu</h2><p class="phu">Tệp CSV, mở bằng Excel hoặc Google Sheets. Tệp có tên và mã bạn của người chơi, đừng gửi cho người khác.</p><div class="viec"><button type="button" data-v="csv" data-n="nguoi">Người chơi</button><button type="button" data-v="csv" data-n="ngay">14 ngày qua</button></div>
      ${Q.gap('log', 'Nhật ký chỉnh', D.log.map(l => `<div class="hang"><span><b>${VIEC[l.a] || esc(l.a)}</b><small>${esc(/^(dong|mo|tumo)$/.test(l.a) ? String(l.x).replace(/^\w+/, g => TEN[g] || g) : l.x)}</small></span><em>${gio(l.t)}</em></div>`).join('') || '<p class="phu">Chưa chỉnh gì.</p>')}`;
  };
  Object.assign(Q.nut, {
    ngay: b => $('fn').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)),
    guitb: b => { const x = $('fx').value.trim(); if (!x) return bao('Viết lời nhắn trước nhé.'); const tu = Q.docGio(); if (tu !== null) lam({ a: 'tb', x, tu, ngay: +$('fn').querySelector('[aria-pressed=true]').dataset.n }, tu ? 'Đã hẹn giờ gửi.' : 'Đã gửi thông báo.', b); },
    gotb: b => lam({ a: 'tb', x: '' }, 'Đã gỡ thông báo.', b), bohen: b => lam({ a: 'bohen' }, 'Đã bỏ hẹn.', b), dong: b => { const mo = Q.docGio(); if (mo !== null) lam({ a: 'dong', g: b.dataset.g, x: $('fx').value, mo }, 'Đã đóng ' + TEN[b.dataset.g] + '.', b); }, mo: b => lam({ a: 'dong', g: b.dataset.g, x: null }, 'Đã mở lại ' + TEN[b.dataset.g] + '.', b),
    thu: b => { location.href = '../' + (DUONG[b.dataset.g] || b.dataset.g) + '/index.html?mo=1' + (DEV ? '&srv=dev' : ''); }
  });
})();
