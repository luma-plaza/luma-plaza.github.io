#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Thử Vàng ở mọi chế độ LUMA Blocks trên trang thật: màn chờ, đạt mốc trong ván, bảng hết ván, ví cộng đúng; chụp ảnh và soi bố cục từng bước. Lõi luật kiểm ở blocks/selftest.js.
   Chạy: node tools/thu-vang-blocks.js <thư-mục-ảnh> [rộngxcao] [vi|en] [lệch-cổng] [chỉ-một-chế-độ]. Mỗi cỡ một lệnh, chạy song song được (lệch cổng khác nhau). Đấu bạn thử bằng tools/thu-dau.js. */
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const ANH = process.argv[2] || os.tmpdir(), CO = process.argv[3] || '390x844', [W, H] = CO.split('x').map(Number), NG = process.argv[4] || 'vi', P = 10600 + (+process.argv[5] || 0) * 10;
const GOC = path.join(__dirname, '..'), nghi = ms => new Promise(r => setTimeout(r, ms)), cuaSo = require('./cua-so.js');
const KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', m4a: 'audio/mp4' };
let hong = 0; const ok = (t, b, them) => { if (!b) hong++; console.log((b ? 'đạt   ' : 'HỎNG  ') + `[${CO} ${NG}] ` + t + (b || them === undefined ? '' : ' → ' + JSON.stringify(them).slice(0, 700))); };
(async () => {
  fs.mkdirSync(ANH, { recursive: true });
  const sv = require('http').createServer((q, r) => { const p = DUONG.join(decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': KIEU[p.split('.').pop()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(p).pipe(r); }).listen(P + 1, '127.0.0.1');
  const ch = spawn(CHROME, [...cuaSo(), '--mute-audio', '--remote-debugging-port=' + P, '--user-data-dir=' + cuaSo.dir('lpvb-'), '--no-first-run', '--touch-events=enabled', 'about:blank'], { stdio: 'ignore' });
  try {
    let tg; for (let i = 0; i < 100 && !tg; i++) { await nghi(200); try { tg = (await (await fetch('http://127.0.0.1:' + P + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
    const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.method === 'Runtime.exceptionThrown') { const x = d.params.exceptionDetails; ok('lỗi trang', false, (x.exception && x.exception.description) || x.text); } if (cho.has(d.id)) { cho.get(d.id)(d.result || {}); cho.delete(d.id); } };
    const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true, userGesture: true }); return r.exceptionDetails ? 'LỖI ' + ((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text) : r.result && r.result.value; };
    const doi = async (s, ms = 6000) => { for (const t = Date.now(); Date.now() - t < ms;) { if (await js(s) === true) return true; await nghi(60); } return false; };
    const soi = fs.readFileSync(path.join(__dirname, 'audit-ui.js'), 'utf8');
    const chup = async n => { await nghi(450); fs.writeFileSync(path.join(ANH, `${CO}-${NG}-${n}.png`), Buffer.from((await cmd('Page.captureScreenshot', { format: 'png' })).data, 'base64')); const r = await js(soi), v = typeof r === 'string' ? r : JSON.stringify(r); ok('bố cục ' + n, /KHÔNG THẤY LỖI/.test(v), v); };
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Network.setBlockedURLs', { urls: ['*workers.dev*', '*accounts.google.com*'] });
    await cmd('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: true }); await cmd('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('lpGuide',JSON.stringify({off:1}));if(!localStorage.lpSharedWallet)localStorage.setItem('lpSharedWallet',JSON.stringify({chips:20000,gold:100}))}catch(e){}
      addEventListener('DOMContentLoaded',()=>{const B=window.BLOCKS_CORE,cu=B.newGame;window.__v=[];B.newGame=function(...a){const g=cu.apply(this,a);g.noGravity=true;__v.push(g);return g}});` });
    await cmd('Page.navigate', { url: `http://127.0.0.1:${P + 1}/blocks/index.html?lang=${NG}&i18n=debug` });
    ok('mở trang', await doi(`!!document.querySelector('.mChip')`, 15000));
    const vi = () => js(`JSON.parse(localStorage.lpSharedWallet).gold`);
    // [chế độ, việc làm trong ván trước cú thả, việc làm để hết ván, Vàng phải nhận cả ván]
    const day = `g.board.forEach((r,y)=>{if(y<21)r.fill(1);r[0]=0});`, hang = `g.board[21].fill(1);`;
    const BAI = [['marathon', `g.score=4000`, day, 2], ['sprint', `g.lines=20`, `g.lines=39;g.stats.time=100;${hang}`, 3], ['ultra', `g.score=8000`, `g.stats.time=g.timeLimit-.05;g.score=20000`, 3],
      ['daily', `g.score=1500`, day, 2], ['zen', `g.lines=25`, '', 1], ['versus', `g.lines=10`, `g.lines=10;__v[__v.length-1].events.push({type:"over"})`, 3]];
    for (const [m, trong, het, vang] of BAI.filter(b => !process.argv[6] || b[0] === process.argv[6])) {
      await js(`document.querySelector('.mChip[data-m="${m}"]').click()`); await chup(m + '-1cho');
      const v0 = await vi(); await js(`__v.length=0;document.getElementById('goBtn').click()`); ok(m + ': vào ván', await doi(`__v.length>0`));
      const tha = `dispatchEvent(new KeyboardEvent('keydown',{code:'Space',key:' ',bubbles:true}));dispatchEvent(new KeyboardEvent('keyup',{code:'Space',key:' ',bubbles:true}))`;
      await nghi(300); await js(`(()=>{const g=__v[0];${trong};${tha}})()`); await chup(m + '-2van');
      if (het) { await js(`(()=>{const g=__v[0];${het};${/over/.test(het) || m === 'ultra' ? '' : tha}})()`); if (!await doi(`!!document.querySelector('#overlay .endGold')`)) { for (let i = 0; i < 6; i++) { await js(tha); await nghi(150); } } ok(m + ': có bảng hết ván', await doi(`!!document.querySelector('#overlay .endGold')`)); await nghi(700); await chup(m + '-3het'); }
      const v1 = await vi(); ok(`${m}: nhận ${vang} Vàng`, v1 - v0 === vang, { v0, v1, dong: await js(`(document.querySelector('.endGold')||{}).innerText`) });
      if (!het) { await js(`document.getElementById('pauseBtn').click()`); await nghi(300); await js(`location.reload()`); await nghi(800); ok('mở lại trang', await doi(`!!document.querySelector('.mChip')`, 15000)); }
      else await js(`(document.getElementById('modeBtn')||document.getElementById('goBtn')).click()`), await doi(`!!document.querySelector('.mChip')`);
    }
    await js(`(()=>{const s=JSON.parse(localStorage.lpBlocksState);s.goldToday=100;localStorage.lpBlocksState=JSON.stringify(s);location.reload()})()`); await nghi(800); await doi(`!!document.querySelector('.mChip')`, 15000); await js(`document.querySelector('.mChip[data-m="marathon"]').click();document.getElementById('goBtn').click()`); await chup('du-tran');
    { const v = await js(`(()=>{const g=document.getElementById('goldToday'),r=document.createRange();r.selectNodeContents(g);const a=r.getBoundingClientRect(),b=document.getElementById('boardWrap').getBoundingClientRect();return [a.left,a.right,b.left].map(Math.round)})()`); ok('100/100 không tràn', v[0] >= 0 && v[1] <= v[2], v); }
    await cmd('Page.reload'); await nghi(800); await doi(`!!document.querySelector('.mChip')`, 15000);
    await js(`document.querySelector('.mChip[data-m="versus"]').click();document.querySelector('.botLv[data-l="ban"]').click()`); await chup('duel-1cho');
    if (NG === 'en') { const t = await js(`JSON.stringify(LpLang.missing())`); ok('không còn câu chưa dịch', t === '[]' || t === '{}', t); }
    ws.close();
  } catch (e) { ok('bài thử chạy hết', false, e.stack); } finally { sv.close(); ch.kill(); }
  console.log(hong ? `CHƯA ĐẠT: ${hong} lỗi` : 'ĐẠT'); process.exit(hong ? 1 : 0);
})();
