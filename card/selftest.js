/* LUMA POKER — kiểm lõi luật. Chạy: node selftest.js  (thêm --nhanh để bớt số ván giả lập) */
'use strict';
const K = require('./core/cards.js'), T = require('./core/table.js'), EQ = require('./core/equity.js'),
  BOT = require('./core/bot.js'), MD = require('./core/modes.js'), ECO = require('../chung/core/economy.js'), SYNC = require('./kit/sync.js');
const QUICK = process.argv.includes('--nhanh');
let pass = 0, fail = 0;
function ok(cond, name, extra) { if (cond) { pass++; if (process.env.LP_VERBOSE) console.log('  ✓ ' + name + (extra ? '  ' + extra : '')); } else { fail++; console.log('LỖI  ' + name + (extra ? '  ' + extra : '')); } }
function section(n) { console.log('— ' + n); }
const P = s => s.split(' ').map(K.parse);

// ---------- 1. Đánh giá tay: so với bộ đánh giá 5 lá viết kiểu khác (sắp xếp, đếm) ----------
section('Đánh giá tay');
function naive5(c) { // độc lập với cards.evaluate: trả về [hạng, ...lá]
  const r = c.map(x => x >> 2).sort((a, b) => b - a), s = c.map(x => x & 3);
  const flush = s.every(x => x === s[0]);
  const uniq = [...new Set(r)];
  let straight = -1;
  if (uniq.length === 5 && r[0] - r[4] === 4) straight = r[0];
  if (uniq.length === 5 && r[0] === 12 && r[1] === 3 && r[4] === 0) straight = 3;
  const cnt = {}; r.forEach(x => cnt[x] = (cnt[x] || 0) + 1);
  const groups = Object.keys(cnt).map(Number).sort((a, b) => cnt[b] - cnt[a] || b - a);
  const shape = groups.map(g => cnt[g]).join('');
  if (flush && straight >= 0) return [8, straight];
  if (shape === '41') return [7, ...groups];
  if (shape === '32') return [6, ...groups];
  if (flush) return [5, ...r];
  if (straight >= 0) return [4, straight];
  if (shape === '311') return [3, ...groups];
  if (shape === '221') return [2, ...groups];
  if (shape === '2111') return [1, ...groups];
  return [0, ...r];
}
const cmpArr = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] || 0) - (b[i] || 0); if (d) return d; } return 0; };
function naive7(c) { let best = null; for (let a = 0; a < 7; a++) for (let b = a + 1; b < 7; b++) { const h = c.filter((_, i) => i !== a && i !== b), v = naive5(h); if (!best || cmpArr(v, best) > 0) best = v; } return best; }
{
  const rng = K.seeded(7); let mism = 0; const n = QUICK ? 20000 : 120000;
  const pairs = [];
  for (let i = 0; i < n; i++) { const d = K.deck(rng), a = d.slice(0, 7), b = d.slice(7, 14); pairs.push([a, b]); }
  for (const [a, b] of pairs) {
    const fa = K.evaluate(a), fb = K.evaluate(b), na = naive7(a), nb = naive7(b);
    if (Math.sign(fa - fb) !== Math.sign(cmpArr(na, nb)) || K.category(fa) !== na[0]) { mism++; if (mism < 4) console.log('   lệch', a.map(K.name).join(' '), b.map(K.name).join(' ')); }
  }
  ok(mism === 0, `so sánh ${n} cặp tay 7 lá với bộ đánh giá độc lập`, mism + ' lệch');
}
{ // tần suất hạng tay 7 lá so với xác suất lý thuyết
  const exp = [.1741, .4383, .2350, .0483, .0462, .0303, .0260, .00168, .000311];
  const rng = K.seeded(11), n = QUICK ? 200000 : 1000000, c = new Array(9).fill(0);
  for (let i = 0; i < n; i++) { const d = K.deck(rng); c[K.category(K.evaluate(d.slice(0, 7)))]++; }
  const bad = c.map((x, i) => { const p = x / n, sd = Math.sqrt(exp[i] * (1 - exp[i]) / n); return Math.abs(p - exp[i]) > 5 * sd + 1e-4 ? K.CAT[i] + ' ' + (p * 100).toFixed(3) + '% (lý thuyết ' + (exp[i] * 100).toFixed(3) + '%)' : null; }).filter(Boolean);
  ok(!bad.length, `tần suất 9 hạng tay trên ${n} tay khớp lý thuyết`, bad.join('; '));
}
{
  const E = s => K.evaluate(P(s)), cat = s => K.category(E(s));
  ok(cat('As 2d 3c 4h 5s 9d Kc') === 4 && K.describe(E('As 2d 3c 4h 5s 9d Kc')) === 'Sảnh 5', 'sảnh A-2-3-4-5 là sảnh 5');
  ok(cat('Ah 2h 3h 4h 5h 9d Kc') === 8, 'thùng phá sảnh A-5');
  ok(E('Ah Kh Qh Jh Th 9d 8c') > E('9h Kh Qh Jh Th 2d 8c'), 'thùng phá sảnh lớn thắng TPS K');
  ok(cat('Kh Kd Ks 8c 8s 8d 2c') === 6 && K.describe(E('Kh Kd Ks 8c 8s 8d 2c')) === 'Cù lũ K đầy 8', 'hai bộ ba thành cù lũ');
  ok(E('Ah Ad Kc Kd Qs Qh 2c') > E('Ah Ad Kc Kd Js Jh Tc') && E('Ah Ad Kc Kd Qs Qh 2c') === E('Ah Ad Kc Kd Js Jh Qc'), 'ba đôi: lấy hai đôi cao nhất, lá phụ cao nhất');
  ok(E('Ks Kd Kc Kh 2s 3d 9c') > E('Ks Kd Kc Kh 2s 3d 8c'), 'tứ quý: so lá phụ');
  ok(E('2h 3h 4h 5h 7h Ad Ac') > E('As Ad Ac Kd Kc 2s 3s') === false, 'cù lũ thắng thùng');
  ok(E('Th Jd Qc Kh Ah 2c 3c') > E('2h 4h 6h 8h Th Jd Qc') === false, 'thùng thắng sảnh');
  const b = K.best5(P('Kh 8c 8s Kd Kc 2d 3s'));
  ok(b.cat === 6 && b.cards.length === 5 && b.cards.every(c => [11, 6].includes(c >> 2)), 'best5 chỉ ra đúng 5 lá cù lũ', b.cards.map(K.name).join(' '));
}

// ---------- 2. Luật ván chơi: các tình huống viết tay ----------
section('Luật ván');
const mk = (stacks, o) => T.create(Object.assign({ seats: stacks.map((s, i) => s == null ? null : { id: 'p' + i, name: 'P' + i, stack: s }), sb: 50, bb: 100, button: 0 }, o || {}));
{
  const t = mk([10000, 10000, 10000]); T.startHand(t, K.seeded(1));
  ok(t.hand.sbSeat === 1 && t.hand.bbSeat === 2 && t.hand.toAct === 0, '3 người: SB bên trái button, BB kế tiếp, button nói trước preflop');
  T.act(t, 0, { type: 'fold' }); const ev = T.act(t, 1, { type: 'fold' });
  ok(t.hand.done && t.seats[2].stack === 10050 && t.seats[1].stack === 9950, 'mọi người bỏ: BB ăn SB, được trả lại phần BB', JSON.stringify(t.seats.map(s => s.stack)));
  ok(ev.some(e => e.t === 'refund' && e.amt === 50 && e.seat === 2), 'có sự kiện trả lại cược không ai theo');
}
{
  const t = mk([10000, 10000]); T.startHand(t, K.seeded(2));
  ok(t.hand.sbSeat === 0 && t.hand.bbSeat === 1 && t.hand.toAct === 0, 'đấu tay đôi: button là SB và nói trước preflop');
  T.act(t, 0, { type: 'call' }); T.act(t, 1, { type: 'check' });
  ok(t.hand.street === 1 && t.hand.toAct === 1 && t.hand.board.length === 3, 'đấu tay đôi: sau flop BB nói trước');
  T.startHand; // không đổi
}
{
  const t = mk([10000, 10000, 10000, 10000]); T.startHand(t, K.seeded(3)); // button 0, sb 1, bb 2, nói đầu 3
  T.act(t, 3, { type: 'raise', to: 300 });
  ok(T.legal(t).minTo === 500, 'tố tối thiểu = mức tố gần nhất (300 → 500)', T.legal(t).minTo);
  let threw = false; try { T.act(t, 0, { type: 'raise', to: 400 }); } catch (e) { threw = true; }
  ok(threw, 'tố thấp hơn mức tối thiểu bị chặn');
}
{ // all-in thiếu mức tố không mở lại quyền tố
  const t = mk([10000, 350, 10000, 10000]); T.startHand(t, K.seeded(4)); // button0 sb1(350) bb2, nói đầu 3
  T.act(t, 3, { type: 'raise', to: 300 }); T.act(t, 0, { type: 'call' });
  T.act(t, 1, { type: 'raise', to: 350 });            // SB all-in 350: tăng 50 < 200
  T.act(t, 2, { type: 'call' });                       // BB chưa nói trước đó → BB được tố, nhưng chọn theo
  const L = T.legal(t);
  ok(L.seat === 3 && !L.canRaise && L.toCall === 50, 'all-in thiếu mức tố: người đã nói chỉ được theo hoặc bỏ', JSON.stringify(L));
}
{ // pot phụ 3 tầng
  const t = mk([100, 300, 500]); T.startHand(t, K.seeded(5)); // b0(100) sb1 bb2: nói đầu là 0
  ok(!T.legal(t).canRaise, 'chip không đủ theo BB: chỉ được theo (all-in) hoặc bỏ');
  T.act(t, 0, { type: 'call' });                                   // all-in 100
  T.act(t, 1, { type: 'raise', to: 300 });                         // SB all-in 300
  ok(!T.legal(t).canRaise, 'mọi người khác đã all-in: BB chỉ được theo');
  T.act(t, 2, { type: 'call' });
  ok(t.hand.done, 'mọi người all-in: tự lật hết bài chung và kết thúc');
  const ps = T.pots(t).map(p => [p.amt, p.elig.join(''), !!p.refund].join('/'));
  ok(ps.join(' ') === '300/012/false 400/12/false', 'chia pot: chính 300 (3 người), phụ 400 (2 người)', ps.join(' '));
  ok(t.seats.reduce((a, s) => a + s.stack, 0) === 900 && t.seats[2].stack >= 200, 'tổng chip không đổi sau pot phụ, BB giữ phần không phải theo');
}
{ // tố lớn không ai theo: phần thừa được trả lại riêng
  const t = mk([10000, 1000, 10000]); T.startHand(t, K.seeded(15));
  T.act(t, 0, { type: 'raise', to: 3000 }); T.act(t, 1, { type: 'call' }); T.act(t, 2, { type: 'fold' });
  const ps = T.pots(t).map(p => [p.amt, p.elig.join(''), !!p.refund].join('/'));
  ok(ps.join(' ') === '2100/01/false 2000/0/true', 'tố 3000, SB all-in 1000: pot 2100, trả lại 2000', ps.join(' '));
}
{ // hòa: chia đôi, chip lẻ cho người gần bên trái button
  const t = mk([1000, 1000, 1000], { sb: 25, bb: 50, ante: 1 });
  t.button = 0; t.handNo = 0;
  // ép bộ bài: bài chung là sảnh A-K-Q-J-T, ai cũng hòa
  const rig = () => { const H = t.hand; H.board = []; H.deck = P('2c Th Jd Qs 3d Kc 4s Ad').reverse(); }; // đốt, flop, đốt, turn, đốt, river
  T.startHand(t, K.seeded(6)); rig();
  t.hand.hole = { 0: P('2s 3s'), 1: P('2h 3h'), 2: P('4c 4d') };
  T.act(t, 0, { type: 'call' }); T.act(t, 1, { type: 'call' });
  T.act(t, 2, { type: 'raise', to: 100 }); T.act(t, 0, { type: 'call' }); T.act(t, 1, { type: 'fold' }); // pot = 3 ante + 50 + 100*2 = 253
  while (!t.hand.done) { const L = T.legal(t); T.act(t, L.seat, { type: 'check' }); }
  const w = t.hand.events.find(e => e.t === 'win');
  ok(w && w.split && w.seats.join() === '2,0', 'hòa bài chung: chia đôi', JSON.stringify(w));
  ok(t.seats.map(s => s.stack).join() === '1025,949,1026', 'pot lẻ 253: chip lẻ cho người gần bên trái button (ghế 2)', t.seats.map(s => s.stack).join());
}
{ // bot không thấy bài người khác
  const t = mk([5000, 5000, 5000]); T.startHand(t, K.seeded(8));
  const v = T.view(t, 1);
  ok(v.players[1].cards && v.players[1].cards.length === 2 && v.players[0].cards === null && v.players[2].cards === null, 'view chỉ chứa bài của chính ghế đó');
  ok(!('deck' in v) && !JSON.stringify(v).includes('hole'), 'view không chứa bộ bài và bài úp');
}

