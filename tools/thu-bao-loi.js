#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Thử phần game tự báo lỗi (kit/bao-loi.js) bằng Chrome thật trên từng trang. Không cần wrangler: bài tự dựng máy chủ giả ở cổng 8787 chỉ nhận POST /loi.
   (a) mở bình thường 3 giây không có báo lỗi nào · (b) lỗi setTimeout và promise bị từ chối đều tới, đúng tên game, không query, không nội dung trong ngoặc kép
   (c) một lỗi lặp 10 lần gửi 1 lần, mỗi lần mở trang tối đa 5 lỗi khác nhau · (d) máy chủ tắt thì trang không sinh lỗi mới.
   Chạy: node tools/thu-bao-loi.js [tên,tên] (mặc định mọi trang). Cổng 8787 đang bận thì đợi. HIEN=1 để xem cửa sổ. */
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), http = require('http');
const GOC = path.join(__dirname, '..'), cuaSo = require('./cua-so.js'), CONG = 11700 + Math.floor(Math.random() * 400), nghi = ms => new Promise(r => setTimeout(r, ms)), CUA = 4;
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const KIEU = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', woff2: 'font/woff2', glb: 'model/gltf-binary', m4a: 'audio/mp4' };
const TRANG = [['index.html?lobby=2d', 'plaza'], ['sanh3d/index.html', 'plaza'], ['blocks/index.html', 'blocks'], ['bonbon/index.html', 'bonbon'], ['fish/index.html', 'reef'], ['fish/ran.html', 'reef'], ['fish/vua.html', 'reef'], ['poker/index.html', 'poker'], ['roe/index.html', 'roe'], ['slice/index.html', 'slice'], ['swim/index.html', 'swim']]
  .filter(t => !process.argv[2] || process.argv[2].split(',').some(x => t[0].includes(x)));
let hong = 0; const ok = (d, t, x) => { if (!d) hong++; console.log((d ? 'ok   ' : 'HỎNG ') + t + (d || x === undefined ? '' : ' | ' + (typeof x === 'string' ? x : JSON.stringify(x)))); };

