#!/usr/bin/env node
/* Thử Shop Plaza bằng Chrome thật: mua khi chưa đăng nhập, khung sang LUMA CARD, mua khi đã đăng nhập, đồ đã mua hiện ở máy thứ hai.
   Máy chủ ví là bản giả ngay trong bài này nhưng dùng đúng luật server/src/wallet.js; không gọi ra ngoài. Chạy: node tools/thu-shop.js [thư-mục-ảnh] */
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), url = require('url');
const GOC = path.join(__dirname, '..'), OUT = process.argv[2], CONG = 10300 + Math.floor(Math.random() * 400) * 2, nghi = ms => new Promise(r => setTimeout(r, ms));
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2' };
let hong = 0; const ok = (d, t, x) => { if (!d) hong++; console.log((d ? 'ok   ' : 'HỎNG ') + t + (d || x === undefined ? '' : ' | ' + JSON.stringify(x))); };
(async () => {
  const V = await import(url.pathToFileURL(path.join(GOC, 'server/src/wallet.js')).href), kho = { w: null, blob: null, goi: [] };
  const sv = require('http').createServer((q, r) => {
    const u = q.url.split('?')[0];
    if (u.startsWith('/_srv/')) { let b = ''; q.on('data', d => b += d); q.on('end', () => {
      const p = u.slice(5), body = b ? JSON.parse(b) : {}, tra = (x, s = 200) => { r.writeHead(s, { 'content-type': 'application/json' }); r.end(JSON.stringify(x)); }; kho.goi.push(q.method + p + (body.op ? ':' + body.op : ''));
      if (p === '/save') { if (q.method === 'PUT') { kho.blob = body.blob; return tra({ t: Date.now() }); } return tra({ blob: kho.blob, t: Date.now() }); }
      if (p === '/wallet') { if (q.method === 'GET') return tra(Object.assign({ ok: true, seeded: !!kho.w.seeded }, V.walletView ? V.walletView(kho.w, Date.now()) : kho.w)); const x = body.op === 'buy' ? V.buyCosmetic(kho.w, body.id, Date.now()) : V.syncDelta(kho.w, body, Date.now()); return tra(x, x.ok ? 200 : 400); }
      tra({ ok: false }, 404); }); return; }
    const p = path.join(GOC, decodeURIComponent(u)); if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': KIEU[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(CONG + 1, '127.0.0.1');
  const ch = spawn(CHROME, [...require('./cua-so.js')(), '--mute-audio', '--remote-debugging-port=' + CONG, '--user-data-dir=' + require('./cua-so.js').dir('lpshop-'), '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  try {
    let tg; for (let i = 0; i < 100 && !tg; i++) { await nghi(200); try { tg = (await (await fetch('http://127.0.0.1:' + CONG + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
    const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { cho.get(d.id)(d.result || {}); cho.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') ok(false, 'trang báo lỗi', (d.params.exceptionDetails.exception || {}).description); };
    const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(s.slice(0, 90) + ' → ' + (r.exceptionDetails.exception || {}).description); return r.result && r.result.value; };
    const doi = async (s, t) => { for (let i = 0; i < 75; i++) { try { if (await js(s)) return true; } catch (e) {} await nghi(200); } ok(false, 'chờ quá lâu: ' + t); return false; };
    const mo = async (u, s, t) => { await cmd('Page.navigate', { url: 'http://127.0.0.1:' + (CONG + 1) + '/' + u }); await doi(s, t); };
    const anh = async n => OUT && (fs.mkdirSync(OUT, { recursive: true }), fs.writeFileSync(path.join(OUT, n + '.png'), Buffer.from((await cmd('Page.captureScreenshot', { format: 'png' })).data, 'base64')));
    const L = 'index.html?lobby=2d', SAN = `!!(window.LumaShop&&document.readyState==='complete'&&document.getElementById('spGold'))`;
    const vi = () => js(`(()=>{const w=LP_ECO.unpack(localStorage.lpWallet||'null'),s=JSON.parse(localStorage.lpSharedWallet||'{}');return{eq:w.eq.frame,co:Object.keys(w.owned).filter(k=>/^frame/.test(k)&&w.owned[k]),vang:s.gold,hien:document.documentElement.style.getPropertyValue('--khung')}})()`);
    const dat = g => js(`(()=>{const p=JSON.parse(localStorage.lpPlazaState||'{}');p.gold=${g};p.chips=20000;localStorage.lpPlazaState=JSON.stringify(p);localStorage.lpSharedWallet=JSON.stringify({chips:20000,gold:${g},updatedAt:Date.now()+9,source:'thu'})})()`);
    const chon = k => js(`document.querySelector('[data-k=${k}]').click()`), go = () => js(`document.getElementById('spGo').click()`);
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Network.setBlockedURLs', { urls: ['*accounts.google.com*'] }); await cmd('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('lpGuide','{"off":1}');{const f=fetch;window.fetch=(u,o)=>{const x=new URL(u&&u.url||u,location.href);return f(x.host===location.host?u:location.origin+'/_srv'+x.pathname,o)}}` });
    // 1. chưa đăng nhập
    await mo(L, SAN, 'sảnh'); await dat(200); await mo(L, SAN, 'sảnh');
    let v = await vi(); ok(/frame-rk0/.test(v.hien) && v.eq === 'frame-rank', 'người mới đeo khung theo rank (Đồng)', v);
    await js(`(()=>{const d=Math.floor((Date.now()+252e5)/864e5),wk=new Date((d-(d+3)%7)*864e5).toISOString().slice(0,10);localStorage.lpRank=JSON.stringify({st:{r:6,wk,p:1000,n:5,best:6},pos:0,N:50,q:[],due:[]})})()`); await mo(L, SAN, 'sảnh'); v = await vi(); ok(/frame-rk3/.test(v.hien), 'rank 6 thì khung đổi sang Bạch kim', v);
    await js(`document.getElementById('vShop').click()`); await chon('frame-crown'); await go(); await nghi(500); v = await vi(); ok(v.vang === 200 && !v.co.includes('frame-crown') && !await js(`!!document.querySelector('.cfm')`), 'thiếu Vàng thì không mua được', v);
    await chon('frame-gold'); await go(); await doi(`!!document.querySelector('.cfmOk')`, 'hộp hỏi giá'); await anh('hoi-gia'); await js(`document.querySelector('.cfmNo').click()`); await nghi(400); v = await vi(); ok(v.vang === 200 && v.eq === 'frame-rank', 'bấm Để sau thì không mất Vàng', v);
    await go(); await doi(`!!document.querySelector('.cfm:not(.out) .cfmOk')`, 'hộp hỏi giá'); await js(`document.querySelector('.cfm:not(.out) .cfmOk').click()`); await doi(`!!document.querySelector('.lkRw')`, 'màn nhận khung'); await nghi(900); await anh('nhan-khung'); v = await vi(); ok(v.vang === 80 && v.eq === 'frame-gold' && /frame-gold/.test(v.hien), 'mua Khung Vàng: trừ đúng 120, đeo ngay', v);
    await js(`document.querySelector('.lkRw').click()`); await chon('frame-rank'); await go(); v = await vi(); ok(v.eq === 'frame-rank' && /frame-rk3/.test(v.hien) && v.co.includes('frame-gold'), 'đổi về khung theo rank, khung đã mua vẫn còn', v);
    await chon('frame-gold'); await go(); await chon('frame-none'); await go(); v = await vi(); ok(v.eq === 'frame-none' && v.hien === 'none', 'chọn Không khung thì ảnh để trơn', v); await chon('frame-gold'); await go();
    await mo('poker/index.html', `!!(window.G&&G.api&&document.body.classList.contains('hasFrame'))`, 'LUMA CARD'); ok(/frame-gold/.test(await js(`getComputedStyle(document.body).getPropertyValue('--myframe')`)) && await js(`G.api.W().gold`) === 80, 'LUMA CARD đeo khung vừa mua, đúng số Vàng'); await anh('card');
    ok(!await js(`[...document.querySelectorAll('#shTabs button')].some(b=>b.dataset.c==='frame')`), 'cửa hàng Card không còn mục Khung');
    // 2. đã đăng nhập: máy chủ trừ Vàng, phần Vàng vừa kiếm chưa gửi không bị mất
    const DN = async () => js(`localStorage.lpAcct=JSON.stringify({token:'thu',exp:Date.now()+9e6,name:'Thử',email:''})`);
    kho.w = V.freshWallet ? V.freshWallet(Date.now()) : {}; Object.assign(kho.w, { seeded: true, gold: 300, chips: 20000 });
    await js('localStorage.clear()'); await mo(L, SAN, 'sảnh'); await DN(); await dat(300); await js(`localStorage.lpSrvW=JSON.stringify({chips:20000,gold:300})`); await mo(L, SAN, 'sảnh'); await nghi(900);
    await js(`document.getElementById('vShop').click()`); await chon('frame-rose'); await go(); await doi(`!!document.querySelector('.cfmOk')`, 'hộp hỏi giá'); await js(`document.querySelector('.cfmOk').click()`); await doi(`!!document.querySelector('.lkRw')`, 'màn nhận khung'); await nghi(900);
    v = await vi(); ok(kho.w.gold === 190 && v.vang === 190 && v.eq === 'frame-rose', 'đăng nhập: máy chủ và máy này cùng trừ 110', [kho.w.gold, v, kho.goi]); ok(!!(kho.blob && kho.blob.k && kho.blob.k.lpWallet), 'đăng nhập: khung đã mua được lưu lên tài khoản', kho.goi);
    await mo(L, SAN, 'sảnh'); await nghi(900); v = await vi(); ok(kho.w.gold === 190 && v.vang === 190, 'mở lại không trừ hai lần', [kho.w.gold, v]);
    // 3. máy thứ hai cùng tài khoản
    await js('localStorage.clear()'); await mo(L, SAN, 'sảnh'); await DN(); await js(`localStorage.lpSrvW=JSON.stringify({chips:20000,gold:190})`); await dat(190); await mo(L, SAN, 'sảnh'); await nghi(1200);
    v = await vi(); ok(v.co.includes('frame-rose') && v.eq === 'frame-rose' && v.vang === 190, 'máy thứ hai có khung đã mua và đang đeo', v);
    ws.close();
  } catch (e) { ok(false, e.message); }
  ch.kill(); sv.close(); console.log(hong ? 'HỎNG ' + hong : 'ĐẠT'); setTimeout(() => process.exit(hong ? 1 : 0), 300);
})();
