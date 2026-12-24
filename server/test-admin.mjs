// Test trang quản trị: sổ chung (so.js), quyền và lệnh (admin.js), hộp người chơi báo vào sổ. node test-admin.mjs
import worker from './src/index.js';
import { So, ngayVN, ON_SO, cheDo } from './src/so.js';
import { Box, newFriendCode } from './src/friends.js';
import { Inbox } from './src/inbox.js';
const res = []; let bad = 0;
const ok = (c, n, x) => { res.push((c ? 'ok   ' : 'FAIL ') + n + (!c && x !== undefined ? '  ' + JSON.stringify(x) : '')); if (!c) bad++; };

const giay = 1000, phut = 60000; let T = Date.UTC(2026, 11, 24, 5); const now = () => T;
const kho = () => { const m = new Map(); return { m, get: async k => structuredClone(m.get(k)), put: async (k, v) => { m.set(k, structuredClone(v)); }, del: async k => { [].concat(k).forEach(x => m.delete(x)); }, wipe: async () => m.clear(), list: async p => new Map([...m].filter(([k]) => k.startsWith(p)).sort()) }; };
const ks = kho(); let so = new So(ks, now), hong = false;
const hop = {}, peer = c => async (a, b) => hop[c] ? hop[c].inner(a, JSON.parse(JSON.stringify(b))) : { gone: true, err: 'x' };
const boxOf = c => hop[c] = hop[c] || new Box(kho(), peer, now, null, null, async (f, o) => { if (hong) throw new Error('sổ hỏng'); return so[f](structuredClone(o)); });
const call = async (c, b) => { const r = await boxOf(c).pub(c, Object.assign({ c, k: c.repeat(3) }, b)); await boxOf(c).dangBao; return JSON.parse(JSON.stringify(r)); };   // qua JSON như đường mạng thật
let seed = 9; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, A = newFriendCode(rnd), B = newFriendCode(rnd);

// cổng máy chủ với DO giả
const st = { storage: (m => ({ put: async (k, v) => m.set(k, v), get: async k => m.get(k), delete: async a => a.forEach(k => m.delete(k)), list: async ({ prefix, reverse }) => { let a = [...m].filter(([k]) => k.startsWith(prefix)).sort(); if (reverse) a.reverse(); return new Map(a); } }))(new Map()) }, ib = new Inbox(st);
const env = { SESSION_KEY: 'khoa-thu', ADMIN_SUBS: '11111, 22222', SO: { idFromName: n => n, get: () => ({ fetch: async (u, o) => { const { f, a } = JSON.parse(o.body); return Response.json(await so[f](...a)); } }) },
  RANK: { idFromName: n => n, get: n => ({ fetch: async () => Response.json({ that: n.endsWith(':20') ? 2 : 0 }) }) },
  INBOX: { idFromName: n => n, get: () => ({ fetch: (u, o) => ib.fetch(new Request(u, o)) }) },
  PLAYER: { idFromName: n => n, get: c => ({ fetch: async (u, o) => { const b = JSON.parse(o.body), p = new URL(u).pathname; return Response.json(p === '/admin' ? await boxOf(c).admin(b.act, b) : p === '/aila' ? await boxOf(c).aiLa(b.k) : { err: 'x' }); } }) } };
