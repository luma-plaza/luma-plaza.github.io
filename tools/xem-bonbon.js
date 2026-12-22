#!/usr/bin/env node
/* Xem và đo hiệu ứng Bonbon bằng Chrome ẩn, luôn có chuyển động (?fx=1), trên bàn thử ?mau=1.
   Chạy: node tools/xem-bonbon.js <thư-mục-ảnh> [thư-mục-bản-cũ-để-so]
   phim: đồng hồ giả, chụp từng khung → <tên>.jpg (dải khung hình) · co: 3 cỡ máy + audit-ui · choi: vuốt cảm ứng thật, tự chơi, so bàn vẽ với luật · nhip: khung/giây khi CPU chậm 4 lần */
const { spawn, spawnSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const OUT = path.resolve(process.argv[2] || '.'), CU = process.argv[3] && process.argv[3] !== '-' ? path.resolve(process.argv[3]) : '', PHAN = process.argv[4];
const PHIM = { ghep: null, no: [[1, 1], [2, 1], 'b', ''], 'no-xe': [[1, 1], [2, 1]], 'no-no': [[5, 1], [6, 1]], 'xe-xe': [[5, 4], [6, 4]], 'cau-vong': [[1, 4], [2, 4]], 'cv-no': [[1, 6], [2, 6]], 'cv-cv': [[5, 6], [6, 6]] };
const nghi = ms => new Promise(r => setTimeout(r, ms));
const chay = p => new Promise(r => { const c = spawn(process.execPath, [__filename, OUT, CU || '-', p], { stdio: 'inherit' }); c.on('exit', r); });
if (!PHAN) (async () => {                                          // nhịp đo riêng sau cùng để không bị các phần kia làm chậm
  fs.mkdirSync(OUT, { recursive: true });
  const a = await Promise.all(['phim1', 'phim2', 'co', 'choi'].map(chay)), b = await chay('nhip'); process.exit([...a, b].some(Boolean) ? 1 : 0);
})();
else (async () => {
  const CONG = 18610 + ['phim1', 'phim2', 'co', 'choi', 'nhip'].indexOf(PHAN), B = 'http://127.0.0.1:' + (CONG + 100) + '/', GOC = path.join(__dirname, '..'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bbxem-'));
  const KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', m4a: 'audio/mp4', woff2: 'font/woff2', svg: 'image/svg+xml' };
  const sv = require('http').createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]), g = GOC; if (u.startsWith('/cu/')) { g = CU; u = u.slice(3); } const p = path.join(g, u); if (!g || !p.startsWith(g) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': KIEU[p.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(p).pipe(r); }).listen(CONG + 100, '127.0.0.1');
  const ch = spawn(CHROME, [...require('./cua-so.js')(), '--remote-debugging-port=' + CONG, '--user-data-dir=' + dir, '--no-first-run', '--touch-events=enabled', '--autoplay-policy=no-user-gesture-required', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
  let loi = 0; const sai = t => { loi++; console.log('HỎNG', PHAN, t); };
  try {
    let tg; for (let i = 0; i < 120 && !tg; i++) { await nghi(200); try { tg = (await (await fetch('http://127.0.0.1:' + CONG + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
    const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.method === 'Runtime.exceptionThrown') { const x = d.params.exceptionDetails; sai('lỗi trang ' + x.url + ':' + x.lineNumber + ' ' + ((x.exception || {}).description || x.text).slice(0, 300)); } if (cho.has(d.id)) { cho.get(d.id)(d.result || {}); cho.delete(d.id); } };
    const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(s.slice(0, 90) + ' → ' + ((r.exceptionDetails.exception || {}).description || '').slice(0, 300)); return r.result.value; };
    const anh = async (f, clip) => fs.writeFileSync(f, Buffer.from((await cmd('Page.captureScreenshot', { format: 'jpeg', quality: 86, clip })).data, 'base64'));
    const mo = async (u, w = 390, h = 844, dsf = 1) => { await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dsf, mobile: true }); await cmd('Page.navigate', { url: B + u }); for (let i = 0; i < 50; i++) { await nghi(100); try { if (await js('!!(window.BONBON_DEBUG&&document.readyState==="complete")')) break; } catch (e) {} } await nghi(500); };
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('lpGuide',JSON.stringify({off:1}));localStorage.setItem('lpPrefs',JSON.stringify({gfx:2}))}catch(e){}` + (PHAN.startsWith('phim') ? `;(()=>{let T=1000,q=[];performance.now=()=>T;window.requestAnimationFrame=f=>{q.push(f);return q.length};window.__buoc=ms=>{for(let i=0;i<ms/8;i++){T+=8;const a=q;q=[];a.forEach(f=>f(T))}}})()` : '') });
    const SEED = `(()=>{let s=7;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647}})();BONBON_DEBUG.startTrial();`;
    if (PHAN.startsWith('phim')) for (const [ten, m] of Object.entries(PHIM).filter((_, i) => i % 2 === +PHAN[4] - 1)) {
      await mo('bonbon/index.html?mau=1&fx=1'); await js(SEED + '__buoc(600)');
      if (ten === 'no') await js(`(()=>{const D=BONBON_DEBUG,g=D.g;for(const[x,y,c]of[[1,3,0],[2,3,0],[3,3,1],[4,3,0]])g.cells[y][x]={k:'p',c,s:'',i:0};g.cells[3][2].s='b';D.sync()})()`);
      const nuoc = ten === 'ghep' ? 'const h=D.M.hint({...D.g,cells:D.g.cells.map(r=>r.map(c=>c&&c.s?{k:"box",hp:1}:c))});D.tryMove(h.a,h.b)' : ten === 'no' ? 'D.tryMove([3,3],[4,3])' : `D.tryMove(${JSON.stringify(m[0])},${JSON.stringify(m[1])})`;
      await js(`(()=>{const D=BONBON_DEBUG;${nuoc}})()`);
      const o = JSON.parse(await js(`(()=>{const r=document.getElementById('board').getBoundingClientRect();return JSON.stringify([r.left,r.top,r.width,r.height])})()`)), n = 15, buoc = ten.includes('-') || ten === 'cau-vong' ? 72 : 48, d = path.join(OUT, '_' + ten); fs.mkdirSync(d, { recursive: true });
      for (let i = 0; i < n; i++) { await js(`__buoc(${buoc})`); await anh(path.join(d, String(i).padStart(2, '0') + '.jpg'), { x: 0, y: o[1] - 40, width: 390, height: o[3] + 60, scale: .8 }); }
      spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', path.join(d, '%02d.jpg'), '-vf', 'tile=5x3:padding=4', '-frames:v', '1', path.join(OUT, ten + '.jpg')]); fs.rmSync(d, { recursive: true }); console.log('phim', ten, 'mỗi khung cách', buoc, 'ms');
    }
    if (PHAN === 'co') for (const [w, h] of [[360, 640], [390, 844], [412, 915]]) {
      await mo('bonbon/index.html?mau=1&fx=1', w, h, 2); const audit = async t => console.log(w + 'x' + h, t + ':', String(await js(`(async()=>{const v=await (0,eval)(await (await fetch('/tools/audit-ui.js')).text());return typeof v==='string'?v:JSON.stringify(v)})()`)).slice(0, 400));
      await audit('bàn'); await anh(path.join(OUT, 'co-' + w + '.jpg')); await js('BONBON_DEBUG.tryMove([1,1],[2,1])'); await nghi(620); await anh(path.join(OUT, 'co-no-' + w + '.jpg')); await nghi(3500); await audit('sau nổ');
    }
    if (PHAN === 'choi') {
      await mo('bonbon/index.html?mau=1&fx=1'); const tam = async (x, y) => JSON.parse(await js(`(()=>{const r=document.getElementById('board').getBoundingClientRect(),g=BONBON_DEBUG.g;return JSON.stringify([r.left+(${x}+.5)*r.width/g.W,r.top+(${y}+.5)*r.height/g.H,r.width/g.W])})()`));
      const cham = (type, x, y) => cmd('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
      const vuot = async (a, b, xa = 1) => { const [x, y, c] = await tam(a[0], a[1]), dx = b[0] - a[0], dy = b[1] - a[1]; await cham('touchStart', x, y); for (let i = 1; i <= 4; i++) { await cham('touchMove', x + dx * c * .5 * xa * i / 4, y + dy * c * .5 * xa * i / 4); await nghi(12); } await cham('touchEnd'); };
      const yen = async () => { for (let i = 0; i < 150; i++) { if (!(await js('BONBON_DEBUG.busy'))) return; await nghi(60); } sai('bàn kẹt, không trở lại yên'); };
      const luot = () => js('BONBON_DEBUG.g.movesUsed');
      await vuot([0, 0], [1, 0], .3); await nghi(500); if (await luot()) sai('kéo ngắn mà vẫn đi'); 
      await vuot([1, 1], [2, 1]); await nghi(250); if (await luot() !== 1) sai('vuốt không đi'); console.log('tiếng thật nạp xong:', await js('BonbonSound.ready'), 'lệch', await js('BonbonSound.shift'));
      await yen(); await js(`(()=>{const g=BONBON_DEBUG.g;for(let y=0;y<8;y++)for(let x=0;x<8;x++)g.cells[y][x]={k:'p',c:(x*2+y)%5,s:'',i:0};[0,0,1,0,2,2,3,2].forEach((c,x)=>g.cells[7][x].c=c);BONBON_DEBUG.sync()})()`);
      const n0 = await luot(); await vuot([2, 7], [3, 7]); await nghi(60); await vuot([6, 7], [7, 7]); await yen(); await nghi(100); await yen(); if (await luot() - n0 !== 2) sai('vuốt trước không đi tiếp: ' + (await luot() - n0)); else console.log('vuốt trước: nước hai tự đi khi bàn yên');
      await mo('bonbon/index.html?mau=1&fx=1'); let tong = 0, dem = 0;
      const kq = JSON.parse(await js(`(async()=>{const D=BONBON_DEBUG,ng=ms=>new Promise(r=>setTimeout(r,ms));let ok=0,lech=0,ms=0,tre=0;const t00=performance.now();
        while(performance.now()-t00<24000&&!D.g.over){const h=D.M.hint(D.g);if(!h)break;const t=performance.now();D.tryMove(h.a,h.b);
          if(ok%3===1){await ng(150);const h2=D.M.hint(D.g);if(h2&&D.busy){D.tryMove(h2.a,h2.b);if(D.buffered)tre++}}
          while(D.busy){await ng(16);if(performance.now()-t>15000){lech=-99;break}}ms+=performance.now()-t;ok++;}
        await ng(1500);return JSON.stringify({ok,lech,tre,tb:Math.round(ms/ok),con:D.J.stats,over:D.g.over,vang:localStorage.getItem('lpSharedWallet')})})()`));
      console.log('tự chơi:', JSON.stringify(kq)); if (kq.lech < 0) sai('kẹt'); if (!kq.tre) sai('vuốt trước không được nhớ'); if (kq.con.shards + kq.con.bits + kq.con.evs) sai('hạt còn sót');
      // màn thật, có vật cản: chơi tới hết rồi xem kết quả
      await mo('bonbon/index.html?fx=1'); await js('BONBON_DEBUG.start(5)'); await nghi(300); await anh(path.join(OUT, 'man6.jpg'));
      const that = await js(`(async()=>{const D=BONBON_DEBUG,ng=ms=>new Promise(r=>setTimeout(r,ms)),t0=performance.now();while(!D.g.over&&performance.now()-t0<22000){const h=D.M.hint(D.g);if(!h)break;D.tryMove(h.a,h.b);while(D.busy)await ng(16)}while(D.busy)await ng(30);await ng(1200);return [D.g.movesUsed,D.g.over,!document.getElementById('ovl').hidden].join()})()`); console.log('màn 6 (nước đi, hết ván, bảng kết quả):', that); if (!/true,true/.test(that)) sai('màn thật không tới bảng kết quả'); await anh(path.join(OUT, 'man6-het.jpg'));
      await cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await mo('bonbon/index.html?mau=1'); await js('BONBON_DEBUG.tryMove([5,1],[6,1])'); await nghi(200); const c = await js('JSON.stringify(BONBON_DEBUG.J.stats)'); await yen(); if (JSON.parse(c).shards || JSON.parse(c).evs) sai('Giảm chuyển động vẫn có mảnh ' + c); else console.log('Giảm chuyển động: không có mảnh vỡ, không kẹt');
    }
    if (PHAN === 'nhip') {
      const DO = `async f=>{let a=[],p=performance.now(),on=true;(function k(n){a.push(n-p);p=n;on&&requestAnimationFrame(k)})(p);const t=performance.now();await f();on=false;a=a.slice(3).sort((x,y)=>x-y);return [a.length/((performance.now()-t)/1000)|0,a[a.length*.95|0].toFixed(0),a[a.length-1].toFixed(0)].join(' / ')}`;
      await cmd('Emulation.setCPUThrottlingRate', { rate: 4 });
      for (const [t, u] of [['mới', 'bonbon/index.html?fx=1'], ['cũ', 'cu/bonbon/index.html']]) { if (t === 'cũ' && !CU) continue;
        await mo(u, 390, 844, 2); const r = await js(`(async()=>{const D=BONBON_DEBUG,ng=ms=>new Promise(r=>setTimeout(r,ms));const res=[];let ms=0,n=0;
          D.start(2);for(let i=0;i<8;i++)for(const[x,y,s]of[]);await ng(300);
          res.push('ghép thường '+await(${DO})(async()=>{for(let i=0;i<6&&!D.g.over;i++){const h=D.M.hint(D.g),t=performance.now();D.tryMove(h.a,h.b);while(D.busy)await ng(8);ms+=performance.now()-t;n++}}));
          D.start(2);const g=D.g;[[1,1,'b'],[2,1,'h'],[5,5,'r'],[6,5,'r']].forEach(([x,y,s])=>{if(g.cells[y]&&g.cells[y][x])g.cells[y][x].s=s});D.sync();await ng(200);
          res.push('nổ+xé '+await(${DO})(async()=>{D.tryMove([1,1],[2,1]);while(D.busy)await ng(8);await ng(500)}));
          D.start(2);[[3,3,'r'],[4,3,'r']].forEach(([x,y,s])=>{D.g.cells[y][x].s=s});D.sync();await ng(200);
          res.push('cả bàn '+await(${DO})(async()=>{D.tryMove([3,3],[4,3]);while(D.busy)await ng(8);await ng(500)}));return res.join(' · ')+' · trung bình một nước '+Math.round(ms/n)+' ms'})()`);
        console.log('CPU/4 bản', t, '(khung mỗi giây / 95% khung dưới ms / khung lâu nhất ms):', r); }
    }
    ws.close();
  } catch (e) { sai(e.message); } finally { sv.close(); ch.kill(); await nghi(500); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); } catch (e) {} }
  process.exit(loi ? 1 : 0);
})();