// ---------- 2b. Úp bài thua lúc so bài, lật bài khoe sau ván ----------
section('Úp bài / khoe bài');
// bộ bài xếp sẵn: holes theo thứ tự chia (từ trái button, 2 vòng), rồi đốt-flop-đốt-turn-đốt-river; lá rút đầu nằm cuối mảng
const deckFor = (order, holes, board) => {
  const seq = []; [0, 1].forEach(r => order.forEach(s => seq.push(K.parse(holes[s][r]))));
  const b = P(board), used = new Set(seq.concat(b)), fill = K.deck(K.seeded(9)).filter(c => !used.has(c));
  seq.push(fill.pop(), b[0], b[1], b[2], fill.pop(), b[3], fill.pop(), b[4]);
  return seq.concat(fill.slice(0, 52 - seq.length - b.length)).reverse();
};
const toShow = t => { while (!t.hand.done) { const L = T.legal(t); T.act(t, L.seat, { type: L.canCheck ? 'check' : 'call' }); } };
{
  const holes = { 0: ['Kh', 'Kd'], 1: ['Ah', 'Ad'], 2: ['7c', '2s'] }, board = '9s 5c 3d Jh 4c';
  const a = mk([5000, 5000, 5000]); T.startHand(a, null, deckFor([1, 2, 0], holes, board)); toShow(a);
  const sdA = a.hand.events.find(e => e.t === 'showdown');
  ok(Object.keys(sdA.hands).length === 3, 'mặc định: so bài thì lật hết');
  const t = mk([5000, 5000, 5000]); T.setMuck(t, 0, true); T.setMuck(t, 2, true);
  T.startHand(t, null, deckFor([1, 2, 0], holes, board)); toShow(t);
  const sd = t.hand.events.find(e => e.t === 'showdown'), v = T.view(t, -1);
  ok(Object.keys(sd.hands).join() === '1' && sd.mucked.slice().sort().join() === '0,2', 'người thua bật "úp bài" thì không lật, người thắng vẫn lật', JSON.stringify(sd.mucked));
  ok(!v.players[0].cards && !v.players[2].cards && v.players[1].cards, 'người xem không thấy bài đã úp');
  ok(t.seats[1].stack === 5000 + 2 * 100 && T.totalChips(t) === 15000, 'úp bài không đổi kết quả chia pot', JSON.stringify(t.seats.map(s => s.stack)));
}
{ // pot phụ: người chồng to thua người all-in nhưng còn pot phụ thì không được úp
  const holes = { 0: ['Qc', 'Qs'], 1: ['Ah', 'Ad'], 2: ['Kh', 'Kd'] }, board = '9s 5c 3d Jh 4c'; // lật: 1 (AA) → 2 (KK) → 0 (QQ)
  const t = mk([5000, 1000, 5000]); T.setMuck(t, 0, true); T.setMuck(t, 2, true);
  T.startHand(t, null, deckFor([1, 2, 0], holes, board));
  T.act(t, 0, { type: 'raise', to: 3000 }); T.act(t, 1, { type: 'call' }); T.act(t, 2, { type: 'call' }); toShow(t);
  const sd = t.hand.events.find(e => e.t === 'showdown');
  ok(sd.hands[1] && sd.hands[2] && !sd.hands[0], 'pot phụ: người còn tranh pot phụ phải lật, người thua hết mới được úp', JSON.stringify(Object.keys(sd.hands)));
  ok(t.seats[1].stack === 3000 && t.seats[2].stack === 6000, 'pot chính cho AA, pot phụ cho KK', JSON.stringify(t.seats.map(s => s.stack)));
}
{ // thắng không ai theo thì chủ động lật bài khoe
  const t = mk([5000, 5000, 5000]); T.startHand(t, K.seeded(11));
  ok(T.show(t, 0) === null, 'đang chơi thì chưa lật khoe được');
  T.act(t, 0, { type: 'raise', to: 300 }); T.act(t, 1, { type: 'fold' }); T.act(t, 2, { type: 'fold' });
  ok(!T.view(t, 1).players[0].cards, 'thắng không ai theo: bài vẫn úp');
  const e = T.show(t, 0);
  ok(e && e.t === 'show' && e.seat === 0 && e.cards.join() === t.hand.hole[0].join() && T.view(t, 1).players[0].cards, 'lật bài khoe: cả bàn thấy 2 lá');
  ok(T.show(t, 0) === null && T.show(t, 1) && !T.show(t, 4), 'lật một lần; người đã bỏ bài cũng lật khoe được; ghế không chơi thì không');
}

// ---------- 3. Giả lập hàng loạt: hành động ngẫu nhiên hợp lệ, kiểm bảo toàn chip ----------
section('Giả lập');
function randomAction(L, rng) {
  const r = rng();
  if (L.canRaise && r < .25) { const to = L.minTo + Math.floor(rng() * (L.maxTo - L.minTo + 1)); return { type: 'raise', to: rng() < .15 ? L.maxTo : to }; }
  if (r < .45 && L.toCall > 0) return { type: 'fold' };
  return { type: L.canCheck ? 'check' : 'call' };
}
for (const size of [2, 6, 9]) {
  const rng = K.seeded(100 + size), hands = QUICK ? 3000 : 20000; let errs = 0, maxSteps = 0, sidePots = 0;
  for (let h = 0; h < hands; h++) {
    const stacks = []; for (let i = 0; i < size; i++) stacks.push(rng() < .1 ? null : 100 + Math.floor(rng() * 20000));
    if (stacks.filter(x => x).length < 2) continue;
    const t = mk(stacks, { button: Math.floor(rng() * size) }); const before = T.totalChips(t);
    try {
      T.startHand(t, rng); let steps = 0;
      while (!t.hand.done) { const L = T.legal(t); T.act(t, L.seat, randomAction(L, rng)); if (++steps > 500) throw new Error('không kết thúc'); }
      maxSteps = Math.max(maxSteps, steps);
      if (T.pots(t).filter(p => !p.refund).length > 1) sidePots++;
      if (T.totalChips(t) !== before) throw new Error('mất chip ' + before + '→' + T.totalChips(t));
      if (t.seats.some(s => s && s.stack < 0)) throw new Error('chip âm');
    } catch (e) { errs++; if (errs < 4) console.log('   ván lỗi', size, h, e.message); }
  }
  ok(errs === 0, `${hands} ván ngẫu nhiên ${size} ghế: không lỗi, chip bảo toàn (có ${sidePots} ván nhiều pot)`);
}
{ // bàn liên tục: dời button, người hết chip đứng dậy
  const rng = K.seeded(55), t = mk([3000, 3000, 3000, 3000, 3000, 3000]); let hands = 0, err = '';
  try {
    while (t.seats.filter(s => s && s.stack > 0).length > 1 && hands < 5000) {
      const b0 = t.button; T.startHand(t, rng); hands++;
      if (hands > 1 && t.button === b0) { err = 'button không dời'; break; }
      while (!t.hand.done) { const L = T.legal(t); T.act(t, L.seat, randomAction(L, rng)); }
    }
  } catch (e) { err = e.message; }
  ok(!err && T.totalChips(t) === 18000, `bàn 6 người chơi liên tục ${hands} ván tới khi còn 1 người`, err);
}

// ---------- 4. Bot ----------
section('Bot');
{
  const rng = K.seeded(77), n = QUICK ? 150 : 600; let errs = 0, acts = { fold: 0, check: 0, call: 0, raise: 0 }, tells = 0;
  for (let h = 0; h < n; h++) {
    const t = mk([8000, 8000, 8000, 8000, 8000, 8000], { button: h % 6 }); const ps = BOT.PERSONAS;
    try {
      T.startHand(t, rng);
      while (!t.hand.done) { const L = T.legal(t), v = T.view(t, L.seat), d = BOT.decide(v, ps[(L.seat + h) % ps.length], rng, 'easy'); acts[d.type]++; if (d.tell) tells++; T.act(t, L.seat, d); }
      if (T.totalChips(t) !== 48000) throw new Error('mất chip');
    } catch (e) { errs++; if (errs < 3) console.log('   bot lỗi', e.message); }
  }
  ok(errs === 0, `${n} ván 6 bot: không lỗi`, JSON.stringify(acts));
  ok(acts.fold > 0 && acts.raise > 0 && acts.call > 0, 'bot có đủ bỏ, theo, tố', JSON.stringify(acts));
  ok(tells > 0, 'bot có lộ cử chỉ (tell)', tells);
}
{ // bot chặt bỏ nhiều hơn bot lỏng
  const rng = K.seeded(91), cnt = id => { let f = 0, all = 0; for (let h = 0; h < (QUICK ? 120 : 300); h++) { const t = mk([8000, 8000, 8000, 8000]); T.startHand(t, rng);
    const L = T.legal(t), d = BOT.decide(T.view(t, L.seat), BOT.persona(id), rng, 'normal'); all++; if (d.type === 'fold') f++; } return f / all; };
  const tight = cnt('ba'), loose = cnt('vy');
  ok(tight > loose + .15, 'Bác Ba (chặt) bỏ bài preflop nhiều hơn Vy Liều', (tight * 100).toFixed(0) + '% vs ' + (loose * 100).toFixed(0) + '%');
}

// ---------- 4b. Bot giả người ----------
section('Bot giả người');
{ // lối chơi đọc được: người quan sát (chỉ thấy hành động công khai) chơi vài chục ván là phân biệt được lỏng/chặt, hung/hiền
  const rng = K.seeded(5), ids = ['vy', 'ba', 'phu', 'tuan', 'hung', 'bin'], obs = BOT.mindNew(), n = QUICK ? 120 : 300;
  const minds = ids.map((_, k) => BOT.mindNew(K.seeded(50 + k)));
  for (let h = 0; h < n; h++) {
    const t = T.create({ seats: ids.map(id => ({ id, name: id, stack: 8000 })), sb: 50, bb: 100, button: h % 6 });
    const feed = evs => evs.forEach(e => { BOT.mindSee(obs, e, ids, -1); minds.forEach((m, k) => BOT.mindSee(m, e, ids, k)); });
    feed(T.startHand(t, rng));
    while (!t.hand.done) { const L = T.legal(t), d = BOT.decide(T.view(t, L.seat), BOT.persona(ids[L.seat]), rng, 'normal', minds[L.seat]); feed(T.act(t, L.seat, d)); }
  }
  const pf = id => BOT.profile(obs, id);
  ok(pf('vy').vpip > pf('ba').vpip + .25 && pf('bin').vpip > pf('hung').vpip + .15, 'sau ' + n + ' ván: thấy rõ ai chơi lỏng ai chơi chặt',
    ids.map(id => id + ' ' + (pf(id).vpip * 100).toFixed(0) + '%').join(' · '));
  ok(pf('vy').aggr > pf('phu').aggr + .15 && pf('tuan').aggr > pf('ba').aggr, 'thấy rõ ai hay tố ai chỉ theo', ids.map(id => id + ' ' + (pf(id).aggr * 100).toFixed(0)).join(' · '));
  // mới vài ván (20) đã đoán đúng người lỏng nhất trong Vy/Bác Ba
  const o2 = BOT.mindNew(), r2 = K.seeded(9);
  for (let h = 0; h < 20; h++) { const t = T.create({ seats: ids.map(id => ({ id, name: id, stack: 8000 })), sb: 50, bb: 100, button: h % 6 }); const f = evs => evs.forEach(e => BOT.mindSee(o2, e, ids, -1)); f(T.startHand(t, r2)); while (!t.hand.done) { const L = T.legal(t); f(T.act(t, L.seat, BOT.decide(T.view(t, L.seat), BOT.persona(ids[L.seat]), r2, 'normal'))); } }
  ok(BOT.profile(o2, 'vy').vpip > BOT.profile(o2, 'ba').vpip, 'chỉ 20 ván đã thấy Vy vào bài nhiều hơn Bác Ba', (BOT.profile(o2, 'vy').vpip * 100).toFixed(0) + '% vs ' + (BOT.profile(o2, 'ba').vpip * 100).toFixed(0) + '%');
}
{ // bot khôn đổi cách chơi theo người đang tố: gặp "tảng đá" tố thì bỏ nhiều hơn gặp "kẻ liều" tố
  const rock = { h: 40, vp: 6, pf: 2, ag: 4, ca: 10, fo: 60, fb: 10, fbN: 14 }, mani = { h: 40, vp: 30, pf: 20, ag: 50, ca: 15, fo: 10, fb: 2, fbN: 14 };
  const run = (opp, persona) => { const rng = K.seeded(33); let fold = 0, all = 0;
    for (let h = 0; h < (QUICK ? 200 : 500); h++) {
      const t = mk([8000, 8000]); T.startHand(t, rng);
      T.act(t, t.hand.toAct, { type: 'call' }); T.act(t, t.hand.toAct, { type: 'check' }); // lên flop
      const a = t.hand.toAct; T.act(t, a, { type: 'raise', to: 150 });                 // người kia tố
      const m = BOT.mindNew(K.seeded(1000 + h)); m.sm = 0; m.opp['p' + a] = Object.assign({}, opp);
      const d = BOT.decide(T.view(t, t.hand.toAct), BOT.persona(persona), rng, 'normal', m); all++; if (d.type === 'fold') fold++;
    } return fold / all; };
  const kr = run(rock, 'khang'), km = run(mani, 'khang'), pr = run(rock, 'phu'), pm = run(mani, 'phu');
  ok(kr > km + .1, 'bot khôn (Giáo sư Khang): gặp người chặt tố thì bỏ nhiều hơn gặp người liều', (kr * 100).toFixed(0) + '% vs ' + (km * 100).toFixed(0) + '%');
  ok(Math.abs(pr - pm) < .03, 'bot thường (lối Mập Phú) giữ nguyên lối chơi, dễ đoán', (pr * 100).toFixed(0) + '% vs ' + (pm * 100).toFixed(0) + '%');
  ok(BOT.PERSONAS.filter(p => p.smart).length >= 2 && BOT.PERSONAS.filter(p => p.smart).length <= 4, 'đa số bot dễ đoán, vài bot khôn', BOT.PERSONAS.filter(p => p.smart).map(p => p.name).join(', '));
}
{ // cay cú: KHÔNG phải luật chắc chắn — người dễ cay, người không; cay nhiều ít khác nhau; nguôi lúc nào cũng không chắc
  const r = K.seeded(12); let tilted = 0, sizes = new Set();
  for (let k = 0; k < 300; k++) { const m = BOT.mindHandEnd(BOT.mindNew(r), 80, r); if (m.tilt > 0) { tilted++; sizes.add(m.tilt); } }
  ok(tilted > 60 && tilted < 270, 'thua đau: chỉ một phần bot cay (không đoán chắc được)', tilted + '/300 cay, mức ' + [...sizes].sort().join(','));
  ok(sizes.size >= 3, 'mức cay mỗi lần mỗi khác');
  const f = (m, seed) => { const rng = K.seeded(seed); let fo = 0; for (let h = 0; h < 200; h++) { const t = mk([8000, 8000, 8000, 8000]); T.startHand(t, rng); const L = T.legal(t); if (BOT.decide(T.view(t, L.seat), BOT.persona('ba'), rng, 'normal', m).type === 'fold') fo++; } return fo / 200; };
  const calm = BOT.mindNew(K.seeded(2)), mad = Object.assign(BOT.mindNew(K.seeded(2)), { tilt: 5 });
  const a = f(calm, 3), b = f(mad, 3);
  ok(b < a - .1, 'lúc đang cay thì chơi lỏng hơn', (a * 100).toFixed(0) + '% bỏ → ' + (b * 100).toFixed(0) + '%');
  for (let h = 0; h < 40; h++) BOT.mindSee(mad, { t: 'hand' }, [], 0);
  ok(mad.tilt === 0, 'lâu dần thì nguôi');
  // cùng một lối chơi nhưng mỗi "người" một khác (không ai giống hệt ai)
  const rates = [0, 1, 2, 3, 4].map(k => f(BOT.mindNew(K.seeded(200 + k)), 3));
  ok(new Set(rates.map(x => x.toFixed(3))).size >= 4, 'cùng lối Bác Ba, 5 người khác nhau bỏ bài khác nhau', rates.map(x => (x * 100).toFixed(0) + '%').join(' '));
  let smart = 0; for (let k = 0; k < 500; k++) if (BOT.mindNew(r).sm > 0) smart++;
  ok(smart > 20 && smart < 120, 'thỉnh thoảng bot thường cũng khôn', smart + '/500');
}
{ // thời gian nghĩ như người
  const rng = K.seeded(4), v = { legal: { toCall: 100, stack: 8000, bet: 0, maxTo: 8000 }, street: 'flop', bb: 100 }, ms = [];
  for (let k = 0; k < 400; k++) ms.push(BOT.thinkMs(v, { type: ['fold', 'check', 'call', 'raise'][k % 4], to: 300 }, BOT.PERSONAS[k % 10], rng));
  const big = []; for (let k = 0; k < 100; k++) big.push(BOT.thinkMs(v, { type: 'raise', to: 8000 }, BOT.persona('mai'), rng));
  const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
  const med = ms.slice().sort((a, b) => a - b)[200], slow = ms.filter(x => x > BOT.HECKLE_MS).length;
  ok(med < 2500 && Math.max(...ms) <= 12500, 'đa số bấm nhanh (không bắt cả bàn chờ)', 'trung vị ' + med + ' ms, ' + Math.min(...ms) + '–' + Math.max(...ms) + ' ms');
  ok(slow > 0 && slow < 30, 'hiếm khi nghĩ lâu tới mức bị giục', slow + '/400 lần');
  ok(avg(big) > avg(ms) + 1000, 'tất tay thì nghĩ lâu hơn', Math.round(avg(big)) + ' vs ' + Math.round(avg(ms)) + ' ms');
  const m = BOT.mindNew(K.seeded(7)), r2 = K.seeded(8), before = [], after = [];
  for (let k = 0; k < 200; k++) before.push(BOT.thinkMs(v, { type: 'call' }, BOT.persona('ba'), r2, m));
  BOT.mindHeckled(m); for (let k = 0; k < 200; k++) after.push(BOT.thinkMs(v, { type: 'call' }, BOT.persona('ba'), r2, m));
  ok(avg(after) < avg(before) * .6 && Math.max(...after) < BOT.HECKLE_MS, 'bị giục thì nhanh tay hẳn, không nghĩ lâu nữa', Math.round(avg(before)) + ' → ' + Math.round(avg(after)) + ' ms');
  for (let h = 0; h < 6; h++) BOT.mindSee(m, { t: 'hand' }, [], 0);
  ok(m.hurry === 0, 'vài ván sau thì về nhịp cũ');
  ok(avg(ms.filter((_, k) => k % 10 === 5)) > avg(ms.filter((_, k) => k % 10 === 1)), 'người chậm (Bác Ba) nghĩ lâu hơn người nhanh (Vy)');
}

