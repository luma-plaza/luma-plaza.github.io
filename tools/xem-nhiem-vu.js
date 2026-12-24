#!/usr/bin/env node
/* Soi trang Nhiệm vụ và Thành tích của LUMA CARD: huy hiệu, chi tiết, nhận, rương, đi làm ngay. Không cần mạng.
     node tools/xem-nhiem-vu.js <thư-mục-ảnh> [en]      ba cỡ điện thoại chạy cùng lúc, khoảng nửa phút */
const DUONG = require('./duong.js'), { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
const OUT = process.argv[2] || '', EN = process.argv[3] === 'en', I = process.argv[4], CO = [[360, 640], [390, 844], [412, 915]], nghi = ms => new Promise(r => setTimeout(r, ms));
if (OUT) fs.mkdirSync(OUT, { recursive: true });
if (I === undefined) Promise.all(CO.map((_, i) => new Promise(r => spawn(process.execPath, [__filename, OUT, EN ? 'en' : 'vi', String(i)], { stdio: 'inherit' }).on('exit', r)))).then(m => { console.log(m.some(Boolean) ? 'CÓ LỖI' : 'TẤT CẢ ĐẠT'); process.exit(m.some(Boolean) ? 1 : 0); });
else (async () => {
  const [w, h] = CO[+I], ten = w + 'x' + h, CONG = 9921 + (+process.env.LECH || 0) + +I, KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', m4a: 'audio/mp4', mp3: 'audio/mpeg' };
  const gui = [], BAN = () => ({ ok: true, code: 'AAAA2222', name: 'Sep', nk: gui.some(b => b.a === 'addset' && !b.on), reqIn: [], reqOut: [], inv: [], chan: [{ code: 'CCCC4444', name: 'Người Cũ', av: 'p3' }],
    friends: gui.some(b => b.a === 'remove') ? [] : [{ code: 'BBBB3333', name: 'Minh Anh', av: 'linh', rk: 3, lv: 1, fr: 'frame-crown', cd: 'card-theatre', tt: 'title-bluff', on: true, since: Date.now() - 9e9, room: { code: 'ABC234', mode: 'cash', rn: 'Phòng Bạc' }, g: 'poker' }, { code: 'DDDD5555', name: 'Tuấn', av: 'p2', rk: 15, lv: 1, on: false, seen: Date.now() - 7.3e6, since: Date.now() - 9e8 }] });
  const sv = require('http').createServer(async (q, r) => {
    const p0 = decodeURIComponent(q.url.split('?')[0]);
    if (p0 === '/p') { let b = ''; for await (const x of q) b += x; b = JSON.parse(b || '{}'); gui.push(b); r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end(JSON.stringify(b.a === 'inbox' ? {} : BAN())); }
    if (/^\/(cau|rank|loi)$/.test(p0)) { r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end('{}'); }
    const p = DUONG.tep(p0, 'card'); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': KIEU[p.split('.').pop()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(p).pipe(r);
  });
  await new Promise(r => sv.listen(0, '127.0.0.1', r)); const WEB = 'http://127.0.0.1:' + sv.address().port;
  const ch = spawn(CHROME, [...require('./cua-so.js')(+I), '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--remote-debugging-port=' + CONG, '--user-data-dir=' + require('./cua-so.js').dir('lpnv-'), '--no-first-run', '--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=d3d11', '--enable-unsafe-swiftshader', '--touch-events=enabled', 'about:blank'], { stdio: 'ignore' });
  let hong = 0; const ok = (t, c, x) => { if (!c) hong++; console.log((c ? 'đạt   ' : 'HỎNG  ') + ten + ' ' + t + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); };
  setTimeout(() => { console.log('HỎNG  ' + ten + ' quá 150 giây'); ch.kill(); process.exit(1); }, 150000).unref();
  let t; for (let k = 0; k < 80 && !t; k++) { await nghi(200); try { t = (await (await fetch('http://127.0.0.1:' + CONG + '/json')).json()).find(x => x.type === 'page'); } catch (e) {} }
  const ws = new WebSocket(t.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
  ws.onmessage = e => { const d = JSON.parse(e.data); if (cho.has(d.id)) { cho.get(d.id)(d.result || {}); cho.delete(d.id); } if (d.method === 'Runtime.exceptionThrown') ok('lỗi trang', false, ((d.params.exceptionDetails.exception || {}).description || d.params.exceptionDetails.text).slice(0, 300)); if (d.method === 'Network.responseReceived' && d.params.response.status === 404) ok('thiếu tệp', false, d.params.response.url); };
  const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true, userGesture: true }); return r.exceptionDetails ? 'LỖI ' + ((r.exceptionDetails.exception || {}).description || '') : r.result && r.result.value; };
  const doi = async (s, ms = 9000) => { let v; for (const t0 = Date.now(); Date.now() - t0 < ms;) { v = await js(s); if (v && !String(v).startsWith('LỖI')) return v; await nghi(120); } return false; };
  const bam = s => js(`(()=>{const e=document.querySelector(${JSON.stringify(s)});if(!e)return false;e.click();return true})()`);
  const CAM = /Plaza|LUMA World/i, AUDIT = fs.readFileSync(path.join(__dirname, 'audit-ui.js'), 'utf8');
  const man = async (n, che) => {
    await nghi(500); if (OUT) { const r = await cmd('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, n + '-' + ten + '.png'), Buffer.from(r.data, 'base64')); }
    const chu = String(await js('document.body.innerText')), m = chu.match(CAM); ok(n + ': không nhắc World', !m, m && chu.slice(Math.max(0, m.index - 40), m.index + 40));
    if (che) await js(`document.querySelectorAll(${JSON.stringify(che)}).forEach(e=>e.style.visibility='hidden')`);
    const r = JSON.stringify(await js(`(async()=>eval(${JSON.stringify(AUDIT)}))()`)); ok(n + ': soi giao diện', /KHÔNG THẤY LỖI/.test(r), r && r.slice(0, 900));
    if (che) await js(`document.querySelectorAll(${JSON.stringify(che)}).forEach(e=>e.style.visibility='')`);
  };
  await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Network.setBlockedURLs', { urls: ['*workers.dev*', '*accounts.google.com*'] });
  await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true }); await cmd('Emulation.setTouchEmulationEnabled', { enabled: true });
  const E = require('../chung/core/economy.js'), s0 = E.fresh(), hn = new Date().toLocaleDateString('sv-SE'); s0.chips = 9e5; s0.days = 21; s0.login = { day: hn, streak: 3 }; delete s0.login.day; Object.assign(s0.stats, { hand: 412, win: 96, sd: 40, bluff: 3, allin: 12, sng: 6, coach: 8, throw: 22 }); s0.owned = { 'frame-gold': 1, 'card-garden': 1, 'felt-moss': 1, 'av-s3': 1 }; s0.eq = Object.assign({}, E.DEFAULT, { frame: 'frame-gold', card: 'card-garden' }); s0.side.prog['a-bluff'] = 3;
  const NAP = { lpTuoi: '{"n":"lon","t":0}', lpPokerTut: '1', lpName: 'Sep Duy', lpWallet: E.pack(s0), lpMe: JSON.stringify({ c: 'AAAA2222', k: 'x'.repeat(48) }), lpPrefs: JSON.stringify(Object.assign({ music: true, sfx: false }, EN ? { lang: 'en' } : {})) };
  await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `(()=>{let m;Object.defineProperty(window,'LumaMay',{configurable:true,get:()=>m,set:v=>{v.that=v.api=${JSON.stringify(WEB)};m=v}});if(!localStorage.daNap){localStorage.daNap=1;Object.assign(localStorage,${JSON.stringify(NAP)})}})()` });
  const Y = `!!(window.G&&G.sanh3)`, nha = `!document.getElementById('pgHome').hidden&&!document.getElementById('lobby').hidden`, sk = `!document.getElementById('pgSk').hidden`;
  const mo = async q => { await cmd('Page.navigate', { url: WEB + '/index.html?srv=' + encodeURIComponent(WEB) + q }); await nghi(500); return doi(`!!(window.G&&G.moShop&&!document.getElementById('lobby').hidden&&document.body.classList.contains('skinned'))`, 20000); };
  const anh = async n => { if (OUT) { const r = await cmd('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, n + '-' + ten + '.png'), Buffer.from(r.data, 'base64')); } };
  const cham = async id => { const [x, y] = await js(`(()=>{const r=G.sanh3.o('${id}');return [r.left,r.top]})()`); await cmd('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await nghi(60); await cmd('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
  const NHAN = `(()=>{const r=[...document.querySelectorAll('#s3Tag button')].map(b=>[b.dataset.st,b.querySelector('b').getBoundingClientRect()]).filter(x=>x[1].width),x=[];for(const [k,a] of r)if(a.left<0||a.right>innerWidth||a.top<0||a.bottom>innerHeight)x.push(k+' ngoài màn');for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++){const a=r[i][1],b=r[j][1];if(a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom)x.push(r[i][0]+' đè '+r[j][0]);}return r.length+(x.length?' '+x.join():'')})()`;
  const Q = `!document.getElementById('pgQuest').hidden`, ghi = s => js(`(()=>{const w=G.api.W(),d=G.api.today();G.api.ECO.record(w,d,${s});G.api.saveW();G.paintQuest()})()`), cuon = y => js(`document.getElementById('pgQuest').scrollTop=${y}`);
  try {
    ok('mở được', await mo('')); await doi(Y, 25000); await doi(`!document.getElementById('checkin').hidden`, 6000); await js(`document.getElementById('checkin').hidden=true;G.nvNhan(LP_TIENTRINH.phang(LP_TIENTRINH.xem(G.api.W(),G.api.today(),LP_RANK.week(Date.now()),{hoc:0,ban:0,bac:20})));G.toiTrang('Quest')`); await nghi(3200); await man('1-viec');
    ok('đủ huy hiệu: 3 việc ngày, 4 việc tuần, 2 rương', await js(`document.querySelectorAll('.nvO3s .nvO').length===3&&document.querySelectorAll('.nvO4s .nvO').length===4&&document.querySelectorAll('.nvRu img').length===2`));
    ok('hình nào cũng tải được', await js(`[...document.querySelectorAll('#nvBox img')].every(e=>e.complete&&e.naturalWidth)`));
    await bam('.nvO3s .nvO[data-xem]'); await nghi(400); ok('chạm việc chưa xong: hiện chi tiết và nút đi làm', await js(`!!document.querySelector('.nvCt [data-di]')`)); await man('2-chitiet'); await cuon(9999); await man('3-cuoi');
    await ghi(`{hand:20,win:9,sd:3,allin:2,sng:1,sngTop:1,throw:3,coach:1,cat5:1}`); await cuon(0); await nghi(300); await man('4-du');
    ok('từng bước: AI Tool tính được, qua được bước 3', await js(`(()=>{const w=G.api.W(),d=G.api.today(),E=G.api.ECO;for(let i=0;i<2;i++){E.record(w,d,{hand:1,win:1});E.claim(w,d,'main',E.quests(w,d).main.id)}E.record(w,d,{coach:1});return !!E.claim(w,d,'main','m3')&&E.quests(w,d).main.id==='m4'})()`));
    const c0 = await js('G.api.W().chips'), n0 = await js(`document.querySelectorAll('.nvO3s [data-k]').length`); await bam('.nvO3s [data-k]'); ok('chạm huy hiệu sáng là nhận', await doi(`G.api.W().chips>${c0}`)); ok('còn lại đúng số', n0 === 3 && await js(`document.querySelectorAll('.nvO3s [data-k]').length===2`), n0);
    await nghi(2600); await bam('.nvRu.co button'); await nghi(600); await anh('5-ruong'); await nghi(2500);
    await bam('[data-nt=tich]'); await nghi(400); await cuon(0); await man('6-thanhtich'); await cuon(520); await man('7-thanhtich'); await cuon(99999); await man('8-thanhtich');
    ok('đủ 25 thành tích', await js(`document.querySelectorAll('.tuong .nvO').length===25`));
    await js(`G.openProf('ach')`); await nghi(700); await man('9-hoso', '#lobby'); await js('LumaBack.back()'); await nghi(400); await js(`G.toiTrang('Quest')`); await bam('[data-nt=viec]'); await nghi(300);
    if (EN) ok('tiếng Anh: không còn câu thiếu', (await js('LpLang.missing()')).length === 0, await js('LpLang.missing()'));
    await js(`(()=>{const b=document.querySelector('.nvBu [data-di]');b.click()})()`); ok('nút đi làm rời trang Nhiệm vụ', await doi('!(' + Q + ')'));
  } catch (e) { ok('hỏng giữa chừng', false, e.stack); }
  ch.kill(); sv.close(); await nghi(300); process.exit(hong ? 1 : 0);
})();
