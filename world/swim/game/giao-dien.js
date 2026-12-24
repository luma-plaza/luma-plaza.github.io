/* LUMA SWIM — màn chờ, tạm dừng, hết ván, nhiệm vụ, tập luyện, biển báo. Luật ở core/swim.js; sơ đồ các tệp ở đầu swim.js. */
import { S, $, R, fmt, save, readWallet, setPref, lsSet, unlock, musicSet, prefs, calm, todayIso, persist, Snd, buzz } from 'swim/chung';
import { stage, bo } from 'swim/canh';
import { views } from 'swim/vat';
import { GFX_POS, applyGfx, GFX_NAME, tProps, deckProps } from 'swim/duong';
import { nhacChuyen, owned, pickId, powerOf, FISH_COL, K_PICK, paintFish } from 'swim/ca';

const hearts = $('hearts');
function paintHearts() {
  if (S.g && S.g.man && S.g.man.san) { const h = '<b class="sanT">' + LpIc('clock') + Math.max(0, Math.ceil(S.g.man.san - S.g.t)) + '</b>'; if (h !== timCu) hearts.innerHTML = timCu = h; return; }
  const n = S.g ? S.g.hearts : R.HEARTS; let h = '';
  for (let i = 0; i < R.HEARTS; i++) h += LpTim(i < n ? '' : 'lost');
  if (h !== timCu) hearts.innerHTML = timCu = h;
}
let timCu = '', scCu = -1, vangCu = '';
const chuCu = {}, ghi = (id, v) => { if (chuCu[id] !== v) { chuCu[id] = v; $(id).textContent = v; } };      // chỉ ghi lên trang khi chữ đổi
const donVi = document.querySelector('.rnMeters small'), ghiDv = t => { if (chuCu.dv !== t) donVi.textContent = chuCu.dv = t; };
function updateHud() {
  const m = S.g && S.g.man; ghiDv(m ? m.san ? 'ĐIỂM' : 'MÉT NỮA' : 'MÉT');
  if (m) { ghi('pearls', S.g.pearls); ghi('meters', fmt(m.san ? S.g.bonus : Math.max(0, Math.ceil(m.L - S.g.dist)))); if (m.san) paintHearts(); scCu = -1; if (S.mode !== 'play') $('goldNum').textContent = fmt(readWallet().gold); return; }
  const sc = S.g ? R.score(S.g) : 0; ghi('pearls', S.g ? S.g.pearls : 0); const vk = save.goldToday + '|' + (S.mode === 'play' ? '' : readWallet().gold); if (sc === scCu && vk === vangCu) return; scCu = sc; vangCu = vk; const nt = R.nextTier(sc), prev = R.prevTier(sc);
  ghi('meters', fmt(sc));
  const from = prev ? prev.score : 0;
  { const w = Math.min(100, (sc - from) / (nt.score - from) * 100 | 0) + '%'; if (chuCu.w !== w) $('tierBar').style.width = chuCu.w = w; }
  ghi('tierNote', 'Mốc ' + fmt(nt.score) + ' m → ' + nt.gold + ' Vàng');
  ghi('goldToday', 'Vàng ngày ' + save.goldToday + '/' + R.DAILY_GOLD_CAP);
  if (S.mode !== 'play') $('goldNum').textContent = fmt(readWallet().gold);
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
  const khong = save.cheDo === 'nr' || save.cheDo === 'ngay', ids = dsCa(), cur = pickId(), p = R.PERKS[cur], pw = powerOf(cur), ln = cur === 'none' ? [] : R.perkLines(cur, pw), nhieu = ids.length > 1;
  const nut = (d, t, c) => nhieu ? '<button type="button" class="caNut" data-d="' + d + '" aria-label="' + t + '">' + c + '</button>' : '';
  return '<div class="caTen">' + nut(-1, 'Cá trước', '‹') + '<b>' + (cur === 'none' ? R.PERKS.guppy.name : p.name) + '</b>' + nut(1, 'Cá sau', '›') + '</div>' +
    '<p class="perk">' + (khong ? 'Chế độ này không dùng kỹ năng cá' : cur === 'none' ? 'Đem cá về Bể Cảnh ở Reef để có kỹ năng' : ln.length && !nhacChuyen(cur) ? ln.map(x => '<span>' + x + '</span>').join(' · ') : p.text) + '</p>' + (!khong && nhacChuyen(cur) ? '<p class="perk chuyen">Còn ' + nhacChuyen(cur) + ' ngày, nên đem cá về Bể Cảnh</p>' : '') +
    (nhieu ? '<div class="caCham" aria-hidden="true">' + ids.map(id => '<i class="' + (id === cur ? 'on' : '') + '" style="--c:' + (FISH_COL[id] || '#cfe3f2') + '"></i>').join('') + '</div>' : '');
}
{ let v = null; const o = $('overlay');
  o.addEventListener('pointerdown', e => { v = stage.classList.contains('cho') ? {x: e.clientX, y: e.clientY} : null; });
  o.addEventListener('pointerup', e => { if (!v) return; const dx = e.clientX - v.x, dy = e.clientY - v.y; v = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) doiCa(dx < 0 ? 1 : -1); }); }