// ---------- 4c. Lớp người thật (core/nguoi.js) ----------
section('Người thật');
{
  const NG = require('./core/nguoi.js'), rng = K.seeded(2212), N = 4000;
  const ids = []; for (let i = 0; i < N; i++) ids.push(NG.make(rng, { art: ['p1', 'p2', 'vy', 'hung'][i % 4] }));
  const frac = f => ids.filter(f).length / N;
  const fe = frac(x => x.lang === 'en'), sil = frac(x => x.chat === 0), chy = frac(x => x.chat === 2);
  ok(fe > .21 && fe < .29, 'khoảng 25% tên quốc tế', fe.toFixed(3));
  ok(sil > .56 && sil < .64 && chy > .07 && chy < .13, '60% im lặng, 10% nói nhiều', sil.toFixed(3) + ' / ' + chy.toFixed(3));
  ok(!ids.some(x => x.chat === 2 && NG.make(K.seeded(1), { noChatty: true }).chat === 2), 'bàn đã có người nói nhiều thì người mới không nói nhiều');
  const sess = ids.map(x => x.sess).sort((a, b) => a - b), med = sess[N >> 1];
  ok(med >= 21 && med <= 29 && sess[0] >= 4 && sess[N - 1] <= 120, 'thời gian ngồi trung vị ~25 phút (4–120)', med);
  ok(ids.every(x => x.name && x.name.length <= 16), 'tên không quá 16 ký tự');
  ok(ids.filter(x => x.lang === 'en').every(x => /^[\x20-\x7e]+$/.test(x.name)), 'tên quốc tế không có chữ Việt');
  // người im lặng gần như không nói, người nói nhiều nói thường xuyên
  const talk = (lvl, kind) => { let n = 0; const p = ids.find(x => x.chat === lvl); for (let i = 0; i < 2000; i++) if (NG.line(p, kind, { hero: 'Duy' }, rng)) n++; return n / 2000; };
  const s0 = talk(0, 'winBig'), s2 = talk(2, 'winBig');
  ok(s0 < .05 && s2 > .4, 'im lặng hiếm nói, nói nhiều hay nói', s0.toFixed(3) + ' / ' + s2.toFixed(3));
  const vi = ids.find(x => x.lang === 'vi' && x.st.nod), en = ids.find(x => x.lang === 'en');
  const lv = NG.line(vi, 'badBeatHero', { hero: 'Nguyễn Hải Duy' }, rng, true), le = NG.line(en, 'hi', {}, rng, true);
  ok(lv && /duy/i.test(lv) && !/[àáảãạăâđèéêìíòóôơùúưỳý]/i.test(lv), 'người gõ không dấu: câu không dấu, gọi tên ngắn của người chơi', lv);
  ok(le && /^[\x20-\x7e\u{1F300}-\u{1FAFF}]+$/u.test(le), 'người nước ngoài chat tiếng Anh', le);
  const tm = NG.typeMs('đen vãi thật sự', rng); ok(tm >= 2000 && tm < 8000 && NG.typeMs('😂', rng) < 1500, 'gõ chữ mất vài giây, emoji nhanh', tm);
  let none = 0, js = []; for (let i = 0; i < 2000; i++) { const m = NG.joinMs(rng); if (m < 0) none++; else js.push(m); }
  ok(none / 2000 > .07 && none / 2000 < .13 && Math.min(...js) >= 3000 && Math.max(...js) <= 20000, 'mời ngồi: chờ 3–20 giây, ~10% không ai nhận', (none / 2000).toFixed(3));
  const afkR = ids.reduce((s, x) => { let n = 0; for (let i = 0; i < 200; i++) if (NG.afk(x, rng)) n++; return s + n; }, 0) / (N * 200);
  ok(afkR > .001 && afkR < .004, 'treo máy hiếm (khoảng 0,2% lượt, vài chục ván mới có một lần)', afkR.toFixed(4));
  // rời bàn: quá giờ thì rời trong vài ván; đang trong giờ thì hiếm khi rời
  const p = ids[5]; let early = 0, late = 0;
  for (let i = 0; i < 3000; i++) { if (NG.leave(p, { min: p.sess * .5, netBB: 0 }, rng)) early++; if (NG.leave(p, { min: p.sess + 1, netBB: 0 }, rng)) late++; }
  ok(early / 3000 < .01 && late / 3000 > .25, 'quá giờ ngồi thì đứng dậy, chưa tới giờ thì hiếm', (early / 3000).toFixed(4) + ' / ' + (late / 3000).toFixed(3));
  const shows = ids.filter(x => NG.showOff(x, { bluff: true, potBB: 12 }, rng)).length / N;
  ok(shows > .08 && shows < .25 && !NG.showOff(ids[0], { bluff: true, potBB: 2 }, rng), 'thắng nhờ tố láo: thỉnh thoảng lật bài khoe; pot nhỏ thì không', shows.toFixed(3));
  // người quen
  const st = { list: [] }, now = Date.UTC(2026, 11, 22);
  NG.regNote(st, ids[1], now, 3, 0); ok(st.list.length === 0, 'ngồi chưa đủ 8 ván thì chưa thành người quen');
  NG.regNote(st, ids[1], now, 12, 45); ok(st.list.length === 1 && st.list[0].met === 1 && NG.greetKind(st.list[0]) === 'backBeef', 'ngồi lâu thành người quen; thua đậm thì gặp lại đòi phục thù');
  for (let i = 10; i < 40; i++) NG.regNote(st, ids[i], now + i * 1000, 10, 0);
  ok(st.list.length === NG.REG_MAX, 'giữ tối đa 15 người quen', st.list.length);
  let got = 0; for (let i = 0; i < 1000; i++) if (NG.regPick(st, now + 3600e3, rng, [])) got++;
  ok(got > 280 && got < 420, 'khoảng 35% lần mời gặp lại người quen', got);
  ok(!NG.regPick(st, now + 60e3, () => 0, []), 'vừa rời bàn thì chưa quay lại ngay');
  const x = st.list[0]; ok(NG.level(x, now + 30 * 864e5) > NG.level(x, now), 'người quen lên cấp dần theo ngày');
}

// ---------- AI Tool: 10 ván miễn phí mỗi ngày, hết thì VIP ----------
section('AI Tool');
{
  const AI = require('./core/aitool.js'), t0 = new Date(2026, 11, 21, 9).getTime(); const st = {};
  let ok10 = 0; for (let h = 0; h < 15; h++) if (AI.use(st, t0, 'h' + h)) ok10++;
  ok(ok10 === 10 && AI.freeLeft(st, t0) === 0, 'mỗi ngày dùng miễn phí đúng 10 ván', ok10 + ' ván');
  ok(AI.use(st, t0, 'h9') && AI.canUse(st, t0, 'h9'), 'ván đang dùng thì dùng tiếp tới hết ván (không trừ thêm)');
  ok(!AI.canUse(st, t0, 'h99'), 'hết lượt thì ván mới không dùng được');
  const t1 = new Date(2026, 11, 22, 0, 5).getTime();
  ok(AI.freeLeft(st, t1) === 10 && AI.canUse(st, t1, 'x'), 'qua ngày mới: đầy lại 10 ván');
  const s2 = { d: AI.dayKey(t0), n: 10 }; AI.buy(s2, t0, 'd1');
  let vv = 0; for (let h = 0; h < 40; h++) if (AI.use(s2, t0 + h * 60e3, 'v' + h)) vv++;
  ok(vv === 40 && AI.isVip(s2, t0 + 23 * 3600e3) && !AI.isVip(s2, t0 + 24 * 3600e3 + 1), 'VIP 1 ngày: hết lượt miễn phí vẫn dùng không giới hạn, đúng 24 giờ', vv + ' ván');
  const s3 = {}; AI.buy(s3, t0, 'd3'); AI.buy(s3, t0, 'w1');
  ok(Math.round((s3.vip - t0) / 864e5) === 10, 'mua thêm thì cộng dồn hạn VIP (3 + 7 = 10 ngày)');
  const s4 = { d: AI.dayKey(t0), n: 10 }; AI.buy(s4, t0, 'd1'); const later = t0 + 864e5 + 1000;
  ok(!AI.isVip(s4, later) && AI.freeLeft(s4, later) === 10, 'hết VIP thì về 10 ván miễn phí');
  ok(AI.PLANS.map(p => p.days).join() === '1,3,7' && AI.PLANS.every(p => p.chips > 0), 'gói VIP: ngày / 3 ngày / tuần, trả bằng chip', AI.PLANS.map(p => p.label + ' ' + p.chips).join(' · '));
}

// ---------- 5. Sit & Go ----------
section('Sit & Go');
for (const size of MD.SIZES) {
  const rng = K.seeded(300 + size), cfg = MD.SNG[0], prizes = MD.prizes(size, cfg.fee);
  ok(prizes.reduce((a, b) => a + b, 0) <= size * cfg.fee && prizes.length === MD.payout(size).length, `thưởng Sit & Go ${size} ghế không vượt tổng phí`, prizes.join('/'));
  const seats = []; for (let i = 0; i < size; i++) seats.push({ id: 'b' + i, name: 'B' + i, stack: cfg.stack });
  const t = T.create({ seats, sb: 10, bb: 20, button: 0 }); let hands = 0, order = [], err = '';
  try {
    while (t.seats.filter(s => s.stack > 0).length > 1 && hands < 3000) {
      const L0 = MD.level(hands); t.sb = L0.sb; t.bb = L0.bb; t.ante = L0.ante;
      T.startHand(t, rng); hands++;
      while (!t.hand.done) { const L = T.legal(t); T.act(t, L.seat, BOT.decide(T.view(t, L.seat), BOT.PERSONAS[L.seat % 10], rng, 'easy')); }
      t.seats.forEach((s, i) => { if (s.stack === 0 && !order.includes(i)) order.push(i); });
    }
  } catch (e) { err = e.message; }
  ok(!err && t.seats.filter(s => s.stack > 0).length === 1 && T.totalChips(t) === size * cfg.stack, `Sit & Go ${size} bot chơi tới khi còn 1 người (${hands} ván, tới cấp ${MD.level(hands).idx + 1})`, err);
}

