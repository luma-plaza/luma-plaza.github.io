#!/usr/bin/env node
/* Chụp LUMA ROE bằng Chrome ẩn ở 3 cỡ máy, bắn thử bằng chạm thật, in lỗi trang và audit-ui.
   Chạy: node tools/xem-roe.js <thư-mục-ảnh> [cảnh,cảnh] [360x640,390x844] [vi|en]. Cảnh: cho map choi gd dau dung nguy het kq kn */
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const GOC = path.join(__dirname, '..'), RA = process.argv[2] || 'anh-roe', CANH = (process.argv[3] || 'cho,map,choi,gd,dau,dung,nguy,het,kq,kn').split(','), CO = (process.argv[4] || '360x640,390x844,412x915').split(','), LANG = process.argv[5] || 'vi';
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(fs.existsSync), KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', woff2: 'font/woff2', m4a: 'audio/mp4' };
fs.mkdirSync(RA, { recursive: true }); const nghi = ms => new Promise(r => setTimeout(r, ms));
const sv = http.createServer((q, s) => { const f = path.join(GOC, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { s.writeHead(e ? 404 : 200, { 'content-type': KIEU[f.split('.').pop()] || 'text/plain', 'cache-control': 'no-store' }); s.end(e ? '' : b); }); });
const CA = JSON.stringify({ fish: [{ speciesId: 'betta', variant: 'rainbow' }, { speciesId: 'arowana', variant: 'gold' }, { speciesId: 'neon', variant: 'normal' }] });
let hong = 0;
async function may(co, i, cong, CANH) {
  const [w, h] = co.split('x').map(Number), dbg = 20000 + (cong + i * 7) % 40000, dir = require('./cua-so.js').dir('lproe-'), p = spawn(CHROME, [...require('./cua-so.js')(i), '--remote-debugging-port=' + dbg, '--user-data-dir=' + dir, '--no-first-run', '--mute-audio', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
  try {
    let t; for (let k = 0; k < 60 && !t; k++) { await nghi(150); t = await fetch(`http://127.0.0.1:${dbg}/json`).then(r => r.json()).then(a => a.find(x => x.type === 'page')).catch(() => 0); }
    const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; }); let id = 0; const cho = {}, loi = [];
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { cho[d.id](d); delete cho[d.id]; } if (d.method === 'Runtime.exceptionThrown') loi.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') loi.push(d.params.args.map(a => a.value || a.description).join(' ')); if (d.method === 'Network.responseReceived' && d.params.response.status >= 400 && d.params.response.url.includes('127.0.0.1') && !/favicon/.test(d.params.response.url)) loi.push('404 ' + d.params.response.url); };
    const cmd = (method, params = {}) => new Promise(r => { cho[++id] = r; ws.send(JSON.stringify({ id, method, params })); }), js = async e => { const r = await cmd('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) loi.push('js: ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 300) + ' ← ' + e.slice(0, 80)); return r.result.result.value; };
    for (const m of ['Runtime', 'Page', 'Network']) await cmd(m + '.enable'); await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true }); await cmd('Emulation.setTouchEmulationEnabled', { enabled: true });
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `if(!localStorage.lpRoeState){localStorage.lpGuide='{"off":1}';localStorage.lpPrefs='{"lang":"${LANG}","music":false}';localStorage.lpFishState=${JSON.stringify(CA)};localStorage.lpRoeState=JSON.stringify({v:1,best:21400,hoc:1,man:{1:3,2:2,3:1,4:3}})}` });
    const chup = async n => { const r = await cmd('Page.captureScreenshot', { format: 'jpeg', quality: 86 }); fs.writeFileSync(path.join(RA, `${n}-${co}.jpg`), Buffer.from(r.result.data, 'base64')); };
    const soi = async n => { const a = await js(fs.readFileSync(path.join(__dirname, 'audit-ui.js'), 'utf8')); const s = typeof a === 'string' ? a : JSON.stringify(a); if (!/KHÔNG THẤY LỖI|^\[\]$/.test(s)) { hong++; console.log(`[${co}] ${n}: ${s}`); } };
    const moi = async () => { await cmd('Page.navigate', { url: `http://127.0.0.1:${cong}/roe/index.html` }); for (let k = 0; k < 60 && !await js('!!(window.ROE_DEBUG&&RoeVe.A.bo&&!(window.LumaScene&&LumaScene.busy))'); k++) await nghi(100); await nghi(700); };
    const cham = async (x, y, x2, y2, giu) => { const P = async (type, a, b) => cmd('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: a, y: b }] }); await P('touchStart', x, y); await nghi(40); await P('touchMove', x2, y2); await nghi(90); if (giu) await giu(); await P('touchEnd'); };
    const BAN = n => `(async()=>{const D=ROE_DEBUG,ng=ms=>new Promise(r=>setTimeout(r,ms));for(let k=0;k<${n}&&!D.g.over;k++){const q=D.B.xet(D.g,60,true)[0];if(q){if(q.doi)D.C.swap(D.g);D.ban(q.a)}let c=0;while(D.g.ball&&c++<90)await ng(16)}})()`;
    for (const c of CANH) {
      await moi();
      if (c === 'cho') { await chup(c); await soi(c); for (const m of ['gd', 'ngay', 'dau']) { await js(`document.querySelector('[data-cd=${m}]').click()`); await nghi(150); await soi(c + '-' + m); } await chup('cho-dau'); await js(`document.querySelector('[data-go=hd]').click()`); await nghi(200); await chup('hd'); await soi('hd'); continue; }
      if (c === 'map') { await js('ROE_DEBUG.showMap()'); await nghi(200); await chup(c); await soi(c); continue; }
      await js(`localStorage.setItem('lpRoeFish','"betta"');ROE_DEBUG.start({mode:'${c === 'gd' || c === 'kq' ? 'gd' : c === 'dau' ? 'dau' : 'vt'}',man:4})`); await nghi(500);
      if (c === 'choi') { const s = await js('ROE_DEBUG.g.shots'); await cham(w * .5, h * .5, w * .3, h * .45, () => chup('choi-ngam')); await nghi(100); if (await js('ROE_DEBUG.g.shots') !== s + 1) { hong++; console.log(`[${co}] chạm thả mà không bắn`); } await nghi(900); const kr = await js(`(()=>{const r=document.getElementById('cv').getBoundingClientRect(),k=r.width/450;return [r.left+225*k,r.top+(RoeVe.oy+588)*k,k]})()`); await cham(kr[0], kr[1], kr[0] + 14, kr[1] + 46 * kr[2], () => chup('choi-keo')); await nghi(100); if (await js('ROE_DEBUG.g.shots') !== s + 2) { hong++; console.log(`[${co}] kéo ná mà không bắn`); } await js(BAN(8)); await nghi(140); await chup(c); await soi(c); }
      if (c === 'gd') { await js(BAN(2)); await nghi(250); await chup(c); await soi(c); }
      if (c === 'dau') { await js(BAN(6)); await nghi(200); await chup(c); await soi(c); }
      if (c === 'dung') { await js(BAN(1) + `.then(()=>LumaBack.back())`); await nghi(400); await chup(c); await soi(c); if (await js('ROE_DEBUG.mode') !== 'dung') { hong++; console.log('Back không tạm dừng'); } }
      if (c === 'nguy' || c === 'het') { await js(`(()=>{const D=ROE_DEBUG,g=D.g;g.sqT=1e9;g.y+=D.C.LINE-D.C.cy(g,D.C.thap(g))+2})()`); await nghi(1500); if (c === 'nguy') { await chup(c); } else { await nghi(1150); await chup('het-1'); await nghi(220); await chup('het-2'); await nghi(1500); await chup(c); await soi(c); } }
      if (c === 'kq') { await js(`(()=>{const D=ROE_DEBUG,g=D.g;g.rows=[g.rows[0].map((c,j)=>j===4||j===5?0:null)];g.cur={c:0};D.ban(-Math.PI/2)})()`); await nghi(3400); await chup(c); await soi(c); }
      if (c === 'kn') { await js(`(()=>{const g=ROE_DEBUG.g;g.nap=g.need;document.getElementById('btnCa').click()})()`); await nghi(300); await chup('kn-1'); await js(BAN(1)); await nghi(90); await chup('kn-2'); }
    }
    for (const l of [...new Set(loi)]) { hong++; console.log(`[${co}] LỖI ${l}`); } ws.close();
  } finally { p.kill(); }
}
(async () => {                                                                       // mỗi cỡ máy hai cửa sổ, chia đôi số cảnh
  await new Promise(r => sv.listen(0, '127.0.0.1', r)); const cong = sv.address().port, viec = []; for (const c of CO) { const n = CANH.length > 4 ? 2 : 1; for (let k = 0; k < n; k++) viec.push([c, CANH.filter((x, i) => i % n === k)]); }
  await Promise.all(viec.map(([c, ds], i) => may(c, i, cong, ds).catch(e => { hong++; console.log(`[${c}] ${e.stack}`); }))); sv.close(); console.log(hong ? 'HỎNG ' + hong : 'ROE: đạt'); process.exit(hong ? 1 : 0);
})();
