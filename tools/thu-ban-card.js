#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Bàn Card, chống bấm nhầm (docs/KE-HOACH-CARD-2.md, Đợt 0 và 1), chạm thật trong Chrome:
   nút vừa hiện chưa nhận chạm, ALL-IN phải nhấn giữ, bấm loạn không ra all-in, ô "Theo" tự hủy khi giá đổi, POT khớp lõi luật.
   Chạy: node tools/thu-ban-card.js [thư-mục-ảnh] [360|390|412]   (không ghi cỡ: ba cỡ chạy cùng lúc, chia nhau số lần bấm loạn; LOAN=1000 số lần bấm loạn, VAN=6 số ván đối chiếu POT) */
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), http = require('http');
const GOC = path.join(__dirname, '..'), P = 13100 + Math.floor(Math.random() * 200) * 2, nghi = ms => new Promise(r => setTimeout(r, ms));
const ANH = process.argv[2] || '', RONG = +process.argv[3] || 390, CAO = { 360: 640, 390: 844, 412: 915 }[RONG], LOAN = +process.env.LOAN || 1000, VAN = +process.env.VAN || 6;
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', woff2: 'font/woff2', mp3: 'audio/mpeg' };
let hong = 0; const ok = (c, t, x) => { if (!c) hong++; console.log((c ? 'ok   ' : 'HỎNG ') + t + (c || x === undefined ? '' : ' | ' + JSON.stringify(x))); };
const sv = http.createServer((q, r) => { const p = DUONG.join(decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': KIEU[p.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(fs.readFileSync(p)); }).listen(P + 1, '127.0.0.1');
if (!process.argv[3]) { sv.close(); Promise.all([360, 390, 412].map(c => new Promise(r => { let o = ''; const p = spawn(process.execPath, [__filename, ANH, String(c)], { env: { ...process.env, LOAN: String(Math.ceil(LOAN / 3)), VAN: String(Math.max(2, Math.ceil(VAN / 3))) } }); p.stdout.on('data', d => o += d); p.stderr.on('data', d => o += d); p.on('exit', m => { console.log('== cỡ ' + c + '\n' + o); r(m); }); }))).then(m => process.exit(m.some(Boolean) ? 1 : 0)); }
else (async () => {
  const ch = spawn(CHROME, [...require('./cua-so.js')(), '--mute-audio', '--remote-debugging-port=' + P, '--user-data-dir=' + require('./cua-so.js').dir('lpban-'), '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  try {
    let t; for (let i = 0; i < 100 && !t; i++) { await nghi(200); try { t = (await (await fetch('http://127.0.0.1:' + P + '/json')).json()).find(x => x.type === 'page'); } catch (e) {} }
    const ws = new WebSocket(t.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { cho.get(d.id)(d.result || {}); cho.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') ok(false, 'trang báo lỗi', (d.params.exceptionDetails.exception || {}).description); };
    const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true }); return r.exceptionDetails ? 'LỖI ' + (r.exceptionDetails.exception || {}).description : r.result && r.result.value; };
    const doi = async (s, ten, giay = 60) => { let v; for (let i = 0; i < giay * 20; i++) { v = await js(s); if (v === true) return true; await nghi(50); } ok(false, 'chờ quá lâu: ' + ten, v); return false; };
    const anh = async ten => { if (!ANH) return; fs.mkdirSync(ANH, { recursive: true }); const r = await cmd('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(ANH, ten + '-' + RONG + '.png'), Buffer.from(r.data, 'base64')); };
    const tam = s => js(`(()=>{const r=document.querySelector('${s}').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`);
    const cham = async (x, y, giu = 30) => { await cmd('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await nghi(giu); await cmd('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
    const nut = async (s, giu) => cham(...await tam(s), giu);
    const LUOT = `(document.getElementById('seat0').classList.contains('turn')&&!document.getElementById('actions').classList.contains('off'))`;
    // cỡ thật trên máy: chữ ít nhất 11px, số tiền 13px, nút hành động cao 48px, nút khác 44px
    const co = ten => js(`(()=>{const T=document.getElementById('table'),k=+getComputedStyle(document.getElementById('stage')).getPropertyValue('--k'),x=[];const thay=e=>{const r=e.getBoundingClientRect();if(!(r.width&&r.height))return false;for(let p=e;p&&p!==T.parentNode;p=p.parentNode){const c=getComputedStyle(p);if(c.visibility==='hidden'||+c.opacity<.2||c.display==='none')return false}return true};
      T.querySelectorAll('*').forEach(e=>{const t=[...e.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim()).map(n=>n.textContent.trim()).join(' ');if(!t||e.closest('.card,#felt,.av,.lv')||!thay(e))return;const f=parseFloat(getComputedStyle(e).fontSize)*k,min=e.matches('.stk,.bAmt,#pot b')?12.95:10.95;if(f<min)x.push('chữ '+f.toFixed(1)+' '+(e.id||e.className||e.tagName+'<'+(e.parentNode.id||e.parentNode.className))+' '+t.slice(0,20))});
      T.querySelectorAll('button,#preAct label').forEach(e=>{if(!thay(e))return;const h=e.getBoundingClientRect().height,m=e.closest('#actions,#preAct')?47.9:43.9;if(h<m)x.push('nút '+h.toFixed(1)+' '+(e.id||e.className||e.textContent.slice(0,12)))});return x})()`).then(x => ok(Array.isArray(x) && !x.length, 'cỡ chữ, cỡ nút: ' + ten, x));
    const kiem = async ten => { await co(ten); const r = await js(`(async()=>eval(await(await fetch('/tools/audit-ui.js')).text()))()`); const s = typeof r === 'string' ? r : JSON.stringify(r); ok(/KHÔNG THẤY LỖI/.test(s), 'audit-ui: ' + ten, s); };
    const toiLuot = async () => { // tới lượt mình; ván mình đã bỏ/hết thì chờ ván sau
      for (let i = 0; i < 4000; i++) { if (await js(LUOT)) { await nghi(450); if (await js(LUOT)) return true; } await js(`(document.querySelector('#handEnd.on .heGo')||{click(){}}).click();(document.querySelector('.panel .gold')||{click(){}}).click();(document.querySelector('.cfm:not(.out) .cfmOk')||{click(){}}).click()`); await nghi(50); } ok(false, 'không tới lượt'); return false; };
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Network.setBlockedURLs', { urls: ['*workers.dev*', '*accounts.google.com*'] });
    await cmd('Emulation.setDeviceMetricsOverride', { width: RONG, height: CAO, deviceScaleFactor: 2, mobile: true }); await cmd('Emulation.setTouchEmulationEnabled', { enabled: true });
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('lpPokerTut','2');localStorage.setItem('lpTuoi','{"n":"lon","t":0}');localStorage.setItem('lpGuide','{"off":1}');localStorage.setItem('lpTut','2');` });
    await cmd('Page.navigate', { url: `http://127.0.0.1:${P + 1}/poker/index.html` });
    await doi(`!!(window.G&&G.api&&G.api.startSession&&G.api.ART['av-p1'])`, 'trang Card');
    // nhật ký nước đi của mình; bot nghĩ nhanh cho bài thử khỏi lâu (chỉ trong bài thử)
    await js(`(()=>{LP_BOT.thinkMs=()=>250;window.__di=[];const a=LP_TABLE.act;LP_TABLE.act=function(T,s,x){const h=T.hand,ev=a.apply(this,arguments);if(s===0)__di.push({x:x.type,to:x.to,kind:ev[0].kind,no:T.handNo});return ev};G.api.W().chips=5e6;1})()`);
    js(`void G.api.startSession('cash', LP_MODES.CASH[0], LP_MODES.CASH[0].buyMax)`);

    // 1. POT khớp lõi
    let lech = [], dem = 0; const v0 = await js('G.T?G.T.handNo:0');
    while (await js(`G.T.handNo<${v0 + VAN}`)) { if (!await toiLuot()) break;
      const p = await js(`({m:Math.round(G.disp.pot+G.disp.bet.reduce((a,b)=>a+b,0)),l:LP_TABLE.pot(G.T)})`); dem++; if (p.m !== p.l) lech.push(p);
      if (dem === 1) { await anh('luot'); await kiem('tới lượt'); }
      const allin = await js(`G.L.toCall>=G.L.stack`); await nut(allin || await js('G.L.toCall>G.T.bb*12') ? '#aFold' : '#aCall'); await nghi(120); }
    ok(dem >= Math.min(4, VAN) && !lech.length, `POT trên màn khớp lõi ở ${dem} lượt`, lech);

    // 2. chạm ngay khi nút vừa hiện
    await js(`(()=>{const A=document.getElementById('actions');window.__som=0;new MutationObserver(()=>{if(!A.classList.contains('off')&&!window.__xong){__xong=1;const n=__di.length;['aFold','aCall','aRaise'].forEach(i=>document.getElementById(i).click());setTimeout(()=>{__som=__di.length===n&&!document.getElementById('raisePanel').classList.contains('on')?1:-1},60)}}).observe(A,{attributes:true});1})()`);
    if (await js(LUOT)) await nut('#aCall'); await toiLuot(); ok(await js('__som') === 1, 'nút vừa hiện: chạm sớm không ăn', await js('__som'));

    // 3. ALL-IN: không còn ở hàng tố nhanh, chạm không ăn, giữ nửa chừng không ăn, giữ đủ thì ăn
    for (let i = 0; i < 30 && !await js('G.L.canRaise&&G.L.minTo<G.L.maxTo'); i++) { await nut('#aFold'); await nghi(200); await toiLuot(); }
    ok(!await js(`/ALL/.test(document.getElementById('quickBet').textContent)`), 'hàng tố nhanh không có ALL-IN');
    let n = await js('__di.length'); await nut('#aRaise', 20); await nut('#aRaise', 20); await nghi(100); ok(await js('__di.length') === n && await js(`document.getElementById('raisePanel').classList.contains('on')`), 'chạm đúp TỐ chỉ mở khay tố');
    await nghi(350); await anh('thanhto'); await kiem('mở thanh tố');
    const go = await js(`(()=>{const b=G.T.bb,q=k=>document.querySelector('#rPhim [data-p="'+k+'"]').click();document.getElementById('rSo').click();String(b*7).split('').forEach(q);q('✓');return document.getElementById('rOk').textContent.includes(G.api.fmt(b*7))&&document.getElementById('rPhim').hidden})()`); ok(go === true || await js('G.L.minTo>G.T.bb*7||G.L.maxTo<G.T.bb*7'), 'chạm số để gõ mức tố', go);
    await js(`document.getElementById('rSo').click()`); await anh('phimso'); await js(`document.getElementById('rSo').click()`);
    ok(await js(`(()=>{const a=document.getElementById('raisePanel').getBoundingClientRect();return [...document.querySelectorAll('.seat:not(.empty):not(#seat0) .av,#cards .card')].every(e=>{const r=e.getBoundingClientRect();return r.bottom<=a.top+3||r.right<a.left||!r.width})})()`), 'khay tố không che ghế hay lá bài nào');
    await nut('#rDong'); ok(!await js(`document.getElementById('raisePanel').classList.contains('on')`) && await js('__di.length') === n, 'nút Quay lại đóng khay tố, không tố');
    await nut('#aRaise'); await nghi(400); await cham(...await js(`(()=>{const r=document.getElementById('rTrack').getBoundingClientRect();return [r.right-1,r.top+r.height/2]})()`)); await nghi(80);
    ok(await js(`/^ALL-IN/.test(document.getElementById('rOk').textContent)`), 'kéo hết thanh: ALL-IN'); await anh('allin-cho');
    await nut('#rOk', 40); await nghi(80); await nut('#rAll', 40); await nghi(80); await nut('#rOk', 250); await nghi(500);
    ok(await js('__di.length') === n, 'chạm hoặc giữ nửa chừng: chưa ALL-IN', await js('__di.slice(-1)')); await anh('allin-nhac');
    await nut('#rOk', 750); await nghi(100); ok((await js('(__di.slice(-1)[0]||{}).kind')) === 'allin' && await js('__di.length') === n + 1, 'giữ đủ nửa giây: ALL-IN', await js('__di.slice(-1)'));

    // 4. ô đặt trước
    for (let i = 0; i < 2400 && !await js(`!document.getElementById('preAct').hidden&&!document.querySelector('.panel')`); i++) { await js(`(document.querySelector('#handEnd.on .heGo')||{click(){}}).click();(document.querySelector('.panel .gold')||{click(){}}).click();(document.querySelector('.cfm:not(.out) .cfmOk')||{click(){}}).click();${LUOT}&&G.L.canCheck&&document.getElementById('aCall').click()`); await nghi(50); }
    const lap = await js(`(()=>{const o=i=>document.getElementById(i).getBoundingClientRect(),a=o('preCF').left+o('preCF').width/2,l=document.getElementById('preCF').parentNode.getBoundingClientRect(),f=o('aFold'),c=document.getElementById('preCA').parentNode.getBoundingClientRect(),k=o('aCall');return Math.abs(l.left-f.left)<4&&Math.abs(l.right-f.right)<4&&(c.width===0||Math.abs(c.left-k.left)<4)})()`);
    ok(lap === true, 'ô đặt trước nằm đúng trên nút cùng nghĩa', lap); await anh('dattruoc'); await kiem('ô đặt trước');
    const huy = await js(`(()=>{const H=G.T.hand,c=document.getElementById('preCA');G.int.paintPre(true);if(c.parentNode.hidden)return 'ẩn';if(!c.checked)c.click();const a=!!G.pre&&G.pre.k==='theo',cu=H.highBet;H.highBet+=G.T.bb*3;G.int.paintPre(true);const b=G.pre===null&&!c.checked;H.highBet=cu;G.int.paintPre(true);return a&&b})()`);
    ok(huy === true || huy === 'ẩn', 'có người tố thêm thì ô Theo tự hủy', huy);

    // 5. bấm loạn: chạm ngắn khắp vùng nút, không bao giờ ra all-in
    n = await js('__di.length'); const vung = await js(`(()=>{const a=document.getElementById('aFold').getBoundingClientRect(),b=document.getElementById('aRaise').getBoundingClientRect(),return [a.right+4,b.top-200,b.right,b.bottom]})()`);
    for (let i = 0; i < LOAN; i++) { const duoi = Math.random() < .5; await cham(vung[0] + Math.random() * (vung[2] - vung[0]), duoi ? vung[3] - Math.random() * 40 : vung[1] + Math.random() * (vung[3] - vung[1]), 8 + Math.random() * 60);
      if (i % 12 === 0) await js(`(document.querySelector('#handEnd.on .heGo')||{click(){}}).click();(document.querySelector('.panel .gold')||{click(){}}).click();document.querySelectorAll('#coachP.on #coachX,#miniDrop.on .px,#thrCard .px').forEach(b=>b.click());(document.querySelector('.cfm:not(.out) .cfmOk')||{click(){}}).click()`); }
    const di = await js(`__di.slice(${n})`); ok((di.length > 0 || LOAN < 500) && !di.some(d => d.kind === 'allin'), `bấm loạn ${LOAN} lần, ${di.length} nước đi, không all-in`, di.filter(d => d.kind === 'allin'));

    // 6. nhiệm vụ xong trong bàn
    const nv = await js(`(()=>{const W=G.api.W(),cu=G.doneQuests();W.side.prog['a-hands100']=100;G.questPop(cu);return 1})()`) && await (async () => { let t = ''; for (let i = 0; i < 80 && !/Xong (\d+ )?nhiệm vụ/.test(t); i++) { await nghi(100); t = await js(`document.getElementById('bNhe').textContent+' '+document.getElementById('toast').textContent`); } return t; })();
    ok(/Xong (\d+ )?nhiệm vụ/.test(nv), 'xong nhiệm vụ trong bàn thì báo', nv);
  } catch (e) { ok(false, e.stack); }
  ch.kill(); sv.close(); console.log(hong ? 'HỎNG ' + hong : 'ĐẠT'); setTimeout(() => process.exit(hong ? 1 : 0), 300);
})();
