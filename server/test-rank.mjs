// Test hệ Rank (rank.js) bằng Node: đi qua đúng cửa POST /rank, sổ và bảng thật, đồng hồ giả, VAULT thật bọc bộ nhớ.
import R from '../chung/core/rank.js';
import { Me, Board, RankBook, handleRank, guestId, forgetRank, rankAdmin } from './src/rank.js';
import { Vault } from './src/vault.js';
import { Room, newCode } from './src/room.js';
let bad = 0, n = 0; const ok = (c, t, x) => { n++; if (!c) { bad++; console.log('FAIL ' + t, x === undefined ? '' : x); } };
const H = 3600e3, D = 24 * H, mon = R.weekStart('2026-12-28'); let T = mon + H; const real = Date.now; Date.now = () => T;
const books = new Map(), vaults = new Map(); let rot = '', chan = 0;   // rot: tên đối tượng giả vờ hỏng
const store = () => { const m = new Map(); return { m, get: async k => structuredClone(m.get(k)), put: async (k, v) => { m.set(k, structuredClone(v)); }, delete: async k => m.delete(k), deleteAll: async () => m.clear(), list: async ({ prefix }) => new Map([...m].filter(([k]) => k.startsWith(prefix))), setAlarm: async () => {} }; };
const env = { SESSION_KEY: 'bimat', RANK: { idFromName: x => x, get: x => ({ fetch: async (u, o) => { if (rot && x.startsWith(rot)) throw new Error('hỏng'); if (!books.has(x)) books.set(x, new RankBook({ storage: store() }, env)); await 0; return books.get(x).fetch(new Request(u, o)); } }) },
  VAULT: { idFromName: x => x, get: x => ({ fetch: async (u, o) => { chan++; if (!vaults.has(x)) vaults.set(x, new Vault({ storage: store() })); return vaults.get(x).fetch(new Request(u, o)); } }) } };
