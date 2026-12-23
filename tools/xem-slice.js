#!/usr/bin/env node
/* Xem và đo LUMA SLICE bằng Chrome ẩn: node tools/xem-slice.js <thư-mục-ảnh> [man phim vuot nhip] [--co=390x844]
   man: chờ, đang chơi, chọn phép, tạm dừng, hết ván ở ba cỡ máy + audit-ui · phim: từng khung một nhát cắt, combo, trùm
   vuot: vuốt thật bằng sự kiện cảm ứng (cắt, ngoài khung, Back tạm dừng) · nhip: ms mỗi khung khi máy tự vuốt ở đợt đông, CPU chậm 1 và 4 lần */
const { spawn } = require('child_process'), fs = require('fs'), http = require('http'), path = require('path'), cuaSo = require('./cua-so.js');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const TS = process.argv.slice(2), OUT = path.resolve(TS.find(a => !a.startsWith('--')) || '.'), CAC = ['man', 'phim', 'vuot', 'nhip'], chon = CAC.filter(c => TS.includes(c)), lam = chon.length ? chon : CAC, GOC = path.join(__dirname, '..');
const CO = (TS.find(a => a.startsWith('--co=')) || '').slice(5), CS = CO ? [CO] : ['360x640', '390x844', '412x915'], nghi = ms => new Promise(r => setTimeout(r, ms));
const LOAI = { js: 'text/javascript', css: 'text/css', html: 'text/html', webp: 'image/webp', woff2: 'font/woff2', json: 'application/json', m4a: 'audio/mp4' }; let loi = 0; const dat = (ok, t) => { console.log((ok ? '  ok   ' : '  LỖI  ') + t); if (!ok) { loi++; process.exitCode = 1; } };
const may = http.createServer((q, r) => { const f = path.join(GOC, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': LOAI[path.extname(f).slice(1)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(e ? '' : d); }); });
async function trang(i) {
  const dir = cuaSo.dir('lpslice-'), p = spawn(CHROME, [...cuaSo(i), '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', '--mute-audio', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-angle=d3d11', 'about:blank'], { stdio: 'ignore' });
  let cong; for (let k = 0; k < 100 && !cong; k++) { await nghi(100); try { cong = fs.readFileSync(path.join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch (e) {} }
  const ds = await (await fetch(`http://127.0.0.1:${cong}/json`)).json(), ws = new WebSocket(ds.find(t => t.type === 'page').webSocketDebuggerUrl), cho = new Map(), T = { log: [] }; let id = 0; await new Promise(r => ws.onopen = r);
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { const c = cho.get(d.id); cho.delete(d.id); d.error ? c[1](new Error(d.error.message)) : c[0](d.result); } else if (d.method === 'Runtime.exceptionThrown') T.log.push('LỖI JS: ' + (d.params.exceptionDetails.exception || {}).description); else if (d.method === 'Runtime.consoleAPICalled' && /error|warning/.test(d.params.type)) T.log.push(d.params.type + ': ' + d.params.args.map(a => a.value || a.description).join(' ').slice(0, 400)); };
  T.goi = (method, params = {}) => new Promise((a, b) => { cho.set(++id, [a, b]); ws.send(JSON.stringify({ id, method, params })); });
  T.js = async t => { const r = await T.goi('Runtime.evaluate', { expression: t, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text); return r.result.value; };
  T.mo = async (co, q = '') => { const [w, h] = co.split('x').map(Number); await T.goi('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true }); await T.goi('Emulation.setTouchEmulationEnabled', { enabled: true }); await T.goi('Page.navigate', { url: `http://127.0.0.1:${may.address().port}/slice/index.html${q}` }); for (let k = 0; k < 150; k++) { await nghi(100); try { if (await T.js('!!window.SLICE')) break; } catch (e) {} } await nghi(500); };
  T.anh = async ten => fs.writeFileSync(path.join(OUT, ten + '.png'), Buffer.from((await T.goi('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  T.audit = async ten => { const r = await T.js(fs.readFileSync(path.join(__dirname, 'audit-ui.js'), 'utf8')), s = Array.isArray(r) ? r.join('\n') : String(r); dat(/KHÔNG THẤY|^$/.test(s), 'audit ' + ten + (/KHÔNG THẤY|^$/.test(s) ? '' : ': ' + s)); };
  T.tat = () => { ws.close(); p.kill(); }; await T.goi('Runtime.enable'); await T.goi('Page.enable'); return T;
}
const DUNG = `window.__buoc=(n)=>{for(let i=0;i<n;i++)SLICE.R.step(SLICE.g)}`;
async function man(i, co) {
  const T = await trang(i); await T.mo(co, '?seed=5'); await T.anh(co + '-1cho'); await T.audit(co + ' chờ');
  await T.mo(co, '?seed=5&dot=7&phep=song,lua,set,bang&tay=1'); await T.js(`document.getElementById('goBtn').click()`); for (const [k, t] of [[1, 2600], [2, 700], [3, 1300]]) { await nghi(t); await T.anh(co + '-2choi' + k); } await T.audit(co + ' chơi');
  await T.js('SLICE.tamDung()'); await nghi(400); await T.anh(co + '-3dung'); await T.audit(co + ' tạm dừng'); await T.js(`document.getElementById('goBtn').click()`);
  await T.js(`(()=>{const g=SLICE.g;g.qua.length=0;g.cho.length=0;g.tw=99;g.w=8})()`); await nghi(1000); await T.anh(co + '-4sau'); await T.mo(co, '?seed=5&phep=song,lua'); await T.js(`document.getElementById('goBtn').click()`); await nghi(200); await T.js(`(()=>{const g=SLICE.g;g.qua.length=0;g.cho.length=0;g.tw=99;g.w=4})()`); await nghi(1000); dat(await T.js(`document.querySelectorAll('.slChon button').length===3`), co + ' có 3 phép để chọn'); await T.anh(co + '-4chon'); await T.audit(co + ' chọn phép');
  await T.mo(co, '?seed=5'); await T.js(`document.getElementById('goBtn').click()`); await nghi(300); await T.js(`(()=>{const g=SLICE.g;g.diem=12340;g.cat=188;g.dep=41;g.caoChuoi=63;g.w=6;g.tim=1})()`); await nghi(6500); await T.anh(co + '-5het'); dat(await T.js(`SLICE.mode==='het'`), co + ' hết ván khi rớt quả ở tim cuối'); await T.audit(co + ' hết ván');
  dat(!T.log.length, co + ' không lỗi console ' + T.log.slice(0, 3).join(' | ')); T.tat();
}
async function phim(i) {
  const T = await trang(i); await T.mo('390x844', '?seed=9&phep=set'); await T.js(`document.getElementById('goBtn').click()`); await nghi(200);
  await T.js(`(()=>{const g=SLICE.g;g.next=99;g.cho.length=0;g.qua.length=0;g.qua.push({id:8001,loai:'gai',r:30,x:140,y:430,vx:0,vy:60,vr:1},{id:8002,loai:'cam',r:35,x:300,y:430,vx:0,vy:60,vr:1});g.cho.push({id:8003,loai:'gai',r:30,x:220,y:-30,vx:0,vy:800,cho:2,vr:1})})()`); await nghi(120); await T.anh('gai');
  // bốn loại quả đặt sẵn thành hàng chéo, một nhát qua cả bốn; ảnh chụp ở từng mốc giờ, thời gian ván chạy chậm
  await T.js(`(()=>{const g=SLICE.g;g.next=99;g.cho.length=0;g.qua.length=0;['cam','chanh','kiwi','dua'].forEach((k,i)=>g.qua.push({id:9000+i,loai:k,r:SLICE.R.QUA[k].r,x:80+i*95,y:420+i*28,vx:0,vy:40,vr:1}))})()`); await nghi(60); await T.anh('phim-0');
  await T.js(`SLICE.g.qua.forEach((q,i)=>{q.y=420+i*28;q.vy=40})`);
  await T.js(`(()=>{const g=SLICE.g;g.qua.forEach((q,i)=>{q.y=420+i*28;q.vy=60});let x=20,y=400;for(let i=1;i<=12;i++){SLICE.R.slash(g,x,y,x+34,y+10,.008);x+=34;y+=10}SLICE.R.endStroke(g)})()`); for (let k = 1; k <= 7; k++) { await T.anh('phim-' + k); await nghi(40); }
  await T.js(`(()=>{const g=SLICE.g;g.qua.length=0;g.cho.length=0;g.tw=99;g.w=3})()`); await nghi(900); await T.anh('trum-1'); for (let k = 0; k < 9; k++) { await T.js(`(()=>{const g=SLICE.g,a=${k}*.7;SLICE.R.slash(g,225-Math.cos(a)*90,430-Math.sin(a)*90,225+Math.cos(a)*90,430+Math.sin(a)*90,.05)})()`); if (k === 3) await T.anh('trum-2'); await nghi(50); } for (let k = 3; k < 6; k++) { await T.anh('trum-' + k); await nghi(80); }
  dat(!T.log.length, 'phim không lỗi console ' + T.log.slice(0, 3).join(' | ')); T.tat();
}
async function vuot(i) {
  const T = await trang(i), k = 390 / 450; await T.mo('390x844', '?seed=9&vet=900'); const H = await T.js(`parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sh'))`), px = (x, y) => ({ x: x * k, y: 844 / 2 + (H / 2 - y) * k });
  const keo = async (x0, y0, x1, y1, n = 6) => { await T.goi('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [px(x0, y0)] }); for (let j = 1; j <= n; j++) await T.goi('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [px(x0 + (x1 - x0) * j / n, y0 + (y1 - y0) * j / n)] }); await T.goi('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
  const dat1 = x => T.js(`(()=>{const g=SLICE.g;g.next=99;g.cho.length=0;g.qua.length=0;g.qua.push({id:++g.id+5000,loai:'cam',r:35,x:${x},y:420,vx:0,vy:260,vr:1});g.__c=g.cat})()`);
  await T.js(`document.getElementById('goBtn').click()`); await nghi(300);
  await dat1(225); await keo(120, 455, 330, 455); await nghi(80); dat(await T.js('SLICE.g.cat===SLICE.g.__c+1'), 'vuốt cảm ứng thật cắt được quả'); await T.anh('vuot');
  await dat1(300); await T.goi('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [px(70, 330)] }); for (let j = 1; j <= 7; j++) { await T.goi('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [px(70 + j * 38, 330 + Math.sin(j / 7 * 2) * 150)] }); await nghi(8); } await T.anh('vet'); await T.goi('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await dat1(225); await keo(12, 300, 14, 600); await nghi(80); dat(await T.js('SLICE.g.cat===SLICE.g.__c'), 'vuốt ngoài khung không cắt');
  await dat1(225); const a = px(225, 455); await T.goi('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [a] }); await T.goi('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await nghi(80); dat(await T.js('SLICE.g.cat===SLICE.g.__c'), 'chạm đứng yên không cắt');
  await T.js('SLICE.g.diem=500;LumaBack.back()'); await nghi(200); dat(await T.js(`SLICE.mode==='dung'`), 'Back trong ván là tạm dừng'); await T.js('LumaBack.back()'); await nghi(200); dat(await T.js(`SLICE.mode==='choi'`), 'Back lần nữa là chơi tiếp');
  dat(!T.log.length, 'vuốt không lỗi console ' + T.log.slice(0, 3).join(' | ')); T.tat();
}
async function nhip(i) {
  const T = await trang(i); for (const cham of [1, 4]) { await T.goi('Emulation.setCPUThrottlingRate', { rate: 1 }); await T.mo('390x844', '?seed=5&dot=12&phep=song,song,lua,lua,set,set,rong&tay=1&fps=1'); await T.goi('Emulation.setCPUThrottlingRate', { rate: cham }); await T.js(`document.getElementById('goBtn').click()`); await nghi(1500);
    const r = await T.js(`new Promise(ok=>{const a=[];let l=performance.now(),b=l;const f=t=>{SLICE.g.tim=3;a.push(t-l);l=t;t-b<12000?requestAnimationFrame(f):ok(a.slice(2))};requestAnimationFrame(f)})`); const s = r.slice().sort((x, y) => x - y); console.log(`  nhịp CPU chậm ${cham} lần: ${(1000 * r.length / r.reduce((x, y) => x + y, 0)).toFixed(0)} khung/giây, 99% khung dưới ${s[s.length * .99 | 0].toFixed(1)} ms, dài nhất ${s[s.length - 1].toFixed(0)} ms, ${await T.js('SLICE.rd.info.render.calls')} lệnh vẽ, ${await T.js('SLICE.rd.info.memory.geometries')} khối; card ${await T.js(`(()=>{const g=SLICE.rd.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'?'})()`)}`); }
  dat(!T.log.length, 'nhịp không lỗi console ' + T.log.slice(0, 3).join(' | ')); T.tat();
}
may.listen(0, '127.0.0.1', async () => {
  fs.mkdirSync(OUT, { recursive: true }); const v = []; let i = 0; if (lam.includes('man')) for (const c of CS) v.push(man(i++, c)); if (lam.includes('phim')) v.push(phim(i++)); if (lam.includes('vuot')) v.push(vuot(i++));
  for (const r of await Promise.allSettled(v)) if (r.status === 'rejected') dat(false, r.reason.stack); if (lam.includes('nhip')) await nhip(9).catch(e => dat(false, e.stack)); console.log(loi ? loi + ' mục hỏng' : 'Đạt hết'); process.exit(loi ? 1 : 0);
});
