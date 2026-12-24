// Test bạn bè (friends.js) bằng Node, không cần wrangler: mỗi người một Box với kho giả, hộp gọi nhau trực tiếp.
import { Box, newFriendCode, okCode, ON_MS, INV_MS } from './src/friends.js';
const res = []; let bad = 0;
const ok = (c, n, x) => { res.push((c ? 'ok   ' : 'FAIL ') + n + (x !== undefined ? '  ' + x : '')); if (!c) bad++; };

let T = 1000000;
const now = () => T;
const boxes = {}, tin = {}, khoCua = {};   // tin: những gì máy chủ báo ngay tới máy đang mở của từng người
const kho = () => { const m = new Map(); return { get: async k => structuredClone(m.get(k)), put: async (k, v) => { m.set(k, structuredClone(v)); }, del: async k => { m.delete(k); }, wipe: async () => { m.clear(); }, m }; };
const boxOf = c => boxes[c] || (boxes[c] = new Box(khoCua[c] = khoCua[c] || kho(), peer, now, null, o => (tin[c] = tin[c] || []).push(o)));
const peer = c => async (act, body) => boxOf(c).inner(act, JSON.parse(JSON.stringify(body)));
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const call = (c, b) => boxOf(c).pub(c, JSON.parse(JSON.stringify(Object.assign({ c }, b))));

const kA = 'a'.repeat(20), kB = 'b'.repeat(20), kC = 'c'.repeat(20);
const A = newFriendCode(rnd), B = newFriendCode(rnd), C = newFriendCode(rnd);
ok(okCode(A) && okCode(B) && A !== B, 'sinh mã bạn 8 chữ', A + ' ' + B);
ok(!okCode('ABC') && !okCode('ABCDEFG0') && !okCode('abcdefgh'), 'mã sai bị loại (thiếu chữ, có số 0, chữ thường)');

let r = await call(A, { a: 'hello', k: kA, name: 'An', lv: 3 });
ok(r.code === A && r.name === 'An' && r.friends.length === 0, 'đăng ký: An có mã, chưa có bạn');
await call(B, { a: 'hello', k: kB, name: 'Bình', lv: 5 });
await call(C, { a: 'hello', k: kC, name: 'Chi', lv: 1 });
ok((await call(A, { a: 'me', k: kB })).err === 'Sai khóa.', 'sai khóa: không dùng được mã người khác');
ok((await call(A, { a: 'me', k: 'ngắn' })).err, 'khóa quá ngắn bị từ chối');
ok((await call(A, { a: 'hello', k: kB, fresh: true })).taken, 'mã đã có người: báo trùng để máy chủ sinh mã khác');
ok((await call('ZZZZZZZZ', { a: 'me', k: kA })).gone, 'mã chưa đăng ký: báo không có');

{ // thống kê công khai: chỉ khóa hợp lệ, số nguyên không âm; bạn thấy qua view
  const rS = await call(C, { a: 'hello', k: kC, name: 'Chi', lv: 1, s: { ph: 12.9, bb: -5, sb: 'x', zzz: 99, aa: 31 } });
  ok(rS.code === C, 'hello kèm thống kê vẫn đăng ký được');
  const pubC = boxOf(C).pubOf();
  ok(pubC.s && pubC.s.ph === 12 && pubC.s.bb === 0 && pubC.s.aa === 31 && !('zzz' in pubC.s) && !('sb' in pubC.s), 'thống kê bị lọc: khóa lạ bỏ, số âm về 0, chữ bỏ', JSON.stringify(pubC.s));
  await call(C, { a: 'hello', k: kC, name: 'Chi', lv: 1, s: { bs: 4750, bu: 9100.7, bd: 3200, by: 20261222, sd: 1800.9, sy: 20261222, bx: 5 } });
  const pb = boxOf(C).pubOf();
  ok(pb.s && pb.s.bs === 4750 && pb.s.bu === 9100 && pb.s.bd === 3200 && pb.s.by === 20261222 && pb.s.sd === 1800 && pb.s.sy === 20261222 && !('bx' in pb.s), 'số liệu bảng điểm Blocks (bs/bu/bd/by) đi qua, khóa lạ bỏ', JSON.stringify(pb.s));
}
{ // đồ đang đeo: khung, thẻ tên, danh hiệu
  await call(C, { a: 'hello', k: kC, name: 'Chi', rk: 7, fr: 'frame-gold', cd: 'card-<x>', tt: 'title-champ' }); let p = boxOf(C).pubOf();
  ok(p.fr === 'frame-gold' && !p.cd && p.tt === 'title-champ', 'hồ sơ mang khung và danh hiệu, mã lạ bị bỏ', JSON.stringify([p.fr, p.cd, p.tt]));
  await call(C, { a: 'hello', k: kC, name: 'Chi' }); p = boxOf(C).pubOf(); ok(p.fr === 'frame-gold' && p.tt === 'title-champ', 'bản cũ không gửi đồ đeo: giữ đồ đã biết');
  await call(C, { a: 'hello', k: kC, name: 'Chi', fr: 'frame-rank', cd: '', tt: '' }); p = boxOf(C).pubOf(); ok(p.fr === 'frame-rank' && !p.tt, 'tháo danh hiệu thì bạn bè không còn thấy');
}
ok((await call(A, { a: 'add', k: kA, to: A })).err === 'Đây là mã của bạn.', 'không tự kết bạn với mình');
ok((await call(A, { a: 'add', k: kA, to: 'ZZZZZZZZ' })).err, 'kết bạn mã không tồn tại: báo lỗi');
r = await call(A, { a: 'add', k: kA, to: B.toLowerCase() });
ok(!r.err && r.reqOut.includes(B), 'An gửi lời kết bạn cho Bình (gõ chữ thường cũng được)');
r = await call(B, { a: 'me', k: kB });
ok(r.reqIn.length === 1 && r.reqIn[0].code === A && r.reqIn[0].name === 'An', 'Bình thấy lời kết bạn của An kèm tên');
r = await call(B, { a: 'accept', k: kB, from: A });
ok(!r.err && r.friends.some(f => f.code === A && f.name === 'An') && !r.reqIn.length, 'Bình chấp nhận: An vào danh sách bạn của Bình');
r = await call(A, { a: 'me', k: kA });
ok(r.friends.some(f => f.code === B && f.name === 'Bình') && !r.reqOut.length, 'An cũng thấy Bình là bạn');
ok((await call(A, { a: 'add', k: kA, to: B })).err === 'Hai bạn đã là bạn.', 'kết bạn lần nữa: báo đã là bạn');

