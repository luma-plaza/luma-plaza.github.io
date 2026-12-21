/* LUMA POKER — lớp "da" (nâng cấp UI 20/12): thay emoji bằng biểu tượng Codex vẽ, nạp ảnh cảm xúc Lumi, băng rôn tiêu đề.
 * Ảnh nào chưa có thì giữ nguyên emoji/CSS cũ, không vỡ giao diện. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), A = G.api, ART = A.ART;
  const probe = (name, url) => new Promise(res => { const im = new Image(); im.onload = () => { ART[name] = new URL(url, location.href).href; res(true); }; im.onerror = () => res(false); im.src = url; });
  const ICONS = ['shop', 'quest', 'lobby', 'rank', 'mini', 'chest', 'crown', 'scroll', 'gear', 'menu', 'mail', 'cards', 'chat', 'gift', 'calendar', 'profile', 'history'];
  const ic = n => ART['ic-' + n];
  // chế độ xem thử hướng 16+: ?thu=16 (bật) / ?thu=0 (tắt), nhớ trong máy. Thiếu ảnh mới thì lùi về ảnh cũ.
  const q = location.search.match(/[?&]thu=(\d+)/); if (q) LP.ls.set('lpThu16', q[1] === '16' ? '1' : '0');
  // 16+ là MẶC ĐỊNH (Sếp 21/12: "làm lại cho đỡ trẻ con"); chỉ tắt khi đã chọn ?thu=0
  const V16 = LP.ls.get('lpThu16') !== '0', ALIAS16 = { quest: 'scroll' };
  if (V16) document.body.classList.add('v16');
  // bộ biểu tượng người lớn (i6-*) là MẶC ĐỊNH (Sếp chốt 21/12), không phụ thuộc ?thu=16; thiếu ảnh mới lùi về ic-* cũ
  const icProbe = n => probe('ic-' + n, `img/i6-${ALIAS16[n] || n}.webp`).then(ok => ok || probe('ic-' + n, `img/ic-${n}.webp`));
  function put(el, n) { if (!el || !ic(n)) return; el.textContent = ''; el.classList.add('img'); el.style.setProperty('--ic', `url(${ic(n)})`); }

  async function load() {
    await Promise.all(ICONS.map(icProbe).concat(
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24].map(n => probe('emo-' + String(n).padStart(2, '0'), `img/emo-${String(n).padStart(2, '0')}.webp`)),
      [probe('bg-lobby', 'img/bg-lobby.webp'), (V16 ? probe('banner-event', 'img/nu-banner.webp').then(ok => ok || probe('banner-event', 'img/banner-event.webp')) : probe('banner-event', 'img/banner-event.webp')), V16 && probe('nu-host', 'img/nu-host.webp'), V16 && probe('nu-lounge', 'img/nu-lounge.webp'), probe('card-sng', 'img/card-sng.webp'), probe('ribbon', 'img/ribbon.webp'), probe('mini-slot', 'img/mini-slot.webp'), probe('mini-guess', 'img/mini-guess.webp'), probe('slot-bg', 'img/slot-bg.webp'), probe('slot-top', 'img/slot-top.webp'), probe('guess-bg', 'img/guess-bg.webp'), probe('card-joker', 'img/card-joker.webp')].concat(['cherry', 'bell', 'star', 'seven', 'diamond'].map(n => probe('sy-' + n, `img/sy-${n}.webp`)))));
    // thanh 5 thẻ
    const TAB = { Shop: 'shop', Quest: 'quest', Home: 'lobby', Rank: 'rank', Mini: 'mini' };
    document.querySelectorAll('#ltabs button').forEach(b => { const n = TAB[b.dataset.pg], i = b.querySelector('i'); if (ic(n) && i) { i.outerHTML = `<span class="ti" style="background-image:url(${ic(n)})"></span>`; } });
    // hàng sự kiện
    [['evChest', 'chest'], ['evCheck', 'calendar'], ['evEvent', 'gift'], ['evSlot', 'mini'], ['evRank', 'crown'], ['evQuest', 'scroll']].forEach(([id, n]) => { const i = $(id) && $(id).querySelector('.evI'); if (i && ic(n)) { i.classList.add('img'); i.style.backgroundImage = `url(${ic(n)})`; } });
    put($('lSet'), 'gear'); put($('lMenu'), 'menu'); put($('tSet'), 'gear');
    // nút bên trái trong bàn + thẻ hồ sơ
    const PT = { me: 'profile', ach: 'crown', emo: 'chat', hist: 'history', top: 'rank' };
    document.querySelectorAll('#prof .otabs [data-pt]').forEach(b => { const n = PT[b.dataset.pt]; if (ic(n)) { const sm = b.querySelector('small'); b.innerHTML = `<span class="oi" style="background-image:url(${ic(n)})"></span>`; b.appendChild(sm); } });
    if (ART.ribbon) document.documentElement.style.setProperty('--ribbon', `url(${ART.ribbon})`);
    if (ART['emo-01']) document.querySelectorAll('#chatP .ctabs button')[0].innerHTML = `<img src="${ART['emo-01']}" alt="" style="width:26px;height:26px">`;
    if (ic('chat')) document.querySelectorAll('#chatP .ctabs button')[1].innerHTML = `<img src="${ic('chat')}" alt="" style="width:24px;height:24px">`;
    const R = document.documentElement.style;
    if (ART['bg-lobby']) R.setProperty('--lobbyimg', `url(${ART['bg-lobby']})`);
    [['slot-bg', '--slotbg'], ['slot-top', '--slottop'], ['guess-bg', '--guessbg']].forEach(([n, v]) => { if (ART[n]) R.setProperty(v, `url(${ART[n]})`); });
    if (ART['card-sng']) R.setProperty('--sngimg', `url(${ART['card-sng']})`);
    if (ART['emo-01']) R.setProperty('--lumi', `url(${ART['emo-01']})`);
    if (ART['banner-event']) { R.setProperty('--banimg', `url(${ART['banner-event']})`); $('evBan').classList.add('art'); }
    document.querySelectorAll('.pill .pi[data-ic]').forEach(i => { const u = ic(i.dataset.ic); if (u) { i.textContent = ''; i.classList.add('img'); i.style.setProperty('--ic', `url(${u})`); } });
    if (ic('crown')) R.setProperty('--crown', `url(${ic('crown')})`);
    if (ic('cards')) R.setProperty('--cardsimg', `url(${ic('cards')})`);
    if (V16 && ART['nu-host']) { R.setProperty('--nuhost', `url(${ART['nu-host']})`); document.body.classList.add('hasHost'); }
    if (V16 && ART['nu-lounge']) { R.setProperty('--nulounge', `url(${ART['nu-lounge']})`); document.body.classList.add('hasLounge'); }
    document.body.classList.add('skinned');
  }
  // thẻ mini-game có tranh
  const mi = document.querySelector('#ltabs [data-pg="Mini"]');
  mi.addEventListener('click', () => setTimeout(() => {
    [['mSlot', 'mini-slot'], ['mGuess', 'mini-guess']].forEach(([id, n]) => { const el = $(id) && $(id).querySelector('.mimg'); if (el && ART[n]) { el.classList.add('art'); el.style.backgroundImage = `url(${ART[n]})`; } });
  }, 10));
  // cụm nút trong bàn: một nút nhỏ, bấm mới xòe ra (tinh tế, không chiếm chỗ)
  const side = $('tSide');
  $('tMore').onclick = e => { e.stopPropagation(); side.classList.toggle('open'); A.S && A.S('tap'); };
  $('tFan').addEventListener('click', () => side.classList.remove('open'));
  $('table').addEventListener('click', e => { if (!e.target.closest('#tSide')) side.classList.remove('open'); });
  // nút X đóng bảng cảm xúc / thứ hạng bài
  [['chatX', 'chatP'], ['handsX', 'handsP']].forEach(([x, pn]) => { $(x).onclick = e => { e.stopPropagation(); $(pn).classList.remove('on'); A.S && A.S('tap'); }; });
  // băng quà điểm danh
  $('evBan').onclick = () => { A.S && A.S('tap'); G.showCheckin(null); };
  const paintBan = () => { const w = A.W(), l = w.login || {}; $('evBanT').textContent = 'Ngày ' + Math.min(7, (l.streak || 0)) + '/7'; };
  const old = G.onLobby; G.onLobby = function () { if (old) old(); paintBan(); };
  load();
})();
