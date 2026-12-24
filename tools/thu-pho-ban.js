#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Thử đi phố cùng bạn bằng hai Chrome ẩn (An, Bình) với máy chủ thử trên máy.
   Trước đó: cd server; npx wrangler dev --port 8787 (cổng khác thì đặt CONG=…). Chạy: node tools/thu-pho-ban.js <thư-mục-ảnh> - 390x844
   Kiểm: thấy nhau, đi theo nhau, cử chỉ, câu chào, đổi đồ, thăm nhà, rủ, đấu Blocks, mời ra, rời phố, đứng yên không gửi tin. */
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
const ANH = process.argv[2] || os.tmpdir(), MUC = (process.argv[3] || 'blocks,bonbon,slice,roe,fish,swim,poker').split(','), [W, H] = (process.argv[4] || '390x844').split('x').map(Number), CONG = process.env.CONG || '8787', API = 'http://127.0.0.1:' + CONG;
const nghi = ms => new Promise(r => setTimeout(r, ms)), GOC = path.join(__dirname, '..'), KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', wasm: 'application/wasm' };
const P = 9900 + Math.floor(Math.random() * 60), CW = P + 100, U = 'http://127.0.0.1:' + CW + '/';
const sv = http.createServer((q, r) => { let p = DUONG.join(decodeURIComponent(q.url.split('?')[0])); if (p.endsWith(path.sep)) p += 'index.html'; if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': KIEU[p.split('.').pop()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); if (/may-chu\.js$/.test(p)) return r.end(fs.readFileSync(p, 'utf8').replaceAll('8787', CONG)); fs.createReadStream(p).pipe(r); }).listen(CW, '127.0.0.1');
let hong = 0; const ok = (t, b, them) => { if (!b) hong++; console.log((b ? 'đạt   ' : 'HỎNG  ') + t + (b || them === undefined ? '' : ' → ' + JSON.stringify(them).slice(0, 400))); };
const api = (m, a, b) => fetch(API + '/p', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ a, c: m && m.c, k: m && m.k }, b)) }).then(r => r.json());
async function may(ten, cong, me) {
  const dir = require('./cua-so.js').dir('lpxem-'), ch = spawn(CHROME, [...require('./cua-so.js')(), '--mute-audio', '--remote-debugging-port=' + cong, '--user-data-dir=' + dir, '--no-first-run', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' });
  let tg; for (let i = 0; i < 60 && !tg; i++) { await nghi(200); try { tg = (await (await fetch('http://127.0.0.1:' + cong + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
  const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(), khung = [], goi = []; let id = 0; await new Promise(r => ws.onopen = r);
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { cho.get(d.id)(d.result || { exceptionDetails: d.error }); cho.delete(d.id); }
    if (d.method === 'Runtime.exceptionThrown') { const x = d.params.exceptionDetails; ok(ten + ': lỗi trang', false, (x.url || '') + ':' + x.lineNumber + ' ' + ((x.exception || {}).description || x.text)); }
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') ok(ten + ': console.error', false, d.params.args.map(a => a.description || a.value));
    if (d.method === 'Network.webSocketFrameReceived') khung.push(d.params.response.payloadData);
    if (d.method === 'Network.requestWillBeSent') goi.push(d.params.request.url); if (d.method === 'Network.webSocketCreated') goi.push(d.params.url); };
  const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const o = { khung, goi, cmd, js: async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true, userGesture: true, timeout: 9000 }); return r.exceptionDetails ? 'LỖI ' + JSON.stringify((r.exceptionDetails.exception || r.exceptionDetails).description || r.exceptionDetails) : r.result.value; },
    di: async u => { await cmd('Page.navigate', { url: U + u + (u.includes('?') ? '&' : '?') + 'srv=dev' }); },
    cham: async (x, y) => { await cmd('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 }); await cmd('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 }); },
    nut: async s => { const p = await o.js(`(e=>{if(!e)return null;const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,t=document.elementFromPoint(x,y);return {x,y,che:!(t&&(t===e||e.contains(t)))}})(document.querySelector(${JSON.stringify(s)}))`); if (!p || p.che) { ok(ten + ': bấm được ' + s, false, p); return; } await o.cham(p.x, p.y); },
    anh: async n => { const r = await cmd('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(ANH, n + '.png'), Buffer.from(r.data, 'base64')); },
    doi: async (s, ms) => { let v; for (let t = 0; t < (ms || 15000); t += 200) { v = await o.js(s); if (v && !String(v).startsWith('LỖI')) return v; await nghi(200); } return v; },
    tat: () => { ch.kill(); setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {} }, 500); } };
  await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Network.setBlockedURLs', { urls: ['*workers.dev*', '*accounts.google.com*'] });
  await cmd('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: true });
  await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `if(!/xem=1/.test(location.search))try{localStorage.setItem('lpGuide',JSON.stringify({off:1}));localStorage.setItem('lpTuoi','{"n":"lon","t":0}');localStorage.setItem('lpMe',${JSON.stringify(JSON.stringify(me))});localStorage.setItem('lpName',${JSON.stringify(ten)})}catch(e){}` });
  return o;
}
let thoi = () => { sv.close(); console.log(hong + ' LỖI'); process.exit(1); };
(async () => {
  fs.mkdirSync(ANH, { recursive: true }); 
  const mk = async name => { const k = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''), r = await api(null, 'hello', { name, av: 'p1', k }); return { c: r.code, k: r.k || k }; }, mA = await mk('An'), mB = await mk('Bình');
  await api(mA, 'add', { to: mB.c }); const nhanLoi = await api(mB, 'accept', { from: mA.c }); ok('An và Bình là bạn', !nhanLoi.err && !!mA.c && !!mB.c, nhanLoi); if (hong) return thoi();
  const cong = 9500 + Math.floor(Math.random() * 200) * 2, [A, B] = await Promise.all([may('An', cong, mA), may('Bình', cong + 1, mB)]), cu = thoi; thoi = () => { A.tat(); B.tat(); setTimeout(cu, 700); };
  const san = `document.body.classList.contains('san')&&!PHO.khoa`, ban = `PHO.chung.ds.values().next().value`;
  await A.di('pho/index.html?o=1,16,0'); ok('An ra phố', await A.doi(san, 40000)); ok('phố của An mở cho bạn sang', await A.doi(`PHO.chung.pho&&PHO.chung.pho.nha&&PHO.chung.ws.readyState===1`, 12000));
  await B.di('pho/index.html?ban=' + mA.c); ok('Bình ra phố', await B.doi(san, 40000)); ok('Bình sang phố An', await B.doi(`PHO.chung.ds.size===1&&!PHO.chung.pho.nha`, 12000), await B.js(`document.getElementById('bao').textContent`)); ok('An thấy Bình', await A.doi(`PHO.chung.ds.size===1`, 8000)); if (hong) return thoi();
  ok('Bình đứng cạnh An, không phải tìm', await B.doi(`${ban}.thay&&Math.hypot(${ban}.ng.x-PHO.toi.ng.x,${ban}.ng.z-PHO.toi.ng.z)<3`, 8000), await B.js(`JSON.stringify([${ban}.ng,PHO.toi.ng])`)); await nghi(1500); await Promise.all([A.anh('1-A'), B.anh('1-B')]);
  { const a = JSON.parse(await B.js(`JSON.stringify([PHO.toi.ng.x,PHO.toi.ng.z])`)), b = JSON.parse(await A.js(`JSON.stringify([${ban}.ng.x,${ban}.ng.z])`)); ok('An thấy Bình đúng chỗ Bình đứng', Math.hypot(a[0] - b[0], a[1] - b[1]) < .3, [a, b]); }
  ok('tên thật trên đầu bạn', await A.js(`${ban}.nhan.textContent.trim()`) === 'Bình');
  await A.js(`PHO.diDen(1,6,null)`); await nghi(1300); await B.anh('2-B-di'); await A.doi(`!PHO.lo`, 9000); await nghi(900); const vA = JSON.parse(await A.js(`JSON.stringify([PHO.toi.ng.x,PHO.toi.ng.z])`)), vB = JSON.parse(await B.js(`JSON.stringify([${ban}.ng.x,${ban}.ng.z])`)); ok('An đi tới đâu Bình thấy tới đó', Math.hypot(vA[0] - vB[0], vA[1] - vB[1]) < .3 && vA[1] < 8, [vA, vB]);
  await nghi(1500); const n0 = B.khung.length; await nghi(3000); ok('cả hai đứng yên: không gửi tin nào', B.khung.slice(n0).filter(x => /"t":"v"/.test(x)).length === 0, B.khung.slice(n0));
  await B.nut('#vayTay'); await nghi(500); await B.anh('3-B-chao'); ok('nút vẫy tay mở câu chào', await B.js(`document.querySelectorAll('.bpC button').length`) === 8); await B.js(`document.querySelectorAll('.bpC button')[1].click()`); ok('An thấy câu của Bình', await A.doi(`/Theo mình nhé/.test(${ban}.nhan.textContent)&&${ban}.nhan.classList.contains('noiCau')`, 4000)); await nghi(300); await A.anh('4-A-cau');
  await B.js(`document.getElementById('vayTay').click()`); await nghi(200); await B.js(`document.querySelectorAll('.bpO button')[2].click()`); ok('cử chỉ của Bình tới An', await A.doi(`${ban}.cuChi==='nhay'`, 3000));
  await B.js(`(l=>{l.mac=PhoDo.donMac({...l.mac,ao:'ao-thun',mAo:3});localStorage.setItem('lpPhoState',JSON.stringify(l))})(PhoDo.docLuu(JSON.parse(localStorage.getItem('lpPhoState')||'null')))`);
  await A.js(`PHO.chung.chamVao(${ban})`); await nghi(500); await A.anh('5-A-ban'); ok('chủ phố có nút mời ra', await A.js(`[...document.querySelectorAll('.bpO b')].map(b=>b.textContent).join()`) === 'Vẫy tay,Đấu Blocks,Thăm nhà,Mời ra', await A.js(`[...document.querySelectorAll('.bpO b')].map(b=>b.textContent).join()`));
  await A.js(`document.querySelectorAll('.bpO button')[2].click()`); ok('An vào thăm nhà Bình', await A.doi(`!!PHO.phong&&!PHO.ban`, 9000)); await nghi(1200); await A.anh('6-A-nha'); ok('nhà của bạn chỉ để xem', await A.js(`document.querySelector('.cBay').hidden&&getComputedStyle(document.querySelector('.cBay')).display==='none'`)); await A.js(`LumaBack.back()`); ok('ra khỏi nhà vẫn đứng chỗ cũ, vẫn đi cùng', await A.doi(`!PHO.phong&&!PHO.ban&&PHO.chung.ds.size===1&&Math.abs(PHO.toi.ng.z-6)<1.5`, 9000), await A.js(`JSON.stringify([PHO.toi.ng,PHO.chung.ds.size])`));
  await A.js(`PHO.chung.mo()`); await nghi(500); await A.anh('7-A-ds'); await A.js(`PHO.chung.dong()`);
  await A.js(`PHO.chung.chamVao(${ban});[...document.querySelectorAll('.bpO button')].pop().click()`); ok('mời Bình ra: Bình về phố mình', await B.doi(`PHO.chung.ds.size===0&&PHO.chung.pho&&PHO.chung.pho.nha`, 9000)); ok('An còn một mình', await A.js(`PHO.chung.ds.size`) === 0);
  await A.di('pho/index.html?ban=' + mB.c); await A.doi(san, 40000); ok('An sang phố Bình', await A.doi(`PHO.chung.ds.size===1`, 9000)); ok('đường báo lời mời của An đã nối', await A.doi('LumaFriendsLive.live()', 9000));
  await B.js(`PHO.chung.chamVao(${ban});document.querySelectorAll('.bpO button')[1].click()`); ok('An nhận lời mời đấu Blocks', await A.doi(`(e=>!!e&&e.classList.contains('show')&&/Blocks 1-1/.test(e.textContent))(document.getElementById('flBanner'))`, 8000), [A.khung.slice(-6), await A.js(`document.getElementById('flBanner').outerHTML.slice(0,300)`), await A.js(`LumaFriendsLive.live()`)]); let vaoP = false; for (let i = 0; i < 50 && !vaoP; i++) { vaoP = B.goi.some(u => /\/duel\/[A-Z0-9]{6}\/ws/.test(u)); await nghi(200); } ok('Bình vào phòng đấu chờ sẵn', vaoP); await A.anh('8-A-moi'); ok('Bình rời phố thì An về phố mình', await A.doi(`PHO.chung.ds.size===0&&PHO.chung.pho&&PHO.chung.pho.nha`, 12000));
  const f = (await api(mB, 'me', { full: 1 })).friends[0]; ok('danh sách bạn ghi An đang ở phố', f.g && f.g.g === 'pho', f.g);
  A.tat(); B.tat(); sv.close(); console.log(hong ? hong + ' LỖI' : 'ĐẠT'); setTimeout(() => process.exit(hong ? 1 : 0), 800);
})();
