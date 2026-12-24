/* LUMA CARD — xem lại từng nước của 20 ván gần nhất (docs/KE-HOACH-CARD-2.md, Đợt 5).
 * Dữ liệu: lpHist[i].r do banGhi() trong app.js ghi: {b: ghế chia, se: {ghế: [tên, ảnh, chip đầu ván]}, h: {ghế: 2 lá đã thấy}, e: [nước đi]}.
 * Bài úp của người khác không được ghi nên cũng không bao giờ hiện ở đây. AI chấm: x.coach.c = [[mức, câu, gợi ý]…] theo thứ tự lượt của mình.
 */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), A = G.api, K = A.K, fmt = A.fmt, HERO = A.HERO, NHAN = { fold: 'BỎ', check: 'XEM', call: 'THEO', bet: 'CƯỢC', raise: 'TỐ', allin: 'ALL-IN' };
  const la = c => c == null ? '<i class="xlU"></i>' : `<span class="cc${(c & 3) === 1 || (c & 3) === 2 ? ' red' : ''}">${K.name(c).replace('T', '10')}</span>`;
  // trạng thái bàn sau k nước đầu
  function tai(x, k) {
    const r = x.r, T = { st: {}, bet: {}, bo: {}, nhan: {}, pot: 0, board: [], cuoi: null, luot: -1, lat: false }; Object.keys(r.se).forEach(i => { T.st[i] = r.se[i][2]; T.bet[i] = 0; });
    const gom = () => { Object.keys(T.bet).forEach(i => { T.pot += T.bet[i]; T.bet[i] = 0; }); };
    r.e.slice(0, k).forEach(e => {
      T.cuoi = e; const i = e.i;
      if (e.t === 'n') { T.st[i] -= e.a; T.pot += e.a; }
      else if (e.t === 'b') { T.st[i] -= e.a; T.bet[i] += e.a; T.nhan[i] = e.k.toUpperCase(); }
      else if (e.t === 'a') { if (i === HERO) T.luot++; const them = e.k === 'fold' || e.k === 'check' ? 0 : (e.to != null ? e.to - T.bet[i] : e.a || 0); T.st[i] -= them; T.bet[i] += them; if (e.k === 'fold') T.bo[i] = 1; T.nhan[i] = NHAN[e.k]; }
      else if (e.t === 's') { gom(); T.board = e.b; T.nhan = {}; }
      else if (e.t === 'r') { gom(); T.pot -= e.a; T.st[i] += e.a; }
      else if (e.t === 'w') { gom(); T.pot -= e.a; T.lat = true; T.nhan = {}; e.s.forEach(w => { T.st[w] += Math.floor(e.a / e.s.length); T.nhan[w] = '+' + fmt(Math.floor(e.a / e.s.length)); }); }
    });
    return T;
  }
  G.tuaVan = tai;   // cho bài thử
  G.xemLai = function (x) {
    if (!x || !x.r) return; const r = x.r, dau = r.e.filter(e => e.t === 'n' || e.t === 'b').length, n = r.e.length; let k = dau;
    const o = document.createElement('div'); o.id = 'xemLai'; o.className = 'ov'; o.innerHTML = `<div class="obox"><button class="px" id="xlX" aria-label="Đóng"><svg class="li"><use href="#li-x"/></svg></button><h3>Xem lại ván</h3>
      <div class="xlB"><div class="xlG"></div><div class="xlS"></div></div><div class="xlN"></div>
      <div class="xlD"><button type="button" id="xlT" aria-label="Nước trước"><svg viewBox="0 0 24 24"><path d="M15.25 5.5 8.75 12l6.5 6.5"/></svg></button><input type="range" id="xlR" min="${dau}" max="${n}" aria-label="Nước đi"><button type="button" id="xlP" aria-label="Nước sau"><svg viewBox="0 0 24 24"><path d="M8.75 5.5l6.5 6.5-6.5 6.5"/></svg></button></div></div>`;
    $('stage').appendChild(o); const g = o.querySelector('.xlG'), sg = o.querySelector('.xlS'), nh = o.querySelector('.xlN');
    // ghế có người, xếp đều quanh bàn, mình ở dưới cùng
    const ds = Object.keys(r.se).map(Number), n9 = ds.length, cho = {}; ds.sort((a, b) => ((a - HERO + 9) % 9) - ((b - HERO + 9) % 9)).forEach((i, j) => { const a = Math.PI / 2 + j * 2 * Math.PI / n9; cho[i] = [50 + 38 * Math.cos(a), 50 + 40 * Math.sin(a)]; });
    function ve() {
      const T = tai(x, k), e = T.cuoi || {};
      g.innerHTML = `<div class="xlC">${[0, 1, 2, 3, 4].map(j => T.board[j] == null ? '<i class="xlO"></i>' : la(T.board[j])).join('')}</div><div class="xlPot"><small>POT</small><b data-noi18n>${fmt(T.pot + Object.values(T.bet).reduce((a, b) => a + b, 0))}</b></div>`;
      sg.innerHTML = ds.map(i => { const [X, Y] = cho[i], bai = r.h[i] && (i === HERO || T.lat || x.r.lat) ? r.h[i] : null, w = e.t === 'w' && e.s.includes(i);
        return `<div class="xlW${T.bo[i] ? ' bo' : ''}${e.i === i ? ' nay' : ''}${w ? ' an' : ''}" style="left:${X}%;top:${Y}%"><div class="av" data-i="${i}"></div><div class="xlL">${bai ? bai.map(c => la(c)).join('') : T.bo[i] ? '' : la(null) + la(null)}</div><b data-noi18n>${A.esc(r.se[i][0])}</b><small data-noi18n>${fmt(T.st[i])}</small>${T.nhan[i] ? `<em>${T.nhan[i]}${T.bet[i] ? ' ' + fmt(T.bet[i]) : ''}</em>` : ''}</div>`; }).join('');
      sg.querySelectorAll('.av').forEach(el => { const s = r.se[el.dataset.i]; A.avatarStyle(el, { art: s[1], name: s[0], ci: 1 }); });
      const ch = e.t === 'a' && e.i === HERO && x.coach && x.coach.c && x.coach.c.length === r.e.filter(q => q.t === 'a' && q.i === HERO).length && x.coach.c[T.luot], muc = ch && { tot: 'Đúng', duoc: 'Tạm được', sai: 'Lỗi lớn' }[ch[0]];
      nh.className = 'xlN' + (ch ? ' m-' + ch[0] : ''); nh.innerHTML = ch ? `<b>${muc || 'Tạm được'}</b><p>${A.esc(ch[1])}</p><p>${A.esc(ch[2])}</p>` : e.t === 's' ? `<b>${['', '', '', 'Flop', 'Turn', 'River'][e.b.length]}</b>` : '';
      o.querySelector('#xlR').value = k; o.querySelector('#xlT').disabled = k <= dau; o.querySelector('#xlP').disabled = k >= n;
    }
    const di = v => { k = Math.max(dau, Math.min(n, v)); ve(); };
    o.querySelector('#xlT').onclick = () => { A.S('tap'); di(k - 1); }; o.querySelector('#xlP').onclick = () => { A.S(r.e[k] && r.e[k].t === 's' ? 'flip' : 'chip'); di(k + 1); };
    o.querySelector('#xlR').oninput = e => di(+e.target.value); o.querySelector('#xlX').onclick = () => { o.remove(); A.S('tap'); }; ve(); A.S('open');
  };
})();
