// Khóa phần online của người ĐANG ngồi bàn Card, với máy chủ thật trên máy (tự bật wrangler ở cổng 8791, dữ liệu tạm). Chạy trong server/: node test-khoa-dev.mjs
import { spawn, execSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const API = 'http://127.0.0.1:8791', KEY = 'khoa-thu-ban', res = []; let bad = 0;
const ok = (c, n, x) => { res.push((c ? 'ok   ' : 'FAIL ') + n + (!c && x !== undefined ? '  ' + JSON.stringify(x) : '')); if (!c) bad++; };
const nghi = ms => new Promise(r => setTimeout(r, ms)), khoa = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
const doi = async (f, giay = 10) => { for (let i = 0; i < giay * 10; i++) { if (f()) return true; await nghi(100); } return false; };
const post = async (p, b, h) => (await fetch(API + p, { method: 'POST', headers: h, body: JSON.stringify(b) })).json();
const the = Buffer.from(JSON.stringify({ s: '12345', e: Date.now() + 180 * 864e5 })).toString('base64url'), AD = { Authorization: 'Bearer ' + the + '.' + createHmac('sha256', KEY).update(the).digest('base64url') };
const admin = b => post('/admin', b, AD);
const nguoi = async name => { const k = khoa(), r = await post('/p', { a: 'hello', k, name, lv: 3 }); return { k, c: r.code, name }; };
// danh = false: tới lượt thì ngồi im (để khóa đúng lúc đang giữ bài)
function vao(code, k, ng, danh = true) {
  const ws = new WebSocket(API.replace('http', 'ws') + `/room/${code}/ws?k=${k}&n=${encodeURIComponent(ng.name)}`), c = { ws, s: null, ev: [], errs: [], dong: 0 };
  ws.onopen = () => ws.send(JSON.stringify({ t: 'me', c: ng.c, k: ng.k, w: [5000, 10] }));
  ws.onclose = e => { c.dong = e.code; };
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.t === 'err') return c.errs.push(d.msg); if (d.t !== 'state') return; c.s = d.s; c.ev.push(...d.ev); const v = d.s.v; if (danh && v.legal && v.toAct === d.s.me) ws.send(JSON.stringify({ t: 'act', a: { type: v.legal.canCheck ? 'check' : 'call' } })); };
  return c;
}
const w = spawn('npx', ['wrangler', 'dev', '--port', '8791', '--inspector-port', '9291', '--var', 'SESSION_KEY:' + KEY, '--var', 'ADMIN_SUBS:12345', '--persist-to', '"' + mkdtempSync(join(tmpdir(), 'lpkhoa-')) + '"'], { shell: true, stdio: 'pipe' });
let log = ''; w.stdout.on('data', d => log += d); w.stderr.on('data', d => log += d);
try {
  let len = false; for (let i = 0; i < 120 && !len; i++) { try { len = (await fetch(API)).ok; } catch (e) {} if (!len) await nghi(500); }
  const an = await nguoi('An'), binh = await nguoi('Bình'), ha = await nguoi('Hà');
  const { code } = await post('/room', { mode: 'cash', room: 'c1', bots: [] }), kA = khoa(), kB = khoa();
  const A = vao(code, kA, an, false), B = vao(code, kB, binh);
  ok(await doi(() => A.s && A.s.v.legal && A.s.v.toAct === A.s.me, 30), 'An đang giữa ván và tới lượt');
  const ghe = A.s.me;
  { let b; for (let i = 0; i < 16; i++) { b = (await admin({ a: 'xem' })).ban; if (b && b[0] && b[0].n === 2) break; await nghi(500); } ok(b && b.length === 1 && b[0].n === 2 && b[0].m === 'cash' && !JSON.stringify(b).includes(code), 'trang quản trị thấy một bàn, hai người, không có mã bàn', b); }
  await admin({ a: 'khoa', c: an.c, on: true });
  ok(await doi(() => A.dong, 8) && A.dong === 4003, 'khóa: An rời bàn ngay, mã đóng 4003', A.dong);
  ok(await doi(() => B.s && !B.s.v.players[ghe], 15), 'ghế của An trống sau ván', B.s && B.s.v.players[ghe]);
  ok(B.ws.readyState === 1 && B.s.me >= 0, 'Bình vẫn ngồi bình thường');
  const A2 = vao(code, kA, an); ok(await doi(() => A2.dong, 8) && A2.dong === 4003, 'An vào lại đúng bàn: bị mời ra', A2.dong);
  const r2 = await post('/room', { mode: 'cash', room: 'c1', bots: [] }), A3 = vao(r2.code, khoa(), an); ok(await doi(() => A3.dong, 8) && A3.dong === 4003, 'An vào bàn khác: bị mời ra', A3.dong);
  // khóa giữa ván rồi nối lại ngay khi ván chưa xong (có người thứ ba nên ván còn chạy)
  const r3 = await post('/room', { mode: 'cash', room: 'c1', bots: [] }), kH = khoa(), H = vao(r3.code, kH, ha), B3 = vao(r3.code, khoa(), binh, false), C3 = vao(r3.code, khoa(), await nguoi('Tú'), false);
  ok(await doi(() => B3.s && C3.s && B3.s.v.handNo && Object.values(B3.s.v.players).filter(Boolean).length === 3 && B3.s.v.toAct != null && B3.s.v.toAct !== H.s.me, 60), 'bàn ba người đang chơi');
  await admin({ a: 'khoa', c: ha.c, on: true }); ok(await doi(() => H.dong, 8) && H.dong === 4003, 'khóa khi chưa tới lượt: rời bàn', H.dong);
  const H2 = vao(r3.code, kH, ha); ok(await doi(() => H2.dong, 8) && H2.dong === 4003, 'nối lại giữa ván: vẫn bị mời ra', H2.dong);
  await admin({ a: 'khoa', c: an.c, on: false }); const A4 = vao(code, kA, an); await nghi(2500); ok(!A4.dong && A4.s && A4.s.me >= 0, 'mở khóa: An ngồi lại được', A4.dong);
  ok(!/"ban"/.test(JSON.stringify(await post('/p', { a: 'me', c: an.c, k: an.k, full: 1 }))), 'không lộ mã bàn đang ngồi ra ngoài');
} catch (e) { ok(false, 'bài thử dừng: ' + e.message); console.log(log.slice(-1500)); }
try { execSync('taskkill /T /F /PID ' + w.pid, { stdio: 'ignore' }); } catch (e) { w.kill(); }
console.log(res.join('\n')); console.log(bad ? `\n${bad} LỖI` : `\nĐẠT ${res.length}/${res.length}`); process.exit(bad ? 1 : 0);
