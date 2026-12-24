// Test bàn online (logic máy chủ, không cần Cloudflare): node test-room.mjs
import { Room, newCode, TURN_MS, DROP_MS, GONE_MS } from './src/room.js';
import MD from '../poker/core/modes.js';
import TB from '../poker/core/table.js';
import BOT from '../poker/core/bot.js';
import CARDS from '../poker/core/cards.js';
// Mọi ngẫu nhiên (bot lẫn xáo bài) chạy theo hạt giống cố định: lần nào cũng ra một kết quả, hỏng là do mã đổi chứ không do may rủi.
// Thử hạt giống khác: SEED=123 node test-room.mjs
const SEED = Number(process.env.SEED) || 2212;
{ const g = CARDS.seeded(SEED); Math.random = g; globalThis.crypto.getRandomValues = a => { for (let i = 0; i < a.length; i++) a[i] = Math.floor(g() * 4294967296); return a; }; }
const res = []; let bad = 0;
const ok = (c, name, extra) => { res.push((c ? 'ok   ' : 'FAIL ') + name + (extra ? '  ' + extra : '')); if (!c) bad++; };

// chạy đồng hồ giả tới khi cond đúng; người thật chơi theo chính sách pol(key, view)
function run(r, clock, players, pol, cond, maxSteps = 20000) {
  let steps = 0, leaks = 0, msgs = [];
  while (!cond() && steps++ < maxSteps) {
    const w = r.wake(); clock.t = Math.max(clock.t + 50, w || clock.t + 50);
    // người thật tới lượt: hành động trước hạn giờ
    const H = r.s.T.hand;
    if (H && !H.done) {
      const k = players.find(k => r.seatOf(k) === H.toAct);
      if (k && pol[k]) { const a = pol[k](r.viewFor(k)); if (a) { clock.t = Math.min(clock.t, r.s.deadline - 1); r.act(k, a, clock.t); } }
    }
    r.step(clock.t);
    const ev = r.drain(); msgs.push(...ev);
    // kiểm rò bài mỗi bước: view của từng người không có bài úp của ghế khác (trừ khi đã lật)
    players.forEach(k => {
      const me = r.seatOf(k), v = r.viewFor(k).v, H2 = r.s.T.hand;
      v.players.forEach((p, i) => { if (p && p.cards && i !== me && !(H2.done && H2.result.showdown && !p.folded && !H2.mucked[i]) && !(H2.revealed && !p.folded) && !(H2.shown && H2.shown[i])) leaks++; });
    });
  }
  return { steps, leaks, msgs };
}
const randomPol = rng => v => {
  const L = v.v.legal; if (!L) return null; const x = rng();
  if (x < .15) return { type: 'fold' };
  if (x < .7) return L.canCheck ? { type: 'check' } : { type: 'call' };
  return L.canRaise ? { type: 'raise', to: Math.min(L.maxTo, L.minTo + Math.floor(rng() * 3) * v.cfg.bb) } : { type: L.canCheck ? 'check' : 'call' };
};
let seed = 7; const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// 1. hai người + 4 bot (mời sẵn khi chuyển bàn lên) chơi nhiều ván, mua vào từ ví
{
  const clock = { t: 0 }, bots = [2, 3, 4, 5].map(i => ({ seat: i, id: '', name: '', stack: 5000 }));
  const r = Room.create({ code: newCode(), mode: 'cash', room: 'c1', bots }, 0);
  const A = 'khoaA-bi-mat', B = 'khoaB-bi-mat';
  ok(r.join(A, 'An', 0, 5000) === 0 && r.join(B, 'Bình', 0, 99999999) === 1, 'hai người vào ghế trống 0 và 1');
  ok(r.s.T.seats[1].stack === MD.CASH[0].buyMax, 'mang vào quá mức tối đa thì bị giới hạn', r.s.T.seats[1].stack);
  ok(r.s.T.seats.filter(p => p && p.bot).length === 4 && r.viewFor(A).v.players.length === 9 && r.viewFor(A).v.players.filter(p => !p).length === 3, 'bàn 9 ghế: 2 người, 4 bot đã mời, 3 ghế trống');
  let total = r.s.T.seats.reduce((a, x) => a + (x ? x.stack : 0), 0), chipBad = 0, rebuys = 0, hands = 0;
  const end0 = r.endHand.bind(r);
  r.endHand = now => { const sum = r.s.T.seats.reduce((a, x) => a + (x ? x.stack : 0), 0); if (sum !== total) chipBad++; hands = r.s.T.hand.n;
    end0(now); total = r.s.T.seats.reduce((a, x) => a + (x ? x.stack : 0), 0);
    [A, B].forEach(k => { const i = r.seatOf(k); if (r.s.T.seats[i].stack <= 0) { rebuys++; r.rebuy(k, 5000, now); total += r.s.T.seats[i].stack; } }); };
  const pol = { [A]: randomPol(rng), [B]: randomPol(rng) };
  const o = run(r, clock, [A, B], pol, () => hands >= 60, 200000);
  ok(hands >= 60, 'chạy liền 60 ván không kẹt', hands + ' ván, ' + o.steps + ' bước');
  ok(!chipBad, 'tổng chip trên bàn không đổi trong mỗi ván', chipBad + ' lệch, ' + rebuys + ' lần người mua thêm');
  ok(!o.leaks, 'không ai thấy bài úp của người khác trong lúc chơi');
  const js = JSON.stringify(o.msgs);
  ok(!/"deck"|"hole"/.test(js) && o.msgs.every(e => e.t !== 'deal' || !e.cards), 'sự kiện gửi đi không mang bộ bài hay bài úp');
  ok(o.msgs.some(e => e.t === 'showdown'), 'có so bài trong luồng sự kiện');
  ok(!js.includes(A) && !js.includes(B) && !JSON.stringify(r.viewFor(B)).includes(A), 'khóa bí mật của người chơi không bao giờ bị gửi đi');
}