// ---------- 6. Tỉ lệ thắng, "có thể lên" ----------
section('Tỉ lệ thắng');
{
  const rng = K.seeded(5), aa = EQ.equity(P('As Ad'), [], 1, 4000, rng).eq, sevtwo = EQ.equity(P('7c 2d'), [], 1, 4000, rng).eq;
  ok(Math.abs(aa - .852) < .025, 'AA trước 1 tay ngẫu nhiên ≈ 85%', (aa * 100).toFixed(1) + '%');
  ok(Math.abs(sevtwo - .346) < .025, '72 khác chất ≈ 35%', (sevtwo * 100).toFixed(1) + '%');
  const dr = EQ.draws(P('Kd Kc'), P('Kh 8c 8s'));
  ok(dr.length && dr[0].cat === 7 && dr[0].ranks.join() === 'K' && dr[0].outs === 1, 'ảnh mẫu: K♦K♣ + K♥8♣8♠ → có thể lên Tứ quý (bất kỳ K, 1 lá)', JSON.stringify(dr.map(d => d.name + ':' + d.ranks.join(''))));
  const m = EQ.meter(P('Kd Kc'), P('Kh 8c 8s'), 300, rng);
  ok(m >= 90, 'thanh sức mạnh cù lũ ≥ 90/100', m);
}

// ---------- 6b. Thầy chỉ bài ----------
section('Thầy chỉ bài');
{
  const CO = require('./core/coach.js');
  ok(CO.chen(P('As Ad')) === 20 && CO.chen(P('7c 2d')) <= 0 && CO.chen(P('Ah Kh')) === 12, 'điểm bài khởi đầu: AA 20, AKs 12, 72o thấp', [CO.chen(P('As Ad')), CO.chen(P('Ah Kh')), CO.chen(P('7c 2d'))].join());
  // dựng một ván thật, đẩy tới lượt người chơi ghế 0 rồi hỏi Thầy bằng đúng view của ghế 0
  const mk = (n, rngSeed) => { const t = T.create({ seats: Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: 'P' + i, stack: 10000 })), sb: 50, bb: 100, button: n - 1 }); T.startHand(t, K.seeded(rngSeed)); return t; };
  let bad = 0, seen = 0, kinds = {}, leak = 0;
  for (let sd = 1; sd <= (QUICK ? 60 : 200); sd++) {
    const t = mk(6, sd), rng = K.seeded(sd * 7);
    while (!t.hand.done) {
      const L = T.legal(t); if (!L) break;
      const v = T.view(t, L.seat);
      if (L.seat === 0) {
        if (v.players.some((p, i) => i !== 0 && p && p.cards && !t.hand.done && !t.hand.revealed)) leak++;
        const a = CO.advise(v, { iters: 250, rng }); seen++; kinds[a.best] = (kinds[a.best] || 0) + 1;
        const legalOk = a.best === 'fold' || (a.best === 'check' && L.canCheck) || (a.best === 'call' && L.canCall) || (a.best === 'raise' && L.canRaise && a.to >= L.minTo && a.to <= L.maxTo);
        if (!legalOk || !a.why.length || !(a.need >= 0 && a.need < 1)) bad++;
        const g = CO.grade(a, { type: a.best, to: a.to }); if (!g.ok) bad++;
        T.act(t, 0, { type: a.best, to: a.to });
      } else { const d = BOT.decide(v, BOT.PERSONAS[L.seat % 10], rng); T.act(t, L.seat, d); }
    }
  }
  ok(!bad && seen > 100, `Thầy luôn khuyên một nước hợp lệ, có lý do, và tự chấm đúng (${seen} lượt: ${JSON.stringify(kinds)})`, bad + ' sai');
  ok(!leak, 'Thầy chỉ nhận view của ghế mình: không có bài úp người khác');
  // tình huống cụ thể
  const spot = (hole, board, pot, toCall, opp) => {
    const players = [{ cards: P(hole), inHand: true, stack: 9000 }]; for (let i = 0; i < opp; i++) players.push({ cards: null, inHand: true, folded: false, stack: 9000 });
    return CO.advise({ seat: 0, button: opp, bb: 100, street: board ? ['', '', '', 'flop', 'turn', 'river'][P(board).length] : 'preflop', board: board ? P(board) : [], players,
      legal: { toCall, pot, stack: 9000, bet: 0, highBet: toCall, minTo: Math.max(200, toCall * 2), maxTo: 9000, canRaise: true, canCheck: !toCall, canCall: !!toCall } }, { iters: 3000, rng: K.seeded(9) });
  };
  const flush = spot('Ah 5h', 'Kh 9h 2c', 600, 100, 1);
  ok(flush.best !== 'fold' && flush.outs.n >= 9, 'thiếu 1 lá ra thùng, phải theo rẻ: không khuyên bỏ, đếm ≥ 9 lá ăn', flush.best + ' ' + flush.outs.n);
  const air = spot('7c 2d', 'Ks Qs 9h', 300, 300, 1);
  ok(air.best === 'fold', 'mậu thầu 7 cao trước cược bằng pot: khuyên bỏ', air.best + ' ' + (air.eqA * 100).toFixed(0) + '%');
  const nuts = spot('Ks Kd', 'Kh 8c 2s', 400, 0, 2);
  ok(nuts.best === 'raise', 'sám cô K không ai cược: khuyên tố', nuts.best);
  ok(spot('As Ad', '', 150, 100, 5).best === 'raise' && spot('7c 2d', '', 150, 100, 5).best === 'fold', 'trước flop: AA tố, 72 bỏ');
  const fr = CO.review([{ adv: flush, action: { type: 'fold' } }], { net: -100, folded: true });
  ok(fr.worst && fr.worst.level === 'sai' && /Bỏ bài khi có \d+% mà chỉ cần \d+%/.test(fr.worst.text), 'xem lại: bỏ bài sai thì chỉ ra "Bỏ bài khi có X% mà chỉ cần Y%"', fr.worst && fr.worst.text);
  const gr = CO.review([{ adv: air, action: { type: 'fold' } }], { net: -100, folded: true });
  ok(!gr.worst && gr.stars === 3, 'xem lại: bỏ đúng thì 3 sao');
  // sổ tay đối thủ: Thầy tự học, không biết trước tính cách bot
  ok(CO.strongShown(P('As Ad'), P('Kh 8c 2s')) === 1 && CO.strongShown(P('7c 2d'), P('Ks Qs 9h')) === 0 && CO.strongShown(P('Kd 9c'), P('Kh 8c 2s')) === 1 && CO.strongShown(P('8d 3c'), P('Kh 8c 2s')) === 0,
    'bài đã lật: đôi lớn nhất trở lên là mạnh, đôi nhỏ/mậu thầu là yếu');
  const bk = {}, seats = [null, { key: 'x', name: 'X' }];
  const hand = (cards, tell) => CO.noteHand(bk, { seats, acts: [{ seat: 1, kind: 'raise', street: 'preflop' }, { seat: 1, kind: 'bet', street: 'flop' }], tells: tell ? [{ seat: 1, text: 'gãi tai' }] : [], shown: cards ? { 1: P(cards) } : {}, board: P('Kh 8c 2s 5d 9h') });
  hand('Ks Kd', 1);
  ok(CO.readTell(bk, 'x', 'gãi tai').means === 'unknown', 'mới thấy cử chỉ 1 lần lật bài: Thầy nói chưa biết nghĩa');
  hand('As Ac', 1); hand(null, 1);
  const rt = CO.readTell(bk, 'x', 'gãi tai');
  ok(rt.means === 'strong' && rt.n === 2 && rt.seen === 3, '2 lần lật bài đều mạnh: Thầy học được "mạnh"; ván không lật không tính', JSON.stringify(rt));
  for (let i = 0; i < 6; i++) hand(null, 0);
  const sy = CO.style(bk, 'x');
  ok(sy && sy.tags.indexOf('hay tố') >= 0 && sy.tags.indexOf('chơi rất nhiều tay') >= 0, 'sau 8 ván: nhận ra người chơi nhiều tay và hay tố', sy && sy.say);
  ok(!CO.style({ y: { name: 'Y', hands: 5, vpip: 5, pfr: 5, agg: 5, pas: 0, tells: {} } }, 'y'), 'chưa đủ 8 ván thì chưa kết luận lối chơi');
  const tspot = means => CO.advise({ seat: 0, button: 1, bb: 100, street: 'flop', board: P('Kh 8c 2s'), players: [{ cards: P('8d 8h'.replace('8h', '9h')), inHand: true, stack: 9000 }, { cards: null, inHand: true, stack: 9000 }],
    legal: { toCall: 300, pot: 600, stack: 9000, bet: 0, highBet: 300, minTo: 600, maxTo: 9000, canRaise: true, canCheck: false, canCall: true } }, { iters: 3000, rng: K.seeded(5), tells: [{ name: 'X', text: 'gãi tai', means, n: 3, k: means === 'strong' ? 3 : 0, seen: 3 }] });
  const tb = tspot('bluff'), ts = tspot('strong');
  ok(tb.eqA > ts.eqA + .05 && tb.why.some(w => /tố lừa/.test(w)), `cử chỉ đã học làm đổi tỉ lệ thắng: biết hay tố lừa ${Math.round(tb.eqA * 100)}% > biết bài mạnh ${Math.round(ts.eqA * 100)}%`);
  // chạy thật với bot: sổ tay chỉ ghi từ view của ghế mình + hành động công khai
  const book = {}; let shownBad = 0;
  for (let sd = 1; sd <= (QUICK ? 80 : 400); sd++) {
    const t = T.create({ seats: Array.from({ length: 6 }, (_, i) => ({ id: i ? BOT.PERSONAS[i - 1].id : 'me', name: 'P' + i, stack: 10000 })), sb: 50, bb: 100, button: sd % 6 });
    T.startHand(t, K.seeded(sd + 900)); const rng = K.seeded(sd * 3), tl = [];
    while (!t.hand.done) {
      const L = T.legal(t); if (!L) break;
      const v = T.view(t, L.seat), d = BOT.decide(v, BOT.PERSONAS[L.seat ? L.seat - 1 : 7], rng);
      if (L.seat && d.tell && t.hand.street > 0) tl.push({ seat: L.seat, text: d.tell.text });
      T.act(t, L.seat, d);
    }
    const v = T.view(t, 0), shown = {}, acts = []; let st = 'preflop';
    v.players.forEach((p, i) => { if (i && p.cards) { shown[i] = p.cards; if (t.hand.p[i].folded) shownBad++; } });
    t.hand.events.forEach(e => { if (e.t === 'street') st = e.street; if (e.t === 'act') acts.push({ seat: e.seat, kind: e.kind, street: st }); });
    CO.noteHand(book, { seats: v.players.map((p, i) => i ? { key: p.id, name: p.name } : null), acts, tells: tl, shown, board: v.board });
  }
  ok(!shownBad, 'sổ tay không bao giờ có bài của người đã bỏ (chỉ bài lật ở showdown)');
  const rh = CO.readTell(book, 'hung', 'nghĩ rất lâu'), sh = CO.style(book, 'hung'), sv = CO.style(book, 'vy');
  ok(rh.means !== 'bluff' && sh && sv && sv.vpip > sh.vpip, `học thật qua ván: Lão Hùng nghĩ rất lâu = ${rh.means} (${rh.k}/${rh.n}); Vy vào bài ${Math.round(sv.vpip * 100)}% > Hùng ${Math.round(sh.vpip * 100)}%`);
}

