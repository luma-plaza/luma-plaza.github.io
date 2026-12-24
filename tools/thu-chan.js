#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Trang chạy trên máy làm game (http://127.0.0.1) không được chạm máy chủ thật: mở từng trang bằng Chrome thật, đếm mọi lượt gọi tới workers.dev.
   Mỗi trang 5 giây, sáu trang một lượt. Đối chứng: ?srv=live thì phải thấy có gọi (Chrome chặn sẵn địa chỉ thật nên bài này không ghi gì lên đó). Chạy: node tools/thu-chan.js */
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), http = require('http');
const GOC = path.join(__dirname, '..'), cuaSo = require('./cua-so.js'), nghi = ms => new Promise(r => setTimeout(r, ms));
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const KIEU = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', woff2: 'font/woff2', glb: 'model/gltf-binary', m4a: 'audio/mp4' };
const TRANG = ['index.html?lobby=2d', 'index.html?open=friends', 'sanh3d/index.html', 'poker/index.html', 'blocks/index.html', 'blocks/index.html?dau=ABC234', 'fish/index.html', 'fish/ran.html', 'fish/vua.html', 'swim/index.html', 'bonbon/index.html', 'slice/index.html', 'roe/index.html', 'cai-dat.html', 'xem.html?c=ABCD2345', 'privacy.html', 'poker/privacy.html'];
let hong = 0; const ok = (d, t, x) => { if (!d) hong++; console.log((d ? 'ok   ' : 'HỎNG ') + t + (d || x === undefined ? '' : ' | ' + JSON.stringify(x))); };
const sv = http.createServer((q, r) => { const p = DUONG.join(decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': KIEU[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
(async () => {
  await new Promise(r => sv.listen(0, '127.0.0.1', r)); const WEB = 'http://127.0.0.1:' + sv.address().port + '/';
  const d = cuaSo.dir('lpchan-'), p = spawn(CHROME, [...cuaSo(0), '--mute-audio', '--remote-debugging-port=0', '--user-data-dir=' + d, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  let c; for (let i = 0; i < 100 && !c; i++) { await nghi(150); try { c = fs.readFileSync(path.join(d, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch (e) {} }
  async function mo(u) {
    const tg = await (await fetch(`http://127.0.0.1:${c}/json/new?about:blank`, { method: 'PUT' })).json(), ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(), goi = []; let id = 0; await new Promise(r => ws.onopen = r);
    ws.onmessage = m => { const x = JSON.parse(m.data); if (x.id) { cho.get(x.id)(x.result || {}); cho.delete(x.id); } else { const a = x.method === 'Network.requestWillBeSent' ? x.params.request.url : x.method === 'Network.webSocketCreated' ? x.params.url : ''; if (/workers\.dev/.test(a)) goi.push(a.slice(0, 90)); } };
    const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Network.setBlockedURLs', { urls: ['*workers.dev*', '*accounts.google.com*'] }); await cmd('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    // có sẵn hồ sơ giả: những đường chỉ gọi khi đã có mã bạn cũng phải bị chặn
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `try{if(location.protocol==='http:'){localStorage.setItem('lpTuoi','{"n":"lon","t":0}');localStorage.setItem('lpGuide','{"off":1}');localStorage.setItem('lpMe','{"c":"ABCD2345","k":"thuchan0000000000000000"}')}}catch(e){}` });
    await cmd('Page.navigate', { url: WEB + u }); await nghi(5000);
    const j = (await cmd('Runtime.evaluate', { returnByValue: true, awaitPromise: true, expression: `(async()=>({chan:!!window.LumaChan,tai:document.readyState,nha:await fetch(location.href).then(r=>r.ok,()=>false)}))()` })).result.value;
    await cmd('Page.close').catch(() => {}); ws.close(); return { goi, j };
  }
  try {
    const ds = [...TRANG], doi = await mo('index.html?lobby=2d&srv=live'); ok(doi.goi.length > 0 && !doi.j.chan, 'đối chứng ?srv=live: vẫn gọi máy chủ thật, bài thử đếm được', doi);
    await Promise.all(Array.from({ length: 6 }, async () => { while (ds.length) { const u = ds.shift(), r = await mo(u); ok(!r.goi.length && r.j.nha && (r.j.chan || /privacy/.test(u)), u + ': không gọi máy chủ thật, tệp trên máy vẫn tải được', r); } }));
  } catch (e) { ok(false, 'bài thử dừng', e.message); }
  p.kill(); sv.close(); console.log(hong ? 'HỎNG ' + hong : 'ĐẠT'); setTimeout(() => process.exit(hong ? 1 : 0), 300);
})();
