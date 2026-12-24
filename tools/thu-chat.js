#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Thử nhắn tin bằng hai Chrome ẩn với máy chủ thử trên máy: An mở chat ngay trong game Blocks (bảng nhúng), Bình ở sảnh 2D.
   Trước đó: cd server; npx wrangler dev --port 8787. Chạy: node tools/thu-chat.js <thư-mục-ảnh> [rộngxcao] [lệch-cổng] [vi|en]
   Thử web thật: WEB=https://luma-plaza.github.io node tools/thu-chat.js … (tạo 3 tài khoản thử trên máy chủ, xong thì xóa hẳn)
   Kiểm: tin tới tức thì, đang soạn, đã xem, trả lời, cảm xúc, thu hồi, rủ chơi, mất mạng vẫn không mất tin, nút Back, thông báo khi không mở chat, lỗi bố cục. */
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
const ANH = process.argv[2] || os.tmpdir(), CO = process.argv[3] || '390x844', [W, H] = CO.split('x').map(Number), LE = +process.argv[4] || 0, NG = process.argv[5] || 'vi', WEB = process.env.WEB || '', API = WEB ? 'https://luma-poker.haiduy2405.workers.dev' : 'http://127.0.0.1:8787';
const nghi = ms => new Promise(r => setTimeout(r, ms)), GOC = path.join(__dirname, '..'), KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml' };
const P = 10100 + LE * 10, CW = P + 5, U = WEB ? WEB.replace(/\/?$/, '/') : 'http://127.0.0.1:' + CW + '/'; fs.mkdirSync(ANH, { recursive: true });
const sv = http.createServer((q, r) => { let p = DUONG.join(decodeURIComponent(q.url.split('?')[0])); if (p.endsWith(path.sep)) p += 'index.html'; if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': KIEU[p.split('.').pop()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(p).pipe(r); }).listen(CW, '127.0.0.1');
let hong = 0; const ok = (t, b, them) => { if (!b) hong++; console.log((b ? 'đạt   ' : 'HỎNG  ') + t + (them === undefined ? '' : ' → ' + (typeof them === 'string' ? them : JSON.stringify(them)).slice(0, 700))); };
const api = (m, a, b) => fetch(API + '/p', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ a, c: m && m.c, k: m && m.k }, b)) }).then(r => r.json());
const may_ = [];
async function may(ten, cong, me) {
  const dir = require('./cua-so.js').dir('lpchat-'), ch = spawn(CHROME, [...require('./cua-so.js')(), '--remote-debugging-port=' + cong, '--user-data-dir=' + dir, '--no-first-run', '--enable-unsafe-swiftshader', 'about:blank'], { stdio: 'ignore' });
  let tg; for (let i = 0; i < 120 && !tg; i++) { await nghi(200); try { tg = (await (await fetch('http://127.0.0.1:' + cong + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
  const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { cho.get(d.id)(d.result || { exceptionDetails: d.error }); cho.delete(d.id); }
    if (d.method === 'Runtime.exceptionThrown') { const x = d.params.exceptionDetails; ok(ten + ': lỗi trang', false, (x.url || '') + ':' + x.lineNumber + ' ' + ((x.exception || {}).description || x.text)); } };
  const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  // js chạy trong trang; j chạy trong trang có màn chat (khung nhúng nếu đang ở game)
  const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true, userGesture: true, timeout: 9000 }); return r.exceptionDetails ? 'LỖI ' + JSON.stringify((r.exceptionDetails.exception || r.exceptionDetails).description || r.exceptionDetails) : r.result.value; };
  const o = { cmd, js, j: s => js(`(()=>{const w=(document.querySelector('#lpBang iframe')||{}).contentWindow||window;return w.eval(${JSON.stringify(s)})})()`),
    doi: async (s, ms) => { let v; for (const t = Date.now(); Date.now() - t < (ms || 12000);) { v = await o.j(s); if (v && !String(v).startsWith('LỖI')) return v; await nghi(60); } return v; },
    di: async u => { await cmd('Page.navigate', { url: U + u + (WEB ? '' : (u.includes('?') ? '&' : '?') + 'srv=dev') }); },
    nut: async s => { const p = await o.j(`(e=>{if(!e)return null;const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,t=document.elementFromPoint(x,y);return {x,y,che:!(t&&(t===e||e.contains(t)))}})(${s.startsWith('(') ? s : 'document.querySelector(' + JSON.stringify(s) + ')'})`); if (!p || p.che || p.x === undefined) { ok(ten + ': bấm được ' + s, false, p || 'không thấy'); return; } for (const type of ['mousePressed', 'mouseReleased']) await cmd('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'left', clickCount: 1 }); },
    go: x => cmd('Input.insertText', { text: x }), enter: async () => { for (const type of ['keyDown', 'keyUp']) await cmd('Input.dispatchKeyEvent', { type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: type === 'keyDown' ? '\r' : undefined }); },
    gui: async x => { await o.j(`document.querySelector('#dm textarea').focus()`); await o.go(x); await o.enter(); },
    mang: tat => cmd('Network.emulateNetworkConditions', { offline: tat, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }),
    anh: async n => { const r = await cmd('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(ANH, CO + '-' + n + '.png'), Buffer.from(r.data, 'base64')); },
    soi: async n => { const r = await o.j(fs.readFileSync(path.join(__dirname, 'audit-ui.js'), 'utf8')); ok('soi bố cục ' + n, /KHÔNG THẤY LỖI/.test(typeof r === 'string' ? r : JSON.stringify(r)), r); },
    tat: () => { ch.kill(); setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {} }, 500); } };
  may_.push(o); await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Network.setBlockedURLs', { urls: (WEB ? [] : ['*workers.dev*']).concat('*accounts.google.com*') });
  await cmd('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: true });
  await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('lpGuide',JSON.stringify({off:1}));localStorage.setItem('lpTuoi','{"n":"lon","t":0}');localStorage.setItem('lpMe',${JSON.stringify(JSON.stringify(me))});localStorage.setItem('lpName',${JSON.stringify(ten)});localStorage.setItem('lpPrefs',JSON.stringify({lang:'${NG}'}))}catch(e){}` });
  return o;
}
const xong = () => { may_.forEach(m => m.tat()); sv.close(); console.log(hong ? 'HỎNG ' + hong : 'ĐẠT ' + CO); setTimeout(() => process.exit(hong ? 1 : 0), 900); };
setTimeout(() => { ok('xong trong 170 giây', false); xong(); }, 170000).unref();
const CO_TIN = x => `[...document.querySelectorAll('#dm .dmX')].some(e=>e.textContent===${JSON.stringify(x)})`, CUOI = `(l=>l[l.length-1])(document.querySelectorAll('#dm .dmM'))`, EN = NG === 'en';
(async () => {
  const tao = async (n, av) => { const k = Array.from({ length: 32 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.random() * 31 | 0]).join(''), r = await api(null, 'hello', { k, name: n, lv: 7, av }); return { c: r.code, k }; };
  const mA = await tao('An', 'p2'), mB = await tao('Bình Minh', 'p3'), mC = await tao('Chi', 'p4'); for (const m of [mB, mC]) { await api(mA, 'add', { to: m.c }); await api(m, 'accept', { from: mA.c }); }
  for (const x of ['Tối nay rảnh không?', 'Mình vừa phá kỷ lục Blocks đó', 'Vào đua một ván đi']) { await api(mA, 'msg', { to: mB.c, text: x }); await nghi(30); }
  const [A, B] = await Promise.all([may('An', P, mA), may('Bình Minh', P + 1, mB)]);
  try {
    await Promise.all([A.di('blocks/index.html'), B.di('index.html?lobby=2d&open=friends')]);
    ok('danh sách: tin cuối, số chưa đọc', await B.doi(`(r=>r&&r.classList.contains('moi')&&r.querySelector('.frLast').textContent.includes('Vào đua')&&r.querySelector('.frMsg .frBadge').textContent==='3')(document.querySelector('.frRow'))`));
    ok('không còn gọi thoại', await B.j(`!document.querySelector('#pfVoice,#pfZalo,.frCall')`)); await nghi(700); await B.anh('1-danh-sach'); await B.soi('danh sách bạn');
    // đồ mua ở Shop: Bình có hai gói nhãn dán và bong bóng Ngọc trai, An chỉ có bong bóng Nhung đỏ
    const DO = (co, bb) => `(()=>{const w=LP_ECO.unpack(localStorage.lpWallet||'null');${JSON.stringify(co)}.concat('${bb}').forEach(k=>w.owned[k]=1);w.eq.bubble='${bb}';localStorage.lpWallet=LP_ECO.pack(w)})()`;
    await B.j(DO(['stk-cat', 'stk-parrot'], 'bubble-pearl'));
    await B.nut('.frRow [data-a=chat]'); ok('mở chat có vạch tin mới', await B.doi(`document.querySelectorAll('#dm .dmM').length===3&&!!document.querySelector('.dmNew')`)); await nghi(500); await B.anh('2-tin-moi'); await B.soi('chat');
    await A.doi(`window.LumaBang&&LumaFriendsLive.live()`, 15000); await nghi(300);
    await B.gui('Ok đợi mình 5 phút'); const bao = await A.doi(`(e=>e&&e.classList.contains('show')&&/đợi mình/.test(e.innerText)&&e.innerText)(document.querySelector('#flBanner'))`, 4000); ok('An đang chơi Blocks thấy thông báo ngay', /đợi mình/.test(bao), String(bao).replace(/\n/g, ' · ')); await A.anh('3-thong-bao-trong-game');
    await nghi(400); await A.nut('#flBanner [data-a=chat],#flBanner [data-a=c]'); ok('chạm thông báo mở chat ngay trên game', await A.doi(CO_TIN('Ok đợi mình 5 phút'), 15000)); ok('Bình thấy Đã xem', await B.doi(`(e=>e&&/^(Đã xem|Seen)$/.test(e.textContent))(document.querySelector('#dm .dmSt'))`, 4000)); await nghi(400); await A.soi('chat trong game'); await A.j(DO([], 'bubble-velvet'));
    await A.j(`document.querySelector('#dm textarea').focus()`); await A.go('Đang'); ok('Bình thấy An đang soạn', await B.doi(`!!document.querySelector('.dmWho small.ty')`, 3000)); await A.go(' đợi nè\u{1F60E}');
    const t0 = Date.now(); await A.enter(); ok('tin tới máy kia', await B.doi(CO_TIN('Đang đợi nè\u{1F60E}'), 4000), Date.now() - t0 + ' ms');
    for (let i = 1; i <= 8; i++) await A.gui('nhanh ' + i); ok('gõ dồn 8 tin: đủ, đúng thứ tự', await B.doi(`[...document.querySelectorAll('#dm .dmX')].map(e=>e.textContent).filter(x=>/^nhanh/.test(x)).join()==='${[1, 2, 3, 4, 5, 6, 7, 8].map(i => 'nhanh ' + i)}'`, 15000)); await A.doi(`!document.querySelector('#dm .cho')`, 9000);
    await B.nut(`(${CUOI}).querySelector('.dmB')`); await nghi(300); await B.anh('4-menu-tin'); await B.soi('menu tin'); await B.nut('.dmEm [data-e="3"]'); ok('cảm xúc tới An', await A.doi(`(${CUOI}).querySelector('.dmE')?.textContent==='🔥'`, 4000));
    await B.nut(`(${CUOI}).querySelector('.dmB')`); await nghi(200); await B.nut('.dmAc [data-a=rep]'); await nghi(200); await B.anh('5-tra-loi'); await B.gui('Nhanh thật'); ok('trả lời có trích dẫn', await A.doi(`(${CUOI}).querySelector('q')?.textContent.includes('nhanh 8')`, 4000));
    ok('bong bóng: mỗi người thấy kiểu của người gửi', await A.doi(`!!document.querySelector('#dm .dmM.ban .dmB.bubble-pearl')&&!!document.querySelector('#dm .dmM.me .dmB.bubble-velvet')`, 6000) && await B.doi(`!!document.querySelector('#dm .dmM.ban .dmB.bubble-velvet')&&!!document.querySelector('#dm .dmM.me .dmB.bubble-pearl')`, 6000));
    ok('chưa mua gói nào thì không có nút nhãn dán', await A.j(`document.querySelector('#dm [data-a=stks]').hidden`));
    await B.nut('.dmForm [data-a=stks]'); await B.doi(`[...document.querySelectorAll('.dmRow.stk img')].every(i=>i.complete&&i.naturalWidth>0)`); await nghi(300); ok('khay nhãn dán: đủ 14 hình của hai gói', await B.j(`document.querySelectorAll('.dmRow.stk button').length===14`)); await B.anh('6a-khay-nhan'); await B.soi('khay nhãn dán');
    await B.nut('.dmRow [data-k=meo-gg]'); ok('nhãn dán tới máy kia thành hình', await A.doi(`(e=>!!e&&e.complete&&e.naturalWidth>0&&/meo-gg/.test(e.src))((${CUOI}).querySelector('.dmStk img'))`, 6000)); await nghi(500); await B.nut('.dmForm [data-a=stks]'); await nghi(200); await B.nut('.dmRow [data-k=meo-gg]').catch(() => {}); await A.doi(`document.querySelectorAll('#dm .dmStk').length===2`, 6000);
    await nghi(500); await Promise.all([A.anh('6b-nhan-A'), B.anh('6b-nhan-B')]); await A.soi('chat có nhãn dán và bong bóng'); await B.soi('chat có nhãn dán (người gửi)');
    await B.nut('.dmForm [data-a=game]'); await nghi(250); await B.anh('6-ru-choi'); await B.soi('hàng rủ chơi'); await B.nut('.dmRow [data-g=bonbon]'); ok('An nhận lời rủ có nút Chơi', await A.doi(`!!(${CUOI}).querySelector('[data-a=play][data-g=bonbon]')`, 4000));
    await B.mang(true); await B.gui('gửi lúc mất mạng'); await nghi(900); ok('mất mạng: tin nằm chờ', await B.j(`!!document.querySelector('#dm .cho')`)); await B.anh('7-mat-mang'); await B.mang(false); ok('có mạng: tự gửi, một lần', await A.doi(CO_TIN('gửi lúc mất mạng'), 12000) && await A.j(`[...document.querySelectorAll('#dm .dmX')].filter(e=>e.textContent==='gửi lúc mất mạng').length===1`)); await B.doi(`!document.querySelector('#dm .cho')`);
    await B.nut(`(${CUOI}).querySelector('.dmB')`); await nghi(200); await B.nut('.dmAc [data-a=undo]'); await nghi(700); await B.anh('8-hoi-thu-hoi'); await B.nut('.cfm:not(.out) .cfmOk'); ok('thu hồi ở cả hai máy', await A.doi(`!!(${CUOI}).querySelector('.dmDel')`, 4000) && await B.doi(`!!(${CUOI}).querySelector('.dmDel')`, 4000));
    await A.gui('Một tin rất dài để xem chữ xuống dòng ra sao trên màn hình điện thoại nhỏ, có cả liên kết https://luma-plaza.github.io/ nữa nhé'); await A.gui('😂'); await B.doi(`!!document.querySelector('#dm .dmX.to')`, 4000); await nghi(500); await Promise.all([A.anh('9-chat-A'), B.anh('9-chat-B')]); await B.soi('chat đủ loại tin');
    // bàn phím mở: khung nhìn thấp đi, ô gõ phải nằm trên bàn phím và đầu trang còn thấy
    for (const [m, n] of [[A, 'trong game'], [B, 'sảnh 2D']]) { await m.j(`(()=>{const v=(window.top||window).visualViewport;Object.defineProperty(v,'height',{configurable:true,get:()=>${Math.round(H * .56)}});document.querySelector('#dm textarea').focus();v.dispatchEvent(new Event('resize'))})()`); await nghi(500);
      const r = await m.j(`(()=>{const f=document.querySelector('.dmForm').getBoundingClientRect(),t=document.querySelector('.dmTop').getBoundingClientRect(),l=document.querySelector('.dmLog');return [Math.round(f.bottom),Math.round(t.top),l.clientHeight,Math.round(l.scrollHeight-l.scrollTop-l.clientHeight)]})()`); ok('bàn phím mở (' + n + '): ô gõ không bị che, vẫn thấy tin cuối', r[0] <= H * .56 + 1 && r[1] >= 0 && r[2] > 80 && r[3] < 5, r); }
    await B.anh('10-ban-phim'); await B.j(`(()=>{delete visualViewport.height;document.querySelector('#dm textarea').blur();visualViewport.dispatchEvent(new Event('resize'))})()`); await nghi(300);
    await B.j(`document.querySelector('#dm .dmB').click()`); await B.j('LumaBack.step()'); ok('Back đóng menu trước', await B.j(`document.querySelector('.dmMenu').hidden&&!document.querySelector('#dm').hidden`)); await B.j('LumaBack.step()'); ok('Back về danh sách', await B.j(`document.querySelector('#dm').hidden&&!!document.querySelector('.frRow')`));
    await A.gui('tin lúc Bình ở danh sách'); ok('danh sách nhảy tin mới ngay', await B.doi(`document.querySelector('.frRow.moi .frLast')?.textContent.includes('tin lúc Bình')`, 4000));
    if (EN) { const s = await A.j(`document.querySelector('#dm').innerText`) + await B.j(`document.querySelector('#friendsOvl').innerText+(LpLang.missing?LpLang.missing().join('|'):'')`); ok('tiếng Anh: hết chữ giao diện tiếng Việt', !/Đã gửi|Đã xem|Hôm nay|Tin mới|Trả lời|Rủ bạn/.test(s)); }
    await B.nut('#friendsOvl [data-close]'); await nghi(500); await B.j(`document.querySelector('#lMe')?.click()`); await nghi(900); await B.anh('11-ho-so'); await B.soi('hồ sơ');
    // xóa hồ sơ bạn bè: sạch ở cả hai phía, không tự tạo mã mới, bấm mới tạo lại
    const NGAY = `parseInt(new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10).replace(/-/g,''),10)`;
    await api(mC, 'hello', { name: 'Chi', lv: 7, av: 'p4', s: { hd: 9100, hy: +(await B.j(NGAY)) } }); await api(mA, 'hello', { name: 'An', lv: 7, av: 'p2' }); await A.j(`localStorage.setItem('lpBonbonState',JSON.stringify({daily:{day:'2020-01-01',best:9999}}))`);
    await A.di('index.html?lobby=2d&open=friends'); await A.doi(`document.querySelectorAll('.frRow').length===2`); await A.j(`document.querySelector('#friendsOvl [data-close]').click();document.querySelector('#lbBan').click();document.querySelector('[data-lg=bonbon]').click()`);
    ok('bảng điểm Bonbon hôm nay: chỉ tính điểm của hôm nay', await A.doi(`(l=>l.length===1&&/Chi/.test(l[0].textContent)&&/9[.,]1/.test(l[0].textContent))(document.querySelectorAll('#lbList .lbRow,#lbList .lbPod:not(.trong)'))`), await A.j(`document.querySelector('#lbList').innerText`)); await A.anh('12-bang-diem'); await A.soi('bảng điểm'); await A.j(`document.querySelector('#boardOvl [data-close]').click();document.querySelector('[data-tab=friends]').click()`);
    await B.di('index.html?lobby=2d&open=friends'); await B.doi(`!!document.querySelector('.frRow')`); await nghi(900); await B.j(`document.querySelector('[data-a=bye]').scrollIntoView({block:'end'})`); await nghi(200); await B.anh('13-xoa'); await B.soi('cuối danh sách bạn');
    await B.nut('[data-a=bye]'); await B.doi(`!!document.querySelector('.cfm:not(.out) .cfmOk')`, 3000); await nghi(700); await B.anh('14-hoi-xoa'); await B.j(`document.querySelector('.cfmOk').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))`);
    ok('nhấn giữ thì xóa', await B.doi(`!!document.querySelector('#frNew')`, 6000)); await nghi(500); await B.anh('15-da-xoa'); await B.soi('đã xóa hồ sơ');
    ok('máy An gỡ Bình ngay', await A.doi(`document.querySelectorAll('.frRow').length===1`, 5000)); ok('máy chủ: mã cũ không còn', (await api(mB, 'me')).gone === true && (await api(mA, 'chat', { with: mB.c })).err !== undefined);
    await B.cmd('Page.addScriptToEvaluateOnNewDocument', { source: `if(sessionStorage.xoaRoi)localStorage.removeItem('lpMe');` }); await B.j(`sessionStorage.xoaRoi=1`); await B.di('index.html?lobby=2d&open=friends'); await B.doi(`!!document.querySelector('#frNew')`); await nghi(3500);
    ok('mở lại Plaza: không tự tạo mã mới', await B.j(`!localStorage.getItem('lpMe')&&!!document.querySelector('#frNew')`)); await B.nut('#frNew');
    ok('bấm tạo hồ sơ: có mã mới', await B.doi(`(m=>!!m&&!!m.c&&m.c!==${JSON.stringify(mB.c)}&&!document.querySelector('#frNew')&&document.querySelector('#frMyCode').textContent.replace(' ','')===m.c)(JSON.parse(localStorage.getItem('lpMe')||'null'))`, 6000)); const moi = await B.j(`JSON.parse(localStorage.getItem('lpMe'))`); if (moi && moi.c) await api(moi, 'bye');
  } catch (e) { ok('chạy hết kịch bản', false, e.stack); }
  for (const m of [mB, mC]) await api(m, 'bye').catch(() => {});
  await api(mA, 'bye').catch(() => {});                          // xong thì xóa hẳn tài khoản thử, không để rác trên máy chủ
  xong();
})();
