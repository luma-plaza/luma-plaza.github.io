#!/usr/bin/env node
/* Soi các phần đưa lại cho LUMA CARD: Nhiệm vụ (cấp, tuần, thành tích), Shop (tủ đồ, thẻ tên, danh hiệu, nhạc), hồ sơ, thẻ bạn bè. Không cần mạng (máy chủ giả ở đây).
     node tools/xem-card-moi.js <thư-mục-ảnh> [en]      ba cỡ điện thoại chạy cùng lúc, khoảng một phút */
const DUONG = require('./duong.js'), { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
const OUT = process.argv[2] || '', EN = process.argv[3] === 'en', I = process.argv[4], CO = [[360, 640], [390, 844], [412, 915]], nghi = ms => new Promise(r => setTimeout(r, ms));
if (OUT) fs.mkdirSync(OUT, { recursive: true });
if (I === undefined) Promise.all(CO.map((_, i) => new Promise(r => spawn(process.execPath, [__filename, OUT, EN ? 'en' : 'vi', String(i)], { stdio: 'inherit' }).on('exit', r)))).then(m => { console.log(m.some(Boolean) ? 'CÓ LỖI' : 'TẤT CẢ ĐẠT'); process.exit(m.some(Boolean) ? 1 : 0); });
else (async () => {
  const [w, h] = CO[+I], ten = w + 'x' + h, CONG = 9881 + (+process.env.LECH || 0) + +I, KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', m4a: 'audio/mp4', mp3: 'audio/mpeg' };
  const gui = [], BAN = () => ({ ok: true, code: 'AAAA2222', name: 'Sep', nk: gui.some(b => b.a === 'addset' && !b.on), reqIn: [], reqOut: [], inv: [], chan: [{ code: 'CCCC4444', name: 'Người Cũ', av: 'p3' }],
    friends: gui.some(b => b.a === 'remove') ? [] : [{ code: 'BBBB3333', name: 'Minh Anh', av: 'linh', rk: 3, lv: 1, fr: 'frame-crown', cd: 'card-theatre', tt: 'title-bluff', on: true, since: Date.now() - 9e9, room: { code: 'ABC234', mode: 'cash', rn: 'Phòng Bạc' }, g: 'poker' }, { code: 'DDDD5555', name: 'Tuấn', av: 'p2', rk: 15, lv: 1, on: false, seen: Date.now() - 7.3e6, since: Date.now() - 9e8 }] });
  const sv = require('http').createServer(async (q, r) => {
    const p0 = decodeURIComponent(q.url.split('?')[0]);
    if (p0 === '/p') { let b = ''; for await (const x of q) b += x; b = JSON.parse(b || '{}'); gui.push(b); r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end(JSON.stringify(b.a === 'inbox' ? {} : BAN())); }
    if (/^\/(cau|rank|loi)$/.test(p0)) { r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end('{}'); }
    const p = DUONG.tep(p0, 'card'); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': KIEU[p.split('.').pop()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(p).pipe(r);
  });
  await new Promise(r => sv.listen(0, '127.0.0.1', r)); const WEB = 'http://127.0.0.1:' + sv.address().port;
  const ch = spawn(CHROME, [...require('./cua-so.js')(+I), '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--remote-debugging-port=' + CONG, '--user-data-dir=' + require('./cua-so.js').dir('lpcm-'), '--no-first-run', '--touch-events=enabled', 'about:blank'], { stdio: 'ignore' });
  let hong = 0; const ok = (t, c, x) => { if (!c) hong++; console.log((c ? 'đạt   ' : 'HỎNG  ') + ten + ' ' + t + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); };
  setTimeout(() => { console.log('HỎNG  ' + ten + ' quá 150 giây'); ch.kill(); process.exit(1); }, 150000).unref();
  let t; for (let k = 0; k < 80 && !t; k++) { await nghi(200); try { t = (await (await fetch('http://127.0.0.1:' + CONG + '/json')).json()).find(x => x.type === 'page'); } catch (e) {} }
  const ws = new WebSocket(t.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
  ws.onmessage = e => { const d = JSON.parse(e.data); if (cho.has(d.id)) { cho.get(d.id)(d.result || {}); cho.delete(d.id); } if (d.method === 'Runtime.exceptionThrown') ok('lỗi trang', false, ((d.params.exceptionDetails.exception || {}).description || d.params.exceptionDetails.text).slice(0, 300)); if (d.method === 'Network.responseReceived' && d.params.response.status === 404) ok('thiếu tệp', false, d.params.response.url); };
  const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true, userGesture: true }); return r.exceptionDetails ? 'LỖI ' + ((r.exceptionDetails.exception || {}).description || '') : r.result && r.result.value; };
  const doi = async (s, ms = 9000) => { let v; for (const t0 = Date.now(); Date.now() - t0 < ms;) { v = await js(s); if (v && !String(v).startsWith('LỖI')) return v; await nghi(120); } return false; };
  const bam = s => js(`(()=>{const e=document.querySelector(${JSON.stringify(s)});if(!e)return false;e.click();return true})()`);
  const CAM = /Plaza|LUMA World/i, AUDIT = fs.readFileSync(path.join(__dirname, 'audit-ui.js'), 'utf8');
  const man = async (n, che) => {
    await nghi(500); if (OUT) { const r = await cmd('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, n + '-' + ten + '.png'), Buffer.from(r.data, 'base64')); }
    const chu = String(await js('document.body.innerText')), m = chu.match(CAM); ok(n + ': không nhắc World', !m, m && chu.slice(Math.max(0, m.index - 40), m.index + 40));
    if (che) await js(`document.querySelectorAll(${JSON.stringify(che)}).forEach(e=>e.style.visibility='hidden')`);
    const r = JSON.stringify(await js(`(async()=>eval(${JSON.stringify(AUDIT)}))()`)); ok(n + ': soi giao diện', /KHÔNG THẤY LỖI/.test(r), r && r.slice(0, 900));
    if (che) await js(`document.querySelectorAll(${JSON.stringify(che)}).forEach(e=>e.style.visibility='')`);
  };
  await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Network.setBlockedURLs', { urls: ['*workers.dev*', '*accounts.google.com*'] });
  await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true }); await cmd('Emulation.setTouchEmulationEnabled', { enabled: true });
  const E = require('../chung/core/economy.js'), s0 = E.fresh(), hn = new Date().toLocaleDateString('sv-SE'); s0.chips = 9e6; s0.days = 21; s0.login = { day: hn, streak: 3 }; Object.assign(s0.stats, { hand: 412, win: 96, sd: 40, bluff: 3, allin: 12, sng: 6, coach: 8, throw: 22 }); s0.owned = { 'frame-gold': 1, 'card-garden': 1, 'felt-moss': 1, 'av-s3': 1 }; s0.eq = Object.assign({}, E.DEFAULT, { frame: 'frame-gold', card: 'card-garden' }); s0.side.prog['a-bluff'] = 3;
  const NAP = { lpTuoi: '{"n":"lon","t":0}', lpPokerTut: '1', lpName: 'Sep Duy', lpWallet: E.pack(s0), lpMe: JSON.stringify({ c: 'AAAA2222', k: 'x'.repeat(48) }), lpPrefs: JSON.stringify(Object.assign({ music: true, sfx: false }, EN ? { lang: 'en' } : {})) };
  await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `(()=>{let m;Object.defineProperty(window,'LumaMay',{configurable:true,get:()=>m,set:v=>{v.that=v.api=${JSON.stringify(WEB)};m=v}});if(!localStorage.daNap){localStorage.daNap=1;Object.assign(localStorage,${JSON.stringify(NAP)})}})()` });
  try {
    await cmd('Page.navigate', { url: WEB + '/index.html?srv=' + encodeURIComponent(WEB) }); ok('mở được', await doi(`!!(window.G&&G.moShop&&!document.getElementById('lobby').hidden&&document.body.classList.contains('skinned'))`)); await nghi(1500);
    ok('danh hiệu mở bằng thành tích đã có trong ví', await doi(`G.api.W().owned['title-bluff']===1&&G.api.W().owned['title-regular']===1`));
    await js(`G.api.W().stats.win+=60;G.api.saveW()`); await bam('#ltabs [data-pg=Quest]'); await man('1-nhiem-vu'); await js(`document.getElementById('pgQuest').scrollTop=9999;document.getElementById('nvBox').scrollTop=9999`); await man('2-nhiem-vu-duoi');
    await bam('[data-nt=tich]'); await man('3-thanh-tich'); const c0 = await js('G.api.W().chips'), n0 = await js('G.nvReady()'); ok('nhận tất cả: thành tích, quà cấp', n0 > 3 && await bam('#nvAll') && await js('G.api.W().chips') > c0 && await js('G.nvReady()') === 0, [c0, n0]);
    await bam('#ltabs [data-pg=Shop]'); await nghi(300);
    for (const k of ['tu', 'card', 'title', 'music', 'bundle', 'frame']) { ok('mục ' + k + ' có món', await js(`document.querySelector('#shTabs [data-c=${k}]').click();document.querySelectorAll('#shopList .shi').length`) > 0); await man('4-shop-' + k); }
    ok('không bày đồ của game World', await js(`['card','title','music'].every(k=>{document.querySelector('#shTabs [data-c='+k+']').click();return !['card-a-reef','card-a-blocks','card-a-swim','title-diver','title-candy','nhac-blocks','nhac-bonbon'].some(i=>document.querySelector('#shopList [data-id='+i+']'))})`));
    const mo = async (k, i, n) => { await js(`document.querySelector('#shTabs [data-c=${k}]').click()`); await bam(`#shopList [data-id="${i}"]`); if (n) await man(n, '#lobby>*:not(#shDet)'); };
    await mo('card', 'card-palace', '5-mon-the'); const c1 = await js('G.api.W().chips'); await bam('#shBuy'); ok('mua thẻ tên bằng Chip và đeo luôn', await doi(`G.api.W().eq.card==='card-palace'`) && await js('G.api.W().chips') < c1); await nghi(3000); await js(`(document.querySelector('.lrw')||{click(){}}).click();G.closeDet()`); await nghi(500);
    await mo('title', 'title-bluff', '6-mon-danh-hieu'); await bam('#shEq'); ok('đeo danh hiệu', await js(`LumaDeo.cua().tt`) === 'title-bluff'); await js('G.closeDet()');
    await mo('title', 'title-top', '7-mon-khoa'); ok('món khóa: nói cách mở, không có nút mua', await js(`/0\\/19|\\d+\\/19/.test(document.getElementById('shDet').innerText)&&!document.getElementById('shBuy')`)); await js('G.closeDet()');
    await mo('music', 'nhac-trang', '8-mon-nhac'); await js('LP.ac()'); await bam('#shNghe'); ok('nghe thử đúng bài', await doi(`/bgm-trang/.test((LP.music.el||{}).src||'')`), await js(`[LP.music.on,LP.music.mood,(LP.music.el||{}).src]`)); await js('G.closeDet()'); ok('đóng bảng: về bài cũ', await doi(`/bgm-card/.test((LP.music.el||{}).src||'')`));
    await mo('music', 'nhac-davu'); await bam('#shBuy'); ok('mua đĩa: sảnh đổi nhạc', await doi(`G.api.W().eq.music==='nhac-davu'&&/bgm-davu/.test((LP.music.el||{}).src||'')`)); await nghi(3000); await js(`(document.querySelector('.lrw')||{click(){}}).click();G.closeDet()`); await nghi(400);
    await js(`G.openProf('me')`); await man('9-ho-so', '#lobby>*:not(#prof)'); await js(`G.openProf('ach')`); await man('10-ho-so-thanh-tich', '#lobby>*:not(#prof)'); await js(`G.openProf('me')`); await bam('#pTu'); ok('hồ sơ dẫn vào Tủ đồ', await js(`document.getElementById('prof').hidden&&document.querySelector('#shTabs .on').dataset.c==='tu'`));
    await bam('#ltabs [data-pg=Home]'); await js(`G.openMeEdit()`); ok('sửa hồ sơ: có ảnh đã mua', await js(`!!document.querySelector('.meT[data-a=s3]')`)); await man('11-sua-ho-so', '#lobby'); await bam('#meCancel');
    await bam('#frB'); ok('bạn bè hiện danh sách', await doi(`document.querySelectorAll('.frPanel .frRow').length===3`)); await man('12-ban-be', '#lobby>*:not(.panel)'); await js(`document.getElementById('frList').scrollTop=9999`); await man('13-ban-be-duoi', '#lobby>*:not(.panel)');
    await js(`document.querySelector('.frRow[data-c=BBBB3333] p').click()`); ok('chạm vào bạn: thẻ chi tiết', await doi(`!!document.querySelector('.frThe')`)); await man('14-the-ban', '#lobby>*:not(.panel)');
    await js('LumaBack.back()'); await nghi(400); ok('Back: từ thẻ bạn về danh sách', await js(`!document.querySelector('.frThe')&&!!document.querySelector('.frPanel .frRow')`)); await js('LumaBack.back()'); await nghi(400); ok('Back nữa: đóng bảng', await js(`!document.querySelector('.frPanel')`));
    if (EN) ok('tiếng Anh: không còn câu thiếu', (await js('LpLang.missing()')).length === 0, await js('LpLang.missing()'));
  } catch (e) { ok('hỏng giữa chừng', false, e.stack); }
  ch.kill(); sv.close(); await nghi(300); process.exit(hong ? 1 : 0);
})();