// ---------- 7. Ví, nhiệm vụ ----------
section('Ví và nhiệm vụ');
{
  let s = ECO.fresh();
  ok(s.chips === ECO.START_CHIPS && s.gold === 0 && !('gems' in s), 'ví mới: có chip khởi đầu, chưa có vàng, không còn ngọc');
  const g1 = ECO.login(s, '2026-12-20'); ECO.login(s, '2026-12-20'); const g2 = ECO.login(s, '2026-12-21'); ECO.login(s, '2026-12-23');
  ok(g1.day === 1 && g2.day === 2 && s.login.streak === 1, 'quà đăng nhập: không nhận 2 lần/ngày, đứt chuỗi thì về ngày 1');
  ok(ECO.bailout(s, '2026-12-23', 0) !== null, 'còn chip thì không được cứu trợ');
  s.chips = 0; const now = Date.now();
  ok(ECO.bailout(s, '2026-12-23', now) === null && s.chips === ECO.BAIL.amount, 'hết chip: được cứu trợ');
  s.chips = 0; ok(ECO.bailout(s, '2026-12-23', now + 60e3) !== null, 'cứu trợ phải cách nhau vài giờ');
  s.chips = 500; ok(ECO.throwItem(s, 'cake', 100) !== null && s.chips === 500, 'không đủ chip thì không ném được (bánh kem 10 BB)');
  ok(ECO.throwItem(s, 'rose', 100) === null && s.chips === 400, 'ném hoa hồng ở bàn 50/100 trừ 1 BB = 100 chip');
  s.chips = 1e6; ok(ECO.throwItem(s, 'cake', 50000) === null && s.chips === 1e6 - 500000, 'giá ném theo mức cược bàn: bánh kem ở bàn 25K/50K = 500K chip');
  ok(ECO.throwCost('rose', 0) === 100, 'giá ném tối thiểu 100 chip');
  ok(ECO.buy(s, 'frame-quads') !== null, 'khung Tứ Quý không mua được, chỉ mở bằng thành tích');
  s.gold = 10; ok(ECO.buy(s, 'frame-gold') !== null && s.gold === 10 && !ECO.owns(s, 'frame-gold'), 'trang trí: thiếu vàng thì không mua được');
  s.gold = 140; ok(ECO.buy(s, 'frame-gold') === null && s.gold === 20 && ECO.owns(s, 'frame-gold'), 'trang trí mua bằng vàng (Khung Vàng 120 vàng)');
  ok(!('EXCHANGE' in ECO) && !('SELL' in ECO) && !('exchange' in ECO) && !('addGold' in ECO), 'hai app: không còn đường đổi Chip và Vàng');
  ok(ECO.COSMETIC.filter(c => !ECO.isPlaza(c)).every(c => c.chips > 0 || c.gold <= 0), 'hai app: đồ của Card không món nào bán bằng Vàng');
  ok(ECO.LOGIN.concat(ECO.DAILY_POOL, ECO.MAIN, ECO.SIDE).every(x => x.chips > 0 && !('gold' in x)), 'hai app: thưởng trong Card chỉ có Chip');
  { const w = ECO.fresh(); w.chips = 130000; w.gold = 7; const p = ECO.price('frame-gold', '2027-03-01', 'card'), g = ECO.price('frame-gold', '2027-03-01');
    ok(p.cur === 'chips' && p.n === g.n * ECO.ITEM_CHIPS && g.cur === 'gold' && ECO.buy(w, 'frame-gold', '2027-03-01', 'card') === null && w.gold === 7 && w.chips === 130000 - p.n && ECO.owns(w, 'frame-gold'), 'hai app: mua khung trong Card trả Chip, không đụng Vàng'); }
  { // Shop mới: 5 tầng, giá theo tầng, Vàng hoặc Chip, món nổi bật, bộ trọn gói
    const C = ECO.COSMETIC, ids = new Set(C.map(c => c.id));
    ok(ids.size === C.length && C.every(c => c.tier >= 1 && c.tier <= 5 && ECO.TIERS[c.tier] && c.desc && ['felt', 'back', 'frame', 'chip', 'card', 'avatar', 'title', 'music', 'room', 'tank', 'parrot', 'cat', 'bubble', 'sticker', 'icon'].includes(c.slot)), 'shop: mỗi món có id riêng, tầng 1–5, mô tả, đúng ô');
    ok(C.every(c => (c.chips > 0) !== (typeof c.gold === 'number')), 'shop: mỗi món trả bằng đúng một loại tiền (Vàng hoặc Chip)');
    ok([1, 2, 3, 4, 5].every(t => C.some(c => c.tier === t)) && C.length >= 30, 'shop: đủ 5 tầng, ít nhất 30 món');
    const avg = t => { const g = C.filter(c => c.tier === t && (c.gold > 0 || c.chips)).map(c => c.gold || c.chips / ECO.ITEM_CHIPS); return g.reduce((a, b) => a + b, 0) / g.length; };
    ok(avg(1) < avg(2) && avg(2) < avg(3) && avg(3) < avg(4) && avg(4) < avg(5), 'shop: tầng càng cao giá Vàng càng đắt');
    ok(Object.keys(ECO.DEFAULT).every(k => ECO.owns(ECO.fresh(), ECO.DEFAULT[k])), 'shop: món mặc định có sẵn');
    const sh = ECO.fresh(); sh.chips = 30000; ok(ECO.buy(sh, 'felt-moss') !== null && sh.chips === 30000 && !ECO.owns(sh, 'felt-moss'), 'shop: thiếu chip thì không mua được món giá Chip');
    sh.chips = 100000; sh.gold = 0; ok(ECO.buy(sh, 'felt-moss') === null && sh.chips === 60000 && sh.gold === 0 && ECO.owns(sh, 'felt-moss'), 'shop: món giá Chip trừ chip, không trừ vàng');
    ok(ECO.buy(sh, 'felt-moss') === 'Đã có', 'shop: không mua trùng');
    const f1 = ECO.featured('2026-12-22'), f2 = ECO.featured('2026-12-23');
    ok(f1.length === 3 && new Set(f1).size === 3 && f1.every(id => ECO.item(id).tier >= 3 && ECO.item(id).chips > 0), 'shop: 3 món nổi bật khác nhau, tầng Sử thi trở lên');
    ok(JSON.stringify(f1) === JSON.stringify(ECO.featured('2026-12-22')) && JSON.stringify(f1) !== JSON.stringify(f2), 'shop: món nổi bật cố định trong ngày, đổi qua ngày');
    const fp = ECO.price(f1[0], '2026-12-22'), it = ECO.item(f1[0]);
    ok(fp.was === it.chips && fp.n === Math.round(it.chips * .8), 'shop: món nổi bật giảm 20%');
    sh.chips = fp.n; ok(ECO.buy(sh, f1[0], '2026-12-22') === null && sh.chips === 0, 'shop: mua món nổi bật trả giá đã giảm');
    const b0 = ECO.bundlePrice(ECO.fresh(), 'b-night'), sum = ECO.bundle('b-night').items.reduce((a, k) => a + ECO.item(k).chips, 0);
    ok(b0.cur === 'chips' && b0.was === sum && b0.n === Math.round(sum * .8) && b0.left === ECO.bundle('b-night').items.length, 'shop: bộ trọn gói giảm 20% tổng giá');
    const bs = ECO.fresh(); bs.owned['felt-onyx'] = 1; const bp = ECO.bundlePrice(bs, 'b-night');
    ok(bp.left === b0.left - 1 && bp.was === sum - ECO.item('felt-onyx').chips, 'shop: món đã có không tính vào giá bộ');
    bs.chips = bp.n - 1; ok(ECO.buyBundle(bs, 'b-night') !== null && !ECO.owns(bs, 'back-ruby'), 'shop: thiếu chip không mua được bộ');
    bs.chips = bp.n; ok(ECO.buyBundle(bs, 'b-night') === null && bs.chips === 0 && ECO.bundle('b-night').items.every(k => ECO.owns(bs, k)), 'shop: mua bộ có đủ các món');
    ok(ECO.buyBundle(bs, 'b-night') === 'Đã có cả bộ', 'shop: không mua lại bộ đã đủ');
    ok(ECO.BUNDLES.every(b => b.items.every(k => ECO.item(k).slot !== 'frame')) && Array.from({ length: 40 }, (_, i) => ECO.featured(new Date(Date.UTC(2026, 11, 22 + i)).toISOString().slice(0, 10))).flat().every(k => ECO.item(k).slot !== 'frame'), 'shop: khung ảnh bán ở Plaza, không nằm trong bộ hay món nổi bật của Card');
    ok(ECO.BUNDLES.every(b => b.items.every(k => ECO.item(k) && ECO.item(k).chips > 0)), 'shop: bộ của Card chỉ gồm món mua bằng Chip');
    ok(C.filter(c => c.slot === 'chip' && c.id !== 'chip-classic').every(c => c.look && c.look.den.length === 5), 'shop: mỗi bộ chip có đủ 5 màu mệnh giá');
    ok(C.filter(c => c.slot === 'felt').every(c => c.look && c.look.c.length === 3), 'shop: mỗi mặt bàn có đủ 3 màu nỉ');
  }
  { // Shop Plaza (docs/KE-HOACH-SHOP.md): giảm giá, quà, trọn bộ, đồ đeo cho người khác xem
    const Q = require('../world/kit/quests.js'), P = ECO.COSMETIC.filter(ECO.isPlaza), ngay = i => new Date(Date.UTC(2026, 11, 28 + i)).toISOString().slice(0, 10);
    const ach = Q.view({ getItem: () => null, setItem() {} }, '2026-12-22').ach.map(a => a.id).concat(Q.CARD_ACH);      // CARD_ACH: việc Card làm từ trước khi tách app, ai đạt rồi vẫn được món
    ok(P.filter(c => c.ach).length === 14 && P.filter(c => c.ach).every(c => c.gold === -1 && ach.includes(c.ach)), 'Shop Plaza: món thưởng gắn với thành tựu có thật, không bán');
    ok(P.filter(c => c.slot === 'title' && c.id !== 'title-none').every(c => c.gold === -1), 'Shop Plaza: danh hiệu không bán');
    ok(P.filter(c => c.gold > 0 && !['frame', 'room', 'tank', 'parrot', 'cat', 'bubble', 'sticker', 'icon'].includes(c.slot)).reduce((a, c) => a + c.gold, 0) === 5460, 'Shop Plaza: 19 món mới đúng 5.460 Vàng');
    { const r = ECO.fresh(), cu = JSON.parse(ECO.pack(r)); ok(ECO.item('room-jade').gold === 320 && ECO.item('room-jade').ra === '2026-12-23' && ECO.isPlaza(ECO.item('room-jade')) && ECO.owns(r, 'room-none') && r.eq.room === 'room-none', 'Shop Plaza: nội thất Ngọc lục 320 Vàng, bộ gốc miễn phí và mặc định');
      const d = JSON.parse(cu.d); delete d.eq.room; const s2 = ECO.unpack(ECO.pack(d)); ok(s2.eq.room === 'room-none', 'Shop Plaza: ví cũ chưa có eq.room tự về nội thất gốc');
      r.gold = ECO.price('room-jade', '2027-03-01').n; ok(ECO.buy(r, 'room-jade', '2027-03-01') === null && r.gold === 0 && ECO.equip(r, 'room-jade') === null && !('room' in ECO.look(r, 7)) && !JSON.stringify(ECO.look(r, 7)).includes('room'), 'Shop Plaza: mua, đeo nội thất; đồ này không gửi cho người khác'); }
    { ok(ECO.item('room-night').gold === 720 && ECO.item('room-gold').gold === 1800 && ECO.item('pet-parrot').gold === 320 && ECO.item('pet-cat').gold === 650 && ['room-night', 'room-gold', 'pet-parrot', 'pet-cat'].every(k => ECO.isPlaza(ECO.item(k)) && ECO.item(k).ra === '2026-12-23'), 'Shop Plaza: giá bộ Đêm lam, Hoàng kim, vẹt, mèo');
      const r = ECO.fresh(), d = JSON.parse(JSON.parse(ECO.pack(r)).d); delete d.eq.parrot; delete d.eq.cat; const cu = ECO.unpack(ECO.pack(d)); ok(cu.eq.parrot === 'parrot-none' && cu.eq.cat === 'cat-none', 'Shop Plaza: ví cũ chưa có ô thú nuôi tự về đang cất');
      r.gold = 2770; ok(ECO.equip(r, 'pet-cat') === 'Chưa sở hữu' && ['pet-parrot', 'pet-cat', 'room-gold'].every(k => ECO.buy(r, k, '2027-03-01') === null) && r.gold === 0 && ECO.buy(r, 'room-night', '2027-03-01') !== null, 'Shop Plaza: mua thú nuôi và bộ Hoàng kim, thiếu Vàng thì không mua được');
      ok(ECO.equip(r, 'pet-parrot') === null && ECO.equip(r, 'pet-cat') === null && r.eq.parrot === 'pet-parrot' && r.eq.cat === 'pet-cat', 'Shop Plaza: nuôi cả vẹt lẫn mèo cùng lúc'); ok(ECO.equip(r, 'parrot-none') === null && r.eq.parrot === 'parrot-none' && r.eq.cat === 'pet-cat' && ECO.owns(r, 'pet-parrot'), 'Shop Plaza: cất vẹt, mèo vẫn ở, không mất món đã mua'); }
    { const r = ECO.fresh(), d = JSON.parse(JSON.parse(ECO.pack(r)).d); delete d.eq.tank; ok(ECO.unpack(ECO.pack(d)).eq.tank === 'tank-none' && ECO.owns(r, 'tank-none') && ECO.item('tank-cong').gold === 320 && ECO.item('tank-cau').gold === 650 && ['tank-none', 'tank-cong', 'tank-cau'].every(k => ECO.isPlaza(ECO.item(k))), 'Shop Plaza: Trụ kính có sẵn, ví cũ tự về Trụ kính, giá Kính cong và Cầu ngọc');
      r.gold = 320; ok(ECO.equip(r, 'tank-cong') === 'Chưa sở hữu' && ECO.buy(r, 'tank-cong', '2027-03-01') === null && r.gold === 0 && ECO.buy(r, 'tank-cau', '2027-03-01') !== null && ECO.equip(r, 'tank-cong') === null && r.eq.tank === 'tank-cong' && !JSON.stringify(ECO.look(r, 7)).includes('tank') && ECO.equip(r, 'tank-none') === null && ECO.owns(r, 'tank-cong'), 'Shop Plaza: mua, đặt, đổi dáng bể; đổi về vẫn giữ món đã mua'); }
    { const G = { 'stk-cat': 110, 'stk-parrot': 280, 'bubble-night': 40, 'bubble-velvet': 110, 'bubble-pearl': 120 }; ok(Object.keys(G).every(k => ECO.item(k).gold === G[k] && ECO.isPlaza(ECO.item(k))), 'Shop Plaza: giá hai gói nhãn dán và ba bong bóng');
      ok(Object.keys(ECO.STICKER).length === 14 && Object.keys(ECO.STICKER).every(k => G[ECO.STICKER[k].pack] && require('fs').existsSync(require('path').join(__dirname, '../chung/img/stk/' + k + '.webp'))), 'Shop Plaza: nhãn dán nào cũng có gói và có hình');
      ok(ECO.sticker('meo-gg').pack === 'stk-cat' && !ECO.sticker('toString') && !ECO.sticker('la') && !ECO.sticker(1) && ECO.bubble('bubble-pearl') === 'bubble-pearl' && !ECO.bubble('bubble-none') && !ECO.bubble('frame-gold') && !ECO.bubble('la'), 'Shop Plaza: mã nhãn dán, bong bóng lạ bị bỏ'); }
    { const I = P.filter(c => c.slot === 'icon'), ma = require('fs').readFileSync(require('path').join(__dirname, '../world/kit/icons.js'), 'utf8'); ok(I.map(c => c.gold).join() === '0,110,120,280' && I.every(c => new RegExp('^    ' + c.id.slice(5) + ': \\{ tim:', 'm').test(ma)), 'Shop Plaza: bốn bộ icon đúng giá, bộ nào cũng có màu trong kit/icons.js');
      const r = ECO.fresh(), d = JSON.parse(JSON.parse(ECO.pack(r)).d); delete d.eq.icon; ok(ECO.unpack(ECO.pack(d)).eq.icon === 'icon-ruby', 'Shop Plaza: ví cũ chưa có bộ icon tự về Ruby');
      r.gold = 280; ok(ECO.equip(r, 'icon-dem') === 'Chưa sở hữu' && ECO.buy(r, 'icon-dem', '2027-03-01') === null && r.gold === 0 && ECO.equip(r, 'icon-dem') === null && !JSON.stringify(ECO.look(r, 7)).includes('icon'), 'Shop Plaza: mua, dùng bộ icon; đồ này không gửi cho người khác'); }
    const tuan = [0, 1, 2, 3, 4].map(i => ECO.weekly(ngay(i * 7)));
    ok(tuan.every(t => t.length === 2 && t[0] !== t[1]) && JSON.stringify(ECO.weekly(ngay(0))) === JSON.stringify(ECO.weekly(ngay(6))) && JSON.stringify(tuan[0]) !== JSON.stringify(tuan[1]), 'Shop Plaza: 2 món giảm giá, giữ cả tuần, đổi thứ Hai', tuan);
    ok(tuan.flat().every(k => ECO.item(k).gold > 0 && !ECO.item(k).cho), 'Shop Plaza: không giảm giá món chưa bán');
    ok(ECO.price('nhac-card', '2026-12-22').n === 32 && ECO.price('nhac-card', '2027-01-04').n === 32 && ECO.isNew(ECO.item('nhac-card'), '2027-01-05') === false, 'Shop Plaza: giá ra mắt giảm 20% trong 14 ngày');
    ok(Array.from({ length: 60 }, (_, i) => P.filter(c => c.gold > 0).map(c => ECO.price(c.id, ngay(i)))).flat().every(p => !p.was || p.n === Math.round(p.was * .8)), 'Shop Plaza: hai kiểu giảm giá không cộng dồn');
    const s = ECO.fresh(), giu = ['card-silk', 'card-garden'].map(ECO.item); s.gold = 9999; giu.forEach(c => { c.cho = 1; });          // giả như hai thẻ chưa có hình
    ok(giu.every(c => ECO.buy(s, c.id) !== null && ECO.gift(s, c.id) !== null) && s.gold === 9999 && !s.gift, 'Shop Plaza: món chưa có hình thì không mua, không nhận được');
    ok(!ECO.bundleReady(ECO.bundle('pb-garden')) && ECO.buyBundle(s, 'pb-garden') !== null && s.gold === 9999, 'Shop Plaza: bộ chưa đủ hình thì chưa bán');
    giu.forEach(c => { delete c.cho; }); { const fs = require('fs'), D = require('../tools/duong.js'); ok(P.filter(c => !c.cho && (c.slot === 'avatar' || (c.slot === 'card' && c.id !== 'card-none'))).every(c => fs.existsSync(D.tep('img/' + c.id + '.webp'))), 'Shop Plaza: thẻ và ảnh đang bán đều có tệp hình'); }
    ok(ECO.bundlePrice(s, 'pb-garden').n === 424 && ECO.bundlePrice(s, 'pb-palace').n === 2400, 'Shop Plaza: giá trọn bộ 424 và 2.400');
    ok(Array.from({ length: 60 }, (_, i) => ECO.PBUNDLES.map(b => { const f = ECO.fresh(), d = ngay(i), le = b.items.reduce((a, k) => a + ECO.price(k, d).n, 0); return ECO.bundlePrice(f, b.id, d).n === Math.round(le * .8); })).flat().every(Boolean), 'Shop Plaza: ngày nào trọn bộ cũng rẻ hơn mua lẻ 20%');
    ok(ECO.gift(s, 'card-palace') !== null && ECO.gift(s, 'card-silk') === null && s.gold === 9999 && ECO.owns(s, 'card-silk') && ECO.gift(s, 'card-slate') !== null, 'Shop Plaza: quà đầu là một thẻ tầng Thường, chỉ một lần');
    ECO.equip(s, 'card-silk'); const lk = ECO.look(s, 7); ok(lk.fr === 'frame-rank' && lk.cd === 'card-silk' && !lk.tt, 'đồ đang đeo gửi đi: khung, thẻ, danh hiệu', lk);
    ok(JSON.stringify(ECO.cleanLook({ fr: 'card-silk', cd: '<b>', tt: 'title-champ', x: 1 })) === '{"tt":"title-champ"}', 'mã lạ hoặc sai loại bị bỏ');
    ok(ECO.frameSee('frame-rank', 7) === 'frame-rk3' && ECO.frameSee('', 20) === 'frame-rk0' && ECO.frameSee('', 0) === '' && ECO.frameSee('frame-none', 7) === '' && ECO.frameSee('frame-gold', 7) === 'frame-gold', 'khung vẽ cho người khác đúng theo mã và rank');
    const bl = Array.from({ length: 200 }, (_, i) => ECO.botLook('nguoi' + i)); ok(bl.every(b => b.fr && JSON.stringify(b) === JSON.stringify(ECO.cleanLook(b))) && bl.filter(b => b.fr === 'frame-rank').length > 100 && new Set(bl.map(b => b.fr)).size > 3 && JSON.stringify(ECO.botLook('a')) === JSON.stringify(ECO.botLook('a')), 'người máy đeo đồ hợp lệ, cố định theo tên');
  }
  const lg = ECO.fresh(), lgr = ECO.login(lg, '2026-12-20'); ok(lgr.chips === ECO.LOGIN[0].chips && lg.chips === ECO.START_CHIPS + lgr.chips && lg.gold === 0, 'quà đăng nhập cho chip');
  ECO.record(s, '2026-12-23', { cat7: 1 });
  ok(ECO.claim(s, '2026-12-23', 'side', 'win-quads') && ECO.owns(s, 'frame-quads'), 'thắng Tứ quý mở khung Tứ Quý');
  ok(ECO.claim(s, '2026-12-23', 'side', 'win-quads') === null, 'không nhận thưởng hai lần');
  const q = ECO.quests(s, '2026-12-23');
  ok(q.daily.length === 3 && new Set(q.daily.map(x => x.id)).size === 3, 'mỗi ngày 3 nhiệm vụ khác nhau');
  ok(q.main && q.main.id === 'm1', 'nhiệm vụ chính bắt đầu ở bước 1');
  ECO.record(s, '2026-12-23', { hand: 1 }); const r = ECO.claim(s, '2026-12-23', 'main', 'm1');
  ok(r && r.chips === ECO.MAIN[0].chips && !('gold' in r) && !('gems' in r) && ECO.quests(s, '2026-12-23').main.id === 'm2', 'xong nhiệm vụ chính 1 → thưởng chip, sang bước 2');
  const packed = ECO.pack(s), back = ECO.unpack(packed);
  ok(back.gold === s.gold && back.chips === s.chips && back.owned['frame-quads'] === 1, 'đóng gói / mở ví giữ nguyên');
  const o = JSON.parse(packed); o.d = o.d.replace('"gold":' + s.gold, '"gold":99999'); const tampered = JSON.stringify(o);
  ok(ECO.unpack(tampered).gold === 0, 'sửa tay ví bị phát hiện → ví mới');
  const old = ECO.fresh(); delete old.gold; old.gems = 37; old.earnedGems = 40; const oc = old.chips; const mv = ECO.unpack(ECO.pack(old));
  ok(!('gems' in mv) && mv.chips === oc + 37 * ECO.GEM_CHIPS && mv.gold === 0 && mv.gemsMoved.gems === 37, 'ví cũ còn ngọc: đổi một lần sang chip');
  ok(ECO.unpack(ECO.pack(mv)).chips === mv.chips, 'đã đổi ngọc rồi thì mở lại không cộng thêm');
}
{ // két chip, máy xèng, xếp hạng tuần
  const s = ECO.fresh(), t0 = Date.parse('2026-12-21T10:00:00');
  ok(ECO.openChest(s, t0) === ECO.CHEST.chips && ECO.openChest(s, t0 + 60e3) === null && ECO.chestLeft(s, t0 + 60e3) > 0, 'két chip: mở được rồi phải chờ');
  ok(ECO.openChest(s, t0 + ECO.CHEST.gapMs) === ECO.CHEST.chips, 'két chip: đủ 2 giờ mở lại được');
  const c0 = s.chips; let fr = 0; while (typeof ECO.spin(s, '2026-12-21', 0, Math.random, true) !== 'string') fr++;
  ok(fr === ECO.SLOT.freePerDay && s.chips >= c0, 'máy xèng: đúng số lượt miễn phí, không trừ chip');
  s.chips = 100; ok(typeof ECO.spin(s, '2026-12-21', 500) === 'string' && s.chips === 100, 'máy xèng: thiếu chip không quay được');
  ok(typeof ECO.spin(s, '2026-12-21', 777) === 'string', 'máy xèng: mức cược lạ bị chặn');
  const g = [['luma', 'J', 'Q'], ['luma', 'K', 'Q'], ['luma', 'A', 'Q']], ev = ECO.slotEval(g, 1000);
  ok(ev.win === (ECO.SLOT.PAY3.luma + ECO.SLOT.PAY3.Q) * 200, 'máy xèng: tính đúng đường thắng');
  const m = ECO.fresh(); m.chips = 1e12; const rng = ECO.seeded('rtp'); let bet = 0, win = 0;
  for (let i = 0; i < (QUICK ? 60000 : 300000); i++) { win += ECO.spin(m, 'd', 1000, rng).win; bet += 1000; }
  ok(win / bet > .88 && win / bet < .99, 'máy xèng: tỉ lệ trả ' + (win / bet * 100).toFixed(1) + '% (88–99%)');
  const gq = ECO.fresh(); gq.chips = 1e12; const rg = ECO.seeded('g'); let gb = 0, gw = 0;
  for (let i = 0; i < (QUICK ? 40000 : 200000); i++) { for (const k of ['black', 'ace', 'joker']) { gw += ECO.guess(gq, 'd', k, 1000, rg).win; gb += 1000; } }
  ok(gw / gb > .88 && gw / gb < .99, 'đoán lá: tỉ lệ trả ' + (gw / gb * 100).toFixed(1) + '%');
  const gf = ECO.fresh(), gc = gf.chips; let gn = 0; while (typeof ECO.guess(gf, 'd', 'red', 0, Math.random, true) !== 'string') gn++;
  ok(gn === ECO.GUESS.freePerDay && gf.chips >= gc, 'đoán lá: đúng số lượt miễn phí');
  ok(ECO.guess(gf, 'd', 'red', 1000, () => 52 / 54 + .001).hit === false, 'đoán lá: Joker không tính là Đỏ');
  const em = ECO.fresh(); ok(ECO.emotes(em).filter(e => e.open).length === ECO.EMO.free, 'cảm xúc: ví mới có đúng 6 cái mở sẵn');
  em.stats.hand = 30; em.days = 2; em.prof = { won: 20000 }; ok(ECO.emotes(em).filter(e => e.open).length === ECO.EMO.free + 2 + 1 + 1, 'cảm xúc: đạt mốc thì mở thêm');
}
{
  const SY = SYNC.create({ keys: ['lpWallet', 'lpPrefs'], localFirst: { lpPrefs: 1 }, merge: { lpWallet: 'earned' } });
  const a = SY.collect(k => ({ lpWallet: JSON.stringify({ earned: 50, owned: { x: 1 } }), lpPrefs: '{"sfx":false}' })[k]);
  const b = { v: 1, k: { lpWallet: JSON.stringify({ earned: 80, owned: { y: 1 } }), lpPrefs: '{"sfx":true}' } };
  const m = SY.merge(a, b), w = JSON.parse(m.k.lpWallet);
  ok(w.earned === 80 && w.owned.x && w.owned.y && m.k.lpPrefs === '{"sfx":false}', 'đồng bộ: lấy ví kiếm nhiều hơn, gộp đồ, cài đặt giữ của máy');
}

