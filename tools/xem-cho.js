#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Chụp màn chờ vào Plaza (#loader của Sảnh 3D) theo thời gian, mạng bị hãm như 4G yếu, 3 cỡ máy.
   Chạy: node tools/xem-cho.js <thư-mục-ảnh> [vi|en] [lệch-cổng] [KB/giây, mặc định 700] [390x844: chỉ một cỡ, để chạy song song]. In tiến độ, lỗi trang, audit-ui lúc đang tải và thời điểm mở sảnh. Biến GIAM=1: máy bật giảm chuyển động. */
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const OUT = process.argv[2] || '.', LANG = process.argv[3] || 'vi', CONG = 9861 + (+process.argv[4] || 0), KB = +process.argv[5] || 700, CO = process.argv[6] ? [process.argv[6].split('x').map(Number)] : [[390, 844], [360, 640], [412, 915]], B = 'http://127.0.0.1:' + (CONG + 100) + '/', nghi = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const GOC = path.join(__dirname, '..'), dir = require('./cua-so.js').dir('lpcho-'), KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', woff2: 'font/woff2', glb: 'model/gltf-binary', m4a: 'audio/mp4' };
  const sv = require('http').createServer((q, r) => { const p = DUONG.join(decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': KIEU[p.split('.').pop()] || 'application/octet-stream', 'content-length': fs.statSync(p).size }); fs.createReadStream(p).pipe(r); }).listen(CONG + 100, '127.0.0.1');
  const ch = spawn(CHROME, [...require('./cua-so.js')(), '--mute-audio', '--remote-debugging-port=' + CONG, '--user-data-dir=' + dir, '--no-first-run', '--touch-events=enabled', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  let loi = 0;
  try {
    let tg; for (let i = 0; i < 50 && !tg; i++) { await nghi(200); try { tg = (await (await fetch('http://127.0.0.1:' + CONG + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
    const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.method === 'Runtime.exceptionThrown') { loi++; const x = d.params.exceptionDetails; console.log('LỖI TRANG', x.url, x.lineNumber, (x.exception && x.exception.description || x.text).slice(0, 300)); } if (cho.has(d.id)) { cho.get(d.id)(d.result || d.error); cho.delete(d.id); } };
    const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true }); return r && r.result && r.result.value; };
    const anh = async n => fs.writeFileSync(path.join(OUT, n + '.jpg'), Buffer.from((await cmd('Page.captureScreenshot', { format: 'jpeg', quality: 88 })).data, 'base64'));
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Network.setCacheDisabled', { cacheDisabled: true }); await cmd('Network.setBypassServiceWorker', { bypass: true });
    await cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: process.env.GIAM ? 'reduce' : 'no-preference' }] });
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: "try{localStorage.setItem('lpGuide',JSON.stringify({off:1}))}catch(e){}" });
    for (const [w, h] of CO) {
      await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true });
      await cmd('Network.emulateNetworkConditions', { offline: false, latency: 60, downloadThroughput: KB * 1024, uploadThroughput: 200 * 1024 });
      const t0 = Date.now(); cmd('Page.navigate', { url: B + 'sanh3d/index.html?stay&lang=' + LANG });
      let a = false, dong = '';
      for (const t of [400, 900, 1600, 2600, 3800, 5200]) { while (Date.now() - t0 < t && !await js(`!!document.querySelector('#loader.off')`)) await nghi(40); if (await js(`!!document.querySelector('#loader.off')`)) break; const s = await js(`(()=>{const l=document.getElementById('loader');return !l?'trống':getComputedStyle(l).display!=='none'?((document.getElementById('ldPct')||{}).textContent||'?'):'xong'})()`); dong += ` ${t}ms:${s}`; await anh(`cho-${w}-${LANG}-${String(t).padStart(5, '0')}`); if (s === 'xong') break;
        if (!a && t >= 1600) { a = true; const r = await js(`(async()=>{const s=await (await fetch('/tools/audit-ui.js')).text();const v=await (0,eval)(s);return typeof v==='string'?v:JSON.stringify(v)})()`); console.log('  audit ' + w + ': ' + String(r).replace(/\n/g, ' | ').slice(0, 600)); } }
      for (let i = 0; i < 150 && !await js(`!!document.querySelector('#loader.off')`); i++) await nghi(40);      // cửa bắt đầu mở
      { const m0 = Date.now(); for (let i = 0; i < 5; i++) { await anh(`mo-${w}-${LANG}-${i}`); dong += ' mở+' + (Date.now() - m0) + '/' + await js(`(()=>{const m=new DOMMatrix(getComputedStyle(document.querySelector('.ldCua .l')).transform);return Math.round(Math.acos(Math.min(1,Math.max(-1,m.m11)))*57.3)+'°'})()`); await nghi(20); } }
      for (let i = 0; i < 130 && !await js(`!!document.getElementById('loader')&&document.getElementById('loader').style.display==='none'`); i++) await nghi(80);
      const xong = Date.now() - t0; await nghi(500); await anh(`cho-${w}-${LANG}-xong`); console.log(`[${w}×${h}]${dong} | mở sảnh lúc ~${xong}ms`);
    }
    ws.close();
  } catch (e) { console.log('LỖI', e.message); loi++; } finally { sv.close(); ch.kill(); await nghi(500); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); } catch (e) {} }
  process.exit(loi ? 1 : 0);
})();
