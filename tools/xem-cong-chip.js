#!/usr/bin/env node
/* Soi mọi chỗ cộng Chip (game/vao-vi.js) và nhãn POT giữa bàn của LUMA CARD. Không cần mạng.
     node tools/xem-cong-chip.js <thư-mục-ảnh> [en]      ba cỡ điện thoại chạy cùng lúc, khoảng một phút. Chỗ cộng Chip mới: thêm vào đây. */
const DUONG = require('./duong.js'), { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
const OUT = process.argv[2] || '', EN = process.argv[3] === 'en', I = process.argv[4], CO = [[360, 640], [390, 844], [412, 915]], nghi = ms => new Promise(r => setTimeout(r, ms));
if (OUT) fs.mkdirSync(OUT, { recursive: true });
if (I === undefined) Promise.all(CO.map((_, i) => new Promise(r => spawn(process.execPath, [__filename, OUT, EN ? 'en' : 'vi', String(i)], { stdio: 'inherit' }).on('exit', r)))).then(m => { console.log(m.some(Boolean) ? 'CÓ LỖI' : 'TẤT CẢ ĐẠT'); process.exit(m.some(Boolean) ? 1 : 0); });
else (async () => {
  const [w, h] = CO[+I], ten = w + 'x' + h, CONG = 9901 + (+process.env.LECH || 0) + +I, KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', m4a: 'audio/mp4', mp3: 'audio/mpeg' };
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
  const ch = spawn(CHROME, [...require('./cua-so.js')(+I), '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--remote-debugging-port=' + CONG, '--user-data-dir=' + require('./cua-so.js').dir('lpcc-'), '--no-first-run', '--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=d3d11', '--enable-unsafe-swiftshader', '--touch-events=enabled', 'about:blank'], { stdio: 'ignore' });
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
  // chờ chữ "+N" hiện trên màn, đúng số, nằm trong màn hình; xong thì ô ví đúng bằng ví
  const cong = async (ten1, n, chup) => {
    const v = await doi(`(()=>{const e=document.querySelector('.viCong');if(!e)return 0;const r=e.getBoundingClientRect();return JSON.stringify([+e.textContent.replace(/\\D/g,''),r.left>=0&&r.right<=innerWidth&&r.top>=0])})()`, 9000), x = v ? JSON.parse(v) : [0, false];
    ok(ten1 + ': hiện "+' + (n || x[0]) + '" trong màn', (n ? x[0] === n : x[0] > 0) && x[1], x); if (chup) { await nghi(520); await anh(chup); }
    ok(ten1 + ': ô ví đúng số', await doi(`!document.querySelector('.viCong')&&document.getElementById('lChips').textContent===G.api.fmt(G.api.W().chips)`, 7000), await js(`[document.getElementById('lChips').textContent,G.api.fmt(G.api.W().chips)]`));
  };
  try {
    ok('mở được', await mo('')); ok('sảnh 3D dựng xong', await doi(Y, 25000)); await doi(`!document.getElementById('checkin').hidden`, 6000); await js(`document.getElementById('checkin').hidden=true`); await nghi(300);
    ok('mở sảnh: không tự hiện cộng Chip', !await js(`!!document.querySelector('.viCong')`));
    await cham('ket'); await cong('Két chip', E.CHEST.chips, '1-ket');
    await js(`G.showCheckin()`); await nghi(500); const cg = await js(`+document.getElementById('ciGo').textContent.replace(/\\D/g,'')`); await bam('#ciGo'); await cong('Điểm danh', 0, '2-diemdanh');
    await js(`G.toiTrang('Quest')`); await nghi(700); if (await js(`!!document.getElementById('nvAll')`)) { await bam('#nvAll'); await cong('Nhiệm vụ', 0, '3-nhiemvu'); } else ok('Nhiệm vụ có gì để nhận', false); await js('LumaBack.back()'); await nghi(500);
    await js(`(()=>{const w=G.api.W();w.chips=500;G.api.saveW();G.api.paintLobby()})()`); await nghi(300); await bam('#bailB'); await cong('Cứu trợ', E.BAIL.amount, '4-cuutro');
    await js(`(()=>{G.api.W().chips+=1234;G.api.saveW();LumaReward.show({title:'Thử',chips:1234});G.api.paintLobby()})()`); await nghi(700); ok('đang có bảng che: đợi', !await js(`!!document.querySelector('.viCong')`)); await nghi(3000); await cong('Sau bảng quà', 1234);
    // bàn chơi: POT luôn có, bằng tổng chip mọi người đã bỏ ra
    await js(`G.api.W().chips=9e5;G.api.saveW();G.api.paintLobby();localStorage.lpNan='0'`); await nghi(300); await js(`G.api.startSession('cash',LP_MODES.CASH[2],150000)`); ok('vào bàn', await doi(`!document.getElementById('table').hidden`, 9000));
    await js(`window.__p={n:0,sai:[],trong:0};window.__t=setInterval(()=>{const h=G.T&&G.T.hand;if(!h||h.done||!G.disp||!G.disp.bet)return;const d=G.disp,t=Math.round((d.pot||0)+(d.bay||0)+d.bet.reduce((a,b)=>a+b,0)),e=document.querySelector('#pot b');if(!t)return;__p.n++;if(!e||getComputedStyle(document.getElementById('pot')).opacity<.05)__p.trong++;const that=h.p.reduce((a,p)=>a+(p?p.total:0),0);if(t>that)__p.sai.push([t,that])},120);window.__b=setInterval(()=>{const sq=document.getElementById('sqGo')||[...document.querySelectorAll('#squeeze button')].pop();if(sq&&sq.getClientRects().length)sq.click();const x=[...document.querySelectorAll('#actions button')].find(e=>e.getClientRects().length&&/^(XEM|THEO|CHECK|CALL)/i.test(e.innerText.trim()));if(x)x.click()},500)`);
    ok('trước flop đã có số POT', await doi(`!(G.disp&&G.disp.board.length)&&!!document.querySelector('#pot b')&&document.querySelector('#pot b').textContent!==''`, 8000)); await nghi(600); await anh('5-pot-truoc-flop');
    await doi(`G.disp&&G.disp.board&&G.disp.board.length>=3`, 20000); await nghi(500); await anh('6-pot-flop'); ok('có người thắng: ghế hiện "+"', await doi(`!!document.querySelector('.seat .gain')`, 60000)); await nghi(250); await anh('7-thang');
    const p = await js('__p'); ok('POT hiện suốt ván, không vượt số chip đã bỏ ra', p.n > 20 && p.trong <= p.n / 60 && !p.sai.length, [p.n, p.trong, p.sai.slice(0, 3)]);
    await js(`clearInterval(__b);clearInterval(__t);G.imPhien=true;LumaBack.back()`); await nghi(700); await js(`(()=>{const b=[...document.querySelectorAll('.cfm:not(.out) button')].find(b=>/Rời|Leave/i.test(b.textContent));if(b)b.click()})()`); if (await doi(nha, 12000)) await cong('Chip từ bàn về ví', 0, '8-ve'); else ok('về sảnh', false);
    // bảng kết giải
    await js(`(()=>{const p=G.api.panel('<h2>Hạng 2/6</h2>'+G.thuong(45000)+'<div class="btns"><button class="gold">OK</button></div>');G.demThuong(p,45000)})()`); await nghi(1300); await anh('9-giai'); ok('bảng kết giải: đủ số', (await js(`document.querySelector('.viThuong b').textContent.replace(/\\D/g,'')`)) === '45000');
    if (EN) ok('tiếng Anh: không còn câu thiếu', (await js('LpLang.missing()')).length === 0, await js('LpLang.missing()'));
  } catch (e) { ok('hỏng giữa chừng', false, e.stack); }
  ch.kill(); sv.close(); await nghi(300); process.exit(hong ? 1 : 0);
})();