/* thẻ chế độ: mỗi thẻ một cảnh chụp từ chính game (img/cd-*.webp); chọn thẻ thì phần giới thiệu đổi theo, nút vàng bắt đầu chế độ đó */
const MN = window.SWIM_MAN, CD = [['xa', 'Bơi xa', 1], ['man', 'Hành trình', 1], ['dua', 'Đua cá', 1], ['nr', 'Nước rút', 1], ['san', 'Săn ngọc', 1], ['ngay', 'Thử thách ngày', 1]], MUC = ['Dễ', 'Vừa', 'Khó'];
function cdInfo() {
  const row = arr => arr.join('<i>·</i>'), DU = window.SWIM_DUA;
  if (save.cheDo === 'dua') { const cap = save.dua.cap; return '<div class="duaMuc" role="group" aria-label="Mức đối thủ">' + MUC.map((m, i) => '<button type="button" data-cap="' + i + '" class="' + (i === cap ? 'on' : '') + '" aria-pressed="' + (i === cap) + '">' + m + '<i class="cdV">' + DU.GOLD[i][0] + '</i></button>').join('') + '</div><p>Đua ' + fmt(DU.DUA_L) + ' m, bơi sát đuôi để được hút theo</p><p class="moc">' + row(DU.GOLD[cap].map((v, i) => '<span>' + ['Nhất', 'Nhì', 'Ba', 'Tư'][i] + ' <b>+' + v + '</b></span>')) + '</p>'; }
  if (save.cheDo === 'man') { const m = MN.MAN[S.manNay() - 1]; return '<p class="to"><span>Màn ' + m.id + '</span> · <span>' + m.ten + '</span> <i class="cdV">+' + MN.vangVe(m) + '</i></p><p><span>' + MN.CHANG[m.chang].ten + '</span> · <span>' + MN.chuMt(m) + '</span></p><button type="button" class="cdMap" id="mapBtn">Bản đồ · ' + MN.tongSao(save) + '/90 sao</button>'; }
  if (save.cheDo === 'san') return '<p class="to">' + (save.san ? 'Kỷ lục ' + fmt(save.san) + ' điểm' : 'Chưa có kỷ lục') + '</p><p>60 giây nhặt ngọc, liền mạch thì nhân tới ×4</p><p class="moc">' + row(MN.SAN_MOC.map(t => '<span>' + fmt(t.diem) + ' <b>+' + t.gold + '</b></span>')) + '</p>';
  if (save.cheDo === 'nr') return '<p class="to">' + (save.nr ? 'Kỷ lục ' + S.giay(save.nr / 1000) + ' giây' : 'Chưa có kỷ lục') + '</p><p>Bơi ' + fmt(DU.NR_L) + ' m thật nhanh, đường luôn như cũ</p><p class="moc">' + row(DU.NR_MOC.map(t => '<span>≤ ' + t.giay + ' giây <b>+' + t.gold + '</b></span>')) + '</p>';
  if (save.cheDo === 'ngay') return '<p class="to">' + (R.dailyAvailable(save, todayIso()) ? 'Hôm nay chưa bơi' : 'Hôm nay ' + fmt(save.daily.score) + ' m') + '</p><p>Mọi người cùng một đường, mỗi ngày một lượt</p><p class="mo">Vàng tính theo quãng đường như Bơi xa</p>';
  return '<p class="to">Kỷ lục ' + fmt(save.best) + ' m</p><p class="moc">' + row(R.REWARD_TIERS.map(t => '<span>' + fmt(t.score) + ' m <b>+' + t.gold + '</b></span>')) + '</p><p class="moc">' + row(R.PEARL_TIERS.map(t => '<span>' + t.pearls + ' ngọc <b>+' + t.gold + '</b></span>')) + '</p><p class="mo">Qua mốc cuối, cứ ' + fmt(R.REWARD_THEM) + ' m thêm 1 Vàng</p>';
}
function chonCd(id) {
  save.cheDo = id; persist(); document.querySelectorAll('[data-cd]').forEach(b => { const on = b.dataset.cd === id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  $('cdInfo').innerHTML = cdInfo(); $('caChon').innerHTML = pickerHtml(); noiCa(); if (id === 'dua') S.napCaDua(); if ($('mapBtn')) $('mapBtn').onclick = () => S.banDo();
  document.querySelectorAll('[data-cap]').forEach(b => b.onclick = () => { save.dua.cap = +b.dataset.cap; Snd('lane'); buzz(6); chonCd('dua'); });
}
function showReady() {
  if (S.duaDon) S.duaDon(); S.manId = 0; S.mode = 'ready'; musicSet(false); S.chet = 0; stage.classList.remove('chet'); R.rollDay(save, todayIso());
  const cap = R.DAILY_GOLD_CAP, got = Math.min(cap, save.goldToday), xongNgay = !R.dailyAvailable(save, todayIso());
  overlay('<div class="rdySwim"></div><div id="caChon">' + pickerHtml() + '</div>' +
    '<div class="cds" role="group" aria-label="Chế độ chơi">' + CD.map(([id, ten, v]) => '<button type="button" data-cd="' + id + '"><img src="img/cd-' + id + '.webp?v=2" alt="" width="200" height="180" draggable="false"><span>' + ten + (id === 'ngay' && xongNgay ? ' <em>✓</em>' : '') + '</span>' + (v ? '<i class="cdV" aria-hidden="true"></i>' : '') + '</button>').join('') + '</div>' +
    '<div id="cdInfo"></div><button class="btnGold" id="goBtn">BẮT ĐẦU</button>' +
    '<div class="rdyMore"><button type="button" id="prBtn">Tập luyện</button><button type="button" id="tutBtn">Hướng dẫn</button><button type="button" id="soBtn">Sổ hành trình</button></div>' +
    '<p class="rdyStat">Vàng hôm nay ' + got + ' / ' + cap + '</p>');
  $('goBtn').onclick = () => { if (!save.tutor && !save.games && save.cheDo !== 'ngay') return tutStart(); if (save.cheDo !== 'ngay') return S.start(); if (R.dailyAvailable(save, todayIso())) showDailyIntro(); else toast('Hôm nay bạn đã bơi thử thách rồi: ' + fmt(save.daily.score) + ' m. Mai có đường mới!'); };
  $('tutBtn').onclick = tutStart; $('prBtn').onclick = showPractice; $('soBtn').onclick = () => showSo(showReady);
  document.querySelectorAll('[data-cd]').forEach(b => b.onclick = () => { Snd('lane'); buzz(6); chonCd(b.dataset.cd); }); chonCd(save.cheDo);
}
function showPause() {
  if (S.dua && S.dua.g.xong) return S.duaKetQua(); if (S.g && S.g.man && S.g.xong) return S.manKetQua();             // đã qua vạch đích: hiện luôn kết quả
  S.mode = 'paused'; musicSet(true, true);
  overlay('<h2>Tạm dừng</h2>' + settingsHtml() + '<button class="btnGold" id="goBtn">TIẾP TỤC</button>' + (S.g && S.g.daily ? '' : S.g && S.g.practice ? '<button class="btnGhost" id="endPr">Kết thúc tập luyện</button>' : '<button class="btnGhost" id="reBtn">Chơi lại từ đầu</button>') + '<a class="btnGhost" href="../index.html">Về Plaza</a>');
  $('goBtn').onclick = () => { overlay(''); S.mode = 'play'; S.last = 0; unlock(); musicSet(true); };
  if ($('reBtn')) $('reBtn').onclick = () => LumaConfirm.lose({title: 'Chơi lại từ đầu?', okText: 'CHƠI LẠI'}).then(ok => { if (ok) S.start(); });
  if ($('endPr')) $('endPr').onclick = () => { S.g = null; showPractice(); };      // về lại danh sách bài tập
}
const DEATH_TIP = {
  coral: ['San hô', 'San hô thấp: vuốt lên để NHẢY qua, hoặc đổi làn.'],
  net: ['Lưới', 'Lưới treo cao: vuốt xuống để LẶN qua bên dưới.'],
  rock: ['Đá', 'Đá chắn cả làn: không nhảy được, hãy đổi làn sớm.'],
  jelly: ['Sứa', 'Sứa trôi ngang: nhìn trước làn và đổi làn sớm một nhịp.'],
  shark: ['Cá mập', 'Cá mập lao ngang: thấy vệt đỏ trên làn nào thì rời làn đó ngay.'],
  anchor: ['Mỏ neo', 'Mỏ neo quét qua hai làn: sang làn trống thứ ba, hoặc lướt qua lúc nó dạt sang bên kia.'],
  lantern: ['Cá đèn lồng', 'Đèn nháy là cá sắp lao tới: rời làn đó ngay.'],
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
  if (S.dua) return S.duaKetQua(); if (S.g.man) return S.manKetQua();
  S.mode = 'over'; musicSet(true, true); stage.classList.remove('chet');
  const sc = R.score(S.g), record = sc > save.best, prevBest = save.best;
  if (coSo()) { for (let r; (r = R.soXong(save, S.g));) soGhi(r); R.soHetVan(save, S.g); }
  S.g.kqXem = {n: sc, u: 'm', rec: record && sc > 0 ? 1 : 0};
  R.endGame(save, S.g, {combo: run.combo, fish: pickId()}); persist(); updateHud();
  const dt = DEATH_TIP[S.g.lastHit] || ['—', ''], sn = R.soNay(save, null);
  const it = (ic, v, t, ok) => '<div' + (ok ? ' class="ok"' : '') + ' title="' + t + '" aria-label="' + t + ': ' + v + '">' + (ic === 'pearl' ? '<i class="pearlI"></i>' : LpIc(ic)) + '<b>' + v + '</b></div>';
  const cap = R.DAILY_GOLD_CAP, got = Math.min(cap, save.goldToday);
  // thanh quãng đường: các mốc Vàng, kỷ lục cũ và chỗ vừa kết thúc
  const nt = R.nextTier(sc), dai = Math.max(sc, prevBest, nt.score) * 1.03, pc = v => (v / dai * 100).toFixed(1) + '%';
  const thanh = '<div class="endBar" role="img" aria-label="Quãng đường ván này so với kỷ lục và mốc Vàng"><i style="--w:' + pc(sc) + '"></i>' + R.REWARD_TIERS.filter(t => t.score <= dai).map(t => '<u class="' + (sc >= t.score ? 'ok' : '') + '" style="left:' + pc(t.score) + '"></u>').join('') +
    (prevBest && !record ? '<em style="left:' + pc(prevBest) + '">' + LpIc('trophy') + '</em>' : '') + '<b style="--w:' + pc(sc) + '">' + LpIc('skull') + '</b></div>';
  const ke = S.banKe ? S.banKe(sc, record ? 0 : prevBest) : null;
  const veKetQua = lai => {
  overlay('<p class="endTag' + (record && sc > 0 ? ' rec' : '') + '">' + (record && sc > 0 ? 'Kỷ lục mới' : S.g.daily ? 'Thử thách ngày' : 'Hết ván') + '</p>' +
    '<div class="endBig"><span id="endSo">' + fmt(calm() || lai ? sc : 0) + '</span><small>m</small></div>' + thanh +
    '<p class="endSub">' + (ke ? 'Còn <b>' + fmt(ke.con) + ' m</b> nữa là vượt <b data-noi18n>' + ke.ten.replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';') + '</b>' : !record && prevBest ? 'Còn thiếu <b>' + fmt(prevBest - sc) + ' m</b> để phá kỷ lục' : record && prevBest ? 'Cũ ' + fmt(prevBest) + ' m' : '&nbsp;') + '</p>' +
    '<div class="endIcons">' + it('pearl', S.g.pearls, 'Ngọc trai') + it('next', '×' + run.combo, 'Ngọc liên tiếp tối đa') + it('near', S.g.near || 0, 'Né sát nút') + it('bolt', S.g.nLuot || 0, 'Số lần lướt') + '</div>' +
    '<button type="button" class="endSo" id="soBtn">' + (run.trang ? LpIc(run.trang.ic) + '<b>Huy hiệu mới</b><span>' + run.trang.ten + '</span>' : LpIc('goal') + (run.so.length ? '<b>✓ ' + run.so.length + '</b>' : '') + '<span>' + (sn ? sn.m.t : 'Đủ sáu huy hiệu') + '</span>' + (sn && sn.m.tong ? '<i>' + soTien(sn) + '</i>' : '')) + '</button>' +
    '<p class="endCause">' + LpIc('skull') + dt[0] + '</p>' + (dt[1] ? '<p class="endTip">' + LpIc('bulb') + '<span>' + dt[1] + '</span></p>' : '<div style="height:8px"></div>') +
    '<div class="endGold">' + LpIc('coin') + '<span>Hôm nay <b>' + got + '</b> / ' + cap + '</span></div>' +
    '<button class="btnGold" id="goBtn">CHƠI LẠI</button><div class="rdyMore"><button type="button" id="homeBtn">' + LpIc('home') + ' Về Plaza</button></div>' + (window.LumaGoiY ? LumaGoiY.html('swim') : ''));
  $('soBtn').onclick = () => showSo(() => veKetQua(true));
  $('homeBtn').onclick = () => LumaScene.go('../index.html');
  $('goBtn').onclick = () => S.start(save.cheDo === 'ngay' ? 'xa' : undefined);
  if (S.g.daily) $('goBtn').textContent = 'VỀ MÀN CHỜ', $('goBtn').onclick = () => S.veCho();
  };
  veKetQua(); if (S.bangDo) S.bangDo();
  if (!calm()) { const t0 = performance.now(), el = $('endSo'), chay = n => { if (!el.isConnected) return; const k = Math.min(1, (n - t0) / 900); el.textContent = fmt(Math.round(sc * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(chay); }; requestAnimationFrame(chay); }
  if (record && prevBest && sc >= 500 && window.LumaReward) setTimeout(() => { if (S.mode === 'over') LumaReward.show({title: 'Kỷ lục mới', name: fmt(sc) + ' m', tier: 3, art: '<span class="kyLuc">' + LpIc('trophy') + '</span>', ready: d => { d.querySelector('.lkRwH').textContent = 'Chạm để tiếp tục'; }}); }, calm() ? 200 : 1000);
  else if (run.trang && window.LumaReward) { const t = run.trang; setTimeout(() => { if (S.mode === 'over') LumaReward.show({title: 'Huy hiệu mới', name: t.ten, tier: 2, art: '<span class="kyLuc">' + LpIc(t.ic) + '</span>', ready: d => { d.querySelector('.lkRwH').textContent = 'Chạm để tiếp tục'; }}); }, calm() ? 200 : 1000); }
}

// banner vùng & hiệu ứng nháy đỏ viền khi mất tim
const zoneBanner = document.createElement('div'); zoneBanner.id = 'zoneBanner'; stage.appendChild(zoneBanner);
const hitVig = document.createElement('div'); hitVig.id = 'hitVignette'; stage.appendChild(hitVig);
S.lastZone = 'reef', S.bienCho = null; let zbTimer = 0;
const ganCua = () => { if (!S.g || S.mode !== 'play') return false; for (const t of S.g.turns) if (t.s > S.g.dist - 3 && t.s - S.g.dist < 90) return true; return false; };      // mũi tên và tường khúc cua đang ở giữa màn
function bienTick() { if (S.bienCho && !ganCua()) { const b = S.bienCho; S.bienCho = null; if (performance.now() - b.t < 7500) showZoneBanner(b.title, b.sub); } }
function showZoneBanner(title, sub) {
  if (!$('tutBar').hidden) return;                                                       // đang học chơi: nhường chỗ cho lời hướng dẫn
  if (ganCua()) { S.bienCho = {title, sub, t: performance.now()}; return; }              // chờ qua góc rồi mới hiện, không đè lên mũi tên
  zoneBanner.innerHTML = '<b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '');
  zoneBanner.classList.remove('on'); void zoneBanner.offsetWidth; zoneBanner.classList.add('on');
  clearTimeout(zbTimer); zbTimer = setTimeout(() => zoneBanner.classList.remove('on'), 1900);
}
/* Sổ hành trình: một mục tiêu đang làm, nối tiếp qua các ván (luật ở core: SO). Trong ván chỉ hiện một dòng một lát khi vừa vào hoặc vừa xong. */
const run = {combo: 0, so: [], trang: null}; let soLuc = 0, soChu = '';
const coSo = () => !!S.g && !S.dua && !S.g.man && !S.g.practice && !S.g.tut && !S.xem;
function newGoals() { run.so = []; run.trang = null; soLuc = 0; if (S.g) S.g.so0 = 0; paintGoals(); }
function paintGoals() {
  const el = $('goals'); if (!el) return; const gm = S.g && S.g.man;
  if (gm) { const t = gm.san ? '×' + S.g.nhanNgoc + '|' + S.g.lien : MN.doMt(S.g, gm.mt[0]) + ''; if (t === soChu) return; soChu = t; const co = MN.doMt(S.g, gm.mt[0]), n = gm.mt[1]; el.innerHTML = gm.san ? '<b class="sanN n' + S.g.nhanNgoc + '">×' + S.g.nhanNgoc + '</b><span>Chuỗi <i>' + S.g.lien + '</i></span>' : '<span' + (co >= n ? ' class="ok"' : '') + '><em>' + MN.chuMt(gm) + '</em> <i>' + (co >= n ? '✓' : fmt(co) + '/' + fmt(n)) + '</i></span>'; return; }
  const c = coSo() ? R.soNay(save, S.g) : null, t = c ? c.m.t + '|' + soTien(c) : ''; if (t === soChu) return; soChu = t;
  el.innerHTML = c ? '<span>' + c.m.t + ' <i>' + soTien(c) + '</i></span>' : '';
}
const soTien = c => c.m.tr ? Math.floor(c.co / c.n * 100) + '%' : fmt(c.co) + '/' + fmt(c.n);      // chặng đường thì hiện phần trăm: số mét trên bảng gồm cả điểm ngọc
function soGhi(r) { run.so.push(r); if (r.trang) run.trang = r.trang; }
function soTick(now) {                                        // gọi 6 lần mỗi giây; mỗi mục xong cách nhau ít nhất 2,6 giây để đọc kịp
  if (S.g && S.g.man) return paintGoals();
  if (!coSo()) return;
  if (now - soLuc > 2600) { const r = R.soXong(save, S.g); if (r) { soLuc = now; soGhi(r); persist(); Snd('gold'); buzz([12, 30, 12]); if (r.trang) showZoneBanner('HUY HIỆU MỚI', r.trang.ten); else toast('✓ ' + LpTr(r.m.t)); setTimeout(() => hien('#goals', 3200), 900); } }
  paintGoals();
}
const LpTr = t => window.LpT ? LpT(t) : t;
function huyHieu(i, so) { const b = R.SO_TRANG[i], co = so >= (i + 1) * 4; return '<div class="hh' + (co ? ' co' : i === Math.floor(so / 4) ? ' nay' : '') + '">' + LpIc(b.ic) + '<b>' + b.ten + '</b></div>'; }
function showSo(ve) {
  const so = save.so, tr = Math.min(R.SO_TRANG.length - 1, Math.floor(so / 4)), c = R.soNay(save, null);
  overlay('<h2>Sổ hành trình</h2><div class="hhs">' + R.SO_TRANG.map((b, i) => huyHieu(i, so)).join('') + '</div>' +
    (c ? '<p class="soTr">' + R.SO_TRANG[tr].ten + '</p><ol class="soDs">' + R.SO.slice(tr * 4, tr * 4 + 4).map((m, j) => { const i = tr * 4 + j; return '<li class="' + (i < so ? 'ok' : i === so ? 'nay' : '') + '"><span>' + m.t + '</span>' + (i < so ? '<i>✓</i>' : i === so && m.tong ? '<i>' + soTien(c) + '</i>' : '') + '</li>'; }).join('') + '</ol>' : '<p class="soTr">Đủ sáu huy hiệu, biển sâu này là của bạn</p>') +
    '<button class="btnGhost" id="backBtn">Quay lại</button>');
  $('backBtn').onclick = ve;
}
/* Đà bơi: vạch mảnh dưới số mét; chỉ ghi lên trang khi đổi */
let daCu = -1, daLop = null;
function veDa(g) {
  const k = g && !g.practice || g && g.da ? Math.round((g.da || 0) * 100) / 100 : 0, lop = g && g.luot > 0 ? 'luot' : k >= .66 ? 'cao' : ''; if (k !== daCu) { daCu = k; $('daBar').style.transform = 'scaleX(' + k + ')'; } if (lop !== daLop) { daLop = lop; $('daBar').parentNode.className = 'daBar ' + lop; }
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
  stopTut(); if (S.duaDon) S.duaDon(); S.g = R.newGame(null, pickId(), powerOf(pickId())); S.g.tut = true; S.g.noTurns = true; S.g.noDecks = true; S.g.obs.length = 0; S.g.nextZ = 1e9; S.g.speedK = .55; S.g.hearts = 9;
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
/* mũi tên vẽ bằng hình, không dùng dấu ‹‹ của phông chữ: dấu đó nằm thấp trong ô chữ nên lệch với hàng chữ */
const muiTen = h => '<b class="' + h + '"><svg viewBox="0 0 34 32" aria-hidden="true"><path d="' + (h === 't' ? 'M16 4 5 16l11 12M29 4 18 16l11 12' : 'M5 4l11 12L5 28M18 4l11 12-11 12') + '"/></svg></b>';
function turnCue(dist) {
  const t = S.g && S.mode === 'play' ? R.turnAhead(S.g, 60) : null;
  const on = !!t && t.s - dist < 58, hot = on && dist >= t.s - R.turnWindow(S.g), key = on ? ((t.fork ? 'F' : t.dir) + ':' + (hot ? 1 : 0)) : '';
  if (cue.dataset.k === key) return; cue.dataset.k = key;
  cue.className = on ? (hot ? 'on hot' : 'on') : '';
  if (on) zoneBanner.classList.remove('on');                    // mũi tên khúc cua hiện thì biển tên vùng nhường chỗ
  if (on) cue.classList.toggle('nga', !!t.fork), cue.innerHTML = t.fork ? muiTen('t') + '<span>HANG NGỌC · HẢI LƯU</span>' + muiTen('p') : (t.dir < 0 ? muiTen('t') + '<span>VUỐT TRÁI</span>' : '<span>VUỐT PHẢI</span>' + muiTen('p'));
}

export { DEATH_TIP, hien, showPause, stopTut, practiceGame, overlay, run, newGoals, paintGoals, paintHearts, updateHud, showReady, tut, tutEvent, showZoneBanner,
  hitVig, toast, showOver, tutTick, turnCue, bienTick, soTick, veDa };
