#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Thử Blocks đấu bạn 1-1 bằng hai Chrome ẩn và một máy chủ wrangler riêng (tự bật, tự tắt).
   Chạy: node tools/thu-dau.js <thư-mục-ảnh> [rộngxcao] [lệch-cổng] [vi|en]
   Kiểm: mở phòng, mời bạn hiện thông báo, vào phòng, cùng dãy khối, bàn đối thủ, rác, kết quả, đấu lại, rớt mạng, vắng quá lâu, bỏ ván, link phòng sai, bố cục. */
const { spawn, execFileSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
const ANH = process.argv[2] || os.tmpdir(), CO = process.argv[3] || '390x844', [W, H] = CO.split('x').map(Number), LE = +process.argv[4] || 0, NG = process.argv[5] || 'vi', GOC = path.join(__dirname, '..');
const P = 10400 + LE * 10, CW = P + 5, SV = P + 6, U = `http://127.0.0.1:${CW}/`, API = `http://127.0.0.1:${SV}`, nghi = ms => new Promise(r => setTimeout(r, ms)), cuaSo = require('./cua-so.js');
fs.mkdirSync(ANH, { recursive: true });
const KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml' };
// web thử: đổi cổng máy chủ dev trong các tệp .js sang cổng riêng của bài này
const web = http.createServer((q, r) => { let p = DUONG.join(decodeURIComponent(q.url.split('?')[0])); if (p.endsWith(path.sep)) p += 'index.html'; if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  const d = p.split('.').pop(); r.writeHead(200, { 'Content-Type': KIEU[d] || 'application/octet-stream', 'Cache-Control': 'no-store' }); if (d === 'js') return r.end(fs.readFileSync(p, 'utf8').replaceAll('127.0.0.1:8787', '127.0.0.1:' + SV)); fs.createReadStream(p).pipe(r); }).listen(CW, '127.0.0.1');
const kho = cuaSo.dir('lpdau-kho-'), wr = spawn(process.execPath, [DUONG.join('server/node_modules/wrangler/bin/wrangler.js'), 'dev', '--port', SV, '--inspector-port', P + 7, '--persist-to', kho], { cwd: DUONG.join('server'), stdio: 'ignore', windowsHide: true });
let hong = 0; const ok = (t, b, them) => { if (!b) hong++; console.log((b ? 'đạt   ' : 'HỎNG  ') + t + (b || them === undefined ? '' : ' → ' + JSON.stringify(them).slice(0, 900))); if (!b && /^(mở phòng|bạn vào phòng|hai máy cùng|đấu lại vào)/.test(t)) throw new Error('dừng: ' + t); };
const api = (m, a, b) => fetch(API + '/p', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ a, c: m && m.c, k: m && m.k }, b)) }).then(r => r.json());
const may_ = [];
async function may(ten, cong, me) {
  const dir = cuaSo.dir('lpdau-'), ch = spawn(CHROME, [...cuaSo(cong - P), '--remote-debugging-port=' + cong, '--user-data-dir=' + dir, '--no-first-run', '--disable-gpu', 'about:blank'], { stdio: 'ignore' });
  let tg; for (let i = 0; i < 120 && !tg; i++) { await nghi(200); try { tg = (await (await fetch('http://127.0.0.1:' + cong + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
  const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { cho.get(d.id)(d.result || { exceptionDetails: d.error }); cho.delete(d.id); } if (d.method === 'Runtime.exceptionThrown') { const x = d.params.exceptionDetails; ok(ten + ': lỗi trang', false, (x.url || '') + ':' + x.lineNumber + ' ' + ((x.exception || {}).description || x.text)); } };
  const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true, userGesture: true }); return r.exceptionDetails ? 'LỖI ' + JSON.stringify((r.exceptionDetails.exception || r.exceptionDetails).description || r.exceptionDetails) : r.result.value; };
  const o = { cmd, js, ten, doi: async (s, ms) => { let v; for (const t = Date.now(); Date.now() - t < (ms || 10000);) { v = await js(s); if (v && !String(v).startsWith('LỖI')) return v; await nghi(60); } return String(v).startsWith('LỖI') ? false : v; },
    di: u => cmd('Page.navigate', { url: U + u + (u.includes('?') ? '&' : '?') + 'srv=dev' }),
    bam: async q => { const p = await js(`(()=>{const e=document.querySelector(${JSON.stringify(q)});if(!e)return null;const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,t=document.elementFromPoint(x,y);return {x,y,che:!(t&&(t===e||e.contains(t)))}})()`); if (!p || p.che || p.x === undefined) return ok(ten + ': bấm được ' + q, false, p || 'không thấy'); for (const type of ['mousePressed', 'mouseReleased']) await cmd('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'left', clickCount: 1 }); },
    anh: async n => { const r = await cmd('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(ANH, CO + '-' + NG + '-' + n + '.png'), Buffer.from(r.data, 'base64')); },
    soi: async n => { await js('document.head.insertAdjacentHTML("beforeend","<style id=anBao>#flBanner{display:none!important}</style>")'); await nghi(450); const r = await js(fs.readFileSync(path.join(__dirname, 'audit-ui.js'), 'utf8')); await js('document.getElementById("anBao").remove()'); ok('bố cục ' + n, /KHÔNG THẤY LỖI/.test(typeof r === 'string' ? r : JSON.stringify(r)), r); await o.anh(n); }, tat: () => ch.kill() };
  may_.push(o); await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Network.setBlockedURLs', { urls: ['*workers.dev*', '*accounts.google.com*'] });
  await cmd('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: true });
  // giữ mọi WebSocket /duel/ để giả rớt mạng
  await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('lpGuide',JSON.stringify({off:1}));localStorage.setItem('lpMe',${JSON.stringify(JSON.stringify(me))});localStorage.setItem('lpName',${JSON.stringify(ten)});localStorage.setItem('lpPrefs',JSON.stringify({lang:'${NG}'}))}catch(e){}
    (()=>{const W0=window.WebSocket;window.__dau=[];window.WebSocket=class extends W0{constructor(u){super(u);if(/duel/.test(u))window.__dau.push(this)}};const W1=window.WebSocket;window.WebSocket=function(u){if(!(window.__cat&&/duel/.test(u)))return new W1(u);const o={readyState:0,send(){},close(){}};setTimeout(()=>{o.readyState=3;o.onclose&&o.onclose({code:1006})},50);return o}})()` });
  return o;
}
let dong = false; const xong = () => { if (dong) return; dong = true; may_.forEach(m => m.tat()); try { execFileSync('taskkill', ['/PID', String(wr.pid), '/T', '/F'], { stdio: 'ignore' }); } catch (e) {} web.close(); console.log((hong ? 'HỎNG ' + hong : 'ĐẠT') + ' ' + CO + ' ' + NG); setTimeout(() => process.exit(hong ? 1 : 0), 500); };
setTimeout(() => { ok('xong trong 100 giây', false); xong(); }, 100000).unref();
const G = 'LUMA_BLOCKS.game()', CHOI = `LUMA_BLOCKS.mode()==='play'&&${G}.duel`, THUA = `(()=>{const g=${G};for(let y=2;y<22;y++)for(let x=0;x<9;x++)g.board[y][x]=1;for(let x=2;x<8;x++)g.board[1][x]=1;BLOCKS_CORE.hardDrop(g);return true})()`;
// dựng sẵn 4 hàng thiếu một cột rồi thả khối I: ra đúng một Tetris (4 hàng rác)
const TETRIS = `(()=>{const g=${G};g.board.forEach(r=>r.fill(0));for(let y=18;y<22;y++)for(let x=0;x<9;x++)g.board[y][x]=1;g.board[17][0]=1;g.piece={kind:'I',rot:1,x:7,y:4};BLOCKS_CORE.hardDrop(g);return true})()`;
(async () => {
  for (let i = 0; i < 200; i++) { try { if ((await fetch(API + '/')).ok) break; } catch (e) {} await nghi(200); }
  const tao = async (n, av) => { const k = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join(''), r = await api(null, 'hello', { k, name: n, lv: 7, av }); return { c: r.code, k }; };
  const mA = await tao('An', 'p2'), mB = await tao('Nguyễn Bình Minh', 'p3'); await api(mA, 'add', { to: mB.c }); await api(mB, 'accept', { from: mA.c });
  const [A, B] = await Promise.all([may('An', P, mA), may('Nguyễn Bình Minh', P + 1, mB)]), ca = f => Promise.all([f(A), f(B)]);
  try {
    await Promise.all([A.di('blocks/index.html'), B.di('blocks/index.html')]);
    await A.doi(`!!document.querySelector('.mChip[data-m=versus]')`); await nghi(600); await A.bam('.mChip[data-m=versus]'); await nghi(200); await A.bam('.botLv[data-l=ban]'); await A.soi('1-chon');
    await A.doi(`LumaFriendsLive.list().length>0`); await B.doi(`LumaFriendsLive.live()`); await A.bam('#goBtn');
    ok('mở phòng, thấy bạn để mời', await A.doi(`!!document.querySelector('.dauR button:not(:disabled)')`)); await A.soi('2-phong');
    await A.bam('.dauR button'); ok('bạn thấy lời mời ngay', await B.doi(`!!document.querySelector('#flBanner.inv.show')`)); await nghi(400); await B.anh('3-loi-moi');
    await B.bam('#flBanner [data-a=go]'); ok('bạn vào phòng', await A.doi(`document.querySelectorAll('.dauNg b')[1].textContent==='Nguyễn Bình Minh'`)); ok('mã phòng không nằm lại trên địa chỉ', await B.doi(`!!document.querySelector('#dauGo')&&!location.search.includes('dau=')`));
    await B.soi('4-du-hai'); await A.bam('#dauGo'); ok('thấy người kia sẵn sàng', await B.doi(`!!document.querySelector('.dauNg.rd')`)); await A.soi('5-cho'); await B.bam('#dauGo');
    ok('hai máy cùng vào ván', (await ca(m => m.doi(CHOI))).every(x => x === true));
    const [a, b] = await ca(m => m.js(`JSON.stringify([${G}.piece.kind,...${G}.queue])`)); ok('cùng dãy khối', a === b, [a, b]);
    await A.js(TETRIS); ok('rác tới máy kia', await B.doi(`${G}.garbage===4||${G}.stats.received===4`), await B.js(`[${G}.garbage,${G}.stats.received]`));
    ok('thấy bàn đối thủ', await B.doi(`LUMA_BLOCKS.bot().board[21][0]===1||LUMA_BLOCKS.bot().piece!==null`)); await B.soi('6-dang-dau');
    ok('đấu bạn không dừng được', await A.js(`(dispatchEvent(new Event('blur')),window.dispatchEvent(new CustomEvent('lumabang',{detail:true})),LUMA_BLOCKS.mode())`) === 'play');
    // rớt mạng giữa ván: rác gửi lúc mất nối không được mất, không cộng trùng
    const r0 = await B.js(`${G}.garbage+${G}.stats.received`);
    await A.js(`window.__cat=1;__dau.slice(-1)[0].close();1`); await nghi(500); await A.js(TETRIS); await nghi(700); await A.js(`window.__cat=0;1`);
    ok('nối lại: rác gửi bù đúng', await B.doi(`${G}.garbage+${G}.stats.received>${r0}`, 8000) && (await nghi(600), await A.js(`${G}.stats.sent`)) === await B.js(`${G}.garbage+${G}.stats.received`), [r0, await A.js(`${G}.stats.sent`), await B.js(`${G}.garbage+${G}.stats.received`)]);
    await ca(m => m.js(`${G}.lines=12`));                                  // đủ 10 hàng nên cả hai có Vàng
    await A.js(THUA); ok('A đầy bàn: A thua, B thắng', await A.doi(`document.querySelector('#dauKq .endTag')&&!document.querySelector('#dauKq .endTag.rec')`) && await B.doi(`!!document.querySelector('#dauKq .endTag.rec')`)); await ca(m => m.soi('7-ket-qua-' + (m === A ? 'thua' : 'thang')));
    ok('ghi thắng thua, thắng 3 Vàng, thua 1 Vàng', JSON.stringify(await ca(m => m.js(`(s=>[s.duel.w,s.duel.l,s.goldToday])(JSON.parse(localStorage.lpBlocksState)).join()`))) === '["0,1,1","1,0,3"]');
    await ca(m => m.bam('#dauGo')); ok('đấu lại vào ván hai', (await ca(m => m.doi(CHOI))).every(x => x === true));
    await A.js(`window.__cat=1;__dau.slice(-1)[0].close();1`); ok('đối thủ rớt mạng: có báo', await B.doi(`!document.querySelector('#toast').hidden`)); const t0 = Date.now();
    ok('vắng quá 20 giây: xử thua', await B.doi(`!!document.querySelector('#dauKq .endTag.rec')`, 26000) && Date.now() - t0 > 14000, Date.now() - t0); await A.js(`window.__cat=0;1`); ok('nối lại thì biết mình thua', await A.doi(`!!document.querySelector('#dauKq')`, 8000));
    await ca(m => m.bam('#dauGo')); await ca(m => m.doi(CHOI)); await A.bam('#pauseBtn'); await nghi(500); await A.anh('8-bo-van');
    await A.js(`[...document.querySelectorAll('button')].filter(e=>e.offsetParent).find(e=>/^(BỎ VÁN|QUIT)$/i.test(e.textContent.trim())).click()`); ok('bỏ ván: về màn chờ, người kia thắng', await A.doi(`LUMA_BLOCKS.mode()==='ready'`) && await B.doi(`!!document.querySelector('#dauKq .endTag.rec')&&document.querySelector('#dauGo')`)); await B.soi('9-nguoi-kia-bo');
    await A.di('blocks/index.html?dau=ZZZZZZ'); ok('link phòng không còn: báo rồi về màn chờ', await A.doi(`window.LUMA_BLOCKS&&LUMA_BLOCKS.mode()==='ready'&&!document.querySelector('#toast').hidden`));
  } catch (e) { ok('hỏng giữa chừng', false, e.stack); }
  xong();
})();
