#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Đo thời gian vào Sảnh 3D lần đầu (không kho lưu), mạng hãm, không chụp ảnh nên không làm chậm trang.
   Chạy: node tools/do-cho.js [thư-mục-gốc-khác để so bản cũ, mặc định dự án này] [lệch-cổng] [KB/giây, mặc định 700] [số lần, mặc định 3]. In: khung hình đầu (fcp), phòng nhìn được (s3-xong), tệp bị tải hai lần, lỗi trang. */
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const GOC = path.resolve(process.argv[2] || path.join(__dirname, '..')), CONG = 9891 + (+process.argv[3] || 0), KB = +process.argv[4] || 700, LAN = +process.argv[5] || 3, nghi = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const dir = require('./cua-so.js').dir('lpdo-'), KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', woff2: 'font/woff2', glb: 'model/gltf-binary', m4a: 'audio/mp4' };
  let dem = {};
  const sv = require('http').createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), p = DUONG.join(u); dem[q.url] = (dem[q.url] || 0) + 1; if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': KIEU[p.split('.').pop()] || 'application/octet-stream', 'content-length': fs.statSync(p).size, 'cache-control': 'max-age=600' }); fs.createReadStream(p).pipe(r); }).listen(CONG + 100, '127.0.0.1');
  const ch = spawn(CHROME, [...require('./cua-so.js')(), '--mute-audio', '--remote-debugging-port=' + CONG, '--user-data-dir=' + dir, '--no-first-run', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' }); let loi = 0;
  try {
    let tg; for (let i = 0; i < 50 && !tg; i++) { await nghi(200); try { tg = (await (await fetch('http://127.0.0.1:' + CONG + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
    const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.method === 'Runtime.exceptionThrown') { loi++; console.log('LỖI TRANG', JSON.stringify(d.params.exceptionDetails).slice(0, 300)); } if (cho.has(d.id)) { cho.get(d.id)(d.result || d.error); cho.delete(d.id); } };
    const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); }), js = async s => ((await cmd('Runtime.evaluate', { expression: s, returnByValue: true })).result || {}).value;
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Network.setBypassServiceWorker', { bypass: true });
    await cmd('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }); await cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    await cmd('Network.emulateNetworkConditions', { offline: false, latency: 60, downloadThroughput: KB * 1024, uploadThroughput: 200 * 1024 });
    const S = [];
    for (let i = 0; i < LAN; i++) {
      await cmd('Page.navigate', { url: 'about:blank' }); await cmd('Network.clearBrowserCache'); await nghi(300); dem = {};
      await cmd('Page.navigate', { url: 'http://127.0.0.1:' + (CONG + 100) + '/sanh3d/index.html?stay' });
      let v = null; for (let k = 0; k < 90 && !v; k++) { await nghi(200); v = await js(`(()=>{const x=performance.getEntriesByName('s3-xong')[0],f=performance.getEntriesByName('first-contentful-paint')[0];return x&&[Math.round(f?f.startTime:0),Math.round(x.startTime)]})()`); }
      if (!v) { loi++; console.log('QUÁ 18 GIÂY'); continue; } S.push(v);
      const hai = Object.entries(dem).filter(x => x[1] > 1).map(x => x[0] + ' ×' + x[1]); if (!i) console.log('tải hai lần:', hai.join(', ') || 'không');
    }
    const giua = k => S.map(x => x[k]).sort((a, b) => a - b)[S.length >> 1]; console.log(path.basename(GOC), '| fcp', giua(0), 'ms | sảnh sẵn sàng', giua(1), 'ms | các lần', S.map(x => x.join('/')).join(' · ')); ws.close();
  } catch (e) { console.log('LỖI', e.message); loi++; } finally { sv.close(); ch.kill(); await nghi(500); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); } catch (e) {} }
  process.exit(loi ? 1 : 0);
})();
