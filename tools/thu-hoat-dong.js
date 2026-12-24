#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Thử mục Hoạt động của bạn bè bằng hai Chrome ẩn: Bình chỉ mở game (không về sảnh), An mở thẻ của Bình ở Plaza.
   Trước đó: cd server; npx wrangler dev --port 8787. Chạy: node tools/thu-hoat-dong.js <thư-mục-ảnh> [rộngxcao] [lệch-cổng] [vi|en]  (~90 giây: phải chơi quá 1 phút mới có dòng) */
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), http = require('http');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
const ANH = process.argv[2] || '.', CO = process.argv[3] || '390x844', [W, H] = CO.split('x').map(Number), P = 10700 + (+process.argv[4] || 0) * 10, NG = process.argv[5] || 'vi', API = 'http://127.0.0.1:8787', GOC = path.join(__dirname, '..');
const KIEU = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml' }, nghi = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(ANH, { recursive: true });
const sv = http.createServer((q, r) => { let p = DUONG.join(decodeURIComponent(q.url.split('?')[0])); if (p.endsWith(path.sep)) p += 'index.html'; if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': KIEU[p.split('.').pop()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(p).pipe(r); }).listen(P + 5, '127.0.0.1');
let hong = 0; const ok = (t, b, x) => { if (!b) hong++; console.log((b ? 'đạt   ' : 'HỎNG  ') + t + (x === undefined ? '' : ' → ' + (typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 500))); };
const api = (m, a, b) => fetch(API + '/p', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ a, c: m.c, k: m.k }, b)) }).then(r => r.json()), may_ = [];
async function may(ten, cong, me, them) {
  const dir = require('./cua-so.js').dir('lphd-'), ch = spawn(CHROME, [...require('./cua-so.js')(), '--remote-debugging-port=' + cong, '--user-data-dir=' + dir, '--no-first-run', '--enable-unsafe-swiftshader', 'about:blank'], { stdio: 'ignore' });
  let tg; for (let i = 0; i < 100 && !tg; i++) { await nghi(200); try { tg = (await (await fetch('http://127.0.0.1:' + cong + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
  const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => { ws.onopen = r; });
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { cho.get(d.id)(d.result || { exceptionDetails: d.error }); cho.delete(d.id); } if (d.method === 'Runtime.exceptionThrown') { const x = d.params.exceptionDetails; ok(ten + ': lỗi trang', false, (x.url || '') + ':' + x.lineNumber + ' ' + ((x.exception || {}).description || x.text)); } };
  const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true, userGesture: true }); return r.exceptionDetails ? 'LỖI ' + JSON.stringify((r.exceptionDetails.exception || r.exceptionDetails).description) : r.result.value; };
  may_.push({ tat: () => { ch.kill(); setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {} }, 500); } });
  await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Network.setBlockedURLs', { urls: ['*workers.dev*', '*accounts.google.com*'] }); await cmd('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: true });
  await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('lpTuoi','{"n":"lon","t":0}');localStorage.setItem('lpGuide','{"off":1}');localStorage.setItem('lpMe',${JSON.stringify(JSON.stringify({ c: me.c, k: me.k }))});localStorage.setItem('lpName','${ten}');localStorage.setItem('lpPrefs','{"lang":"${NG}"}');${them || ''}}catch(e){}` });
  return { js, di: u => cmd('Page.navigate', { url: `http://127.0.0.1:${P + 5}/${u}${u.includes('?') ? '&' : '?'}srv=dev` }), doi: async (s, ms) => { let v; for (const t = Date.now(); Date.now() - t < ms;) { v = await js(s); if (v && !String(v).startsWith('LỖI')) return v; await nghi(150); } return v; },
    anh: async n => { const r = await cmd('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(ANH, `hd-${CO}-${NG}-${n}.png`), Buffer.from(r.data, 'base64')); } };
}
const xong = () => { may_.forEach(m => m.tat()); sv.close(); console.log(hong ? 'HỎNG ' + hong : 'ĐẠT ' + CO); setTimeout(() => process.exit(hong ? 1 : 0), 900); };
setTimeout(() => { ok('xong trong 150 giây', false); xong(); }, 150000).unref();
(async () => {
  const kh = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''), An = { k: kh() }, B = { k: kh() };
  for (const [m, n] of [[An, 'An'], [B, 'Bình']]) m.c = (await api(m, 'hello', { name: n, s: { ad: 1, aa: 80, sb: 50 } })).code;
  await api(An, 'add', { to: B.c }); await api(B, 'accept', { from: An.c });
  const [a, b] = await Promise.all([may('An', P, An), may('Bình', P + 1, B, `if(!localStorage.lpSwimState)localStorage.setItem('lpSwimState','{"best":50}')`)]);
  await a.di('index.html?lobby=2d&open=friends'); await b.di('bonbon/index.html');
  ok('thấy Bình trong danh sách', await a.doi(`!!document.querySelector('#frList [data-c="${B.c}"], #frList .frRow, #frList .fr')`, 15000), await a.js(`document.getElementById('frList').innerHTML.slice(0,300)`));
  await nghi(66000);                                              // ba nhịp báo online cách nhau 30 giây
  await b.js(`(()=>{const s=JSON.parse(localStorage.lpSwimState);s.best=4321;localStorage.lpSwimState=JSON.stringify(s)})()`); await b.di('blocks/index.html');   // phá kỷ lục rồi rời trang ngay
  await a.di('index.html?lobby=2d&open=friends'); await nghi(2500); await a.js(`document.querySelector('#frList [data-c="${B.c}"]')?.click()`); await nghi(300);
  if (!await a.js(`!!document.querySelector('.frDet')`)) console.log(await a.js(`document.getElementById('frList').innerHTML.slice(0,1500)`));
  const ds = await a.doi(`(x=>x.length>1&&x)([...document.querySelectorAll('.actRow')].map(e=>e.innerText.replace(/\\n/g,' | ')))`, 5000) || [];
  ok('Hoạt động có dòng chơi Bonbon dù Bình chưa về sảnh', ds.some && ds.some(x => /Bonbon.*1 (phút|min)/.test(x)), ds); ok('kỷ lục Swim vừa phá cũng thấy', ds.some && ds.some(x => /Swim.*4[.,]32/.test(x)));
  await a.js(`(e=>{e[1].open=true;e[0].closest('#frList').scrollTop=60})(document.querySelectorAll('.frAcc'))`); const y = await a.js(`document.getElementById('frList').scrollTop`); await a.anh('the');
  console.log('nút: ' + await a.js(`JSON.stringify(['.frPing button','.frBack','.frAct button'].map(s=>{const c=getComputedStyle(document.querySelector('.frDet '+s));return [s,c.backgroundImage.slice(0,120),c.backgroundColor,c.boxShadow.slice(0,90),c.textShadow.slice(0,90),c.filter,c.backdropFilter]}))`));
  const soi = await a.js(fs.readFileSync(path.join(__dirname, 'audit-ui.js'), 'utf8')); ok('soi bố cục', /KHÔNG THẤY LỖI/.test(typeof soi === 'string' ? soi : JSON.stringify(soi)), soi);
  await nghi(22000); const sau = await a.js(`[document.getElementById('frList').scrollTop,document.querySelectorAll('.frAcc')[1].open]`); ok('bảng tự làm mới vẫn giữ chỗ đang đọc và mục đang mở', sau[0] === y && sau[1], [y, sau]);
  await a.js(`document.getElementById('frList').scrollTop=0`); await a.anh('dau'); xong();
})().catch(e => { ok('chạy hết bài', false, e.stack); xong(); });
