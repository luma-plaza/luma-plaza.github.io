/* LUMA POKER — ném đồ trong bàn.
 * Bấm ảnh người chơi khác: thẻ nhỏ (tên, cấp, chip) + 8 món. Chọn món: trừ chip trong ví theo mức cược bàn (ECO.throwItem, món × BB), món bay từ ghế mình tới ghế đó,
 * vỡ/bung hiệu ứng riêng từng món, người bị ném phản ứng. Bot thỉnh thoảng ném lại (miễn phí, chỉ để vui).
 * Chỉ là hiệu ứng: không ảnh hưởng ván bài. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const A = G.api, ECO = A.ECO, W = () => A.W(), fmt = A.fmt, S = (n, o) => A.S(n, o);
  const HERO = A.HERO, R = (a, b) => a + Math.random() * (b - a);
  const center = i => i === HERO ? [128, 754] : [G.pos[i][0], G.pos[i][1]];

  // hiệu ứng khi chạm: màu hạt, kiểu, tiếng (tệp audio/sfx-nem-*.mp3 làm bằng Stable Audio 3; snd là âm tổng hợp dự phòng khi chưa tải xong)
  const HIT = {
    rose: { c: ['#f65657', '#ffb3c1', '#ffffff'], kind: 'petal', snd: () => { LP.tone(1320, .25, 'sine', .07, 400); LP.tone(1760, .3, 'sine', .05, 300); }, re: ['😊', '🥰', 'Cảm ơn nhé!'] },
    kiss: { c: ['#ff6fa8', '#ffd1e3'], kind: 'heart', snd: () => LP.tone(700, .35, 'sine', .08, 500), re: ['😘', '😳', 'Hihi'] },
    tomato: { c: ['#e5322f', '#ff7a5c', '#7bc043'], kind: 'splat', snd: () => LP.noise(.25, .45, 700), re: ['😤', 'Này!', '😡'] },
    egg: { c: ['#fff6d6', '#ffcc33', '#f3e9c6'], kind: 'splat', snd: () => { LP.tone(900, .05, 'square', .05); LP.noise(.3, .4, 900); }, re: ['🤢', 'Eo ơi!', '😤'] },
    beer: { c: ['#ffc94a', '#fff3cc', '#ffffff'], kind: 'fizz', snd: () => { LP.tone(2400, .18, 'triangle', .06); LP.noise(.4, .2, 3000); }, re: ['🍻', 'Dô!', '😄'] },
    champagne: { c: ['#fde1a8', '#ffffff', '#fbc543'], kind: 'fizz', snd: () => { LP.tone(180, .08, 'square', .1, -60); LP.noise(.6, .3, 5000); }, re: ['🥂', 'Sang quá!', '😎'] },
    bomb: { c: ['#fbc543', '#f65657', '#9c43e5', '#75cb33', '#7ab6f4'], kind: 'boom', snd: () => { LP.noise(.5, .7, 400); LP.tone(90, .4, 'sawtooth', .12, -40); }, re: ['😱', 'Ối!', '🤣'] },
    cake: { c: ['#ffffff', '#ffd1e3', '#fbc543'], kind: 'splat', snd: () => LP.noise(.35, .5, 500), re: ['🎂', '🤣', 'Trời ơi!'] },
  };

  // âm dự phòng: gắn lúc dùng vì G.init thay cả LP.cfg.synth
  const reg = () => { const y = LP.cfg.synth; if (y['nem-bay']) return; Object.keys(HIT).forEach(k => { y['nem-' + k] = HIT[k].snd; }); y['nem-bay'] = () => LP.noise(.18, .12, 2500); };
  // bay + chạm
  function fling(from, to, id) {
    if (G.anNem || G.biIm && G.biIm(from)) return;
    const st = $('stage'), [x0, y0] = center(from), [x1, y1] = center(to);
    const el = document.createElement('img'); el.className = 'thrFly'; el.src = `img/throw-${id}.webp`; el.alt = '';
    st.appendChild(el); reg(); S('nem-bay', { gain: .7 });
    const spin = id === 'rose' || id === 'kiss' ? 20 : 540;
    return FX.fly(el, x0 - 28, y0 - 28, x1 - 28, y1 - 34, { dur: 620, arc: -110, r0: 0, r1: spin * (x1 < x0 ? -1 : 1), s0: .6, s1: 1.15, ease: 'cubic-bezier(.3,.6,.4,1)' })
      .then(() => { impact(el, to, id); });
  }
  function impact(el, to, id) {
    const h = HIT[id] || HIT.tomato, [x, y] = center(to), seat = $('seat' + to);
    S('nem-' + (HIT[id] ? id : 'tomato'));
    if (h.kind === 'splat') {
      el.classList.add('splat'); FX.burst(x, y - 6, { kind: 'conf', n: 26, colors: h.c, min: 60, max: 220, up: 60, g: 520, s0: 4, s1: 8, l0: 500, l1: 900 });
      const sp = document.createElement('i'); sp.className = 'splatMark ' + id; seat.appendChild(sp); setTimeout(() => sp.remove(), 2600);
    } else if (h.kind === 'boom') {
      el.classList.add('pop'); FX.burst(x, y, { kind: 'conf', n: 60, colors: h.c, min: 120, max: 380, up: 120, g: 380, s0: 5, s1: 10, l0: 900, l1: 1600 });
      FX.burst(x, y, { n: 24, colors: ['#fbc543', '#ffffff'], min: 80, max: 260 }); FX.shake();
    } else if (h.kind === 'fizz') {
      el.classList.add('tilt'); for (let k = 0; k < 18; k++) setTimeout(() => FX.burst(x + R(-14, 14), y - 10, { n: 2, colors: h.c, min: 20, max: 70, up: 140, g: -60, s0: 1.5, s1: 3, l0: 600, l1: 1000 }), k * 40);
    } else { // petal, heart: bay lên lấp lánh
      el.classList.add('float'); for (let k = 0; k < 8; k++) setTimeout(() => FX.twinkle(x + R(-26, 26), y + R(-30, 10)), k * 70);
      const hearts = document.createElement('i'); hearts.className = 'thrHearts ' + id; seat.appendChild(hearts); setTimeout(() => hearts.remove(), 1600);
    }
    if (seat) { seat.classList.remove('hitT'); void seat.offsetWidth; seat.classList.add('hitT'); setTimeout(() => seat.classList.remove('hitT'), 600); }
    setTimeout(() => el.remove(), 1300);
    // người bị ném (bot) phản ứng
    if (to !== HERO && G.seatSay && Math.random() < .75) setTimeout(() => { const r = h.re[Math.floor(Math.random() * h.re.length)]; G.seatSay(to, r, [...r].length <= 2); }, 500);
  }

  const tableBB = () => (G.T && G.T.bb) || (G.room && G.room.bb) || 100; // giá ném theo big blind của bàn
  // thẻ người chơi + hàng đồ ném
  const card = document.createElement('div'); card.id = 'thrCard'; card.hidden = true; $('stage').appendChild(card);
  let target = -1;
  function closeCard() { card.hidden = true; target = -1; }
  // tỉ số với người này: các lần trước (người quen, lpRegs) cộng lần đang ngồi
  const tiSo = p => { const g = p.reg || {}, w = (g.w || 0) + (p.thang || 0), l = (g.l || 0) + (p.thua || 0); return w + l ? `<small class="tiSo">Bạn <b data-noi18n>${w}–${l}</b>${g.met ? ` · gặp ${g.met + 1} lần` : ''}</small>` : ''; };
  // tắt chat, tắt đồ ném của riêng một người (nhớ tới khi tắt app)
  const im = G.im = new Set(), khoaIm = p => p.uid || p.name;
  G.imNguoi = p => { im.add(khoaIm(p)); };
  G.biIm = i => { const p = G.people && G.people[i]; return !!p && i !== HERO && im.has(khoaIm(p)); };
  G.openThrow = function (i) {
    const p = G.people[i], t = G.T && G.T.seats[i]; if (!p || !t || i === HERO) return;
    target = i; const w = W(), [x, y] = G.pos[i], bb = tableBB();
    card.innerHTML = `<button class="px" id="thrX" aria-label="Đóng"><svg class="li"><use href="#li-x"/></svg></button>
      <div class="thrTop${LumaDeo.nen(G.deo(i).cd).lop}"${LumaDeo.nen(G.deo(i).cd).kieu}><div class="av" id="thrAv"></div><div><b>${A.esc(p.name)}</b>${LumaDeo.hieu(G.deo(i).tt)}<small>${p.rk ? 'Rank ' + p.rk : ''}</small>${tiSo(p)}<div class="whoW"></div></div></div>
      <div class="whoB"></div>
      <div class="thrHint">Ném đồ <span><small>Ví bạn</small><i class="chipI"></i>${fmt(w.chips)}</span></div>
      <div class="thrGrid">${ECO.THROW.map(it => { const c = ECO.throwCost(it.id, bb); return `<button data-id="${it.id}" aria-label="${it.name}" ${w.chips < c ? 'class="poor"' : ''}><img src="img/throw-${it.id}.webp" alt=""><small><i class="chipI"></i>${fmt(c)}</small></button>`; }).join('')}</div>
      <button type="button" class="thrIm" id="thrIm">${G.biIm(i) ? 'Nghe lại người này' : 'Tắt chat và đồ ném người này'}</button>
      ${G.baoXau && G.mode === 'online' ? '<button type="button" class="thrIm" id="thrXau">Báo xấu</button>' : ''}
      ${G.mode === 'sng' && G.sng && G.sng.started ? '' : '<button class="thrOut" id="thrOut">Mời rời bàn</button>'}`;
    A.avatarStyle($('thrAv'), p); if (p.rk) $('thrAv').insertAdjacentHTML('beforeend', LumaDeo.vong(G.deo(i).fr, p.rk));
    card.style.top = Math.max(70, Math.min(560, y - 120)) + 'px';
    card.classList.toggle('r', x > 225); card.hidden = false; S('open'); if (G.whoCard) G.whoCard(i);
    card.style.top = Math.max(8, Math.min(card.offsetTop, $('stage').clientHeight - card.offsetHeight - 52)) + 'px';   // chừa chỗ cho nút kết bạn hiện sau, thẻ không tràn đáy ở máy thấp
    $('thrX').onclick = e => { e.stopPropagation(); closeCard(); };
    $('thrIm').onclick = e => { e.stopPropagation(); const k = khoaIm(p); im.has(k) ? im.delete(k) : im.add(k); S('tap'); $('thrIm').textContent = G.biIm(i) ? 'Nghe lại người này' : 'Tắt chat và đồ ném người này'; };
    if ($('thrXau')) $('thrXau').onclick = e => { e.stopPropagation(); closeCard(); S('tap'); G.baoXau(i); };
    if ($('thrOut')) $('thrOut').onclick = e => { e.stopPropagation(); const t = target; closeCard(); S('tap'); if (G.botOut) G.botOut(t); };
    card.querySelectorAll('.thrGrid button').forEach(b => b.onclick = e => {
      e.stopPropagation(); const id = b.dataset.id, to = target;
      if (G.mode === 'online' && G.spectate) { LP.toast('Ngồi vào bàn rồi mới ném đồ được.'); return; } // người xem: máy chủ từ chối nên không trừ chip
      const err = ECO.throwItem(W(), id, tableBB(), A.today());
      if (err) { LP.toast(err + ' trong ví để ném.'); return; }
      A.saveW(); closeCard(); S('tap'); fling(HERO, to, id);
      if (G.sendThrow) G.sendThrow(to, id); // online: báo máy chủ để cả bàn thấy
      // thỉnh thoảng bị ném lại (chỉ offline; online người thật tự ném)
      if (G.mode !== 'online' && Math.random() < .3) setTimeout(() => { if (G.T && G.people[to]) fling(to, HERO, ['tomato', 'rose', 'beer', 'kiss', 'egg'][Math.floor(Math.random() * 5)]); }, 1600 + Math.random() * 1200);
    });
  };
  card.addEventListener('click', e => e.stopPropagation());
  document.addEventListener('click', e => { if (!card.hidden && !e.target.closest('.seat')) closeCard(); });
  G.closeThrow = closeCard;

  // ai nghĩ quá lâu: người khác giục, có khi ném đồ (offline do app.js gọi, online theo tin 'heckle' của máy chủ)
  G.heckle = function (from, to, text, item) {
    if (!G.T || $('table').hidden || from === to || !G.people[from]) return;
    if (G.seatSay && text) G.seatSay(from, text);
    if (item && G.people[to]) setTimeout(() => fling(from, to, item), 350);
  };
  // bot ném nhau cho bàn có không khí (hiếm)
  G.botThrow = function () {
    if (!G.T || $('table').hidden || Math.random() > .12) return;
    const alive = G.T.seats.map((s, i) => i).filter(i => i !== HERO && G.people[i] && G.T.seats[i].stack > 0); if (alive.length < 2) return;
    const a = alive[Math.floor(Math.random() * alive.length)]; let b = alive[Math.floor(Math.random() * alive.length)]; if (a === b) return;
    fling(a, b, ['rose', 'tomato', 'beer', 'kiss', 'egg', 'champagne'][Math.floor(Math.random() * 6)]);
  };
})();
