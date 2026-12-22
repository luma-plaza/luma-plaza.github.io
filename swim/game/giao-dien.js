/* LUMA SWIM — màn chờ, tạm dừng, hết ván, nhiệm vụ, tập luyện, biển báo. Luật ở core/swim.js; sơ đồ các tệp ở đầu swim.js. */
import { S, $, R, fmt, save, readWallet, setPref, lsSet, unlock, musicSet, prefs, calm, todayIso, persist, Snd, buzz } from 'swim/chung';
import { stage, bo } from 'swim/canh';
import { views } from 'swim/vat';
import { GFX_POS, applyGfx, GFX_NAME, tProps, deckProps } from 'swim/duong';
import { owned, pickId, powerOf, FISH_COL, K_PICK, paintFish } from 'swim/ca';

const hearts = $('hearts');
function paintHearts() {
  const n = S.g ? S.g.hearts : R.HEARTS; let h = '';
  for (let i = 0; i < R.HEARTS; i++) h += '<svg class="' + (i < n ? '' : 'lost') + '"><use href="#i-heart"/></svg>';
  hearts.innerHTML = h;
}
function updateHud() {
  const sc = S.g ? R.score(S.g) : 0, nt = R.nextTier(sc), prev = R.REWARD_TIERS.filter(t => t.score <= sc).pop();
  $('meters').textContent = fmt(sc); $('pearls').textContent = S.g ? S.g.pearls : 0;
  const from = prev ? prev.score : 0;
  $('tierBar').style.width = nt ? Math.min(100, (sc - from) / (nt.score - from) * 100) + '%' : '100%';
  $('tierNote').textContent = nt ? 'Mốc ' + fmt(nt.score) + ' m → ' + nt.gold + ' Vàng' : 'Đã đạt mốc cao nhất';
  $('goldToday').textContent = 'Vàng ngày ' + save.goldToday + '/' + R.DAILY_GOLD_CAP;
  $('goldNum').textContent = fmt(readWallet().gold);
}
/* lúc chơi chỉ còn tim, mét, ngọc, nút dừng; mốc Vàng và mục tiêu chỉ hiện một lát khi vừa thay đổi */
const henTat = {};
function hien(sel, ms) { const el = document.querySelector(sel); if (!el) return; el.classList.add('hien'); clearTimeout(henTat[sel]); henTat[sel] = setTimeout(() => el.classList.remove('hien'), ms || 3200); }
function toast(t) { const el = $('toast'); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => el.hidden = true, 1700); }
function overlay(html) {
  const gl = $('goals'); if (gl) gl.style.visibility = html ? 'hidden' : 'visible';
  stage.classList.toggle('menuOn', !!html && (S.mode === 'ready' || S.mode === 'over'));       // đang ở menu: ẩn thanh tim/mét/mốc phía sau cho đỡ rối
  stage.classList.toggle('choi', !html); stage.classList.toggle('cho', !!html && html.includes('rdySwim'));
  const o = $('overlay'); o.hidden = !html; o.innerHTML = html ? '<div>' + html + '</div>' : '';
  o.querySelectorAll('.sets input[type=range]').forEach(i => { i.oninput = () => { setPref(i.dataset.k, i.dataset.k === 'gfx' ? GFX_POS[+i.value] : +i.value); if (i.dataset.k === 'gfx') { if (!+i.value) lsSet('lpSwimGfxAuto', null); LumaGfx.refresh(); applyGfx(); } const em = o.querySelector('em[data-v="' + i.dataset.k + '"]'); if (em) { const v = +i.value; em.textContent = i.dataset.k === 'gfx' ? GFX_NAME[v | 0] : i.dataset.k === 'svol' ? Math.round(v * 100) + '%' : v < .95 ? 'Chậm' : v > 1.05 ? 'Nhạy ×' + String(v).replace('.', ',') : 'Vừa'; } }; });
  o.querySelectorAll('.sets input[type=checkbox]').forEach(i => { i.onchange = () => { setPref(i.dataset.k, i.checked); unlock(); if (i.dataset.k === 'music') musicSet(S.mode === 'play' || S.mode === 'paused', S.mode !== 'play'); }; });
}
const settingsHtml = () => {
  const p = prefs(), row = (k, label) => '<label>' + label + '<input type="checkbox" data-k="' + k + '"' + (p[k] !== false ? ' checked' : '') + '></label>';
  const rng = (k, label, min, max, step, fmtv, val = p[k]) => '<label class="rng"><span>' + label + '<em data-v="' + k + '">' + fmtv(val) + '</em></span><input type="range" data-k="' + k + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"></label>';
  return '<div class="sets">' + row('music', 'Nhạc nền') + row('sfx', 'Âm thanh') + rng('svol', 'Âm lượng hiệu ứng', 0, 1, .05, v => Math.round(v * 100) + '%') + row('hap', 'Rung') + rng('gfx', 'Đồ họa', 0, 3, 1, v => GFX_NAME[v | 0], GFX_POS.indexOf(p.gfx | 0)) + rng('swipe', 'Độ nhạy vuốt', .6, 1.6, .1, v => v < .95 ? 'Chậm' : v > 1.05 ? 'Nhạy ×' + String(v).replace('.', ',') : 'Vừa') + '<label>Giảm chuyển động<input type="checkbox" data-k="calm"' + (calm() ? ' checked' : '') + '></label></div>';
};
/* màn chờ: chính con cá sẽ bơi đang ở giữa cảnh; vuốt ngang hoặc bấm mũi tên để đổi cá */
const dsCa = () => { const own = owned(); return own.includes('guppy') ? own : ['none'].concat(own); };
function doiCa(d) {
  const ids = dsCa(); if (ids.length < 2) return; const i = (Math.max(0, ids.indexOf(pickId())) + d + ids.length) % ids.length;
  lsSet(K_PICK, ids[i]); S.doiCa = {t: 0, d}; Snd('lane'); buzz(6); paintFish(); $('caChon').innerHTML = pickerHtml(); noiCa();
}
function noiCa() { document.querySelectorAll('#caChon [data-d]').forEach(b => b.onclick = () => doiCa(+b.dataset.d)); }
function pickerHtml() {
  const ids = dsCa(), cur = pickId(), p = R.PERKS[cur], pw = powerOf(cur), ln = cur === 'none' ? [] : R.perkLines(cur, pw), nhieu = ids.length > 1;
  const nut = (d, t, c) => nhieu ? '<button type="button" class="caNut" data-d="' + d + '" aria-label="' + t + '">' + c + '</button>' : '';
  return '<div class="caTen">' + nut(-1, 'Cá trước', '‹') + '<b>' + (cur === 'none' ? R.PERKS.guppy.name : p.name) + '</b>' + nut(1, 'Cá sau', '›') + '</div>' +
    '<p class="perk">' + (cur === 'none' ? 'Nuôi cá ở Reef để mở kỹ năng' : ln.length ? ln.join(' · ') : p.text) + '</p>' +
    (nhieu ? '<div class="caCham" aria-hidden="true">' + ids.map(id => '<i class="' + (id === cur ? 'on' : '') + '" style="--c:' + (FISH_COL[id] || '#cfe3f2') + '"></i>').join('') + '</div>' : '');
}
{ let v = null; const o = $('overlay');
  o.addEventListener('pointerdown', e => { v = stage.classList.contains('cho') ? {x: e.clientX, y: e.clientY} : null; });
  o.addEventListener('pointerup', e => { if (!v) return; const dx = e.clientX - v.x, dy = e.clientY - v.y; v = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) doiCa(dx < 0 ? 1 : -1); }); }