// hai người cùng gửi cho nhau: thành bạn luôn
await call(A, { a: 'add', k: kA, to: C });
r = await call(C, { a: 'add', k: kC, to: A });
ok(r.friends.some(f => f.code === A), 'hai người cùng gửi lời kết bạn: thành bạn ngay');
ok((await call(A, { a: 'me', k: kA })).friends.length === 2, 'An có 2 bạn');

// từ chối
await call(B, { a: 'add', k: kB, to: C });
await call(C, { a: 'decline', k: kC, from: B });
ok(!(await call(B, { a: 'me', k: kB })).reqOut.length && !(await call(C, { a: 'me', k: kC })).reqIn.length, 'từ chối: hai bên đều xóa lời kết bạn');

// trạng thái online / đang chơi
T += 1000;
await call(B, { a: 'me', k: kB, room: { code: 'WCAKUH', mode: 'cash', rn: 'Phòng Đồng' } });
r = await call(A, { a: 'me', k: kA, full: 1 });
const fb = r.friends.find(f => f.code === B);
ok(fb.on && fb.room && fb.room.code === 'WCAKUH', 'An thấy Bình đang online, đang chơi bàn WCAKUH', JSON.stringify(fb.room));
ok(r.friends[0].code === B, 'bạn đang chơi xếp đầu danh sách');
T += ON_MS + 1000;
r = await call(A, { a: 'me', k: kA, full: 1 });
ok(!r.friends.find(f => f.code === B).on && !r.friends.find(f => f.code === B).room, 'Bình im lặng quá 90 giây: hiện ngoại tuyến');
await call(B, { a: 'hello', k: kB, name: 'Bình Mới', lv: 6 });
r = await call(A, { a: 'me', k: kA, full: 1 });
ok(r.friends.find(f => f.code === B).name === 'Bình Mới', 'đổi tên: bạn bè thấy tên mới');

// lời mời vào bàn
r = await call(A, { a: 'invite', k: kA, to: B, room: { code: 'K7Q2MX', mode: 'sng', rn: 'Sit & Go Đồng' } });
ok(!r.err, 'An mời Bình vào bàn', r.err);
r = await call(B, { a: 'me', k: kB });
ok(r.inv.length === 1 && r.inv[0].from === A && r.inv[0].room.code === 'K7Q2MX' && r.inv[0].room.mode === 'sng', 'Bình nhận lời mời kèm mã bàn và loại bàn');
await call(A, { a: 'invite', k: kA, to: B, room: { code: 'K7Q2MX', mode: 'sng', rn: 'x' } });
ok((await call(B, { a: 'me', k: kB })).inv.length === 1, 'mời lại cùng người: không nhân đôi');
ok((await call(B, { a: 'invite', k: kB, to: C, room: { code: 'K7Q2MX' } })).err, 'không mời được người chưa là bạn');
ok((await call(A, { a: 'invite', k: kA, to: B, room: { code: '<b>' } })).err, 'mã bàn bậy bị từ chối');
await call(B, { a: 'dismiss', k: kB, from: A });
ok(!(await call(B, { a: 'me', k: kB })).inv.length, 'bỏ qua lời mời: biến mất');
await call(A, { a: 'invite', k: kA, to: B, room: { code: 'K7Q2MX', mode: 'cash' } });
T += INV_MS + 1;
ok(!(await call(B, { a: 'me', k: kB })).inv.length, 'lời mời hết hạn sau 10 phút');

// mời chơi nhanh (ping): không cần phòng, có cooldown, chống game lạ
r = await call(A, { a: 'ping', k: kA, to: B, game: 'blocks' });
ok(!r.err, 'An mời Bình chơi Blocks nhanh', r.err);
r = await call(B, { a: 'me', k: kB });
ok(r.inv.length === 1 && r.inv[0].from === A && r.inv[0].game === 'blocks' && r.inv[0].room === null, 'Bình nhận lời mời nhanh kèm tên game, không có bàn');
ok((await call(A, { a: 'ping', k: kA, to: B, game: 'reef' })).err, 'mời lại trong 30 giây bị chặn');
T += 31000;
ok(!(await call(A, { a: 'ping', k: kA, to: B, game: 'reef' })).err, 'qua 30 giây mời lại được');
ok((await call(B, { a: 'me', k: kB })).inv.length === 1, 'mời nhanh lại: thay lời cũ, không nhân đôi');
T += 31000;
T_DAU: {
  const cu = boxOf(B).push, bao = []; boxOf(B).push = m => bao.push(m); T += 31000;
  await call(A, { a: 'ping', k: kA, to: B, game: 'blocks', dc: 'ABC234' });
  ok(bao.some(m => m.t === 'inv' && m.dc === 'ABC234' && m.c === A), 'mời đấu Blocks: báo ngay kèm mã phòng');
  ok((await call(B, { a: 'me', k: kB })).inv.some(i => i.dc === 'ABC234' && i.game === 'blocks'), 'lời mời đấu nằm trong danh sách');
  T += 31000; await call(A, { a: 'ping', k: kA, to: B, game: 'blocks', dc: '<x>' });
  ok((await call(B, { a: 'me', k: kB })).inv.every(i => !i.dc), 'mã phòng sai khuôn: bỏ mã, vẫn là lời mời chơi thường'); boxOf(B).push = cu; T += 31000;
}
ok((await call(A, { a: 'ping', k: kA, to: B, game: 'hack' })).err, 'game lạ bị từ chối');
ok((await call(B, { a: 'ping', k: kB, to: C, game: 'blocks' })).err, 'không mời nhanh được người chưa là bạn');
await call(B, { a: 'dismiss', k: kB, from: A });

