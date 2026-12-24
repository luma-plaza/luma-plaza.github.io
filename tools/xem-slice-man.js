#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Chụp và đo các màn phụ của LUMA SLICE (chờ, kết quả, hướng dẫn) ở ba cỡ máy, tiếng Việt và tiếng Anh:
   node tools/xem-slice-man.js <thư-mục-ảnh> [--co=390x844] [--lang=vi|en]
   Mỗi ảnh chạy kèm tools/audit-ui.js; cuối mỗi lượt báo lỗi console và câu chưa dịch. */
const { spawn } = require('child_process'), fs = require('fs'), http = require('http'), path = require('path'), cuaSo = require('./cua-so.js');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const TS = process.argv.slice(2), OUT = path.resolve(TS.find(a => !a.startsWith('--')) || '.'), GOC = path.join(__dirname, '..'), nghi = ms => new Promise(r => setTimeout(r, ms));
const co1 = (TS.find(a => a.startsWith('--co=')) || '').slice(5), l1 = (TS.find(a => a.startsWith('--lang=')) || '').slice(7), CS = co1 ? [co1] : ['360x640', '390x844', '412x915'], NN = l1 ? [l1] : ['vi', 'en'];
const LOAI = { js: 'text/javascript', css: 'text/css', html: 'text/html', webp: 'image/webp', woff2: 'font/woff2', json: 'application/json', m4a: 'audio/mp4' }; let loi = 0; const dat = (ok, t) => { console.log((ok ? '  ok   ' : '  LỖI  ') + t); if (!ok) { loi++; process.exitCode = 1; } };
const may = http.createServer((q, r) => { const f = DUONG.join(decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': LOAI[path.extname(f).slice(1)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(e ? '' : d); }); });
async function chay(i, co, nn) {
  const dir = cuaSo.dir('lpslicem-'), p = spawn(CHROME, [...cuaSo(i), '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', '--mute-audio', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-angle=d3d11', 'about:blank'], { stdio: 'ignore' });
  let cong; for (let k = 0; k < 100 && !cong; k++) { await nghi(100); try { cong = fs.readFileSync(path.join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch (e) {} }
  const ds = await (await fetch(`http://127.0.0.1:${cong}/json`)).json(), ws = new WebSocket(ds.find(t => t.type === 'page').webSocketDebuggerUrl), cho = new Map(), log = []; let id = 0; await new Promise(r => ws.onopen = r);
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { const c = cho.get(d.id); cho.delete(d.id); d.error ? c[1](new Error(d.error.message)) : c[0](d.result); } else if (d.method === 'Runtime.exceptionThrown') log.push('LỖI JS: ' + (d.params.exceptionDetails.exception || {}).description); else if (d.method === 'Runtime.consoleAPICalled' && /error|warning/.test(d.params.type)) log.push(d.params.type + ': ' + d.params.args.map(a => a.value || a.description).join(' ').slice(0, 300)); };
  const goi = (method, params = {}) => new Promise((a, b) => { cho.set(++id, [a, b]); ws.send(JSON.stringify({ id, method, params })); });
  const js = async t => { const r = await goi('Runtime.evaluate', { expression: t, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text); return r.result.value; };
  const bam = s => js(`document.querySelector(${JSON.stringify(s)}).click()`), ten = t => `${co}-${nn}-${t}`, thieu = new Set();
  const chup = async (t, audit = true) => {
    fs.writeFileSync(path.join(OUT, ten(t) + '.png'), Buffer.from((await goi('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
    (await js('window.LpLang ? LpLang.missing() : []')).forEach(c => thieu.add(c));
    if (!audit) return; const r = await js(fs.readFileSync(path.join(__dirname, 'audit-ui.js'), 'utf8')), s = r.join('\n'); if (!/KHÔNG THẤY/.test(s)) dat(false, 'audit ' + ten(t) + ': ' + s);
    /* chữ hay khối nào của màn phủ lọt ra ngoài khung */
    const tran = await js(`(()=>{const s=document.getElementById('stage').getBoundingClientRect();return [...document.querySelectorAll('#overlay *')].filter(e=>!e.closest('svg')&&e.getBoundingClientRect().width).filter(e=>{const r=e.getBoundingClientRect();return r.left<s.left-1||r.right>s.right+1||r.top<s.top-1||r.bottom>s.bottom+1}).map(e=>e.tagName+'.'+e.className)})()`);
    if (tran.length) dat(false, 'tràn khung ' + ten(t) + ': ' + tran.join(', '));
  };
  const [w, h] = co.split('x').map(Number); await goi('Runtime.enable'); await goi('Page.enable');
  await goi('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true }); await goi('Emulation.setTouchEmulationEnabled', { enabled: true });
  const mo = async (sv) => { await goi('Page.navigate', { url: `http://127.0.0.1:${may.address().port}/slice/index.html?seed=5&lang=${nn}&i18n=debug` }); for (let k = 0; k < 150; k++) { await nghi(100); try { if (await js('!!window.SLICE')) break; } catch (e) {} }
    if (sv !== undefined) { await js(`localStorage.setItem('lpSliceState',JSON.stringify(${sv}))`); await goi('Page.reload'); await nghi(300); for (let k = 0; k < 150; k++) { await nghi(100); try { if (await js('!!window.SLICE')) break; } catch (e) {} } } await nghi(600); };
  const HOM = `new Date().toLocaleDateString('sv-SE')`;
  await mo(); await chup('1cho-moi');
  await mo(`{cao:12340,gio:2150,dot:8,ngay:{d:'',diem:0},vang:{d:${HOM},n:37}}`);
  for (const m of ['votan', 'gio', 'ngay']) { await bam(`[data-cd=${m}]`); await nghi(350); await chup('1cho-' + m); }
  /* kết quả: Vô tận (kỷ lục mới), 60 giây, Thử thách ngày */
  const het = async (m, dat1) => { await bam(`[data-cd=${m}]`); await bam('#goBtn'); await nghi(300); await js(`(()=>{const g=SLICE.g;Object.assign(g,${dat1});g.next=999;g.cho.length=0;g.qua.length=0;if(g.mode==='gio')g.con=.05;else{g.tim=1;g.mien=0;g.luoi=0;g.qua.push({id:99999,loai:'cam',r:35,x:225,y:-30,vx:0,vy:-200,vr:1})}})()`);
    for (let k = 0; k < 60; k++) { await nghi(100); if (await js(`SLICE.mode==='het'`)) break; } dat(await js(`SLICE.mode==='het'`), ten(m + ' ra màn kết quả')); await nghi(2200); };
  await het('votan', `{diem:123450,cat:1288,dep:341,caoChuoi:163,w:16}`); await chup('2het-votan');
  await bam('#modeBtn'); await nghi(600); await het('gio', `{diem:480,cat:41,dep:9,caoChuoi:12}`); await chup('2het-gio');
  await bam('#modeBtn'); await nghi(600); await het('ngay', `{diem:8200,cat:188,dep:41,caoChuoi:63,w:6}`); await chup('2het-ngay');
  await bam('#goBtn'); await nghi(600); await bam('[data-cd=ngay]'); await nghi(400); await chup('1cho-ngay-het'); dat(await js(`document.getElementById('goBtn').disabled`), ten('hết lượt ngày thì nút vàng khóa'));
  await mo(`{vang:{d:${HOM},n:100},cao:99999}`); await het('votan', `{diem:700,cat:30,dep:5,caoChuoi:9,w:2}`); await chup('2het-tran');
  /* hướng dẫn: ba bước, rồi Back của máy về màn chờ */
  await mo(); await bam('#hocBtn'); for (let k = 1; k <= 3; k++) { await nghi(1500); await chup('3hoc' + k); if (k < 3) await bam('#goBtn'); }
  await js('LumaBack.back()'); await nghi(400); dat(await js(`SLICE.mode==='cho'`), ten('Back trong hướng dẫn về màn chờ'));
  await js(`localStorage.setItem('lpPrefs',JSON.stringify({calm:true}))`); await bam('#hocBtn'); for (let k = 1; k <= 3; k++) { await nghi(400); await chup('4lang' + k, false); if (k < 3) await bam('#goBtn'); }
  await bam('#goBtn'); await nghi(400); dat(await js(`SLICE.mode==='cho' && JSON.parse(localStorage.getItem('lpSliceState')).hoc===true`), ten('XONG thì ghi đã học và về màn chờ'));
  dat(!log.length, ten('không lỗi console ') + log.slice(0, 3).join(' | ')); if (nn === 'en') dat(!thieu.size, ten('không còn câu chưa dịch ') + [...thieu].join(' | '));
  ws.close(); p.kill();
}
may.listen(0, '127.0.0.1', async () => {
  fs.mkdirSync(OUT, { recursive: true }); let i = 0; const v = []; for (const c of CS) for (const n of NN) v.push(chay(i++, c, n));
  for (const r of await Promise.allSettled(v)) if (r.status === 'rejected') dat(false, r.reason.stack); console.log(loi ? loi + ' mục hỏng' : 'Đạt hết'); process.exit(loi ? 1 : 0);
});
