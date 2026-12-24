#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Đợt C: chụp màn hết ván của Blocks, Swim, Bonbon có dòng gợi ý sang game còn Vàng, chạy audit-ui, bấm thử; đo giờ cảnh bay Sảnh 3D lần đầu và lần sau.
   Chạy: node tools/xem-goiy.js <thư-mục-ảnh> [bề rộng: 360|390|412 | bay] [lệch-cổng] */
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const GOC = path.join(__dirname, '..'), OUT = process.argv[2], RONG = process.argv[3] || '390', CONG = 10400 + +(process.argv[4] || 0), CAO = { 360: 640, 390: 844, 412: 915 }, nghi = ms => new Promise(r => setTimeout(r, ms));
const KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', m4a: 'audio/mp4' };
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const dir = require('./cua-so.js').dir('lpgoiy-'), sv = require('http').createServer((q, r) => { const p = DUONG.join(decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': KIEU[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(CONG + 100, '127.0.0.1');
  const ch = spawn(CHROME, [...require('./cua-so.js')(), '--mute-audio', '--remote-debugging-port=' + CONG, '--user-data-dir=' + dir, '--no-first-run', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  let hong = 0; const bao = (ok, ...x) => { if (!ok) hong++; console.log(ok ? 'đạt ' : 'HỎNG', ...x); };
  try {
    let tg; for (let i = 0; i < 80 && !tg; i++) { await nghi(200); try { tg = (await (await fetch('http://127.0.0.1:' + CONG + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
    const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.method === 'Runtime.exceptionThrown') bao(false, 'LỖI TRANG', d.params.exceptionDetails.text, (d.params.exceptionDetails.exception || {}).description); if (cho.has(d.id)) { cho.get(d.id)(d.result || {}); cho.delete(d.id); } };
    const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true, userGesture: true }); return r.exceptionDetails ? 'LỖI ' + (r.exceptionDetails.exception || {}).description : r.result && r.result.value; };
    const doi = async (s, ms) => { for (const e = Date.now() + ms; Date.now() < e; await nghi(60)) if (await js(s) === true) return true; return false; };
    const B = 'http://127.0.0.1:' + (CONG + 100) + '/', w = CAO[RONG] ? +RONG : 390, mo = async u => { await cmd('Page.navigate', { url: B + u }); await nghi(1600); };
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Network.setBlockedURLs', { urls: ['*workers.dev*', '*accounts.google.com*'] });
    await cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] }); await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: CAO[w], deviceScaleFactor: 2, mobile: true });
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('lpGuide',JSON.stringify({off:1}))}catch(e){}` });
    await mo('privacy.html');
    if (RONG === 'bay') {
      for (const lan of ['lần đầu', 'lần sau']) {
        await mo('sanh3d/index.html?motion'); await doi(`!!window.SANH3D&&SANH3D.mode==='idle'&&document.getElementById('loader').style.display==='none'`, 9000); await nghi(800);
        const vao = await js(`new Promise(r=>{const t=performance.now(),g=LumaScene.go;LumaScene.go=function(u){LumaScene.go=g;r(Math.round(performance.now()-t));setTimeout(()=>g.call(LumaScene,u),0)};SANH3D.enter('blocks')})`);
        await doi(`/blocks/.test(location.pathname)&&!LumaScene.busy`, 9000); await nghi(300); await js(`LumaScene.go('../index.html')`);
        await doi(`/sanh3d/.test(location.pathname)&&!!window.SANH3D&&SANH3D.mode==='out'&&!LumaScene.busy`, 12000);
        const ra = await js(`new Promise(r=>{const t=performance.now(),i=setInterval(()=>{if(SANH3D.mode==='idle'||performance.now()-t>6000){clearInterval(i);r(Math.round(performance.now()-t))}},10)})`);
        bao(lan === 'lần đầu' ? vao > 1600 && ra > 1000 : vao > 700 && vao < 1150 && ra < 1250, 'bay', lan, '| bấm → bắt đầu phủ', vao, 'ms | mở màn xong → đứng yên', ra, 'ms');
      }
    } else {
      const luu = o => js(`(()=>{const n=new Date().toLocaleDateString('sv-SE'),o=${JSON.stringify(o)};for(const k in o){const c=JSON.parse(localStorage.getItem(k)||'{}');c.day=n;c.goldToday=o[k];localStorage.setItem(k,JSON.stringify(c))}})()`);
      const HET = {
        blocks: async () => { await js(`document.getElementById('goBtn').click()`); await nghi(4000); for (let i = 0; i < 90 && await js(`document.getElementById('overlay').hidden`); i++) { await js(`dispatchEvent(new KeyboardEvent('keydown',{code:'Space',key:' '}));dispatchEvent(new KeyboardEvent('keyup',{code:'Space',key:' '}))`); await nghi(70); } },
        swim: async () => { await js(`document.getElementById('goBtn').click()`); await nghi(1200); await js('LUMA_SWIM.over()'); },
        bonbon: async () => { await js(`BONBON_DEBUG.start(0)`); await nghi(900); await js(`(()=>{const D=BONBON_DEBUG,h=D.M.hint(D.g);D.g.moves=1;D.g.left=1;D.g.undoLeft=0;D.tryMove(h.a,h.b)})()`); },
        slice: async () => { await js(`SLICE.vao();SLICE.g.tim=1;SLICE.g.diem=1234;0`); await doi(`SLICE.mode==='het'`, 14000); }
      };
      for (const [g, sang] of [['blocks', 'swim'], ['swim', 'bonbon'], ['bonbon', 'slice'], ['slice', 'roe']]) {
        await mo(g + '/index.html'); await HET[g](); const co = await doi(`(e=>!!e&&e.getClientRects().length>0)(document.querySelector('.goiY'))`, 9000); await nghi(1800);
        const d = await js(`(b=>{if(!b)return null;const r=b.getBoundingClientRect(),p=b.closest('#overlay,#ovl'),i=b.querySelector('img');return{den:b.dataset.goiy,cao:Math.round(r.height),rong:Math.round(r.width),trong:r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth,cuon:p.scrollHeight-p.clientHeight,anh:i.naturalWidth>0,nhan:b.getAttribute('aria-label'),tip:!!(window.LpTip&&LpTip.tim(b))}})(document.querySelector('.goiY'))`);
        bao(co && d && d.den === sang && d.cao >= 44 && d.trong && d.anh, w, g, JSON.stringify(d));
        const r = await cmd('Page.captureScreenshot', { format: 'jpeg', quality: 85 }); fs.writeFileSync(path.join(OUT, g + '-' + w + '.jpg'), Buffer.from(r.data, 'base64'));
        const bo = await js(`(()=>{const o=document.querySelector('#overlay,#ovl'),r=o.getBoundingClientRect(),c=[...o.querySelectorAll('p,button,h2')].map(e=>e.getBoundingClientRect()).filter(r=>r.height),cs=getComputedStyle(document.querySelector('.goiY'));return{hoTren:Math.round(Math.min(...c.map(a=>a.top))-r.top),hoDuoi:Math.round(r.bottom-Math.max(...c.map(a=>a.bottom))),nen:cs.backgroundImage+cs.backgroundColor}})()`); bao(bo.hoTren >= 6 && bo.hoDuoi >= 0 && bo.nen === 'nonergba(0, 0, 0, 0)', w, g, 'hở trên/dưới, nền', JSON.stringify(bo));
        console.log('   audit:', String(await js(`(async()=>{const v=await (0,eval)(await (await fetch('/tools/audit-ui.js')).text());return typeof v==='string'?v:JSON.stringify(v)})()`)).slice(0, 300));
        await js(`document.querySelector('.goiY').click()`); bao(await doi(`/\\/${sang}\\//.test(location.pathname)&&!!window.LumaScene&&!LumaScene.busy`, 9000), w, g, '→', sang, 'đi thẳng, không hỏi');
      }
      await luu({ lpRoeState: 100, lpBlocksState: 100, lpSwimState: 100, lpBonbonState: 10 }); await js(`localStorage.setItem('lpSliceState',JSON.stringify({v:2,hoc:1,vang:{d:new Date().toLocaleDateString('sv-SE'),n:100}}))`); await mo('swim/index.html');
      const c = await js(`JSON.stringify([LumaGoiY.chon('blocks'),LumaGoiY.chon('swim'),LumaGoiY.chon('bonbon'),LumaGoiY.html('bonbon')])`); bao(c === '[{"id":"bonbon","con":90},{"id":"bonbon","con":90},null,""]', 'chọn game còn Vàng', c);
    }
    ws.close();
  } catch (e) { bao(false, e.stack); } finally { sv.close(); ch.kill(); await nghi(400); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); } catch (e) {} }
  process.exit(hong ? 1 : 0);
})();