function showReady() {
  S.mode = 'ready'; musicSet(false); S.chet = 0; stage.classList.remove('chet');
  const row = (arr, f) => arr.map(f).join('<i>·</i>');
  const dist = row(R.REWARD_TIERS, t => '<span>' + fmt(t.score) + ' m <b>+' + t.gold + '</b></span>'), pearl = row(R.PEARL_TIERS, t => '<span>' + t.pearls + ' ngọc <b>+' + t.gold + '</b></span>');
  const cap = R.DAILY_GOLD_CAP, got = Math.min(cap, save.goldToday), pct = Math.round(got / cap * 100);
  overlay('<div class="rdySwim"></div><div id="caChon">' + pickerHtml() + '</div>' +
    '<div class="rdyDay"><div class="rdyDayRow"><span>Vàng hôm nay</span><b>' + got + '<small> / ' + cap + '</small></b></div><div class="rdyBar"><i style="width:' + pct + '%"></i></div>' +
    '<button type="button" class="rdyLink" id="tierTog" aria-expanded="false">Xem mốc thưởng</button>' +
    '<div class="rdyTiers" id="rdyTiers" hidden><div class="rdyTl"><em>Quãng đường</em>' + dist + '</div><div class="rdyTl"><em>Ngọc trai</em>' + pearl + '</div></div></div>' +
    '<button class="btnGold" id="goBtn">BẮT ĐẦU</button>' +
    '<div class="rdyMore"><button type="button" id="dayBtn">' + (R.dailyAvailable(save, todayIso()) ? 'Thử thách ngày' : 'Hôm nay ' + fmt(save.daily.score) + ' m') + '</button><button type="button" id="prBtn">Tập luyện</button><button type="button" id="tutBtn">Hướng dẫn</button></div>' +
    '<p class="rdyStat">' + (save.games ? 'Kỷ lục ' + fmt(save.best) + ' m · ' + fmt(save.games) + ' ván' : 'Kỷ lục ' + fmt(save.best) + ' m') + '</p>');
  $('goBtn').onclick = () => { if (!save.tutor && !save.games) tutStart(); else S.start(); };
  $('tutBtn').onclick = tutStart;
  $('prBtn').onclick = showPractice;
  $('dayBtn').onclick = () => { if (R.dailyAvailable(save, todayIso())) showDailyIntro(); else toast('Hôm nay bạn đã bơi thử thách rồi: ' + fmt(save.daily.score) + ' m. Mai có đường mới!'); };
  $('tierTog').onclick = () => { const t = $('rdyTiers'), open = t.hidden; t.hidden = !open; $('tierTog').setAttribute('aria-expanded', open); $('tierTog').textContent = open ? 'Ẩn mốc thưởng' : 'Xem mốc thưởng'; };
  noiCa();
}
function showPause() {
  S.mode = 'paused'; musicSet(true, true);
  overlay('<h2>Tạm dừng</h2>' + settingsHtml() + '<button class="btnGold" id="goBtn">TIẾP TỤC</button>' + (S.g && S.g.daily ? '' : S.g && S.g.practice ? '<button class="btnGhost" id="endPr">Kết thúc tập luyện</button>' : '<button class="btnGhost" id="reBtn">Chơi lại từ đầu</button>') + '<a class="btnGhost" href="../index.html">Về Plaza</a>');
  $('goBtn').onclick = () => { overlay(''); S.mode = 'play'; S.last = 0; unlock(); musicSet(true); };
  if ($('reBtn')) $('reBtn').onclick = () => LumaConfirm.lose({title: 'Chơi lại từ đầu?', okText: 'CHƠI LẠI'}).then(ok => { if (ok) S.start(); });
  if ($('endPr')) $('endPr').onclick = () => { S.g = null; S.mode = 'ready'; showReady(); };
}
const DEATH_TIP = {
  coral: ['San hô', 'San hô thấp: vuốt lên để NHẢY qua, hoặc đổi làn.'],
  net: ['Lưới', 'Lưới treo cao: vuốt xuống để LẶN qua bên dưới.'],
  rock: ['Đá', 'Đá chắn cả làn: không nhảy được, hãy đổi làn sớm.'],
  jelly: ['Sứa', 'Sứa trôi ngang: nhìn trước làn và đổi làn sớm một nhịp.'],
  shark: ['Cá mập', 'Cá mập lao ngang: thấy vệt đỏ trên làn nào thì rời làn đó ngay.'],
  wall: ['Tường khúc cua', 'Khúc cua: vuốt đúng hướng mũi tên khi vạch sáng tới gần.']
};
function practiceGame(kind) {
  const g = R.newGame(null, pickId(), powerOf(pickId()));
  g.practice = kind; g.hearts = 99;
  g.turns.length = 0; g.segs = [{s0: 0, x: 0, z: 0, h: 0}]; g.obs.length = 0; g.nextZ = 22; g.decks = []; g.rows = [];
  g.pTurn = kind === 'turn'; g.pDeck = kind === 'deck';
  g.noTurns = kind === 'deck'; g.noDecks = kind === 'turn';
  g.nextTurnS = 50; g.nextDeckS = 40; R.gen(g); return g;
}
function showPractice() {
  S.mode = 'ready';
  overlay('<h2>Tập luyện</h2><p class="menuSub">Không mất tim, không Vàng, không tính kỷ lục. Tập thoải mái.</p>' +
    '<button class="btnGold" data-p="free">Bơi tự do</button><button class="btnGhost" data-p="turn">Tập khúc cua</button><button class="btnGhost" data-p="deck">Tập cầu tầng 2</button><button class="btnGhost" id="backBtn">Quay lại</button>');
  document.querySelectorAll('[data-p]').forEach(b => b.onclick = () => S.start({practice: b.dataset.p}));
  $('backBtn').onclick = showReady;
}
function showDailyIntro() {
  S.mode = 'ready';
  overlay('<h2>Thử thách ngày</h2><p class="menuSub">Hôm nay mọi người bơi <b>cùng một đường</b>. Chỉ một lượt, dùng cá mặc định để công bằng. Vàng tính theo mốc quãng đường như ván thường (trong trần ' + R.DAILY_GOLD_CAP + '/ngày). Điểm của bạn hiện ở bảng điểm bạn bè.</p>' +
    '<button class="btnGold" id="goBtn">BƠI LUÔN</button><button class="btnGhost" id="backBtn">Quay lại</button>');
  $('goBtn').onclick = () => S.start('daily'); $('backBtn').onclick = showReady;
}
function showOver() {
  S.mode = 'over'; musicSet(true, true); stage.classList.remove('chet');
  const sc = R.score(S.g), record = sc > save.best, prevBest = save.best;
  R.endGame(save, S.g, {combo: run.combo, fish: pickId()}); persist(); updateHud();
  const dt = DEATH_TIP[S.g.lastHit] || ['—', ''], goalsDone = run.goals.filter(o => o.done).length;
  const it = (ic, v, t, ok) => '<div' + (ok ? ' class="ok"' : '') + ' title="' + t + '" aria-label="' + t + ': ' + v + '">' + LpIc(ic) + '<b>' + v + '</b></div>';
  const cap = R.DAILY_GOLD_CAP, got = Math.min(cap, save.goldToday);
  // thanh quãng đường: các mốc Vàng, kỷ lục cũ và chỗ vừa kết thúc
  const nt = R.nextTier(sc), dai = Math.max(sc, prevBest, nt ? nt.score : 0) * 1.03 || 1, pc = v => (v / dai * 100).toFixed(1) + '%';
  const thanh = '<div class="endBar" role="img" aria-label="Quãng đường ván này so với kỷ lục và mốc Vàng"><i style="--w:' + pc(sc) + '"></i>' + R.REWARD_TIERS.filter(t => t.score <= dai).map(t => '<u class="' + (sc >= t.score ? 'ok' : '') + '" style="left:' + pc(t.score) + '"></u>').join('') +
    (prevBest && !record ? '<em style="left:' + pc(prevBest) + '">' + LpIc('trophy') + '</em>' : '') + '<b style="--w:' + pc(sc) + '">' + LpIc('skull') + '</b></div>';
  overlay('<p class="endTag' + (record && sc > 0 ? ' rec' : '') + '">' + (record && sc > 0 ? 'Kỷ lục mới' : S.g.daily ? 'Thử thách ngày' : 'Hết ván') + '</p>' +
    '<div class="endBig"><span id="endSo">' + fmt(calm() ? sc : 0) + '</span><small>m</small></div>' + thanh +
    '<p class="endSub">' + (!record && prevBest ? 'Còn thiếu <b>' + fmt(prevBest - sc) + ' m</b> để phá kỷ lục' : record && prevBest ? 'Cũ ' + fmt(prevBest) + ' m' : '&nbsp;') + '</p>' +
    '<div class="endIcons">' + it('pearl', S.g.pearls, 'Ngọc trai') + it('bolt', '×' + run.combo, 'Ngọc liên tiếp tối đa') + it('near', S.g.near || 0, 'Né sát nút') + it('goal', goalsDone + '/3', 'Mục tiêu', goalsDone === 3) + '</div>' +
    '<p class="endCause">' + LpIc('skull') + dt[0] + '</p>' + (dt[1] ? '<p class="endTip">' + LpIc('bulb') + '<span>' + dt[1] + '</span></p>' : '<div style="height:8px"></div>') +
    '<div class="endGold">' + LpIc('coin') + '<span>Hôm nay <b>' + got + '</b> / ' + cap + '</span></div>' +
    '<button class="btnGold" id="goBtn">CHƠI LẠI</button><div class="rdyMore"><button type="button" id="homeBtn">' + LpIc('home') + ' Về Plaza</button></div>' + (window.LumaGoiY ? LumaGoiY.html('swim') : ''));
  $('homeBtn').onclick = () => LumaScene.go('../index.html');
  $('goBtn').onclick = () => S.start();
  if (!calm()) { const t0 = performance.now(), el = $('endSo'), chay = n => { if (!el.isConnected) return; const k = Math.min(1, (n - t0) / 900); el.textContent = fmt(Math.round(sc * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(chay); }; requestAnimationFrame(chay); }
  if (record && prevBest && sc >= 500 && window.LumaReward) setTimeout(() => { if (S.mode === 'over') LumaReward.show({title: 'Kỷ lục mới', name: fmt(sc) + ' m', tier: 3, art: '<span class="kyLuc">' + LpIc('trophy') + '</span>', ready: d => { d.querySelector('.lkRwH').textContent = 'Chạm để tiếp tục'; }}); }, calm() ? 200 : 1000);
  if (S.g.daily) $('goBtn').textContent = 'VỀ MÀN CHỜ', $('goBtn').onclick = showReady;
}

// banner vùng & hiệu ứng nháy đỏ viền khi mất tim
const zoneBanner = document.createElement('div'); zoneBanner.id = 'zoneBanner'; stage.appendChild(zoneBanner);
const hitVig = document.createElement('div'); hitVig.id = 'hitVignette'; stage.appendChild(hitVig);
S.lastZone = 'reef', S.bienCho = null; let zbTimer = 0;
const ganCua = () => !!S.g && S.mode === 'play' && S.g.turns.some(t => t.s > S.g.dist - 3 && t.s - S.g.dist < 90);      // mũi tên và tường khúc cua đang ở giữa màn
function bienTick() { if (S.bienCho && !ganCua()) { const b = S.bienCho; S.bienCho = null; if (performance.now() - b.t < 7500) showZoneBanner(b.title, b.sub); } }
function showZoneBanner(title, sub) {
  if (!$('tutBar').hidden) return;                                                       // đang học chơi: nhường chỗ cho lời hướng dẫn
  if (ganCua()) { S.bienCho = {title, sub, t: performance.now()}; return; }              // chờ qua góc rồi mới hiện, không đè lên mũi tên
  zoneBanner.innerHTML = '<b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '');
  zoneBanner.classList.remove('on'); void zoneBanner.offsetWidth; zoneBanner.classList.add('on');
  clearTimeout(zbTimer); zbTimer = setTimeout(() => zoneBanner.classList.remove('on'), 1900);
}
/* Mục tiêu nhỏ mỗi ván (chỉ để vui, không có Vàng) + số liệu ván cho màn tổng kết */
const run = {combo: 0, rings: 0, turns: 0, chests: 0, goals: []};
const GOAL_POOL = [
  {k: 'pearls', v: [15, 25, 40], t: n => 'Nhặt ' + n + ' ngọc trai', p: () => S.g ? S.g.pearls : 0},
  {k: 'near', v: [2, 4, 6], t: n => 'Né sát nút ' + n + ' lần', p: () => S.g ? S.g.near || 0 : 0},
  {k: 'combo', v: [5, 8, 12], t: n => 'Ngọc liên tiếp ×' + n, p: () => run.combo},
  {k: 'dist', v: [500, 800, 1200], t: n => 'Bơi ' + fmt(n) + ' m', p: () => S.g ? Math.floor(S.g.dist) : 0},
  {k: 'rings', v: [1, 2, 3], t: n => 'Lấy ' + n + ' vòng tăng tốc', p: () => run.rings},
  {k: 'turns', v: [2, 3, 5], t: n => 'Qua ' + n + ' khúc cua', p: () => run.turns}
];
function newGoals() {
  const pool = GOAL_POOL.slice().sort(() => Math.random() - .5).slice(0, 3);
  run.goals = pool.map((d, i) => ({d, n: d.v[Math.min(2, i)] , done: false}));
  run.goals.sort((a, b) => a.d.k === 'dist' ? 1 : b.d.k === 'dist' ? -1 : 0);
  paintGoals();
}
function paintGoals() {
  const el = $('goals'); if (!el) return;
  el.innerHTML = run.goals.map(o => '<span class="' + (o.done ? 'ok' : '') + '">' + (o.done ? '✓ ' : '') + o.d.t(o.n) + (o.done ? '' : ' <i>' + Math.min(o.n, o.d.p()) + '/' + o.n + '</i>') + '</span>').join('');
}
function checkGoals() {
  let ch = false;
  for (const o of run.goals) { const p = o.d.p(); if (!o.done && p >= o.n) { o.done = true; ch = true; hien('#goals', 3000); Snd('gold'); buzz([12, 30, 12]); toast('Mục tiêu: ' + o.d.t(o.n)); } }
  if (ch || (S.g && S.mode === 'play' && ((S.g.pearls + (S.g.near || 0) + run.combo + run.rings + run.turns) !== checkGoals.sig || (checkGoals.d | 0) !== (S.g.dist / 25 | 0)))) { if (S.g) { checkGoals.sig = S.g.pearls + (S.g.near || 0) + run.combo + run.rings + run.turns; checkGoals.d = S.g.dist / 25 | 0; } paintGoals(); }
}
/* Hướng dẫn nhanh: cảnh thật, chạy chậm, không mất tim; làm đúng mới qua bài */
let tut = null;
const TUT = [
  {title: 'ĐỔI LÀN', text: 'Vuốt TRÁI hoặc PHẢI để tránh đá', need: 2, place: () => put('rock', S.g.lane), ok: (ev, st) => ev.e === 'passed'},
  {title: 'NHẢY', text: 'San hô thấp: vuốt LÊN để nhảy qua', need: 2, place: () => put('coral', S.g.lane), ok: (ev, st) => ev.e === 'passed' && st.did.jump},
  {title: 'LẶN', text: 'Lưới treo cao: vuốt XUỐNG để lặn qua', need: 2, place: () => put('net', S.g.lane), ok: (ev, st) => ev.e === 'passed' && st.did.dive},
  {title: 'KHÚC CUA', text: 'Khi mũi tên hiện, vuốt đúng hướng cua', need: 1, turn: true, ok: ev => ev.e === 'turn'}
];
function put(type, lane) { const o = {z: S.g.dist + 34, lane, type, row: ++S.g.rowId, hit: false}; S.g.obs.push(o); tut.cur = o; tut.did = {}; }
function tutPaint() {
  const bar = $('tutBar'); bar.hidden = !tut; if (!tut) return;
  const d = TUT[tut.i];
  $('tutStep').textContent = 'HƯỚNG DẪN ' + (tut.i + 1) + '/' + TUT.length + (d.need > 1 ? ' · ' + tut.n + '/' + d.need : '');
  $('tutTitle').textContent = d.title; $('tutText').textContent = tut.msg || d.text;
}
function tutSetup() {
  const d = TUT[tut.i]; tut.n = tut.n || 0; tut.msg = '';
  if (d.turn) { S.g.noTurns = false; S.g.nextTurnS = S.g.dist + 60; tut.cur = null; } else d.place();
  tutPaint();
}
function tutStart() {
  stopTut(); S.g = R.newGame(null, pickId(), powerOf(pickId())); S.g.tut = true; S.g.noTurns = true; S.g.noDecks = true; S.g.obs.length = 0; S.g.nextZ = 1e9; S.g.speedK = .55; S.g.hearts = 9;
  tut = {i: 0, n: 0, did: {}, cur: null, msg: ''};
  S.mode = 'play'; S.last = 0; S.shake = 0; S.blink = 0; overlay(''); $('goals').innerHTML = '';
  for (const v of views.values()) bo(v); views.clear();
  for (const pr of tProps.values()) bo(pr.g); tProps.clear();
  for (const grp of deckProps.values()) bo(grp); deckProps.clear();
  S.lastZone = 'reef'; S.bienCho = null; S.hs = 0; paintHearts(); updateHud(); musicSet(true); unlock(); $('hint').classList.add('off');
  tutSetup();
}
function stopTut() { tut = null; const b = $('tutBar'); if (b) b.hidden = true; }
function tutEvent(ev) {
  if (!tut || !S.g) return;
  if (ev.e === 'jump') tut.did.jump = true; else if (ev.e === 'dive') tut.did.dive = true;
  const d = TUT[tut.i];
  if (ev.e === 'hit' && d.turn) return;                      // đâm tường do lỡ cua: đã xử lý ở sự kiện turnfail
  if (ev.e === 'hit' || ev.e === 'turnfail') {
    tut.msg = ev.e === 'turnfail' ? 'Chưa kịp cua — thử lại nhé' : 'Chưa được — thử lại nhé'; S.g.hearts = 9; paintHearts(); tutPaint();
    if (ev.e === 'turnfail') { S.g.noTurns = false; S.g.nextTurnS = S.g.dist + 60; } else { S.g.obs = S.g.obs.filter(o => o !== tut.cur); d.place(); }
    return;
  }
  if (d.ok(ev, tut)) {
    tut.n++; Snd('gold'); buzz([10, 24, 10]);
    if (tut.n >= d.need) { tut.i++; tut.n = 0; if (tut.i >= TUT.length) { tutDone(); return; } toast('Bài ' + tut.i + ' xong!'); }
    else toast('Tốt lắm!');
    S.g.noTurns = true; tut.msg = ''; tutSetup();
  } else if (ev.e === 'passed') { tut.msg = 'Chưa đúng cách — làm theo hướng dẫn nhé'; d.place(); tutPaint(); }
}
function tutTick() {
  if (!tut || !S.g) return;
  const d = TUT[tut.i];
  if (tut.cur && !tut.cur.hit && tut.cur.z < S.g.dist - .5) { const o = tut.cur; tut.cur = null; tutEvent({e: 'passed'}); }
  if (S.g && S.g.hearts < 9) { S.g.hearts = 9; paintHearts(); }
}

function tutDone() {
  save.tutor = 1; persist(); stopTut(); S.g = null; S.mode = 'ready'; Snd('level'); buzz([20, 40, 20]);
  toast('Hoàn thành hướng dẫn! Giỏi lắm'); showReady();
}
$('tutSkip').onclick = () => { if (save.tutor !== 1) { save.tutor = 2; persist(); } stopTut(); S.g = null; S.mode = 'ready'; showReady(); };
const cue = document.createElement('div'); cue.id = 'turnCue'; stage.appendChild(cue);
function turnCue(dist) {
  const t = S.g && S.mode === 'play' ? R.turnAhead(S.g, 60) : null;
  const on = !!t && t.s - dist < 58, hot = on && dist >= t.s - R.turnWindow(S.g), key = on ? ((t.fork ? 'F' : t.dir) + ':' + (hot ? 1 : 0)) : '';
  if (cue.dataset.k === key) return; cue.dataset.k = key;
  cue.className = on ? (hot ? 'on hot' : 'on') : '';
  if (on) zoneBanner.classList.remove('on');                    // mũi tên khúc cua hiện thì biển tên vùng nhường chỗ
  if (on) cue.classList.toggle('nga', !!t.fork), cue.innerHTML = t.fork ? '<b>‹‹</b><span>HANG NGỌC · HẢI LƯU</span><b>››</b>' : (t.dir < 0 ? '<b>‹‹</b><span>VUỐT TRÁI</span>' : '<span>VUỐT PHẢI</span><b>››</b>');
}

export { hien, showPause, stopTut, practiceGame, overlay, run, newGoals, paintGoals, paintHearts, updateHud, showReady, tut, tutEvent, showZoneBanner,
  hitVig, toast, showOver, tutTick, turnCue, bienTick, checkGoals };
