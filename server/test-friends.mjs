// Test bạn bè (friends.js) bằng Node, không cần wrangler: mỗi người một Box với kho giả, hộp gọi nhau trực tiếp.
import { Box, newFriendCode, okCode, ON_MS, INV_MS } from './src/friends.js';
const res = []; let bad = 0;
const ok = (c, n, x) => { res.push((c ? 'ok   ' : 'FAIL ') + n + (x !== undefined ? '  ' + x : '')); if (!c) bad++; };

let T = 1000000;
const now = () => T;
const boxes = {};
const kho = () => { const m = new Map(); return { get: async k => structuredClone(m.get(k)), put: async (k, v) => { m.set(k, structuredClone(v)); } }; };
const boxOf = c => boxes[c] || (boxes[c] = new Box(kho(), peer, now));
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
ok((await call(A, { a: 'ping', k: kA, to: B, game: 'hack' })).err, 'game lạ bị từ chối');
ok((await call(B, { a: 'ping', k: kB, to: C, game: 'blocks' })).err, 'không mời nhanh được người chưa là bạn');
await call(B, { a: 'dismiss', k: kB, from: A });

// nhắn tin
r = await call(A, { a: 'msg', k: kA, to: B, text: '  Chào <b>Bình</b>  ' });
ok(!r.err, 'nhắn tin cho bạn được');
r = await call(B, { a: 'me', k: kB, full: 1 });
const fa = r.friends.find(f => f.code === A);
ok(fa.u === 1 && /Chào/.test(fa.lm) && !/[<>]/.test(fa.lm), 'người nhận thấy 1 tin chưa đọc, đã lọc thẻ HTML', fa.lm);
ok((await call(A, { a: 'msg', k: kA, to: B, text: 'lại' })).err, 'gửi dồn trong 1 giây bị chặn');
T += 1500;
ok((await call(B, { a: 'msg', k: kB, to: C, text: 'xin chào' })).err, 'không nhắn được người chưa là bạn');
ok((await call(B, { a: 'msg', k: kB, to: A, text: '   ' })).err, 'tin trống bị từ chối');
await call(B, { a: 'msg', k: kB, to: A, text: 'Chào An' });
r = await call(B, { a: 'chat', k: kB, with: A });
ok(r.msgs.length === 2 && r.msgs[0].o === 0 && r.msgs[1].o === 1, 'mở cuộc trò chuyện: 2 tin, đúng chiều gửi/nhận');
ok(!(await call(B, { a: 'me', k: kB })).friends.find(f => f.code === A).u, 'mở xem xong thì hết chưa đọc');
ok((await call(A, { a: 'me', k: kA })).friends.find(f => f.code === B).u === 1, 'An có 1 tin chưa đọc từ Bình');
for (let i = 0; i < 90; i++) { T += 1100; await call(A, { a: 'msg', k: kA, to: B, text: 'm' + i }); }
r = await call(A, { a: 'chat', k: kA, with: B });
ok(r.msgs.length <= 80, 'cuộc trò chuyện giữ tối đa 80 tin', r.msgs.length);

// liên hệ gọi thoại (Messenger/Zalo): chỉ bạn bè thấy, lọc đúng dạng
{
  const { ctOf } = await import('./src/friends.js');
  ok(JSON.stringify(ctOf({ m: 'https://m.me/abc.def12', z: '+84 912-345-678' })) === '{"m":"abc.def12","z":"0912345678"}', 'liên hệ: chuẩn hóa link Messenger và số Zalo');
  ok(ctOf({ m: 'a b', z: '12' }) === null && ctOf({ m: '<x>', z: 'abc' }) === null, 'liên hệ: giá trị bậy bị loại');
  await call(A, { a: 'hello', k: kA, name: 'An', lv: 3, ct: { m: 'an.gamer', z: '0901234567' } });
  const seenB = (await call(B, { a: 'me', k: kB, full: 1 })).friends.find(f => f.code === A);
  ok(seenB && seenB.ct && seenB.ct.m === 'an.gamer', 'bạn bè thấy liên hệ gọi thoại của An');
  await call(A, { a: 'hello', k: kA, name: 'An', lv: 3, ct: {} });
  ok(!(await call(B, { a: 'me', k: kB, full: 1 })).friends.find(f => f.code === A).ct, 'xóa liên hệ thì bạn bè không còn thấy');
}

// hủy kết bạn
await call(A, { a: 'invite', k: kA, to: B, room: { code: 'K7Q2MX', mode: 'cash' } });
await call(B, { a: 'remove', k: kB, who: A });
ok(!(await call(A, { a: 'me', k: kA })).friends.some(f => f.code === B), 'Bình hủy kết bạn: An cũng mất Bình');
ok(!(await call(B, { a: 'me', k: kB })).inv.length, 'hủy kết bạn: lời mời cũ của người đó mất');

// tên bậy
await call(C, { a: 'hello', k: kC, name: '<script>x</script>' + 'y'.repeat(40) });
const nc = (await call(A, { a: 'me', k: kA, full: 1 })).friends.find(f => f.code === C).name;
ok(!/[<>]/.test(nc) && nc.length <= 18, 'tên có thẻ HTML / quá dài bị lọc', nc);
// hộp gọi nhau không có khóa: chỉ đi qua đường trong, máy khách không gọi được (worker chỉ chuyển /pub)
ok((await boxOf(A).inner('in_inv', { from: 'ZZZZZZZZ', room: { code: 'K7Q2MX' } })).err, 'lời mời giả từ người lạ bị bỏ');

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
  let big = []; for (let i = 0; i < 9; i++) big = diffAct({ rl: i }, { rl: i + 1 }, big, t0 + i * 3600000);
  ok(big.length <= 6 && big[0].v === 9, 'hoạt động: giữ tối đa 6 mục, mới nhất đứng đầu');
}
console.log(res.join('\n')); console.log(bad ? `\n${bad} LỖI` : `\nĐẠT ${res.length}/${res.length}`);
process.exit(bad ? 1 : 0);
