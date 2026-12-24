/* Mục Hộp thư: lỗi game tự báo (S.hop 'loi') và góp ý của người chơi (S.hop 'gopy') */
(function () {
  'use strict';
  const Q = window.QT, { S, TEN, esc, so, gio, truoc, lam, bao, $ } = Q;
  const MAY = { ios: 'iPhone', android: 'Android', pc: 'máy tính' };
  const cho = src => String(src || '').replace(/^\w+:\/\/[^/]+/, '').replace(/^\//, '').replace(/\?[^:]*/, '').replace(/:(\d+)(:\d+)?$/, ', dòng $1');      // bỏ máy chủ và ?v=
  const loi = x => `<article class="gy loi${x.done ? ' xong' : ''}"><div class="dong">${Q.anhG(x.g)}<b>${esc(TEN[x.g] || x.g)}</b><span>${truoc(x.t)}</span></div>${x.lai ? '<p class="lai">Gặp lại sau khi đã xử lý</p>' : ''}${Q.dai('loi:' + x.k, x.msg, 'cau', 130)}
    <small>${so(x.n)} lần trên ${so(x.u)} máy: ${Object.keys(x.may).map(m => esc(MAY[m] || m) + ' ' + so(x.may[m])).join(', ')}</small><small>${esc(cho(x.src))}${x.ver ? ' (' + esc(x.ver) + ')' : ''}</small><button type="button" data-v="loi" data-k="${esc(x.k)}" data-on="${x.done ? '' : 1}">${x.done ? 'Đánh dấu chưa xử lý' : 'Đã xử lý'}</button></article>`;
  const tl = x => (x.tl || []).map(r => `<p class="tl"><small>Đã trả lời ${gio(r.t)}${r.g ? ', kèm ' + so(r.g) + ' Vàng' : ''}</small>${esc(r.x)}</p>`).join('');
  const viet = x => S.form === 'tl:' + x.k ? `<label>Trả lời ${esc(x.name)}, hiện ở sảnh khi người này mở game<textarea id="fx" maxlength="500"></textarea></label><label>Vàng kèm theo, tối đa 500 (không bắt buộc)<input id="fg" type="number" inputmode="numeric" min="0" max="500"></label><button type="button" class="chinh" data-v="traloi" data-k="${esc(x.k)}">Gửi trả lời</button><button type="button" data-v="huy">Thôi</button>` : '';
  const gopy = x => `<article class="gy${x.done ? ' xong' : ''}"><small>${gio(x.t)}${x.c ? ', ' + esc(x.name) : ''}${x.contact ? ', ' + esc(x.contact) : ''}${x.ver ? ', ' + esc(x.ver) : ''}</small>${Q.dai('gy:' + x.k, x.msg, 'tin', 260)}${tl(x)}${viet(x) || `<div class="viec">${x.c ? `<button type="button" data-v="form" data-f="tl:${esc(x.k)}">${x.tl ? 'Trả lời thêm' : 'Trả lời'}</button>` : ''}<button type="button" data-v="gopy" data-k="${esc(x.k)}" data-on="${x.done ? '' : 1}">${x.done ? 'Đánh dấu chưa xử lý' : 'Đã xử lý'}</button></div>${x.c ? '' : '<p class="phu">Không kèm mã người chơi nên không trả lời được ở đây.</p>'}`}</article>`;
  Q.man.hopthu = () => {
    const D = Q.D, L = S.hop === 'loi', ds = L ? D.loi : D.gy, o = L ? loi : gopy, m = ds.filter(x => !x.done), c = ds.filter(x => x.done), dem = a => { const n = a.filter(x => !x.done).length; return n ? ' ' + n : ''; };
    return `<div class="dinh"><div class="chon tab">${[['loi', 'Lỗi' + dem(D.loi)], ['gopy', 'Góp ý' + dem(D.gy)]].map(([k, t]) => `<button type="button" data-v="hop" data-n="${k}" aria-pressed="${k === S.hop}">${t}</button>`).join('')}</div></div>` +
      (m.map(o).join('') || `<p class="trong">${L ? 'Không có lỗi nào chờ xử lý.' : 'Không còn góp ý nào chờ xử lý.'}</p>`) + (c.length ? Q.gap('xong', `Đã xử lý (${so(c.length)})`, c.map(o).join('')) : '');
  };
  let lan = {};                                                    // mã lần gửi của từng góp ý: bấm lại sau khi rớt mạng vẫn chỉ tới một thư, một lần Vàng
  Object.assign(Q.nut, {
    traloi: async b => { const x = $('fx').value.trim(), g = Math.floor(Number($('fg').value) || 0); if (!x) return bao('Viết câu trả lời trước nhé.'); if (g < 0 || g > 500) return bao('Vàng kèm theo từ 0 đến 500.'); const k = b.dataset.k; lan[k] = lan[k] || Q.ma(); S.xo.xong = true; if (await lam({ a: 'traloi', k, x, g, i: lan[k] }, 'Đã gửi trả lời.', b)) delete lan[k]; },
    hop: b => { S.hop = b.dataset.n; S.form = ''; Q.ve(); $('ruot').scrollTop = 0; }, loi: b => lam({ a: 'loi', k: b.dataset.k, on: !!b.dataset.on }, 'Đã lưu.', b), gopy: b => lam({ a: 'gopy', k: b.dataset.k, on: !!b.dataset.on }, 'Đã lưu.', b) });
})();
