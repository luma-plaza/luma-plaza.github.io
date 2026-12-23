#!/usr/bin/env node
/* Thử xem bạn chơi bằng hai Chrome ẩn (A chơi, B xem) với máy chủ thử trên máy.
   Trước đó: cd server; npx wrangler dev --port 8787. Chạy: node tools/thu-xem.js <thư-mục-ảnh> [blocks|bonbon|fish|swim|poker|doi|chat…] [rộngxcao]
   Kiểm: B thấy đúng ván của A, trò chuyện, riêng, mời ra, tắt cho xem, theo A sang game khác, dữ liệu của B không đổi, bài úp không lọt ra. */
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
const ANH = process.argv[2] || os.tmpdir(), MUC = (process.argv[3] || 'blocks,bonbon,fish,swim,poker').split(','), [W, H] = (process.argv[4] || '390x844').split('x').map(Number), API = 'http://127.0.0.1:8787';
const nghi = ms => new Promise(r => setTimeout(r, ms)), GOC = path.join(__dirname, '..'), KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', wasm: 'application/wasm' };
const P = 9900 + Math.floor(Math.random() * 60), CW = P + 100, U = 'http://127.0.0.1:' + CW + '/';
const sv = http.createServer((q, r) => { let p = path.join(GOC, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith(path.sep)) p += 'index.html'; if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': KIEU[p.split('.').pop()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(p).pipe(r); }).listen(CW, '127.0.0.1');
let hong = 0; const ok = (t, b, them) => { if (!b) hong++; console.log((b ? 'đạt   ' : 'HỎNG  ') + t + (b || them === undefined ? '' : ' → ' + JSON.stringify(them).slice(0, 400))); };
const api = (m, a, b) => fetch(API + '/p', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ a, c: m && m.c, k: m && m.k }, b)) }).then(r => r.json());
async function may(ten, cong, me) {
  const dir = require('./cua-so.js').dir('lpxem-'), ch = spawn(CHROME, [...require('./cua-so.js')(), '--mute-audio', '--remote-debugging-port=' + cong, '--user-data-dir=' + dir, '--no-first-run', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' });
  let tg; for (let i = 0; i < 60 && !tg; i++) { await nghi(200); try { tg = (await (await fetch('http://127.0.0.1:' + cong + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
  const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(), khung = []; let id = 0; await new Promise(r => ws.onopen = r);
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { cho.get(d.id)(d.result || { exceptionDetails: d.error }); cho.delete(d.id); }
    if (d.method === 'Runtime.exceptionThrown') { const x = d.params.exceptionDetails; ok(ten + ': lỗi trang', false, (x.url || '') + ':' + x.lineNumber + ' ' + ((x.exception || {}).description || x.text)); }
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') ok(ten + ': console.error', false, d.params.args.map(a => a.description || a.value));
    if (d.method === 'Network.webSocketFrameReceived') khung.push(d.params.response.payloadData); };
  const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const o = { khung, cmd, js: async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true, userGesture: true, timeout: 9000 }); return r.exceptionDetails ? 'LỖI ' + JSON.stringify((r.exceptionDetails.exception || r.exceptionDetails).description || r.exceptionDetails) : r.result.value; },
    di: async u => { await cmd('Page.navigate', { url: U + u + (u.includes('?') ? '&' : '?') + 'srv=dev' }); },
    cham: async (x, y) => { await cmd('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 }); await cmd('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 }); },
    nut: async s => { const p = await o.js(`(e=>{if(!e)return null;const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,t=document.elementFromPoint(x,y);return {x,y,che:!(t&&(t===e||e.contains(t)))}})(document.querySelector(${JSON.stringify(s)}))`); if (!p || p.che) { ok(ten + ': bấm được ' + s, false, p); return; } await o.cham(p.x, p.y); },
    anh: async n => { const r = await cmd('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(ANH, n + '.png'), Buffer.from(r.data, 'base64')); },
    doi: async (s, ms) => { let v; for (let t = 0; t < (ms || 15000); t += 200) { v = await o.js(s); if (v && !String(v).startsWith('LỖI')) return v; await nghi(200); } return v; },
    tat: () => { ch.kill(); setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {} }, 500); } };
  await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Network.setBlockedURLs', { urls: ['*workers.dev*', '*accounts.google.com*'] });
  await cmd('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: true });
  await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `if(!/xem=1/.test(location.search))try{localStorage.setItem('lpGuide',JSON.stringify({off:1}));localStorage.setItem('lpMe',${JSON.stringify(JSON.stringify(me))});localStorage.setItem('lpName',${JSON.stringify(ten)})}catch(e){}` });
  return o;
}
const F = s => `(()=>{const w=document.querySelector('#view iframe')&&document.querySelector('#view iframe').contentWindow;if(!w)return null;return (${s})(w)})()`;
// việc A làm để vào ván; B: điều phải thấy
const GAME = {
  blocks: { url: 'blocks/index.html', vao: b => b.nut('#goBtn'), choi: async a => { for (let i = 0; i < 6; i++) { for (const type of ['keyDown', 'keyUp']) await a.cmd('Input.dispatchKeyEvent', { type, key: ' ', code: 'Space', windowsVirtualKeyCode: 32 }); await nghi(400); } }, soc: `document.body.innerText.match(/\\d[\\d.]*/g)`, dau: w => `[...${w}.document.querySelectorAll('canvas')].length` },
  bonbon: { url: 'bonbon/index.html', vao: b => b.js(`document.querySelector('[data-lv]').click()`), choi: async (a, b) => {
    for (let i = 0; i < 4; i++) { await a.doi(`!BONBON_DEBUG.busy`, 8000); await a.js(`(()=>{const D=BONBON_DEBUG,h=D.M.findMove(D.g);if(h)D.tryMove(h.a,h.b)})()`); await nghi(350); if (i === 1) await Promise.all([a.anh('bonbon-no-A'), b.anh('bonbon-no-B')]); }
    await a.doi(`!BONBON_DEBUG.busy`, 9000); await b.doi(F(`w=>!w.BONBON_DEBUG.busy`), 9000); await nghi(700);
    const k = `JSON.stringify([BONBON_DEBUG.g.cells,BONBON_DEBUG.g.score,BONBON_DEBUG.g.moves])`, x = await a.js(k), y = await b.js(F(`w=>w.eval(${JSON.stringify(k)})`)); ok('bàn kẹo hai máy giống nhau từng ô sau 4 nước', x === y && await a.js('BONBON_DEBUG.g.movesUsed') === 4, [await a.js('BONBON_DEBUG.g.movesUsed'), String(x).slice(0, 80), String(y).slice(0, 80)]); } },
  // hai chế độ mới của Bonbon: người xem thấy đúng đơn của khách, đúng bàn câu đố, cả sau khi hoàn tác
  tiem: { url: 'bonbon/index.html', vao: async a => { await a.js(`localStorage.setItem('lpBonbonState',JSON.stringify({v:1,levels:Object.fromEntries(BONBON_LEVELS.slice(0,9).map(l=>[l.id,1])),day:'',goldToday:0}));location.reload()`); await nghi(2500); await a.js(`BONBON_DEBUG.startTiem()`); }, choi: async (a, b) => {
    for (let i = 0; i < 4; i++) { await a.doi(`!BONBON_DEBUG.busy`, 9000); await a.js(`(()=>{const D=BONBON_DEBUG,h=D.M.hint(D.g);D.tryMove(h.a,h.b)})()`); await nghi(350); }
    await a.doi(`!BONBON_DEBUG.busy`, 9000); await b.doi(F(`w=>!w.BONBON_DEBUG.busy&&w.BONBON_DEBUG.g.movesUsed===4`), 9000); await nghi(900);
    const k = `JSON.stringify([BONBON_DEBUG.g.cells,BONBON_DEBUG.g.moves,BONBON_DEBUG.g.tiem.don,[...document.querySelectorAll('#goals [data-m]')].map(e=>e.textContent),document.getElementById('score').textContent])`, x = await a.js(k), y = await b.js(F(`w=>w.eval(${JSON.stringify(k)})`)); ok('Tiệm: bàn, đơn và số trên quầy hai máy giống nhau', x === y && /tiem|\[/.test(x), [String(x).slice(-160), String(y).slice(-160)]); } },
  caudo: { url: 'bonbon/index.html', vao: b => b.js(`BONBON_DEBUG.startCau(BONBON_DEBUG.CAU[40])`), choi: async (a, b) => {
    const k = `JSON.stringify([BONBON_DEBUG.g.cells,BONBON_DEBUG.g.moves,[...document.querySelectorAll('#goals .goal b')].map(e=>e.textContent)])`, so = async t => { await a.doi(`!BONBON_DEBUG.busy`, 9000); let x, y; for (let i = 0; i < 40; i++) { x = await a.js(k); y = await b.js(F(`w=>w.eval(${JSON.stringify(k)})`)); if (x === y) break; await nghi(250); } ok('Khay câu đố: ' + t, x === y && x[0] === '[', [String(x).slice(-120), String(y).slice(-120)]); };
    await so('lúc vào'); for (let i = 0; i < 2; i++) { await a.js(`(q=>BONBON_DEBUG.tryMove([q[0],q[1]],[q[2],q[3]]))(BONBON_DEBUG.g.lv.sol[${i}])`); await so('sau nước ' + (i + 1)); }
    await a.js(`document.getElementById('btnUndo').click()`); await so('sau hoàn tác'); } },
  fish: { url: 'fish/index.html', vao: async a => { await a.js(`(()=>{const C=AQUARIUM_CORE,s=C.freshState();['betta','goldfish','koi','guppy','neon'].concat(C.SPECIES?C.SPECIES.map(x=>x.id):[]).forEach(i=>{try{if(s.fish.length<3)C.buyFish(s,i,9999,Date.now(),s.activeTank,Math.random)}catch(e){}});localStorage.setItem('lpFishState',JSON.stringify(s));Storage.prototype.setItem=()=>{};location.reload()})()`); await nghi(3500); },
    choi: async (a, b) => { const c = `document.querySelector('.tankBar').innerText.replace(/\\s+/g,' ')+'|'+JSON.parse(localStorage.lpFishState||'{"fish":[]}').fish.length`, x = await a.js(c), y = await b.js(F(`w=>w.document.querySelector('.tankBar').innerText.replace(/\\s+/g,' ')`)); ok('bể có cá, số cá hai máy giống nhau', +x.split('|')[1] > 0 && x.split('|')[0] === y, [x, y]); } },
  swim: { url: 'swim/index.html', vao: b => b.nut('#goBtn'), choi: async (a, b) => { for (let i = 0; i < 5; i++) { for (const type of ['keyDown', 'keyUp']) await a.cmd('Input.dispatchKeyEvent', { type, key: i % 2 ? 'ArrowLeft' : 'ArrowRight', code: i % 2 ? 'ArrowLeft' : 'ArrowRight', windowsVirtualKeyCode: i % 2 ? 37 : 39 }); await nghi(500); }
    const lech = []; for (let i = 0; i < 12; i++) { const [x, y] = await Promise.all([a.js(`+document.querySelector('#meters').textContent.replace(/\\D/g,'')`), b.js(F(`w=>+w.document.querySelector('#meters').textContent.replace(/\\D/g,'')`))]); lech.push(y - x); await nghi(250); } ok('lệch quãng bơi ≤ 6 m', lech.every(x => Math.abs(x) <= 6), lech); console.log('       lệch (m):', lech.join(' ')); } },
  ...Object.fromEntries([['swman', `SWIM.start({man:4})`], ['swsan', `SWIM.start('san')`], ['swdua', `SWIM.start('dua')`]].map(([m, vao]) => [m, { url: 'swim/index.html', vao: async b => { await b.js(vao + ';0'); if (m === 'swdua') await nghi(3000); }, choi: async (a, b) => {
    const k = `[document.querySelector('.rnMeters small').textContent,document.querySelector('#goals').innerText.replace(/\\s+/g,' ').replace(/\\d+/g,'N'),SWIM.g.obs.length>20,SWIM.g.man?SWIM.g.man.L:0].join('|')`; await nghi(1200); const x = await a.js(k), y = await b.js(F(`w=>w.eval(${JSON.stringify(k)})`)); console.log('      ', x); if (m !== 'swdua') ok('bảng số và đường hai máy giống nhau', x === y, [x, y]);
    const v = `Math.round(SWIM.g.dist)`, lech = []; for (let i = 0; i < 6; i++) { const [p, q] = await Promise.all([a.js(v), b.js(F(`w=>w.eval(${JSON.stringify(v)})`))]); lech.push(q - p); await nghi(200); } ok('lệch quãng bơi ≤ 6 m', lech.every(x => Math.abs(x) <= 6), lech);
    if (m === 'swdua') { const p = await a.js(`SWIM.dua.ban.map(b=>Math.round(b.g.dist))`), q = await b.js(F(`w=>w.SWIM.soCaXem()`)); ok('thấy đủ ba cá đối thủ, đúng chỗ', q.length === 3 && q.every((s, i) => Math.abs(s - p[i]) <= 8), [p, q]); } } }])),
  poker: { url: 'poker/index.html', vao: async b => { await b.doi(`document.querySelector('#rooms .room')?1:0`); await b.js(`document.querySelector('#rooms .room').click()`); await nghi(500); await b.js(`document.querySelector('#biGo').click()`); }, choi: async (a, b) => {
    // theo tới cùng rồi so bàn lúc lật bài
    let lat = 0; for (let t = 0; t < 80 && !lat; t++) { await a.js(`(()=>{const x=[...document.querySelectorAll('button')].find(e=>e.getClientRects().length&&/^(CHECK|CALL|ALL|XEM|THEO)/.test(e.innerText.trim()));if(x)x.click()})()`); lat = await a.js(`!!(G.T.hand&&G.T.hand.done&&G.T.hand.result&&G.T.hand.result.showdown)`); await nghi(700); }
    ok('A chơi tới lúc lật bài', lat); await nghi(1200); await Promise.all([a.anh('poker-lat-A'), b.anh('poker-lat-B')]);
    const c = `[...document.querySelectorAll('#seats .seat:not(.empty) .stk')].map(e=>e.textContent).join('|')`, x = await a.js(c), y = await b.js(F(`w=>w.eval(${JSON.stringify(c)})`)); console.log('       A', x, '\n       B', y); } }
};
setTimeout(() => { console.log('HỎNG quá 110 giây'); process.exit(1); }, 110000).unref();
(async () => {
  const tao = async n => { const k = Array.from({ length: 32 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.random() * 31 | 0]).join(''), r = await api(null, 'hello', { k, name: n, lv: 7, av: n === 'An' ? 'p2' : 'p3' }); return { c: r.code, k }; };
  const mA = await tao('An'), mB = await tao('Bình'); await api(mA, 'add', { to: mB.c }); await api(mB, 'accept', { from: mA.c });
  const [A, B] = await Promise.all([may('An', P, mA), may('Bình', P + 1, mB)]);
  try {
    if (MUC.includes('ds')) {          // danh sách bạn, hủy kết bạn phải hỏi, tắt cho xem, Sảnh 3D
      console.log('--- danh sách bạn'); const co = () => api(mB, 'me', { full: 1 }).then(r => r.friends.length), HOI = `(e=>e&&e.innerText.includes('Hủy kết bạn với An'))(document.querySelector('.cfm:not(.out)'))`, het = `!document.querySelector('.cfm:not(.out)')`;
      await A.di('blocks/index.html'); await A.doi(`window.LumaLive&&1`); await nghi(4000);
      await B.di('sanh3d/index.html'); ok('Sảnh 3D báo bạn online', await B.doi(`(e=>e&&e.classList.contains('show')&&e.innerText)(document.querySelector('#flBanner'))`, 20000)); await nghi(2500); await B.anh('sanh3d');
      await B.di('index.html?lobby=2d&open=friends'); await B.doi(`document.querySelector('.frRow [data-a=chat]')&&1`); await nghi(900); ok('Plaza có nút Xem', await B.js(`!!document.querySelector('.frRow [data-a=watch]')`)); await B.anh('ds');
      await B.js(`document.querySelector('.frRow p').click()`); await nghi(500); await B.anh('the'); await B.js(`document.querySelector('.frDet [data-a=rm]').click()`); ok('hủy ở thẻ bạn: có hỏi', await B.doi(HOI, 3000)); await nghi(500); await B.anh('huy'); await B.nut('.cfmNo'); ok('GIỮ LẠI: vẫn là bạn', await B.doi(het, 3000) && await co() === 1);
      await B.di('poker/index.html'); await nghi(4000); await B.js(`(document.querySelector('#lFriends,#frBtn,[data-pg=Friends],#btnFr')||[...document.querySelectorAll('button')].find(b=>/Bạn bè/.test(b.innerText+b.getAttribute('aria-label')))).click()`); ok('Card: mở bảng bạn', await B.doi(`document.querySelector('.frPanel [data-a=rm]')&&1`, 8000)); ok('Card có nút Xem', await B.doi(`!!document.querySelector('.frPanel [data-a=watch]')`, 8000)); await B.anh('ds-card'); await B.js(`document.querySelector('.frPanel [data-a=rm]').click()`); ok('hủy ở Card: có hỏi', await B.doi(HOI, 3000)); await B.nut('.cfmNo'); ok('vẫn là bạn', await co() === 1);
      const r = await api(mA, 'watchset', { on: false }), w = await api(mB, 'watch', { who: mA.c }); ok('A tắt cho xem thì B không vào được', r.nw && !w.tk, w); await api(mA, 'watchset', { on: true });
      await A.di('blocks/index.html'); await nghi(4000); await B.di('xem.html?c=' + mA.c); ok('bật lại thì xem được', await B.doi(`document.querySelector('#view iframe')&&1`));
      await api(mA, 'remove', { who: mB.c }); ok('hủy kết bạn thì phòng xem đóng ngay', await B.doi(`document.querySelector('#cap').innerText.includes('không còn là bạn')`, 5000));
      A.tat(); B.tat(); sv.close(); console.log(hong ? 'HỎNG ' + hong : 'ĐẠT'); setTimeout(() => process.exit(hong ? 1 : 0), 900); return;
    }
    for (const m of MUC) {
      const G = GAME[m]; if (!G) continue; console.log('--- ' + m);
      B.khung.length = 0; await A.di(G.url); await nghi(m === 'swim' || m === 'poker' ? 5000 : 3500);
      ok('A nối phòng', await A.doi(`LumaLive.label()!==undefined&&1`)); await G.vao(A); await nghi(2500);
      if (m === MUC[0]) { await B.di('index.html?lobby=2d'); ok('B: báo đầu phiên có bạn online', await B.doi(`(e=>e&&e.classList.contains('show')&&e.innerText)(document.querySelector('#flBanner'))`)); await nghi(500); console.log('      ', await B.js(`document.querySelector('#flBanner').innerText.replace(/\\n/g,' | ')`)); await B.anh('hello'); await B.js(`sessionStorage.x=JSON.stringify(Object.fromEntries(Object.entries(localStorage)))`); await B.nut('#flBanner [data-a=w]'); }
      ok('B: khung ' + m + ' hiện', await B.doi(`document.querySelector('#view iframe.on')&&document.querySelector('#view iframe').src.includes('/${G.url.split('/')[0]}/')?1:0`, 25000), await B.js(`document.querySelector('.xmTop').innerText+' '+document.querySelector('#cap').innerText`));
      ok('A: con mắt hiện', await A.doi(`(e=>e&&!e.hidden&&e.innerText)(document.querySelector('#lvChip'))`)); await G.choi(A, B); await nghi(900);
      await Promise.all([A.anh(m + '-A'), B.anh(m + '-B')]);
      console.log('       B:', (await B.js(`document.querySelector('.xmTop').innerText.replace(/\\n/g,' | ')`)), '· khung nhận', B.khung.length, '·', Math.round(B.khung.reduce((n, x) => n + x.length, 0) / 1024) + ' KB');
      if (m === 'poker') { const lo = B.khung.filter(x => x.startsWith('{"t":"s"')).map(x => JSON.parse(x).d), hs = await A.js(`JSON.stringify(G.T.hand&&G.T.hand.hole&&G.T.hand.hole[0])`); let lot = 0, coBai = 0; for (const d of lo) for (const v of [d.s, ...(d.ev || []).map(e => e.s)].map(x => x && x.v).filter(Boolean)) { const co = v.players.filter(p => p && Array.isArray(p.cards)).length; coBai += co; if (co && v.street !== 'showdown' && !v.done && !v.result && !v.revealed) lot++; } const ev = lo.flatMap(d => (d.ev || []).flatMap(e => e.e)); const xau = ev.filter(e => /hole|cards/.test(Object.keys(e).join()) && e.t !== 'show'); ok('bài úp không lọt ra trước khi lật', !lot && !xau.length, [lot, xau[0]]); ok('có bài lật để xem', coBai > 0); console.log('       bài A:', hs, '· trạng thái:', lo.length); }
      if (m === MUC[0]) {
        const g = o => o.js(`document.querySelector('form input').focus()`);
        await B.nut('.lvChat input'); await B.cmd('Input.insertText', { text: 'Hay quá An ơi' }); await B.nut('.lvChat form button'); ok('A thấy lời nhắn', await A.doi(`(e=>e&&e.innerText.includes('Hay quá'))(document.querySelector('#lvSay'))`, 4000)); await A.anh(m + '-A-nhan');
        await B.nut('.xmEm button'); ok('A thấy tim', await A.doi(`!!document.querySelector('.lvFly')`, 3000));
        await B.js(`[...document.querySelectorAll('.lvTabs button')][1].click()`); await B.nut('.lvChat input'); await B.cmd('Input.insertText', { text: 'tin riêng nè' }); await B.nut('.lvChat form button'); ok('A thấy tin riêng', await A.doi(`(e=>e&&e.innerText.includes('tin riêng'))(document.querySelector('#lvSay'))`, 4000));
        await A.nut('#lvChip'); await nghi(500); ok('A: bảng mở, game dừng', await A.js(`!!document.querySelector('#lvSheet')&&(!window.LumaConfirm||LumaConfirm.isOpen())`)); await A.anh(m + '-A-bang');
        await A.nut('#lvSheet input'); await A.cmd('Input.insertText', { text: 'cảm ơn nhé' }); await A.nut('#lvSheet form button'); await B.js(`[...document.querySelectorAll('.lvTabs button')][0].click()`); ok('B thấy A trả lời', await B.doi(`document.querySelector('.lvLog').innerText.includes('cảm ơn')`, 4000)); await B.anh(m + '-B-chat'); await A.nut('.lvX');
        for (const [n, o] of [['xem', B], ['chơi', A]]) { const au = await o.js(`fetch('/tools/audit-ui.js').then(r=>r.text()).then(t=>{const r=eval(t);return typeof r==='string'?r:JSON.stringify(r)})`); if (!/KHÔNG THẤY/.test(au)) console.log('       soi giao diện ' + n + ':', String(au).slice(0, 900)); }
        const la = await B.js(`(()=>{const a=JSON.parse(sessionStorage.x),b=Object.fromEntries(Object.entries(localStorage));return [...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>a[k]!==b[k])})()`); ok('dữ liệu B không đổi', Array.isArray(la) && !la.length, la);
      }
    }
    if (MUC.includes('blocks')) { console.log('--- hết ván, chơi lại'); await A.di('blocks/index.html'); await nghi(2500); await A.nut('#goBtn'); await B.doi(`document.querySelector('#view iframe.on')&&1`); for (let i = 0; i < 40 && !(await A.js(`!!document.querySelector('.endBig')`)); i++) { for (const type of ['keyDown', 'keyUp']) await A.cmd('Input.dispatchKeyEvent', { type, key: ' ', code: 'Space', windowsVirtualKeyCode: 32 }); await nghi(160); }
      ok('B: hiện Hết ván', await B.doi(`document.querySelector('#cap').innerText.includes('Hết ván')`, 5000)); await B.anh('het-van'); console.log('       A', await A.js(`document.querySelector('#score').innerText`), 'B', await B.js(`document.querySelector('#cap').innerText.replaceAll(String.fromCharCode(10),' ')`));
      await A.nut('#goBtn'); ok('B: ván mới hiện ngay', await B.doi(`document.querySelector('#cap').hidden`, 6000)); }
    console.log('--- rời và mời ra'); await A.di('index.html?lobby=2d'); ok('B: báo A đã rời', await B.doi(`document.querySelector('#cap').innerText.includes('vừa rời')`, 8000)); await B.anh('roi');
    await A.di('blocks/index.html'); ok('B: tự xem tiếp', await B.doi(`document.querySelector('#view iframe')&&1`, 15000)); await A.doi(`(e=>e&&!e.hidden)(document.querySelector('#lvChip'))`); await A.nut('#lvChip'); await A.nut('.lvWho button'); ok('B: bị mời ra', await B.doi(`document.querySelector('#cap').innerText.includes('đã đóng')`, 5000)); await B.anh('moi-ra');
    await B.di('xem.html?c=' + mA.c); await nghi(1500); ok('B: chưa vào lại được ngay', !(await B.js(`document.querySelector('#view iframe')`)), 1); console.log('      ', await B.js(`document.querySelector('#cap').innerText`));
  } catch (e) { hong++; console.log(e.stack); }
  A.tat(); B.tat(); sv.close(); console.log(hong ? 'HỎNG ' + hong : 'ĐẠT'); setTimeout(() => process.exit(hong ? 1 : 0), 900);
})();
