#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Card, chiều sâu 23/12 (docs/KE-HOACH-CARD-3.md): Hũ tham lam có mốc sắp thưởng, bàn chung kết, có thưởng, Chơi lại đúng giải; mua vào nói phòng có ai;
   AI tắt vẫn nhớ chỗ sai; Tình huống hỏi lại lỗi của mình; báo cáo tuần trong hồ sơ. Số người còn lại được xếp sẵn chỉ trong bài thử này.
   Chạy: node tools/thu-card-3.js [thư-mục-ảnh] [360|390|412] [en] */
const LANG = process.argv[4] === 'en';
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), http = require('http');
const GOC = path.join(__dirname, '..'), P = 13100 + Math.floor(Math.random() * 200) * 2, nghi = ms => new Promise(r => setTimeout(r, ms));
const ANH = process.argv[2] || '', RONG = +process.argv[3] || 390, CAO = { 360: 640, 390: 844, 412: 915 }[RONG], LOAN = +process.env.LOAN || 1000, VAN = +process.env.VAN || 6;
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', woff2: 'font/woff2', mp3: 'audio/mpeg' };
let hong = 0; const ok = (c, t, x) => { if (!c) hong++; console.log((c ? 'ok   ' : 'HỎNG ') + t + (c || x === undefined ? '' : ' | ' + JSON.stringify(x))); };
const sv = http.createServer((q, r) => { const p = DUONG.join(decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': KIEU[p.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(fs.readFileSync(p)); }).listen(P + 1, '127.0.0.1');
(async () => {
  const ch = spawn(CHROME, [...require('./cua-so.js')(), '--mute-audio', '--remote-debugging-port=' + P, '--user-data-dir=' + require('./cua-so.js').dir('lpb3-'), '--no-first-run', 'about:blank'], { stdio: 'ignore' });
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
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('lpPokerTut','2');localStorage.setItem('lpTuoi','{"n":"lon","t":0}');localStorage.setItem('lpGuide','{"off":1}');localStorage.setItem('lpTut','2');localStorage.setItem('lpCoach','0');${LANG?`localStorage.setItem('lpPrefs','{"lang":"en"}');`:''}` });
    await cmd('Page.navigate', { url: `http://127.0.0.1:${P + 1}/poker/index.html` });
    await doi(`!!(window.G&&G.api&&G.api.startSession&&G.api.ART['av-p1'])`, 'trang Card');
    const viet = async (re, ten, el) => { const t = await js(`document.querySelector('${el}').textContent`); ok(LANG ? !/[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(t) : re.test(t), ten, t); };
    await js(`(()=>{LP_BOT.thinkMs=()=>60;LP_NGUOI.afk=()=>false;window.__dau=[];const st=FX.stamp;FX.stamp=function(t){__dau.push(t);return st.apply(this,arguments)};G.api.W().chips=5e6;G.api.paintLobby();1})()`);

    // 1. mua vào: phòng này thường gặp ai
    await js(`G.buyIn(LP_MODES.CASH[0])`); await nghi(500); await anh('muavao'); await viet(/người mới tập/, 'mua vào phòng Đồng nói đúng kiểu người', '#biKho'); await kiem('mua vào'); await js(`document.getElementById('biClose').click()`);

    // 2. Hũ tham lam
    const ve0 = await js(`G.api.W().chips`); await js(`document.querySelector('#roomsG .room').click()`); await doi(`!!document.querySelector('.cfm:not(.out) .cfmOk')`, 'hộp mua vé', 5); await nghi(500); await js(`document.querySelector('.cfm:not(.out) .cfmOk').click()`);
    await doi(`!!(G.T&&G.sng&&G.sng.hu)`, 'vào giải', 10); ok(await js(`G.api.W().chips`) === ve0 - 5000, 'trừ đúng tiền vé'); ok(await js(`G.sng.hu.kho.length===11&&G.sng.alive===20`), '20 người: 9 ở bàn mình, 11 ở bàn khác');
    const tong = () => js(`G.T.seats.reduce((a,s)=>a+(s?s.stack:0),0)+(G.T.hand&&!G.T.hand.done?LP_TABLE.pot(G.T):0)+G.sng.hu.kho.reduce((a,b)=>a+b,0)`);
    ok(await tong() === 40000, 'tổng chip cả giải đúng 20 × 2.000', await tong());
    // chỗ sai lúc AI tắt vẫn được nhớ
    if (!await toiLuot()) throw Error('không tới lượt');
    await js(`(()=>{const H=G.T.hand;H.hole[0]=[20,1];G.onHandStart();G.onHeroAct({type:'raise',to:G.L.maxTo},G.L);G.onHandEnd();1})()`); ok(await js(`(()=>{const d=JSON.parse(localStorage.lpLoi||'[]');return d.length===1&&d[0].did==='raise'&&d[0].best!=='raise'&&!!d[0].why&&document.getElementById('coach').hidden})()`), 'AI tắt: nhớ chỗ sai, không hiện lời khuyên', await js('localStorage.lpLoi'));
    // xếp số người còn lại sau mỗi ván: chuyển chip của người bị loại cho người còn, tổng không đổi
    await js(`(()=>{const giu=n=>{let k=0;const s=G.T.seats;for(let i=1;i<9;i++)if(s[i]&&s[i].stack>0&&++k>n){s[0].stack+=s[i].stack;s[i].stack=0}};window.__kich=[f=>{giu(4);const t=f.kho.reduce((a,b)=>a+b,0);f.kho=[t-6000,1500,1500,1500,1500]},f=>{f.kho[0]+=f.kho.pop()},()=>giu(3),()=>giu(2),()=>giu(0)];LP_HU.van=f=>{const k=__kich.shift();if(k)k(f)};1})()`);
    const danh = async (dk, ten) => { for (let i = 0; i < 1500; i++) { if (await js(dk) === true) return true; await js(`(()=>{if(${LUOT})document.getElementById(G.L.canCheck?'aCall':'aFold').click();const h=document.querySelector('#handEnd.on .heGo');if(h)h.click()})()`); await nghi(60); } ok(false, 'chờ quá lâu: ' + ten, await js('JSON.stringify([__dau,G.sng.alive,G.sng.hu,G.T.seats.map(s=>s&&s.stack)])')); return false; };
    const co2 = t => LANG ? { 'BÀN CHUNG KẾT': 'FINAL TABLE' }[t] || t : t;
    await danh(`__dau.includes('BÀN CHUNG KẾT')`, 'bàn chung kết'); await nghi(350); await anh('chungket'); ok(await js(`G.sng.hu.kho.length===0&&G.sng.alive===G.T.seats.filter(s=>s&&s.stack>0).length`), 'bàn chung kết: mọi người còn lại về một bàn', await js('JSON.stringify([G.sng.alive,G.sng.hu])')); ok(await tong() === 40000, 'dồn bàn xong tổng chip không đổi', await tong());
    await danh(`__dau.some(t=>/^CÒN 1 NGƯỜI/.test(t))`, 'sắp có thưởng'); await nghi(350); await anh('gan'); await kiem('sắp có thưởng');
    await danh(`__dau.includes('CÓ THƯỞNG!')`, 'có thưởng'); await nghi(350); await anh('cothuong');
    await danh(`!!document.querySelector('#stage>.panel #pAgain')`, 'hết giải'); await nghi(400); await anh('hetgiai'); ok(await js(`['BÀN CHUNG KẾT','CÓ THƯỞNG!'].every(t=>__dau.filter(x=>x===t).length===1)`), 'mỗi mốc báo đúng một lần', await js('JSON.stringify(__dau)'));
    await js(`document.getElementById('pAgain').click()`); await doi(`!!document.querySelector('.cfm:not(.out) .cfmOk')&&!document.getElementById('lobby').hidden`, 'Chơi lại hỏi mua vé đúng giải', 6); await nghi(400); await anh('choilai'); ok(await js(`G.T===null||document.getElementById('table').hidden`), 'chưa mua vé thì chưa vào bàn'); await js(`document.querySelector('.cfm:not(.out) .cfmNo,.cfm:not(.out) button:not(.cfmOk)').click()`); await nghi(400);

    // 3. Tình huống hỏi lại lỗi của mình
    await js(`(()=>{const W=G.api.W(),d=new Date().toLocaleDateString('sv-SE');W.scen={day:d,ans:['fold','fold','call','call','raise'],done:true,gold:1};const LY=LP_LUYEN,ds=JSON.parse(localStorage.lpLoi);const v={street:'turn',hole:[50,45],board:[4,9,30,35],opp:1,pot:2400,toCall:1200,bb:100,best:'fold',ok:['fold'],why:['24% < 33%: theo sẽ lỗ về lâu dài. Bỏ bài là đúng, dù có thể lần này họ tố lừa.']};localStorage.lpLoi=JSON.stringify(LY.them(ds,LY.tuBuoc(v,{type:'call'},{loss:9000},Date.now()-864e5)));G.openScen();1})()`);
    await nghi(500); await anh('th-tong'); await kiem('Tình huống, tổng kết'); await js(`document.getElementById('scLuyen').click()`); await nghi(400); await anh('luyen-hoi'); await kiem('luyện lỗi, câu hỏi'); await viet(/Luyện lỗi của bạn/, 'đầu trang luyện lỗi', '#scen .scMain');
    const vang = await js(`G.api.W().chips`); await js(`document.querySelector('#scen .scAns .f').click()`); await nghi(400); await anh('luyen-dap'); await kiem('luyện lỗi, đáp án'); ok(await js(`!!document.querySelector('#scen .scRes.s2')`), 'trả lời đúng lỗi đắt nhất trước'); await viet(/Chuẩn/, 'chữ trang đáp án', '#scen .scMain');
    await js(`document.getElementById('scNext').click()`); await nghi(250); await js(`document.querySelector('#scen .scAns button').click()`); await nghi(200); await js(`document.getElementById('scNext').click()`); await nghi(250);
    ok(await js(`!document.getElementById('scLuyen')&&!!document.getElementById('scNext')`), 'hết hai câu thì thôi, về lại tổng kết'); ok(await js(`G.api.W().chips`) === vang, 'luyện lỗi không cho Chip'); await js(`document.getElementById('scNext').click()`);

    // 4. báo cáo tuần
    const bc = async ten => { await js(`G.openProf('me');[...document.querySelectorAll('#pfBody .psec')].find(h=>/Báo cáo tuần|Weekly/.test(h.textContent)).scrollIntoView();1`); await nghi(500); await anh(ten); await kiem(ten); };
    await js(`localStorage.removeItem('lpTuan')`); await bc('baocao-trong');
    await js(`(()=>{let t=null;const L=LP_LUYEN,w=LP_RANK.week(Date.now()),c=LP_RANK.week(Date.now()-7*864e5);for(let i=0;i<30;i++)t=L.ghi(t,{wk:c,net:i%3?-4:5,pos:'bb',vong:[1,2,0,0]});for(let i=0;i<48;i++)t=L.ghi(t,{wk:w,net:i%4===0?14:-5,pos:i%4===0?'btn':['sb','mid','early'][i%3],vong:[1,1,4,1]});localStorage.lpTuan=JSON.stringify(t);1})()`); await bc('baocao'); await viet(/Tới turn/, 'báo cáo nói đúng vòng mất chip', '#pfBody');

    // 5. mua AI Tool trong Shop Card
    await js(`document.querySelectorAll('#stage>.panel,#prof').forEach(p=>{});(document.getElementById('pfClose')||document.getElementById('pfX')||{click(){}}).click();localStorage.removeItem('lpAi');G.api.W().chips=1080000;G.api.W().gold=360;G.api.saveW();document.querySelector('#ltabs [data-pg=Shop]').click();1`); await nghi(500);
    await js(`document.querySelector('#shTabs [data-c=ai]').click()`); await nghi(400); await anh('shop-ai'); await kiem('Shop, tab AI Tool'); ok(await js(`document.querySelectorAll('#shopList .shi').length===3&&document.querySelector('#shopList .ait')&&(()=>{const a=document.getElementById('shTabs').getBoundingClientRect(),b=document.querySelector('#shTabs .on').getBoundingClientRect();return b.left>=a.left-1&&b.right<=a.right+1})()`), 'tab AI Tool đủ 3 gói, mục đang chọn nằm trọn trong hàng');
    const mo = async id => { await js(`document.querySelector('#shopList [data-id=${id}]').click()`); await nghi(450); }, han = () => js(`((JSON.parse(localStorage.lpAi||'{}').vip||0)-Date.now())/864e5`);
    const mua = async () => { await js(`document.getElementById('shBuy').click()`); await doi(`!!document.querySelector('.lkRwH')`, 'màn chúc mừng', 5); await nghi(900); await anh('shop-ai-xong'); await js(`document.querySelector('.lkRwH').click()`); await nghi(700); };
    const vg = await js(`G.api.W().gold`); await mo("ai-d3"); await anh('shop-ai-mon'); await kiem('chi tiết AI Tool'); await viet(/Gợi ý mỗi lượt/, 'chữ trang AI Tool', '#shDet'); await mua(); let h = await han();
    ok(h > 2.99 && h <= 3 && await js(`G.api.W().chips`) === 780000 && await js(`G.api.W().gold`) === vg, 'mua 3 ngày: trừ 300.000 Chip, Vàng giữ nguyên, có hạn 3 ngày', [h, await js(`G.api.W().chips`)]);
    await mua(); h = await han(); ok(h > 5.99 && h <= 6 && await js(`G.api.W().chips`) === 480000, 'mua lần nữa thì cộng dồn', [h, await js(`G.api.W().chips`)]); ok(await js(`!document.querySelector('.lkRwH')`), 'chạm là đóng màn chúc mừng'); await anh('shop-ai-con'); await kiem('đã có VIP');
    await js(`G.closeDet()`); await mo('ai-w1'); await js(`document.getElementById('shBuy').click()`); await nghi(700); await anh('shop-ai-thieu'); ok(await js(`G.api.W().chips`) === 480000 && await han() < 6.01 && await js(`!!document.getElementById('chipP')`), 'thiếu Chip: không trừ, không cộng, chỉ chỗ kiếm Chip');
  } catch (e) { ok(false, e.stack); }
  ch.kill(); sv.close(); console.log(hong ? 'HỎNG ' + hong : 'ĐẠT'); setTimeout(() => process.exit(hong ? 1 : 0), 300);
})();
