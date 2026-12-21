// Thử đầu cuối với máy chủ thật (wrangler dev): chạy `npx wrangler dev --port 8787` trước, rồi `node test-online-dev.mjs`.
// Hai máy khách vào cùng một phòng qua WebSocket, chơi vài ván (luôn xem/theo), kiểm: thấy nhau, không thấy bài úp của nhau, rớt mạng vào lại đúng ghế.
const BASE = process.env.LP_SERVER || 'http://127.0.0.1:8787';
const res = []; let bad = 0;
const ok = (c, n, x) => { res.push((c ? 'ok   ' : 'FAIL ') + n + (x ? '  ' + x : '')); if (!c) bad++; };
const key = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');

function client(code, k, name) {
  const ws = new WebSocket(BASE.replace('http', 'ws') + `/room/${code}/ws?k=${k}&n=${encodeURIComponent(name)}`);
  const c = { ws, last: null, ev: [], leaks: 0, errs: [], hands: new Set() };
  ws.onmessage = m => {
    const d = JSON.parse(m.data);
    if (d.t === 'err') { c.errs.push(d.msg); return; }
    if (d.t !== 'state') return;
    c.last = d.s; c.ev.push(...d.ev);
    d.ev.forEach(e => { if (e.t === 'hand') c.hands.add(e.n); });
    const v = d.s.v;
    v.players.forEach((p, i) => { if (p && p.cards && i !== d.s.me && !v.done) c.leaks++; });
    if (v.legal && v.toAct === d.s.me) ws.send(JSON.stringify({ t: 'act', a: { type: v.legal.canCheck ? 'check' : 'call' } }));
  };
  c.open = new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  return c;
}
const wait = ms => new Promise(r => setTimeout(r, ms));

const r = await fetch(BASE + '/room', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ mode: 'cash', room: 'c1', bots: [{ seat: 4, id: 'lao-hung', name: 'Lão Hùng', stack: 10000 }] }) });
const { code } = await r.json();
ok(/^[A-Z0-9]{6}$/.test(code), 'tạo phòng, nhận mã 6 chữ', code);
const info = await (await fetch(BASE + '/room/' + code)).json();
ok(info.code === code && info.cfg.bb === 100, 'xem thông tin phòng theo mã');
ok((await fetch(BASE + '/room/ZZZZZZ')).status === 404, 'mã sai: không có phòng');

const kA = key(), kB = key();
const A = client(code, kA, 'An'), B = client(code, kB, 'Bình');
await Promise.all([A.open, B.open]);
await wait(1500);
ok(A.last && B.last && A.last.me >= 0 && B.last.me >= 0 && A.last.me !== B.last.me, 'hai người vào được hai ghế khác nhau', A.last && A.last.me + ' / ' + B.last.me);
ok(A.last.v.players.some(p => p && p.name === 'Bình' && !p.bot), 'An thấy Bình ngồi cùng bàn');
ok(A.last.v.players.filter(Boolean).length === 3, 'bàn chỉ có 2 người + 1 bot mời sẵn (ghế khác trống)', A.last.v.players.filter(Boolean).length);
// mời thêm một người chơi máy vào ghế trống, rồi mời ra
const free = A.last.v.players.findIndex(p => !p);
A.ws.send(JSON.stringify({ t: 'bot', seat: free })); await wait(800);
ok(!!A.last.v.players[free] && B.last.v.players[free], 'mời người chơi máy vào ghế trống, cả hai cùng thấy', free);
// chơi khoảng 3 ván (bot nghĩ 0,7–1,6 giây mỗi lượt)
const t0 = Date.now();
while (A.hands.size < 3 && Date.now() - t0 < 90000) await wait(500);
ok(A.hands.size >= 3, 'bàn tự chạy: chơi được ' + A.hands.size + ' ván', Math.round((Date.now() - t0) / 1000) + ' giây');
ok(!A.leaks && !B.leaks, 'không máy khách nào nhận bài úp của người khác giữa ván');
ok(!/"deck"|"hole"/.test(JSON.stringify(A.ev)), 'sự kiện không mang bộ bài');
ok(A.ev.some(e => e.t === 'act' && e.seat === B.last.me), 'An nhận được hành động của Bình');
// rớt mạng: Bình đóng kết nối, vào lại với cùng khóa
const seatB = B.last.me; B.ws.close(); await wait(800);
ok(A.ev.some(e => e.t === 'room' && e.kind === 'drop'), 'An biết Bình rớt mạng');
const B2 = client(code, kB, 'Bình'); await B2.open; await wait(800);
ok(B2.last && B2.last.me === seatB, 'Bình vào lại đúng ghế cũ', B2.last && B2.last.me);
A.ws.send(JSON.stringify({ t: 'act', a: { type: 'raise', to: 1 } })); await wait(500);
ok(A.errs.length > 0, 'hành động sai bị từ chối kèm lời báo', A.errs[0]);
A.ws.send('rác không phải JSON'); await wait(300);
ok(A.ws.readyState === 1, 'gửi rác không làm sập kết nối');
A.ws.send(JSON.stringify({ t: 'leave' })); await wait(500);
A.ws.close(); B2.ws.close();
console.log(res.join('\n')); console.log(bad ? `\n${bad} LỖI` : `\nĐẠT ${res.length}/${res.length}`);
process.exit(bad ? 1 : 0);
