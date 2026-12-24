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
  Q.man.game = () => {
    const chon = `<div class="chon">${[['', 'Thời gian chơi'], ['rank', 'Rank Card']].map(([k, t]) => `<button type="button" data-v="xemG" data-n="${k}" aria-pressed="${k === (S.xemG || '')}">${t}</button>`).join('')}</div>`;
    if (S.xemG === 'rank') return chon + Q.rank();
    const D = Q.D, ds = D.ngay.filter(x => (Date.parse(D.nay) - Date.parse(x.d)) / 864e5 < S.ky), g = GAME.map(k => { const u = new Set(); let ms = 0; ds.forEach(x => { const y = x.g[k]; if (y) { ms += y.ms; y.u.forEach(c => u.add(c)); } }); return { k, n: u.size, ms }; }).sort((a, b) => b.ms - a.ms), tong = g.reduce((a, x) => a + x.ms, 0);
    return chon + `<div class="chon">${[[1, 'Hôm nay'], [7, '7 ngày'], [14, '14 ngày']].map(([n, t]) => `<button type="button" data-v="ky" data-n="${n}" aria-pressed="${n === S.ky}">${t}</button>`).join('')}</div>
      <div class="gm dau"><span>Game</span><span>Người chơi</span><span>Thời gian</span></div>${g.map(x => `<div class="gm"><b>${TEN[x.k]}</b><span>${so(x.n)}</span><span>${phut(x.ms)}</span><i style="--t:${tong ? x.ms / tong * 100 : 0}%"></i></div>`).join('')}
      <p class="phu">Thanh vàng: phần của game trong tổng thời gian chơi.</p>
      <h2>Thời gian chơi mỗi ngày</h2>${theoNgay()}
      <h2>Từng ngày</h2><table><thead><tr><th>Ngày</th><th>Người vào</th><th>Mới</th><th>Thời gian</th></tr></thead><tbody>${D.ngay.map(x => `<tr><td>${dm(x.d)}</td><td>${Object.keys(x.u).length}</td><td>${x.n}</td><td>${phut(choi(x))}</td></tr>`).join('')}</tbody></table>
      <p class="phu">Thời gian chơi không tính lúc đứng ở sảnh.</p>`;
  };
  Q.nut.xemG = b => { S.xemG = b.dataset.n; Q.ve(); };
  Q.nut.ky = b => { S.ky = +b.dataset.n; Q.ve(); };
})();
