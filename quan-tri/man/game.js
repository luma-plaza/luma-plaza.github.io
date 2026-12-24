/* Mục Game: người và thời gian theo từng game, từng ngày */
(function () {
  'use strict';
  const Q = window.QT, { S, TEN, GAME, phut, so, dm, luiNgay } = Q;
  const choi = x => x ? GAME.reduce((a, k) => a + (x.g[k] ? x.g[k].ms : 0), 0) : 0;
  function theoNgay() {
    const D = Q.D, theo = Object.fromEntries(D.ngay.map(x => [x.d, x]));
    return Q.cot(Array.from({ length: 14 }, (_, i) => {
      const d = luiNgay(D.nay, 13 - i), x = theo[d], u = new Set(x ? GAME.flatMap(k => x.g[k] ? x.g[k].u : []) : []);
      return { nhan: dm(d), v: Math.ceil(choi(x) / 60000), phu: u.size ? so(u.size) + ' người chơi' : 'Không ai chơi' };
    }), { don: 'phút', viet: m => phut(m * 60000) });
  }
  // chạm một game thì mở ra: phút của từng chế độ, tạm đóng hoặc mở lại
  function chiTiet(k, ds) {
    const m = {}, dong = Q.D.cfg.dong[k]; ds.forEach(x => Object.entries((x.m || {})[k] || {}).forEach(([c, ms]) => { m[c] = (m[c] || 0) + ms; }));
    return `<div class="moG">${Object.entries(m).sort((x, y) => (x[0] === 'Màn chờ') - (y[0] === 'Màn chờ') || y[1] - x[1]).map(([c, ms]) => `<div class="gm"><b>${Q.esc(c === 'Màn chờ' ? 'Đứng ở màn chờ' : c)}</b><span>${phut(ms)}</span></div>`).join('') || '<p class="phu">Chưa có số phút từng chế độ.</p>'}<div class="viec">${dong ? `<button type="button" data-v="mo" data-g="${k}">Mở lại game</button>` : `<button type="button" data-v="den" data-m="dat" data-f="dong:${k}">Tạm đóng game</button>`}</div></div>`;
  }
  Q.man.game = () => {
    const X = S.xemG || 'gio', chon = `<div class="dinh"><div class="chon tab">${[['gio', 'Thời gian'], ['vang', 'Vàng, Chip'], ['rank', 'Rank Card']].map(([k, t]) => `<button type="button" data-v="xemG" data-n="${k}" aria-pressed="${k === X}">${t}</button>`).join('')}</div></div>`;
    if (X === 'rank') return chon + Q.rank();
    if (X === 'vang') return chon + Q.vang();
    const D = Q.D, ds = D.ngay.filter(x => (Date.parse(D.nay) - Date.parse(x.d)) / 864e5 < S.ky), g = GAME.map(k => { const u = new Set(); let ms = 0; ds.forEach(x => { const y = x.g[k]; if (y) { ms += y.ms; y.u.forEach(c => u.add(c)); } }); return { k, n: u.size, ms }; }).sort((a, b) => b.ms - a.ms), max = g[0].ms || 1;
    return chon + `<div class="chon">${[[1, 'Hôm nay'], [7, '7 ngày'], [14, '14 ngày']].map(([n, t]) => `<button type="button" data-v="ky" data-n="${n}" aria-pressed="${n === S.ky}">${t}</button>`).join('')}</div>
      ${g.map(x => `<button type="button" class="hang gh tt" data-v="moG" data-n="${x.k}" aria-expanded="${S.moG === x.k}">${Q.anhG(x.k)}<span><b>${TEN[x.k]}</b><small>${so(x.n)} người chơi${D.cfg.dong[x.k] ? ', <span class="canh">đang đóng</span>' : ''}</small><u class="thanh" style="--t:${x.ms / max * 100}%"></u></span><em>${phut(x.ms)}</em></button>${S.moG === x.k ? chiTiet(x.k, ds) : ''}`).join('')}
      <p class="phu">Chạm một game để xem từng chế độ. Không tính lúc đứng ở sảnh.</p>
      <h2>Thời gian chơi mỗi ngày</h2>${theoNgay()}
      ${Q.gap('ngay', 'Bảng từng ngày', `<table><thead><tr><th>Ngày</th><th>Người vào</th><th>Mới</th><th>Thời gian</th></tr></thead><tbody>${D.ngay.map(x => `<tr><td>${dm(x.d)}</td><td>${Object.keys(x.u).length}</td><td>${x.n}</td><td>${phut(choi(x))}</td></tr>`).join('')}</tbody></table>`)}`;
  };
  Q.nut.moG = b => { S.moG = S.moG === b.dataset.n ? '' : b.dataset.n; Q.ve(); };
  Q.nut.xemG = b => { S.xemG = b.dataset.n; S.rk = 0; Q.ve(); Q.$('ruot').scrollTop = 0; };
  Q.nut.ky = b => { S.ky = +b.dataset.n; Q.ve(); };
})();
