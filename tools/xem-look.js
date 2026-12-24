#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Xem LUMA Look chạy thật bằng Chrome ẩn, CÓ chuyển động (khung trình duyệt của app theo cài đặt "giảm hiệu ứng" của Windows nên không thấy).
   Chạy: node tools/xem-look.js <thư-mục-ảnh>. Chụp chuyển cảnh 5 chất liệu, nối hai trang, nhận thưởng, màn chờ/bảng ở 3 cỡ; in lỗi trang và audit-ui. */
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const OUT = process.argv[2] || '.', PHAN = process.argv[3] === 'tat-ca' ? undefined : process.argv[3], CONG = 9477 + (+PHAN || 0), B = 'http://127.0.0.1:' + (CONG + 100) + '/', nghi = ms => new Promise(r => setTimeout(r, ms));
if (PHAN === undefined) Promise.all((process.argv[4] || '0,1,2,3,4,5,6,7').split(',').map(i => new Promise(r => spawn(process.execPath, [__filename, OUT, String(i)], { stdio: 'inherit' }).on('exit', r)))).then(m => process.exit(m.some(Boolean) ? 1 : 0));
else (async () => {
  const GOC = path.join(__dirname, '..'), dir = require('./cua-so.js').dir('lplook-'), KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', woff2: 'font/woff2', glb: 'model/gltf-binary', m4a: 'audio/mp4' };
  const sv = require('http').createServer((q, r) => { const p = DUONG.join(decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': KIEU[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(CONG + 100, '127.0.0.1');
  const ch = spawn(CHROME, [...require('./cua-so.js')(), '--mute-audio', '--remote-debugging-port=' + CONG, '--user-data-dir=' + dir, '--no-first-run', '--touch-events=enabled', '--enable-unsafe-swiftshader', 'about:blank'], { stdio: 'ignore' });
  let loi = 0;
  try {
    let tg; for (let i = 0; i < 50 && !tg; i++) { await nghi(200); try { tg = (await (await fetch('http://127.0.0.1:' + CONG + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
    const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.method === 'Runtime.exceptionThrown') { loi++; const x = d.params.exceptionDetails; console.log('LỖI TRANG', x.url, x.lineNumber, (x.exception && x.exception.description || x.text).slice(0, 300)); } if (cho.has(d.id)) { cho.get(d.id)(d.result || d.error); cho.delete(d.id); } };
    const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(s.slice(0, 120) + ' → ' + (r.exceptionDetails.exception || {}).description); return r.result && r.result.value; };
    const anh = async n => fs.writeFileSync(path.join(OUT, n + '.jpg'), Buffer.from((await cmd('Page.captureScreenshot', { format: 'jpeg', quality: 80 })).data, 'base64'));
    const mo = async (u, w = 390, h = 844, cho = 1800) => { await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true }); await cmd('Page.navigate', { url: B + u }); await nghi(cho); };
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: "try{localStorage.setItem('lpPokerTut','2');localStorage.setItem('lpTuoi',JSON.stringify({n:'lon',t:0}));localStorage.setItem('lpGuide',JSON.stringify({off:1}))}catch(e){}" });
    const kiem = async t => { const r = await js(`(async()=>{const s=await (await fetch('/tools/audit-ui.js')).text();const v=await (0,eval)(s);return typeof v==='string'?v:JSON.stringify(v)})()`); console.log('[' + t + '] ' + String(r).replace(/\n/g, ' | ').slice(0, 500)); };
    if (PHAN === '0') {                                     // chất liệu + nối trang
      await mo('index.html?lobby=2d');
      for (const k of ['water', 'cards', 'blocks', 'candy', 'chem', 'doors']) { for (const [a, b] of [[.35, 0], [.65, 0], [1, 0], [1, .35], [1, .65]]) { await js(`LumaScene._paint('${k}',${a},${b})`); await anh(`canh-${k}-${a}-${b}`); } console.log(k, 'ms/khung', await js(`(()=>{const t=performance.now();for(let i=0;i<30;i++)LumaScene._paint('${k}',.6,0);return ((performance.now()-t)/30).toFixed(1)})()`)); }
      await js('LumaScene._off()');
    }
    if (PHAN === '5') {
      for (const [n, nut] of [['swim', 'btnPlaySwim'], ['poker', 'btnPlayPoker'], ['bonbon', 'btnPlayBonbon'], ['slice', 'btnPlaySlice'], ['blocks', 'btnPlayBlocks'], ['fish', 'btnPlayReef']]) {
        await mo('index.html?lobby=2d'); await js(`document.getElementById('${nut}').click()`); let che = 0; for (let i = 0; i < 40; i++) { await nghi(100); const o = await js(`[document.body?location.pathname:'',!!document.getElementById('lpSceneCv')]`).catch(() => null); if (o && o[0].includes('/' + n + '/')) { if (o[1]) che++; else { console.log('vào', n, 'sau', (i + 1) * 100, 'ms, lớp phủ nối trang:', che > 0); break; } } if (i === 39) { console.log('HỎNG vào', n); loi++; } }
      }
      await js(`document.querySelector('.bxBack,[href="../index.html"]').click()`); await nghi(600); await js(`(document.querySelector('.cfmOk')||{click(){}}).click()`); await nghi(3500); console.log('về từ Reef:', await js('location.pathname+" phủ="+!!document.getElementById("lpSceneCv")'));
    }
    if (PHAN === '1') {                                     // nhận thưởng + luồng thật
      await mo('index.html?lobby=2d'); await js(`document.getElementById('evBan').click()`); await nghi(120); await anh('bang-1'); await nghi(120); await anh('bang-2'); await nghi(900); await anh('bang-3');
      await js(`document.getElementById('ciGo').click()`); for (const t of [180, 250, 500, 700]) { await nghi(t); await anh('thuong-diemdanh-' + t); } await js(`document.querySelector('.lkRw').click()`); await nghi(450); await anh('thuong-bay'); await nghi(1500); console.log('ví sau điểm danh', await js(`document.getElementById('vGold').textContent+' còn lớp thưởng='+!!document.querySelector('.lkRw')`));
      await js(`LumaReward.show({title:'Vòng quay may mắn',name:'JACKPOT +10 Vàng',gold:10,tier:5})`.replace(/^/, 'void ')); await nghi(1500); await anh('thuong-5');
      await mo('poker/index.html', 390, 844, 2500);
      await js(`[...document.querySelectorAll('#ltabs button')][0].click()`); await nghi(1500); await anh('shop'); await js(`document.querySelector('.shi').click()`); await nghi(900); await anh('shop-mon');
    }
    if (+PHAN >= 2 && +PHAN <= 4) for (const [w, h] of [[[360, 640], [390, 844], [412, 915]][PHAN - 2]]) {
      const c = '-' + w;
      for (const [n, u, t] of [['plaza', 'index.html?lobby=2d', 1800], ['caidat', 'index.html?lobby=2d&open=settings', 1800], ['nhiemvu', 'index.html?lobby=2d&open=quests', 1800], ['swim', 'swim/index.html', 4500], ['blocks', 'blocks/index.html', 2500], ['bonbon', 'bonbon/index.html', 2500], ['reef', 'fish/index.html', 2500], ['poker', 'poker/index.html', 2500]]) { await mo(u, w, h, t); await anh(n + c); await kiem(n + c); }
      await mo('index.html?lobby=2d', w, h); await js(`document.getElementById('lkBan').click()`); await nghi(1200); await anh('vongquay' + c); await kiem('vongquay' + c);
      await mo('poker/index.html', w, h, 2500); await js(`document.querySelector('.room.tile').click()`); await nghi(1100); await anh('muavao' + c); await kiem('muavao' + c);
      await mo('swim/index.html', w, h, 3500); await js(`document.querySelector('.bxBack,a[href="../index.html"]').click()`); await nghi(900); await anh('xacnhan' + c); await kiem('xacnhan' + c);
    }
    if (PHAN === '6') {                                     // bàn Poker, mua Shop thật, hết ván Bonbon/Blocks
      await mo('poker/index.html', 390, 844, 2200); await js(`document.querySelector('.room.tile').click()`); await nghi(700); await js(`document.getElementById('biGo').click()`); await nghi(9000); await anh('ban-poker'); await mo('poker/index.html', 390, 844, 2200); await js(`document.getElementById('lGold').click()`); await nghi(1100); await anh('doi-vang');
      await mo('privacy.html', 390, 844, 500); await js(`localStorage.setItem('lpSharedWallet',JSON.stringify({chips:50000,gold:5000,updatedAt:Date.now()+1e6,source:'plaza'}))`); await mo('poker/index.html', 390, 844, 2500);
      await js(`[...document.querySelectorAll('#ltabs button')][0].click()`); await nghi(1000); await js(`document.querySelector('.shi').click()`); await nghi(500); await js(`document.getElementById('shBuy').click()`); await nghi(500); await js(`(document.querySelector('.cfmOk')||{click(){}}).click()`); await nghi(1500); await anh('shop-mua');
      await js(`document.querySelector('.lkRw')&&document.querySelector('.lkRw').click()`); await nghi(700); await anh('shop-sau');
      await mo('blocks/index.html', 390, 844, 2000); await js(`document.getElementById('goBtn').click()`); await nghi(5000); await anh('blocks-choi');
    }
    if (PHAN === '7') {                                     // Sảnh 3D → game, tự hạ mức đồ họa (máy vẽ bằng CPU nên chắc chắn chậm), chỉnh đồ họa trong Swim
      await mo('sanh3d/index.html', 390, 844, 9000); await anh('sanh3d'); await js(`SANH3D.enter('blocks')`); for (let i = 0; i < 40; i++) { await nghi(250); const o = await js(`[location.pathname,!!document.getElementById('lpSceneCv')]`).catch(() => null); if (o && (o[1] || /blocks/.test(o[0]))) { console.log('3D → ' + o); await anh('3d-sang-game'); break; } if (i === 39) console.log('3D: không bấm được khu', JSON.stringify(o)); }
      // độ mượt: CPU chậm 4 lần (gần điện thoại tầm trung), màn 3x
      await cmd('Emulation.setCPUThrottlingRate', { rate: 4 });
      const nhip = `(async ms=>{let a=[],p=performance.now();const e=p+ms;await new Promise(r=>{(function f(n){a.push(n-p);p=n;n<e?requestAnimationFrame(f):r()})(p)});a=a.slice(2).sort((x,y)=>x-y);return (1000*a.length/a.reduce((x,y)=>x+y)).toFixed(0)+' fps, khung tệ nhất '+a[a.length-1].toFixed(0)+' ms'})`;
      await mo('index.html?lobby=2d', 390, 844, 2500); await js(`document.getElementById('evBan').click()`); await nghi(1500);     // lần đầu Chrome còn nguội, không tính
      for (const [t, u, m, ms] of [['mở bảng điểm danh', 'index.html?lobby=2d', `document.getElementById('evBan').click()`, 1500], ['nhận thưởng', 'index.html?lobby=2d', `LumaReward.show({title:'x',gold:10,tier:5})&&0`, 2000], ['chuyển cảnh kẹo', 'index.html?lobby=2d', `LumaScene._paint('candy',1,0)`, 1000], ['phủ nước', 'index.html?lobby=2d', `(()=>{let i=0;(function f(){LumaScene._paint('water',(i++%30)/30,0);i<60?requestAnimationFrame(f):0})()})()`, 1000]]) {
        await cmd('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true }); await cmd('Page.navigate', { url: B + u }); await nghi(2500); console.log('CPU/4 · ' + t + ':', await js(`(${m}, ${nhip}(${ms}))`)); }
      await cmd('Emulation.setCPUThrottlingRate', { rate: 20 }); await mo('swim/index.html', 390, 844, 6000); await js(`document.getElementById('goBtn').click()`); await nghi(16000); console.log('máy bị làm chậm 20 lần, mức tự chọn:', await js(`LumaGfx.tier()+' nhớ='+localStorage.lpGfxAuto`)); await anh('swim-choi');
    }
    ws.close();
  } catch (e) { console.log('LỖI', e.message); loi++; } finally { sv.close(); ch.kill(); await nghi(500); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); } catch (e) {} }
  process.exit(loi ? 1 : 0);
})();
