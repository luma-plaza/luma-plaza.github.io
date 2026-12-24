/* Mục Hộp thư: lỗi game tự báo (S.hop 'loi') và góp ý của người chơi (S.hop 'gopy') */
(function () {
  'use strict';
  const Q = window.QT, { S, TEN, esc, gio, truoc, lam } = Q;
  const MAY = { ios: 'iPhone', android: 'Android', pc: 'máy tính' };
  const loi = x => `<article class="gy${x.done ? ' xong' : ''}"><small>${esc(TEN[x.g] || x.g)}, ${x.n} lần trên ${x.u} máy, ${truoc(x.t)}</small><p>${esc(x.msg)}</p><small>${esc(x.src)}${x.ver ? ', ' + esc(x.ver) : ''}, ${Object.keys(x.may).map(m => MAY[m]).join(', ')}${x.lai ? ' <span class="canh">Gặp lại sau khi đã xử lý</span>' : ''}</small><br><button type="button" data-v="loi" data-k="${esc(x.k)}" data-on="${x.done ? '' : 1}">${x.done ? 'Đánh dấu chưa xử lý' : 'Đã xử lý'}</button></article>`;
  const gopy = x => `<article class="gy${x.done ? ' xong' : ''}"><small>${gio(x.t)}${x.contact ? ', ' + esc(x.contact) : ''}${x.ver ? ', ' + esc(x.ver) : ''}</small><p>${esc(x.msg)}</p><button type="button" data-v="gopy" data-k="${esc(x.k)}" data-on="${x.done ? '' : 1}">${x.done ? 'Đánh dấu chưa xử lý' : 'Đã xử lý'}</button></article>`;
  Q.man.hopthu = () => {
    const D = Q.D, L = S.hop === 'loi', ds = L ? D.loi : D.gy, o = L ? loi : gopy, m = ds.filter(x => !x.done), c = ds.filter(x => x.done), dem = a => { const n = a.filter(x => !x.done).length; return n ? ' ' + n : ''; };
    return `<div class="chon">${[['loi', 'Lỗi' + dem(D.loi)], ['gopy', 'Góp ý' + dem(D.gy)]].map(([k, t]) => `<button type="button" data-v="hop" data-n="${k}" aria-pressed="${k === S.hop}">${t}</button>`).join('')}</div>` +
      (m.map(o).join('') || `<p class="trong">${L ? 'Không có lỗi nào chờ xử lý.' : 'Không còn góp ý nào chờ xử lý.'}</p>`) + (c.length ? '<h2>Đã xử lý</h2>' + c.map(o).join('') : '');
  };
  Object.assign(Q.nut, { hop: b => { S.hop = b.dataset.n; Q.ve(); }, loi: b => lam({ a: 'loi', k: b.dataset.k, on: !!b.dataset.on }, 'Đã lưu.', b), gopy: b => lam({ a: 'gopy', k: b.dataset.k, on: !!b.dataset.on }, 'Đã lưu.', b) });
})();
