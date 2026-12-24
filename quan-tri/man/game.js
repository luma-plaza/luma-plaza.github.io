/* Mục Game: người và thời gian theo từng game, từng ngày */
(function () {
  'use strict';
  const Q = window.QT, { S, TEN, GAME, phut, dm } = Q;
  Q.man.game = () => {
    const D = Q.D, ds = D.ngay.filter(x => (Date.parse(D.nay) - Date.parse(x.d)) / 864e5 < S.ky), g = GAME.map(k => { const u = new Set(); let ms = 0; ds.forEach(x => { const y = x.g[k]; if (y) { ms += y.ms; y.u.forEach(c => u.add(c)); } }); return { k, n: u.size, ms }; }).sort((a, b) => b.ms - a.ms);
    return `<div class="chon">${[[1, 'Hôm nay'], [7, '7 ngày'], [14, '14 ngày']].map(([n, t]) => `<button type="button" data-v="ky" data-n="${n}" aria-pressed="${n === S.ky}">${t}</button>`).join('')}</div>
      <table><thead><tr><th>Game</th><th>Người chơi</th><th>Thời gian</th></tr></thead><tbody>${g.map(x => `<tr><td>${TEN[x.k]}</td><td>${x.n}</td><td>${phut(x.ms)}</td></tr>`).join('')}</tbody></table>
      <h2>Từng ngày</h2><table><thead><tr><th>Ngày</th><th>Người vào</th><th>Mới</th><th>Thời gian</th></tr></thead><tbody>${D.ngay.map(x => `<tr><td>${dm(x.d)}</td><td>${Object.keys(x.u).length}</td><td>${x.n}</td><td>${phut(GAME.reduce((a, k) => a + (x.g[k] ? x.g[k].ms : 0), 0))}</td></tr>`).join('')}</tbody></table>
      <p class="phu">Thời gian chơi không tính lúc đứng ở sảnh.</p>`;
  };
  Q.nut.ky = b => { S.ky = +b.dataset.n; Q.ve(); };
})();
