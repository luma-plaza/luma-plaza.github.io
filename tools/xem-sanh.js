#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Chụp và đo Sảnh 3D bằng Chrome ẩn, có chuyển động.
   Chạy: node tools/xem-sanh.js <thư-mục-ảnh> [tham-số-url, ví dụ phong=cu, hoặc nhe] [lệch-cổng, để chạy song song]. Chụp 3 cỡ, cận bốn vùng, cảnh lúc chạm và lúc bay, in số lệnh vẽ, lỗi trang và audit-ui. */
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const OUT = process.argv[2] || '.', THEM = process.argv[3] ? '&' + process.argv[3] : '', CONG = 9621 + (+process.argv[4] || 0), B = 'http://127.0.0.1:' + (CONG + 100) + '/', nghi = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const GOC = path.join(__dirname, '..'), dir = require('./cua-so.js').dir('lpsanh-'), KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', woff2: 'font/woff2', glb: 'model/gltf-binary', m4a: 'audio/mp4' };
  const sv = require('http').createServer((q, r) => { const p = DUONG.join(decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': KIEU[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(CONG + 100, '127.0.0.1');
  const ch = spawn(CHROME, [...require('./cua-so.js')(), '--mute-audio', '--remote-debugging-port=' + CONG, '--user-data-dir=' + dir, '--no-first-run', '--touch-events=enabled', '--enable-unsafe-swiftshader', 'about:blank'], { stdio: 'ignore' });
  let loi = 0; const thay = new Set();
  try {
    let tg; for (let i = 0; i < 50 && !tg; i++) { await nghi(200); try { tg = (await (await fetch('http://127.0.0.1:' + CONG + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
    const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
    ws.onmessage = m => { const d = JSON.parse(m.data);
      if (d.method === 'Runtime.exceptionThrown') { loi++; const x = d.params.exceptionDetails; console.log('LỖI TRANG', x.url, x.lineNumber, (x.exception && x.exception.description || x.text).slice(0, 300)); }
      if (d.method === 'Runtime.consoleAPICalled' && /error|warning/.test(d.params.type)) { const t = d.params.type + ' ' + d.params.args.map(a => a.value || a.description).join(' ').slice(0, 600); if (!thay.has(t)) { thay.add(t); console.log(t); } }
      if (cho.has(d.id)) { cho.get(d.id)(d.result || d.error); cho.delete(d.id); } };
    const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(s.slice(0, 120) + ' → ' + (r.exceptionDetails.exception || {}).description); return r.result && r.result.value; };
    const anh = async (n, clip) => fs.writeFileSync(path.join(OUT, n + '.jpg'), Buffer.from((await cmd('Page.captureScreenshot', { format: 'jpeg', quality: 88, ...(clip ? { clip } : {}) })).data, 'base64'));
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: "try{localStorage.setItem('lpGuide',JSON.stringify({off:1}))}catch(e){}" });
    if (process.argv[3] === 'nuong') {                      // tính sẵn ảnh phản chiếu môi trường → sanh3d/room/env.png (rồi nén webp không mất dữ liệu)
      await cmd('Page.navigate', { url: B + 'sanh3d/index.html?phong=cu' }); await nghi(2500);
      const u = await js(`(async()=>{const T=await import('three'),m=await import('/sanh3d/phong.js?nuong');return m.xuatMoiTruong(new T.WebGLRenderer())})()`); fs.writeFileSync(DUONG.join('sanh3d/room/env.png'), Buffer.from(u.split(',')[1], 'base64')); console.log('đã tính env.png');
    } else for (const [w, h] of (process.env.CO ? process.env.CO.split(',').map(c => c.split('x').map(Number)) : [[390, 844], [360, 640], [412, 915]])) {
      await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true });
      await cmd('Page.navigate', { url: B + 'sanh3d/index.html?stay&fps' + THEM }); for (let i = 0; i < 80 && !await js(`document.body.classList.contains('baked')&&document.getElementById('loader').style.display==='none'`).catch(() => 0); i++) await nghi(150); await nghi(2300);
      await anh('sanh-' + w); console.log('[' + w + '×' + h + ']', (await js(`document.getElementById('fps').textContent`)).replace(/\n/g, ' | '));
      if (w === 390) { for (const [n, x, y, cw, ch] of [['can-tren', 20, 100, 350, 260], ['can-giua', 0, 230, 390, 290], ['can-duoi', 0, 460, 390, 290]]) await anh(n, { x, y, width: cw, height: ch, scale: 2 });
        console.log('card hình:', await js(`(()=>{const g=document.createElement('canvas').getContext('webgl'),e=g.getExtension('WEBGL_debug_renderer_info');return g.getParameter(e.UNMASKED_RENDERER_WEBGL)})()`)); }
      const r = await js(`(async()=>{const s=await (await fetch('/tools/audit-ui.js')).text();const v=await (0,eval)(s);return typeof v==='string'?v:JSON.stringify(v)})()`); console.log('  audit: ' + String(r).replace(/\n/g, ' | ').slice(0, 500));
      if (w === 390) { await js(`SANH3D.hover('pho')`); await nghi(1300); await anh('cham-sang'); console.log('  đang chạm:', (await js(`document.getElementById('fps').textContent`)).replace(/\n/g, ' | ')); await js(`SANH3D.hover(null)`); }
      { const sai = await js(`(async()=>{const cv=document.getElementById('cv'),r=[];for(const s of SANH3D.STATIONS){const t=document.querySelector('.tag[data-st="'+s.id+'"] .gem').getBoundingClientRect(),q=SANH3D.screen(s.id);for(const [n,x,y] of [...(t.width?[['nhãn',t.x+t.width/2,t.y+t.height/2]]:[]),['vật',q[0],q[1]]]){cv.dispatchEvent(new PointerEvent('pointermove',{clientX:x,clientY:y,pointerType:'mouse',bubbles:true}));if(SANH3D.hl!==s.id)r.push(n+' '+s.id+'→'+SANH3D.hl)}}SANH3D.hover(null);return r.join(', ')})()`); console.log('  chạm: ' + (sai ? 'SAI ' + sai : 'đúng cả ' + await js('SANH3D.STATIONS.length') + ' khu')); if (/nhãn/.test(sai)) loi++; }
      if (w === 390) { await js(`SANH3D.enter('${process.argv[5]||'pho'}')`); for (const t of [500, 450, 450]) { await nghi(t); await anh('bay-' + t + '-' + Date.now() % 1e5); } }
    }
    ws.close();
  } catch (e) { console.log('LỖI', e.message); loi++; } finally { sv.close(); ch.kill(); await nghi(500); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); } catch (e) {} }
  process.exit(loi ? 1 : 0);
})();
