#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Thử LUMA CARD đứng riêng và ví tách đôi (docs/KE-HOACH-TACH-APP.md). Máy chủ ví là mã thật (server/src/vault.js) chạy trong bộ nhớ.
   Kiểm: sảnh Card không còn chữ hay lối sang World, điểm danh, nhiệm vụ, mua bằng Chip, bảng Kiếm thêm Chip, Back ở sảnh không về World;
   đăng nhập ở World trước rồi mở Card thì Vàng và Chip đều còn đủ; chơi bên này không đụng tiền bên kia.
   Chạy: node tools/thu-card-rieng.js <thư-mục-ảnh>. Ba cỡ điện thoại chạy cùng lúc, khoảng một phút. */
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), url = require('url');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
const OUT = process.argv[2] || '', I = process.argv[3], CO = [[360, 640], [390, 844], [412, 915]], nghi = ms => new Promise(r => setTimeout(r, ms));
if (I === undefined) Promise.all(CO.map((_, i) => new Promise(r => spawn(process.execPath, [__filename, OUT, String(i)], { stdio: 'inherit' }).on('exit', r)))).then(m => { console.log(m.some(Boolean) ? 'CÓ LỖI' : 'TẤT CẢ ĐẠT'); process.exit(m.some(Boolean) ? 1 : 0); });
else (async () => {
  const GOC = path.join(__dirname, '..'), [w, h] = CO[+I], CONG = 9861 + (+process.env.LECH || 0) + +I, ten = w + 'x' + h;
  const KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', woff2: 'font/woff2', m4a: 'audio/mp4', mp3: 'audio/mpeg' };
  const { Vault } = await import(url.pathToFileURL(DUONG.join('server/src/vault.js')).href), kv = new Map(), gui = [];
  const vault = new Vault({ storage: { get: async k => kv.get(k), put: async (k, v) => kv.set(k, structuredClone(v)), deleteAll: async () => kv.clear() } });
  const sv = require('http').createServer(async (q, r) => {
    const p0 = decodeURIComponent(q.url.split('?')[0]);
    if (p0 === '/wallet' || p0 === '/save') {
      let b = ''; for await (const x of q) b += x; if (p0 === '/wallet' && b) gui.push(JSON.parse(b));
      const x = await vault.fetch(new Request('http://x' + p0, { method: q.method, body: b || undefined })); r.writeHead(x.status, { 'Content-Type': 'application/json' }); return r.end(await x.text());
    }
    const p = DUONG.join(p0); if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': KIEU[p.split('.').pop()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(p).pipe(r);
  });
  await new Promise(r => sv.listen(0, '127.0.0.1', r)); const WEB = 'http://127.0.0.1:' + sv.address().port;
  const ch = spawn(CHROME, [...require('./cua-so.js')(+I), '--mute-audio', '--remote-debugging-port=' + CONG, '--user-data-dir=' + require('./cua-so.js').dir('lpcard-'), '--no-first-run', '--touch-events=enabled', '--enable-unsafe-swiftshader', 'about:blank'], { stdio: 'ignore' });
  let hong = 0; const ok = (t, c, x) => { if (!c) hong++; console.log((c ? 'đạt   ' : 'HỎNG  ') + ten + ' ' + t + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); };
  setTimeout(() => { console.log('HỎNG  ' + ten + ' quá 170 giây'); ch.kill(); process.exit(1); }, 170000).unref();
  let t; for (let k = 0; k < 80 && !t; k++) { await nghi(200); try { t = (await (await fetch('http://127.0.0.1:' + CONG + '/json')).json()).find(x => x.type === 'page'); } catch (e) {} }
  const ws = new WebSocket(t.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
  ws.onmessage = e => { const d = JSON.parse(e.data); if (cho.has(d.id)) { cho.get(d.id)(d.result || {}); cho.delete(d.id); } if (d.method === 'Runtime.exceptionThrown') ok('lỗi trang', false, ((d.params.exceptionDetails.exception || {}).description || d.params.exceptionDetails.text).slice(0, 300)); };
  const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true, userGesture: true }); return r.exceptionDetails ? 'LỖI ' + ((r.exceptionDetails.exception || {}).description || '') : r.result && r.result.value; };
  const doi = async (s, ms = 12000) => { let v; for (const t0 = Date.now(); Date.now() - t0 < ms;) { v = await js(s); if (v && !String(v).startsWith('LỖI')) return v; await nghi(150); } return v; };
  const anh = async n => { if (OUT) { const r = await cmd('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, n + '-' + ten + '.png'), Buffer.from(r.data, 'base64')); } };
  const CAM = /Plaza|LUMA World|vàng(?! vừa)|casino/i, BO = /Phòng Vàng|(Rank|bậc) Vàng|Khung Vàng( hồng)?|(gân|chỉ|viền) vàng|^\s*Vàng(\t.*)?\s*$/gim;
  const SAU = '#s3Tag button,#s3Goc button,#choiNgay,#ltabs button,.levents';
  const man = async (n, che) => {      // che: phần nằm dưới bảng đang mở, giấu lúc soi kẻo tính là đè nhau
    await nghi(450); await anh(n);
    const chu = String(await js(`document.body.innerText+' '+[...document.querySelectorAll('[aria-label],[data-tip]')].filter(e=>e.offsetParent).map(e=>(e.getAttribute('aria-label')||'')+' '+(e.dataset.tip||'')).join(' ')`)).replace(BO, '');
    const m = chu.match(CAM); ok(n + ': không nhắc World, Vàng', !m, m && chu.slice(Math.max(0, m.index - 40), m.index + 40));
    if (che) await js(`document.querySelectorAll(${JSON.stringify(che)}).forEach(e=>e.style.visibility='hidden')`);
    const r = await js(`(async()=>JSON.stringify(await eval(await (await fetch('/tools/audit-ui.js',{cache:'reload'})).text())))()`); ok(n + ': soi giao diện', /KHÔNG THẤY LỖI/.test(String(r)), String(r).slice(0, 900));
    if (che) await js(`document.querySelectorAll(${JSON.stringify(che)}).forEach(e=>e.style.visibility='')`);
  };
  await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Network.setBlockedURLs', { urls: ['*workers.dev*', '*accounts.google.com*'] });
  await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true }); await cmd('Emulation.setTouchEmulationEnabled', { enabled: true });
  await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `(()=>{let m;Object.defineProperty(window,'LumaMay',{configurable:true,get:()=>m,set:v=>{v.that=v.api=${JSON.stringify(WEB)};m=v}});
    if(!localStorage.daNap){localStorage.daNap=1;localStorage.lpTuoi='{"n":"lon","t":0}';localStorage.lpGuide=JSON.stringify({off:1});localStorage.lpSanh2d='1';localStorage.lpFrOff='1';localStorage.lpPokerTut='1';localStorage.lpName='Sep Duy';localStorage.lpSharedWallet=JSON.stringify({chips:500000,gold:200,updatedAt:Date.now()+1000,from:'plaza'})}})()` });
  const di = async p => { await cmd('Page.navigate', { url: WEB + p }); await nghi(300); };
  const vi = () => js(`(()=>{const o=JSON.parse(localStorage.lpSharedWallet);return [o.chips,o.gold]})()`), SV = async () => { const x = await (await fetch(WEB + '/wallet')).json(); return [x.chips, x.gold]; };
  try {
    // ----- cửa 18 tuổi -----
    const nam = async () => { await js(`document.querySelector('#cong18 button').click()`); await doi(`!!document.querySelector('.tuoiChon')`, 3000); await nghi(300); }, CHON = t => `(()=>{const o=document.querySelector('.tuoiChon');o.value=String(new Date().getFullYear()-${t});o.onchange();document.querySelector('.cfm .cfmOk').click()})()`;
    await di('/poker/index.html'); await js(`localStorage.removeItem('lpTuoi')`); await di('/poker/index.html'); await doi(`!!document.querySelector('#cong18 button')&&!!window.G&&!!G.nvReady`);
    ok('chưa hỏi tuổi: cửa che kín sảnh', await js(`[[10,10],[innerWidth/2,innerHeight/2],[innerWidth-10,innerHeight-10]].every(p=>{const e=document.elementFromPoint(...p);return e&&e.closest('#cong18')})`)); await man('0-cua', '#lobby');
    await nam(); await anh('0-nam-sinh'); await js(`document.querySelector('.cfm .cfmNo').click()`); await nghi(500); ok('bấm Để sau: vẫn ở cửa', await js(`!!document.querySelector('#cong18 button')`));
    await nam(); await js(CHON(15)); await nghi(700); ok('15 tuổi: không vào được, không còn nút', await js(`!!document.getElementById('cong18')&&!document.querySelector('#cong18 button')`)); await man('0-chua-du', '#lobby');
    await di('/poker/index.html'); ok('tải lại vẫn bị chặn', await doi(`!!document.getElementById('cong18')&&!document.querySelector('#cong18 button')`));
    await js(`localStorage.lpTuoi=JSON.stringify({n:'thieu',t:Date.now()-9e7})`); await di('/poker/index.html'); await doi(`!!document.querySelector('#cong18 button')&&!!window.G&&!!G.nvReady`); await nam(); await js(CHON(30)); ok('đủ tuổi: vào sảnh, máy chỉ nhớ nhóm tuổi', await doi(`!document.getElementById('cong18')&&JSON.parse(localStorage.lpTuoi).n==='lon'&&!/19|20\d\d/.test(localStorage.lpTuoi.replace(/"t":\d+/,''))`, 9000), await js(`[!!document.getElementById('cong18'),localStorage.lpTuoi,(document.querySelector('#cong18')||{innerText:''}).innerText.slice(0,200)]`));
    // ----- khách: sảnh riêng -----
    await di('/poker/index.html'); ok('Card mở được', await doi(`!!(window.G&&G.nvReady&&!document.getElementById('lobby').hidden&&document.body.classList.contains('skinned'))`));
    { const C = `G.api.W().chips`, c0 = await js(C); await js(`localStorage.lpQuests=JSON.stringify(Object.assign(JSON.parse(localStorage.lpQuests||'{}'),{cc:700}))`);
      await di('/poker/index.html'); ok('Chip còn nợ từ nhiệm vụ cũ: trả đủ', await doi(`!!window.G&&!!G.nvReady&&${C}===${c0 + 700}&&!JSON.parse(localStorage.lpQuests).cc`), await js(C)); await di('/poker/index.html'); await doi(`!!window.G&&!!G.nvReady`); await nghi(800); ok('không trả lần hai', await js(C) === c0 + 700); await js(`(G.api.W().chips-=700,G.api.saveW())`); }
    ok('ví cũ còn đủ', (await vi()).join() === '500000,200', await vi()); await nghi(2500);
    ok('người mới: chưa tự bật điểm danh', await js(`document.getElementById('checkin').hidden`)); await man('1-sanh');
    await js(`G.api.W().stats.hand=100;G.api.W().side.prog['a-hands100']=100;G.api.W().main.prog=1;G.api.saveW()`);
    ok('đã chơi: điểm danh tự bật một lần', await doi(`!document.getElementById('checkin').hidden`, 5000)); await man('2-diem-danh', SAU);
    await js(`document.getElementById('ciGo').click()`); const LOGIN1 = await js(`LP_ECO.LOGIN[0].chips`); ok('nhận quà điểm danh', (await vi()).join() === [500000 + LOGIN1, 200].join(), await vi());
    await js(`G.showCheckin()`); ok('nhận rồi: không còn nút nhận', await js(`document.getElementById('ciGo').hidden`)); await js(`document.getElementById('ciClose').click()`);
    await js(`document.querySelector('#ltabs [data-pg=Quest]').click()`); await man('3-nhiem-vu'); const truoc = (await vi())[0];
    const them = await js(`LP_TIENTRINH.viecTuan(LP_RANK.week(Date.now())).some(q=>q.id==='w-h100')?30000:0`);      // tuần có việc Chơi 100 ván
    ok('nhận tất cả: 21.000 + 30.000, quà lên cấp 5 là 30.000, xong 4 bài học 20.000', await js(`(document.getElementById('nvAll')||{click(){}}).click(),G.api.W().chips`) === truoc + 101000 + them, await vi()); ok('hết thưởng chờ', await js(`G.nvReady()`) === 0);
    await js(`document.querySelector('#ltabs [data-pg=Shop]').click()`); await man('4-shop'); await js(`document.querySelector('#shTabs [data-c=frame]').click()`); await man('5-shop-khung');
    const mua = await js(`(()=>{const c=LP_ECO.COSMETIC.filter(c=>c.slot==='frame'&&c.gold>0&&!c.cho).sort((a,b)=>a.gold-b.gold)[0];document.querySelector('#shopList [data-id='+c.id+']').click();return [c.id,LP_ECO.price(c.id,new Date().toISOString().slice(0,10),'card').n]})()`);
    await man('6-mon', '#lobby>*:not(#shDet)'); const co = (await vi())[0]; await js(`document.getElementById('shBuy').click()`); await doi(`!!G.api.W().owned[${JSON.stringify(mua[0])}]`, 4000);
    ok('mua khung trả Chip, Vàng giữ nguyên', (await vi()).join() === [co - mua[1], 200].join() && await js(`G.api.W().eq.frame`) === mua[0], [mua, await vi()]); await nghi(3200);
    await js(`document.querySelector('.lrw,.lkR')&&document.querySelector('.lrw,.lkR').click()`); await nghi(600); await js(`G.closeDet()`); await js(`G.needChip('Thiếu 5.000 chip')`); await man('7-kiem-chip', '#lobby'); await js(`document.getElementById('cpX').click()`);
    await js(`document.querySelector('#ltabs [data-pg=Rank]').click()`); await man('8-rank'); await js(`document.querySelector('#ltabs [data-pg=Home]').click();LP.openSettings()`); await man('9-cai-dat', SAU); await js(`document.getElementById('settings').querySelector('.box').scrollTop=9999`); await man('10-cai-dat-duoi', SAU);
    await js(`LP.close('settings');G.openProf('me')`); await man('11-ho-so'); await js(`document.getElementById('pfClose').click();document.getElementById('evRules').click();document.querySelector('[data-rt=modes]').click()`); await man('12-luat', SAU); await js(`LP.close('rulesModal')`);
    for (const c of ['back', 'back']) { await js(`LumaBack.back()`); await nghi(500); } ok('Back ở sảnh: hỏi thoát, không về World', /\/poker\//.test(await js(`location.pathname`)) && /LUMA CARD/.test(await js(`(document.getElementById('lpBackT')||{}).textContent||''`)), await js(`location.href`));
    // ----- đăng nhập: World trước, Card sau -----
    const acct = JSON.stringify({ token: 't', exp: Date.now() + 9e8, email: 'a@b.c', name: 'Sep' }), C0 = (await vi())[0];
    await js(`localStorage.lpPlazaAcct=${JSON.stringify(acct)}`); await di('/index.html'); for (let k = 0; k < 60 && (await SV())[1] !== 200; k++) await nghi(200);
    ok('World đăng nhập trước: máy chủ nhận 200 Vàng, Chip trong máy còn nguyên', (await SV())[1] === 200 && (await vi()).join() === [C0, 200].join(), [await SV(), await vi()]);
    await js(`localStorage.lpAcct=${JSON.stringify(acct)}`); await di('/poker/index.html'); for (let k = 0; k < 60 && (await SV())[0] !== C0; k++) await nghi(200);
    ok('mở Card sau: đủ cả hai', (await SV()).join() === [C0, 200].join() && (await vi()).join() === [C0, 200].join(), [await SV(), await vi()]);
    await doi(`!!(window.G&&G.srvWallet&&G.nvReady)`); await js(`LP_ECO.addChips(G.api.W(),7000);G.api.saveW()`); for (let k = 0; k < 40 && (await SV())[0] !== C0 + 7000; k++) await nghi(200);
    ok('thắng 7.000 Chip: lên máy chủ, Vàng không đổi', (await SV()).join() === [C0 + 7000, 200].join(), await SV());
    const m2 = await js(`(async()=>{const r=await G.srvWallet.op('buy',{id:'felt-moss'});return [r.ok,r.err,G.api.W().chips]})()`); ok('mua bàn qua máy chủ bằng Chip', m2[0] === true && (await SV())[0] === m2[2] && m2[2] < C0 + 7000 && (await SV())[1] === 200, [m2, await SV()]);
    const C1 = (await SV())[0]; await js(`localStorage.lpSharedWallet=JSON.stringify(Object.assign(JSON.parse(localStorage.lpSharedWallet),{gold:230,updatedAt:Date.now()+5000,from:'fish'}))`); await di('/index.html'); for (let k = 0; k < 60 && (await SV())[1] !== 230; k++) await nghi(200);
    ok('kiếm 30 Vàng ở World: lên máy chủ, Chip không đổi', (await SV()).join() === [C1, 230].join() && (await vi()).join() === [C1, 230].join(), [await SV(), await vi()]);
    const lan = gui.filter(b => b.app === 'world' && ('dChips' in b || 'seedChips' in b) || b.app === 'card' && ('dGold' in b || 'seedGold' in b) || !b.app); ok('mỗi app chỉ gửi loại tiền của mình', !lan.length && gui.some(b => b.app === 'world') && gui.some(b => b.app === 'card'), lan);
  } catch (e) { ok('hỏng giữa chừng', false, e.message); }
  ch.kill(); sv.close(); await nghi(300); process.exit(hong ? 1 : 0);
})();
