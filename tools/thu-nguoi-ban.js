#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Thử thẻ người chơi ở bàn online: hai Chrome (Sep và một người chưa đặt tên) + một người máy, máy chủ wrangler riêng (cổng ngẫu nhiên, dữ liệu tạm).
   Kiểm: tên hiện đúng, chạm ai ra ví người đó, kết bạn trong bàn, bên kia đồng ý, thành bạn thì hiện Đã là bạn; Card không có nhắn riêng.
   Chạy: node tools/thu-nguoi-ban.js [thư-mục-ảnh]   (khoảng 1 phút; HIEN=1 để xem trực tiếp) */
const { spawn, execSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const GOC = path.join(__dirname, '..'), ANH = process.argv[2] || '', nghi = ms => new Promise(r => setTimeout(r, ms)), CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
const P = 11500 + Math.floor(Math.random() * 100) * 4, SV = P + 3, API = 'http://127.0.0.1:' + SV, KHO = fs.mkdtempSync(path.join(os.tmpdir(), 'lpban-')), KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', wasm: 'application/wasm' };
let hong = 0, log = ''; const ok = (t, c, x) => { if (!c) hong++; console.log((c ? 'đạt   ' : 'HỎNG  ') + t + (x === undefined ? '' : '  ' + JSON.stringify(x))); };
const web = http.createServer((q, r) => { const p = DUONG.join(decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': KIEU[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(P + 2, '127.0.0.1');
const wr = spawn(process.execPath, [process.env.WRANGLER || 'node_modules/wrangler/bin/wrangler.js', 'dev', '--port', String(SV), '--inspector-port', String(P + 1000), '--persist-to', KHO], { cwd: DUONG.join('server'), stdio: ['ignore', 'pipe', 'pipe'] }); wr.stdout.on('data', d => log += d); wr.stderr.on('data', d => log += d);
const may = []; const don = () => { may.forEach(m => m.ch.kill()); try { process.platform === 'win32' ? execSync('taskkill /PID ' + wr.pid + ' /T /F', { stdio: 'ignore' }) : wr.kill(); } catch (e) {} web.close(); };
setTimeout(() => { console.log('HỎNG  quá 150 giây'); don(); process.exit(1); }, 150000).unref();
async function mo(i, ls, w, h) {
  const cong = P + i, ch = spawn(CHROME, [...require('./cua-so.js')(i), '--mute-audio', `--host-resolver-rules=MAP 127.0.0.1:8787 127.0.0.1:${SV}`, '--remote-debugging-port=' + cong, '--user-data-dir=' + require('./cua-so.js').dir('lpban-'), '--no-first-run', 'about:blank'], { stdio: 'ignore' }), o = { ch }; may.push(o);
  let t; for (let k = 0; k < 80 && !t; k++) { await nghi(200); try { t = (await (await fetch('http://127.0.0.1:' + cong + '/json')).json()).find(x => x.type === 'page'); } catch (e) {} }
  const ws = new WebSocket(t.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
  o.khung = []; ws.onmessage = e => { const d = JSON.parse(e.data); if (cho.has(d.id)) { cho.get(d.id)(d.result || {}); cho.delete(d.id); } if (d.method === 'Runtime.exceptionThrown') ok('lỗi trang ' + i, false, ((d.params.exceptionDetails.exception || {}).description || '').slice(0, 300)); if (d.method === 'Network.webSocketFrameReceived') o.khung.push(d.params.response.payloadData); };
  o.cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  o.js = async s => { const r = await o.cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true, userGesture: true }); return r.exceptionDetails ? 'LỖI ' + ((r.exceptionDetails.exception || {}).description || '') : r.result && r.result.value; };
  o.doi = async (s, ms = 12000) => { let v; for (let t0 = Date.now(); Date.now() - t0 < ms;) { v = await o.js(s); if (v && !String(v).startsWith('LỖI')) return v; await nghi(150); } return v; };
  o.anh = async n => { if (!ANH) return; const r = await o.cmd('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(ANH, n + '.png'), Buffer.from(r.data, 'base64')); };
  o.soi = async n => { const r = await o.js(`(async()=>JSON.stringify(await eval(await (await fetch('/tools/audit-ui.js',{cache:'reload'})).text())))()`); console.log('soi   ' + n + '  ' + String(r).slice(0, 900)); try { if (JSON.parse(r).some(x => /#thr|whoN|tInfo/.test(x) && !/^ĐÈ NHAU/.test(x))) o.xau = 1; } catch (e) { o.xau = 1; } /* chỉ xét thẻ và dòng đầu bàn: FOLD-CALL có thể đang trượt vào */ };
  await o.cmd('Page.enable'); await o.cmd('Runtime.enable'); await o.cmd('Network.enable'); await o.cmd('Network.setBlockedURLs', { urls: ['*workers.dev*', '*accounts.google.com*'] }); await o.cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true });
  await o.cmd('Page.addScriptToEvaluateOnNewDocument', { source: `try{const d=${JSON.stringify(ls)};localStorage.setItem('lpGuide',JSON.stringify({off:1}));localStorage.setItem('lpPokerTut','2');localStorage.setItem('lpTuoi','{"n":"lon","t":0}');if(!localStorage.getItem('daNap')){Object.keys(d).forEach(k=>localStorage.setItem(k,d[k]));localStorage.setItem('daNap','1')}}catch(e){}` });
  o.vaoTrang = () => o.cmd('Page.navigate', { url: 'http://127.0.0.1:' + (P + 2) + '/poker/index.html?srv=dev' });
  return o;
}
const ghe = ten => `(()=>{const i=G.people.findIndex(p=>p&&p.name===${JSON.stringify(ten)});return i<0?null:i})()`;
const THE = `(()=>{const c=document.getElementById('thrCard');if(c.hidden)return null;const w=[...c.querySelectorAll('.whoW span')].map(x=>x.textContent);return w.length&&w[0]!=='…'?{ten:c.querySelector('.thrTop b').textContent,w,nut:(c.querySelector('.whoN')||{}).textContent||''}:null})()`;
const cham = async (m, i) => { await m.js(`document.getElementById('thrX')&&document.getElementById('thrX').click();G.openThrow(${i})`); return m.doi(THE, 6000); };
const nut = (m, chu) => m.js(`(()=>{const b=document.querySelector('#thrCard .whoN');if(!b||b.disabled||!b.textContent.includes(${JSON.stringify(chu)}))return false;b.click();return true})()`);
(async () => {
  try {
    const [A, B] = await Promise.all([mo(0, { lpName: 'Sep Duy' }, 390, 844), mo(1, { lpAcct: JSON.stringify({ name: 'Hoa Nguyen', token: 'x', exp: 1 }) }, 360, 640), (async () => { for (let i = 0; ; i++) { try { await fetch(API + '/room/ZZZZZZ'); break; } catch (e) { if (i > 80) throw new Error('máy chủ không lên: ' + log.slice(-500)); await nghi(500); } } })()]);
    const { code } = await (await fetch(API + '/room', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ mode: 'cash', room: 'c1', bots: [{ seat: 4, id: 'hung', art: 'hung', name: 'Lão Hùng', stack: 9000, rk: 17 }] }) })).json();
    await Promise.all([A, B].map(m => m.vaoTrang())); await Promise.all([A, B].map(m => m.doi(`window.G&&G.online&&G.friends&&G.friends.me()&&G.friends.me().code`)));
    await A.js(`G.api.W().chips=50000;G.api.saveW();G.online.join(${JSON.stringify(code)})`); await B.js(`G.api.W().chips=31000;G.api.saveW();G.online.join(${JSON.stringify(code)})`);
    const vao = `(()=>{const s=G.online.state();if(s.me>=0&&s.V)return true;const b=document.getElementById('buyin');if(!b.hidden)document.getElementById('biGo').click();return false})()`; await Promise.all([A.doi(vao), B.doi(vao)]);
    const iB = await A.doi(ghe('Hoa Nguyen') + '!==null&&' + ghe('Hoa Nguyen') + '+100') - 100, iA = await B.doi(ghe('Sep Duy') + '!==null&&' + ghe('Sep Duy') + '+100') - 100;
    ok('A thấy tên B (chưa đặt tên thì lấy tên Google), B thấy tên A', iB > 0 && iA > 0, [iB, iA]); ok('không ai ở bàn tên "Bạn"', !await A.js(`G.people.some((p,i)=>p&&i&&p.name==='Bạn')`)); await nghi(1200);
    const vi = m => m.js(`[G.api.fmt(G.api.W().chips)]`), [vA, vB] = [await vi(A), await vi(B)], tB = await cham(A, iB), tA = await cham(B, iA);
    ok('A chạm B: ra ví của B', tB && tB.ten === 'Hoa Nguyen' && tB.w.join() === vB.join(), [tB, vB]); ok('B chạm A: ra ví của A', tA && tA.ten === 'Sep Duy' && tA.w.join() === vA.join(), [tA, vA]); ok('chưa là bạn: có Kết bạn', tB && tB.nut === 'Kết bạn', tB && tB.nut);
    await A.anh('the-nguoi-la-390'); await B.anh('the-nguoi-la-360'); await A.soi('thẻ người lạ 390'); await B.soi('thẻ người lạ 360');
    const iM = await A.js(ghe('Lão Hùng')), tM = await cham(A, iM); ok('người máy: có ví và nút như người thật', tM && tM.w.length === 1 && tM.nut === 'Kết bạn', tM); await nut(A, 'Kết bạn'); ok('kết bạn với người máy: báo đã gửi', await A.doi(`(document.querySelector('#thrCard .whoB')||{}).textContent==='Đã gửi lời kết bạn'`, 5000));
    await cham(A, iB); await nut(A, 'Kết bạn'); ok('A gửi lời kết bạn cho B', await A.doi(`(document.querySelector('#thrCard .whoB')||{}).textContent==='Đã gửi lời kết bạn'`, 5000));
    ok('B đang mở thẻ A: nút đổi thành Đồng ý kết bạn', await B.doi(`(document.querySelector('#thrCard .whoB')||{}).textContent==='Đồng ý kết bạn'`, 6000)); await B.anh('dong-y-360');
    await nut(B, 'Đồng ý'); ok('B đồng ý: B thấy Đã là bạn', await B.doi(`(document.querySelector('#thrCard .whoB')||{}).textContent==='Đã là bạn'`, 6000)); ok('A cũng thành bạn, thấy Đã là bạn', await A.doi(`(document.querySelector('#thrCard .whoB')||{}).textContent==='Đã là bạn'`, 6000)); await A.anh('la-ban-390');
    const mB = await B.js(`G.friends.me().code`), lo = A.khung.filter(x => x.includes(mB)); ok('mã bạn của B chỉ tới A sau khi đã là bạn', lo.length > 0 && lo.every(x => JSON.parse(x).t === 'who' && JSON.parse(x).f === 'yes'), lo.length);
    ok('Card không có nhắn riêng', await A.js(`!window.LumaBang&&!document.body.innerText.includes('Nhắn riêng')`)); await nghi(3500);
    await A.cmd('Emulation.setDeviceMetricsOverride', { width: 412, height: 915, deviceScaleFactor: 2, mobile: true }); await nghi(700); await cham(A, iM); await A.anh('the-412'); await A.soi('thẻ 412'); ok('dòng thông tin bàn: đúng hai dòng', await A.js(`(()=>{const s=[...document.querySelectorAll('#tInfo>span')].map(x=>x.getBoundingClientRect());return s.length===2&&s[1].top>=s[0].bottom-2&&s.every(r=>r.height<24)})()`));
    // báo xấu: người máy và người thật trả lời như nhau, gửi xong thì tắt tiếng luôn
    for (const [ten, i] of [['người máy', iM], ['người thật', iB]]) { await cham(A, i); await A.js(`document.getElementById('thrXau').click()`); await A.doi(`!!document.querySelector('.bxL')`, 3000); await A.js(`document.querySelector('.bxL [data-ly=spam]').click()`); await nghi(400); if (i === iM) { await A.anh('bao-xau-412'); }
      await A.js(`document.querySelector('.cfm .cfmOk').click()`); ok('báo xấu ' + ten + ': gửi được, tắt tiếng người đó', await A.doi(`G.biIm(${i})`, 5000)); await nghi(400); }
    if (A.xau || B.xau) ok('soi giao diện', false);
  } catch (e) { ok('hỏng giữa chừng', false, e.message); }
  don(); await nghi(700); try { fs.rmSync(KHO, { recursive: true, force: true, maxRetries: 5 }); } catch (e) {} console.log(hong ? hong + ' HỎNG' : 'TẤT CẢ ĐẠT'); process.exit(hong ? 1 : 0);
})();
