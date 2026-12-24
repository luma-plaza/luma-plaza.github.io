#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Card online, Đợt 6 (docs/KE-HOACH-CARD-2.md): hai Chrome cùng bàn, máy chủ wrangler riêng (cổng ngẫu nhiên, dữ liệu tạm).
   Kiểm: thẻ kết ván, lịch sử và xem lại, thống kê, thêm giờ, Tip dealer, rớt mạng giữa lượt rồi nối lại, hết chip mua lại, tổng kết phiên, ví khớp.
   Chạy: node tools/thu-card-online.js [thư-mục-ảnh]   (khoảng 1 phút)
   Thử với máy chủ khác: SERVER=<thư mục server> WRANGLER=<wrangler.js>; CU=1 khi máy chủ đó chưa có thêm giờ và Tip (hai nút phải không hiện); CU_TIP=1 khi chỉ chưa có Tip. */
const { spawn, execSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const GOC = path.join(__dirname, '..'), ANH = process.argv[2] || '', nghi = ms => new Promise(r => setTimeout(r, ms)), CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
const MAY_CHU = process.env.SERVER || DUONG.join('server'), WR = process.env.WRANGLER || path.join(MAY_CHU, 'node_modules/wrangler/bin/wrangler.js'), CU = !!process.env.CU, CU_TIP = CU || !!process.env.CU_TIP;
const P = 12500 + Math.floor(Math.random() * 100) * 4, SV = P + 3, API = 'http://127.0.0.1:' + SV, KHO = fs.mkdtempSync(path.join(os.tmpdir(), 'lpban-')), KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', wasm: 'application/wasm' };
let hong = 0, log = ''; const ok = (t, c, x) => { if (!c) hong++; console.log((c ? 'đạt   ' : 'HỎNG  ') + t + (x === undefined ? '' : '  ' + JSON.stringify(x))); };
const web = http.createServer((q, r) => { const p = DUONG.join(decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': KIEU[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(P + 2, '127.0.0.1');
const wr = spawn(process.execPath, [WR, 'dev', '--port', String(SV), '--inspector-port', String(P + 1000), '--persist-to', KHO], { cwd: MAY_CHU, stdio: ['ignore', 'pipe', 'pipe'] }); wr.stdout.on('data', d => log += d); wr.stderr.on('data', d => log += d);
const may = []; const don = () => { may.forEach(m => m.ch.kill()); try { process.platform === 'win32' ? execSync('taskkill /PID ' + wr.pid + ' /T /F', { stdio: 'ignore' }) : wr.kill(); } catch (e) {} web.close(); };
setTimeout(() => { console.log('HỎNG  quá 280 giây'); don(); process.exit(1); }, 280000).unref();
async function mo(i, ls, w, h) {
  const cong = P + i, ch = spawn(CHROME, [...require('./cua-so.js')(i), '--mute-audio', `--host-resolver-rules=MAP 127.0.0.1:8787 127.0.0.1:${SV}`, '--remote-debugging-port=' + cong, '--user-data-dir=' + require('./cua-so.js').dir('lpban-'), '--no-first-run', 'about:blank'], { stdio: 'ignore' }), o = { ch }; may.push(o);
  let t; for (let k = 0; k < 80 && !t; k++) { await nghi(200); try { t = (await (await fetch('http://127.0.0.1:' + cong + '/json')).json()).find(x => x.type === 'page'); } catch (e) {} }
  const ws = new WebSocket(t.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
  o.khung = []; ws.onmessage = e => { const d = JSON.parse(e.data); if (cho.has(d.id)) { cho.get(d.id)(d.result || {}); cho.delete(d.id); } if (d.method === 'Runtime.exceptionThrown') ok('lỗi trang ' + i, false, ((d.params.exceptionDetails.exception || {}).description || '').slice(0, 300)); if (d.method === 'Network.webSocketFrameReceived') o.khung.push(d.params.response.payloadData); };
  o.cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  o.js = async s => { const r = await o.cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true, userGesture: true }); return r.exceptionDetails ? 'LỖI ' + ((r.exceptionDetails.exception || {}).description || '') : r.result && r.result.value; };
  o.doi = async (s, ms = 12000) => { let v; for (let t0 = Date.now(); Date.now() - t0 < ms;) { v = await o.js(s); if (v && !String(v).startsWith('LỖI')) return v; await nghi(150); } return v; };
  o.anh = async n => { if (!ANH) return; const r = await o.cmd('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(ANH, n + '.png'), Buffer.from(r.data, 'base64')); };
  o.soi = async n => { const r = await o.js(`(async()=>JSON.stringify(await eval(await (await fetch('/tools/audit-ui.js',{cache:'reload'})).text())))()`); console.log('soi   ' + n + '  ' + String(r).slice(0, 900)); try { if (JSON.parse(r).some(x => /#thr|whoN|tInfo/.test(x) && !/^ĐÈ NHAU/.test(x))) o.xau = 1; } catch (e) { o.xau = 1; } /* chỉ xét thẻ và dòng đầu bàn: FOLD-CALL có thể đang trượt vào */ };
  await o.cmd('Page.enable'); await o.cmd('Runtime.enable'); await o.cmd('Network.enable'); await o.cmd('Network.setBlockedURLs', { urls: ['*workers.dev*', '*accounts.google.com*'] }); await o.cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true });
  await o.cmd('Page.addScriptToEvaluateOnNewDocument', { source: `window.__ws=[];{const O=WebSocket;window.WebSocket=class extends O{constructor(...a){super(...a);__ws.push(this)}}};try{const d=${JSON.stringify(ls)};localStorage.setItem('lpPokerTut','2');localStorage.setItem('lpTuoi','{"n":"lon","t":0}');localStorage.setItem('lpGuide',JSON.stringify({off:1}));if(!localStorage.getItem('daNap')){Object.keys(d).forEach(k=>localStorage.setItem(k,d[k]));localStorage.setItem('daNap','1')}}catch(e){}` });
  o.vaoTrang = () => o.cmd('Page.navigate', { url: 'http://127.0.0.1:' + (P + 2) + '/poker/index.html?srv=dev' });
  return o;
}
const LUOT = `!!(!document.getElementById('actions').classList.contains('off')&&G.L&&G.online.state().V.toAct===0)`;
const di = (m, id) => m.js(`(()=>{if(!(${LUOT}))return 0;const b=document.getElementById(G.L.canCheck?'aCall':'${id}');b.click();return 1})()`);
(async () => {
  try {
    const [A, B] = await Promise.all([mo(0, { lpName: 'Sep Duy' }, 390, 844), mo(1, { lpName: 'Hoa' }, 360, 640), (async () => { for (let i = 0; ; i++) { try { await fetch(API + '/room/ZZZZZZ'); break; } catch (e) { if (i > 80) throw new Error('máy chủ không lên: ' + log.slice(-500)); await nghi(500); } } })()]), AB = [A, B];
    const { code } = await (await fetch(API + '/room', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ mode: 'cash', room: 'c1', bots: [] }) })).json();
    await Promise.all(AB.map(m => m.vaoTrang())); await Promise.all(AB.map(m => m.doi(`!!(window.G&&G.online&&G.tongPhien&&G.xemLai)`)));
    await Promise.all(AB.map(m => m.js(`(()=>{G.api.W().chips=50000;G.api.saveW();G.online.join(${JSON.stringify(code)})})()`)));
    const vao = `(()=>{const s=G.online.state();if(s.me>=0&&s.V)return true;const b=document.getElementById('buyin');if(!b.hidden)document.getElementById('biGo').click();return false})()`; await Promise.all(AB.map(m => m.doi(vao)));
    const dau = await Promise.all(AB.map(m => m.js(`G.phien&&[G.phien.mua,G.api.W().chips]`))); ok('vào bàn: phiên ghi đúng chip mua vào', dau.every(x => x && x[0] + x[1] === 50000), dau);
    const choLuot = async ms => { for (let t = Date.now(); Date.now() - t < (ms || 15000);) { for (const m of AB) if (await m.js(LUOT) === true) return m; await nghi(100); } const tt = []; for (const m of AB) { await m.anh('on-ket-' + AB.indexOf(m)); tt.push(await m.js(`JSON.stringify([G.online.state().V.toAct,G.online.state().V.done,G.online.state().V.handNo,G.T.seats.map(x=>x&&x.stack),document.getElementById('actions').className,document.hidden,!!G.L,[...document.querySelectorAll('#stage>.panel')].map(p=>p.textContent.slice(0,60))])`)); } throw new Error('không ai tới lượt ' + tt.join(' | ')); };
    const mau = await A.js('G.phien.mua');
    // 1. bỏ bài / thắng: thẻ kết ván, lịch sử
    let m = await choLuot(); await nghi(450); await m.js(`document.getElementById('aFold').click()`); const kia = m === A ? B : A;
    ok('người thắng thấy thẻ kết ván', await kia.doi(`document.getElementById('handEnd').classList.contains('on')&&/^\\+/.test(document.querySelector('.heT').textContent)`, 6000)); await nghi(300); await kia.anh('on-thang');
    ok('có nút KHOE BÀI, không có LÁ TIẾP THEO', await kia.js(`!!document.querySelector('.heShow')&&!document.querySelector('.heLa')`)); await kia.js(`document.querySelector('.heShow').click()`);
    ok('khoe bài: người kia thấy hai lá', await m.doi(`Object.keys(G.T.hand.shown||{}).length===1`, 6000)); await m.anh('on-khoe');
    // 2. thêm giờ
    m = await choLuot(); const han = await m.js(`[G.online.state().V.handNo,G.themGio]`);
    if (CU) { await nghi(12500); ok('máy chủ bản cũ: không hiện nút thêm giờ', await m.js(`document.getElementById('themGio').hidden`)); }
    else { ok('sắp hết giờ: hiện nút thêm giờ', await m.doi(`!document.getElementById('themGio').hidden`, 14000), han); await m.anh('on-them-gio'); await m.js(`document.getElementById('themGio').click()`); ok('thêm giờ: máy chủ trừ một lần, hạn dài ra', await m.doi(`G.themGio===2&&document.getElementById('themGio').hidden`, 3000)); await nghi(9500); ok('quá 20 giây vẫn còn lượt', await m.js(LUOT) === true); }
    // 3. rớt mạng giữa lượt, nối lại, đánh tiếp
    await m.js(`__ws.filter(w=>/room/.test(w.url)).pop().close()`); ok('mất kết nối: báo và khóa nút', await m.doi(`!document.getElementById('onNet').hidden&&!(${LUOT})`, 3000)); ok('nối lại: lượt mở lại ngay', await m.doi(LUOT, 8000)); await nghi(450); ok('đánh tiếp được', await di(m, 'aCall') === 1); await nghi(700); ok('máy chủ nhận nước đi sau khi nối lại', await m.js(`!(${LUOT})`));
    // 3b. Tip dealer: người đang trong ván tip thì ván xong mới trừ, cả bàn thấy cảnh, ví khớp
    m = await choLuot(20000); const k2 = m === A ? B : A, ten = m === A ? 'Sep Duy' : 'Hoa'; await nghi(450);
    if (CU_TIP) ok('máy chủ bản cũ: ẩn nút Tip', await m.js(`getComputedStyle(document.getElementById('dTip')).display==='none'`));
    else {
      const t0 = await m.js(`[G.T.seats[0].stack,G.T.bb]`), con = t0[0] - t0[1];
      ok('bàn thường online: có nút Tip, mở ba mức', await m.js(`(()=>{const b=document.getElementById('dTip');if(getComputedStyle(b).display==='none')return false;b.click();return document.querySelectorAll('#tipPick:not([hidden]) button').length===3})()`)); await nghi(250); await m.anh('on-tip-muc'); await m.soi('mức Tip');
      await m.js(`document.querySelector('#tipPick [data-m="1"]').click()`);
      const canh = `(()=>{const d=document.getElementById('dSay');return d.classList.contains('on')&&/Tip 1BB/.test(d.textContent)&&d.textContent})()`;
      ok('người tip thấy cảnh Tip', !!await m.doi(canh, 3000)); const c2 = await k2.doi(canh, 3000); ok('người kia cũng thấy, có tên người tip', String(c2).includes(ten), c2); await nghi(500); await m.anh('on-tip'); await k2.anh('on-tip-kia');
      ok('đang trong ván: chip trên bàn chưa đổi, ví tạm đã trừ', await m.doi(`G.tipCho===${t0[1]}&&G.T.seats[0].stack===${t0[0]}&&JSON.parse(localStorage.lpOnSeat).chips===${con}`, 3000), await m.js(`[G.tipCho,G.T.seats[0].stack,localStorage.lpOnSeat]`));
      await m.js(`document.getElementById('aFold').click()`);
      const ghe = `G.online.state().V.players.findIndex(p=>p&&p.name===${JSON.stringify(ten)})`;
      for (let t = Date.now(); Date.now() - t < 60000 && await m.js('G.tipCho'); await nghi(300)) if (await k2.js(LUOT) === true) { await nghi(450); await di(k2, 'aFold'); }   // có người thứ ba thì người kia phải đánh nốt ván
      ok('ván xong: trừ đúng 1 BB, số trên ghế khớp', await m.doi(`G.tipCho===0&&G.T.seats[0].stack===${con}&&G.disp.stack[0]===${con}&&JSON.parse(localStorage.lpOnSeat).chips===${con}`, 30000), await m.js(`[G.tipCho,G.T.seats[0].stack,G.disp.stack[0]]`));
      ok('máy người kia cũng hạ số chip', await k2.doi(`(()=>{const i=${ghe};return G.disp.stack[i]===${con}&&document.querySelector('#seat'+i+' .stk').textContent===G.api.tien(${con})})()`, 10000), await k2.js(`G.disp.stack[${ghe}]`));
    }
    // 4. đánh vài ván nhanh rồi cùng all-in tới khi có người hết chip
    for (let v = 0; v < 6; v++) { m = await choLuot(20000); await nghi(420); await m.js(`document.getElementById(G.L.canCheck?'aCall':'aFold').click()`); await nghi(250); }
    let het = null; for (let t = Date.now(); Date.now() - t < 100000 && !het;) { for (const x of AB) { if (await x.js(`!!document.getElementById('bustP')`)) het = x;
      await x.js(`(()=>{if(!(${LUOT}))return;__ws.filter(w=>/room/.test(w.url)).pop().send(JSON.stringify({t:'act',a:G.L.canRaise?{type:'raise',to:G.L.maxTo}:{type:G.L.canCheck?'check':'call'}}));G.int.cancelHero()})()`); } await nghi(350); }
    ok('hết chip: bảng Mua lại', !!het); if (!het) throw new Error('không ai hết chip'); ok('bảng hết chip chỉ bật sau khi lật đủ bài', await het.js(`!(G.disp.board.length>0&&G.disp.board.length<5)`)); await nghi(400); await het.anh('on-het-chip'); const w0 = await het.js('G.api.W().chips'); ok('một nút vàng, không bảng thứ hai', await het.js(`document.querySelectorAll('#stage>.panel').length===1&&document.querySelectorAll('#bustP .gold').length===1`));
    await het.js(`document.getElementById('bBuy').click()`); ok('mua lại: có chip, ví trừ đúng', await het.doi(`G.T&&G.T.seats[0].stack>0&&G.phien.mua===${mau * 2}&&G.api.W().chips===${w0 - mau}`, 12000), await het.js(`[${mau},${w0},G.phien.mua,G.phien.muc,G.api.W().chips,G.T.seats[0]&&G.T.seats[0].stack,G.online.state().connected,document.getElementById('bNhe').textContent]`));
    if (hong) { const xem = `JSON.stringify([G.online.state().V.handNo,G.online.state().V.done,G.online.state().V.toAct,G.online.state().S0.q,G.T.seats.map(x=>x&&x.stack),localStorage.lpOnSeat])`; for (let i = 0; i < 3; i++) { console.log('soi', await A.js(xem), '|', await B.js(xem)); await nghi(2500); } console.log('khung cuối', het.khung.slice(-6).map(x => x.slice(0, 700)).join('\n')); await A.anh('on-loi-0'); await B.anh('on-loi-1'); }
    // 5. lịch sử, thống kê
    for (const x of AB) { const r = await x.js(`(()=>{const h=JSON.parse(localStorage.lpHist||'[]');return {n:h.length,phien:G.phien.n,tk:G.api.W().prof.hands,lech:h.filter(v=>!v.r||Math.abs(G.tuaVan(v,v.r.e.length).st[0]-v.r.se[0][2]-v.net)>2).map(v=>[v.net,v.r&&v.r.se[0],v.r&&G.tuaVan(v,v.r.e.length).st]),lo:h.filter(v=>v.r&&!v.sd&&Object.keys(v.r.h).length>1).length}})()`); ok('lịch sử, thống kê đủ ván; xem lại khớp lãi lỗ', r && r.n > 1 && r.phien === r.tk && r.n === r.tk && !r.lech.length, r); }
    // 6. rời bàn: tổng kết phiên, ví khớp
    await A.js(`G.onlineLeave()`); ok('rời bàn: Tổng kết phiên', await A.doi(`!!document.querySelector('.tpP')`, 4000)); await nghi(400); await A.anh('on-tong-ket'); ok('ví sau phiên = 50.000 cộng lãi lỗ', await A.js(`(()=>{const t=document.querySelector('.tpS').textContent,l=G.api.W().chips-50000;return t===(l>0?'+':l<0?'−':'±')+G.api.fmt(Math.abs(l))})()`), await A.js(`[document.querySelector('.tpS').textContent,G.api.W().chips]`));
    // 7. bàn offline: bấm Tip rồi mời bạn giữa ván, bàn chuyển lên online: Tip vẫn phải bị trừ
    await A.js(`(()=>{document.querySelectorAll('.panel').forEach(p=>p.remove());G.api.startSession('cash',LP_MODES.CASH[0],5000)})()`);
    const TOI = `!!(G.mode==='cash'&&document.getElementById('seat0').classList.contains('turn')&&!document.getElementById('actions').classList.contains('off'))`;
    ok('bàn offline: tới lượt', await A.doi(TOI, 40000)); await nghi(450);
    const t7 = await A.js(`[G.api.W().chips,G.T.seats[0].stack,G.T.bb]`);
    await A.js(`(()=>{document.getElementById('dTip').click();document.querySelector('#tipPick [data-m="1"]').click()})()`);
    ok('mời bạn giữa ván', await A.js(`(()=>{const i=G.T.seats.findIndex((x,k)=>k&&!x);if(i<0)return false;G.seatMenu(i);const b=document.querySelector('#seatMenu [data-a=friend]');if(!b)return false;b.click();return true})()`));
    await A.js(`document.getElementById('aFold').click()`);
    ok('bàn chuyển lên online', await A.doi(`G.mode==='online'&&G.online.state().me>=0&&!!localStorage.lpOnSeat`, 90000), await A.js(`JSON.stringify([G.mode,G.T&&G.T.hand&&G.T.hand.done,!!G.goOnline,G.quit,G.online.state().me,localStorage.lpOnSeat||null])`));
    const s7 = await A.js(`[G.api.W().chips,JSON.parse(localStorage.lpOnSeat).chips]`);
    ok('chuyển bàn: ví cộng chip trên bàn hụt đúng một lần Tip', s7[0] + s7[1] === t7[0] + t7[1] - t7[2], { truoc: t7, sau: s7 });
  } catch (e) { ok('hỏng giữa chừng', false, e.message); }
  don(); await nghi(700); try { fs.rmSync(KHO, { recursive: true, force: true, maxRetries: 5 }); } catch (e) {} console.log(hong ? hong + ' HỎNG' : 'TẤT CẢ ĐẠT'); process.exit(hong ? 1 : 0);
})();