section('Hướng dẫn tương tác (8 bài), đố nhanh ở màn chờ');
// ----- tiến trình riêng của Card: việc tuần, rương, thành tích, cấp (core/tientrinh.js) -----
{
  const TT = require('./core/tientrinh.js'), N = '2026-12-22', W1 = '2026-12-21', W2 = '2026-12-28', x = (s, w, g) => TT.xem(s, N, w || W1, g), s = ECO.fresh();
  const ids = TT.THEM.map(a => a.id).concat(ECO.SIDE.map(a => a.id), [].concat(...TT.TUAN).map(a => a.id)); ok(new Set(ids).size === ids.length && [].concat(...TT.TUAN, TT.THEM).every(a => a.chips > 0 && a.n > 0 && !('gold' in a)), 'tiến trình: mã không trùng, thưởng chỉ có Chip');
  ok(TT.THEM.map(a => a.mo).concat(Object.values(TT.MO_SIDE)).filter(Boolean).every(k => { const it = ECO.item(k); return it && it.gold === -1; }), 'tiến trình: món mở ra đều là món không bán');
  s.stats.win = 500; x(s); ok(x(s).tuan.length === 4 && x(s).tuan.every(a => a.prog === 0), 'tuần: chỉ tính từ lúc bắt đầu tuần');
  const v = TT.viecTuan(W1); v.forEach(a => { s.stats[a.k] = (s.stats[a.k] || 0) + a.n; }); const c0 = s.chips; let c = 0;
  ok(TT.nhan(s, N, W1, 'rt', 'rt') === TT.RUONG_TUAN, 'tuần: xong cả 4 việc thì mở được rương dù chưa nhận từng việc'); v.slice(0, 3).forEach(a => { c += TT.nhan(s, N, W1, 'tuan', a.id); });
  ok(c === v.slice(0, 3).reduce((t, a) => t + a.chips, 0) && s.chips === c0 + c + TT.RUONG_TUAN && TT.nhan(s, N, W1, 'tuan', v[0].id) === 0 && TT.nhan(s, N, W1, 'rt', 'rt') === 0, 'tuần: nhận một lần');
  const y = x(s, W2); ok(y.no && y.no.chips === v[3].chips && y.tuan.every(a => a.prog === 0 && !a.claimed) && TT.nhan(s, N, W2, 'no', 'no') === v[3].chips && !x(s, W2).no, 'tuần mới: việc xong chưa nhận được giữ lại, nhận một lần');
  const d = ECO.fresh(); ok(TT.nhan(d, N, W1, 'rn', 'rn') === 0, 'rương ngày: chưa xong thì chưa mở'); ECO.record(d, N, { hand: 20, win: 9, sd: 9, allin: 9, sng: 9, sngTop: 9, throw: 9, coach: 9, cat5: 9 });
  x(d).daily.forEach(a => TT.nhan(d, N, W1, 'daily', a.id)); ok(d.stats.dq === 3 && TT.nhan(d, N, W1, 'rn', 'rn') === TT.RUONG_NGAY && TT.nhan(d, N, W1, 'rn', 'rn') === 0, 'rương ngày: xong 3 việc, mở một lần');
  ok(TT.xem(d, '2026-12-23', W1).ngay.claimed === false && TT.xem(d, '2026-12-23', W1).ngay.prog === 0, 'rương ngày: sang ngày mới tính lại');
  const k = ECO.fresh(); ok(TT.capCua(k).lv === 1 && x(k).cap.chips === 0, 'cấp: người mới cấp 1, chưa có quà'); k.stats.hand = 45; ok(TT.capCua(k).lv === 4 && TT.nhan(k, N, W1, 'cap', 'cap') === TT.quaCap(2) + TT.quaCap(3) + TT.quaCap(4) && TT.nhan(k, N, W1, 'cap', 'cap') === 0 && k.cap === 4, 'cấp: quà dồn, nhận một lần');
  ok(TT.traoMon(k, N, W1, { bac: 20, ban: 0 }).length === 0 && TT.traoMon(k, N, W1, { bac: 1, ban: 5 }).sort().join() === 'card-a-diamond,title-host,title-top' && !TT.traoMon(k, N, W1, { bac: 1, ban: 5 }).length && ECO.equip(k, 'title-top') === null, 'thành tích: mở danh hiệu, thẻ tên, đeo được');
  const z = ECO.unpack(ECO.pack(s)); ok(JSON.stringify(z.tuan) === JSON.stringify(s.tuan) && z.eq.title === 'title-none', 'tiến trình: lưu và mở lại còn nguyên');
  const b = ECO.fresh(); b.chips = 1e7; b.gold = 5; const p = ECO.bundlePrice(b, 'pb-garden', '2027-03-01', 'card'), g = ECO.bundlePrice(b, 'pb-garden', '2027-03-01'); ok(p.cur === 'chips' && p.n === g.n * ECO.ITEM_CHIPS && ECO.buyBundle(b, 'pb-garden', '2027-03-01', 'card') === null && b.chips === 1e7 - p.n && b.gold === 5, 'trọn bộ khung, thẻ, ảnh: trong Card trả Chip, không đụng Vàng');
}

