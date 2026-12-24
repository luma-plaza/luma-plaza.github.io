#!/usr/bin/env node
/* Thử Shop Plaza bằng Chrome thật: mua khi chưa đăng nhập, khung sang LUMA CARD, mua khi đã đăng nhập, đồ đã mua hiện ở máy thứ hai.
   Máy chủ ví là bản giả ngay trong bài này nhưng dùng đúng luật server/src/wallet.js; không gọi ra ngoài. Chạy: node tools/thu-shop.js [thư-mục-ảnh]; PHAN=1 hoặc PHAN=2 để chạy nửa bài, hai nửa chạy cùng lúc được */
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
      if (p === '/wallet') { if (q.method === 'GET') return tra(Object.assign({ ok: true, seeded: !!kho.w.seeded }, V.walletView ? V.walletView(kho.w, Date.now()) : kho.w)); const x = body.op === 'buy' ? V.buyCosmetic(kho.w, body.id, Date.now()) : body.op === 'bundle' ? V.buyBundle(kho.w, body.id, body.owned, Date.now()) : body.op === 'gift' ? V.takeGift(kho.w, body.id, Date.now()) : V.syncDelta(kho.w, body, Date.now()); return tra(x, x.ok ? 200 : 400); }
      if (p === '/p') { if (body.a === 'hello') kho.hs = body; return tra({ ok: true, code: 'ABCDEFGH', name: body.name || '', friends: [], reqIn: [], reqOut: [], inv: [] }); }
      tra({ ok: false }, 404); }); return; }
    let p = path.join(GOC, decodeURIComponent(u));
    if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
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
    const ECO = require('../poker/core/economy.js'), gia = k => ECO.price(k, new Date().toISOString().slice(0, 10)).n, xong = () => js(`document.querySelector('.lkRw').click()`);
    const dong = async () => { await doi(`!!document.querySelector('.cfm:not(.out) .cfmOk')`, 'hộp hỏi giá'); await js(`document.querySelector('.cfm:not(.out) .cfmOk').click()`); await doi(`!!document.querySelector('.lkRw')`, 'màn nhận đồ'); await nghi(900); };
    const chon = k => js(`(()=>{const c=LP_ECO.item('${k}'),tu=!!c&&!(c.gold>0);if(tu!==LumaShop.laTu()){if(tu)LumaShop.tuDo();else document.getElementById('vShop').click()}const t=document.querySelector('#spTab [data-t='+(c?({parrot:'room',cat:'room',music:'room',sticker:'chat',bubble:'chat'}[c.slot]||c.slot):'bo')+']');if(t)t.click();document.querySelector('#spList [data-k=${k}]').click()})()`), go = () => js(`document.getElementById('spGo').click()`);
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Network.setBlockedURLs', { urls: ['*accounts.google.com*'] }); await cmd('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('lpGuide','{"off":1}');{const f=fetch;window.fetch=(u,o)=>{const x=new URL(u&&u.url||u,location.href);return f(x.host===location.host?u:location.origin+'/_srv'+x.pathname,o)}}` });
    const DN = async () => js(`localStorage.lpAcct=JSON.stringify({token:'thu',exp:Date.now()+9e6,name:'Thử',email:''})`), PHAN = process.env.PHAN || '12';
    if (PHAN.includes('1')) {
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
    kho.w = V.freshWallet ? V.freshWallet(Date.now()) : {}; Object.assign(kho.w, { seeded: true, gold: 300, chips: 20000 });
    await js('localStorage.clear()'); await mo(L, SAN, 'sảnh'); await DN(); await dat(300); await js(`localStorage.lpSrvW=JSON.stringify({chips:20000,gold:300})`); await mo(L, SAN, 'sảnh'); await nghi(900);
    await js(`document.getElementById('vShop').click()`); await chon('frame-rose'); await go(); await doi(`!!document.querySelector('.cfmOk')`, 'hộp hỏi giá'); await js(`document.querySelector('.cfmOk').click()`); await doi(`!!document.querySelector('.lkRw')`, 'màn nhận khung'); await nghi(900);
    v = await vi(); ok(kho.w.gold === 190 && v.vang === 190 && v.eq === 'frame-rose', 'đăng nhập: máy chủ và máy này cùng trừ 110', [kho.w.gold, v, kho.goi]); ok(!!(kho.blob && kho.blob.k && kho.blob.k.lpWallet), 'đăng nhập: khung đã mua được lưu lên tài khoản', kho.goi);
    await mo(L, SAN, 'sảnh'); await nghi(900); v = await vi(); ok(kho.w.gold === 190 && v.vang === 190, 'mở lại không trừ hai lần', [kho.w.gold, v]);
    // 3. máy thứ hai cùng tài khoản
    await js('localStorage.clear()'); await mo(L, SAN, 'sảnh'); await DN(); await js(`localStorage.lpSrvW=JSON.stringify({chips:20000,gold:190})`); await dat(190); await mo(L, SAN, 'sảnh'); await nghi(1200);
    v = await vi(); ok(v.co.includes('frame-rose') && v.eq === 'frame-rose' && v.vang === 190, 'máy thứ hai có khung đã mua và đang đeo', v);
    }
    if (PHAN.includes('2')) {
    // 4. đồ mới: quà đầu, trọn bộ, đĩa nhạc, danh hiệu, món muốn có.
    const MO = `document.getElementById('vShop').click()`;
    const doc = () => js(`(()=>{const w=LP_ECO.unpack(localStorage.lpWallet);return{eq:w.eq,co:w.owned,gift:w.gift,vang:JSON.parse(localStorage.lpSharedWallet).gold,av:localStorage.lpAvatar,nhac:localStorage.lpNhacSanh||'',muon:localStorage.lpShopMuon||'',phong:localStorage.lpPhongSanh||'',thu:localStorage.lpThuSanh||''}})()`);
    kho.w = V.freshWallet(Date.now()); Object.assign(kho.w, { seeded: true, gold: 1000, chips: 20000 }); kho.blob = null;
    await mo(L, SAN, 'sảnh'); await js('localStorage.clear()'); await mo(L, SAN, 'sảnh'); await DN(); await dat(1000); await js(`localStorage.lpSrvW=JSON.stringify({chips:20000,gold:1000})`); await mo(L, SAN, 'sảnh'); await nghi(900); await js(MO);
    await chon('card-silk'); await go(); await doi(`!!document.querySelector('.lkRw')`, 'màn nhận quà'); await nghi(900); await anh('nhan-qua'); let d = await doc(); ok(d.vang === 1000 && d.gift && d.eq.card === 'card-silk' && kho.w.gift && kho.w.own['card-silk'], 'quà đầu: nhận thẻ miễn phí và đeo ngay', d); await xong();
    await chon('card-slate'); ok(/MUA/.test(await js(`document.getElementById('spGo').textContent`)), 'nhận quà rồi thì thẻ khác phải mua');
    const gb = 1000 - ECO.bundlePrice({ owned: {} }, 'pb-garden', new Date().toISOString().slice(0, 10)).n; await chon('pb-garden'); await go(); await dong(); await anh('nhan-bo'); d = await doc(); ok(d.vang === gb && kho.w.gold === gb && d.eq.frame === 'frame-laurel' && d.eq.card === 'card-garden' && d.av === 's3', 'mua Bộ Vườn đêm đúng giá bộ hôm nay: đeo đủ ba món', [d, gb]); await xong();
    await nghi(600); ok(kho.hs && kho.hs.fr === 'frame-laurel' && kho.hs.cd === 'card-garden' && kho.hs.av === 's3', 'hồ sơ gửi cho bạn bè có đồ vừa đeo', kho.hs);
    const gn = gia('nhac-card'); await chon('nhac-card'); await nghi(300); { const q = await js(`(()=>{const r=document.getElementById('spNghe').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`); for (const type of ['mousePressed', 'mouseReleased']) await cmd('Input.dispatchMouseEvent', { type, x: q.x, y: q.y, button: 'left', clickCount: 1 }); } await nghi(900); ok(await js(`LumaSound.playing()`), 'nghe thử đĩa nhạc có tiếng'); await go(); await dong(); await xong(); d = await doc(); ok(d.vang === gb - gn && d.eq.music === 'nhac-card' && /bgm/.test(d.nhac), 'mua đĩa nhạc: sảnh đổi bài', d);
    await chon('nhac-plaza'); await go(); d = await doc(); ok(!d.nhac && d.eq.music === 'nhac-plaza', 'đổi lại nhạc Plaza', d);
    await chon('title-champ'); ok(!await js(`!!document.getElementById('spGo')`) && await js(`!!document.querySelector('.spCach')`), 'danh hiệu chưa đạt: không có nút mua, có cách mở');
    ok(await js(`(()=>{document.getElementById('vShop').click();const co=['frame','card','room'].flatMap(t=>{document.querySelector('#spTab [data-t='+t+']').click();return[...document.querySelectorAll('#spList [data-k]')].map(b=>b.dataset.k)});return !document.querySelector('#spTab [data-t=title]')&&co.length>10&&co.every(k=>LP_ECO.item(k).gold>0)})()`), 'Shop chỉ bày món bán bằng Vàng');
    ok(await js(`(()=>{LumaShop.tuDo();document.querySelector('#shopOvl [data-close]').click();if(document.getElementById('shopOvl').hidden||LumaShop.laTu())return false;document.querySelector('#shopOvl [data-close]').click();document.getElementById('lMe').click();document.getElementById('pfTu').click();document.querySelector('#spList [data-k=frame-rank]').click();const a=!!document.querySelector('#spList [data-k=frame-rank]')&&!!document.querySelector('.spBac');document.querySelector('#shopOvl [data-close]').click();return a&&!document.getElementById('profileOvl').hidden&&document.querySelectorAll('#pfKh .spBac>span').length===6})()`), 'khung theo rank nằm ở Hồ sơ và Tủ đồ, đóng Tủ đồ thì về đúng nơi đã mở (Shop, Hồ sơ)');
    await chon('frame-crown'); await js(`document.getElementById('spMuon').click()`); await js(`document.querySelector('#spTab [data-t=sao]').click()`); d = await doc(); ok(d.muon === 'frame-crown' && await js(`!!document.querySelector('.spMt')`), 'món muốn có hiện ở Nổi bật', d); await anh('muon-co');
    // nội thất Sảnh 3D: mua, đeo, đổi về gốc
    { const gp = gia('room-jade'), truoc = (await doc()).vang; await chon('room-jade'); ok(await js(`!!document.querySelector('#spMe.phong img')`) && await js(`document.querySelector('#spMe img').naturalWidth>0`), 'chọn nội thất thì đầu bảng hiện ảnh phòng'); await anh('noi-that');
      await go(); await dong(); await xong(); d = await doc(); ok(d.vang === truoc - gp && kho.w.gold === d.vang && d.eq.room === 'room-jade' && d.phong === 'jade' && kho.w.own['room-jade'], 'mua nội thất Ngọc lục: trừ đúng Vàng, dùng ngay', [gp, truoc, d]);
      await chon('room-none'); await go(); d = await doc(); ok(!d.phong && d.eq.room === 'room-none', 'đổi về nội thất gốc', d); await chon('room-jade'); await go(); d = await doc(); ok(d.phong === 'jade' && d.vang === truoc - gp, 'dùng lại bộ đã mua không mất thêm Vàng', d); }
    { const gi = gia('icon-jade'), v0 = (await doc()).vang, bo = () => js(`(localStorage.lpBoIcon||'')+'|'+document.querySelector('#lpTim stop:nth-child(2)').getAttribute('stop-color')`); await chon('icon-jade'); await nghi(400); await anh('bo-icon'); await go(); await dong(); await anh('nhan-bo-icon'); await xong(); d = await doc();
      ok(d.vang === v0 - gi && kho.w.gold === d.vang && d.eq.icon === 'icon-jade' && await bo() === 'jade|#2fd999', 'mua bộ icon Ngọc bích: trừ đúng Vàng, hình chung đổi ngay', [d.vang, v0, gi, await bo()]); await chon('icon-ruby'); await go(); ok(await bo() === '|#ff3b61', 'đổi về bộ Ruby', await bo()); }
    // hai bộ còn lại và thú nuôi: thêm Vàng cho đủ mua
    const them = 4000; kho.w.gold += them; { const g = kho.w.gold; await js(`localStorage.lpSrvW=JSON.stringify({chips:20000,gold:${g}})`); await dat(g); } await mo(L, SAN, 'sảnh'); await nghi(900); await js(MO);
    { let truoc = (await doc()).vang; for (const [k, f] of [['room-night', 'night'], ['room-gold', 'gold']]) { const g = gia(k); await chon(k); await go(); await dong(); await xong(); d = await doc(); ok(d.vang === truoc - g && kho.w.gold === d.vang && d.eq.room === k && d.phong === f, 'mua ' + k + ': trừ đúng Vàng, dùng ngay', [g, truoc, d]); truoc = d.vang; }
      for (const k of ['pet-parrot', 'pet-cat']) { const g = gia(k); await chon(k); ok(await js(`document.querySelector('#spMe.phong img').decode().then(()=>true,()=>false)`), k + ': đầu bảng hiện ảnh thật'); await go(); await dong(); await xong(); d = await doc(); ok(d.vang === truoc - g && kho.w.gold === d.vang && d.eq[k === 'pet-cat' ? 'cat' : 'parrot'] === k && kho.w.own[k], 'mua ' + k + ': trừ đúng Vàng, nuôi ngay', [g, truoc, d]); truoc = d.vang; }
      d = await doc(); ok(d.thu === 'parrot,cat' && d.phong === 'gold', 'nuôi cả vẹt lẫn mèo, giữ bộ nội thất đang dùng', d); await chon('pet-cat'); await anh('thu-nuoi');
      ok(await js(`(()=>{const b=document.getElementById('spGo');return b.classList.contains('spCat')&&!b.classList.contains('gold')&&b.offsetHeight>=44})()`), 'thú đang nuôi: nút Cất đi là chữ nổi, đủ cao');
      await chon('pet-parrot'); await go(); d = await doc(); ok(d.thu === 'cat' && d.eq.parrot === 'parrot-none' && d.co['pet-parrot'] && d.vang === truoc, 'cất vẹt: mèo vẫn ở, không mất Vàng', d);
      await chon('pet-parrot'); await go(); d = await doc(); ok(d.thu === 'parrot,cat' && d.vang === truoc, 'nuôi lại vẹt không mất thêm Vàng', d);
      // nhắn tin: gói nhãn dán mua là có (không đeo), bong bóng đeo một kiểu
      { let t = (await doc()).vang; for (const [k, n] of [['stk-cat', 6], ['stk-parrot', 8]]) { const g = gia(k); await chon(k); ok(await js(`Promise.all([...document.querySelectorAll('#spMe.nhan img')].map(i=>i.decode().then(()=>1))).then(a=>a.length===${n},()=>false)`), k + ': đầu bảng hiện đủ ' + n + ' nhãn dán'); await anh('xem-' + k); await go(); await dong(); await xong(); d = await doc(); ok(d.vang === t - g && kho.w.gold === d.vang && d.co[k] && kho.w.own[k] && !('sticker' in d.eq) && !await js(`!!document.getElementById('spGo')`), 'mua ' + k + ': trừ đúng Vàng, có ngay, không có nút đeo', [g, t, d]); t = d.vang; }
        for (const k of ['bubble-night', 'bubble-velvet', 'bubble-pearl']) { const g = gia(k); await chon(k); ok(await js(`document.querySelectorAll('#spMe.bong .kBong.${k}').length===2`), k + ': đầu bảng hiện tin mẫu'); await anh('xem-' + k); await go(); await dong(); await xong(); d = await doc(); ok(d.vang === t - g && kho.w.gold === d.vang && d.eq.bubble === k && kho.w.own[k], 'mua ' + k + ': trừ đúng Vàng, đeo ngay', [g, t, d]); t = d.vang; }
        await chon('bubble-none'); await go(); d = await doc(); ok(d.eq.bubble === 'bubble-none' && d.vang === t, 'về chữ nổi, không mất Vàng', d); await chon('bubble-pearl'); await go(); ok((await doc()).eq.bubble === 'bubble-pearl', 'đeo lại bong bóng đã mua'); await anh('nhan-tin'); }
      // Sảnh 3D: thú hiện trong phòng, cất và nuôi lại ngay trong Shop nhúng
      await mo('sanh3d/index.html?stay&open=shop', `!!(window.SANH3D&&SANH3D.thu)`, 'Sảnh 3D có thú nuôi'); const trong = s => `(()=>{const d=document.getElementById('panel').querySelector('iframe')||document.getElementById('panel'),w=d.contentWindow,D=w.document;${s}})()`;
      await doi(trong(`return !!(w.LP_ECO&&D.getElementById('spGo'))`), 'Shop nhúng'); const hien = () => js(`JSON.stringify(Object.entries(SANH3D.thu.do()).map(([k,v])=>[k,v.hien,v.luot<=2,v.tg<=3000]).sort())`);
      ok(await hien() === '[["cat",true,true,true],["parrot",true,true,true]]', 'Sảnh 3D: hai con hiện, mỗi con tối đa 2 lượt vẽ và 3.000 tam giác', await js(`JSON.stringify(SANH3D.thu.do())`));
      await js(trong(`D.querySelector('#spTab [data-t=room]').click();D.querySelector('#spList [data-k=pet-cat]').click();D.getElementById('spGo').click()`)); await doi(`SANH3D.thu.do().cat.hien===false`, 'cất mèo trong phòng 3D'); ok(await js(`SANH3D.thu.do().parrot.hien`), 'Sảnh 3D: cất mèo thì vẹt vẫn đậu');
      await js(trong(`D.getElementById('spGo').click()`)); await doi(`SANH3D.thu.do().cat.hien===true`, 'nuôi lại mèo trong phòng 3D'); await anh('sanh3d-shop');
      await mo(L, SAN, 'sảnh'); await js(MO); }
    // máy mới, không có bản lưu Card: sổ trên máy chủ trả lại đồ đã mua
    kho.blob = null; await js('localStorage.clear()'); await mo(L, SAN, 'sảnh'); await DN(); await js(`localStorage.lpSrvW=JSON.stringify({chips:20000,gold:${kho.w.gold}})`); await dat(kho.w.gold); await mo(L, SAN, 'sảnh'); await nghi(1500); d = await doc();
    ok(['frame-laurel', 'card-garden', 'card-silk', 'av-s3', 'nhac-card', 'room-jade', 'room-night', 'room-gold', 'pet-parrot', 'pet-cat', 'stk-cat', 'stk-parrot', 'bubble-night', 'bubble-velvet', 'bubble-pearl'].every(k => d.co[k]) && d.gift, 'máy mới: sổ đồ trên máy chủ trả lại đủ món đã mua', d);
    }
    ws.close();
  } catch (e) { ok(false, e.message); }
  ch.kill(); sv.close(); console.log(hong ? 'HỎNG ' + hong : 'ĐẠT'); setTimeout(() => process.exit(hong ? 1 : 0), 300);
})();
