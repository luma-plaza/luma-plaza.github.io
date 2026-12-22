/* LUMA POKER — phần thêm sau M1 (học tính năng từ game mẫu, hình và chữ của LUMA):
 * sảnh 5 thẻ dưới đáy, hàng sự kiện (két chip, máy xèng, xếp hạng, nhiệm vụ), cửa hàng (trang trí bằng Vàng, đồ ném bằng chip), xếp hạng tuần,
 * mini-game máy xèng (sảnh + trong bàn), hộp mua vào (tự mua thêm / tự bù), người chia bài nói + tip, bảng "xong nhiệm vụ" trong bàn.
 * Luật tiền nằm trong core/economy.js (đã test). File này chỉ vẽ và gọi. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const ECO = LP_ECO, A = G.api, W = () => A.W(), fmt = A.fmt;
  const S = (n, o) => A.S(n, o);
  const save = () => A.saveW();
  const mmss = ms => { const t = Math.ceil(ms / 1000), h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60; return (h ? h + ':' : '') + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'); };

  // ---------- sảnh: thẻ dưới đáy ----------
  let page = 'Home';
  function go(pg) {
    if (pg === 'Quest') { G.openQuests(); return; }
    page = pg; ['Home', 'Shop', 'Rank', 'Mini'].forEach(p => { $('pg' + p).hidden = p !== pg; }); document.body.classList.toggle('onShop', pg === 'Shop');
    document.querySelectorAll('#ltabs button').forEach(b => b.classList.toggle('on', b.dataset.pg === pg));
    if (pg === 'Shop') paintShop(); if (pg === 'Rank') paintRank(); if (pg === 'Mini') paintMini();
    S('tap');
  }
  document.querySelectorAll('#ltabs button').forEach(b => b.onclick = () => go(b.dataset.pg));
  $('lMenu').onclick = e => { e.stopPropagation(); $('lMenuBox').hidden = !$('lMenuBox').hidden; };
  document.addEventListener('click', () => { if ($('lMenuBox')) $('lMenuBox').hidden = true; });

  // ---------- hàng sự kiện ----------
  $('evChest').onclick = () => {
    const before = W().chips;
    const c = ECO.openChest(W(), Date.now());
    if (c == null) { LP.toast('Két chip mở lại sau ' + mmss(ECO.chestLeft(W(), Date.now()))); return; }
    save(); S('coin'); LP.buzz('mid');
    chestFly(c, before);
  };
  // Chip tung ra từ két, bay cong về ô Chip; mỗi chip chạm thì ô Chip rung + kêu; số tăng dần tới khi chip cuối chạm.
  function chestFly(gain, before) {
    const src = $('evChest').querySelector('.evI').getBoundingClientRect(), dst = $('lChips').getBoundingClientRect(), icon = document.querySelector('.purse .chipI').getBoundingClientRect();
    const sx = src.left + src.width / 2, sy = src.top + src.height / 2, dx = icon.left + icon.width / 2, dy = icon.top + icon.height / 2;
    const N = 12, still = LP.ls && false;
    window.__lpChipHold = true; $('lChips').textContent = fmt(before);
    const num = $('lChips'), shown = { v: before };
    let landed = 0;
    const bump = () => { num.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)', color: '#fff3b0' }, { transform: 'scale(1)' }], { duration: 260 }); };
    const tag = document.createElement('b');
    tag.textContent = '+' + fmt(gain);
    tag.style.cssText = 'position:fixed;z-index:1001;left:' + (dst.right + 6) + 'px;top:' + (dst.top - 4) + 'px;font:900 20px/1 inherit;color:#ffe9a3;text-shadow:0 0 12px #f2bb48,0 2px 4px #000;pointer-events:none;opacity:0';
    document.body.append(tag);
    for (let i = 0; i < N; i++) {
      const el = document.createElement('i');
      el.className = 'chipI';
      el.style.cssText = 'position:fixed;z-index:1000;left:' + (sx - 15) + 'px;top:' + (sy - 15) + 'px;width:30px;height:30px;pointer-events:none;background:var(--chipimg) center/contain no-repeat;filter:drop-shadow(0 3px 5px #000a)';
      document.body.append(el);
      const a = (i / N) * 6.283 + Math.random() * .5, r = 36 + Math.random() * 44;
      const bx = Math.cos(a) * r, by = Math.sin(a) * r - 26, tx = dx - sx, ty = dy - sy, delay = 140 + i * 70;
      el.animate([
        { transform: 'translate(0,0) scale(.3) rotate(0)', opacity: 0 },
        { transform: 'translate(' + bx + 'px,' + by + 'px) scale(1.15) rotate(' + (a * 60) + 'deg)', opacity: 1, offset: .28, easing: 'cubic-bezier(.5,0,.9,.4)' },
        { transform: 'translate(' + (tx * .55 + bx * .3) + 'px,' + (ty * .5 + by * .4 - 40) + 'px) scale(1) rotate(300deg)', opacity: 1, offset: .65 },
        { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(.55) rotate(540deg)', opacity: 1 }
      ], { duration: 820, delay, fill: 'both', easing: 'cubic-bezier(.4,.1,.5,1)' }).onfinish = () => {
        el.remove(); landed++;
        shown.v = before + Math.round(gain * landed / N);
        num.textContent = fmt(shown.v); bump(); S('coin');
        if (landed === 1) tag.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 200, fill: 'both' });
        if (landed === N) {
          num.textContent = fmt(before + gain);
          tag.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-16px)' }], { duration: 700, delay: 500, fill: 'both' }).onfinish = () => tag.remove();
          setTimeout(() => { window.__lpChipHold = false; A.paintLobby(); }, 600);
        }
      };
    }
  }
  $('evSlot').onclick = () => openSlot();
  $('evRank').onclick = () => go('Rank');
  $('evQuest').onclick = () => G.openQuests();
  $('evCheck').onclick = () => G.showCheckin(null);
  $('evEvent').onclick = () => { LP.open('events'); A.S && A.S('open'); };
  $('evtX').onclick = () => LP.close('events');
  $('events').addEventListener('click', e => { if (e.target.id === 'events') LP.close('events'); });

  const TIPS = ['Ngồi càng gần nút D (cuối lượt) càng được chơi nhiều bài hơn.', 'Bài yếu ở vị trí đầu: bỏ là khôn.', 'Đừng theo chỉ vì đã bỏ nhiều chip vào pot.',
    'Tố mạnh khi có bài mạnh: để người khác trả tiền cho bạn.', 'Sit & Go: blind tăng dần, đừng ngồi chờ quá lâu.',
    'Đôi nhỏ trước flop: chỉ theo khi rẻ, mong ra bộ ba.', 'Số chip bạn có quyết định bạn được liều đến đâu.', 'Thùng và Sảnh đang chờ thì tính xem pot có đáng không.'];
  let tipI = Math.floor(Math.random() * TIPS.length);
  function nextTip() { const el = $('lTip'); if (!el || $('lobby').hidden) return; el.classList.remove('in'); void el.offsetWidth; el.textContent = TIPS[tipI++ % TIPS.length]; el.classList.add('in'); }

  G.onLobby = function () {
    const w = W(), now = Date.now(), left = ECO.chestLeft(w, now);
    $('evChestT').textContent = left ? mmss(left) : 'Mở!'; $('evChest').classList.toggle('ready', !left);
    const fr = ECO.slotFree(w, A.today()); $('evSlotT').textContent = fr ? fr + ' lượt free' : 'Chơi'; $('evSlot').classList.toggle('ready', fr > 0);
    const lb = ECO.league(w, now); $('evRankT').textContent = '#' + lb.rank + ' · ' + ECO.LEAGUE.tiers[lb.tier];
    { const l = w.login || {}; $('evCheckT').textContent = 'Ngày ' + Math.min(7, l.streak || 1) + '/7'; }
    { const n = window.LumaQuests ? LumaQuests.ready(localStorage, LumaQuests.localDay()) : 0; $('evQuestT').textContent = n ? n + ' chờ nhận' : 'Ở Plaza'; } $('evQuest').classList.toggle('ready', !!G.questReady);
    document.querySelector('#ltabs [data-pg="Quest"]').classList.toggle('dot', !!G.questReady);
    const av = $('lAv'); A.avatarStyle(av, { art: A.heroArt(), name: A.heroName(), ci: 0 }); $('lMyLv').textContent = A.heroLv(); $('lMyLv').dataset.n = A.heroLv();
    { const h = (w.stats && w.stats.hand) || 0, L = A.heroLv(), a = 3 * (L - 1) * (L - 1), b = 3 * L * L; $('lName').textContent = A.heroName(); $('lXp').style.width = Math.round(100 * (h - a) / (b - a)) + '%'; $('lXpT').textContent = `Cấp ${L} · còn ${b - h} ván`; }
    if (!$('lTip').textContent) nextTip();
  };
  setInterval(() => { if (!$('lobby').hidden) { G.onLobby(); } }, 1000);
  setInterval(nextTip, 6000);

  // ---------- cửa hàng: xem game/shop.js (G.paintShop) ----------
  const paintShop = () => G.paintShop && G.paintShop();

  // huy hiệu hạng: huân chương kim loại vẽ bằng SVG, mỗi hạng một bảng màu [sáng, chính, tối, viền tối, mặt men]
  const KIM = [['#ffe0c2', '#d98a4e', '#7a3d16', '#3a1a08', '#4a1d10'], ['#ffffff', '#c3cad6', '#6c7484', '#2b303b', '#232a3a'], ['#fff6d2', '#f0bd4c', '#96621a', '#472a06', '#3f1030'],
    ['#ffffff', '#cfe6ee', '#6f9aac', '#24404c', '#0f3340'], ['#ffffff', '#b6dcff', '#6b7fe0', '#272a6a', '#2a1460']];
  function huanChuong(t) {
    const [s, c, d, v, m] = KIM[t] || KIM[0], tia = [...Array(24)].map((_, i) => { const a = i * Math.PI / 12, r = i % 2 ? 44 : 48; return (50 + r * Math.sin(a)).toFixed(1) + ',' + (50 - r * Math.cos(a)).toFixed(1); }).join(' ');
    const la = k => [0, 1, 2, 3, 4].map(i => `<ellipse cx="50" cy="19.5" rx="2.5" ry="5.4" transform="rotate(${k * (58 + i * 24)} 50 50) rotate(${k * 38} 50 19.5)"/>`).join('');
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs>
      <linearGradient id="hcA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${s}"/><stop offset=".38" stop-color="${c}"/><stop offset=".62" stop-color="${d}"/><stop offset=".82" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient>
      <linearGradient id="hcB" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${s}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient>
      <radialGradient id="hcM" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="${m}"/><stop offset="1" stop-color="#0b0412"/></radialGradient>
      <linearGradient id="hcS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient></defs>
      <polygon points="${tia}" fill="url(#hcA)" stroke="${v}" stroke-width="1" stroke-linejoin="round"/>
      <circle cx="50" cy="50" r="40" fill="url(#hcB)" stroke="${v}" stroke-width=".8"/><circle cx="50" cy="50" r="36.5" fill="url(#hcM)" stroke="${v}" stroke-width="1"/>
      <g fill="url(#hcS)">${la(1)}${la(-1)}</g>
      <path d="M50 27c7 9.500 16.500 13.500 16.500 23 0 5.600-4.200 9-8.600 9-2.500 0-4.500-1-5.900-2.700.3 5 1.900 8.500 5 11.200H43c3.100-2.700 4.700-6.200 5-11.200-1.400 1.700-3.400 2.700-5.900 2.700-4.400 0-8.600-3.400-8.600-9 0-9.500 9.500-13.500 16.500-23z" fill="url(#hcS)" stroke="${v}" stroke-width=".8"/>
      <path d="M22 34a33 33 0 0 1 30-18.500" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-linecap="round"/></svg>`;
  }

  // ---------- xếp hạng tuần: huy hiệu hạng, bục 3 người đầu, danh sách ----------
  function paintRank() {
    const w = W(), now = Date.now(), b = ECO.league(w, now), L = ECO.LEAGUE;
    const per = window.LP_BOT ? LP_BOT.PERSONAS : [{ id: 'tuan' }];
    const end = new Date(b.week + 'T00:00:00').getTime() + 7 * 864e5;
    $('rkTime').textContent = '⏱ ' + mmss(end - now);
    const rs = b.rows.map((r, k) => {
      const rank = k + 1, zone = rank <= L.up ? 'up' : rank > L.size - L.down ? 'down' : '';
      let name = A.esc(A.heroName()), art = A.heroArt();
      if (!r.me) { const p = per[r.seed % per.length]; art = p.id; name = LP_NAMES.make(p.id, ECO.seeded('n' + r.seed)); }
      return { rank, zone, name, art, me: r.me, score: r.score, prize: r.score > 0 ? L.reward(rank) : 0 };
    });
    const row = r => `<div class="rrow ${r.zone}${r.me ? ' me' : ''}"><span class="rk">${r.rank}</span><span class="rav" data-art="${r.art}"></span><span class="rn">${r.name}</span><span class="rs">${fmt(r.score)}</span><span class="rg">${r.prize ? '<i class="chipI"></i>' + fmt(r.prize) : ''}</span></div>`;
    const pod = [rs[1], rs[0], rs[2]].map(r => `<div class="pod p${r.rank}${r.me ? ' me' : ''}"><div class="pav"><span class="rav" data-art="${r.art}"></span>${r.rank === 1 ? '<i class="crown"></i>' : ''}</div>
      <b>${r.name}</b><em>${fmt(r.score)}</em><div class="pstep"><span>${r.rank}</span>${r.prize ? `<small><i class="chipI"></i>${fmt(r.prize)}</small>` : ''}</div></div>`).join('');
    const me = rs[b.rank - 1], nxt = b.rank > 1 ? rs[b.rank - 2] : null;
    const goal = b.rank <= L.up ? 'Đang ở vùng lên hạng, giữ vững!' : nxt ? `Cần thêm ${fmt(Math.max(100, nxt.score - me.score + 100))} chip lãi để lên hạng ${b.rank - 1}` : '';
    $('rankBox').innerHTML = `<div class="rcard"><div class="huan t${b.tier}">${huanChuong(b.tier)}<span>${L.tiers[b.tier]}</span></div><div class="rci"><small>Hạng của bạn</small><b>${b.rank}<i>/${L.size}</i></b><em>${goal}</em></div>
        <div class="rcg"><small>Thưởng</small><b><i class="chipI"></i>${fmt(me.score > 0 ? L.reward(b.rank) : 0)}</b></div></div>
      <div class="podium">${pod}</div>
      <div class="rlegend"><span class="up">▲ Top ${L.up}</span><span>Chip lãi trong tuần</span><span class="down">${L.down} cuối ▼</span></div>
      <div class="rlist glass">${rs.slice(3).map(row).join('')}</div>${b.rank > 3 ? row(me).replace('rrow ', 'rrow pin ') : ''}`;
    $('rankBox').querySelectorAll('.rav').forEach(el => A.avatarStyle(el, { art: el.dataset.art, name: '?', ci: 1 }));
  }

  // ---------- mini-game: thẻ to có tranh ----------
  function paintMini() {
    const w = W(), fs = ECO.slotFree(w, A.today()), fg = ECO.guessFree ? ECO.guessFree(w, A.today()) : 0, art = n => A.ART[n] ? ` style="--art:url(${A.ART[n]})"` : '';
    const card = (id, img, cls, title, sub, free, extra) => `<button class="mbig ${cls}" id="${id}"${art(img)}><span class="mart"></span><span class="mtx"><b>${title}</b><small>${sub}</small></span>
      ${free ? `<span class="mfree">${free} lượt miễn phí</span>` : ''}${extra || '<span class="mgo">CHƠI ›</span>'}</button>`;
    $('miniList').innerHTML = card('mSlot', 'mini-slot', 'slot', 'Máy xèng LUMA', `5 đường · thưởng tới ×${ECO.SLOT.PAY3.luma}`, fs)
      + card('mGuess', 'mini-guess', 'guess', 'Đoán lá LUMA', 'Đen/Đỏ ×1.9 · Át ×13 · Joker ×26', fg);
    $('mSlot').onclick = () => openSlot();
    $('mGuess').onclick = () => G.openGuess && G.openGuess();
  }

  // ---------- máy xèng ----------
  const SL = ECO.SLOT; let bet = +LP.ls.get('lpSlotBet') || SL.bets[0], spinning = false;
  const SYIMG = { J: 'cherry', Q: 'bell', K: 'star', A: 'seven', gem: 'diamond' };
  const syAll = () => Object.values(SYIMG).every(n => A.ART['sy-' + n]);  // đủ bộ mới dùng, tránh lẫn kiểu
  const symHTML = s => SYIMG[s] && syAll() ? `<i class="sy im" style="background-image:url(${A.ART['sy-' + SYIMG[s]]})"></i>` : s === 'chip' ? '<i class="sy chip"></i>' : s === 'gem' ? '<i class="sy gem"></i>' : s === 'luma' ? '<i class="sy luma"></i>' : `<i class="sy cd ${s === 'Q' || s === 'A' ? 'red' : ''}">${s}<em>${s === 'Q' || s === 'A' ? '♥' : '♠'}</em></i>`;
  const rnd = () => SL.SYM[Math.floor(Math.random() * SL.SYM.length)];
  function setReels(g) { document.querySelectorAll('#slReels .reel').forEach((r, c) => { r.innerHTML = '<div class="strip">' + g[c].map(x => `<div class="cell">${symHTML(x)}</div>`).join('') + '</div>'; }); }
  function paintSlot() {
    const fr = ECO.slotFree(W(), A.today());
    $('slBets').innerHTML = SL.bets.map(b => `<button class="${b === bet ? 'on' : ''}" data-b="${b}">${fmt(b)}</button>`).join('');
    $('slBets').querySelectorAll('button').forEach(b => b.onclick = () => { if (spinning) return; bet = +b.dataset.b; LP.ls.set('lpSlotBet', bet); paintSlot(); S('tap'); });
    $('slSpin').innerHTML = fr ? `QUAY MIỄN PHÍ <small>còn ${fr} lượt hôm nay</small>` : `QUAY <small>${fmt(bet)} chip</small>`;
    $('slBal').textContent = fmt(W().chips);
    $('slSpin').classList.toggle('free', fr > 0);
    $('slPay').innerHTML = SL.SYM.slice().reverse().map(s => `<span>${symHTML(s)}<b>×${SL.PAY3[s]}</b>${SL.PAY2[s] ? `<small>2 ô: ×${SL.PAY2[s]}</small>` : ''}</span>`).join('');
  }
  function openSlot() {
    $('slot').hidden = false; $('slWin').textContent = '0'; $('slLines').innerHTML = '';
    setReels([[rnd(), rnd(), rnd()], [rnd(), rnd(), rnd()], [rnd(), rnd(), rnd()]]); paintSlot(); S('open');
  }
  G.closeSlot = function () { if ($('slot').hidden) return; $('slot').hidden = true; if (!$('lobby').hidden) { A.paintLobby(); if (page === 'Mini') paintMini(); } };
  $('slClose').onclick = () => { if (!spinning) G.closeSlot(); };
  $('slSpin').onclick = async () => {
    if (spinning) return;
    const free = ECO.slotFree(W(), A.today()) > 0, r = ECO.spin(W(), A.today(), bet, Math.random, free);
    if (typeof r === 'string') { LP.toast(r); return; }
    save(); spinning = true; $('slLines').innerHTML = ''; $('slWin').textContent = '0'; $('slSpin').disabled = true; S('shuffle');
    const reels = document.querySelectorAll('#slReels .reel');
    reels.forEach((el, c) => {
      const filler = []; for (let k = 0; k < 14 + c * 6; k++) filler.push(rnd());
      const all = r.grid[c].concat(filler); // 3 ô kết quả ở đầu dải; dải trượt xuống cho tới khi chúng vào khung
      el.innerHTML = '<div class="strip">' + all.map(x => `<div class="cell">${symHTML(x)}</div>`).join('') + '</div>';
      const st = el.firstChild, n = all.length; st.style.transform = `translateY(-${(n - 3) * 76}px)`;
      requestAnimationFrame(() => requestAnimationFrame(() => { st.style.transition = `transform ${1 + c * .35}s cubic-bezier(.15,.7,.25,1.04)`; st.style.transform = 'translateY(0)'; }));
      setTimeout(() => S('chip'), (1 + c * .35) * 1000);
    });
    await A.wait(1000 + 2 * 350 + 150);
    setReels(r.grid);
    if (r.win) {
      const Y = [38, 114, 190];
      $('slLines').innerHTML = r.lines.map(l => { const L = SL.LINES[l.k]; return `<polyline points="${L.map(p => (p[0] * 100 + 50) + ',' + Y[p[1]]).join(' ')}"/>`; }).join('');
      r.lines.forEach(l => SL.LINES[l.k].slice(0, l.n).forEach(p => { const cell = document.querySelectorAll('#slReels .reel')[p[0]].querySelectorAll('.cell')[p[1]]; cell.classList.add('hit'); }));
      const big = r.win >= r.bet * 5;
      FX.count($('slWin'), 0, r.win, 700, fmt); S(big ? 'bigwin' : 'win'); LP.buzz(big ? 'heavy' : 'mid');
      if (big) { FX.coins(225, 300, 40); FX.confetti(40); }
    } else S('lose', { gain: .4 });
    spinning = false; $('slSpin').disabled = false; paintSlot();
  };
  $('tSlot').onclick = () => openSlot();
  // chấm đỏ báo còn lượt quay miễn phí (máy xèng hoặc Đoán lá) trên nút Mini-game và nút 3 chấm (#tMore) trong bàn
  function paintFreeDot() {
    if ($('table').hidden) return;
    let n = 0; try { const w = W(), d = A.today(); n = ECO.slotFree(w, d) + (ECO.guessFree ? ECO.guessFree(w, d) : 0); } catch (e) {}
    $('tSlot').classList.toggle('dot', n > 0);
  }
  G.paintFreeDot = paintFreeDot;
  setInterval(paintFreeDot, 1500); setTimeout(paintFreeDot, 300);

  // ---------- hộp mua vào ----------
  let room = null;
  const auto = G.auto = JSON.parse(LP.ls.get('lpAuto') || '{"rebuy":false,"top":false}');
  let onGo = null;
  G.buyIn = function (r, cb) {
    room = r; onGo = cb || null; const w = W(), max = Math.min(r.buyMax, w.chips);
    if (max < r.buyMin) { LP.toast('Cần ít nhất ' + fmt(r.buyMin) + ' chip để vào phòng này.'); return; }
    const step = r.bb * 10, rg = $('biRange');
    rg.min = r.buyMin; rg.max = max; rg.step = step; rg.value = Math.min(max, +LP.ls.get('lpBuy_' + r.id) || max);
    $('biName').textContent = r.name; $('biBlind').innerHTML = '<i class="chipI"></i>' + fmt(r.sb) + '/' + fmt(r.bb);
    $('biMin').textContent = fmt(r.buyMin); $('biMax').textContent = fmt(max); $('biBal').textContent = fmt(w.chips);
    $('biRebuy').checked = auto.rebuy; $('biTop').checked = auto.top;
    upd(); $('buyin').hidden = false; S('open');
  };
  function upd() { const rg = $('biRange'), v = +rg.value; $('biVal').textContent = fmt(v); rg.style.setProperty('--p', ((v - rg.min) / Math.max(1, rg.max - rg.min) * 100) + '%'); }
  $('biRange').oninput = upd;
  $('biMinus').onclick = () => { const rg = $('biRange'); rg.value = Math.max(+rg.min, +rg.value - +rg.step); upd(); S('tap'); };
  $('biPlus').onclick = () => { const rg = $('biRange'); rg.value = Math.min(+rg.max, +rg.value + +rg.step); upd(); S('tap'); };
  $('biClose').onclick = () => { $('buyin').hidden = true; };
  $('biGo').onclick = () => {
    auto.rebuy = $('biRebuy').checked; auto.top = $('biTop').checked; LP.ls.set('lpAuto', JSON.stringify(auto));
    const v = +$('biRange').value; LP.ls.set('lpBuy_' + room.id, v); $('buyin').hidden = true; if (onGo) onGo(v); else A.startSession('cash', room, v);
  };

  // ---------- người chia bài nói + tip ----------
  const LINES = {
    start: ['Chúc cả bàn may mắn!', 'Ván mới, bài mới!', 'Mời quý khách đặt cược.', 'Hôm nay bài đẹp đấy.'],
    win: ['Chúc mừng bạn!', 'Ván đẹp quá!', 'Đánh hay lắm!'], bigwin: ['Ôi, pot lớn quá!', 'Tuyệt vời! Chúc mừng!'],
    allin: ['Căng quá!', 'All-in rồi kìa!', 'Ván này quyết định đây!'], tip: ['Cảm ơn bạn nhiều!', 'Cảm ơn, chúc bạn đỏ bài!', 'Bạn thật hào phóng!']
  };
  let sayT = 0;
  G.say = function (kind, extra, ms) {
    const L = LINES[kind]; if (!L) return; const el = $('dSay'); el.textContent = L[Math.floor(Math.random() * L.length)];
    if (extra) { const d = document.createElement('div'); d.className = 'sub'; d.innerHTML = extra; el.appendChild(d); }
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => el.classList.remove('on'), ms || 2600);
  };
  // Tip: chạm nút → xổ 3 mức 1/2/3 BB ngay dưới nút; mức càng cao hiệu ứng càng lớn, cả bàn đều thấy + phản ứng (Sếp 22/12)
  const tipBox = document.createElement('div'); tipBox.id = 'tipPick'; tipBox.hidden = true; $('dTip').after(tipBox);
  const TIPX = [null, { n: 3, coin: 0, line: 'tip' }, { n: 6, coin: 18, line: 'tip' }, { n: 10, coin: 34, line: 'tip3' }];
  LINES.tip3 = ['Ôi, cảm ơn bạn rất nhiều!', 'Hào phóng quá! Chúc cả bàn đỏ bài!', 'Tuyệt vời! Cảm ơn bạn!'];
  const REACT = ['Hào phóng ghê', 'Chịu chơi đấy', 'Đẹp trai quá', '👏', 'Tip xịn', '🔥'];
  let tipT = 0;
  const tipClose = () => { tipBox.hidden = true; clearTimeout(tipT); };
  function tipOk(m) {
    if (!G.T || G.mode !== 'cash') { LP.toast('Chỉ tip được ở bàn thường.'); return false; }
    const st = G.T.seats[A.HERO].stack - (G.tipQ || 0);
    if (st < G.T.bb * (m + 2)) { LP.toast('Còn ít chip quá, giữ lại chơi nhé.'); return false; }
    return true;
  }
  $('dTip').onclick = e => {
    e.stopPropagation();
    if (!tipBox.hidden) { tipClose(); return; }
    if (!tipOk(1)) return;
    const bb = G.T.bb;
    tipBox.innerHTML = [1, 2, 3].map(m => `<button type="button" class="tp${m}" data-m="${m}"><b>${m}BB</b><small>${fmt(bb * m)}</small></button>`).join('');
    tipBox.hidden = false; S('tap'); clearTimeout(tipT); tipT = setTimeout(tipClose, 5000);
  };
  tipBox.onclick = e => {
    e.stopPropagation(); const b = e.target.closest('button[data-m]'); if (!b) return;
    const m = +b.dataset.m; tipClose(); if (!tipOk(m)) return;
    const amt = G.T.bb * m, x = TIPX[m], hp = G.pos[A.HERO] || [128, 754], dx = 225, dy = 205;
    G.tipQ = (G.tipQ || 0) + amt; S('coin');
    // dealer báo cho cả bàn: lời cảm ơn + mức tip trong bong bóng của cô ấy
    G.say(x.line, `<b>Tip ${m}BB</b><i class="chipI"></i>${fmt(amt)}`, 3000 + m * 500);
    FX.chips(hp[0], hp[1], dx, dy, x.n, '#fbc543', { max: x.n, gap: 70, onLand: (k, n) => { if (k === n - 1) { if (x.coin) FX.coins(dx, dy, x.coin); if (m === 3) { FX.burst(dx, dy, { n: 40, min: 80, max: 260 }); FX.confetti(70); S('win'); } } } });
    for (let k = 0; k < m * 3; k++) setTimeout(() => FX.twinkle(dx + (Math.random() - .5) * 90, dy - 40 + (Math.random() - .5) * 60), 400 + k * 90);
    $('dealer').classList.remove('tipGlow', 'g1', 'g2', 'g3'); void $('dealer').offsetWidth; $('dealer').classList.add('tipGlow', 'g' + m);
    // cả bàn phản ứng
    const bots = G.T.seats.map((p, i) => p && i !== A.HERO && !p.out ? i : -1).filter(i => i >= 0).sort(() => Math.random() - .5);
    bots.slice(0, m === 3 ? 2 : Math.random() < m * .3 ? 1 : 0).forEach((i, k) => setTimeout(() => { if (G.T && G.sayAt) G.sayAt(i, REACT[Math.floor(Math.random() * REACT.length)], false); }, 900 + k * 700));
  };
  document.addEventListener('click', e => { if (!tipBox.hidden && !e.target.closest('#tipPick,#dTip')) tipClose(); });

  go('Home');
})();