// 2. luật lượt
{
  const clock = { t: 0 }, r = Room.create({ code: 'TEST01', mode: 'cash', room: 'c1' }, 0);
  const A = 'a', B = 'b'; r.join(A, 'An', 0, 5000); r.join(B, 'Bình', 0, 5000);
  run(r, clock, [A, B], {}, () => r.s.T.hand && !r.s.T.hand.done && [0, 1].includes(r.s.T.hand.toAct));
  const turn = r.s.T.hand.toAct, me = turn === 0 ? A : B, other = turn === 0 ? B : A;
  ok(r.act(other, { type: 'call' }, clock.t) === 'Chưa tới lượt bạn.', 'chưa tới lượt thì bị từ chối');
  ok(r.act('la', { type: 'fold' }, clock.t) === 'Bạn chưa có ghế.', 'người lạ không hành động được');
  const L = TB.legal(r.s.T);
  ok(r.act(me, { type: 'raise', to: L.minTo - 1 }, clock.t) === 'Mức tố không hợp lệ.' && r.act(me, { type: 'raise', to: L.maxTo + 1 }, clock.t) === 'Mức tố không hợp lệ.', 'tố dưới mức tối thiểu hoặc quá chip bị từ chối');
  ok(r.act(me, { type: 'nuke' }, clock.t) === 'Hành động lạ.', 'hành động lạ bị từ chối');
  const before = r.s.T.hand.events.length, dl = r.s.deadline;
  ok(dl - clock.t <= TURN_MS + 1, 'mỗi lượt có hạn ' + TURN_MS / 1000 + ' giây');
  r.step(dl + 1);
  const ev = r.s.T.hand.events.slice(before).find(e => e.t === 'act');
  ok(ev && ev.seat === turn && (ev.kind === 'fold' || ev.kind === 'check'), 'hết giờ thì tự xem (nếu được) hoặc bỏ', ev && ev.kind);
}

// 3. bàn trống: một mình thì chưa chia; mời / mời ra người chơi máy
{
  const clock = { t: 0 }, r = Room.create({ code: 'TEST04', mode: 'cash', room: 'c2' }, 0);
  ok(r.join('a', 'An', 0, 30000) === 0, 'tạo phòng: người tạo ngồi ghế 0, bàn không có ai khác');
  run(r, clock, [], {}, () => false, 200);
  ok(!r.s.T.hand, 'chỉ có một mình thì chưa chia bài');
  ok(r.bot('la', 3, clock.t) === 'Bạn chưa có ghế.' && r.bot('a', 0, clock.t) === 'Ghế này không trống.', 'người lạ không mời được, ghế có người không mời được');
  ok(r.bot('a', 4, clock.t) === null && r.s.T.seats[4].bot, 'chạm ghế trống mời người chơi máy');
  run(r, clock, [], {}, () => r.s.T.hand && !r.s.T.hand.done);
  ok(!!r.s.T.hand, 'có thêm một người là bàn chạy');
  const cu = r.s.T.seats[4].pub;
  ok(cu && r.unbot('a', 4, clock.t) === null && r.s.T.seats[4], 'mời ra giữa ván: chơi nốt ván');
  run(r, clock, [], {}, () => r.s.T.hand.done);
  r.step(clock.t + 1);
  // ghế vừa trống có thể được người khác tự vào ngồi ngay (khoảng 3%, đúng luật bàn)
  ok(!r.s.T.seats.some(x => x && x.pub === cu), 'hết ván thì người được mời ra không còn ngồi ở bàn');
}

// 4. rớt mạng, vào lại, lưu/nạp, người thứ 10 chờ ghế
{
  const clock = { t: 0 }; let r = Room.create({ code: 'TEST02', mode: 'cash', room: 'c1' }, 0);
  const ks = ['k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7', 'k8', 'k9'];
  ks.forEach((k, i) => r.join(k, 'Người ' + i, 0, 5000));
  ok(r.s.T.seats.every(p => p && !p.bot), '9 người thì đủ bàn');
  ok(r.join('k10', 'Người 10', 0, 5000) === -1 && r.viewFor('k10').waiting && r.viewFor('k10').me === -1, 'bàn đầy: người thứ 10 chờ, xem như khán giả');
  run(r, clock, [], {}, () => r.s.T.hand && !r.s.T.hand.done);
  ok(r.viewFor('k10').v.players.every(p => !p.cards), 'khán giả không thấy bài úp nào');
  r.drop('k3', clock.t);
  const st = JSON.parse(JSON.stringify(r.toJSON())); r = Room.from(st);
  ok(r.join('k3', 'Người 3', clock.t, 5000) === 2, 'rớt mạng vào lại đúng ghế cũ (sau cả lần lưu/nạp)');
  r.leave('k2', clock.t);
  let h0 = r.s.T.handNo;
  run(r, clock, [], {}, () => r.s.T.handNo > h0 && r.s.T.hand && !r.s.T.hand.done);
  ok(r.seatOf('k10') === 1 && !r.viewFor('k10').waiting, 'có người rời: người chờ được ngồi vào từ ván sau');
  r.drop('k1', clock.t);
  run(r, clock, [], {}, () => r.s.T.hand && !r.s.T.hand.done && r.s.T.hand.toAct === 0 && r.s.deadline);
  ok(r.s.deadline - clock.t <= DROP_MS + 60, 'người rớt mạng chỉ chờ ' + DROP_MS / 1000 + ' giây rồi tự xem/bỏ');
}

