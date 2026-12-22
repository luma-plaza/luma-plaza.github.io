#!/usr/bin/env node
/* Chụp và đo Sảnh 3D bằng Chrome ẩn, có chuyển động.
   Chạy: node tools/xem-sanh.js <thư-mục-ảnh> [tham-số-url, ví dụ mau=ban]. Chụp 3 cỡ + cận bàn bài, in số lệnh vẽ, lỗi trang và audit-ui. */
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const OUT = process.argv[2] || '.', THEM = process.argv[3] ? '&' + process.argv[3] : '', CONG = 9621, B = 'http://127.0.0.1:' + (CONG + 100) + '/', nghi = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const GOC = path.join(__dirname, '..'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lpsanh-')), KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', woff2: 'font/woff2', glb: 'model/gltf-binary', m4a: 'audio/mp4' };
  const sv = require('http').createServer((q, r) => { const p = path.join(GOC, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': KIEU[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(CONG + 100, '127.0.0.1');
  const ch = spawn(CHROME, ['--headless=new', '--remote-debugging-port=' + CONG, '--user-data-dir=' + dir, '--no-first-run', '--touch-events=enabled', '--enable-unsafe-swiftshader', 'about:blank'], { stdio: 'ignore' });
  let loi = 0;
  try {
    let tg; for (let i = 0; i < 50 && !tg; i++) { await nghi(200); try { tg = (await (await fetch('http://127.0.0.1:' + CONG + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
    const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
    ws.onmessage = m => { const d = JSON.parse(m.data);
      if (d.method === 'Runtime.exceptionThrown') { loi++; const x = d.params.exceptionDetails; console.log('LỖI TRANG', x.url, x.lineNumber, (x.exception && x.exception.description || x.text).slice(0, 300)); }
      if (d.method === 'Runtime.consoleAPICalled' && /error|warning/.test(d.params.type)) console.log(d.params.type, d.params.args.map(a => a.value || a.description).join(' ').slice(0, 600));
      if (cho.has(d.id)) { cho.get(d.id)(d.result || d.error); cho.delete(d.id); } };
    const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(s.slice(0, 120) + ' → ' + (r.exceptionDetails.exception || {}).description); return r.result && r.result.value; };
    const anh = async (n, clip) => fs.writeFileSync(path.join(OUT, n + '.jpg'), Buffer.from((await cmd('Page.captureScreenshot', { format: 'jpeg', quality: 88, ...(clip ? { clip } : {}) })).data, 'base64'));
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: "try{localStorage.setItem('lpGuide',JSON.stringify({off:1}))}catch(e){}" });
    for (const [w, h] of [[390, 844], [360, 640], [412, 915]]) {
      await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true });
      await cmd('Page.navigate', { url: B + 'sanh3d/index.html?stay&fps' + THEM }); for (let i = 0; i < 80 && !await js(`document.body.classList.contains('baked')&&document.getElementById('loader').style.display==='none'`).catch(() => 0); i++) await nghi(150); await nghi(2300);
      await anh('sanh-' + w); console.log('[' + w + '×' + h + ']', (await js(`document.getElementById('fps').textContent`)).replace(/\n/g, ' | '));
      if (w === 390) { await anh('can-ban', { x: 60, y: 300, width: 270, height: 270, scale: 3 });
        console.log('card hình:', await js(`(()=>{const g=document.createElement('canvas').getContext('webgl'),e=g.getExtension('WEBGL_debug_renderer_info');return g.getParameter(e.UNMASKED_RENDERER_WEBGL)})()`)); }
      const r = await js(`(async()=>{const s=await (await fetch('/tools/audit-ui.js')).text();const v=await (0,eval)(s);return typeof v==='string'?v:JSON.stringify(v)})()`); console.log('  audit: ' + String(r).replace(/\n/g, ' | ').slice(0, 500));
      if (w === 390) { await js(`SANH3D.hover('poker')`); await nghi(1300); await anh('cham-sang'); console.log('  đang chạm:', (await js(`document.getElementById('fps').textContent`)).replace(/\n/g, ' | ')); await js(`SANH3D.hover(null)`); }
      if (w === 390) { await js(`SANH3D.enter('poker')`); for (const t of [500, 450, 450]) { await nghi(t); await anh('bay-' + t + '-' + Date.now() % 1e5); } }
    }
    ws.close();
  } catch (e) { console.log('LỖI', e.message); loi++; } finally { sv.close(); ch.kill(); await nghi(500); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); } catch (e) {} }
  process.exit(loi ? 1 : 0);
})();