{
  const HD = require('./core/hd.js');
  ok(HD.LESSONS.length === 8 && new Set(HD.LESSONS.map(L => L.id)).size === 8 && HD.LESSONS.every((L, i, a) => HD.CHANG[L.chang] && (!i || a[i - 1].chang <= L.chang)), 'có 8 bài hướng dẫn, xếp theo chặng');
  ok(HD.ke({}) === 0 && HD.ke({ h1: 1 }) === 1 && HD.LESSONS[HD.ke({ h1: 1 }, 'h6')].id === 'h6' && HD.ke({ h6: 1 }, 'h6') === 0 && HD.ke(Object.fromEntries(HD.LESSONS.map(L => [L.id, 1]))) === -1, 'bài kế tiếp: bài được gợi ý trước, rồi bài chưa học đầu tiên');
  const DO = require('./core/do-nhanh.js'), rnd = K.seeded(77), dem = {}, thu = [0, 0]; let saiDo = '';
  for (let bac = 0; bac < 3; bac++) for (let i = 0; i < 250 && !saiDo; i++) {
    const q = DO.tao(bac, rnd), la = q.k === 'bo' ? q.ds[0].la.concat(q.ds[1].la) : q.la ? (q.la.rieng || []).concat(q.la.chung) : []; dem[q.k] = 1;
    if (new Set(la).size !== la.length || !(q.dung in q.ds) || new Set(q.ds.map(x => x.ten || x)).size !== q.ds.length && q.k !== 'bo' || !HD.LESSONS.some(L => L.id === q.hoc)) saiDo = 'khung ' + JSON.stringify(q);
    if (q.k === 'bo' && !(K.evaluate(q.ds[q.dung].la) > K.evaluate(q.ds[1 - q.dung].la) && q.ds.every(x => K.CAT[K.best5(x.la).cat] === x.ten))) saiDo = 'bo ' + JSON.stringify(q);
    if (q.k === 'co' && K.CAT[K.best5(la).cat] !== q.ds[q.dung]) saiDo = 'co ' + JSON.stringify(q);
    if (q.k === 'ban') { const n = DO.nguyCo(q.la.chung); if ([n.thung, n.sanh, n.cu].filter(Boolean).length !== 1 || !n[{ 'Thùng': 'thung', 'Sảnh': 'sanh', 'Cù lũ': 'cu' }[q.ds[q.dung]]]) saiDo = 'ban ' + JSON.stringify(q); }
    if (q.k === 'theo') { const p = q.q[1], c = q.q[2], eq = DO.laAn(la) / 46; thu[q.dung]++; if ((eq > c / (p + c)) !== (q.dung === 0) || q.vi[1] !== Math.round(c / (p + c) * 100)) saiDo = 'theo ' + JSON.stringify(q); }
  }
  ok(!saiDo, 'đố nhanh: 750 câu, đáp án đúng, không trùng lá' + (saiDo ? ' — ' + saiDo : '')); ok(Object.keys(dem).length === 5 && Math.min(...thu) > 10, 'đố nhanh: đủ 5 loại câu, theo và bỏ đều có', JSON.stringify([dem, thu]));
  ok([0, 29, 30, 299, 300].map(DO.bacCua).join() === '0,0,1,1,2', 'đố nhanh: bậc theo số ván');
  for (const L of HD.LESSONS.concat(HD.VAN)) {
    ok(L.script.every(s => s.who === 'bot' || typeof s.text === 'string' && s.text.length <= 34), L.id + ': mỗi bước tối đa vài chữ');
    const seats = Array(9).fill(null); seats[HD.HERO] = { id: 'me', name: 'Bạn', stack: L.stack || HD.STACK }; seats[HD.BOT] = { id: 'b', name: 'Thầy', stack: L.stack || HD.STACK, bot: true };
    const TT = T.create({ seats, sb: HD.SB, bb: HD.BB, button: HD.nut(L) });
    const dk = HD.deck(L); ok(dk.length === 52 && new Set(dk).size === 52, L.id + ': bộ bài xếp sẵn đủ 52 lá không trùng');
    T.startHand(TT, null, dk);
    const H = TT.hand;
    ok(H.hole[HD.HERO].join() === L.hero.join() && H.hole[HD.BOT].join() === L.bot.join(), L.id + ': chia đúng bài hai bên');
    let bad = '';
    for (const st of L.script) {
      const lg = T.legal(TT); if (!lg) { bad = 'hết lượt sớm'; break; }
      const want = st.who === 'hero' ? HD.HERO : HD.BOT;
      if (lg.seat !== want) { bad = 'sai người: cần ' + st.who + ' có ' + lg.seat + ' @' + (L.script.indexOf(st)); break; }
      let act;
      if (st.who === 'bot') { act = { type: st.type }; if (st.to) act.to = st.to; if (st.type === 'check' && !lg.canCheck) { bad = 'bot không xem được'; break; } if (st.type === 'call' && !lg.canCall) { bad = 'bot không theo được'; break; } if (st.type === 'raise' && (!lg.canRaise || st.to < lg.minTo || st.to > lg.maxTo)) { bad = 'bot tố sai mức ' + st.to + ' (tối thiểu ' + lg.minTo + ')'; break; } }
      else if (st.need === 'raise') { if (!lg.canRaise) { bad = 'hero không tố được'; break; } act = { type: 'raise', to: lg.minTo }; }
      else if (st.need === 'allin') { if (!lg.canRaise) { bad = 'hero không all-in được'; break; } act = { type: 'raise', to: lg.maxTo }; }
      else if (st.need === 'check') { if (!lg.canCheck) { bad = 'hero không xem được'; break; } act = { type: 'check' }; }
      else if (st.need === 'call') { if (!lg.canCall) { bad = 'hero không theo được'; break; } act = { type: 'call' }; }
      else act = { type: 'fold' };
      T.act(TT, lg.seat, act);
    }
    ok(!bad, L.id + ': kịch bản khớp luật bàn' + (bad ? ' — ' + bad : ''));
    ok(H.done, L.id + ': ván kết thúc đúng cuối kịch bản');
    if (H.done) { const won = H.result.won[HD.HERO] || 0; ok(L.expect === 'win' ? won > H.p[HD.HERO].total : H.p[HD.HERO].folded, L.id + ': kết quả đúng (' + L.expect + ')'); }
  }
}

{ // mã giao diện phải đọc được (bắt lỗi cú pháp trước khi mở trình duyệt)
  const fs = require('fs'), vm = require('vm'), path = require('path'), gdir = path.join(__dirname, 'game');
  for (const f of fs.readdirSync(gdir).filter(x => x.endsWith('.js')).concat(['../sw.js'])) {
    let e = null; try { new vm.Script(fs.readFileSync(path.join(gdir, f), 'utf8'), { filename: f }); } catch (x) { e = x; }
    ok(!e, 'cú pháp ' + f + (e ? ': ' + e.message : ''));
  }
}

section('Giải đông người, trình độ phòng, cỡ cược, luyện lỗi (23/12)');
{
  const HU = require('./core/hu.js'), LY = require('./core/luyen.js'), CO = require('./core/coach.js'), rng = K.seeded(41);
  { // chip cả giải không đổi, cuối cùng còn một người, bỏ bài suốt thì hết chip trước khi vào top của giải lớn
    const f = HU.create(100, 4000, 9), tong = () => f.kho.reduce((a, b) => a + b, 0); let dung = f.kho.length === 91, con50 = 0;
    for (let h = 0; h < 400 && f.kho.length > 1; h++) { const n0 = f.kho.length, rot = HU.van(f, MD.level(h).bb, rng); if (tong() !== 91 * 4000 || n0 - rot !== f.kho.length || f.kho.some(x => !(x > 0))) dung = false; if (h === 45) con50 = f.kho.length; }
    ok(dung && f.kho.length === 1, 'bàn khác: tổng chip không đổi, cuối cùng còn một người'); ok(con50 > 20, 'ván 45 của giải 100 người vẫn còn hơn 20 người', con50);
    const g = { kho: [1, 2, 3, 4] }; ok(HU.them(g, 5) === 4 && HU.them({ kho: new Array(14).fill(1) }, 7) === 0 && HU.them({ kho: new Array(20).fill(1) }, 4) === 4, 'dồn bàn: còn 9 người về một bàn, bàn vơi mới dồn thêm');
    const x = HU.lay(g, rng); ok(g.kho.length === 3 && g.kho.indexOf(x) < 0, 'lấy một người ra khỏi bàn khác');
  }
  { let khon = [0, 0], mo = [0, 0]; for (let i = 0; i < 4000; i++) [0, 4].forEach((b, k) => { if (BOT.mindNew(rng, b).sm) khon[k]++; if (['bin', 'phu'].includes(BOT.chon(rng, b).id)) mo[k]++; });
    ok(khon[1] > khon[0] * 5 && mo[0] > mo[1] * 5 && mo[1] > 0, 'phòng cao nhiều người khôn, phòng thấp nhiều tay mơ, không phòng nào thuần một kiểu', khon + ' ' + mo);
    ok(BOT.chon(rng, 2, id => id !== 'mai').id === 'mai', 'chọn lối chơi bỏ qua người đã ngồi'); }
  { const doc = f => { const m = BOT.mindNew(rng); [{ t: 'hand' }, { t: 'blind', seat: 0, amt: 50 }, { t: 'blind', seat: 1, amt: 100 }, { t: 'act', seat: 0, kind: 'call', to: 100 }, { t: 'street' }, { t: 'act', seat: 0, kind: 'bet', to: 200 * f }].forEach(e => BOT.mindSee(m, e, ['a', 'b'], 1)); return m.cur.ap[0]; };
    ok(doc(.33) < doc(.66) && doc(.66) < doc(1) && doc(1) < doc(2), 'cược càng to so với pot thì đoán càng mạnh');
    const m = BOT.mindNew(rng), van = thang => [{ t: 'hand' }, { t: 'blind', seat: 0, amt: 50 }, { t: 'blind', seat: 1, amt: 100 }, { t: 'act', seat: 0, kind: 'call', to: 100 }, { t: 'street' }, { t: 'act', seat: 0, kind: 'bet', to: 200 }, { t: 'showdown', hands: { 0: { score: thang ? 9 : 1 }, 1: { score: 5 } }, mucked: [] }].forEach(e => BOT.mindSee(m, e, ['a', 'b'], 1));
    van(1); van(0); van(0); ok(m.opp.a.toN === 3 && m.opp.a.toA === 1, 'nhớ cược to là bài thật hay hù, chỉ từ bài đã lật'); }
  { const adv = i => ({ street: 'flop', hole: [i, i + 1], board: [20, 30, 40], opp: 1, pot: 1000, toCall: 500, bb: 100, best: 'fold', ok: ['fold'], why: ['a [[b]]'] }); let ds = [];
    for (let i = 0; i < 25; i++) ds = LY.them(ds, LY.tuBuoc(adv(i), { type: 'call' }, { loss: 100 * (i + 1) }, 1e12 + i));
    ok(ds.length === LY.MAX && Math.min(...ds.map(x => x.loss)) === 6 && ds[0].board.length === 3 && ds[0].why === 'a b' && ds[0].pot === 10, 'sổ lỗi giữ lỗi đắt nhất, số tính theo BB');
    const a = LY.chon(ds, 'd1', 2); ok(a.length === 2 && a[0].loss === 25, 'mỗi ngày 2 câu, lỗi đắt trước'); ok(LY.cham(a[0], 'fold') === 2 && LY.cham(a[0], 'call') === 0, 'chấm câu luyện lỗi');
    const id = a[0].id; ds = LY.xong(ds, id, 2, 'd1'); ds = LY.xong(ds, a[1].id, 0, 'd1'); ok(LY.chon(ds, 'd1', 2).length === 0 && LY.chon(ds, 'd2', 2)[0].id === id, 'hết lượt trong ngày, mai hỏi lại');
    ds = LY.xong(ds, id, 2, 'd2'); ds = LY.xong(ds, a[1].id, 0, 'd3'); ok(!ds.some(x => x.id === id), 'đúng hai ngày thì bỏ khỏi sổ'); }
  { let t = null; for (let i = 0; i < 24; i++) t = LY.ghi(t, { wk: 'w1', net: i % 2 ? -10 : 4, pos: i % 2 ? 'sb' : 'btn', vong: [1, 0, 9, 0] }); const r = LY.baoCao(t, 'w1');
    ok(r.du && r.tot === 'btn' && r.xau === 'sb' && r.vong === 2 && Math.round(r.tram) === -300, 'báo cáo tuần: vị trí, vòng mất chip, lãi mỗi 100 ván'); t = LY.ghi(t, { wk: 'w2', net: 1, pos: 'bb', vong: [1, 0, 0, 0] }); ok(t.nay.n === 1 && t.truoc.n === 24 && !LY.baoCao(t, 'w2').du && LY.baoCao(t, 'w3').n === 0, 'sang tuần mới giữ tuần trước để so'); }
  { const t = T.create({ seats: [0, 1, 2].map(i => ({ id: 'p' + i, name: 'p', stack: 10000 })), sb: 50, bb: 100, button: 0 }); T.startHand(t, rng); const a = CO.advise(T.view(t, t.hand.toAct), { iters: 200, rng }); ok(Array.isArray(a.board) && a.board.length === 0, 'lời khuyên mang theo bài chung để ghi sổ lỗi'); }
}
section('Thử thách ngày "Tình huống"');
{
  const SC = require('./core/tinhhuong.js');
  const a = SC.make('2026-12-22'), b = SC.make('2026-12-22'), c = SC.make('2026-12-23');
  ok(a.items.length === 5, 'mỗi ngày 5 tình huống');
  ok(JSON.stringify(a) === JSON.stringify(b), 'cùng ngày ra cùng bộ tình huống và cùng đáp án');
  ok(JSON.stringify(a.items.map(x => x.hole)) !== JSON.stringify(c.items.map(x => x.hole)), 'khác ngày ra bộ khác');
  let valid = true;
  for (const d of ['2026-01-01', '2026-06-15', '2026-12-22', '2027-03-09']) for (const it of SC.make(d).items) {
    const all = it.hole.concat(it.board);
    if (new Set(all).size !== all.length || it.hole.length !== 2 || ![0, 3, 4, 5].includes(it.board.length) || it.toCall < 1 || it.opp < 1 || it.opp > 3 || !it.ok.includes(it.best)) valid = false;
  }
  ok(valid, 'tình huống hợp lệ: bài không trùng, đúng số lá chung, có đáp án');
  const kinds = new Set(a.items.map(x => x.best)); ok(kinds.size >= 2, 'bộ 5 câu không cùng một đáp án');
  const it = a.items[0], g1 = SC.grade(it, it.best), other = ['fold', 'call', 'raise'].find(x => !it.ok.includes(x));
  ok(g1.score === 2, 'chọn đúng đáp án tốt nhất: 2 điểm');
  ok(!other || SC.grade(it, other).score === 0, 'chọn sai hẳn: 0 điểm');
  ok(SC.gold(0) === 0 && SC.gold(4) === 0 && SC.gold(5) === 1 && SC.gold(7) === 2 && SC.gold(9) === 3 && SC.gold(10) === 3, 'thưởng theo mốc điểm, tối đa 3 phần/ngày');
}