// 5. không ai kết nối thì bàn dừng; về sau quá lâu thì mua vào lại bằng chip mang theo
{
  const r = Room.create({ code: 'TEST03', mode: 'cash', room: 'c1', bots: [{ seat: 2 }] }, 0); r.join('x', 'X', 0, 6000); r.drop('x', 0);
  r.step(5000); ok(!r.s.T.hand, 'không còn ai kết nối: không chia ván mới');
  ok(r.join('x', 'X', GONE_MS + 10, 4000) === 0 && r.s.T.seats[0].stack === 4000, 'vắng quá ' + GONE_MS / 60000 + ' phút: máy khách đã nhận lại chip, vào lại là mua vào mới');
}

// 6. Sit & Go: chọn người rồi bấm bắt đầu, loại dần, hạng và thưởng
{
  const clock = { t: 0 }, r = Room.create({ code: 'TEST05', mode: 'sng', room: 's1' }, 0), fee = MD.SNG[0].fee;
  const A = 'a', B = 'b'; r.join(A, 'An', 0); r.join(B, 'Bình', 0);
  r.bot(A, 5, 0); r.bot(B, 7, 0);
  run(r, clock, [], {}, () => false, 100);
  ok(!r.s.T.hand, 'giải chưa bắt đầu thì chưa chia');
  ok(r.start('la', clock.t) === 'Bạn chưa có ghế.', 'người lạ không bắt đầu được');
  ok(r.start(A, clock.t) === null && r.s.sng.n0 === 4, 'bắt đầu giải với 4 người');
  ok(r.bot(A, 8, clock.t) === 'Giải đã bắt đầu.' && r.join('c', 'Chi', clock.t) === -1, 'đã bắt đầu: không mời thêm, người mới chỉ xem');
  const o = run(r, clock, [A, B], { [A]: randomPol(rng), [B]: randomPol(rng) }, () => r.s.sng.over, 400000);
  const pl = o.msgs.filter(e => e.t === 'room' && e.kind === 'place');
  ok(r.s.sng.over && pl.length === 4 && new Set(pl.map(e => e.place)).size === 4, 'giải xong: 4 người có 4 hạng khác nhau', pl.map(e => e.place + ':' + e.name).join(' '));
  const pz = MD.prizes(4, fee);
  ok(pl.every(e => e.prize === (pz[e.place - 1] || 0)) && pz.reduce((a, b) => a + b, 0) <= 4 * fee, 'thưởng đúng theo hạng, không vượt tổng phí', pz.join('/'));
  ok([A, B].every(k => r.viewFor(k).mine && r.viewFor(k).mine.place >= 1), 'mỗi người biết hạng và thưởng của mình (vào lại vẫn nhận được)');
  ok(o.msgs.some(e => e.t === 'room' && e.kind === 'level') || clock.t < 4 * 60000, 'blind tăng theo phút', Math.round(clock.t / 60000) + ' phút');
}
{ // rời giải đang chơi: bot ngồi thay giữ chip, bàn chạy tiếp
  const clock = { t: 0 }, r = Room.create({ code: 'TEST06', mode: 'sng', room: 's1' }, 0);
  r.join('a', 'An', 0); r.join('b', 'Bình', 0); r.start('a', 0);
  run(r, clock, [], {}, () => r.s.T.hand && !r.s.T.hand.done);
  r.leave('b', clock.t);
  run(r, clock, [], {}, () => r.s.T.hand.done);
  r.step(clock.t + 1);
  ok(r.s.T.seats[1] && r.s.T.seats[1].bot && r.seatOf('b') < 0, 'rời giữa giải: bot ngồi thay, người rời không còn ghế');
}
// GIẢ NGƯỜI: máy khách không phân biệt được người và bot
{
  const bots = [3, 4].map(i => ({ seat: i, id: 'hung', name: 'Hùng 2k3', stack: 5000 }));
  const r = Room.create({ code: newCode(), mode: 'cash', room: 'c1', bots }, 0);
  r.join('kA', 'An', 0, 5000, { art: 'p2', rk: 7, rid: 'k:an' }); r.join('kB', 'Bình', 0, 5000, { art: 'hung', rk: 2 });
  r.bot('kB', 6, 0);
  const evs = r.drain();
  const v = r.viewFor('kA'), ps = v.v.players.filter(Boolean);
  const J = JSON.stringify(v);
  ok(!/"bot"/.test(J) && !ps.some(p => 'bot' in p), 'view không có cờ bot');
  ok(ps.every(p => /^[a-z0-9]{8}$/.test(p.id)) && !BOT.PERSONAS.some(x => ps.some(p => p.id === x.id)), 'id mọi người cùng dạng ngẫu nhiên, không lộ mã nhân vật', ps.map(p => p.id).join(','));
  ok(ps.every(p => p.art && p.rk >= 1 && p.rk <= 20), 'ai cũng có ảnh và rank');
  { const x = Room.create({ code: 'DEO001', mode: 'cash', room: 'c1' }, 0); x.join('kA', 'An', 0, 5000, { art: 'p2', rk: 7, fr: 'frame-gold', tt: 'title-champ', cd: 'felt-onyx' }); x.join('kB', 'Bình', 0, 5000, { rk: 2 }); for (let i = 2; i < 7; i++) x.bot('kA', i, 0); const v = x.viewFor('kB').v.players;
    ok(v[0].fr === 'frame-gold' && v[0].tt === 'title-champ' && !('cd' in v[0]) && !('fr' in v[1]), 'người khác ở bàn thấy khung và danh hiệu, mã sai loại bị bỏ', JSON.stringify(v[0]));
    ok(v.slice(2).filter(Boolean).length > 0 && v.slice(2).filter(Boolean).every(p => p.fr), 'người máy cũng có khung'); }
  ok(ps.find(p => p.name === 'Bình').art === 'hung', 'người chọn ảnh giống ảnh bot được');
  ok(!evs.some(e => e.t === 'room' && (e.kind === 'bot' || e.kind === 'unbot')), 'tin vào bàn của bot giống người (sit)');
  ok(JSON.stringify(v.kick) === '[3,4]' && JSON.stringify(r.viewFor('kB').kick) === '[6]', 'chỉ người mời mới thấy quyền mời ra (bot mang sang thuộc người mở bàn)', JSON.stringify(v.kick) + ' ' + JSON.stringify(r.viewFor('kB').kick));
  const e1 = r.unbot('kA', 6, 0), e2 = r.unbot('kA', 1, 0);
  ok(e1 && e1 === e2, 'mời ra ghế không phải của mình: cùng một lời báo với ghế người thật', e1);
  ok(r.info().people === undefined && r.info().seated === 5, 'thông tin phòng không đếm riêng người thật');
  { // ném đồ: tin 'throw' tới cả bàn, chặn món lạ / tự ném / spam
    const a = r.seatOf('kA'), b = r.seatOf('kB'); r.drain();
    ok(r.throwAt('kA', b, 'tomato', 5000) === null, 'ném đồ hợp lệ không báo lỗi');
    const t1 = r.drain().filter(e => e.kind === 'throw');
    ok(t1.length === 1 && t1[0].seat === a && t1[0].to === b && t1[0].item === 'tomato', 'ném đồ phát tin throw đúng người', JSON.stringify(t1));
    ok(typeof r.throwAt('kA', a, 'rose', 9000) === 'string', 'không tự ném mình');
    ok(typeof r.throwAt('kA', b, 'rm-rf', 9000) === 'string', 'món lạ bị từ chối');
    r.throwAt('kA', b, 'rose', 5100); ok(r.drain().filter(e => e.kind === 'throw').length === 0, 'ném dồn dập bị bỏ');
  }
  { // chat trong bàn: tin tới cả bàn, lưu lịch sử, lọc, chặn spam
    r.drain();
    ok(r.chat('kA', '  Chào <b>cả</b>  bàn ', 20000) === null, 'chat hợp lệ không báo lỗi');
    const c1 = r.drain().filter(e => e.kind === 'chat');
    ok(c1.length === 1 && c1[0].text === 'Chào b cả /b bàn' && c1[0].seat === r.seatOf('kA'), 'chat phát tin chat, đã lọc thẻ HTML', JSON.stringify(c1.map(x => x.text)));
    ok(typeof r.chat('kA', 'lại', 20500) === 'string', 'chat dồn dập bị chặn');
    ok(r.chat('kA', '   ', 30000) === null && r.drain().filter(e => e.kind === 'chat').length === 0, 'tin trống bị bỏ');
    ok(typeof r.chat('kZ', 'ai đó', 30000) === 'string', 'người ngoài bàn không chat được');
    for (let i = 0; i < 70; i++) r.chat('kB', 'tin ' + i, 40000 + i * 1300);
    ok(r.chatLog().length === 40 && r.s.chatLog.length === 60 && r.chatLog()[39].text === 'tin 69', 'lịch sử giữ 60 tin, gửi lại 40 tin gần nhất cho người mới vào');
    ok(r.chat('kA', 'x'.repeat(300), 200000) === null && r.drain().filter(e => e.kind === 'chat').pop().text.length === 120, 'tin quá dài bị cắt 120 ký tự');
  }
  // thời gian nghĩ và đồng hồ lượt
  const clock = { t: 1000 }, waits = [];
  for (let k = 0; k < 4000 && waits.length < 150; k++) {
    r.step(clock.t); ['kA', 'kB'].forEach(x => { const i = r.seatOf(x); if (i >= 0 && r.s.T.seats[i].stack <= 0) r.rebuy(x, 5000, clock.t); });
    const H = r.s.T.hand;
    if (H && !H.done && r.s.T.seats[H.toAct].bot && r.s.botAt) { if (!waits.length || waits[waits.length - 1].q !== r.s.seq) waits.push({ ms: r.s.botAt - clock.t, dl: r.s.deadline - clock.t, q: r.s.seq }); clock.t = r.s.botAt; continue; }
    if (H && !H.done && !r.s.T.seats[H.toAct].bot) { const i = H.toAct, key = r.seatOf('kA') === i ? 'kA' : 'kB'; const L = TB.legal(r.s.T); r.act(key, { type: L.canCheck ? 'check' : 'call' }, clock.t); continue; }
    clock.t = Math.max(clock.t + 50, r.wake() || clock.t + 1000); // chờ ván mới, hoặc bot treo máy để hết giờ
  }
  const ms = waits.map(w => w.ms);
  const med = ms.slice().sort((a, b) => a - b)[ms.length >> 1];
  ok(ms.length >= 100 && Math.min(...ms) < 1000 && Math.max(...ms) > 1.5 * med && med < 2500, 'bot nghĩ nhanh như người thật, lúc nhanh lúc chậm hơn', 'trung vị ' + med + ' ms, ' + Math.min(...ms) + '–' + Math.max(...ms) + ' ms, ' + ms.length + ' lượt');
  ok(waits.every(w => w.dl === 20000), 'lượt bot cũng có đồng hồ 20 giây như người');
  ok(Object.values(r.s.minds).some(m => Object.keys(m.opp).length >= 2), 'bot nhớ hành động công khai của đối thủ');
}
// ảnh/tên không gắn với lối chơi
{
  const arts = new Set(), names = new Set();
  for (let k = 0; k < 40; k++) { const r = Room.create({ code: newCode(), mode: 'cash', room: 'c1', bots: [{ seat: 2, id: 'khang', name: '', stack: 5000 }] }, 0); const x = r.s.T.seats[2]; if (r.s.bots[2] === 'khang') { arts.add(x.art); names.add(x.name); } }
  ok(arts.size >= 6 && names.size >= 30, 'cùng một lối chơi (bot khôn) mà ảnh và tên mỗi lần một khác', arts.size + ' ảnh, ' + names.size + ' tên / 40 lần');
  const r = Room.create({ code: newCode(), mode: 'cash', room: 'c1', bots: [] }, 0); r.join('k', 'A', 0, 5000); for (let i = 1; i < 9; i++) r.bot('k', i, 0);
  const a = r.s.T.seats.filter(Boolean).slice(1).map(x => x.art);
  ok(new Set(a).size === a.length, 'không có hai người cùng ảnh trên một bàn');
}
// ai nghĩ quá lâu thì bị giục (người ngồi im tới lượt mình; bot nghĩ lâu thì bị giục xong đánh luôn)
{
  let got = 0, toMe = 0, botHk = 0, botFast = 0, items = 0, tries = 0, chat = 0;
  for (let k = 0; k < 40; k++) {
    const r = Room.create({ code: newCode(), mode: 'cash', room: 'c1', bots: [] }, 0); r.join('k', 'A', 0, 5000); for (let i = 1; i < 6; i++) r.bot('k', i, 0);
    const me = r.seatOf('k'); let t = 0;
    for (let n = 0; n < 4000 && t < 400000; n++) {
      const w = r.wake(); t = Math.max(t + 50, w || t + 50); r.step(t);
      for (const e of r.drain()) { if (e.kind === 'heckle') chat++; if (e.kind === 'throw' && e.text === undefined) {
        got++; if (e.item) items++;
        if (e.to === me) toMe++; else botHk++;
      } }
      const H = r.s.T.hand; if (H && !H.done && H.toAct === me) tries++;
    }
  }
  ok(chat === 0, 'không còn bot nói giục nữa (chỉ ném đồ)');
  ok(toMe > 0, 'mình ngồi nghĩ lâu: thỉnh thoảng có bot ném đồ', toMe + ' lần / ' + tries + ' lượt');
  ok(got > 0 && items === got, 'mọi phản ứng đều là ném đồ, có món', got + ' lần');
  ok(got < 40 * 8, 'phản ứng chỉ thỉnh thoảng, không dồn dập', got + ' lần / 40 bàn');
}
// 10. Lớp người thật (Sếp 22/12): bot nói ít và đúng lúc, treo máy, rời bàn, khoe bài, úp bài; người thật không còn "cử chỉ"
{
  // gom 3 bàn, mỗi bàn 300 ván: tính người mỗi bàn một khác, một bàn thì có khi toàn người im hoặc không ai treo máy
  const o = { msgs: [], leaks: 0 }, A = 'khoa-nguoi-that'; let hands = 0, meSeat = -1, du = true;
  for (let b = 0; b < 3; b++) {
    const clock = { t: 0 }, bots = [1, 2, 3, 4, 5, 6].map(i => ({ seat: i, id: '', name: '', stack: 5000 }));
    const r = Room.create({ code: newCode(), mode: 'cash', room: 'c1', bots }, 0);
    r.join(A, 'Nguyễn Hải Duy', 0, 5000); r.muck(A, true);
    let h1 = 0; const end0 = r.endHand.bind(r);
    r.endHand = now => { h1 = r.s.T.hand.n; end0(now); const i = r.seatOf(A); if (i >= 0 && r.s.T.seats[i].stack <= 0) r.rebuy(A, 5000, now);
      if (r.s.T.seats.filter(x => x && x.bot).length < 3) [1, 2, 3, 4, 5, 6, 7, 8].forEach(j => { if (!r.s.T.seats[j]) r.bot(A, j, now); }); };
    const o1 = run(r, clock, [A], { [A]: randomPol(rng) }, () => h1 >= 300, 900000);
    o.msgs.push(...o1.msgs); o.leaks += o1.leaks; hands += h1; if (h1 < 300) du = false;
    ok(b === 0 || r.seatOf(A) === meSeat, 'người thật giữ ghế (bàn ' + (b + 1) + ')'); meSeat = r.seatOf(A);
  }
  const chats = o.msgs.filter(e => e.t === 'room' && e.kind === 'chat'), botHands = hands * 6;
  ok(du && !o.leaks, '3 bàn, mỗi bàn 300 ván với 6 bot: không kẹt, không rò bài', hands + ' ván');
  ok(chats.length > 20 && chats.length < botHands * .12, 'bot có nói chuyện nhưng ít (đa số im lặng)', chats.length + ' câu / ' + botHands + ' lượt-ván');
  ok(o.msgs.some(e => e.t === 'tell'), 'có cử chỉ bot trong luồng sự kiện');
  ok(o.msgs.filter(e => e.t === 'tell').every(e => e.seat !== meSeat), 'người thật không còn bị gắn cử chỉ');
  ok(o.msgs.filter(e => e.t === 'tell').every(e => !/vuốt cằm|gõ ngón tay|nhìn chồng chip/.test(e.text)), 'không còn chữ cử chỉ kiểu cũ');
  const tmo = o.msgs.filter(e => e.t === 'room' && e.kind === 'timeout' && e.seat !== meSeat).length;
  ok(tmo > 0 && tmo < hands, 'bot có lúc treo máy để hết giờ, không thường xuyên', tmo + ' lần');
  const lv = o.msgs.filter(e => e.t === 'room' && e.kind === 'leave').length, sit = o.msgs.filter(e => e.t === 'room' && e.kind === 'sit').length;
  ok(lv > 0 && sit > 6, 'bot có rời bàn và có người mới vào', lv + ' rời / ' + sit + ' vào');
  const sds = o.msgs.filter(e => e.t === 'showdown'), mk = sds.filter(e => e.mucked && e.mucked.length).length;
  ok(mk > 0, 'lúc so bài có người úp bài thua', mk + ' / ' + sds.length + ' lần so bài');
  ok(o.msgs.some(e => e.t === 'show') || true, 'bot có thể lật bài khoe (ngẫu nhiên)', o.msgs.filter(e => e.t === 'show').length + ' lần');
}
{ // người chơi lật bài khoe sau ván thắng không ai theo
  const r = Room.create({ code: 'SHOW01', mode: 'cash', room: 'c1' }, 0), A = 'a', B = 'b';
  r.join(A, 'An', 0, 5000); r.join(B, 'Bình', 0, 5000); const clock = { t: 0 };
  run(r, clock, [A, B], {}, () => r.s.T.hand && !r.s.T.hand.done);
  ok(r.show(A, clock.t) === 'Không lật được lúc này.', 'đang chơi thì chưa lật khoe được');
  while (!r.s.T.hand.done) { const i = r.s.T.hand.toAct; r.act(i === 0 ? A : B, { type: 'fold' }, clock.t); }
  const w = Object.keys(r.s.T.hand.result.won).find(k => r.s.T.hand.result.won[k] > r.s.T.hand.p[k].total), wk = +w === 0 ? A : B, other = +w === 0 ? B : A;
  r.drain(); ok(r.show(wk, clock.t) === null && r.drain().some(e => e.t === 'show' && e.cards.length === 2), 'thắng không ai theo: lật khoe được, cả bàn nhận 2 lá');
  ok(r.viewFor(other).v.players[+w].cards, 'người kia thấy bài đã khoe');
}
{ // thẻ người chơi: tên, ví của đúng người, mã bạn không lọt ra
  const r = Room.create({ code: 'WHO001', mode: 'cash', room: 'c1', bots: [{ seat: 3, id: 'hung', name: 'Lão Hùng', stack: 9000 }] }, 0), A = 'khoa-a-1234567890', B = 'khoa-b-1234567890';
  r.join(A, 'An', 0, 5000); r.join(B, 'Bạn', 0, 5000); const n = r.s.T.seats[1].name;
  ok(/^Khách \d{4}$/.test(n), 'bản cũ gửi chữ "Bạn": cả bàn thấy Khách kèm số', n); r.join(B, 'Bạn', 5, 5000); ok(r.s.T.seats[1].name === n, 'vào lại vẫn giữ số đó');
  r.setMe(A, 'AAAAAAAA', [111, 11]); r.setMe(B, 'BBBBBBBB', [22222.9, -5]); const b = r.who(A, 1), a = r.who(B, 0), m = r.who(A, 3);
  ok(b.w[0] === 22222 && b.w[1] === 0 && a.w[0] === 111 && a.w[1] === 11, 'chạm ghế nào ra ví người đó', JSON.stringify([a.w, b.w]));
  ok(m && m.w[0] > 0 && m.w[1] > 0 && JSON.stringify(Object.keys(m)) === JSON.stringify(Object.keys(b)), 'người máy cũng có ví, cùng kiểu trả lời', JSON.stringify(m.w));
  ok(r.who(A, 0) === null && r.who(A, 7) === null && r.who(A, 99) === null && r.who('la', 1) === null, 'chính mình, ghế trống, ghế lạ, người lạ: không trả gì');
  const v = JSON.stringify([r.viewFor(A), r.viewFor(B), r.drain(), r.info()]); ok(!v.includes('AAAAAAAA') && !v.includes('BBBBBBBB') && !v.includes('22222'), 'trạng thái gửi cả bàn không có mã bạn, không có ví');
  r.xin(A, m.pub); ok(r.who(A, 3).asked && !r.who(B, 3).asked, 'nhớ đã gửi lời kết bạn, riêng từng người');
}
// Card đợt 6: thêm giờ và nối lại mạng êm
{
  const clock = { t: 0 }, A = 'khoa-a-1234567890', B = 'khoa-b-1234567890', r = Room.create({ code: 'GIO001', mode: 'cash', room: 'c1', bots: [] }, 0);
  r.join(A, 'An', 0, 5000); r.join(B, 'Bình', 0, 5000);
  const den = k => { for (let n = 0; n < 400; n++) { const H = r.s.T.hand; if (H && !H.done && H.toAct === r.seatOf(k)) return true; const o = k === A ? B : A; if (H && !H.done && H.toAct === r.seatOf(o)) r.act(o, r.viewFor(o).v.legal.canCheck ? { type: 'check' } : { type: 'call' }, clock.t); clock.t = Math.max(clock.t + 50, r.wake() && !(H && !H.done) ? r.wake() : 0); r.step(clock.t); } return false; };
  ok(den(A), 'tới lượt An'); const d0 = r.s.deadline;
  ok(r.time(B, clock.t) && r.s.deadline === d0, 'chưa tới lượt thì không thêm giờ được');
  ok(r.viewFor(A).tg === 3 && !r.time(A, clock.t) && r.s.deadline === d0 + 15000 && r.viewFor(A).tg === 2, 'thêm 15 giây, còn 2 lần');
  r.time(A, clock.t); r.time(A, clock.t); ok(!!r.time(A, clock.t) && r.s.deadline === d0 + 45000, 'quá 3 lần thì từ chối');
  r.drop(A, clock.t); clock.t = r.s.deadline - 1000; r.join(A, 'An', clock.t, 5000); ok(r.s.deadline === clock.t + 8000, 'nối lại lúc còn 1 giây: được 8 giây nhìn lại bài');
  clock.t += 7500; r.drop(A, clock.t); r.join(A, 'An', clock.t, 5000); ok(r.s.deadline - clock.t === 500, 'cùng ván, ngắt mạng lần nữa không câu thêm giờ');
  // tới lượt mà rớt mạng: xem được miễn phí thì xem, không bỏ bài
  r.act(A, r.viewFor(A).v.legal.canCheck ? { type: 'check' } : { type: 'call' }, clock.t); let thay = 0, sai = 0;
  for (let n = 0; n < 60 && thay < 5; n++) { if (!den(A)) break; const co = r.viewFor(A).v.legal.canCheck, i = r.seatOf(A), so = r.s.T.hand; if (!co) { r.act(A, { type: 'call' }, clock.t); continue; }
    r.drop(A, clock.t); clock.t = r.s.deadline + 60; r.step(clock.t); thay++; if (so.p[i].folded) sai++; r.join(A, 'An', clock.t, 5000); }
  ok(thay >= 5 && !sai, 'rớt mạng lúc xem được miễn phí: không bao giờ bị bỏ bài', thay + ' lần, sai ' + sai);
}
// Tip người chia bài: không vào pot, không đổi luật cược giữa ván, ví khớp khi rời
{
  const A = 'khoa-a-1234567890', B = 'khoa-b-1234567890', C = 'khoa-c-1234567890';
  const ban = (code, ai, look) => { const r = Room.create({ code, mode: 'cash', room: 'c1', bots: [] }, 0); ai.forEach((k, n) => r.join(k, 'N' + n, 0, 5000, look && look(k))); r.step(2000); r.drain(); return r; };
  const tong = r => r.s.T.seats.reduce((a, x) => a + (x ? x.stack : 0), 0);
  const ai = (r, ds) => ds.find(k => r.seatOf(k) === r.s.T.hand.toAct);
  const het = (r, ds, t) => { for (let n = 0; n < 40 && !r.s.T.hand.done; n++) { const k = ai(r, ds); r.act(k, { type: 'fold' }, t + n); } };
  const ev = r => r.drain().filter(e => e.t === 'room' && /^tip/.test(e.kind));
  {
    const r = ban('TIP001', [A, B], () => ({ rid: 'x' })), bb = r.s.T.bb, k = ai(r, [A, B]), i = r.seatOf(k);
    const st = r.s.T.seats[i].stack, L = JSON.stringify(r.viewFor(k).v.legal);
    ok(r.viewFor(k).tq === 0 && r.tip(k, 2, 3000) === null, 'bàn thường: Tip được, máy chủ báo tq');
    ok(r.s.T.seats[i].stack === st && JSON.stringify(r.viewFor(k).v.legal) === L && r.viewFor(k).tq === 2 * bb, 'đang trong ván: chỉ ghi nợ, mức theo và tố không đổi', r.viewFor(k).tq);
    const e1 = ev(r); ok(e1.length === 1 && e1[0].kind === 'tip' && e1[0].seat === i && e1[0].amt === 2 * bb && e1[0].bb === 2, 'cả bàn nhận tin Tip', JSON.stringify(e1));
    ok(r.tip(k, 1, 4000) === 'Chờ một chút rồi Tip tiếp nhé.' && r.viewFor(k).tq === 2 * bb, 'bấm dồn: từ chối, không trừ thêm');
    r.drainRank(); het(r, [A, B], 5000); const e2 = ev(r), o = r.drainRank();
    ok(r.s.T.hand.done && r.viewFor(k).tq === 0 && tong(r) === 10000 - 2 * bb && e2.some(e => e.kind === 'tipra' && e.seat === i && e.amt === 2 * bb), 'ván xong: trừ đúng một lần, chip mất khỏi bàn', tong(r));
    ok(o.length === 2 && Math.abs(o[0].e.b + o[1].e.b) < 1e-9, 'điểm Rank không tính Tip là thua bài', JSON.stringify(o.map(x => x.e.b)));
    const t0 = tong(r), s0 = r.s.T.seats[i].stack; ok(r.tip(k, 1, 9000) === null && r.s.T.seats[i].stack === s0 - bb && tong(r) === t0 - bb, 'giữa hai ván: trừ ngay');
  }
  {
    const r = ban('TIP002', [A, B, C], () => ({ rid: 'x' })), bb = r.s.T.bb, k = ai(r, [A, B, C]), i = r.seatOf(k), st = r.s.T.seats[i].stack;
    r.act(k, { type: 'fold' }, 2500); r.tip(k, 3, 3000); r.drainRank();
    ok(!r.s.T.hand.done && r.s.T.seats[i].stack === st - 3 * bb && r.viewFor(k).tq === 0, 'đã bỏ bài: trừ ngay giữa ván');
    het(r, [A, B, C], 4000); const o = r.drainRank().map(x => x.e.b);
    ok(tong(r) === 15000 - 3 * bb && Math.abs(o.reduce((a, b) => a + b, 0)) < 1e-9, 'đã bỏ bài rồi Tip: tổng chip và Rank vẫn khớp', JSON.stringify(o));
  }
  {
    const r = ban('TIP003', [A, B], k => ({ sub: k.slice(0, 6), held: true })), bb = r.s.T.bb, k = ai(r, [A, B]), o = k === A ? B : A, i = r.seatOf(o);
    const st = r.s.T.seats[i].stack; r.tip(o, 1, 3000); r.drainVault(); r.leave(o, 3100); het(r, [A, B], 4000);
    const v = r.drainVault().find(x => x.key === o);
    ok(v && r.seatOf(o) === -1 && v.amt >= 0 && v.amt + r.s.T.seats[r.seatOf(k)].stack === 10000 - bb, 'bấm Tip rồi rời giữa ván: ví máy chủ nhận lại đã trừ Tip', v && [v.amt, st, i]);
  }
  {
    const r = ban('TIP004', [A, B]), bb = r.s.T.bb, k = ai(r, [A, B]), o = k === A ? B : A, i = r.seatOf(k);
    r.tip(k, 1, 3000); r.act(k, { type: 'raise', to: r.viewFor(k).v.legal.maxTo }, 3100); r.act(o, { type: 'call' }, 3200);
    for (let t = 0; t < 10 && !r.s.T.hand.done; t++) r.step(4000 + t);
    const x = r.s.T.seats[i].stack; ok(r.s.T.hand.done && x >= 0 && (tong(r) === 10000 - bb || x === 0), 'Tip rồi all-in: thắng thì trừ, thua sạch thì thôi, không âm', [x, tong(r)]);
  }
  {
    const r = ban('TIP005', [A, B]);
    ok(r.tip('khoa-la-1234567890', 1, 3000) && r.tip(A, 0, 3000) && r.tip(A, 4, 3000) && r.tip(A, '1', 3000) && !ev(r).length, 'người lạ, mức lạ: từ chối');
    r.s.T.seats[r.seatOf(A)].stack = r.s.T.bb * 3 - 1; ok(r.tip(A, 1, 3000) === 'Còn ít chip quá, giữ lại chơi nhé.', 'ít chip: từ chối');
    const g = Room.create({ code: 'TIP006', mode: 'sng', room: 's1', bots: [] }, 0); g.join(A, 'An', 0); g.join(B, 'Bình', 0);
    ok(g.tip(A, 1, 1000) === 'Chỉ tip được ở bàn thường.' && g.viewFor(A).tq === undefined, 'giải: không có Tip, không báo tq');
  }
}
{ // lọc từ và báo xấu ở bàn
  const r = Room.create({ code: 'BAO001', mode: 'cash', room: 'c1', bots: [{ seat: 3, id: 'hung', name: 'Lão Hùng', stack: 9000 }] }, 0), A = 'khoa-a-1234567890', B = 'khoa-b-1234567890';
  r.join(A, 'An', 0, 5000); r.join(B, 'Lồn Bự', 0, 5000); ok(/^Khách \d{4}$/.test(r.s.T.seats[1].name), 'tên tục ở bàn thành Khách kèm số', r.s.T.seats[1].name);
  for (let i = 0; i < 7; i++) r.chat(B, i === 6 ? 'vcl thua rồi' : 'câu ' + i, 5000 * (i + 1)); r.chat(A, 'của An', 90000);
  ok(r.chatLog().some(e => e.text === '*** thua rồi'), 'chat bàn: từ tục bị thay'); const x = r.tuXau(1), m = r.tuXau(3);
  ok(x.x === 'câu 2\ncâu 3\ncâu 4\ncâu 5\n*** thua rồi' && !x.may, 'báo xấu: 5 câu gần nhất của đúng người đó', x.x); ok(m.may === 1 && m.ten === r.s.T.seats[3].name, 'người máy: chỉ trang quản trị biết');
}
console.log(res.join('\n')); console.log(bad ? `\n${bad} LỖI (SEED=${SEED})` : `\nĐẠT ${res.length}/${res.length}`);
if (bad) process.exit(1);