// nhắn tin
r = await call(A, { a: 'msg', k: kA, to: B, text: '  Chào <b>Bình</b>  ' });
ok(!r.err, 'nhắn tin cho bạn được');
r = await call(B, { a: 'me', k: kB, full: 1 });
const fa = r.friends.find(f => f.code === A);
ok(fa.u === 1 && /Chào/.test(fa.lm) && !/[<>]/.test(fa.lm), 'người nhận thấy 1 tin chưa đọc, đã lọc thẻ HTML', fa.lm);
{ let slow = 0; for (let i = 0; i < 5; i++) { const q = await call(A, { a: 'msg', k: kA, to: C, text: 'n' + i }); if (q.slow) slow++; }
  ok(!slow && (await call(A, { a: 'msg', k: kA, to: C, text: 'n5' })).slow, 'gõ nhanh 5 tin liền được, tin thứ 6 trong 5 giây mới bị chặn'); }
T += 1500;
ok((await call(B, { a: 'msg', k: kB, to: C, text: 'xin chào' })).err, 'không nhắn được người chưa là bạn');
ok((await call(B, { a: 'msg', k: kB, to: A, text: '   ' })).err, 'tin trống bị từ chối');
await call(B, { a: 'msg', k: kB, to: A, text: 'Chào An' });
r = await call(B, { a: 'chat', k: kB, with: A });
ok(r.msgs.length === 2 && r.msgs[0].o === 0 && r.msgs[1].o === 1, 'mở cuộc trò chuyện: 2 tin, đúng chiều gửi/nhận');
ok(!(await call(B, { a: 'me', k: kB })).friends.find(f => f.code === A).u, 'mở xem xong thì hết chưa đọc');
ok((await call(A, { a: 'me', k: kA })).friends.find(f => f.code === B).u === 1, 'An có 1 tin chưa đọc từ Bình');
for (let i = 0; i < 215; i++) { T += 1100; await call(A, { a: 'msg', k: kA, to: B, text: 'm' + i }); }
r = await call(A, { a: 'chat', k: kA, with: B });
ok(r.msgs.length === 200, 'cuộc trò chuyện giữ tối đa 200 tin', r.msgs.length);

