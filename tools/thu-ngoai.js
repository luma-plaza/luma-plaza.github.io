#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Thử lời nhắc mở bằng Chrome/Safari (kit/ngoai.js) và thẻ xem trước link, bằng Chrome ẩn giả làm trình duyệt trong Zalo/Facebook.
   Chạy: node tools/thu-ngoai.js <thư-mục-ảnh> [rộngxcao] [vi|en] [lệch-cổng]  (~60 giây) */
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), http = require('http'), cs = require('./cua-so.js');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
const ANH = process.argv[2] || '.', CO = process.argv[3] || '390x844', [W, H] = CO.split('x').map(Number), NG = process.argv[4] || 'vi', P = 11700 + (+process.argv[5] || 0) * 10, GOC = path.join(__dirname, '..'), nghi = ms => new Promise(r => setTimeout(r, ms));
const KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml' };
const sv = http.createServer((q, r) => { let p = DUONG.join(decodeURIComponent(q.url.split('?')[0])); if (p.endsWith(path.sep)) p += 'index.html'; if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': KIEU[path.extname(p).slice(1)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(P + 5);
let hong = 0; const ok = (t, b, x) => { if (!b) hong++; console.log((b ? 'đạt   ' : 'HỎNG  ') + t + (b || x === undefined ? '' : ' → ' + JSON.stringify(x).slice(0, 500))); };
const AND = 'Mozilla/5.0 (Linux; Android 14; SM-A546E; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/140.0.0.0 Mobile Safari/537.36', IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148';
const ZALO = AND + ' Zalo android/24120', FB = IOS + ' [FBAN/FBIOS;FBAV/490.0]', THUONG = AND.replace('; wv', '').replace('Version/4.0 ', '');
(async () => {
  for (const f of ['index', 'sanh3d/index', 'poker/index', 'blocks/index', 'bonbon/index', 'fish/index', 'swim/index', 'cai-dat']) {
    const s = fs.readFileSync(DUONG.join(f + '.html'), 'utf8'), m = (s.match(/og:image" content="https:\/\/luma-plaza\.github\.io\/([^"?]+)/) || [])[1]; ok('thẻ xem trước: ' + f, /og:title/.test(s) && m && fs.existsSync(DUONG.join(m)));
  }
  const ch = spawn(CHROME, [...cs(), '--remote-debugging-port=' + P, '--user-data-dir=' + cs.dir('lpngoai-'), '--no-first-run', '--enable-unsafe-swiftshader', 'about:blank'], { stdio: 'ignore' });
  let tg; for (let i = 0; i < 100 && !tg; i++) { await nghi(200); try { tg = (await (await fetch('http://127.0.0.1:' + P + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
  const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => { ws.onopen = r; }); const di = [];
  ws.onmessage = m => { const x = JSON.parse(m.data); if (x.id) { cho.get(x.id)(x.result || { exceptionDetails: x.error }); cho.delete(x.id); } if (x.method === 'Runtime.exceptionThrown') ok('lỗi trang', false, x.params.exceptionDetails); if (x.method === 'Page.frameRequestedNavigation' || x.method === 'Page.frameScheduledNavigation') di.push(x.params.url); };
  const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true, userGesture: true }); return r.exceptionDetails ? 'LỖI ' + JSON.stringify(r.exceptionDetails) : r.result.value; };
  const doi = async (s, ms = 9000) => { let v; for (const t = Date.now(); Date.now() - t < ms;) { v = await js(s); if (v && !String(v).startsWith('LỖI')) return v; await nghi(120); } return false; };
  const anh = async n => { const r = await cmd('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(ANH, `ngoai-${CO}-${NG}-${n}.png`), Buffer.from(r.data, 'base64')); };
  const cham = async s => { const p = await js(`(e=>{const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return e.contains(document.elementFromPoint(x,y))?[x,y]:null})(document.querySelector('${s}'))`); if (!Array.isArray(p)) return ok('chạm được ' + s, false, p); for (const type of ['mousePressed', 'mouseReleased']) await cmd('Input.dispatchMouseEvent', { type, x: p[0], y: p[1], button: 'left', clickCount: 1 }); };
  await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: true });
  const O = 'http://127.0.0.1:' + (P + 5);
  const mo = async (ua, duong, truoc = '') => { await cmd('Emulation.setUserAgentOverride', { userAgent: ua, platform: /iPhone/.test(ua) ? 'iPhone' : 'Linux armv8l' }); await cmd('Page.navigate', { url: O + '/privacy.html' }); await doi(`location.pathname==='/privacy.html'&&document.readyState==='complete'`); await js(`localStorage.clear();sessionStorage.clear();localStorage.lpPrefs='{"lang":"${NG}"}';${truoc}`); await cmd('Page.navigate', { url: O + duong }); };
  const HOP = `!!document.querySelector('.cfm:not(.out)')`, chu = () => js(`document.querySelector('.cfm').innerText`), D3 = `location.pathname.indexOf('/sanh3d/')===0`;
  const soi = async t => { await nghi(500); const r = await js(fs.readFileSync(path.join(__dirname, 'audit-ui.js'), 'utf8')), c = typeof r === 'string' ? r : JSON.stringify(r); ok('soi bố cục: ' + t, /KHÔNG THẤY LỖI/.test(c), c); };

  await mo(ZALO, '/index.html'); ok('Zalo, người mới: vào Sảnh 3D thì thấy lời nhắc', await doi(D3 + '&&' + HOP, 15000));
  let c = await chu(); ok('ghi đúng Zalo và Chrome', /Zalo/.test(c) && /Chrome/i.test(c) && !/\{0\}/.test(c), c); if (NG === 'en') ok('đủ tiếng Anh', !/[ạảấầẩậắằặẹẻếềểệịọỏốồổộớờởợụủứừửựỳỵỷỹđ]/i.test(c), c);
  await nghi(400); await anh('zalo'); await soi('Zalo');
  await js(`LumaGuide&&0`); await nghi(9000); ok('hướng dẫn chờ, không chồng lên lời nhắc', await js(HOP + `&&!document.querySelector('.lgT')`));
  await cham('.cfmNo'); ok('Chơi ở đây: hộp đóng, nhớ đã hỏi', await doi(`!document.querySelector('.cfm')&&localStorage.lpNgoai==='1'`));
  ok('rồi hướng dẫn người mới mới chạy', await doi(`!!document.querySelector('.lgT')`, 30000));
  await cmd('Page.reload'); await nghi(3000); ok('tải lại: không hỏi nữa', !await js(HOP));
  await mo(ZALO, '/index.html'); await doi(D3 + '&&' + HOP, 15000); await nghi(400); di.length = 0; await js(`navigator.clipboard.writeText=x=>{window._c=x;return Promise.resolve()}`); await cham('.cfmOk');
  ok('nút Chrome gọi đúng địa chỉ', await doi('window._c', 6000) && di.some(u => /^intent:\/\/127\.0\.0\.1:\d+\/#Intent;scheme=https;package=com\.android\.chrome;end$/.test(u)), di); ok('không nhảy được thì chép link', await js('window._c') === O + '/', await js('window._c')); await anh('chep');
  await mo(FB, '/index.html?lobby=2d'); ok('Facebook iPhone, Sảnh 2D: có lời nhắc', await doi(HOP, 15000)); c = await chu(); ok('ghi đúng Facebook và Safari', /Facebook/.test(c) && /Safari/i.test(c), c); await nghi(400); await anh('fb'); await soi('Facebook');
  await js(`navigator.clipboard.writeText=x=>{window._c=x;return Promise.resolve()}`); await cham('.cfmOk'); ok('iPhone: chép link sảnh', await doi('window._c', 3000) === O + '/');
  await mo(ZALO, '/index.html', `localStorage.lpSharedWallet='{"gold":500,"chips":20000}';`); await doi(D3, 9000); await nghi(3500); ok('đã có ví ở đây: không hỏi', !await js(HOP));
  await mo(THUONG, '/index.html'); await doi(D3, 9000); await nghi(3500); ok('Chrome thường: không hỏi', !await js(HOP));
  await cmd('Browser.close'); ch.kill(); sv.close(); console.log(hong ? hong + ' MỤC HỎNG' : 'ĐẠT HẾT'); process.exit(hong ? 1 : 0);
})();