section('Sự kiện theo ngày lễ');
{
  const SK = require('./core/sukien.js'), ECO = require('../chung/core/economy.js'), e = SK.lay('tet-2027'), G = (d, h) => SK.dau0(d) + (h || 0) * 3600e3, du = { hand: 10, win: 3, doi: 1 };
  ok(SK.LICH.every((x, i) => /^\d{4}-\d\d-\d\d$/.test(x.tu) && x.tu <= x.den && SK.LICH.every((y, j) => i === j || x.den < y.tu || y.den < x.tu)), 'lịch: ngày đúng dạng, không sự kiện nào chồng nhau');
  ok(SK.LICH.filter(x => x.moc).every(x => x.moc.length === 7 && x.moc.reduce((a, m) => a + m[1], 0) === 500000 && x.moc.every((m, i) => !i || m[0] > x.moc[i - 1][0]) && x.moc[6][0] <= SK.soNgay(x) * 100 && x.mon.every(k => ECO.item(k))), 'đường quà: 7 mốc tăng dần, tổng 500K, đủ ngày để xong, món có trong Shop');
  ok(!SK.dang(G('2027-01-30') - 1) && SK.dang(G('2027-01-30')) === e && SK.dang(G('2027-02-13') - 1) === e && !SK.dang(G('2027-02-13')), 'mở và đóng đúng 0 giờ Việt Nam');
  ok(SK.dang(G('2026-12-31')).kieu === 'phaohoa' && !SK.dang(G('2027-01-04')) && !SK.dang(G('2027-02-01'), ['tet-2027']) && !SK.dang(G('2027-02-01'), ['*']) && SK.dang(G('2027-02-01'), ['khac']) === e, 'pháo hoa bốn ngày; tắt nhanh được từng sự kiện hoặc tất cả');
  let s = {}; for (let i = 0; i < 9; i++) SK.ghi(s, e, G('2027-01-30', 24 * i + 9), { hand: 1 }); ok(SK.xem(s, e, G('2027-02-07')).dau === 0, 'mỗi ngày một ván thì chưa được dấu, không dồn ngày');
  s = {}; let t = 0; for (let i = 0; i < 12; i++) t += SK.ghi(s, e, G('2027-01-30', 9), { hand: 1, win: 1, doi: 1 }); ok(t === 100 && SK.xem(s, e, G('2027-01-30', 9)).dau === 100, 'một ngày tối đa 100 dấu');
  ok(SK.ghi(s, e, G('2027-02-13', 1), du) === 0 && SK.ghi(s, SK.lay('nam-moi-2027'), G('2027-01-01'), du) === 0, 'ngoài sự kiện hoặc sự kiện chỉ trang trí: không ghi');
  let q = SK.nhan(s, e, G('2027-01-30', 10)); ok(q.chips === 20000 && q.n === 1 && SK.nhan(s, e, G('2027-01-30', 10)).chips === 0, 'nhận mốc một lần duy nhất');
  for (let i = 1; i < 9; i++) SK.ghi(s, e, G('2027-01-30', 24 * i + 9), du); q = SK.nhan(s, e, G('2027-02-08')); ok(q.chips === 480000 && q.mon.length === 4, 'đủ 9 ngày: trọn bộ và đủ 500K');
  const m = {}; for (let i = 0; i < 3; i++) SK.ghi(m, e, G('2027-01-30', 24 * i), du); ok(SK.sot(m, G('2027-02-12')).length === 0 && SK.sot(m, G('2027-02-14'))[0] === e && SK.nhan(m, e, G('2027-02-14')).chips === 100000 && !SK.sot(m, G('2027-02-14')).length, 'quên nhận: sau sự kiện vẫn trả');
  const n = {}; SK.ghi(n, e, G('2027-01-30'), du); ok(!SK.sot(n, G('2027-03-20')).length && SK.nhan(n, e, G('2027-03-20')).chips === 0, 'quá 30 ngày thì thôi');
  const a = {}, b = {}; SK.ghi(a, e, G('2027-01-30'), { hand: 10 }); SK.ghi(b, e, G('2027-01-30'), { win: 3 }); SK.gop(a, e, b.sk['tet-2027'], G('2027-01-30', 5)); ok(SK.xem(a, e, G('2027-01-30', 5)).dau === 70, 'gộp hai máy: lấy số lớn hơn từng việc');
  SK.gop(a, e, { ng: { '2027-01-31': [10, 3, 1], '2027-01-29': [10, 3, 1], 'x': [9], '2027-01-30': ['1e9', -4, null] }, nhan: { 9: 1 } }, G('2027-01-30', 5)); ok(SK.xem(a, e, G('2027-01-30', 5)).dau === 70 && Object.keys(a.sk['tet-2027'].ng).length === 1 && !a.sk['tet-2027'].nhan[9], 'gộp: bỏ ngày chưa tới, ngày ngoài sự kiện và số lạ');
  ok(ECO.item('felt-tet').unlock === 'sukien' && ECO.item('felt-tet').gold < 0, 'món Tết không bán, chỉ có ở mốc cuối');
}

section('Bot trước cú tất tay');
{
  const TB = require('./core/table.js'), BT = require('./core/bot.js'), r = K.seeded(7), ti = (giai, hole) => { let g = 0; for (let n = 0; n < 60; n++) { const t = TB.create({ seats: ['a', 'b'].map(id => ({ id, name: id, stack: 1500 })), sb: 10, bb: 20, button: 0 }); TB.startHand(t, r); const L = TB.legal(t); TB.act(t, L.seat, { type: 'raise', to: L.maxTo }); const i = TB.legal(t).seat; t.hand.hole[i] = hole; if (BT.decide(TB.view(t, i), BT.chon(r, n % 4), r, 'normal', BT.mindNew(r, n % 4, giai)).type !== 'fold') g++; } return g / 60; };
  ok([true, false].every(g => ti(g, [48, 49]) > .95 && ti(g, [40, 41]) > .9 && ti(g, [0, 21]) < .1), 'bot cầm AA, QQ theo cú tất tay, bài rác thì bỏ (cả giải lẫn bàn thường)');
}

section('Nhiệm vụ: việc nào cũng làm được');
{
  const ECO = require('../chung/core/economy.js'), TT = require('./core/tientrinh.js'), fs = require('fs'), path = require('path'), ma = ['game/app.js', 'game/online.js', 'game/thay.js', '../chung/core/economy.js'].map(f => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n');
  const ev = [...new Set([].concat(ECO.DAILY_POOL, ECO.MAIN, ECO.SIDE).map(x => x.ev).concat([].concat(...TT.TUAN, TT.THEM).map(x => x.k)))].filter(k => k[0] !== '+' && k !== 'dq' && !/^cat[5-8]$/.test(k)), thieu = ev.filter(k => !new RegExp(`\\bc\\.${k} = 1|[{ ]${k}: 1\\b`).test(ma));
  ok(!thieu.length && /c\['cat' \+ k\] = 1/.test(ma), 'loại việc nào trong nhiệm vụ cũng có mã ghi nhận', thieu.join());
  const ngay = i => new Date(Date.UTC(2027, 0, 1) + i * 864e5).toISOString().slice(0, 10), bo = Array.from({ length: 90 }, (_, i) => ECO.quests(ECO.fresh(), ngay(i)).daily.map(x => x.id)), dem = {}; bo.flat().forEach(k => { dem[k] = (dem[k] || 0) + 1; });
  ok(bo.every(b => new Set(b).size === 3 && b.filter(k => /d-(sng|top|flush)/.test(k)).length === 1) && ECO.DAILY_POOL.every(q => dem[q.id] >= 15), 'mỗi ngày đúng một việc khó, việc nào cũng có lượt', JSON.stringify(dem));
  let s = ECO.fresh(), d = Array.from({ length: 9 }, (_, i) => ngay(i)).find(x => ECO.quests(ECO.fresh(), x).daily.some(q => q.id === 'd-throw')); s.chips = 1e6; for (let i = 0; i < 3; i++) ECO.throwItem(s, 'rose', 100, d); ok(ECO.quests(s, d).daily.find(q => q.id === 'd-throw').prog === 3, 'ném đồ tính vào việc ngày');
  { const a = ECO.fresh(), b = ECO.fresh(), N = ngay(0), W = '2026-12-28'; TT.xem(a, N, W); TT.xem(b, N, W); ECO.record(a, N, { hand: 40, win: 9 }); ECO.record(b, N, { hand: 10, coach: 6, cat7: 1 }); ECO.claim(a, N, 'main', 'm1'); ECO.claim(b, N, 'side', 'win-quads'); const c0 = a.chips; TT.gop(a, b);
    ok(a.stats.hand === 40 && a.stats.coach === 6 && a.main.i === 1 && a.side.claimed['win-quads'] && ECO.claim(a, N, 'side', 'win-quads') === null && a.chips === c0 && JSON.stringify(TT.gop(ECO.unpack(ECO.pack(a)), b).stats) === JSON.stringify(a.stats), 'chơi hai máy: gộp tiến độ, không mất, không cộng đôi, không nhận hai lần'); }
  s = ECO.fresh(); const W1 = '2026-12-28', all = { hand: 20, win: 9, sd: 9, allin: 9, sng: 9, sngTop: 9, throw: 9, coach: 9, cat5: 9 }; ECO.record(s, ngay(0), all); const q0 = ECO.quests(s, ngay(0)).daily; TT.nhan(s, ngay(0), W1, 'daily', q0[0].id);
  const mong = q0[1].chips + q0[2].chips + TT.RUONG_NGAY, v = TT.xem(s, ngay(2), W1); ok(v.noNgay && v.noNgay.chips === mong && TT.nhan(s, ngay(2), W1, 'nn', 'nn') === mong && !TT.xem(s, ngay(2), W1).noNgay && !TT.xem(s, ngay(3), W1).noNgay, 'việc ngày xong mà quên nhận: hôm sau vẫn nhận được, đúng một lần');
}

console.log(`\n${fail ? 'CÓ LỖI' : 'ĐẠT'}: ${pass} đạt, ${fail} lỗi`);
process.exit(fail ? 1 : 0);
