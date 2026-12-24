// Đi phố cùng bạn (pho.js + friends.js + hạn mức ở so.js) bằng Node: ổ cắm giả, không cần wrangler.
import { Box, TICKET_MS } from './src/friends.js';
import { Live } from './src/live.js';
import { Pho, PHO_MAX, PHO_GAP, PHO_NGAY, PHO_BAO, donMac, donNha } from './src/pho.js';
import { So } from './src/so.js';
let bad = 0; const res = [], ok = (c, n, x) => { res.push((c ? 'ok   ' : 'FAIL ') + n + (x !== undefined ? '  ' + JSON.stringify(x) : '')); if (!c) bad++; };
let T = 1e12; const now = () => T;
const ctx = () => { const a = []; return { acceptWebSocket(ws, tags) { ws.tags = tags; a.push(ws); }, getWebSockets: t => a.filter(w => w.readyState === 1 && (!t || w.tags.includes(t))) }; };
const sock = () => ({ readyState: 1, got: [], send(x) { this.got.push(JSON.parse(x)); }, close(c) { this.readyState = 3; this.code = c; }, serializeAttachment(o) { const s = JSON.stringify(o); if (s.length > 2048) throw new Error('đính kèm quá 2 KB'); this.at = JSON.parse(s); }, deserializeAttachment() { return this.at; } });
const kho = () => { const m = new Map(); return { get: async k => structuredClone(m.get(k)), put: async (k, v) => { m.set(k, structuredClone(v)); }, del: async k => { m.delete(k); }, list: async p => new Map([...m].filter(([k]) => k.startsWith(p))) }; };
const so = new So(kho(), now), boxes = {}, boxOf = c => boxes[c] || (boxes[c] = (() => { const x = ctx(), l = new Live(x, now); l.pho = new Pho(x, now, ms => so.phoGio(ms)); return new Box(kho(), peer, now, l); })());
const peer = c => async (act, b) => boxOf(c).inner(act, JSON.parse(JSON.stringify(b)));
const K = Object.fromEntries('ABCDEF'.split('').map(x => [x.repeat(8), x.toLowerCase().repeat(20)])), [A, B, C, D, E, F] = Object.keys(K);
const call = (c, b) => boxOf(c).pub(c, Object.assign({ c, k: K[c] }, b)), last = (w, t) => w.got.filter(m => m.t === t).pop(), dem = (w, t) => w.got.filter(m => m.t === t).length;
const enter = async (chu, tk) => { const b = boxOf(chu), who = await b.useTicket(tk); if (!who) return null; const w = sock(); b.live.pho.join(w, who, { code: b.s.code, name: b.s.name }); return w; };
const J = JSON.stringify, ten = { [A]: 'An', [B]: 'Bình', [C]: 'Chi', [D]: 'Dũng', [E]: 'Em', [F]: 'Phúc' };
for (const c of Object.keys(K)) await call(c, { a: 'hello', name: ten[c], av: 'p1' });
for (const c of [B, C, D, E]) { await call(c, { a: 'add', to: A }); await call(A, { a: 'accept', from: c }); }
let r = await call(B, { a: 'phoban', who: A }); ok(/vừa rời phố/.test(r.err), 'An chưa ra phố: chưa sang được', r.err);
r = await call(A, { a: 'pho' }); ok(r.tk && r.fr === 4, 'An có vé mở phố của mình'); const a = await enter(A, r.tk); ok(a && last(a, 'hi').ban.length === 0 && last(a, 'hi').chu.c === A, 'phố của An, chưa có ai');
ok(await enter(A, r.tk) === null, 'vé dùng một lần'); ok(/chưa là bạn/.test((await call(F, { a: 'phoban', who: A })).err) && (await boxOf(A).inner('in_pho', { from: F, p: { name: 'Phúc' } })).err, 'người lạ không vào được, gọi thẳng cũng không');
const P = boxOf(A).live.pho; P.message(a, J({ t: 'mac', d: { ao: 'hoodie', mAo: 2, quan: '<b>', kem: ['kinh', 'x y', 5], la: 1 }, n: { giuong: 'giuong-1', __proto__: 'x', 'A B': 'x' } })); P.message(a, J({ t: 'v', x: 1.234, z: 20, h: .5, m: 0 }));
r = await call(B, { a: 'phoban', who: A }); const b = await enter(A, r.tk), an = last(b, 'hi').ban[0]; ok(an.c === A && an.name === 'An' && an.x === 1.23 && J(an.d) === J({ ao: 'hoodie', mAo: 2, kem: ['kinh'] }) && J(an.n) === J({ giuong: 'giuong-1' }), 'Bình sang: thấy An đứng đâu, mặc gì, chỉ giữ giá trị sạch', an);
ok(last(a, 'vao').b.name === 'Bình', 'An được báo Bình tới'); T += 1000; P.message(b, J({ t: 'v', x: 999, z: -5, h: 0, m: 1 })); ok(last(a, 'v').c === B && last(a, 'v').x === 70 && !last(b, 'v'), 'chỗ đứng bị chặn trong khoảng, không dội về người gửi');
let n0 = dem(a, 'v'); P.message(b, J({ t: 'v', x: 1, z: 1, h: 0 })); ok(dem(a, 'v') === n0, 'gửi dồn dưới ' + PHO_GAP + ' ms bị bỏ'); T += 1000; for (const x of ['rác', 'null', J({ t: 'v', x: 'a', z: 1, h: 0 }), J({ t: 'v', x: null, z: 1, h: 0 }), J({ t: 'say', x: 'chữ tự gõ' }), J({ t: 'v', c: A, x: 1, z: 1, h: 0, dai: 'x'.repeat(1000) })]) P.message(b, x); ok(dem(a, 'v') === n0 && !last(a, 'say'), 'tin rác, chữ tự gõ, tin quá dài: bỏ');
P.message(b, J({ t: 'cu', k: 0 })); P.message(b, J({ t: 'cau', k: 7 })); T += 3000; P.message(b, J({ t: 'cau', k: 8 })); P.message(b, J({ t: 'cu', k: -1 })); ok(dem(a, 'cu') === 1 && dem(a, 'cau') === 1 && last(a, 'cau').c === B, 'cử chỉ, câu chào: chỉ nhận số hợp lệ');
const c = await enter(A, (await call(C, { a: 'phoban', who: A })).tk), d = await enter(A, (await call(D, { a: 'phoban', who: A })).tk); ok(last(d, 'hi').ban.length === 3 && last(b, 'vao').b.c === D, 'đủ ' + PHO_MAX + ' người thấy nhau'); ok(/đủ người/.test((await call(E, { a: 'phoban', who: A })).err), 'người thứ năm: phố đã đủ');
const d2 = await enter(A, (await call(D, { a: 'phoban', who: A })).tk); P.gone(d); ok(d.code === 4000 && !last(b, 'di') && d2, 'Dũng tải lại trang: đường cũ đóng, bạn bè không thấy rời đi');
P.message(b, J({ t: 'ra', c: C })); ok(c.readyState === 1, 'khách không mời ai ra được'); const k = P.message(a, J({ t: 'ra', c: C })); ok(k === C && c.readyState === 3 && last(c, 'bye').why === 'ra' && last(b, 'di').c === C, 'chủ phố mời Chi ra'); boxOf(A).s.kick = { [C]: T + 5000 }; ok(/đi một mình/.test((await call(C, { a: 'phoban', who: A })).err), 'vừa bị mời ra: chưa vào lại');
const tkCu = (await call(B, { a: 'phoban', who: A })).tk; await call(A, { a: 'remove', who: B }); ok(b.readyState === 3 && last(b, 'bye').why === 'ban' && await enter(A, tkCu) === null, 'hủy kết bạn: rời phố ngay, vé cũ vô hiệu');
await call(A, { a: 'watchset', on: false }); ok(d2.readyState === 1, 'tắt cho xem ván không đuổi bạn khỏi phố');
a.readyState = 3; P.gone(a); ok(last(d2, 'bye').why === 'chu' && d2.readyState === 3, 'An rời phố: khách được báo và về phố mình');
/* hạn mức: đang đi chung mà hết giờ thì tự về một mình */
const a3 = await enter(A, (await call(A, { a: 'pho' })).tk), d3 = await enter(A, (await call(D, { a: 'phoban', who: A })).tk); await so.phoGio(0); const con = async () => (await so.phoGio(0)).ms, m0 = await con();
for (let t = 0; t <= PHO_BAO * 2; t += 200) { T += 200; P.message(t % 400 ? a3 : d3, J({ t: 'v', x: 1, z: 1, h: 0, m: 1 })); } await new Promise(r => setTimeout(r, 5)); const m1 = await con() - m0; ok(m1 >= PHO_BAO && m1 <= PHO_BAO * 2 + 10000, 'hai phút đi chung được ghi vào sổ', m1); ok(d3.readyState === 1, 'còn hạn mức: vẫn đi chung');
await so.kho.put('pho', { d: (await so.kho.get('pho')).d, ms: PHO_NGAY }); ok(/hết lượt/.test((await call(D, { a: 'phoban', who: A })).err), 'hết hạn mức ngày: không nhận thêm'); for (let t = 0; t <= PHO_BAO + 1000; t += 200) { T += 200; P.message(a3, J({ t: 'v', x: 1, z: 1, h: 0, m: 1 })); } await new Promise(r => setTimeout(r, 5)); ok(last(d3, 'bye').why === 'het' && d3.readyState === 3, 'hết hạn mức: phố chung tự đóng');
T += 864e5; ok((await so.phoGio(0)).con, 'sang ngày mới: mở lại'); so.cfg.dong.pho = 1; ok(!(await so.phoGio(0)).con, 'quản trị đóng phố: ngừng phố chung'); delete so.cfg.dong.pho;
const mac = donMac(Object.fromEntries(['mat', 'da', 'toc', 'mToc', 'ao', 'mAo', 'quan', 'mQuan', 'giay', 'mGiay', 'mKem'].map(k => [k, 'x'.repeat(16)]))), nha = donNha(Object.fromEntries([...Array(40)].map((_, i) => ['o' + i, 'y'.repeat(16)]))); ok(J({ role: 'p', c: A, name: 'x'.repeat(24), d: mac, n: nha, x: 1, z: 1, h: 1, roi: 1 }).length < 2048 && Object.keys(nha).length === 12, 'đính kèm lớn nhất vẫn dưới 2 KB của Cloudflare');
console.log(res.join('\n')); console.log(bad ? bad + ' LỖI' : 'ĐẠT: ' + res.length + ' ca'); process.exit(bad ? 1 : 0);