const enc = new TextEncoder(), b64 = b => Buffer.from(b).toString('base64url');
async function tok(s) { const p = b64(enc.encode(JSON.stringify({ s, e: T + 1e12 }))), k = await crypto.subtle.importKey('raw', enc.encode('bimat'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return p + '.' + b64(await crypto.subtle.sign('HMAC', k, enc.encode(p))); }
const call = async b => (await handleRank(new Request('https://x/rank', { method: 'POST', body: JSON.stringify(b) }), env, {})).json();
const kA = 'a'.repeat(24), kB = 'b'.repeat(24), hands = (m, b, t0 = T) => Array.from({ length: m }, (_, i) => ({ t: t0 - (m - i) * 5000, m: 'h', b, c: 4 }));
const sync = (k, ev, o) => call(Object.assign({ a: 'sync', k, name: 'An', av: 'p1', dv: 'may1', ev: ev || [] }, o));

ok((await call({ a: 'xemthuong', k: kA, wk: '2026-12-28' })).err && (await call({ a: 'xem', k: kA })).err && (await call({ a: 'dem', k: kA })).err, 'lệnh của trang quản trị không gọi được từ ngoài');
ok((await call({ a: 'sync' })).err && (await call({ a: 'sync', k: 'ngan' })).err && (await call({ a: 'add', k: kA, ev: [] })).err && (await call({ a: 'bye', k: kA })).err, 'thiếu khóa, lệnh nội bộ: từ chối');
let v = await sync(kA, hands(10, 2)); ok(v.r === 20 && v.p === 1030 && v.n === 10 && v.pos === 0 && v.N === 50, 'người mới: rank 20, 10 ván, chưa vào bảng', JSON.stringify(v));
let ev = hands(10, 2); v = await sync(kA, ev); T += 60000; const p1 = v.p; v = await sync(kA, ev); ok(v.p === p1, 'gửi trùng: không cộng hai lần');
T += H; v = await sync(kA, hands(40, 6)); ok(v.n >= 50 && v.pos >= 1 && v.pos <= 3, 'đủ 30 ván: vào bảng', v.pos);
let b = await call({ a: 'board', k: kA, rank: 20 }); ok(b.rows.length === 50 && b.rows.filter(x => x.me).length === 1 && !JSON.stringify(b).includes('k:') && !/bot/.test(JSON.stringify(b)), 'xem bảng của mình: 50 người, không lộ mã, không lộ người lấp');
b = await call({ a: 'board', k: kA, rank: 1 }); ok(b.rows.length === 50 && !b.rows.some(x => x.me), 'xem bảng rank khác');
{ const s0 = (await sync(kB, [], { mig: 14 })); ok(s0.r === 14, 'quy đổi hạng cũ'); ok((await sync(kB, [], { mig: 1 })).r === 14, 'chỉ quy đổi lần đầu'); }
v = await sync(kB, [{ t: T - 9000, m: 'h', b: 1e9, c: 9 }, { t: T - 8900, m: 'h', b: 50, c: 4 }, { t: T - 100, m: 'x', b: 'abc' }, null, { t: T + 5 * D, m: 'h', b: 1, c: 4 }]);
ok(v.p === 1000 + 51 + 1 + 2 && v.n === 3, 'điểm phi lý bị chặn: trần mỗi ván, hai ván sát nhau, số lạ, giờ tương lai', v.p + ' ' + v.n);
ok((await sync(kB, hands(3, 50, mon - D), { dv: 'may9' })).n === 3, 'ván của tuần trước gửi muộn: không tính');
// chốt tuần
const wA = (await sync(kA)).p; rot = 'b:'; T = mon + 7 * D + H; const loi = await sync(kA); ok(loi.err, 'bảng không trả lời: chưa chốt vội'); rot = '';
const [x1, x2] = await Promise.all([sync(kA), sync(kA)]); ok(x1.due.length === 1 && x2.due.length === 1 && x1.r === x2.r, 'hai lệnh cùng lúc: chốt đúng một lần', JSON.stringify(x1.due));
const d0 = x1.due[0]; ok(d0.wk === '2026-12-28' && d0.p === wA && d0.r === 20 && d0.pos >= 1 && x1.r === R.next(20, d0.pos, 50) && x1.p === 1000 && x1.n === 0, 'sang tuần: rank mới, điểm về 1000');
ok((await sync(kB)).r === 14, 'chơi chưa đủ 30 ván một tuần: giữ rank');
// trang quản trị xem bảng: đi qua ba trạng thái chưa vào lại, chờ nhận, đã nhận. Chạy trên người riêng để không đụng các bài khác
const kQ = 'q'.repeat(24), ad = o => rankAdmin(env, o), T1 = T; T = mon + 8 * D; await sync(kQ, hands(60, 40), { name: 'Quế' }); const wQ = '2027-01-04';
{ let z = await ad({ wk: wQ }); ok(z.dem.length === 20 && z.dem[19] === 1 && z.end === R.weekEnd(wQ) && z.nay === wQ, 'quản trị: đếm người thật từng rank, giờ chốt', JSON.stringify(z));
  z = await ad({ wk: wQ, r: 20 }); let q = z.rows.find(x => x.that); ok(q && q.name === 'Quế' && q.pos === 1 && q.chips > 0 && !q.tt && z.n === 50 && z.rows.length === 10 && !/k:|g:|"id"/.test(JSON.stringify(z)), 'quản trị: bảng đang chạy, đánh dấu người thật, không lộ mã sổ', JSON.stringify(q));
  const tt = async () => { const y = (await ad({ wk: wQ, r: 20 })).rows.find(x => x.that); return y && y.tt; }; T = mon + 14 * D + H; const truocXem = JSON.stringify([...books.get(await guestId(kQ)).ctx.storage.m]);
  ok(await tt() === 'chua' && JSON.stringify([...books.get(await guestId(kQ)).ctx.storage.m]) === truocXem, 'đã chốt, chưa mở Card: ghi chưa vào lại; xem không đổi sổ'); await sync(kQ); ok(await tt() === 'cho', 'mở lại Card: chờ nhận'); await call({ a: 'claim', k: kQ, nonce: 'qq1' }); ok(await tt() === 'roi', 'bấm nhận: đã nhận');
  T += 7 * D; await sync(kQ); ok(await tt() === 'roi', 'tuần sau vẫn nhớ đã nhận'); await forgetRank(env, { k: kQ }); ok(await tt() === 'mat', 'xóa hồ sơ: ghi không còn sổ');
  ok((await ad({ wk: '2027-01-05', r: 1 })).err && (await ad({ wk: '2030-01-07', r: 1 })).err && (await ad({ wk: '../x' })).err && (await ad({ wk: {} })).err && (await ad({ wk: wQ, r: 0 })).err && (await ad({ wk: wQ, r: 21 })).err && (await ad({ wk: wQ, r: '3' })).err, 'tuần lạ, tuần tương lai, rank lạ: từ chối');
  ok((await ad({ wk: '2026-12-21', r: 20 })).rows.every(x => !x.chips && !x.tt), 'tuần chạy thử: không có thưởng'); T = T1; }
let c = await call({ a: 'claim', k: kA, nonce: 'n1' }); const g0 = R.reward(20, d0.pos) || { chips: 0, gold: 0 }; ok(c.pay && c.pay.chips === g0.chips && c.pay.gold === g0.gold && !c.pay.srv && !c.due.length, 'khách nhận thưởng', JSON.stringify(c.pay));
ok((await call({ a: 'claim', k: kA, nonce: 'n1' })).pay.chips === g0.chips && (await call({ a: 'claim', k: kA, nonce: 'n2' })).pay === null, 'nhận lại cùng mã: trả kết quả cũ; mã khác: hết thưởng');
// đăng nhập Google: chuyển sổ khách sang tài khoản, thưởng vào VAULT
v = await sync(kA, hands(60, 8)); const rA = v.r, pA = v.p; const t = await tok('12345678'); T += 60000; v = await sync(kA, [], { t }); ok(v.id === 'g:12345678' && v.r === rA && v.p === pA && v.pos >= 1, 'đăng nhập: rank và điểm đi theo tài khoản');
ok((await sync(kA)).n === 0, 'sổ khách cũ đã chuyển đi'); ok(books.get('b:' + v.wk + ':' + rA).o.m.size === 1, 'không để lại hai dòng trong bảng');
T = mon + 14 * D + H; v = await sync(kA, [], { t }); const du = v.due[0]; ok(du && du.chips > 0, 'tuần hai có thưởng', JSON.stringify(v.due));
rot = ''; const V = env.VAULT.get; env.VAULT.get = () => ({ fetch: async () => { throw new Error('ví hỏng'); } }); ok((await call({ a: 'claim', k: kA, t, nonce: 'm1' })).err && (await sync(kA, [], { t })).due.length === 1, 'ví máy chủ hỏng: thưởng vẫn còn'); env.VAULT.get = V;
c = await call({ a: 'claim', k: kA, t, nonce: 'm1' }); const w = async () => (await (await env.VAULT.get('g:12345678').fetch('https://vault/wallet')).json()); const w1 = await w(); ok(c.pay.srv === 1 && w1.chips === 20000 + du.chips && w1.gold === du.gold, 'thưởng vào ví VAULT', JSON.stringify(w1.chips));
await env.VAULT.get('g:12345678').fetch('https://vault/grant', { method: 'POST', body: JSON.stringify({ items: [du] }) }); ok((await w()).chips === w1.chips && w1.cap.chipsLeft === 1e8, 'cộng lại cùng tuần: không cộng trùng, không tính vào trần ngày');
// vắng mặt
T = mon + 35 * D + H; const r0 = v.r; v = await sync(kA, [], { t }); ok(v.r === Math.min(20, r0 + 2), 'vắng ba tuần: tuần đầu giữ, sau đó mỗi tuần tụt 1', r0 + ' → ' + v.r);
// bàn online: máy chủ tự tính
{ const id = await guestId(kB); await sync(kB); const before = await sync(kB); const r = Room.create({ code: newCode(), mode: 'cash', room: 'c5' }, T); r.join('kB', 'Bình', T, 5e6, { rk: 14, rid: id }); r.bot('kB', 3, T);
  let t1 = T, k = 0; while (k < 400 && r.s.T.handNo < 4) { t1 += 3000; r.step(t1); k++; } const ops = r.drainRank(); ok(ops.length >= 2 && ops.every(o => o.rid === id && o.e.m === 'o' && Number.isFinite(o.e.b)), 'bàn online: mỗi ván một lượt điểm', ops.length);
  ok(!JSON.stringify(r.viewFor('kB')).includes(id), 'view bàn không lộ mã sổ rank'); await env.RANK.get(id).fetch('https://x', { method: 'POST', body: JSON.stringify({ id, b: { a: 'add', ev: [{ t: T, m: 'o', b: 50, c: 4 }, { t: T, m: 's', b: 9, c: 4, n: 20, o: 1 }] } }) }); const af = await sync(kB); ok(af.p - before.p === 50, 'bàn mời bạn và giải online: một ngày cộng tối đa 50', af.p - before.p); }
await forgetRank(env, { k: kB, sub: '12345678' }); ok((await sync(kA, [], { t })).r === 20 && books.get(await guestId(kB)).o.s === null, 'xóa dữ liệu: rank xóa theo');
{ T += 120000; let e = 0; for (let i = 0; i < 45; i++) if ((await sync(kB)).err) e++; ok(e === 5, 'gọi quá dày: chặn', e); }
// bảng đông người thật
{ T = mon + 42 * D + H; const wk = R.week(T), m = new Map(), bd = new Board({ all: async () => m, put: async () => {}, del: async () => {} }, () => T); for (let i = 0; i < 200; i++) await bd.run({ a: 'put', wk, r: 9, id: 'u' + i, row: { name: 'N' + i, av: 'p1', p: 1000 + i, t: i } });
  T += 8 * D; const f = await bd.run({ a: 'fin', wk, r: 9, id: 'u199' }), l = await bd.run({ a: 'fin', wk, r: 9, id: 'u0' }); ok(f.pos === 1 && l.pos === 200 && f.n === 200 && (await bd.run({ a: 'put', wk, r: 9, id: 'u0', row: { p: 9e9 } })).err, '200 người thật: chốt đúng hạng, sau giờ chốt không sửa được'); }
Date.now = real; console.log(bad ? `RANK máy chủ: ${bad}/${n} hỏng` : `RANK máy chủ: ${n} bài đạt`); process.exit(bad ? 1 : 0);