// báo tin ngay, trả lời, đã xem, cảm xúc, thu hồi, gửi lại không trùng
{
  T += 9000; tin[A] = []; tin[B] = [];
  const msgs = async (c, k, w) => (await call(c, { a: 'chat', k, with: w })).msgs;
  await call(A, { a: 'chat', k: kA, with: B }); await call(B, { a: 'chat', k: kB, with: A }); tin[A] = []; tin[B] = [];
  r = await call(A, { a: 'msg', k: kA, to: B, text: 'dòng 1\ndòng 2 <3', i: 'aaaaaaaa01' });
  ok(r.sent === 'aaaaaaaa01' && tin[B].some(x => x.t === 'dm' && x.c === A && x.m.i === 'aaaaaaaa01' && x.u === 1) && tin[A].some(x => x.t === 'dm' && x.m.o === 1), 'tin mới báo ngay cho cả hai bên');
  await call(A, { a: 'msg', k: kA, to: B, text: 'dòng 1\ndòng 2 <3', i: 'aaaaaaaa01' });
  let b = await msgs(B, kB, A);
  ok(b.filter(x => x.i === 'aaaaaaaa01').length === 1 && b.at(-1).x === 'dòng 1\ndòng 2 ❤️', 'gửi lại cùng mã: không trùng; giữ xuống dòng, <3 thành tim', JSON.stringify(b.at(-1)));
  ok(tin[A].some(x => x.t === 'rd' && x.c === B) && (await call(A, { a: 'chat', k: kA, with: B })).rd === T, 'Bình mở xem: An biết là đã xem');
  const nRd = tin[A].filter(x => x.t === 'rd').length; await msgs(B, kB, A); ok(tin[A].filter(x => x.t === 'rd').length === nRd, 'không có tin mới thì không báo đã xem lần nữa');
  await call(B, { a: 'msg', k: kB, to: A, text: 'ừ', q: 'aaaaaaaa01', i: 'bbbbbbbb01' });
  let a = (await msgs(A, kA, B)).at(-1); b = (await msgs(B, kB, A)).at(-1);
  ok(a.q && a.q.o === 1 && b.q.o === 0 && /^dòng 1 dòng 2/.test(a.q.x), 'trả lời: hai bên thấy đúng tin được trích và là của ai');
  await call(A, { a: 'react', k: kA, with: B, i: 'bbbbbbbb01', e: 3 }); await call(B, { a: 'react', k: kB, with: A, i: 'bbbbbbbb01', e: 0 });
  a = (await msgs(A, kA, B)).at(-1); b = (await msgs(B, kB, A)).at(-1);
  ok(a.rm === 3 && a.rt === 0 && b.rm === 0 && b.rt === 3, 'cảm xúc: đúng của mình, của bạn ở cả hai máy');
  await call(A, { a: 'react', k: kA, with: B, i: 'bbbbbbbb01', e: 99 }); b = (await msgs(B, kB, A)).at(-1); ok(!('rt' in b) && b.rm === 0, 'cảm xúc lạ hoặc -1: gỡ');
  ok((await call(A, { a: 'unsend', k: kA, with: B, i: 'bbbbbbbb01' })).err, 'không thu hồi được tin của người khác');
  ok((await call(B, { a: 'unsend', k: kB, with: A, i: 'bbbbbbbb01' })).ok, 'thu hồi tin của mình');
  a = (await msgs(A, kA, B)).at(-1); ok(a.d === 1 && a.x === '' && !a.q && !a.rm && tin[A].some(x => x.t === 'un'), 'thu hồi: nội dung mất ở cả hai máy');
  T += 25 * 3600000; ok((await call(A, { a: 'unsend', k: kA, with: B, i: 'aaaaaaaa01' })).err, 'quá 24 giờ thì không thu hồi được');
  await call(A, { a: 'msg', k: kA, to: B, game: 'blocks', i: 'cccccccc01' }); b = (await msgs(B, kB, A)).at(-1); ok(b.g === 'blocks' && /LUMA BLOCKS/.test(b.x), 'rủ chơi game trong chat');
  tin[B] = []; await boxOf(A).typing(B); await boxOf(A).typing(B); await boxOf(A).typing('ZZZZZZZZ'); ok(tin[B].filter(x => x.t === 'ty').length === 1, 'đang soạn: báo một lần mỗi 2 giây, chỉ cho bạn bè');
  ok(!(await boxOf(B).inner('in_msg', { from: 'ZZZZZZZZ', text: 'x' })).ok && !(await boxOf(B).inner('in_un', { from: 'ZZZZZZZZ', i: 'aaaaaaaa01' })).ok, 'người lạ không chèn hay thu hồi được tin');
  const v = (await call(B, { a: 'me', k: kB })).friends.find(f => f.code === A); ok(v.lt === T && /LUMA BLOCKS/.test(v.lm) && !v.lo && !v.u, 'danh sách bạn có tin cuối và giờ, kể cả khi đã đọc');
  ok((await call(A, { a: 'inbox', k: kA })).tk.length === 36, 'xin được vé mở đường báo tin');
}
// dữ liệu cũ: s.chat chuyển sang từng khóa riêng, liên hệ gọi thoại bị bỏ
{
  const S = khoCua[A].m.get('s'), k0 = khoCua[A].m.get('c:' + C); khoCua[A].m.delete('c:' + C); delete S.cv[C];
  S.chat = { [C]: { m: [{ o: 0, t: 5, x: 'tin cũ' }], u: 3 }, ZZZZZZZZ: { m: [{ o: 0, t: 5, x: 'người đã hủy' }], u: 1 } }; S.ct = { m: 'an.gamer' }; delete boxes[A];
  const v = (await call(A, { a: 'me', k: kA })).friends.find(f => f.code === C), s2 = khoCua[A].m.get('s');
  ok(v.u === 3 && v.lm === 'tin cũ' && !s2.chat && !s2.ct && khoCua[A].m.get('c:' + C).m.length === 1 && !khoCua[A].m.has('c:ZZZZZZZZ'), 'chuyển tin nhắn cũ sang kho mới, giữ số chưa đọc');
  ok((await call(A, { a: 'chat', k: kA, with: C })).msgs[0].x === 'tin cũ' && k0.m.length === 5, 'tin cũ vẫn đọc được');
  ok(!('ct' in boxOf(A).pubOf()), 'bạn bè không còn thấy liên hệ Messenger/Zalo');
}

// hủy kết bạn
await call(A, { a: 'invite', k: kA, to: B, room: { code: 'K7Q2MX', mode: 'cash' } });
await call(B, { a: 'remove', k: kB, who: A });
ok(!(await call(A, { a: 'me', k: kA })).friends.some(f => f.code === B), 'Bình hủy kết bạn: An cũng mất Bình');
ok(!(await call(B, { a: 'me', k: kB })).inv.length, 'hủy kết bạn: lời mời cũ của người đó mất');
ok(!khoCua[A].m.has('c:' + B) && !khoCua[B].m.has('c:' + A), 'hủy kết bạn: tin nhắn xóa ở cả hai phía');

// tên bậy
await call(C, { a: 'hello', k: kC, name: '<script>x</script>' + 'y'.repeat(40) });
const nc = (await call(A, { a: 'me', k: kA, full: 1 })).friends.find(f => f.code === C).name;
ok(!/[<>]/.test(nc) && nc.length <= 18, 'tên có thẻ HTML / quá dài bị lọc', nc);
// hộp gọi nhau không có khóa: chỉ đi qua đường trong, máy khách không gọi được (worker chỉ chuyển /pub)
ok((await boxOf(A).inner('in_inv', { from: 'ZZZZZZZZ', room: { code: 'K7Q2MX' } })).err, 'lời mời giả từ người lạ bị bỏ');