const e = new TextEncoder(), b64 = b => Buffer.from(b).toString('base64url');
const phien = async (s, exp = Date.now() + 180 * 864e5) => { const p = b64(e.encode(JSON.stringify({ s, e: exp }))), k = await crypto.subtle.importKey('raw', e.encode(env.SESSION_KEY), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return p + '.' + b64(await crypto.subtle.sign('HMAC', k, e.encode(p))); };
const goi = async (body, tk) => { const r = await worker.fetch(new Request('https://x/admin', { method: 'POST', headers: tk ? { Authorization: 'Bearer ' + tk } : {}, body: JSON.stringify(body) }), env); return { st: r.status, o: await r.json() }; };
const AD = await phien('22222');

// 1. thời gian chơi
await call(A, { a: 'hello', name: 'An', lv: 2, g: 'plaza' });
for (let i = 0; i < 10; i++) { T += 30 * giay; await call(A, { a: 'me', g: 'blocks', gs: 'Vô tận' }); }
let x = await so.xem(), p = x.ng.find(z => z.c === A);
ok(p && p.name === 'An' && p.on === 1 && p.g === 'blocks' && p.s === 'Vô tận' && !p.cu, 'người mới hiện trong sổ, đang online ở Blocks', p);
ok(p.tg.blocks >= 3.5 * phut && p.tg.blocks <= 4.5 * phut, 'cộng đúng thời gian chơi (9 nhịp 30 giây, phần cuối chờ lần báo sau)', p.tg);
ok(x.ngay[0].n === 1 && Object.keys(x.ngay[0].u).length === 1 && x.ngay[0].u[A] > 0 && x.ngay[0].g.blocks.u.length === 1, 'số liệu ngày: 1 người mới, 1 người chơi Blocks', x.ngay[0]);
const truoc = p.tg.blocks; T += 3600 * giay; await call(A, { a: 'me', g: 'blocks' }); T += 61 * giay; await call(A, { a: 'me', g: 'blocks' });
p = (await so.xem()).ng[0]; ok(p.tg.blocks - truoc <= 2.5 * phut, 'nghỉ một giờ không bị tính là đang chơi', p.tg.blocks - truoc);
// bảng Plaza mở trong game báo xen kẽ
{ const c = newFriendCode(rnd); await call(c, { a: 'hello', name: 'Xen', g: 'slice' }); for (let i = 0; i < 12; i++) { T += 15 * giay; await call(c, { a: 'me', g: i % 2 ? 'slice' : 'plaza' }); } T += 61 * giay; await call(c, { a: 'me', g: 'slice' }); T += 61 * giay; await call(c, { a: 'me', g: 'slice' }); const q = (await so.xem()).ng.find(z => z.c === c); ok(q.tg.slice >= 3.5 * phut, 'hai nơi báo xen kẽ vẫn cộng đủ giờ chơi', q.tg); await call(c, { a: 'bye' }); }
// sổ hỏng: người chơi không bị ảnh hưởng, thời gian không mất
hong = true; T += 61 * giay; const h1 = await call(A, { a: 'me', g: 'blocks' }); T += 61 * giay; const h2 = await call(A, { a: 'me', g: 'blocks' }); hong = false; const t1 = (await so.xem()).ng[0].tg.blocks;
T += 61 * giay; await call(A, { a: 'me', g: 'blocks' }); const t2 = (await so.xem()).ng[0].tg.blocks;
ok(h1.code === A && h2.code === A, 'sổ hỏng: người chơi vẫn vào bình thường'); ok(t2 - t1 >= 120 * giay, 'sổ hỏng: thời gian chơi được báo bù', t2 - t1);
T += ON_SO; ok((await so.xem()).ng[0].on === 0, 'im 2 phút rưỡi: hết online');
ok(ngayVN(Date.UTC(2026, 11, 24, 17, 1)) === '2026-12-25', 'ngày tính theo giờ Việt Nam');
so = new So(ks, now); ok((await so.xem()).ng[0].tg.blocks === t2, 'sổ nạp lại từ kho vẫn đủ số');

// 2. quyền
ok((await goi({ a: 'xem' })).st === 401, 'chưa đăng nhập: 401');
let r = await goi({ a: 'xem' }, await phien('33333')); ok(r.st === 403 && !r.o.ng && r.o.id === '33333', 'người thường: 403, không lộ dữ liệu, thấy mã của chính mình', r);
ok((await goi({ a: 'rank' }, await phien('33333'))).st === 403 && (await goi({ a: 'rank' }, AD)).o.dem[19] === 2, 'bảng rank: chỉ quản trị xem được');
ok((await goi({ a: 'xem' }, AD.slice(0, -3) + 'abc')).st === 401, 'khóa phiên bị sửa: 401');
ok((await goi({ a: 'xem' }, await phien('22222', Date.now() - 1))).st === 401, 'khóa phiên hết hạn: 401');
{ const g = env.ADMIN_SUBS; env.ADMIN_SUBS = ''; ok((await goi({ a: 'xem' }, AD)).st === 403, 'chưa đặt ADMIN_SUBS: không ai vào được'); env.ADMIN_SUBS = g; }
r = await goi({ a: 'xem' }, AD); ok(r.st === 200 && r.o.ng.length === 1 && Array.isArray(r.o.gy), 'admin xem được');
ok(!JSON.stringify(r.o).match(/"kh"|"friends"|"cv"/), 'không trả khóa, danh sách bạn hay tin nhắn');

// 3. tặng Vàng
ok((await goi({ a: 'qua', c: A, g: 501 }, AD)).o.err && (await goi({ a: 'qua', c: A, g: -5 }, AD)).o.err && (await goi({ a: 'qua', c: A, g: 'x' }, AD)).o.err, 'tặng quá 500, số âm, không phải số: từ chối');
ok((await goi({ a: 'qua', c: 'ZZZZZZZZ', g: 5 }, AD)).o.err, 'tặng người không có: báo lỗi');
await goi({ a: 'qua', c: A, g: 50, x: 'Cảm ơn đã chơi thử' }, AD); r = await call(A, { a: 'me', g: 'plaza' });
ok(r.qua.length === 1 && /^[a-z0-9-]{8,40}$/.test(r.qua[0].i || '') && r.qua[0].g === 50 && r.qua[0].x === 'Cảm ơn đã chơi thử', 'người chơi thấy quà', r.qua);
await call(B, { a: 'hello', name: 'Bình', g: 'plaza' }); await call(B, { a: 'quaok', ids: [r.qua[0].i] }); ok((await call(A, { a: 'me' })).qua.length === 1, 'người khác không nhận thay được');
r = await call(A, { a: 'quaok', ids: [r.qua[0].i] }); ok(!r.qua, 'nhận xong thì quà hết');

// 4. đổi tên
await goi({ a: 'ten', c: A, name: '<b>Bạn An</b>' }, AD); ok((await boxOf(A).load()).name === 'bBạn An/b', 'tên mới bỏ dấu thẻ', boxOf(A).s.name);
await goi({ a: 'ten', c: A, name: 'Bạn An' }, AD); r = await call(A, { a: 'hello', name: 'An', g: 'plaza' });
ok(r.name === 'Bạn An' && r.doiTen.cu === 'An', 'máy khách gửi lại tên cũ: vẫn giữ tên admin đặt', [r.name, r.doiTen]);
r = await call(A, { a: 'hello', name: 'An Nhiên', g: 'plaza' }); ok(r.name === 'An Nhiên' && !r.doiTen, 'người chơi tự đặt tên khác thì được');

// 5. khóa phần online
await goi({ a: 'khoa', c: A, on: true }, AD);
ok((await call(A, { a: 'add', to: B })).khoa && (await call(A, { a: 'msg', to: B, text: 'x' })).khoa && (await call(A, { a: 'live' })).khoa, 'đang khóa: không kết bạn, nhắn tin, mở phòng xem');
r = await call(A, { a: 'me', g: 'roe' }); ok(r.code === A && r.khoa === 1, 'đang khóa: vẫn chơi và báo online được'); ok((await boxOf(A).tuBan('add', B)).err, 'đang khóa: không kết bạn từ bàn Card');
await goi({ a: 'khoa', c: A, on: false }, AD); ok(!(await call(A, { a: 'add', to: B })).err, 'mở khóa: kết bạn lại được');

// 6. thông báo, đóng game, góp ý, nhật ký
const cau = async () => (await worker.fetch(new Request('https://x/cau'), env)).json();
ok((await cau()).tb === null, 'chưa có thông báo'); await goi({ a: 'tb', x: 'Tối nay có bản mới', ngay: 3 }, AD); T = Date.now();
let c = await cau(); ok(c.tb.x === 'Tối nay có bản mới' && c.tb.i, 'thông báo ra ngay', c);
await goi({ a: 'dong', g: 'slice', x: 'Đang sửa lỗi' }, AD); ok((await cau()).dong.slice === 'Đang sửa lỗi', 'đóng game'); ok((await goi({ a: 'dong', g: 'xyz', x: '' }, AD)).o.err, 'game lạ bị từ chối');
await goi({ a: 'dong', g: 'slice', x: null }, AD); await goi({ a: 'tb', x: '' }, AD); c = await cau(); ok(!c.tb && !('slice' in c.dong), 'mở lại và gỡ thông báo', c);
await ib.fetch(new Request('https://inbox/', { method: 'POST', body: JSON.stringify({ msg: 'Game hay', who: 'a' }) })); let gy = (await goi({ a: 'xem' }, AD)).o.gy[0];
await goi({ a: 'gopy', k: gy.k, on: true }, AD); ok((await goi({ a: 'xem' }, AD)).o.gy[0].done === 1, 'góp ý đánh dấu đã xử lý'); ok((await goi({ a: 'gopy', k: 'cfg', on: true }, AD)).o.err, 'chỉ đụng được khóa góp ý');
c = await cau(); ok(Math.abs(c.sk.t - Date.now()) < 5000 && !c.sk.tat.length, '/cau cho giờ máy chủ, chưa tắt sự kiện nào', c.sk);
await goi({ a: 'sukien', i: 'tet-2027', on: false }, AD); await goi({ a: 'sukien', i: 'tet-2027', on: false }, AD); ok((await cau()).sk.tat.join() === 'tet-2027', 'tắt sự kiện: ra ngay, bấm hai lần vẫn một dòng');
await goi({ a: 'sukien', i: '*', on: false }, AD); ok((await cau()).sk.tat.length === 2, 'tắt mọi sự kiện'); await goi({ a: 'sukien', i: '*', on: true }, AD); await goi({ a: 'sukien', i: 'tet-2027', on: true }, AD); ok(!(await cau()).sk.tat.length && (await goi({ a: 'sukien', i: 'la', on: false }, AD)).o.err, 'mở lại được, mã lạ bị từ chối');
// 6'. hẹn giờ (sổ dùng đồng hồ giả T, cửa admin kiểm bằng giờ thật nên cho T chạy theo Date.now)
{ const that = Date.now, T0 = T; let lech = 0; Date.now = () => that() + lech; const chinh = n => { lech = n; T = Date.now(); }; chinh(0); const H = 3600e3, G = async o => (await goi(o, AD)).o;
  ok(!(await G({ a: 'tb', x: 'Tin cũ', ngay: 3, tu: 0 })).err && !(await G({ a: 'dong', g: 'roe', x: '', mo: 0 })).err && !(await so.xem()).cfg.dong.roe.mo, 'bỏ trống giờ (trang gửi 0): làm ngay'); await G({ a: 'dong', g: 'roe', x: null }); const t1 = Date.now() + 2 * H; ok(!(await G({ a: 'tb', x: 'Tin hẹn', ngay: 1, tu: t1 })).err && (await cau()).tb.x === 'Tin cũ', 'hẹn giờ: trước giờ vẫn là tin cũ');
  ok((await G({ a: 'tb', x: 'a', tu: Date.now() - 1000 })).err && (await G({ a: 'tb', x: 'a', tu: Date.now() + 31 * 24 * H })).err && (await G({ a: 'tb', x: 'a', tu: 'abc' })).err && (await G({ a: 'dong', g: 'roe', x: '', mo: Date.now() - 1 })).err, 'giờ đã qua, quá 30 ngày, không phải số: từ chối');
  await G({ a: 'dong', g: 'slice', x: 'Sửa', mo: t1 + H }); let v = await cau(); ok(v.dong.slice === 'Sửa' && v.mo.slice === t1 + H && !('ke' in v), 'đóng có giờ tự mở', v);
  chinh(2 * H - 5000); await cau(); chinh(2 * H + 1000); v = await cau(); ok(v.tb.x === 'Tin hẹn' && 'slice' in v.dong, 'tới giờ: tin hẹn hiện ngay, không đợi hết 20 giây nhớ tạm', v);
  chinh(3 * H + 1000); v = await cau(); let z = (await goi({ a: 'xem' }, AD)).o; ok(!('slice' in v.dong) && !z.cfg.dong.slice && z.log.some(l => l.a === 'tumo' && l.x === 'slice'), 'tới giờ: game tự mở, có ghi nhật ký', [v, z.log[0]]);
  chinh(26 * H + 1000); ok((await cau()).tb === null, 'tin hẹn hết hạn tính từ giờ bắt đầu');
  await G({ a: 'tb', x: 'Hẹn rồi bỏ', tu: Date.now() + H }); await G({ a: 'bohen' }); chinh(28 * H); ok((await cau()).tb === null && !(await so.xem()).cfg.hen, 'bỏ hẹn thì không gửi');
  await G({ a: 'dong', g: 'slice', x: 'Sửa', mo: Date.now() + H }); await G({ a: 'dong', g: 'slice', x: null }); chinh(30 * H); v = await so.xem(); ok(!v.cfg.dong.slice && v.log.filter(l => l.a === 'tumo').length === 1, 'mở tay trước giờ: tới giờ không ghi thêm');
  Date.now = that; T = that(); await G({ a: 'tb', x: '' });
}
// 6''. quà nhiều người
{ const T0 = T, C = Array.from({ length: 95 }, () => newFriendCode(rnd)); T = Date.now(); const G = async o => (await goi(o, AD)).o, cuT = T;
  T = cuT - 3 * 864e5; for (const c of C.slice(0, 5)) await call(c, { a: 'hello', name: 'Cũ', g: 'plaza' }); T = cuT - 8 * 864e5; const xua = newFriendCode(rnd); await call(xua, { a: 'hello', name: 'Xưa', g: 'plaza' }); T = cuT;
  for (const c of C.slice(5)) await call(c, { a: 'hello', name: 'Mới', g: 'plaza' });
  const nay = [...so.p.values()].filter(p => p.d === ngayVN(T)).length, bay = [...so.p.values()].filter(p => p.d > ngayVN(T - 7 * 864e5)).length;
  ok((await G({ a: 'xemnhom', nhom: 'nay', g: 0 })).err && (await G({ a: 'xemnhom', nhom: 'nay', g: 101 })).err && (await G({ a: 'xemnhom', nhom: 'het', g: 5 })).err && (await G({ a: 'guinhom', i: 'aaaaaaaaaaaa' })).err && (await G({ a: 'guinhom' })).err, 'quà nhóm: 0, 101 Vàng, nhóm lạ, gửi khi chưa xem trước: từ chối');
  const x1 = await G({ a: 'xemnhom', nhom: 'nay', g: 7, x: 'Quà' }), x7 = await G({ a: 'xemnhom', nhom: '7ng', g: 7, x: 'Quà' });
  ok(x1.n === nay && x1.vang === nay * 7 && x7.n === bay && x7.n >= x1.n + 5 && !(boxOf(xua).s.qua || []).length, 'xem trước đúng số người và tổng Vàng, chưa gửi gì', [x1, x7, nay, bay]); ok((await G({ a: 'guinhom', i: x1.i })).err, 'bản xem trước bị thay thì không gửi được bản cũ');
  await call(C[0], { a: 'bye' }); boxOf(C[1]).s.qua = Array.from({ length: 20 }, (_, i) => ({ i: 'day' + i, g: 1, x: '' }));
  const hopCu = env.PLAYER.get; let hu = C[9]; env.PLAYER.get = c => c === hu ? { fetch: async () => { throw new Error('hộp hỏng'); } } : hopCu(c);
  await Promise.all([G({ a: 'guinhom', i: x7.i }), G({ a: 'guinhom', i: x7.i })]); let r; for (let i = 0; i < 6; i++) r = await G({ a: 'guinhom', i: x7.i }); ok(r.con === 1 || r.err, 'một hộp hỏng: vẫn chờ, không mất', r); ok((await G({ a: 'xem' })).dot[0].con === 1, 'trang thấy đợt còn dở');
  hu = ''; r = await G({ a: 'guinhom', i: x7.i }); ok(r.con === 0 && r.xong + r.bo === r.n && r.bo === 1, 'gửi tiếp thì đủ; người đầy quà bị bỏ qua', r); await G({ a: 'guinhom', i: x7.i });
  const dem = C.slice(2).map(c => (boxOf(c).s.qua || []).filter(q => q.g === 7).length); ok(dem.every(n => n === 1) && !(boxOf(xua).s.qua || []).length, 'gửi dồn, gửi lại: ai cũng đúng một phần, người ngoài nhóm không có', dem.filter(n => n !== 1));
  ok(!JSON.stringify([...ks.m].filter(([k]) => /^q/.test(k))).includes(C[5]) && (await G({ a: 'xem' })).log.filter(l => l.a === 'nhom').length === 1, 'gửi xong bỏ danh sách mã, nhật ký ghi một dòng'); env.PLAYER.get = hopCu;
  const x9 = await G({ a: 'xemnhom', nhom: 'nay', g: 1 }); T += 31 * 60000; ok((await G({ a: 'guinhom', i: x9.i })).err, 'xem trước quá 30 phút: phải xem lại'); T = T0;
}
// 6'''. Vàng, chế độ, bàn online
{ const T0 = T, k3 = kho(), D0 = Date.UTC(2027, 0, 5, 5); let s3 = new So(k3, now); T = D0; const b = (c, gd, pc, o) => s3.bao(Object.assign({ c, name: c, tao: 1000, g: 'blocks', gd, pc, ms: {} }, o));
  await b('cu', 500, 9000); await b('cu', 560, 8000); await b('moi', 30, 21000, { tao: T }); await b('cu', undefined, undefined); let v = (await s3.xem()).vang, n = v.ngay[0];
  ok(n.v === 590 && n.c === 29000 && n.vt === 90 && n.vg === 0 && n.ct === 1000 && n.cg === 1000, 'Vàng: tổng và tăng giảm khớp tính tay; người cũ lấy lần đầu làm mốc, báo thiếu ví không thành 0', n);
  T = D0 + 864e5; await b('cu', 1700, 8000); await b('moi', 10, 21000, { tao: D0 }); s3 = new So(k3, now); await s3.load(); v = (await s3.xem()).vang; n = v.ngay[0]; ok(n.v === 1710 && n.vt === 1140 && n.vg === 20 && v.top.v1.length === 1 && v.top.v1[0].n === 1140 && v.top.v7.find(x => x.c === 'cu').n === 1200 && v.top.v7.find(x => x.c === 'cu').m === 1140 && v.top.v7.find(x => x.c === 'moi').n === 10, 'sang ngày: mốc là số cuối hôm trước; 7 ngày cộng dồn; nạp lại từ kho vẫn đúng', [n, v.top]);
  await s3.xoa('cu'); v = (await s3.xem()).vang; await b('moi', 11, 21000); ok(v.ngay[0].vt === 1140 && !v.top.v7.some(x => x.c === 'cu') && (await s3.xem()).vang.ngay[0].v === 11 && !k3.m.has('p:cu') && [...k3.m].filter(([k]) => k.startsWith('d:')).every(([, d]) => !('cu' in d.u) && !('cu' in (d.v || {}))), 'xóa hồ sơ: số ngày còn, tên và mã không còn', v.ngay[0]);
  await b('moi', 11, 1, { mc: { 'blocks|Marathon': 6e4, 'blocks|Zen': 3e4, hỏng: 5 } }); for (let i = 0; i < 60; i++) await b('moi', 11, 1, { mc: { ['blocks|x' + i]: 1000 } }); const m = (await s3.xem()).ngay[0].m.blocks; ok(m.Marathon === 6e4 && m.Zen === 3e4 && Object.keys(m).length <= 31 && m['Khác'] > 0, 'phút theo chế độ, chặn tên rác', Object.keys(m).length);
  ok(cheDo('reef', 'Bể của Lan 09') === 'Nuôi cá' && cheDo('reef', 'Vua Rạn') === 'Vua Rạn' && cheDo('bonbon', 'Màn 12') === 'Hành trình' && cheDo('slice', '') === 'Màn chờ' && cheDo('swim', 'Đua cá') === 'Đua cá' && cheDo('blocks', 'a|b 5') === 'ab', 'tên chế độ: bỏ số màn, bỏ tên bể tự đặt');
  await s3.banBao('AAA222', { n: 2, may: 3, m: 'cash', r: 'Phòng A' }); await s3.banBao('BBB222', { n: 1, may: 0, m: 'sng', r: 'B' }); await s3.banBao('BBB222', { n: 0 }); let a = (await s3.xem()).ban; ok(a.length === 1 && a[0].n === 2 && !JSON.stringify(a).includes('AAA222'), 'bàn online: bàn hết người thì gỡ, không trả mã bàn', a); T += 16 * 60000; ok(!(await s3.xem()).ban.length, 'bàn im quá 15 phút: không hiện'); T = T0; }
{ const c = newFriendCode(rnd); await call(c, { a: 'hello', name: 'Chế', g: 'slice', gs: 'Vô tận' }); for (let i = 0; i < 8; i++) { T += 30 * giay; await call(c, { a: 'me', g: 'slice', gs: 'Vô tận', s: { gd: 40, pc: 20000 } }); } const y = (await so.xem()).ngay.find(z => (z.m.slice || {})['Vô tận']); ok(y && y.m.slice['Vô tận'] >= 2 * phut, 'hộp người chơi báo phút theo chế độ', y && y.m); }
// 6a. trả lời góp ý
{ const gui = (o, ip) => worker.fetch(new Request('https://x/feedback', { method: 'POST', headers: { Origin: 'https://luma-plaza.github.io', 'CF-Connecting-IP': ip }, body: JSON.stringify(o) }), env).then(z => z.status), xemGy = async m => (await goi({ a: 'xem' }, AD)).o.gy.find(z => z.msg === m), tl = o => goi(Object.assign({ a: 'traloi', i: 'lan1lan1lan1' }, o), AD).then(z => z.o);
  await gui({ msg: 'Có mã\nhai dòng', c: B, k: B.repeat(3) }, '7'); await gui({ msg: 'Giả mã', c: B, k: 'x'.repeat(24) }, '7'); await gui({ msg: 'Không mã' }, '7');
  const g1 = await xemGy('Có mã\nhai dòng'), g2 = await xemGy('Giả mã'), g3 = await xemGy('Không mã');
  ok(g1.c === B && g1.name === 'Bình' && g2 && !g2.c && g3 && !g3.c && !JSON.stringify([...await st.storage.list({ prefix: '' })]).includes(B.repeat(3)), 'góp ý kèm đúng khóa mới gắn tên; sai khóa vẫn nhận, không gắn', [g1, g2]);
  ok((await tl({ k: g2.k, x: 'a' })).err && (await tl({ k: g1.k, x: ' ' })).err && (await tl({ k: g1.k, x: 'a', g: 501 })).err && (await tl({ k: g1.k, x: 'a', g: -1 })).err && (await tl({ k: 'cfg', x: 'a' })).err && (await tl({ k: g1.k, x: 'a', i: '' })).err, 'trả lời: không mã, trống, quá 500, số âm, khóa lạ, thiếu mã lần gửi đều từ chối');
  await tl({ k: g1.k, x: 'Cảm ơn bạn', g: 30 }); await tl({ k: g1.k, x: 'Cảm ơn bạn', g: 30 }); let v = await call(B, { a: 'me', g: 'plaza' });
  ok(v.thu.length === 1 && v.thu[0].x === 'Cảm ơn bạn' && v.thu[0].g === 30 && v.thu[0].tr === 'Có mã hai dòng', 'gửi hai lần cùng mã: người gửi góp ý thấy một thư', v.thu);
  v = await call(B, { a: 'thuok', ids: [v.thu[0].i] }); await tl({ k: g1.k, x: 'Cảm ơn bạn', g: 30 }); v = await call(B, { a: 'me' }); ok(!v.thu, 'đọc rồi, gửi lại cùng mã cũng không hiện lại');
  await tl({ k: g1.k, x: 'Thêm một câu', i: 'lan2lan2lan2' }); v = await call(B, { a: 'me' }); const g4 = await xemGy('Có mã\nhai dòng'); ok(v.thu.length === 1 && v.thu[0].g === 0 && g4.tl.length === 2 && g4.done === 1, 'trả lời thêm, không kèm Vàng; góp ý thành đã xử lý', g4);
  { // báo xấu
    const bao = o => ib.fetch(new Request('https://inbox/bao', { method: 'POST', body: JSON.stringify(o) })).then(r => r.json()), ds = async () => (await goi({ a: 'xem' }, AD)).o.bx;
    await bao({ c: A, name: 'An', w: B, ten: 'Bình', noi: 'chat', ly: 'quayroi', x: 'câu xấu' }); await bao({ c: B, name: 'Bình', w: '', ten: 'Lão Hùng', noi: 'ban', ly: 'spam', x: '', tu: 'khoa-1', may: 1 });
    let d = await ds(); ok(d.length === 2 && d.some(x => x.x === 'câu xấu' && x.w === B && x.ten === 'Bình') && d.some(x => x.may === 1) && !JSON.stringify(d).includes('khoa-1'), 'báo xấu tới trang quản trị, không lộ khóa máy khách', d);
    ok(!(await goi({ a: 'xem' }, AD)).o.gy.some(x => /^b:/.test(x.k)), 'báo xấu không lẫn vào góp ý'); await goi({ a: 'gopy', k: d[0].k, on: true }, AD); ok((await ds()).filter(x => x.done).length === 1, 'đánh dấu báo xấu đã xử lý');
    let r; for (let i = 0; i < 10; i++) r = await bao({ name: 'x', ten: 'y', noi: 'ban', ly: 'spam', tu: 'khoa-1' }); ok(r.err, 'một người ở bàn báo dồn thì bị dừng'); ok((await goi({ a: 'xem' })).st === 401, 'không đăng nhập thì không xem được');
  }
  await ib.fetch(new Request('https://inbox/quen', { method: 'POST', body: JSON.stringify({ c: B }) })); const g5 = await xemGy('Có mã\nhai dòng'); ok(g5 && !g5.c && !g5.name && !g5.tl, 'xóa hồ sơ: góp ý mất tên, mã và câu trả lời', g5);
  { const d = (await goi({ a: 'xem' }, AD)).o.bx; ok(d.length > 0 && !d.some(x => x.w === B || x.c === B || x.name === 'Bình'), 'xóa hồ sơ: báo xấu về người đó bị xóa, báo xấu người đó gửi thì gỡ tên và mã', d); }
}
x = await so.xem(); ok(x.log.length >= 8 && x.log.some(l => l.a === 'qua' && /50 Vàng/.test(l.x)), 'mọi lần chỉnh vào nhật ký', x.log.length);

// 6b. phiên quản trị quá 30 ngày; báo lỗi; tỉ lệ quay lại
r = await goi({ a: 'xem' }, await phien('22222', Date.now() + 149 * 864e5)); ok(r.st === 401 && r.o.cu === 1 && !r.o.ng, 'phiên cấp 31 ngày trước: phải đăng nhập lại', r);
ok((await goi({ a: 'xem' }, await phien('22222', Date.now() + 151 * 864e5))).st === 200, 'phiên cấp 29 ngày trước: vẫn vào được');
const loi = (o, ip = '1') => worker.fetch(new Request('https://x/loi', { method: 'POST', headers: { 'CF-Connecting-IP': ip }, body: typeof o === 'string' ? o : JSON.stringify(o) }), env).then(z => z.status), L1 = { g: 'slice', ver: 'lpz-v389', msg: 'TypeError: x', src: '/slice/a.js?v=1:5', may: 'ios', m: 'maymaymay1' };
ok(await loi(L1) === 204 && await loi(Object.assign({}, L1, { src: '/slice/a.js?v=2:5', m: 'maymaymay2', may: 'android' })) === 204, 'nhận báo lỗi');
let ds = (await goi({ a: 'xem' }, AD)).o.loi; ok(ds.length === 1 && ds[0].n === 2 && ds[0].u === 2 && ds[0].may.ios === 1 && ds[0].may.android === 1 && !('m' in ds[0]), 'lỗi giống nhau gộp một, đếm lần và máy, không trả mã máy', ds);
ok(await loi({ g: 'xyz', msg: 'a' }) === 400 && await loi('hỏng') === 400 && await loi('x'.repeat(4000)) === 413, 'báo lỗi sai khuôn: từ chối');
await goi({ a: 'loi', k: ds[0].k, on: true }, AD); await loi(L1, '2'); await loi(Object.assign({}, L1, { ver: 'lpz-v388' }), '2'); await loi(Object.assign({}, L1, { ver: '' }), '2'); ok((await so.xem()).loi[0].done === 1, 'đã xử lý, bản cũ hơn hoặc không rõ bản còn gặp: vẫn coi là đã xử lý');
await loi(Object.assign({}, L1, { ver: 'lpz-v390' }), '2'); ds = (await so.xem()).loi; ok(!ds[0].done && ds[0].lai === 1, 'đã xử lý mà bản mới còn gặp: mở lại', ds[0]);
{ let c = 0; for (let i = 0; i < 12; i++) if (await loi(L1, '9') === 429) c++; ok(c === 2, 'một nơi gửi quá 10 lần mỗi phút: chặn', c); }
{ const T0 = T, k2 = kho(), s2 = new So(k2, now), D0 = Date.UTC(2026, 10, 1, 5); const vao = (c, n, moi) => { T = D0 + n * 864e5; return s2.bao({ c, name: c, tao: moi ? T : D0, g: 'blocks', ms: {} }); };
  await vao('a', 0, 1); await vao('b', 0, 1); await vao('c', 0, 1); await vao('a', 1); await vao('b', 7); await vao('c', 8); await vao('d', 8, 1); await vao('e', 9, 1);
  T = D0 + 9 * 864e5; const q = (await s2.xem()).ql, z = q.find(y => y.d === '2026-11-01'), w = q.find(y => y.d === '2026-11-09');
  ok(z && z.n === 3 && z.d1 === 1 && z.d7 === 2, 'quay lại: 3 người mới, 1 vào hôm sau, 2 trong 7 ngày (khớp tính tay)', q); ok(w && w.d1 === null && w.d7 === null && q.length === 2, 'chưa đủ ngày thì để trống', q);
  for (let i = 0; i < 260; i++) { T += 1100; await s2.loi({ k: 'k' + i, g: 'roe', msg: 'm' + i, src: '', ver: '', may: 'pc', m: '' }); } ok((await s2.xem()).loi.length === 200, 'sổ lỗi tối đa 200 dòng', (await s2.xem()).loi.length);
  T += 31 * 864e5; ok((await s2.xem()).loi.length === 0 && ![...k2.m.keys()].some(y => y.startsWith('l:')), 'lỗi quá 30 ngày thì xóa khỏi kho'); T = T0; }

// 7. xóa hồ sơ
await call(A, { a: 'bye' }); x = await so.xem(); ok(!JSON.stringify([...ks.m]).includes(A) && !JSON.stringify(x).includes('An Nhiên'), 'xóa hồ sơ: sổ và nhật ký không còn mã, tên'); ok(x.ngay.some(d => d.g.blocks && d.g.blocks.u.length === 1), 'số liệu ngày vẫn đếm đủ người');
console.log(res.join('\n')); console.log(bad ? `\n${bad} LỖI` : `\nĐẠT ${res.length}/${res.length}`); if (bad) process.exit(1);
