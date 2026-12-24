#!/usr/bin/env node
/* Soi Sảnh 3D của LUMA CARD: ba lối vào Hold'em / Sit & Go / Pot, các món trong phòng, Back, sảnh gọn 2D, tốc độ. Không cần mạng (máy chủ giả ở đây).
     node tools/xem-sanh-card.js <thư-mục-ảnh> [en]      ba cỡ điện thoại chạy cùng lúc, khoảng một phút */
const DUONG = require('./duong.js'), { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
const OUT = process.argv[2] || '', EN = process.argv[3] === 'en', I = process.argv[4], CO = [[360, 640], [390, 844], [412, 915]], nghi = ms => new Promise(r => setTimeout(r, ms));
if (OUT) fs.mkdirSync(OUT, { recursive: true });
if (I === undefined) Promise.all(CO.map((_, i) => new Promise(r => spawn(process.execPath, [__filename, OUT, EN ? 'en' : 'vi', String(i)], { stdio: 'inherit' }).on('exit', r)))).then(m => { console.log(m.some(Boolean) ? 'CÓ LỖI' : 'TẤT CẢ ĐẠT'); process.exit(m.some(Boolean) ? 1 : 0); });
else (async () => {
  const [w, h] = CO[+I], ten = w + 'x' + h, CONG = 9861 + +I, KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', m4a: 'audio/mp4', mp3: 'audio/mpeg' };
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
  const ch = spawn(CHROME, [...require('./cua-so.js')(+I), '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--remote-debugging-port=' + CONG, '--user-data-dir=' + require('./cua-so.js').dir('lpsc-'), '--no-first-run', '--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=d3d11', '--enable-unsafe-swiftshader', '--touch-events=enabled', 'about:blank'], { stdio: 'ignore' });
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
    const HS = '#lobby>*:not(#s3Cv)', Y = `!!(window.G&&G.sanh3)`, che = `G.sanh3.che`, nha = `!document.getElementById('pgHome').hidden&&!document.getElementById('lobby').hidden`;
    const t0 = Date.now(); ok('sảnh 3D dựng xong', await doi(Y, 25000)); console.log('       ' + ten + ' dựng ' + (Date.now() - t0) + ' ms, ' + await js(`(()=>{const g=document.createElement('canvas').getContext('webgl2'),e=g.getExtension('WEBGL_debug_renderer_info');return g.getParameter(e.UNMASKED_RENDERER_WEBGL)})()`)); await nghi(700); await man('1-sanh');
    ok('đủ 9 lối, nằm trong màn, nhãn không đè nhau', await js(`(()=>{const r=[...document.querySelectorAll('#s3Tag button')].map(b=>[b.dataset.st,b.querySelector('b').getBoundingClientRect()]),x=[];for(const [k,a] of r)if(a.left<0||a.right>innerWidth||a.top<0||a.bottom>innerHeight)x.push(k+' ngoài màn');for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++){const a=r[i][1],b=r[j][1];if(a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom)x.push(r[i][0]+' đè '+r[j][0]);}return r.length===9&&!x.length?'du':x.join()})()`) === 'du', await js(`[...document.querySelectorAll('#s3Tag button')].map(b=>b.dataset.st+' '+['left','top','right','bottom'].map(k=>Math.round(b.querySelector('b').getBoundingClientRect()[k])))`));
    const cham = async id => { const [x, y] = await js(`(()=>{const r=G.sanh3.o('${id}');return [r.left,r.top]})()`); await cmd('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await nghi(60); await cmd('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
    for (const [id, o, n] of [['holdem', 'rooms', 5], ['sng', 'roomsS', 4], ['pot', 'roomsG', 1]]) {
      await cham(id); ok('chạm ' + id + ': mở đúng danh sách', await doi(`${che}==='${id}'&&document.getElementById('${o}').offsetHeight>60&&document.getElementById('${o}').children.length>=${n}&&['rooms','roomsS','roomsG'].filter(k=>document.getElementById(k).offsetHeight).length===1`), await js(`[${che},['rooms','roomsS','roomsG'].map(k=>[document.getElementById(k).offsetHeight,document.getElementById(k).children.length])]`)); await nghi(900); await man('2-' + id);
      await js('LumaBack.back()'); ok('Back từ ' + id + ' về sảnh', await doi(`!${che}&&${nha}`)); await nghi(850);
    }
    await cham('holdem'); await doi(`${che}==='holdem'`); await bam('#s3Tab [data-c=pot]'); ok('đổi chế độ bằng hàng chữ', await doi(`${che}==='pot'&&document.getElementById('roomsG').offsetHeight>60`)); await bam('.s3Lui'); ok('nút ‹ về sảnh', await doi(`!${che}`)); await nghi(850);
    for (const [id, pg] of [['shop', 'pgShop'], ['rank', 'pgRank'], ['quest', 'pgQuest'], ['mini', 'pgMini']]) { await cham(id); ok('chạm ' + id + ': mở đúng trang', await doi(`!document.getElementById('${pg}').hidden`)); await nghi(350); if (id !== 'mini') await man('3-' + id); await js('LumaBack.back()'); ok('Back từ ' + id + ' về sảnh', await doi(nha + `&&!${che}`)); await nghi(300); }
    await cham('daily'); ok('chạm Điểm danh', await doi(`!document.getElementById('checkin').hidden`)); await js('LumaBack.back()'); await nghi(400);
    await bam('[data-g=frB]'); ok('icon Bạn bè', await doi(`!!document.querySelector('.frPanel')`)); await js('LumaBack.back()'); await nghi(400);
    const c0 = await js('G.api.W().chips'); await cham('ket'); ok('chạm Két chip: nhận chip', await doi(`G.api.W().chips>${c0}`)); await nghi(700); await man('4-ket'); ok('nhãn vẫn đúng chỗ sau khi bay qua lại', await js(`(()=>{const y=k=>document.querySelector('#s3Tag [data-st='+k+']').getBoundingClientRect().top;return y('rank')<y('shop')+40&&y('shop')<y('holdem')&&y('holdem')<y('sng')&&Math.abs(y('sng')-y('pot'))<6&&G.sanh3.o('sng').top<y('sng')+30})()`));
    if (EN) ok('tiếng Anh: không còn câu thiếu', (await js('LpLang.missing()')).length === 0, await js('LpLang.missing()'));
    await bam('#choiNgay'); ok('Chơi ngay vào bàn', await doi(`document.getElementById('lobby').hidden&&!document.getElementById('table').hidden`, 15000)); await nghi(1200);
    const v = await js(`new Promise(r=>{const a=G.sanh3.info().goi;setTimeout(()=>r(a),600)})`); ok('rời bàn về sảnh 3D', await js(`(async()=>{LumaBack.back();return true})()`) && (await nghi(700), await js(`(()=>{const b=[...document.querySelectorAll('.cfm:not(.out) button')].find(b=>/Rời|Leave/i.test(b.textContent));if(b)b.click();return true})()`)) && await doi(nha, 15000), v); await nghi(900); await man('5-ve-sanh');
    console.log('       ' + ten + ' ' + JSON.stringify(await js(`new Promise(r=>{let n=0,t0=performance.now();const f=t=>{n++;t-t0<2000?requestAnimationFrame(f):r(Object.assign(G.sanh3.info(),{khung:Math.round(n/2)}))};requestAnimationFrame(f)})`)));
    await js(`document.getElementById('onLast').hidden=false;document.getElementById('onLast').innerHTML='Bàn đang chơi <b>ABC234</b> · vào lại ›'`); ok('bàn đang chơi dở: thay chỗ nút Chơi ngay', await js(`document.getElementById('onLast').offsetHeight>=44&&!document.getElementById('choiNgay').offsetHeight`)); await man('5b-dang-choi'); await js(`document.getElementById('onLast').hidden=true;G.api.W().chips=0;LP.toast&&0;G.api.saveW();document.getElementById('bailB').hidden=false`); await man('5c-het-chip');
    await js(`localStorage.lpCard2d='1';location.reload()`); ok('sảnh gọn 2D vẫn đủ ba mục', await doi(`!!(window.G&&G.moShop)&&!G.sanh3&&!document.querySelector('#s3Cv')&&['rooms','roomsS','roomsG'].every(k=>document.getElementById(k).offsetHeight>60)`)); await man('6-gon');
  } catch (e) { ok('hỏng giữa chừng', false, e.stack); }
  ch.kill(); sv.close(); await nghi(300); process.exit(hong ? 1 : 0);
})();