{ // Card báo hồ sơ không kèm thống kê: kỷ lục cho bảng điểm phải còn
  await call(C, { a: 'hello', k: kC, name: 'Chi', lv: 1, s: { bb: 777, hd: 5200, hy: 20261222, gv: 41200, hs: 17, dt: 3, la: 9 } }); await call(C, { a: 'hello', k: kC, name: 'Chi', lv: 2 });
  const s = boxOf(C).pubOf().s; ok(s && s.bb === 777 && s.hd === 5200 && s.hy === 20261222 && s.gv === 41200 && s.hs === 17 && s.dt === 3 && !('la' in s), 'hồ sơ gửi từ Card không xóa kỷ lục; điểm Bonbon ngày đi qua', JSON.stringify(s));
}
{ // xóa hẳn hồ sơ
  const kD = 'd'.repeat(20), kE = 'e'.repeat(20), D = newFriendCode(rnd), E = newFriendCode(rnd);
  await call(D, { a: 'hello', k: kD, name: 'Dung', lv: 1 }); await call(E, { a: 'hello', k: kE, name: 'Em', lv: 1 });
  await call(D, { a: 'add', k: kD, to: A }); await call(A, { a: 'accept', k: kA, from: D }); await call(D, { a: 'msg', k: kD, to: A, text: 'chào An' });
  await call(D, { a: 'add', k: kD, to: B }); await call(E, { a: 'add', k: kE, to: D });
  ok(khoCua[A].m.has('c:' + D) && !!boxOf(B).s.reqIn[D] && !!boxOf(E).s.reqOut[D], 'trước khi xóa: có tin nhắn và lời kết bạn hai chiều');
  ok((await call(D, { a: 'bye', k: kA })).err === 'Sai khóa.' && khoCua[D].m.size > 0, 'xóa hồ sơ bằng khóa của người khác: từ chối');
  const x = await call(D, { a: 'bye', k: kD });
  ok(x.bye && khoCua[D].m.size === 0, 'xóa hồ sơ: kho trống');
  ok(!boxOf(A).s.friends[D] && !khoCua[A].m.has('c:' + D) && !boxOf(B).s.reqIn[D] && !boxOf(E).s.reqOut[D], 'xóa hồ sơ: bạn bè, tin nhắn, lời kết bạn phía người khác cũng sạch');
  ok(tin[A].some(t => t.t === 'rmf' && t.c === D), 'xóa hồ sơ: máy của bạn được báo ngay');
  ok((await call(D, { a: 'me', k: kD })).gone && (await call(A, { a: 'add', k: kA, to: D })).err, 'sau khi xóa: mã không còn dùng được');
  // bạn không liên lạc được đúng lúc xóa: lần hỏi đầy đủ sau tự dọn cả tin nhắn
  await call(D, { a: 'hello', k: kD, name: 'Dung', lv: 1 }); await call(D, { a: 'add', k: kD, to: A }); await call(A, { a: 'accept', k: kA, from: D }); await call(D, { a: 'msg', k: kD, to: A, text: 'lần hai' });
  await khoCua[D].wipe(); boxes[D] = null; await call(A, { a: 'me', k: kA, full: 1 });
  ok(!boxOf(A).s.friends[D] && !khoCua[A].m.has('c:' + D), 'hộp kia mất mà chưa kịp báo: danh sách và tin nhắn vẫn tự dọn');
}

