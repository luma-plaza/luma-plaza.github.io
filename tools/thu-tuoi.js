#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Thử hỏi tuổi (kit/tuoi.js), tắt nhận lời kết bạn và nhắc an toàn khi nhắn tin: máy chủ wrangler riêng (cổng ngẫu nhiên, dữ liệu tạm), Chrome riêng.
   Chạy: node tools/thu-tuoi.js [thư-mục-ảnh] [vi|en]   (dưới 2 phút). */
const { spawn, execSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const GOC = path.join(__dirname, '..'), ANH = process.argv[2] || '', nghi = ms => new Promise(r => setTimeout(r, ms)), CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
const NG = process.argv[3] || 'vi', P = 12700 + Math.floor(Math.random() * 100) * 4, SV = P + 3, API = 'http://127.0.0.1:' + SV, KHO = fs.mkdtempSync(path.join(os.tmpdir(), 'lptuoi-')), KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', wasm: 'application/wasm' };
let hong = 0, log = ''; const ok = (t, c, x) => { if (!c) hong++; console.log((c ? 'đạt   ' : 'HỎNG  ') + t + (x === undefined ? '' : '  ' + JSON.stringify(x))); };
const web = http.createServer((q, r) => { const p = DUONG.join(decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': KIEU[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(P + 2, '127.0.0.1');
const wr = spawn(process.execPath, [process.env.WRANGLER || 'node_modules/wrangler/bin/wrangler.js', 'dev', '--port', String(SV), '--inspector-port', String(P + 1000), '--persist-to', KHO], { cwd: DUONG.join('server'), stdio: ['ignore', 'pipe', 'pipe'] }); wr.stdout.on('data', d => log += d); wr.stderr.on('data', d => log += d);
const may = []; const don = () => { may.forEach(m => m.ch.kill()); try { process.platform === 'win32' ? execSync('taskkill /PID ' + wr.pid + ' /T /F', { stdio: 'ignore' }) : wr.kill(); } catch (e) {} web.close(); };
setTimeout(() => { console.log('HỎNG  quá 200 giây'); don(); process.exit(1); }, 200000).unref();
async function mo(i, ls, w, h) {
  const cong = P + i, ch = spawn(CHROME, [...require('./cua-so.js')(i), '--mute-audio', `--host-resolver-rules=MAP 127.0.0.1:8787 127.0.0.1:${SV}`, '--remote-debugging-port=' + cong, '--user-data-dir=' + require('./cua-so.js').dir('lptuoi-'), '--no-first-run', 'about:blank'], { stdio: 'ignore' }), o = { ch }; may.push(o);
  let t; for (let k = 0; k < 80 && !t; k++) { await nghi(200); try { t = (await (await fetch('http://127.0.0.1:' + cong + '/json')).json()).find(x => x.type === 'page'); } catch (e) {} }
  const ws = new WebSocket(t.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
  o.goi = []; ws.onmessage = e => { const d = JSON.parse(e.data); if (d.method === 'Network.requestWillBeSent') o.goi.push({ u: d.params.request.url, b: d.params.request.postData || '' }); if (cho.has(d.id)) { cho.get(d.id)(d.result || {}); cho.delete(d.id); } if (d.method === 'Runtime.exceptionThrown') ok('lỗi trang ' + i, false, ((d.params.exceptionDetails.exception || {}).description || '').slice(0, 300)); };
  o.cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  o.js = async s => { const r = await o.cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true, userGesture: true }); return r.exceptionDetails ? 'LỖI ' + ((r.exceptionDetails.exception || {}).description || '') : r.result && r.result.value; };
  o.doi = async (s, ms = 12000) => { let v; for (let t0 = Date.now(); Date.now() - t0 < ms;) { v = await o.js(s); if (v && !String(v).startsWith('LỖI')) return v; await nghi(150); } return v; };
  o.anh = async n => { if (!ANH) return; const r = await o.cmd('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(ANH, n + '.png'), Buffer.from(r.data, 'base64')); };
  o.soi = async n => { const r = await o.js(`(async()=>JSON.stringify(await eval(await (await fetch('/tools/audit-ui.js',{cache:'reload'})).text())))()`); console.log('soi   ' + n + '  ' + String(r).slice(0, 900)); try { if (JSON.parse(r).some(x => !/^KHÔNG THẤY/.test(x))) o.xau = 1; } catch (e) { o.xau = 1; } /* chỉ xét thẻ và dòng đầu bàn: FOLD-CALL có thể đang trượt vào */ };
  await o.cmd('Page.enable'); await o.cmd('Runtime.enable'); await o.cmd('Network.enable'); await o.cmd('Network.setBlockedURLs', { urls: ['*workers.dev*', '*accounts.google.com*'] }); await o.cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true });
  await o.cmd('Page.addScriptToEvaluateOnNewDocument', { source: `try{const d=${JSON.stringify(ls)};localStorage.setItem('lpGuide',JSON.stringify({off:1}));if(!localStorage.getItem('daNap')){Object.keys(d).forEach(k=>localStorage.setItem(k,d[k]));localStorage.setItem('daNap','1')}}catch(e){}` });
  o.vaoTrang = (q = 'open=friends', trang = 'index.html?lobby=2d&') => o.cmd('Page.navigate', { url: 'http://127.0.0.1:' + (P + 2) + '/' + (trang.includes('?') ? trang : trang + '?') + q + '&srv=dev' + (NG === 'en' ? '&lang=en&i18n=debug' : '') });
  return o;
}
const p = (m, a, b) => fetch(API + '/p', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ a, c: m.c, k: m.k }, b)) }).then(r => r.json());
const CO = [[360, 640], [412, 915], [390, 844]], EN = NG === 'en';
const NAM = new Date().getFullYear();
(async () => {
  try {
    if (ANH) fs.mkdirSync(ANH, { recursive: true });
    for (let i = 0; ; i++) { try { await fetch(API + '/'); break; } catch (e) { if (i > 80) throw new Error('máy chủ không lên: ' + log.slice(-500)); await nghi(500); } }
    const tao = async (name, av) => { const k = (name + 'x'.repeat(30)).replace(/[^a-z]/gi, 'q'), r = await p({ k }, 'hello', { name, av, lv: 7 }); return { c: r.code, k }; };
    const [mB, mC, mD] = [await tao('Bình', 'p3'), await tao('Chi', 'p4'), await tao('Dũng', 'p1')];
    const q = s => `document.querySelector(${JSON.stringify(s)})`, hop = q('.cfm:not(.out) .tuoiChon'), LP = `JSON.parse(localStorage.getItem('lpTuoi')||'null')`;
    const may2 = async (i, ls) => {
      const A = await mo(i, ls, 390, 844);
      A.dem = async (n, chuan) => { for (const [w, h] of CO) { await A.cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true }); await nghi(450); if (chuan) await A.js(chuan); await A.anh(NG + '-' + n + '-' + w); await A.soi(n + ' ' + w); } };
      A.bam = async s => { const v = await A.doi(`(e=>{if(!e||e.disabled)return false;const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);if(!(t===e||e.contains(t))){e.scrollIntoView({block:'center'});return false}e.click();return true})(${s})`, 6000); if (v !== true) ok('bấm được ' + s, false, v); };
      A.chon = async nam => { await A.js(`(s=>{s.value='${nam}';s.dispatchEvent(new Event('change'))})(${hop})`); await A.bam(q('.cfm:not(.out) .cfmOk')); await A.doi(`!document.querySelector('.cfm')`, 3000); };
      return A;
    };

    // ----- người mới: chưa hỏi tuổi -----
    const A = await may2(0, { lpName: 'An' });
    await A.vaoTrang('open=settings'); ok('Cài đặt: nút đăng nhập chữ nổi, chưa tải gì của Google', !!await A.doi(q('#gBtn .tuoiGg')) && !A.goi.some(g => /accounts\.google/.test(g.u))); await A.dem('cai-dat-chua-hoi', `document.querySelector('.tuoiGg').scrollIntoView({block:'center'})`);
    await A.bam(q('.tuoiGg')); ok('bấm đăng nhập thì hỏi năm sinh', !!await A.doi(hop)); await nghi(300);
    ok('ô năm trống, nút Tiếp tục chưa bấm được, một nút vàng', await A.js(`${hop}.value===''&&document.querySelector('.cfm .cfmOk').disabled&&document.querySelectorAll('.cfm .cfmOk').length===1&&${hop}.getBoundingClientRect().height/(document.getElementById('stage').getBoundingClientRect().width/450)>=44`));
    ok('không gợi ý tuổi nào được vào', !/13|16|18|đủ tuổi|at least/i.test(await A.js(`(e=>[...e.querySelectorAll('small,h3,p,button')].map(x=>x.textContent).join(' '))(document.querySelector('.cfm'))`)));
    await A.dem('hop-hoi');
    await A.js(`LumaBack.back()`); await A.doi(`!document.querySelector('.cfm')`, 3000); ok('Back đóng hộp, chưa tính là đã hỏi', await A.js(`${LP}===null&&!!document.querySelector('.tuoiGg')&&!document.getElementById('settingsOvl').hidden`));
    await A.js(`LumaBack.back()`); await A.doi(`document.getElementById('settingsOvl').hidden`); await A.bam(`document.querySelector('#ltabs [data-tab=friends]')`); ok('mở Bạn bè lần đầu thì hỏi', !!await A.doi(hop));
    ok('đang hỏi thì chưa thấy mã, danh sách', await A.js(`document.getElementById('friendsOvl').classList.contains('frNo')&&!document.querySelector('#frList .frRow, #frList .frSee')`));
    await A.bam(q('.cfm:not(.out) .cfmNo')); ok('Để sau thì đóng bảng Bạn bè', !!await A.doi(`document.getElementById('friendsOvl').hidden&&!document.querySelector('.cfm')`, 3000) && await A.js(`${LP}===null`));
    // dưới 13
    await A.bam(`document.querySelector('#ltabs [data-tab=friends]')`); await A.doi(hop); await A.chon(NAM - 13);
    ok('đúng ranh giới 13: nhóm dưới 13, chỉ lưu nhóm và lúc hỏi', await A.js(`(o=>o.n==='nho'&&Object.keys(o).join()==='n,t')(${LP})`), await A.js(`localStorage.getItem('lpTuoi')`));
    ok('dưới 13: Bạn bè chỉ còn câu nhẹ nhàng', !!await A.doi(q('#frList .tuoiCau')) && await A.js(`!document.querySelector('#frList button')&&!document.getElementById('friendsOvl').hidden&&document.getElementById('frN').hidden`)); await A.dem('ban-be-nho');
    const tu = A.goi.length;
    await A.vaoTrang('open=friends'); await A.doi(q('#frList .tuoiCau')); await nghi(3000); ok('dưới 13: tải lại không hỏi lại, không gọi máy chủ bạn bè', await A.js(`!document.querySelector('.cfm')`) && !A.goi.slice(tu).some(g => /\/p$/.test(g.u)), A.goi.slice(tu).filter(g => /\/p$/.test(g.u)).map(g => g.b.slice(0, 60)));
    await A.vaoTrang('chat=' + mB.c); ok('dưới 13: liên kết tin nhắn không mở được chat', !!await A.doi(q('#frList .tuoiCau')) && await A.js(`document.getElementById('dm').hidden&&!document.querySelector('.cfm')`));
    await A.vaoTrang('open=settings'); ok('dưới 13: Cài đặt không có đăng nhập', !!await A.doi(q('#gBtn .tuoiCau')) && await A.js(`!document.querySelector('.tuoiGg')`) && !A.goi.some(g => /accounts\.google/.test(g.u))); await A.dem('cai-dat-nho', `document.querySelector('#gBtn').scrollIntoView({block:'center'})`);
    ok('không gửi năm sinh hay nhóm tuổi lên máy chủ', !A.goi.some(g => g.u.startsWith(API) && new RegExp('"nho"|lpTuoi|\\b' + (NAM - 13) + '\\b').test(g.b)));
    await A.vaoTrang('x=1', 'blocks/index.html'); await A.doi(`!!window.LumaFriendsLive`); const t2 = A.goi.length; await nghi(3500); ok('dưới 13: trong game cũng không hỏi máy chủ bạn bè', !A.goi.slice(t2).some(g => /\/p$/.test(g.u)), A.goi.slice(t2).filter(g => /\/p$/.test(g.u)).map(g => g.b.replace(/"k":"[^"]*",?/, '').slice(0, 120)));
    // hết 24 giờ mới hỏi lại
    await A.js(`localStorage.setItem('lpTuoi',JSON.stringify({n:'nho',t:Date.now()-864e5-1000}))`); await A.vaoTrang('open=friends'); ok('quá 24 giờ thì hỏi lại', !!await A.doi(hop)); await A.chon(1990);
    ok('người lớn: thấy mã và danh sách', !!await A.doi(q('#frList .frSee')) && await A.js(`${LP}.n==='lon'&&!document.getElementById('friendsOvl').classList.contains('frNo')`));
    await A.vaoTrang('open=settings'); ok('người lớn: Cài đặt đi thẳng tới đăng nhập Google', !!await A.doi(`document.getElementById('gBtn').textContent&&!document.querySelector('.tuoiGg,#gBtn .tuoiCau')&&!document.querySelector('.cfm')`));

    // ----- người đã có bạn từ trước: hỏi một lần khi mở Bạn bè -----
    const mA = await tao('An', 'p2'); await p(mB, 'add', { to: mA.c }); await p(mA, 'accept', { from: mB.c }); await p(mB, 'msg', { to: mA.c, text: 'Chào bạn' });
    const B = await may2(1, { lpName: 'An', lpMe: JSON.stringify(mA) });
    await B.vaoTrang('chat=' + mB.c); ok('liên kết tin nhắn: hỏi trước', !!await B.doi(hop)); ok('chưa trả lời thì chưa vào chat', await B.js(`document.getElementById('dm').hidden`));
    await B.chon(NAM - 18);
    ok('đúng ranh giới 18: nhóm 13 tới 17, vào chat', !!await B.doi(`!document.getElementById('dm').hidden&&!!document.querySelector('#dm .dmX')`) && await B.js(`${LP}.n==='thieu'`));
    ok('chat đầu tiên có nhắc an toàn', await B.js(`!document.querySelector('.dmNhac').hidden`)); await B.dem('nhac');
    await B.bam(q('.dmNhac button')); ok('bấm Đã hiểu thì ẩn', await B.js(`document.querySelector('.dmNhac').hidden`));
    await B.vaoTrang('chat=' + mB.c); await B.doi(`!!document.querySelector('#dm .dmX')`); ok('lần sau không hỏi tuổi, không nhắc lại', await B.js(`!document.querySelector('.cfm')&&document.querySelector('.dmNhac').hidden`));
    // tắt nhận lời kết bạn
    await B.vaoTrang('open=friends'); await B.doi(q('[data-a=nk]')); await B.dem('danh-sach', `document.querySelector('[data-a=nk]').scrollIntoView({block:'center'})`);
    await B.bam(q('[data-a=nk]')); ok('tắt nhận lời kết bạn', !!await B.doi(`document.querySelector('[data-a=nk]').getAttribute('aria-pressed')==='false'`) && (await p(mA, 'me')).nk === true);
    const r = await p(mC, 'add', { to: mA.c }); ok('người khác gửi lời: câu báo chung', r.err === 'Chưa gửi được lời kết bạn.' && !(await p(mA, 'me')).reqIn.length, r.err); await B.dem('tat-ket-ban', `document.querySelector('[data-a=nk]').scrollIntoView({block:'center'})`);
    await B.bam(q('[data-a=nk]')); ok('bật lại', !!await B.doi(`document.querySelector('[data-a=nk]').getAttribute('aria-pressed')==='true'`) && !(await p(mD, 'add', { to: mA.c })).err);

    // ----- bảng nhúng trong game (kit/bang.js), chưa hỏi -----
    await B.js(`localStorage.removeItem('lpTuoi')`); await B.vaoTrang('x=1', 'blocks/index.html'); await B.doi(`!!window.LumaBang&&document.readyState==='complete'`); await nghi(500);
    await B.js(`LumaBang.open('chat:${mB.c}')`); const K = `document.querySelector('#lpBang iframe').contentDocument`;
    ok('bảng trong game cũng hỏi', !!await B.doi(`!!${K}.querySelector('.cfm .tuoiChon')`)); await B.anh(NG + '-bang-game');
    await B.js(`${K}.querySelector('.cfm .cfmNo').click()`); ok('Để sau thì đóng luôn bảng, về game', !!await B.doi(`!document.getElementById('lpBang')`, 4000));
    await B.js(`LumaBang.open('friends')`); await B.doi(`!!${K}.querySelector('.cfm .tuoiChon')`); await B.js(`(s=>{s.value='1990';s.dispatchEvent(new (s.ownerDocument.defaultView.Event)('change'))})(${K}.querySelector('.tuoiChon'));${K}.querySelector('.cfm .cfmOk').click()`);
    ok('trả lời xong thì danh sách hiện trong bảng', !!await B.doi(`!!${K}.querySelector('#frList .frRow')`));

    if (EN) { const t = await A.js(`JSON.stringify([].concat(LpLang.missing()))`), t2 = await B.js(`JSON.stringify([].concat(LpLang.missing()).filter(x=>!/Dũng|Bình/.test(x)))`); ok('tiếng Anh không thiếu câu', /^(\[\]|\{\})$/.test(t2), [t, t2]); }
    if (may.some(m => m.xau)) ok('soi giao diện', false);
  } catch (e) { ok('hỏng giữa chừng', false, e.message); }
  don(); await nghi(700); try { fs.rmSync(KHO, { recursive: true, force: true, maxRetries: 5 }); } catch (e) {} console.log(hong ? hong + ' HỎNG' : 'TẤT CẢ ĐẠT'); process.exit(hong ? 1 : 0);
})();
