#!/usr/bin/env node
/* Đo độ mượt LUMA CARD trên máy yếu giả lập: node tools/do-muot-card.js [hãm CPU, mặc định 4] [KB/giây lúc nạp, mặc định 900]. Khoảng 50 giây. HOI='?sk=tet-2027' đo lúc treo sự kiện.
   In: lúc sảnh hiện và số KB đã tải; mỗi chặng (sảnh yên, bay tới bàn, mở Shop, chơi bàn) số khung mỗi giây, khe dài nhất, số khe trên 50 ms, việc dài nhất của mã. */
const DUONG = require('./duong.js'), cuaSo = require('./cua-so.js'), { spawn } = require('child_process'), fs = require('fs'), http = require('http'), path = require('path'), nghi = ms => new Promise(r => setTimeout(r, ms));
const HAM = +process.argv[2] || 4, KB = +process.argv[3] || 900, CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const LOAI = { js: 'text/javascript', css: 'text/css', html: 'text/html', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', json: 'application/json', m4a: 'audio/mp4', mp3: 'audio/mpeg' };
let tai = 0; const nang = {};
const may = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; fs.readFile(DUONG.join(u), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': LOAI[path.extname(u).slice(1)] || 'application/octet-stream' }); r.end(e ? '' : d); if (!e) { tai += d.length; nang[u] = d.length; } }); });
may.listen(0, '127.0.0.1', async () => {
  const dir = cuaSo.dir('lpmuot-'), p = spawn(CHROME, [...cuaSo(), '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', '--mute-audio', '--ignore-gpu-blocklist', '--use-angle=d3d11', 'about:blank'], { stdio: 'ignore' });
  let g; for (let i = 0; i < 60 && !g; i++) { await nghi(200); try { const P = fs.readFileSync(path.join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0]; g = (await (await fetch('http://127.0.0.1:' + P + '/json')).json()).find(x => x.type === 'page'); } catch (e) {} }
  const ws = new WebSocket(g.webSocketDebuggerUrl), cb = {}; let id = 0; await new Promise(r => ws.onopen = r); ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) cb[d.id](d.result || {}); };
  const cd = (m, q = {}) => new Promise(r => { cb[++id] = r; ws.send(JSON.stringify({ id, method: m, params: q })); }), js = async s => ((await cd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true })).result || {}).value;
  await cd('Page.enable'); await cd('Network.enable'); await cd('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }); await cd('Emulation.setCPUThrottlingRate', { rate: HAM });
  await cd('Network.setBlockedURLs', { urls: ['*workers.dev*', '*google.com*'] }); await cd('Network.setBypassServiceWorker', { bypass: true }); await cd('Network.emulateNetworkConditions', { offline: false, latency: 60, downloadThroughput: KB * 1024, uploadThroughput: 2e5 });
  await cd('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('lpPokerTut','2');localStorage.setItem('lpGuide','{"off":1}');localStorage.setItem('lpTuoi','{"n":"lon","t":0}');window.__k=[];window.__l=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>__l.push([e.startTime,e.duration]))).observe({type:'longtask',buffered:true});(function f(t){__k.push(t);requestAnimationFrame(f)})(performance.now())` });
  await cd('Page.navigate', { url: 'http://127.0.0.1:' + may.address().port + '/poker/index.html' + (process.env.HOI || '') });
  let xong = 0; for (let i = 0; i < 100 && !xong; i++) { await nghi(200); xong = await js(`(()=>{const l=document.getElementById('lobby');return l&&l.classList.contains('s3')&&!l.classList.contains('s3cho')?Math.round(performance.now()):0})()`); }
  console.log(`sảnh hiện sau ${xong} ms, đã tải ${Math.round(tai / 1024)} KB, hình đầu tiên ${await js(`Math.round((performance.getEntriesByName('first-contentful-paint')[0]||{}).startTime||0)`)} ms`);
  console.log('nặng nhất: ' + Object.entries(nang).sort((a, b) => b[1] - a[1]).slice(0, 8).map(x => x[0] + ' ' + Math.round(x[1] / 1024) + 'KB').join(', '));
  if (process.env.TEP) console.log(Object.entries(nang).map(x => Math.round(x[1] / 1024) + ' ' + x[0]).join('\n'));
  await cd('Network.emulateNetworkConditions', { offline: false, latency: 5, downloadThroughput: -1, uploadThroughput: -1 }); await nghi(2500);
  const chang = async (ten, lenh, ms) => { const t = await js('performance.now()'); if (lenh) await js(lenh); await nghi(ms); const r = await js(`(()=>{const k=__k.filter(x=>x>${t}),d=k.slice(1).map((x,i)=>x-k[i]),l=__l.filter(x=>x[0]>${t});return [Math.round(d.length/(k[k.length-1]-k[0])*1000),Math.round(Math.max(...d)),d.filter(x=>x>50).length,Math.round(Math.max(0,...l.map(x=>x[1])))]})()`); console.log(`${ten.padEnd(14)} ${r[0]} khung/giây, khe dài nhất ${r[1]} ms, ${r[2]} khe trên 50 ms, việc dài nhất ${r[3]} ms`); };
  const bam = s => `document.querySelector('${s}').click()`;
  await chang('sảnh yên', '', 3000); await chang('bay tới bàn', bam('#s3Tag [data-st=holdem]'), 1500); await chang('lùi ra', bam('#s3Tab .s3Lui'), 1500);
  await chang('mở Shop', bam('#ltabs [data-pg=Shop]'), 1500); await chang('về sảnh', bam('#ltabs [data-pg=Home]'), 1500); await chang('mở Rank', bam('#ltabs [data-pg=Rank]'), 1500); await js(bam('#ltabs [data-pg=Home]')); await nghi(600);
  await js(bam('#rooms .room')); await nghi(600); await chang('vào bàn', bam('#biGo'), 2500);
  await chang('chơi bàn', `window.__b=setInterval(()=>{const x=[...document.querySelectorAll('#actions button')].find(e=>e.getClientRects().length&&/^(XEM|THEO|CHECK|CALL)/i.test(e.innerText.trim()));if(x)x.click()},700)`, 16000);
  p.kill(); process.exit(0);
});