// ----- hoạt động gần đây (diffAct) -----
{
  const { diffAct } = await import('./src/friends.js');
  const ok = (c, m) => { if (!c) { console.log('FAIL ' + m); process.exitCode = 1; } else console.log('ok   ' + m); };
  const t0 = 1e12;
  let a = diffAct({ bb: 100, ph: 3 }, { bb: 200, ph: 3 }, [], t0);
  ok(a.length === 1 && a[0].k === 'bb' && a[0].v === 200, 'hoạt động: phá kỷ lục Blocks được ghi');
  a = diffAct({ bb: 200 }, { bb: 300 }, a, t0 + 60000);
  ok(a.length === 1 && a[0].v === 300, 'hoạt động: cùng loại trong 30 phút gộp lại');
  a = diffAct({ bs: 0 }, { bs: 9000 }, a, t0 + 120000);
  ok(a.some(x => x.k === 'bs'), 'hoạt động: Sprint lần đầu có thời gian được ghi');
  a = diffAct({ bs: 9000 }, { bs: 9500 }, a, t0 + 180000);
  ok(a.find(x => x.k === 'bs').v === 9000, 'hoạt động: Sprint chậm hơn không tính');
  ok(diffAct({ rl: 0 }, { rl: 1 }, [], t0).length === 0, 'hoạt động: Reef cấp 1 chưa tính là lên cấp');
  let big = []; for (let i = 0; i < 9; i++) big = diffAct({ rl: i }, { rl: i + 1 }, big, t0 + i * 3600000);
  ok(big.length === 8 && big[0].v === 9, 'hoạt động: giữ tối đa 8 mục, mới nhất đứng đầu');
}
{ // chơi game nào, bao lâu: ghi từ nhịp báo online của game, không cần phá kỷ lục hay quay về sảnh
  const X = newFriendCode(rnd), kx = 'x'.repeat(20), act = () => boxOf(X).pubOf().act, nhip = async (g, n, them) => { for (let i = 0; i < n; i++) { await call(X, Object.assign({ a: 'me', k: kx, g, gs: '' }, them)); T += 30000; } };
  await call(X, { a: 'hello', k: kx, name: 'Xuân', g: 'plaza', s: { sb: 100, ph: 3, ad: 1 } }); await nhip('plaza', 5); ok(act().length === 0, 'ngồi ở sảnh thì không ghi là chơi');
  await nhip('bonbon', 2); ok(act().length === 0, 'mới mở game dưới 1 phút: chưa hiện');
  await nhip('bonbon', 9); let a = act(); ok(a.length === 1 && a[0].k === 'g' && a[0].g === 'bonbon' && a[0].v === 300000 && a[0].t === T - 30000, 'chơi 5 phút: một dòng, đủ phút, giờ mới nhất', JSON.stringify(a));
  T += 5 * 60000; await nhip('bonbon', 3); a = act(); ok(a.length === 1 && a[0].v === 300000 + 90000 + 60000, 'nghỉ 5 phút rồi chơi tiếp: gộp một dòng, lúc nghỉ không tính là chơi', a[0].v);
  await nhip('swim', 4); a = act(); ok(a.map(x => x.g).join() === 'swim,bonbon', 'đổi game: thêm dòng, mới nhất đứng đầu');
  T += 3600000; await nhip('swim', 4); a = act(); ok(a.length === 3 && a[0].g === 'swim' && a[0].v === 90000, 'cách một tiếng: lượt chơi mới');
  await nhip('swim', 1, { s: { sb: 900, ph: 3, ad: 1 } }); a = act(); ok(a.some(x => x.k === 'sb' && x.v === 900) && boxOf(X).pubOf().s.sb === 900, 'phá kỷ lục khi còn trong game: bạn bè thấy ngay');
  ok(boxOf(X).pubOf().name === 'Xuân', 'nhịp báo có thống kê không đụng tới tên'); await nhip('swim', 1); ok(boxOf(X).pubOf().s.sb === 900, 'nhịp báo không kèm thống kê thì giữ số cũ');
  T += 3600000; await call(X, { a: 'me', k: kx, g: 'reef', gs: '' }); T += 3600000; await nhip('blocks', 4); ok(!boxOf(X).s.act.some(x => x.g === 'reef') && act()[0].g === 'blocks', 'mở lướt qua thì không giữ chỗ');
}
{ // hồ sơ LUMA CARD (cs) và mốc mới (ca): chỉ trả cho bạn đang mở Card
  const X = newFriendCode(rnd), Y = newFriendCode(rnd), kx = 'x'.repeat(20), ky = 'y'.repeat(20), C = o => call(X, { a: 'me', k: kx, g: 'poker', gs: '', cs: o });
  await call(X, { a: 'hello', k: kx, name: 'Xuân' }); await call(Y, { a: 'hello', k: ky, name: 'Yên' }); await call(X, { a: 'add', k: kx, to: Y }); await call(Y, { a: 'accept', k: ky, from: X });
  await C({ lv: 2, p: 500, b: 3 }); ok(boxOf(X).pubOf().ca.length === 0, 'Card: lần gửi đầu chưa có mốc');
  await C({ lv: 2, p: 500, b: 3, ch: 9000, r: 16, bc: 400000000, la: 5 }); ok(boxOf(X).pubOf().ca.length === 0 && !('la' in boxOf(X).pubOf().cs), 'Card: khóa mới xuất hiện không tính là mốc, khóa lạ bị bỏ');
  T += 1000; await C({ lv: 3, p: 400, b: 3, ch: 9999, r: 15, bc: 400000000 }); const ca = boxOf(X).pubOf().ca; ok(ca.map(x => x.k + x.v).sort().join() === 'lv3,r15', 'Card: lên cấp, lên rank là mốc; pot nhỏ hơn, Chip thì không', JSON.stringify(ca));
  T += 1000; await C({ lv: 4, r: 17 }); ok(boxOf(X).pubOf().ca.map(x => x.k + x.v).sort().join() === 'lv4,r15', 'Card: cùng loại trong 30 phút thì gộp, tụt rank không tính');
  const thay = async g => (await call(Y, { a: 'me', k: ky, full: 1, g, gs: '' })).friends.find(f => f.code === X), k = await thay('poker'), w = await thay('blocks');
  ok(k.cs.lv === 4 && k.ca.length === 2, 'bạn mở Card thấy hồ sơ và mốc'); ok(!('cs' in w) && !('ca' in w), 'bạn mở World không thấy');
}
{ // kết bạn từ bàn chơi (table-do.js gọi tuBan sau khi đã kiểm khóa)
  const X = newFriendCode(rnd), Y = newFriendCode(rnd); await call(X, { a: 'hello', k: 'x'.repeat(20), name: 'Xuân' }); await call(Y, { a: 'hello', k: 'y'.repeat(20), name: 'Yên' });
  ok((await boxOf(X).tuBan('rel', Y)).f === 'no', 'chưa quen: no'); ok((await boxOf(X).tuBan('add', Y)).f === 'sent' && (await boxOf(Y).tuBan('rel', X)).f === 'in', 'gửi lời: bên kia thấy in');
  ok((await boxOf(X).tuBan('add', Y)).f === 'sent', 'gửi lần nữa: không lỗi'); ok((await boxOf(Y).tuBan('add', X)).f === 'yes' && (await boxOf(X).tuBan('rel', Y)).f === 'yes', 'bên kia bấm đồng ý: thành bạn cả hai');
  ok((await boxOf('ZZZZZZZ2').tuBan('rel', X)).err, 'hộp chưa có: báo lỗi');
}
{ // nhãn dán, bong bóng: chỉ nhận mã có trong danh mục; máy khách cũ đọc được chữ thay thế
  const X = newFriendCode(rnd), Y = newFriendCode(rnd), kx = 'x'.repeat(20), ky = 'y'.repeat(20); await call(X, { a: 'hello', k: kx, name: 'Xuân' }); await call(Y, { a: 'hello', k: ky, name: 'Yên' });
  await boxOf(X).tuBan('add', Y); await boxOf(Y).tuBan('add', X);
  const gui = async (o, i) => { T += 9000; await call(X, Object.assign({ a: 'msg', k: kx, to: Y, i }, o)); return (await call(Y, { a: 'chat', k: ky, with: X })).msgs.find(m => m.i === i); };
  let m = await gui({ stk: 'meo-gg', text: 'gì cũng được', bb: 'bubble-pearl' }, 'stk0000001');
  ok(m && m.stk === 'meo-gg' && m.x === 'Nhãn dán: GG' && !m.bb, 'nhãn dán: người nhận thấy đúng mã, chữ thay thế do máy chủ đặt, không kèm bong bóng', JSON.stringify(m));
  ok((await call(X, { a: 'chat', k: kx, with: Y })).msgs.find(x => x.i === 'stk0000001').stk === 'meo-gg', 'nhãn dán: người gửi cũng lưu mã');
  m = await gui({ text: 'chào', bb: 'bubble-velvet' }, 'bb00000001'); ok(m && m.bb === 'bubble-velvet' && m.x === 'chào', 'bong bóng: người nhận thấy kiểu của người gửi', JSON.stringify(m));
  m = await gui({ stk: 'la-hoac', text: 'Nhãn dán: lạ', bb: 'frame-gold' }, 'la00000001'); ok(m && !('stk' in m) && !('bb' in m) && m.x === 'Nhãn dán: lạ', 'mã lạ bị bỏ qua, tin vẫn tới', JSON.stringify(m));
  m = await gui({ stk: '__proto__', text: 'a', bb: 'bubble-none' }, 'la00000002'); ok(m && !('stk' in m) && !('bb' in m), 'tên đặc biệt và bong bóng mặc định không lưu');
  ok((await call(X, { a: 'msg', k: kx, to: Y, stk: 'khong-co' })).err, 'mã nhãn dán lạ không kèm chữ: coi là tin trống');
  await call(X, { a: 'unsend', k: kx, with: Y, i: 'stk0000001' }); m = (await call(Y, { a: 'chat', k: ky, with: X })).msgs.find(x => x.i === 'stk0000001'); ok(m && m.d && !('stk' in m) && !m.x, 'thu hồi nhãn dán: xóa mã ở cả hai máy', JSON.stringify(m));
}
{ // chặn, báo xấu, lọc từ
  const X = newFriendCode(rnd), Y = newFriendCode(rnd), kx = 'x'.repeat(20), ky = 'y'.repeat(20), guiXau = []; await call(X, { a: 'hello', k: kx, name: 'Xuân', av: 'p2' }); await call(Y, { a: 'hello', k: ky, name: 'Yên', av: 'p3' });
  const x = b => call(X, Object.assign({ k: kx }, b)), y = b => call(Y, Object.assign({ k: ky }, b)), nhan = async (a, to, text, i) => { T += 9000; return a({ a: 'msg', to, text, i }); }; let xauOk = true;
  boxOf(X).xau = async o => { guiXau.push(o); return { ok: xauOk }; };
  ok((await x({ a: 'chan', who: Y })).err && (await x({ a: 'bao', who: Y, ly: 'spam' })).err, 'người chưa quen: không chặn, không báo xấu được bằng mã đoán mò');
  await y({ a: 'add', to: X }); await x({ a: 'accept', from: Y });
  await nhan(y, X, 'bí mật một', 'tin0000001'); await nhan(y, X, 'đồ khốn, đm mày', 'tin0000002'); await nhan(x, Y, 'mình nói', 'tin0000003');
  let m = (await x({ a: 'chat', with: Y })).msgs; ok(m[1].x === 'đồ khốn, *** mày' && (await y({ a: 'chat', with: X })).msgs[1].x === m[1].x, 'từ tục bị thay ở cả hai phía', m[1].x);
  ok(/Chọn lý do/.test((await x({ a: 'bao', who: Y, ly: 'la' })).err), 'báo xấu phải có lý do hợp lệ');
  let r = await x({ a: 'bao', who: Y, ly: 'quayroi', i: 'tin0000002', x: 'nội dung bịa' });
  ok(r.ok && guiXau.length === 1 && guiXau[0].x === 'đồ khốn, *** mày' && guiXau[0].w === Y && guiXau[0].c === X && guiXau[0].noi === 'chat' && !JSON.stringify(guiXau).includes('bí mật') && !JSON.stringify(guiXau).includes('bịa'), 'báo xấu một tin: gửi đúng tin đó từ hộp máy chủ, không kèm tin khác, không nhận chữ bịa', JSON.stringify(guiXau[0]));
  ok(/không còn/.test((await x({ a: 'bao', who: Y, ly: 'spam', i: 'tin0000003' })).err), 'không báo xấu tin của chính mình');
  r = await x({ a: 'bao', who: Y, ly: 'ten' }); ok(r.ok && guiXau[1].noi === 'hoso' && guiXau[1].x === '', 'báo xấu từ hồ sơ: không kèm tin nào');
  xauOk = false; ok(/Chưa gửi được/.test((await x({ a: 'bao', who: Y, ly: 'spam' })).err), 'hộp thư hỏng: báo thật là chưa gửi được'); xauOk = true;
  for (let i = 0; i < 8; i++) await x({ a: 'bao', who: Y, ly: 'spam' }); ok(/nhiều báo xấu/.test((await x({ a: 'bao', who: Y, ly: 'spam' })).err), 'quá 10 lần một ngày thì dừng');
  T += 864e5 + 1; ok((await x({ a: 'bao', who: Y, ly: 'spam' })).ok, 'qua ngày báo lại được');
  await y({ a: 'ping', to: X, game: 'blocks' });
  r = await x({ a: 'chan', who: Y }); ok(!r.err && !r.friends.length && !r.inv.length && r.chan.length === 1 && r.chan[0].name === 'Yên' && r.chan[0].av === 'p3', 'chặn: hết là bạn, lời mời mất, vào danh sách chặn', JSON.stringify(r.chan));
  ok(!khoCua[X].m.has('c:' + Y) && !khoCua[Y].m.has('c:' + X), 'chặn: tin giữa hai bên bị xóa');
  ok((await nhan(y, X, 'này', 'tin0000009')).err === 'Người này chưa là bạn.' && (await y({ a: 'ping', to: X, game: 'blocks' })).err && (await y({ a: 'watch', who: X })).err, 'người bị chặn không nhắn, không mời, không vào xem được');
  for (const a of ['in_msg', 'in_inv', 'in_watch', 'in_ok', 'in_re']) ok((await boxOf(X).inner(a, { from: Y, p: { name: 'Yên' }, text: 'a', game: 'blocks' })).err, 'gọi thẳng vào hộp cũng bị chặn: ' + a);
  r = await y({ a: 'add', to: X }); ok(!r.err && r.reqOut.includes(X) && !JSON.stringify(r).includes('chặn') && !(await x({ a: 'me' })).reqIn.length, 'người bị chặn xin kết bạn: thấy đã gửi như thường, bên này không hiện gì');
  delete boxOf(Y).s.reqOut[X]; r = await boxOf(Y).tuBan('add', X); ok(r.f === 'sent' && r.im === 1 && !(await x({ a: 'me' })).reqIn.length, 'xin kết bạn từ bàn Card cũng vậy, và bàn không báo cho người đã chặn');
  ok(/Bỏ chặn/.test((await x({ a: 'add', to: Y })).err), 'muốn kết bạn lại thì phải bỏ chặn trước');
  boxOf(Y).s.friends[X] = { t: T, name: 'Xuân' }; r = await y({ a: 'me', full: 1 }); ok(!r.friends.length, 'lúc chặn bị rớt mạng: lần hỏi sau người kia tự gỡ');
  r = await x({ a: 'mochan', who: Y }); ok(!r.chan.length && !r.friends.length, 'bỏ chặn: hết trong danh sách, không tự thành bạn lại');
  delete boxOf(Y).s.reqOut[X]; await y({ a: 'add', to: X }); r = await x({ a: 'chan', who: Y }); ok(!r.reqIn.length && r.chan.length === 1 && !(await y({ a: 'me' })).reqOut.length, 'chặn được cả người đang xin kết bạn');
  await y({ a: 'bye' }); ok(!(await x({ a: 'me' })).err, 'người bị chặn xóa hồ sơ: không lỗi');
  await x({ a: 'hello', name: 'Cặc To' }); ok((await x({ a: 'me' })).name === 'Người chơi', 'tên tục thì người khác thấy "Người chơi"');
  ok((await x({ a: 'chan', who: '__proto__' })).err && (await x({ a: 'mochan', who: 'constructor' })).code, 'mã lạ không làm hỏng danh sách chặn');
}
{ // tắt nhận lời kết bạn; giới hạn lệnh add 10 lời mỗi giờ, 30 mỗi ngày
  const tao = async (c, name) => { const h = b => call(c, Object.assign({ k: c.toLowerCase().repeat(3) }, b)); await h({ a: 'hello', name }); return h; };
  const X = 'KHKHKHK2', Y = 'KHKHKHK3', Z = 'KHKHKHK4', x = await tao(X, 'Xa'), y = await tao(Y, 'Yen'), z = await tao(Z, 'Zen');
  let r = await y({ a: 'addset', on: false }); ok(r.ok && r.nk === true && (await y({ a: 'me' })).nk === true, 'tắt nhận lời kết bạn');
  r = await x({ a: 'add', to: Y }); ok(r.err === 'Chưa gửi được lời kết bạn.' && !/tắt|chặn/i.test(r.err), 'người gửi thấy câu báo chung', r.err);
  ok(!(await y({ a: 'me' })).reqIn.length && !(await x({ a: 'me' })).reqOut.length, 'không bên nào giữ lời mời');
  r = await boxOf(X).tuBan('add', Y); ok(r.err === 'Chưa gửi được lời kết bạn.', 'xin từ bàn chơi cũng vậy');
  r = await y({ a: 'add', to: Z }); ok(!r.err, 'người đã tắt vẫn gửi lời đi được');
  r = await z({ a: 'add', to: Y }); ok(!r.err && r.friends.some(f => f.code === Y), 'người mình đã mời thì đồng ý ngược lại được dù đang tắt');
  r = await y({ a: 'addset', on: true }); ok(r.ok && r.nk === false && !(await x({ a: 'add', to: Y })).err && (await y({ a: 'me' })).reqIn.length === 1, 'bật lại thì gửi tới nơi');

  const A2 = 'NNNNNNN2', a = await tao(A2, 'Hang'), ma = i => 'MMMMMM' + 'ABCDEFGHJKMNPQRSTUVWXYZ'[i >> 3] + '23456789'[i & 7];
  for (let i = 0; i < 40; i++) await tao(ma(i), 'N' + i);
  T += 10;
  for (let i = 0; i < 10; i++) { r = await a({ a: 'add', to: ma(i) }); if (r.err) break; }
  ok(!r.err && r.reqOut.length === 10, '10 lời trong một giờ đi được', r.err);
  r = await a({ a: 'add', to: ma(10) }); ok(/Một lúc nữa/.test(r.err) && !(await a({ a: 'me' })).reqOut.includes(ma(10)), 'lời thứ 11 trong giờ bị dừng');
  ok(!(await a({ a: 'add', to: ma(0) })).err, 'gửi lại cho người đang chờ không bị tính');
  T += 3600001; for (let i = 10; i < 20; i++) r = await a({ a: 'add', to: ma(i) }); ok(!r.err, 'qua một giờ gửi tiếp được');
  T += 3600001; for (let i = 20; i < 30; i++) r = await a({ a: 'add', to: ma(i) }); ok(!r.err && r.reqOut.length === 30, 'đủ 30 lời trong ngày');
  T += 3600001; r = await a({ a: 'add', to: ma(30) }); ok(/Mai gửi tiếp/.test(r.err), 'lời thứ 31 trong ngày bị dừng', r.err);
  ok(!(await a({ a: 'add', to: ma(5) })).err, 'hết hạn mức vẫn gửi lại cho người đang chờ được');
  T += 864e5; ok(!(await a({ a: 'add', to: ma(30) })).err, 'hôm sau gửi lại được');
  const B2 = 'NNNNNNN3', b2 = await tao(B2, 'Do'); for (let i = 0; i < 10; i++) await b2({ a: 'add', to: 'QQQQQQ2' + '23456789AB'[i] });
  ok(/Một lúc nữa/.test((await b2({ a: 'add', to: ma(1) })).err), 'dò mã không có thật cũng bị tính');
}
console.log(res.join('\n')); console.log(bad ? `\n${bad} LỖI` : `\nĐẠT ${res.length}/${res.length}`);
process.exit(bad ? 1 : 0);
