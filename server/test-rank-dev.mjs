// Rank ở bàn online, đầu cuối: tự mở một máy chủ wrangler riêng (cổng ngẫu nhiên 8800–8949, hai bản chung cổng sẽ nhận nhầm yêu cầu của nhau, dữ liệu tạm), chơi vài ván rồi xem sổ rank.
// Chạy: node test-rank-dev.mjs   (khoảng 1 phút). Khách dùng khóa bạn bè, người thứ hai dùng phiên Google giả ký bằng khóa thử.
import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import crypto from 'node:crypto';
const CONG = +process.env.PORT || 8800 + Math.floor(Math.random() * 150), BASE = 'http://127.0.0.1:' + CONG, KHOA = 'khoa-thu-' + crypto.randomUUID(), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lprkdev-')), cho = ms => new Promise(r => setTimeout(r, ms));
const sv = spawn(process.execPath, ['node_modules/wrangler/bin/wrangler.js', 'dev', '--port', String(CONG), '--persist-to', dir, '--var', 'SESSION_KEY:' + KHOA], { cwd: import.meta.dirname, stdio: ['ignore', 'pipe', 'pipe'] });
const don = () => { try { process.platform === 'win32' ? execSync('taskkill /PID ' + sv.pid + ' /T /F', { stdio: 'ignore' }) : sv.kill(); } catch (e) {} };
setTimeout(() => { console.log('RANK ONLINE: HỎNG (quá 150 giây, dừng)'); don(); process.exit(1); }, 150000).unref();
let log = ''; sv.stdout.on('data', d => log += d); sv.stderr.on('data', d => log += d);
let hong = 0; const ok = (c, t, x) => { if (!c) hong++; console.log((c ? 'ok   ' : 'HỎNG ') + t + (x === undefined ? '' : '  ' + JSON.stringify(x))); };
const phien = sub => { const p = Buffer.from(JSON.stringify({ s: sub, e: Date.now() + 864e5 })).toString('base64url'); return p + '.' + crypto.createHmac('sha256', KHOA).update(p).digest('base64url'); };
const rank = b => fetch(BASE + '/rank', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }).then(r => r.json());
function vao(code, q) { const ws = new WebSocket(BASE.replace('http', 'ws') + `/room/${code}/ws?` + new URLSearchParams(q)), c = { ws, van: new Set(), loi: [] };
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.t === 'err') return c.loi.push(d.msg); if (d.t !== 'state') return; c.s = d.s; d.ev.forEach(e => e.t === 'hand' && c.van.add(e.n)); const v = d.s.v; if (v.legal && v.toAct === d.s.me) ws.send(JSON.stringify({ t: 'act', a: { type: v.legal.canCheck ? 'check' : 'call' } })); };
  c.mo = new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error('không nối được bàn')); }); return c; }
try {
  for (let i = 0; ; i++) { try { await fetch(BASE + '/room/ZZZZZZ'); break; } catch (e) { if (i > 80) throw new Error('máy chủ không lên: ' + log.slice(-600)); await cho(500); } }
  const k = crypto.randomBytes(16).toString('hex'), t = phien('12345678901');
  const a0 = await rank({ a: 'sync', k, name: 'Khach', av: 'p1', dv: 'may1', mig: 18, ev: [] }), b0 = await rank({ a: 'sync', t, name: 'Gu', av: 'p2', dv: 'may2', mig: 20, ev: [] });
  ok(/^k:[0-9a-f]{40}$/.test(a0.id) && a0.r === 18 && a0.p === 1000, 'khách: có sổ rank, quy đổi hạng cũ', [a0.id && a0.id.slice(0, 6), a0.r]); ok(b0.id === 'g:12345678901' && b0.r === 20, 'Google: sổ gắn với tài khoản', b0.id);
  ok(!!(await rank({ a: 'sync', t: t + 'x', ev: [] })).err, 'phiên Google giả mạo: bị từ chối');
  const { code } = await (await fetch(BASE + '/room', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ mode: 'cash', room: 'c1', bots: [{ seat: 4, id: 'hung', art: 'hung', name: 'Lão Hùng', stack: 10000, rk: 17 }] }) })).json();
  const A = vao(code, { k, n: 'Khach', a: 'p1', rk: 18, rid: a0.id, buy: 10000 }), B = vao(code, { k: crypto.randomBytes(16).toString('hex'), n: 'Gu', a: 'p2', rk: 20, t, buy: 10000 }); await Promise.all([A.mo, B.mo]);
  for (let i = 0; i < 100 && (A.van.size < 4 || !A.s); i++) await cho(500);
  const rk = {}; A.s.v.players.forEach(p => p && (rk[p.name] = p.rk)); ok(rk.Khach === 18 && rk.Gu === 20 && rk['Lão Hùng'] === 17, 'cả bàn thấy đúng rank của nhau', rk); ok(!JSON.stringify(A.s).includes('12345678901') && !JSON.stringify(B.s).includes(a0.id), 'mã sổ rank không lộ cho người khác');
  A.ws.close(); B.ws.close(); await cho(1500);
  const a = await rank({ a: 'sync', k, name: 'Khach', av: 'p1', dv: 'may1', ev: [] }), b = await rank({ a: 'sync', t, name: 'Gu', av: 'p2', dv: 'may2', ev: [] });
  ok(a.n >= 2 && (a.p !== 1000 || a.od > 0), 'khách: máy chủ tự tính điểm ván online', [a.n, a.p]); ok(b.n >= 2 && (b.p !== 1000 || b.od > 0), 'Google: máy chủ tự tính điểm ván online', [b.n, b.p]); ok(a.od <= 50 && b.od <= 50, 'không quá 50 điểm cộng một ngày ở bàn mời bạn', [a.od, b.od]);
  const g = await rank({ a: 'sync', k, t, name: 'Gu', av: 'p1', dv: 'may1', ev: [] }), c = await rank({ a: 'claim', t, nonce: 'n1' });
  ok(g.id === 'g:12345678901' && !g.err, 'khách đăng nhập Google: chuyển sang sổ tài khoản', [g.r, g.n]); ok(!c.err && !c.pay, 'chưa có thưởng thì nhận không ra gì');
  const bd = await rank({ a: 'board', t, rank: 20 }); ok(bd.n === 50 && bd.rows.length === 50, 'xem được bảng 50 người', bd.n);
  if (A.loi.length || B.loi.length) console.log('     báo lỗi trong bàn:', A.loi, B.loi);
} catch (e) { ok(false, 'hỏng giữa chừng', e.message); }
don();
await cho(800); try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
console.log(hong ? 'RANK ONLINE: HỎNG' : 'RANK ONLINE: ĐẠT'); process.exit(hong ? 1 : 0);
