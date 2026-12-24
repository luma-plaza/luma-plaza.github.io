#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Xem và đo LUMA SLICE bằng Chrome ẩn: node tools/xem-slice.js <thư-mục-ảnh> [man dung qua phim vuot nhip] [--co=390x844]
   man: chờ, đang chơi, chọn phép, tạm dừng, hết ván ở ba cỡ máy + audit-ui · phim: từng khung một nhát cắt, combo, trùm
   dung: màn tạm dừng với 0, 4, 12 phép, tiếng Việt và Anh
   vuot: vuốt thật bằng sự kiện cảm ứng (cắt, ngoài khung, Back tạm dừng) · nhip: ms mỗi khung khi máy tự vuốt ở đợt đông, CPU chậm 1 và 4 lần */
const { spawn } = require('child_process'), fs = require('fs'), http = require('http'), path = require('path'), cuaSo = require('./cua-so.js');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const TS = process.argv.slice(2), OUT = path.resolve(TS.find(a => !a.startsWith('--')) || '.'), CAC = ['man', 'dung', 'chedo', 'qua', 'manh', 'suc', 'trum', 'phim', 'vuot', 'nhip'], chon = CAC.filter(c => TS.includes(c)), lam = chon.length ? chon : CAC, GOC = path.join(__dirname, '..');
const CO = (TS.find(a => a.startsWith('--co=')) || '').slice(5), CS = CO ? [CO] : ['360x640', '390x844', '412x915'], nghi = ms => new Promise(r => setTimeout(r, ms));
const LOAI = { js: 'text/javascript', css: 'text/css', html: 'text/html', webp: 'image/webp', woff2: 'font/woff2', json: 'application/json', m4a: 'audio/mp4' }; let loi = 0; const dat = (ok, t) => { console.log((ok ? '  ok   ' : '  LỖI  ') + t); if (!ok) { loi++; process.exitCode = 1; } };
const may = http.createServer((q, r) => { const f = DUONG.join(decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': LOAI[path.extname(f).slice(1)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(e ? '' : d); }); });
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
async function dung(i, co) {                                 // màn tạm dừng: phép đang có, cuộn bằng ngón, Back
  const HET = 'rong,song,hut,bang,lua,set,khien,luoi,mua,phale,trum,lieu', T = await trang(i);
  for (const nn of ['vi', 'en']) for (const [t, q, n] of [['0', '', 0], ['4', '&phep=lua,lua,set,bang,bang,bang,khien', 5], ['12', '&phep=' + [HET, HET, HET].join(','), 18]]) {
    const ten = co + '-' + nn + '-dung' + t; await T.mo(co, '?seed=5&i18n=debug&lang=' + nn + q); await T.js(`document.getElementById('goBtn').click()`); await nghi(300); await T.js('LumaBack.back()'); await nghi(350);
    dat(await T.js(`SLICE.mode==='dung'&&document.querySelectorAll('.slCo>div').length===${n}&&!/undefined/.test(document.getElementById('overlay').textContent)`), ten + ' đủ ' + n + ' dòng'); await T.anh(ten); await T.audit(ten);
    dat(await T.js(`(()=>{const s=document.getElementById('stage').getBoundingClientRect();return [...document.querySelectorAll('#overlay>*')].every(e=>{const r=e.getBoundingClientRect();return r.top>=s.top&&r.bottom<=s.bottom+1})&&[...document.querySelectorAll('.slCo *')].every(e=>e.closest('svg')||e.scrollWidth<=e.clientWidth+1||getComputedStyle(e).display==='inline')})()`), ten + ' không tràn'); const th = await T.js('LpLang.missing()'); dat(nn === 'vi' || !th.length, ten + ' đủ bản dịch ' + th.join(' | '));
    if (n === 18) { const [w, h] = co.split('x').map(Number); for (let l = 0; l < 7; l++) { await T.goi('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: w / 2, y: h * .62 }] }); for (let k = 1; k <= 8; k++) { await T.goi('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: w / 2, y: h * (.62 - k * .045) }] }); await nghi(16); } await T.goi('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await nghi(120); } await nghi(400); dat(await T.js(`(e=>e.scrollTop>0&&e.scrollTop+e.clientHeight>=e.scrollHeight-2)(document.querySelector('.slCo'))&&SLICE.mode==='dung'`), ten + ' vuốt cuộn tới cuối ' + await T.js(`(e=>[e.scrollTop,e.clientHeight,e.scrollHeight].join('/'))(document.querySelector('.slCo'))`)); await T.anh(ten + '-cuoi'); }
  }
  await T.js('LumaBack.back()'); await nghi(200); dat(await T.js(`SLICE.mode==='choi'`), co + ' Back lần nữa thì chơi tiếp');
  await T.mo(co, '?seed=5'); await T.js(`document.querySelector('[data-cd=gio]').click();document.getElementById('goBtn').click()`); await nghi(300); await T.js('SLICE.tamDung()'); dat(await T.js(`!document.querySelector('.slCo')&&SLICE.mode==='dung'`), co + ' 60 giây không có mục phép');
  dat(!T.log.length, co + ' tạm dừng không lỗi console ' + T.log.slice(0, 3).join(' | ')); T.tat();
}
const DUNG = `window.__buoc=(n)=>{for(let i=0;i<n;i++)SLICE.R.step(SLICE.g)}`;
async function man(i, co) {
  const T = await trang(i); await T.mo(co, '?seed=5'); await T.anh(co + '-1cho'); await T.audit(co + ' chờ');
  await T.mo(co, '?seed=5&dot=7&phep=song,lua,set,bang&tay=1'); await T.js(`document.getElementById('goBtn').click()`); for (const [k, t] of [[1, 2600], [2, 700], [3, 1300]]) { await nghi(t); await T.anh(co + '-2choi' + k); } await T.audit(co + ' chơi'); { const to = await T.js(`[...document.querySelectorAll('#stage img')].filter(e=>e.getBoundingClientRect().height>70).map(e=>e.getAttribute('src')).join()`); dat(!to, co + ' lúc chơi không hình nào phình to ' + to); }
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
async function manh(i, co) {                                 // chém mảnh (đôi → bốn) và combo từ 6 quả
  const T = await trang(i); await T.mo(co, '?seed=9'); await T.js(`document.getElementById('goBtn').click()`); await nghi(200);
  await T.js(`(()=>{const g=SLICE.g;g.next=1e9;g.cho.length=0;g.qua.length=0;g.qua.push({id:6001,loai:'dua',r:47,x:225,y:470,vx:0,vy:120,vr:1});SLICE.R.slash(g,150,482,300,482,.09);SLICE.R.endStroke(g)})()`);
  const xoi = () => T.js(`(()=>{const g=SLICE.g,m=g.manh.find(m=>g.t-m.t>=.12&&m.ho.so<m.ho.max);if(m){SLICE.R.slash(g,m.x,m.y-55,m.x,m.y+55,.09);SLICE.R.endStroke(g)}return g.manh.length})()`);
  await nghi(180); await T.anh(co + '-manh-2'); await xoi(); await nghi(60); await T.anh(co + '-manh-3'); await nghi(100); let n = await xoi(); for (let k = 0; k < 4 && n < 4; k++) { await nghi(50); n = await xoi(); } await nghi(130); await T.anh(co + '-manh-4'); dat(n >= 4, co + ' chém tiếp ra ' + n + ' mảnh');
  dat(await T.js(`SLICE.nua.filter(o=>{const m=SLICE.g.manh.find(m=>m.id===o.mid);return m&&Math.hypot(o.position.x-m.x,o.position.y-m.y)<12}).length===SLICE.g.manh.length`), co + ' hình mảnh đúng chỗ lõi tính trúng');
  await nghi(2500);
  await T.js(`(()=>{const g=SLICE.g;g.qua.length=0;g.manh.length=0;['cam','chanh','kiwi','tao','dau','cam'].forEach((k,i)=>g.qua.push({id:6100+i,loai:k,r:SLICE.R.QUA[k].r,x:55+i*68,y:400,vx:0,vy:60,vr:1}));g.qua.push({id:6200,loai:'xoai',r:38,x:225,y:520,vx:0,vy:40,vr:1});SLICE.R.slash(g,30,402,420,402,.19);SLICE.R.endStroke(g)})()`);
  await nghi(130); await T.anh(co + '-combo6'); dat(await T.js(`SLICE.g.qua.length===0`), co + ' combo 6 làm vỡ quả ở gần'); await nghi(500); await T.anh(co + '-combo6b'); await T.audit(co + ' mảnh');
  await T.js(`(()=>{const g=SLICE.g;g.qua.length=0;g.manh.length=0;g.qua.push({id:6300,loai:'cam',r:35,x:225,y:430,vx:0,vy:80,vr:1});SLICE.R.slash(g,150,432,300,432,.02);SLICE.R.endStroke(g)})()`); await nghi(140); await T.anh(co + '-phatngang'); dat(await T.js(`SLICE.g.manh.length===4`), co + ' phạt ngang dứt điểm ra 4');
  dat(!T.log.length, co + ' mảnh không lỗi console ' + T.log.slice(0, 3).join(' | ')); T.tat();
}
async function trum(i, co) {                                 // bốn trùm, mỗi con một nết · các kiểu ném lúc quả gần đỉnh
  const T = await trang(i); const danh = `(()=>{const g=SLICE.g,b=g.trum;for(let k=0;k<4;k++){const h=k%2?1:-1;SLICE.R.slash(g,b.x-60*h,b.y,b.x+60*h,b.y+8,.05)}SLICE.R.endStroke(g)})()`;
  for (const [w, ten] of [[3, 'dua'], [6, 'xoai'], [9, 'long'], [12, 'cam']]) {
    await T.mo(co, '?seed=5'); await T.js(`document.getElementById('goBtn').click()`); await nghi(150); await T.js(`(()=>{const g=SLICE.g;g.qua.length=g.cho.length=0;g.tw=1e9;g.w=${w}})()`); await nghi(1150); dat(await T.js(`SLICE.g.trum&&SLICE.g.trum.loai==='${ten}'`), 'đợt ' + w + ' ra trùm ' + ten); await T.anh(co + '-trum-' + ten + '1');
    if (ten === 'long') { await T.js(`new Promise(ok=>{const f=()=>SLICE.g.trum.xoe?ok():requestAnimationFrame(f);f()})`); await nghi(220); const m = await T.js('SLICE.g.trum.hp'); await T.js(danh); dat(await T.js('SLICE.g.trum.hp') === m, 'xòe vảy thì chém không ăn'); await T.anh(co + '-trum-long-xoe'); }
    else for (let k = 0; k < (ten === 'cam' ? 5 : 2); k++) { await T.js(danh); await nghi(230); if (ten !== 'cam' || k === 2 || k === 4) await T.anh(co + '-trum-' + ten + (k + 2)); }
    await T.js(`(()=>{const g=SLICE.g;if(g.trum){g.trum.hp=.5;g.trum.xoe=false;}})()`); await T.js(danh); await nghi(90); await T.anh(co + '-trum-' + ten + '-vo');
  }
  for (const w of [2, 5, 8]) { await T.mo(co, '?seed=11&dot=' + w); await T.js(`document.getElementById('goBtn').click()`); await nghi(200); await T.js(`(()=>{const g=SLICE.g;g.lichW=0;g.tw=g.next=0;SLICE.R.step(g);g.cho.length=0;const L=g.lich.pop();g.lich=[];g.next=1e9;for(const q of L.vat)g.cho.push(q)})()`); await nghi(1050); await T.anh(co + '-loat-cuoi-' + w); }
  dat(!T.log.length, co + ' trùm không lỗi console ' + T.log.slice(0, 3).join(' | ')); T.tat();
}
async function suc(i, co) {                                  // lưỡi dao mạnh dần, thẻ ghép đôi, HUD
  const T = await trang(i); const cham = (type, x, y) => T.goi('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const [w, h] = co.split('x').map(Number);
  await T.mo(co, ''); await T.js(`localStorage.setItem('lpPrefs', JSON.stringify({calm:false}))`);      // máy thử bật giảm chuyển động thì không thấy hạt
  for (const [ten, phep] of [['0', ''], ['lua', 'lua,lua,lua,set'], ['bang', 'bang,bang,song,song,hut'], ['max', 'lua,lua,lua,set,set,set,bang,bang,bang,song,song,song,rong,rong']]) {
    await T.mo(co, '?seed=5&vet=1400&phep=' + phep); await T.js(`document.getElementById('goBtn').click()`); await nghi(1700); await T.js(`SLICE.g.next=1e9;SLICE.g.qua.length=0;SLICE.g.cho.length=0;SLICE.g.chuoi=20`);
    await cham('touchStart', 40, h * .66); for (let k = 1; k <= 14; k++) { await cham('touchMove', 40 + k * (w - 80) / 14, h * .66 - Math.sin(k / 14 * 2.6) * h * .22); await nghi(16); } await T.anh(co + '-dao-' + ten); await cham('touchEnd');
  }
  await T.mo(co, '?seed=5&phep=lua,song,bang'); await T.js(`document.getElementById('goBtn').click()`); await nghi(200);
  await T.js(`(()=>{const g=SLICE.g;g.qua.length=0;g.cho.length=0;g.lich=[];g.tw=99;g.w=2;g.rndP=(()=>{const a=[0,0,0];let i=0;return()=>a[i++]||0})()})()`); await nghi(900);
  await T.js(`(()=>{const g=SLICE.g;g.chon=['set','rong','hut'];SLICE._su({t:'chon',ds:g.chon.map(id=>({id,bac:1}))})})()`); await nghi(600); await T.anh(co + '-the'); await T.audit(co + ' thẻ ghép');
  await T.js(`document.querySelector('.slChon [data-i="0"]').click()`); await nghi(260); await T.anh(co + '-bay'); await nghi(1500); await T.anh(co + '-ghep'); dat(await T.js(`!!document.querySelector('#phepCo .gh')`), co + ' có ô ghép đôi trên thanh phép'); await T.audit(co + ' sau ghép');
  dat(!T.log.length, co + ' sức mạnh không lỗi console ' + T.log.slice(0, 3).join(' | ')); T.tat();
}
async function qua(i) {                                       // bảng quả: nguyên quả rồi hai nửa vừa cắt
  const T = await trang(i); await T.mo('390x844', '?seed=9'); await T.js(`document.getElementById('goBtn').click()`); await nghi(200);
  const xep = `(()=>{const g=SLICE.g;g.next=1e9;g.cho.length=0;g.qua.length=0;Object.keys(SLICE.R.QUA).forEach((k,i)=>g.qua.push({id:++g.id+7000,loai:k,r:SLICE.R.QUA[k].r,x:90+(i%3)*135,y:300+Math.floor(i/3)*135,vx:0,vy:50,vr:.2,nut:k==='xiem'?-9:0}))})()`;
  await T.js(xep); await nghi(50); await T.anh('qua-1'); await T.js(xep); await nghi(400); await T.js(xep); await nghi(30); await T.anh('qua-2');
  await T.js(xep); await T.js(`(()=>{const R=SLICE.R,g=SLICE.g;for(const q of g.qua.slice()){R.slash(g,q.x-60,q.y-18,q.x+60,q.y+18,.02);R.endStroke(g)}})()`); await nghi(110); await T.anh('qua-3'); await nghi(60); await T.anh('qua-4');
  const vl = await T.js(`SLICE.canh.children.filter(m=>m.visible&&m.renderOrder===-5&&m.position.z===Math.round(m.position.z)&&m.position.z<=-1900).map(m=>[m.position.x,m.position.y,m.scale.x].map(Math.round))`);
  dat(vl.length >= 10 && vl.every(v => v[0] > 40 && v[1] > 150 && v[2] > 100), 'vệt nước hiện đúng chỗ quả bị cắt, đủ to (' + vl.length + ' vệt)');
  dat(!T.log.length, 'bảng quả không lỗi console ' + T.log.slice(0, 3).join(' | ')); T.tat();
}
async function chedo(i) {                                     // đường đi thật: hướng dẫn lần đầu, 60 giây, Thử thách ngày một lượt, Vàng vào ví, tiếng tải được
  const T = await trang(i); await T.mo('390x844', ''); const bam = t => T.js(`(()=>{const b=[...document.querySelectorAll('#overlay button')].find(b=>b.offsetParent&&b.textContent.trim().toUpperCase()===${JSON.stringify(t.toUpperCase())});if(!b)return false;b.click();return true})()`);
  await T.js(`localStorage.removeItem('lpSliceState')`); await T.mo('390x844', '');
  dat(await bam('Bắt đầu'), 'có nút Bắt đầu'); await nghi(300); dat(await T.js(`!SLICE.g`), 'lần đầu mở hướng dẫn trước');
  for (const t of ['Tiếp', 'Tiếp', 'Xong']) { dat(await bam(t), 'hướng dẫn: ' + t); await nghi(420); }
  dat(await T.js(`!!SLICE.g && SLICE.g.mode==='votan'`), 'xong hướng dẫn thì vào ván');
  const chon = k => T.js(`(()=>{const b=[...document.querySelectorAll('#overlay button')].find(b=>b.textContent.includes(${JSON.stringify(k)}));if(b)b.click();return !!b})()`);
  await T.mo('390x844', ''); dat(await chon('60 giây'), 'chọn 60 giây'); await nghi(200); await bam('Bắt đầu'); await nghi(1500); dat(await T.js(`SLICE.g.mode==='gio' && +document.getElementById('gio').textContent>=57`), '60 giây có đồng hồ'); await T.anh('gio');
  const vi = `(JSON.parse(localStorage.lpSharedWallet||'{}').gold||0)`; const v0 = await T.js(vi) || 5; await T.js(`SLICE.g.diem=2000;SLICE.g.con=.05`); await nghi(1800); await T.anh('gio-het'); dat(await T.js(vi) === v0 + 2, '60 giây 2.000 điểm được 2 Vàng vào ví (' + v0 + ' → ' + await T.js(vi) + ')');
  await T.mo('390x844', ''); await chon('Thử thách ngày'); await nghi(200); await bam('Bắt đầu'); await nghi(500); dat(await T.js(`SLICE.g&&SLICE.g.mode==='ngay'`), 'vào Thử thách ngày');
  await T.mo('390x844', ''); await chon('Thử thách ngày'); await nghi(200); dat(await T.js(`document.getElementById('goBtn').disabled||!/BẮT ĐẦU/i.test(document.getElementById('goBtn').textContent)`), 'bỏ dở Thử thách ngày rồi quay lại: hết lượt');
  dat(await T.js(`fetch('audio/tieng.m4a').then(r=>r.arrayBuffer()).then(b=>new OfflineAudioContext(1,44100,44100).decodeAudioData(b)).then(b=>Object.values(SLICE_TIENG.v).flat().every(v=>v[0]+v[1]<=b.duration+.1))`), 'tiếng giải mã được, đủ độ dài');
  dat(!T.log.length, 'chế độ không lỗi console ' + T.log.slice(0, 3).join(' | ')); T.tat();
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
    const r = await T.js(`new Promise(ok=>{const a=[];let l=performance.now(),b=l;const f=t=>{SLICE.g.tim=3;a.push(t-l);l=t;t-b<12000?requestAnimationFrame(f):ok(a.slice(2))};requestAnimationFrame(f)})`); const s = r.slice().sort((x, y) => x - y); console.log(`  nhịp CPU chậm ${cham} lần: ${(1000 * r.length / r.reduce((x, y) => x + y, 0)).toFixed(0)} khung/giây, 99% khung dưới ${s[s.length * .99 | 0].toFixed(1)} ms, dài nhất ${s[s.length - 1].toFixed(0)} ms (ở khung ${r.indexOf(s[s.length - 1])}/${r.length}), ${r.filter(x => x > 30).length} khung trên 30 ms, ${await T.js('SLICE.rd.info.render.calls')} lệnh vẽ, ${await T.js('SLICE.rd.info.memory.geometries')} khối; card ${await T.js(`(()=>{const g=SLICE.rd.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'?'})()`)}`); }
  dat(!T.log.length, 'nhịp không lỗi console ' + T.log.slice(0, 3).join(' | ')); T.tat();
}
may.listen(0, '127.0.0.1', async () => {
  fs.mkdirSync(OUT, { recursive: true }); const v = []; let i = 0; if (lam.includes('man')) for (const c of CS) v.push(man(i++, c)); if (lam.includes('dung')) for (const c of CS) v.push(dung(i++, c)); if (lam.includes('chedo')) v.push(chedo(i++)); if (lam.includes('qua')) v.push(qua(i++)); if (lam.includes('manh')) for (const c of CS) v.push(manh(i++, c)); if (lam.includes('suc')) for (const c of CS) v.push(suc(i++, c)); if (lam.includes('trum')) for (const c of CS) v.push(trum(i++, c)); if (lam.includes('phim')) v.push(phim(i++)); if (lam.includes('vuot')) v.push(vuot(i++));
  for (const r of await Promise.allSettled(v)) if (r.status === 'rejected') dat(false, r.reason.stack); if (lam.includes('nhip')) await nhip(9).catch(e => dat(false, e.stack)); console.log(loi ? loi + ' mục hỏng' : 'Đạt hết'); process.exit(loi ? 1 : 0);
});
