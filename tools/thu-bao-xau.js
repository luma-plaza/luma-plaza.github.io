#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Thử báo xấu và chặn trong Bạn bè, nhắn tin: máy chủ wrangler riêng (cổng ngẫu nhiên, dữ liệu tạm), một Chrome.
   Chạy: node tools/thu-bao-xau.js [thư-mục-ảnh] [vi|en]   (dưới 1 phút). Báo xấu ở bàn Card: tools/thu-nguoi-ban.js. */
const { spawn, execSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const GOC = path.join(__dirname, '..'), ANH = process.argv[2] || '', nghi = ms => new Promise(r => setTimeout(r, ms)), CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
const NG = process.argv[3] || 'vi', P = 12100 + Math.floor(Math.random() * 100) * 4, SV = P + 3, API = 'http://127.0.0.1:' + SV, KHO = fs.mkdtempSync(path.join(os.tmpdir(), 'lpban-')), KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', wasm: 'application/wasm' };
let hong = 0, log = ''; const ok = (t, c, x) => { if (!c) hong++; console.log((c ? 'đạt   ' : 'HỎNG  ') + t + (x === undefined ? '' : '  ' + JSON.stringify(x))); };
const web = http.createServer((q, r) => { const p = DUONG.join(decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': KIEU[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(P + 2, '127.0.0.1');
const wr = spawn(process.execPath, [process.env.WRANGLER || 'node_modules/wrangler/bin/wrangler.js', 'dev', '--port', String(SV), '--inspector-port', String(P + 1000), '--persist-to', KHO], { cwd: DUONG.join('server'), stdio: ['ignore', 'pipe', 'pipe'] }); wr.stdout.on('data', d => log += d); wr.stderr.on('data', d => log += d);
const may = []; const don = () => { may.forEach(m => m.ch.kill()); try { process.platform === 'win32' ? execSync('taskkill /PID ' + wr.pid + ' /T /F', { stdio: 'ignore' }) : wr.kill(); } catch (e) {} web.close(); };
setTimeout(() => { console.log('HỎNG  quá 150 giây'); don(); process.exit(1); }, 150000).unref();
async function mo(i, ls, w, h) {
  const cong = P + i, ch = spawn(CHROME, [...require('./cua-so.js')(i), '--mute-audio', `--host-resolver-rules=MAP 127.0.0.1:8787 127.0.0.1:${SV}`, '--remote-debugging-port=' + cong, '--user-data-dir=' + require('./cua-so.js').dir('lpban-'), '--no-first-run', 'about:blank'], { stdio: 'ignore' }), o = { ch }; may.push(o);
  let t; for (let k = 0; k < 80 && !t; k++) { await nghi(200); try { t = (await (await fetch('http://127.0.0.1:' + cong + '/json')).json()).find(x => x.type === 'page'); } catch (e) {} }
  const ws = new WebSocket(t.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
  o.khung = []; ws.onmessage = e => { const d = JSON.parse(e.data); if (cho.has(d.id)) { cho.get(d.id)(d.result || {}); cho.delete(d.id); } if (d.method === 'Runtime.exceptionThrown') ok('lỗi trang ' + i, false, ((d.params.exceptionDetails.exception || {}).description || '').slice(0, 300)); if (d.method === 'Network.webSocketFrameReceived') o.khung.push(d.params.response.payloadData); };
  o.cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  o.js = async s => { const r = await o.cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true, userGesture: true }); return r.exceptionDetails ? 'LỖI ' + ((r.exceptionDetails.exception || {}).description || '') : r.result && r.result.value; };
  o.doi = async (s, ms = 12000) => { let v; for (let t0 = Date.now(); Date.now() - t0 < ms;) { v = await o.js(s); if (v && !String(v).startsWith('LỖI')) return v; await nghi(150); } return v; };
  o.anh = async n => { if (!ANH) return; const r = await o.cmd('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(ANH, n + '.png'), Buffer.from(r.data, 'base64')); };
  o.soi = async n => { const r = await o.js(`(async()=>JSON.stringify(await eval(await (await fetch('/tools/audit-ui.js',{cache:'reload'})).text())))()`); console.log('soi   ' + n + '  ' + String(r).slice(0, 900)); try { if (JSON.parse(r).some(x => !/^KHÔNG THẤY/.test(x))) o.xau = 1; } catch (e) { o.xau = 1; } /* chỉ xét thẻ và dòng đầu bàn: FOLD-CALL có thể đang trượt vào */ };
  await o.cmd('Page.enable'); await o.cmd('Runtime.enable'); await o.cmd('Network.enable'); await o.cmd('Network.setBlockedURLs', { urls: ['*workers.dev*', '*accounts.google.com*'] }); await o.cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true });
  await o.cmd('Page.addScriptToEvaluateOnNewDocument', { source: `try{const d=${JSON.stringify(ls)};localStorage.setItem('lpGuide',JSON.stringify({off:1}));localStorage.setItem('lpTuoi','{"n":"lon","t":0}');if(!localStorage.getItem('daNap')){Object.keys(d).forEach(k=>localStorage.setItem(k,d[k]));localStorage.setItem('daNap','1')}}catch(e){}` });
  o.vaoTrang = () => o.cmd('Page.navigate', { url: 'http://127.0.0.1:' + (P + 2) + '/index.html?lobby=2d&open=friends&srv=dev' + (NG === 'en' ? '&lang=en&i18n=debug' : '') });
  return o;
}
const p = (m, a, b) => fetch(API + '/p', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ a, c: m.c, k: m.k }, b)) }).then(r => r.json());
const CO = [[360, 640], [412, 915], [390, 844]], EN = NG === 'en';
(async () => {
  try {
    if (ANH) fs.mkdirSync(ANH, { recursive: true });
    for (let i = 0; ; i++) { try { await fetch(API + '/'); break; } catch (e) { if (i > 80) throw new Error('máy chủ không lên: ' + log.slice(-500)); await nghi(500); } }
    const tao = async (name, av) => { const k = (name + 'x'.repeat(30)).replace(/[^a-z]/gi, 'q'), r = await p({ k }, 'hello', { name, av, lv: 7 }); return { c: r.code, k }; };
    const [mA, mB, mC, mD] = [await tao('An', 'p2'), await tao('Nguyễn Hoàng Minh', 'p3'), await tao('Chi', 'p4'), await tao('Dũng', 'p1')];
    await p(mB, 'add', { to: mA.c }); await p(mA, 'accept', { from: mB.c }); await p(mC, 'add', { to: mA.c }); await p(mD, 'add', { to: mA.c });
    await p(mB, 'msg', { to: mA.c, text: 'Chào bạn' }); await p(mB, 'msg', { to: mA.c, text: 'câu này đm khó chịu' }); await p(mA, 'msg', { to: mB.c, text: 'Thôi nhé' });
    const A = await mo(0, { lpName: 'An', lpMe: JSON.stringify(mA) }, 390, 844), dem = async (n, chuan) => { for (const [w, h] of CO) { await A.cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true }); await nghi(450); if (chuan) await A.js(chuan); await A.anh(NG + '-' + n + '-' + w); await A.soi(n + ' ' + w); } };
    const bam = async s => { const v = await A.doi(`(e=>{if(!e||e.disabled)return false;const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);if(!(t===e||e.contains(t))){e.scrollIntoView({block:'center'});return false}e.click();return true})(${s})`, 6000); if (v !== true) ok('bấm được ' + s, false, v); }, q = s => `document.querySelector(${JSON.stringify(s)})`;
    const hop = `(e=>e&&e.innerText)(document.querySelector('.cfm:not(.out)'))`, mat = () => A.doi(`!document.querySelector('.cfm')`, 3000);
    await A.vaoTrang(); await A.doi(`document.querySelectorAll('#frList .frRow').length>=3`); await dem('danh-sach');
    // tin nhắn
    await bam(`document.querySelector('.frRow[data-c="${mB.c}"] [data-a=chat]')`); ok('từ tục hiện bằng dấu sao', await A.doi(`[...document.querySelectorAll('#dm .dmX')].some(e=>e.textContent==='câu này *** khó chịu')`));
    await bam(`[...document.querySelectorAll('#dm .dmM.me .dmB')].pop()`); ok('tin của mình không có Báo xấu', await A.js(`!!document.querySelector('.dmAc')&&!document.querySelector('.dmAc [data-a=bao]')`)); await bam(`[...document.querySelectorAll('#dm .dmM.me .dmB')].pop()`);
    await nghi(200); await bam(`[...document.querySelectorAll('#dm .dmM.ban .dmB')].pop()`); await dem('menu-tin'); await bam(q('.dmAc [data-a=bao]'));
    ok('mở hộp báo xấu', !!await A.doi(hop)); ok('chưa chọn lý do thì chưa gửi được', await A.js(`document.querySelector('.cfm .cfmOk').disabled`)); await bam(q('.bxL [data-ly=quayroi]')); await dem('hop-bao'); ok('chỉ một nút vàng', await A.js(`document.querySelectorAll('.cfm .cfmOk').length===1&&!document.querySelector('.cfm.giu')`));
    await bam(q('.cfm:not(.out) .cfmOk')); ok('gửi xong thì hỏi có chặn không', await A.doi(`!!document.querySelector('.cfm.giu:not(.out)')`)); await nghi(400); await dem('hoi-chan'); await bam(q('.cfm.giu:not(.out) .cfmNo')); await mat();
    ok('không chặn thì vẫn là bạn', (await p(mA, 'me')).friends.length === 1);
    await bam(q('#dm [data-a=back]')); await A.doi(`!!document.querySelector('.frRow [data-a=xau]')`);
    // người đang xin kết bạn: chỉ chặn
    await bam(`document.querySelector('.frRow[data-c="${mC.c}"] [data-a=xau]')`); await A.doi(hop); await nghi(300); await dem('hop-bao-la'); await bam(q('.cfm:not(.out) .bxC')); await A.doi(`!!document.querySelector('.cfm.giu:not(.out)')`); await bam(q('.cfm.giu:not(.out) .cfmOk')); ok('chặn người đang xin kết bạn', await A.doi(`!!document.querySelector('[data-a=mochan]')`)); await mat();
    // hồ sơ bạn: chặn
    await bam(`document.querySelector('.frRow[data-c="${mB.c}"] p')`); await A.doi(q('.frXau')); await A.js(`document.querySelectorAll('.frAcc').forEach(d=>d.open=!!d.querySelector('.frXau'))`); await dem('ho-so', `document.querySelector('.frXau').scrollIntoView({block:'center'})`);
    await bam(q('.frXau [data-a=chan]')); await A.doi(hop); await bam(q('.cfm.giu:not(.out) .cfmOk')); ok('chặn từ hồ sơ: về danh sách, hiện hai người trong Đã chặn', await A.doi(`document.querySelectorAll('[data-a=mochan]').length===2&&!document.querySelector('.frDet')&&!document.getElementById('friendsOvl').hidden`)); await mat(); await nghi(3000); await dem('da-chan', `document.querySelector('[data-a=mochan]').scrollIntoView({block:'center'})`);
    ok('người bị chặn hết thấy bạn, không nhắn được', !(await p(mB, 'me', { full: 1 })).friends.length && !!(await p(mB, 'msg', { to: mA.c, text: 'này' })).err);
    await bam(`document.querySelector('.frRow[data-c="${mB.c}"] [data-a=mochan]')`); ok('bỏ chặn', await A.doi(`document.querySelectorAll('[data-a=mochan]').length===1`)); ok('máy chủ còn chặn một người', (await p(mA, 'me')).chan.length === 1);
    if (EN) { const t = await A.js(`JSON.stringify([].concat(LpLang.missing()).filter(x => !/Dũng|Nguyễn Hoàng Minh/.test(x)))`); ok('tiếng Anh không thiếu câu', t === '[]' || t === '{}', t); }
    if (A.xau) ok('soi giao diện', false);
  } catch (e) { ok('hỏng giữa chừng', false, e.message); }
  don(); await nghi(700); try { fs.rmSync(KHO, { recursive: true, force: true, maxRetries: 5 }); } catch (e) {} console.log(hong ? hong + ' HỎNG' : 'TẤT CẢ ĐẠT'); process.exit(hong ? 1 : 0);
})();
