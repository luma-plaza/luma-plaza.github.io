#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Card, Đợt 3 đến 5 (docs/KE-HOACH-CARD-2.md): Chơi ngay, thông báo ba bậc không chồng bảng, thẻ kết ván, lá tiếp theo, all-in hiện %,
   hết chip một bảng, tổng kết phiên, xem lại từng nước, tùy chọn bàn, thêm giờ. Bài được xếp sẵn chỉ trong bài thử này.
   Chạy: node tools/thu-card-2.js [thư-mục-ảnh] [360|390|412] */
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), http = require('http');
const GOC = path.join(__dirname, '..'), P = 13100 + Math.floor(Math.random() * 200) * 2, nghi = ms => new Promise(r => setTimeout(r, ms));
const ANH = process.argv[2] || '', RONG = +process.argv[3] || 390, CAO = { 360: 640, 390: 844, 412: 915 }[RONG], LOAN = +process.env.LOAN || 1000, VAN = +process.env.VAN || 6;
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', woff2: 'font/woff2', mp3: 'audio/mpeg' };
let hong = 0; const ok = (c, t, x) => { if (!c) hong++; console.log((c ? 'ok   ' : 'HỎNG ') + t + (c || x === undefined ? '' : ' | ' + JSON.stringify(x))); };
const sv = http.createServer((q, r) => { const p = DUONG.join(decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': KIEU[p.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(fs.readFileSync(p)); }).listen(P + 1, '127.0.0.1');
(async () => {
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
    // bộ bài xếp sẵn (chỉ bài thử): __bai = {me:[2 lá], ho:[2 lá], ban:[5 lá]}; đối thủ làm theo __ho (hàm nhận view)
    await js(`(()=>{const K=LP_CARDS,P=t=>{const r='23456789TJQKA'.indexOf(t[0]);return r*4+'shdc'.indexOf(t[1])};window.__P=P;LP_BOT.thinkMs=()=>150;const D=LP_BOT.decide;LP_BOT.decide=function(v){return window.__ho?__ho(v):D.apply(this,arguments)};
      LP_NGUOI.afk=()=>false;LP_NGUOI.leave=()=>null;LP_NGUOI.showOff=()=>false;const S=LP_TABLE.startHand;LP_TABLE.startHand=function(T,r,d){if(window.__hai&&!d){let co=0;for(let i=1;i<9;i++)if(T.seats[i]){if(co++){T.seats[i]=null;G.people[i]=null;G.int.paintSeat(i)}else{T.seats[i].stack=10000;T.seats[i].out=false}}T.seats[0].stack=10000}if(window.__bai&&!d){const b=__bai,n=T.seats.length,ng=[];for(let i=0;i<n;i++)if(T.seats[i]&&T.seats[i].stack>0&&!T.seats[i].out)ng.push(i);const sau=j=>{for(let k=1;k<=n;k++){const x=(j+k)%n;if(ng.includes(x))return x}};
        const nut=T.handNo?sau(T.button):(ng.includes(T.button)?T.button:ng[0]),tt=[];let j=nut;for(let k=0;k<ng.length;k++){j=sau(j);tt.push(j)}
        const dung=new Set([...b.me,...b.ho,...b.ban].map(P)),con=[];for(let c=0;c<52;c++)if(!dung.has(c))con.push(c);const ho0=ng.find(i=>i!==0),ph={};tt.forEach(i=>ph[i]=i===0?b.me.map(P):i===ho0?b.ho.map(P):[con.pop(),con.pop()]);
        const ra=[];for(let r=0;r<2;r++)tt.forEach(i=>ra.push(ph[i][r]));const bd=b.ban.map(P);ra.push(con.pop(),bd[0],bd[1],bd[2],con.pop(),bd[3],con.pop(),bd[4]);d=con.concat(ra.reverse())}return S.call(this,T,r,d)};G.api.W().chips=5e6;G.api.paintLobby();1})()`);
    const HAI = n => js(`window.__hai=${n}`);   // từ ván sau chỉ còn mình và một đối thủ, cả hai 10.000 chip
    const lam = s => js(`document.querySelector('${s}').click()`);
    const hetVan = () => doi(`G.T.hand&&G.T.hand.done`, 'hết ván', 40);
    const van = async (me, ho, ban, boi) => { await js(`(()=>{window.__bai={me:'${me}'.split(' '),ho:'${ho}'.split(' '),ban:'${ban}'.split(' ')};window.__ho=${boi};})()`); };
    const THEO = `v=>({type:v.legal.canCheck?'check':'call'})`, BO = `v=>({type:v.legal.canCheck?'check':'fold'})`;
    const CHONG = `(()=>{const p=document.querySelectorAll('#stage>.panel').length,c=document.querySelectorAll('#stage .cfm:not(.out)').length;return p+c})()`;
    await js(`(()=>{window.__chong=0;window.__giua=0;setInterval(()=>{const n=${CHONG};if(n>__chong)__chong=n;if(n&&!document.getElementById('table').hidden&&${LUOT}&&!document.querySelector('#stage .cfm'))__giua++},30);1})()`);

    // 1. sảnh, Chơi ngay
    await nghi(600); await anh('sanh'); await kiem('sảnh');
    ok(await js(`(()=>{const b=document.getElementById('choiNgay');return !b.hidden&&/Phòng/.test(b.textContent)&&G.phongHop(5e6).id==='c4'&&G.phongHop(5000).id==='c1'&&G.phongHop(100)===null&&(localStorage.setItem('lpPhong','c1'),G.phongHop(5e6).id==='c1')})()`), 'Chơi ngay chọn phòng hợp túi');
    await js(`G.api.paintLobby()`); await nut('#choiNgay'); await doi(`!document.getElementById('table').hidden&&!!G.T`, 'Chơi ngay vào bàn');
    await HAI(1); await van('As Ad', 'Ks Kd', '2c 7h 9s Jd 3c', THEO);
    if (!await toiLuot()) throw Error('không tới lượt'); await HAI(1);

    // 2. nhẹ: dồn năm câu một lúc, giữa lượt mình, không có bảng nào bật
    await js(`['Một người vào bàn','Hai người rời bàn','Blind tăng: 100/200','Xong nhiệm vụ: Thắng 3 ván','Bạn bè mời bạn vào bàn'].forEach(t=>LP.toast(t));G.nang(()=>G.api.panel('<h2>Thử</h2><p>Bảng nặng thử</p><div class="btns"><button class="gold" onclick="this.closest(\\'.panel\\').remove()">Xong</button></div>'))`);
    await nghi(400); await anh('nhe'); ok(await js(`document.getElementById('bNhe').classList.contains('on')&&!document.querySelector('#stage>.panel')&&!document.getElementById('toast').classList.contains('on')`), 'giữa lượt mình: chỉ dòng nhẹ, bảng nặng phải chờ');
    // vào ván xếp sẵn
    const qua = async () => { const no = await js('G.T.handNo'); for (let i = 0; i < 300 && await js(`G.T.handNo===${no}`); i++) { await js(`(()=>{if(${LUOT}){document.getElementById(G.L.canCheck?'aCall':'aFold').click()}const g=document.querySelector('#stage>.panel .gold');if(g)g.click();const h=document.querySelector('#handEnd.on .heGo');if(h)h.click()})()`); await nghi(120); } };
    await qua(); await HAI(1); await toiLuot();

    // 3. thắng không ai theo: thẻ kết ván, lá tiếp theo
    await js(`window.__ho=${BO}`); await nut('#aRaise'); await nghi(400); await nut('#rOk'); await doi(`document.getElementById('handEnd').classList.contains('on')`, 'thẻ kết ván', 15); await nghi(350); await anh('thang');
    ok(await js(`/^\\+/.test(document.querySelector('.heT').textContent)&&!!document.querySelector('.heLa')&&!!document.querySelector('.heShow')`), 'thắng: số lãi, KHOE BÀI, LÁ TIẾP THEO'); await kiem('thẻ kết ván thắng');
    await nut('.heLa'); await nghi(1300); await anh('la-tiep'); ok(await js(`[...document.querySelectorAll('#cards .card.board')].map(c=>+c.dataset.c).join()===['2c','7h','9s','Jd','3c'].map(__P).join()`), 'lá tiếp theo đúng bộ bài của ván', await js(`[...document.querySelectorAll('#cards .card.board')].map(c=>c.dataset.c).join()`));

    // 4. all-in trước flop: % hai bên, không nút nào thừa
    await van('As Ad', 'Ks Kd', '2c 7h 9s Kc 3c', THEO); await qua(); await HAI(1); await toiLuot();
    await nut('#aRaise'); await nghi(400); await nut('#rAll', 750); await doi(`document.querySelectorAll('.seat .pct').length===2&&!G.disp.board.length`, '% hiện trước khi chia', 25); await nghi(500); await anh('allin-1');
    const p1 = await js(`[...document.querySelectorAll('.seat .pct')].map(e=>+e.dataset.v)`); ok(p1[0] > 75 && p1[0] < 88 && Math.abs(p1[0] + p1[1] - 100) <= 1, 'AA gặp KK: khoảng 82/18', p1);
    await doi(`G.disp.board&&document.querySelectorAll('#cards .card.board.up').length===4`, 'turn', 20); await nghi(480); await anh('allin-2'); const p2 = await js(`[...document.querySelectorAll('.seat .pct')].map(e=>+e.dataset.v)`); ok(p2[0] < 10, 'turn K: % lật ngược', p2);
    await js(`document.getElementById('sqSkip')&&document.getElementById('sqSkip').click()`);
    for (let i = 0; i < 100 && !await js(`document.getElementById('handEnd').classList.contains('on')`); i++) { await js(`(()=>{const s=document.getElementById('squeeze');if(getComputedStyle(s).display!=='none')document.getElementById('sqSkip').click()})()`); await nghi(150); }
    await nghi(350); await anh('thua'); await kiem('thẻ kết ván thua');

    // 5. hết chip: một bảng
    const het = await js(`G.T.seats[0].stack`); if (het === 0) { await doi(`!!document.querySelector('#stage>.panel #pRebuy')`, 'bảng hết chip', 15); await nghi(400); await anh('hetchip'); await kiem('bảng hết chip'); const v = await js('G.api.W().chips'); await nut('#pRebuy'); await nghi(200); ok(await js(`G.T.seats[0].stack>0&&G.api.W().chips===${v}-G.phien.mua/2&&!document.querySelector('#stage .cfm')`), 'mua lại một chạm, ví trừ đúng', await js(`[${v}-G.api.W().chips,G.phien.mua,G.T.seats[0].stack]`)); }
    else ok(false, 'phải hết chip', het);

    // 6. tứ quý; tùy chọn bàn
    await js(`['oMau4','oBB','oTrai'].forEach(i=>document.getElementById(i).click())`); await van('9d 9c', 'Ks Qd', '9h 9s 2c Jh 3d', THEO); await HAI(1); await toiLuot(); await qua(); await HAI(1); await toiLuot(); await anh('tuychon'); await kiem('bốn màu, BB, tay trái');
    ok(await js(`/BB/.test(document.querySelector('#seat0 .stk').textContent)&&document.getElementById('aRaise').getBoundingClientRect().left<document.getElementById('aFold').getBoundingClientRect().left`), 'hiện theo BB, nút đổi chiều');
    for (let i = 0; i < 60 && !await js(`document.getElementById('handEnd').classList.contains('on')||G.T.hand.done`); i++) { if (await js(LUOT)) { await nghi(350); await nut('#aCall'); } await nghi(150); }
    await doi(`document.getElementById('handEnd').classList.contains('on')`, 'kết ván tứ quý', 15); await nghi(200); await anh('tuquy'); await js(`['oMau4','oBB','oTrai'].forEach(i=>document.getElementById(i).click())`);

    // 7. thêm giờ
    await js(`delete window.__bai`); await qua(); await HAI(1); await toiLuot(); await js(`(()=>{const d=Date.now;window.__lui=0;Date.now=()=>d()+__lui;1})()`); await js(`__lui=12500`); await nghi(300); ok(await js(`!document.getElementById('themGio').hidden`), 'còn dưới 9 giây: hiện nút thêm giờ'); await anh('themgio'); await kiem('thêm giờ');
    await nut('#themGio'); await nghi(250); ok(await js(`document.getElementById('themGio').hidden&&G.themGio===2&&+getComputedStyle(document.querySelector('#seat0 .ring')).getPropertyValue('--t')>.8`), 'thêm 15 giây, còn 2 lần', await js(`[document.getElementById('themGio').hidden,G.themGio,getComputedStyle(document.querySelector('#seat0 .ring')).getPropertyValue('--t')]`));

    // 8. rời bàn: tổng kết phiên, xem lại
    await nut('#aFold'); await hetVan(); await js(`G.luotSanh=0;document.getElementById('tLeave').click()`); await nghi(500); ok(await js(`!document.querySelector('#stage .cfm:not(.out)')&&!!document.querySelector('.tpP')`), 'không có gì để mất: rời thẳng, hiện Tổng kết phiên'); await anh('tongket'); await kiem('tổng kết phiên');
    ok(await js(`(()=>{const h=JSON.parse(localStorage.lpHist),v=h.filter(x=>x.r);return v.length>4&&v.every(x=>{const n=x.r.e.length,T=G.tuaVan(x,n);const lech=T.st[0]-x.r.se[0][2]-x.net;return Math.abs(lech)<=2&&Math.abs(T.pot)<=8&&Object.values(T.st).every(s=>s>=0)})})()`), 'xem lại: chip cuối ván khớp lãi lỗ của từng ván', await js(`JSON.parse(localStorage.lpHist).filter(x=>x.r).map(x=>{const T=G.tuaVan(x,x.r.e.length);return [T.st[0]-x.r.se[0][2],x.net,T.pot]})`));
    ok(await js(`JSON.parse(localStorage.lpHist).filter(x=>x.r).every(x=>x.sd||Object.keys(x.r.h).every(i=>i==='0'))`), 'xem lại: ván không lật bài thì không ghi bài của ai khác');
    await nut('#tpX'); await nghi(400); await js(`document.getElementById('xlP').click();document.getElementById('xlP').click()`); await nghi(200); await anh('xemlai'); await kiem('xem lại ván'); await nut('#xlX'); await nut('#tpO'); await nghi(300);
    ok(await js('__chong') <= 1 && await js('__giua') === 0, 'suốt bài thử: không hai bảng chồng nhau, không bảng nào bật giữa lượt mình', [await js('__chong'), await js('__giua')]);

    // 9. Sit & Go: thanh thông tin, nút bắt đầu; cài đặt; mua vào
    js(`void G.api.startSession('sng', LP_MODES.SNG[0])`); await doi(`!document.getElementById('sngGo').hidden`, 'Sit & Go đủ người', 25); await nghi(300); await anh('sng'); await kiem('Sit & Go chờ');
    await js(`LP.openSettings()`); await nghi(500); await anh('caidat'); await js(`document.querySelector('#settings .box').scrollTop=9999`); await js(`document.getElementById('setClose').click();G.toLobby&&0;__lp.toLobby()`); await nghi(300); await js(`G.buyIn(LP_MODES.CASH[1])`); await nghi(400); await anh('muavao'); await kiem('mua vào');
  } catch (e) { ok(false, e.stack); }
  ch.kill(); sv.close(); console.log(hong ? 'HỎNG ' + hong : 'ĐẠT'); setTimeout(() => process.exit(hong ? 1 : 0), 300);
})();
