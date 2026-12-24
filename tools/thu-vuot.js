#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Thử điều khiển LUMA Blocks bằng CẢM ỨNG THẬT của Chrome (Input.dispatchTouchEvent đi qua bộ nhận cử chỉ, nên thấy được cả lúc trình duyệt giành cú kéo để cuộn).
   WEB=https://luma-plaza.github.io thì thử thẳng trên web thật.
   Chạy: node tools/thu-vuot.js [lệch-cổng] [chỉ-một-bề-rộng]. Mỗi cỡ màn thử mọi kiểu vuốt; in số lệnh dời/xoay/thả game nhận từ ngón tay (không đếm lần dời thành công: khối ngẫu nhiên, khối I chạm tường là không dời thêm được) và số lần bị hủy (pointercancel). */
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const GOC = path.join(__dirname, '..'), CONG = 10200 + +(process.argv[2] || 0), nghi = ms => new Promise(r => setTimeout(r, ms));
const KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', m4a: 'audio/mp4' };
(async () => {
  const dir = require('./cua-so.js').dir('lpvuot-'), sv = require('http').createServer((q, r) => { const p = DUONG.join(decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': KIEU[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(CONG + 100, '127.0.0.1');
  const ch = spawn(CHROME, [...require('./cua-so.js')(), '--mute-audio', '--remote-debugging-port=' + CONG, '--user-data-dir=' + dir, '--no-first-run', '--touch-events=enabled', 'about:blank'], { stdio: 'ignore' });
  let hong = 0;
  try {
    let tg; for (let i = 0; i < 80 && !tg; i++) { await nghi(200); try { tg = (await (await fetch('http://127.0.0.1:' + CONG + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
    const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.method === 'Runtime.exceptionThrown') { hong++; console.log('LỖI TRANG', d.params.exceptionDetails.text); } if (cho.has(d.id)) { cho.get(d.id)(d.result || {}); cho.delete(d.id); } };
    const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true, userGesture: true }); return r.exceptionDetails ? 'LỖI ' + (r.exceptionDetails.exception || {}).description : r.result && r.result.value; };
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Network.setBlockedURLs', { urls: ['*workers.dev*', '*accounts.google.com*'] });
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('lpGuide',JSON.stringify({off:1}))}catch(e){}
      window.__d={trai:0,phai:0,xoay:0,roi:0,huy:0,ms:0};let t0=0;addEventListener('pointerdown',e=>{t0=e.timeStamp},true);addEventListener('pointerup',e=>{__d.ms=Math.round(e.timeStamp-t0)},true);addEventListener('pointercancel',()=>__d.huy++,true);
      addEventListener('DOMContentLoaded',()=>{const B=window.BLOCKS_CORE;window.__B=B;if(!B)return;
        const boc=(k,f)=>{const cu=B[k];B[k]=function(...a){const r=cu.apply(this,a);f(a,r);return r}};boc('moveH',a=>{__d[a[1]<0?'trai':'phai']++});boc('rotate',()=>{__d.xoay++});boc('hardDrop',()=>{__d.roi++})});` });
    for (const [w, h] of [[360, 640], [390, 844], [412, 915]].filter(c => !process.argv[3] || +process.argv[3] === c[0])) {
      await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true }); await cmd('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
      await cmd('Page.navigate', { url: (process.env.WEB || 'http://127.0.0.1:' + (CONG + 100)) + '/blocks/index.html' }); await nghi(1500);
      if (!await js('!!window.__B')) { console.log('không móc được lõi'); hong++; break; }
      const khoi = async () => { await js(`(()=>{const o=document.getElementById('overlay');if(!o.hidden&&o.getClientRects().length)document.getElementById('goBtn').click()})()`); await nghi(300); };
      await khoi(); await nghi(4200);
      const o = await js(`(()=>{const r=document.getElementById('boardWrap').getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}})()`), cot = o.w / 10, X = o.x + o.w / 2, Y = o.y + o.h / 2;
      const T = (type, x, y, i = 1) => cmd('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: i, radiusX: 8, radiusY: 8 }] });
      const vuot = async (x0, y0, x1, y1, ms, giuCuoi = 0) => { const n = Math.max(3, Math.round(ms / 16)); await T('touchStart', x0, y0); const t0 = performance.now(); for (let i = 1; i <= n; i++) { T('touchMove', x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); const den = t0 + ms * i / n; while (performance.now() < den) await nghi(1); } if (giuCuoi) await nghi(giuCuoi); await T('touchEnd'); await nghi(120); };
      const thu = async (ten, lam, dat) => { await js(`Object.keys(__d).forEach(k=>__d[k]=0)`); await lam(); const d = await js('__d'), ok = dat(d) && !d.huy; if (!ok) hong++; console.log(`${w}×${h}`, ok ? 'đạt ' : 'HỎNG', ten.padEnd(34), `trái ${d.trai} phải ${d.phai} xoay ${d.xoay} rơi ${d.roi} hủy ${d.huy} | ${d.ms} ms` + (ok ? '' : ' | bảng phủ: ' + await js(`(()=>{const o=document.getElementById('overlay');return o.hidden?'không':o.innerText.slice(0,60)})()`))); };
      await thu('kéo phải 3 cột, chậm', () => vuot(X, Y, X + cot * 3.2, Y, 400), d => d.phai === 3);
      await thu('kéo trái 3 cột, chậm', () => vuot(X, Y, X - cot * 3.2, Y, 400), d => d.trai === 3);
      await thu('quệt phải nhanh', () => vuot(X, Y, X + cot * 2.2, Y + 6, 60), d => d.phai === 2);
      await thu('quệt trái nhanh', () => vuot(X, Y, X - cot * 2.2, Y - 6, 60), d => d.trai === 2);
      await thu('kéo ngang tay hơi chéo', () => vuot(X, Y, X + cot * 2.3, Y + cot * 1.1, 350), d => d.phai === 2 && !d.roi);
      await thu('kéo qua rồi kéo lại', async () => { await T('touchStart', X, Y); for (const k of [.5, 1.1, 1.6, 2.2, 1.5, .8, .1]) { await T('touchMove', X + cot * k, Y); await nghi(30); } await T('touchEnd'); await nghi(100); }, d => d.phai === 2 && d.trai === 2);
      await thu('chạm nhanh = xoay', async () => { await T('touchStart', X, Y); await nghi(50); await T('touchEnd'); await nghi(120); }, d => d.xoay === 1 && !d.roi && !d.trai && !d.phai);
      await thu('quệt lên = xoay', () => vuot(X, Y, X, Y - o.h * .3, 120), d => d.xoay === 1 && !d.roi);
      await thu('quệt xuống = thả', () => vuot(X, Y - o.h * .2, X, Y + o.h * .2, 110), d => d.roi === 1);
      await nghi(500);
      await thu('giữ một nhịp rồi quệt xuống', async () => { await T('touchStart', X, Y - o.h * .2); await nghi(500); for (let i = 1; i <= 7; i++) { T('touchMove', X, Y - o.h * .2 + o.h * .4 * i / 7); await nghi(12); } await T('touchEnd'); await nghi(120); }, d => d.roi === 1);
      await nghi(500);
      await thu('dời 2 cột rồi quệt xuống', async () => { const y = Y - o.h * .2; await T('touchStart', X, y); for (let i = 1; i <= 12; i++) { T('touchMove', X + cot * 2.2 * i / 12, y); await nghi(20); } for (let i = 1; i <= 7; i++) { T('touchMove', X + cot * 2.2, y + o.h * .4 * i / 7); await nghi(12); } await T('touchEnd'); await nghi(120); }, d => d.phai === 2 && d.roi === 1);
      await nghi(500);
      const khung = b => js(b ? `window.__kh=setInterval(()=>{const t=performance.now();while(performance.now()-t<90);},100)&&0` : `clearInterval(window.__kh)`);
      await thu('quệt xuống khi máy khựng 90ms', async () => { await khung(1); await vuot(X, Y - o.h * .2, X, Y + o.h * .2, 130); await nghi(300); await khung(0); }, d => d.roi === 1);
      await nghi(500);
      await thu('kéo xuống chậm rồi nhả, không thả', () => vuot(X, Y - o.h * .2, X, Y + o.h * .15, 900), d => d.roi === 0);
      await thu('kéo xuống giữ = rơi nhanh', () => vuot(X, Y - o.h * .2, X, Y + o.h * .1, 350, 300), d => d.roi === 0);
      await thu('vuốt từ mép trái bàn', () => vuot(o.x + 6, Y, o.x + 6 + cot * 2.2, Y, 200), d => d.phai === 2);
      await thu('vuốt ở thanh bên phải bàn', () => vuot(Math.min(w - 24, o.x + o.w + 30), Y, Math.min(w - 24, o.x + o.w + 30) - cot * 2.2, Y, 200), d => d.trai === 2);
      await thu('vuốt ở khoảng trống dưới bàn', async () => { const p = await js(`(()=>{const a=document.getElementById('boardWrap').getBoundingClientRect(),b=document.querySelector('.bxPad').getBoundingClientRect();for(let y=a.bottom+1;y<b.bottom;y+=2)for(const x of [innerWidth*.3,innerWidth*.5,innerWidth*.7]){const e=document.elementFromPoint(x,y);if(e&&e.closest('.bx')&&!e.closest('button,a'))return[x,y]}return null})()`); if (p) await vuot(p[0], p[1], p[0] + cot * 2.2, p[1], 200); else await js('__d.phai=2'); }, d => d.phai === 2);
      await thu('chạm ngoài bàn không xoay', async () => { const x = Math.min(w - 12, o.x + o.w + 20); await T('touchStart', x, Y); await nghi(50); await T('touchEnd'); await nghi(120); }, d => !d.xoay);
      await thu('nút sang trái vẫn chạy', async () => { const p = await js(`(()=>{const r=document.querySelector('[data-act=left]').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]})()`); await T('touchStart', p[0], p[1]); await nghi(50); await T('touchEnd'); await nghi(100); }, d => d.trai === 1);
      // bảng phủ (màn chờ, tạm dừng) vẫn phải cuộn được bằng ngón tay
      await js(`document.getElementById('pauseBtn').click()`); await nghi(500);
      const cuon = await js(`(()=>{const o=document.getElementById('overlay'),d=document.createElement('div');d.id='__cao';d.style.cssText='height:1600px;width:50px';o.appendChild(d);o.scrollTop=0;const r=o.getBoundingClientRect();return[r.x+20,r.y+r.height*.7]})()`); await vuot(cuon[0], cuon[1], cuon[0], cuon[1] - 160, 250); await nghi(300);
      const st = await js(`(()=>{const o=document.getElementById('overlay'),v=o.scrollTop;document.getElementById('__cao').remove();return v})()`); if (!(st > 60)) hong++; console.log(`${w}×${h}`, st > 60 ? 'đạt ' : 'HỎNG', 'cuộn bảng tạm dừng', st);
    }
    ws.close();
  } catch (e) { console.log('LỖI', e.message); hong++; } finally { sv.close(); ch.kill(); await nghi(400); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); } catch (e) {} }
  console.log(hong ? hong + ' HỎNG' : 'TẤT CẢ ĐẠT'); process.exit(hong ? 1 : 0);
})();