// máy chủ giả: nhớ mọi báo lỗi; đường khác trả rỗng
const bao = [];
const giaLap = http.createServer((q, r) => {
  const h = { 'Access-Control-Allow-Origin': q.headers.origin || '*', 'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type,Authorization', 'Content-Type': 'application/json' };
  if (q.method === 'OPTIONS') { r.writeHead(204, h); return r.end(); }
  let raw = ''; q.setEncoding('utf8'); q.on('data', d => raw += d); q.on('end', () => {
    const u = q.url.split('?')[0];
    if (u === '/loi' && q.method === 'POST') { let b = {}; try { b = JSON.parse(raw); } catch (e) {} bao.push(Object.assign({ raw }, b)); r.writeHead(204, h); return r.end(); }
    r.writeHead(200, h); r.end(u === '/cau' ? '{"tb":null,"dong":{}}' : '{}');
  });
});
giaLap.on('upgrade', (q, s) => s.destroy());
const tinh = http.createServer((q, r) => { let p = DUONG.join(decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': KIEU[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });

const chiu = [];
async function may(n) {
  const d = cuaSo.dir('lpbl-'), p = spawn(CHROME, [...cuaSo(n), '--mute-audio', '--remote-debugging-port=0', '--user-data-dir=' + d, '--no-first-run', 'about:blank'], { stdio: 'ignore' }); chiu.push(p);
  let c; for (let i = 0; i < 100 && !c; i++) { await nghi(150); try { c = fs.readFileSync(path.join(d, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch (e) {} }
  let tg; for (let i = 0; i < 50 && !tg; i++) { try { tg = (await (await fetch('http://127.0.0.1:' + c + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} if (!tg) await nghi(150); }
  const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
  const M = { ma: 'thubaoloi' + n, loi: [], gui: 0, xong: null };
  ws.onmessage = m => {
    const x = JSON.parse(m.data);
    if (x.id) { cho.get(x.id)(x.result || {}); cho.delete(x.id); }
    else if (x.method === 'Runtime.exceptionThrown') { const e = x.params.exceptionDetails; M.loi.push(String((e.exception && (e.exception.description || e.exception.value)) || e.text) + ' @ ' + (e.url || '') + ':' + e.lineNumber); }
    else if (x.method === 'Network.requestWillBeSent' && x.params.request.method === 'POST' && /:8787\/loi$/.test(x.params.request.url)) M.gui++;
    else if (x.method === 'Page.loadEventFired' && M.xong) M.xong();
  };
  const cmd = M.cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  M.mo = async u => {                                             // qua trang trắng trước để báo lỗi còn dở của trang cũ không lẫn sang
    await cmd('Page.navigate', { url: 'about:blank' }); await nghi(200); M.quen();
    const tai = new Promise(r => M.xong = r); await cmd('Page.navigate', { url: 'http://127.0.0.1:' + CONG + '/' + u + (u.includes('?') ? '&' : '?') + 'srv=dev' });
    const kip = await Promise.race([tai.then(() => true), nghi(20000).then(() => false)]); M.xong = null; return kip;
  };
  M.quen = () => { M.loi.length = 0; M.gui = 0; for (let i = bao.length - 1; i >= 0; i--) if (bao[i].m === M.ma) bao.splice(i, 1); };
  M.bao = () => bao.filter(b => b.m === M.ma);
  M.chay = async ma => { const r = await cmd('Runtime.evaluate', { expression: `(()=>{const s=document.createElement('script');s.textContent=${JSON.stringify(ma)};document.head.appendChild(s);s.remove()})()` }); if (r.exceptionDetails) throw new Error('không gây lỗi được'); };   // thẻ script thật: ngăn xếp trỏ vào địa chỉ trang, có query
  M.doiBao = async (so, ms = 3000) => { for (let i = 0; i < ms / 100 && M.bao().length < so; i++) await nghi(100); await nghi(300); return M.bao(); };
  await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Network.setBlockedURLs', { urls: ['*accounts.google.com*'] });
  await cmd('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `try{if(location.protocol==='http:'){localStorage.setItem('lpTuoi','{"n":"lon","t":0}');localStorage.setItem('lpGuide','{"off":1}');localStorage.setItem('lpMay','${M.ma}')}}catch(e){}` });
  return M;
}

const HAI = `setTimeout(()=>{null.x},0);Promise.reject(new Error('thu-hua hỏng ở "BIMAT ngoac kep" rồi /a/b?token=BIMATQUERY'));`;
const inRa = ds => ds.map(b => `\n       ${b.raw || b}`).join('');

async function thuMo(M, [u, g]) {
  const t = u.split('?')[0];
  // (a)
  if (!await M.mo(u)) ok(false, t + ': trang không tải xong trong 20 giây');
  await nghi(3000);
  ok(!M.bao().length && !M.loi.length, t + ': (a) mở bình thường không có lỗi', inRa(M.bao()) + inRa(M.loi));
  // (b)
  M.quen(); await M.chay(HAI); let b = await M.doiBao(2);
  const tt = b.find(x => /^TypeError: Cannot read properties of null/.test(x.msg)), hua = b.find(x => /^Error: thu-hua/.test(x.msg));
  ok(b.length === 2 && tt && hua, t + ': (b) nhận đủ 2 báo lỗi', inRa(b));
  ok(b.length && b.every(x => x.g === g), t + ': (b) đúng tên game ' + g, b.map(x => x.g));
  const lo = b.filter(x => /BIMAT|srv=dev|lobby=|token=/.test(x.raw) || /\?(?!v=\d)/.test(x.src || '') || /\?/.test(x.msg || ''));
  ok(b.length && !lo.length && (!hua || hua.msg.includes('"…"')), t + ': (b) không lộ query hay nội dung trong ngoặc kép', inRa(lo.length ? lo : b));
  // (c)
  await M.mo(u); await nghi(500); M.quen();
  await M.chay(`for(let i=0;i<10;i++)setTimeout(()=>{throw new Error('thu-lap')},0);`); b = await M.doiBao(1); await nghi(300); b = M.bao();
  ok(b.length === 1 && /thu-lap/.test(b[0].msg), t + ': (c) lỗi lặp 10 lần chỉ gửi 1 lần', inRa(b));
  await M.chay(`for(let i=0;i<8;i++)setTimeout(()=>{throw new Error('thu-khac-'+i)},0);`); await M.doiBao(5); await nghi(500); b = M.bao();
  ok(b.length === 5 && new Set(b.map(x => x.msg)).size === 5, t + ': (c) tối đa 5 lỗi khác nhau mỗi lần mở', inRa(b));
}
async function thuTat(M, [u]) {
  const t = u.split('?')[0];
  if (!await M.mo(u)) ok(false, t + ': trang không tải xong khi máy chủ tắt');
  await nghi(1500); const truoc = M.loi.slice(); M.loi.length = 0; M.gui = 0;
  await M.chay(HAI); await nghi(1500);
  const la = truoc.concat(M.loi.filter(x => !/thu-hua|reading 'x'/.test(x)));
  ok(M.gui === 2 && M.loi.length === 2 && !la.length, t + ': (d) máy chủ tắt: vẫn thử gửi, không sinh lỗi mới', { gui: M.gui, loi: M.loi.length, la });
}

(async () => {
  const bat = Date.now();
  for (let i = 0; ; i++) {
    const r = await new Promise(res => { const loi = e => res(e); giaLap.once('error', loi); giaLap.listen(8787, '127.0.0.1', () => { giaLap.removeListener('error', loi); res(null); }); });
    if (!r) break; if (r.code !== 'EADDRINUSE' || i > 120) { console.log('HỎNG không mở được cổng 8787: ' + r.message); process.exit(1); }
    if (i === 0) console.log('Cổng 8787 đang có máy chủ khác, đợi nó trống…'); await nghi(5000);
  }
  tinh.listen(CONG, '127.0.0.1');
  try {
    const ms = await Promise.all(Array.from({ length: Math.min(CUA, TRANG.length) }, (_, i) => may(i)));
    const song = async f => { const q = TRANG.slice(); await Promise.all(ms.map(async M => { let x; while ((x = q.shift())) try { await f(M, x); } catch (e) { ok(false, x[0] + ': bài thử dừng', e.message); } })); };
    await song(thuMo);
    giaLap.close(); giaLap.closeAllConnections();
    await song(thuTat);
  } catch (e) { ok(false, 'bài thử dừng', e.message); }
  chiu.forEach(p => p.kill()); tinh.close(); tinh.closeAllConnections();
  console.log('(' + TRANG.length + ' trang, ' + Math.round((Date.now() - bat) / 1000) + ' giây)');
  console.log(hong ? 'HỎNG ' + hong : 'ĐẠT'); setTimeout(() => process.exit(hong ? 1 : 0), 400);
})();
