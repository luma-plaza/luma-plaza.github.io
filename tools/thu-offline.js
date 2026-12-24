const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
// Thử kho lưu ngoại tuyến: vào Plaza, sang Card, lên bản mới từng bên, rồi tắt máy chủ và mở lại cả hai.
// Chạy: node tools/thu-offline.js        (OLD=1: dùng sw.js của commit HEAD, để so với bản trước khi sửa; TU=<commit>: người chơi đang ở sw.js của commit đó rồi mới lên bản này)
const { spawn, execSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const root = path.join(__dirname, '..'), P = +process.env.PORT || 8797, D = P + 700, U = 'http://127.0.0.1:' + P + '/', z = ms => new Promise(r => setTimeout(r, ms));
const MIME = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', woff2: 'font/woff2', m4a: 'audio/mp4', mp3: 'audio/mpeg' };
const len = {}; let bad = 0; const ok = (n, c, x) => { if (!c) bad++; console.log(c ? 'đạt  ' : 'HỎNG ', n, x === undefined ? '' : '→ ' + x); };
const sw = f => { let s = process.env.TU && !len[f] ? execSync('git show ' + process.env.TU + ':' + f, { cwd: root }).toString() : process.env.OLD ? execSync('git show HEAD:' + f, { cwd: root }).toString() : fs.readFileSync(DUONG.join(f), 'utf8'); return len[f] ? s.replace(/(BAN\s*=\s*'[a-z]+-v)\d+/, '$1' + len[f]) : s; };
const srv = http.createServer((q, r) => {
  let f = decodeURIComponent(q.url.split('?')[0]).slice(1); if (!f || f.endsWith('/')) f += 'index.html';
  try { const b = /^(poker\/)?sw\.js$/.test(f) ? sw(f) : fs.readFileSync(DUONG.join(f)); r.writeHead(200, { 'Content-Type': MIME[f.split('.').pop()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); r.end(b); } catch { r.writeHead(404); r.end(); }
});
(async () => {
  await new Promise(r => srv.listen(P, '127.0.0.1', r));
  const exe = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
  const ch = spawn(exe, [...require('./cua-so.js')(), '--remote-debugging-port=' + D, '--window-size=390,844', '--user-data-dir=' + require('./cua-so.js').dir('lpoff'), 'about:blank']);
  try {
    let t; for (let i = 0; i < 60 && !t; i++) { await z(300); try { t = (await (await fetch('http://127.0.0.1:' + D + '/json')).json()).find(x => x.type === 'page'); } catch {} }
    const w = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => w.onopen = r);
    let n = 0, off = false; const q = {}, ten = {}, thieu = new Set(); w.onmessage = e => { const m = JSON.parse(e.data); if (q[m.id]) q[m.id](m.result || {}); if (m.method === 'Network.requestWillBeSent') ten[m.params.requestId] = m.params.request.url; if (off && m.method === 'Network.loadingFailed' && (ten[m.params.requestId] || '').startsWith(U)) thieu.add(ten[m.params.requestId].slice(U.length)); };
    const s = (m, p = {}) => new Promise(r => { q[++n] = r; w.send(JSON.stringify({ id: n, method: m, params: p })); });
    const js = async x => { const r = await s('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); return r.result && r.result.value; };
    const go = async u => { await s('Page.navigate', { url: U + u }); await z(1500); };
    const kho = () => js("caches.keys().then(async ks=>Object.fromEntries(await Promise.all(ks.map(async k=>[k,(await (await caches.open(k)).keys()).length]))))").then(x => x || {});
    const cho = async f => { let k; for (let i = 0; i < 50; i++) { k = await kho(); if (f(k)) { await z(700); return kho(); } await z(400); } return k; };
    const co = (k, p) => Object.keys(k).some(x => x.startsWith(p) && k[x] > 20);
    await s('Page.enable'); await s('Network.enable');
    await go('index.html?embed=1'); await js("navigator.serviceWorker.register('/sw.js').then(()=>1)");   // chạy tại máy thì plaza.js cố ý không cài, nên cài hộ
    let k = await cho(k => co(k, 'lpz-v')); ok('Plaza lưu kho', co(k, 'lpz-v'), JSON.stringify(k));
    await go('poker/index.html'); k = await cho(k => co(k, 'lp-v')); ok('vào Card: còn đủ hai kho', co(k, 'lpz-v') && co(k, 'lp-v'), JSON.stringify(k));
    const up = "navigator.serviceWorker.getRegistrations().then(r=>Promise.all(r.map(x=>x.update()))).then(()=>1)";
    len['sw.js'] = 9001; await js(up); k = await cho(k => k['lpz-v9001'] > 20 && Object.keys(k).filter(x => x.startsWith('lpz-v')).length === 1); ok('Plaza lên bản: dọn bản cũ của mình, giữ kho Card', Object.keys(k).length === 2 && k['lpz-v9001'] > 20 && co(k, 'lp-v'), JSON.stringify(k));
    len['poker/sw.js'] = 9002; await js(up); k = await cho(k => k['lp-v9002'] > 20 && Object.keys(k).filter(x => x.startsWith('lp-v')).length === 1); ok('Card lên bản: dọn bản cũ của mình, giữ kho Plaza', Object.keys(k).length === 2 && k['lp-v9002'] > 20 && co(k, 'lpz-v'), JSON.stringify(k));
    // kho cũ lỡ sót lại thì lần mở trang sau phải dọn; kho số lớn hơn (bản mới đang cài) phải còn
    await js("Promise.all(['lpz-v1','lp-v1','lpz-v99999'].map(k=>caches.open(k))).then(()=>1)"); await go('index.html?embed=1'); await go('poker/index.html'); await z(700); k = await kho(); ok('mở trang dọn kho cũ hơn, chừa kho mới hơn', !('lpz-v1' in k) && !('lp-v1' in k) && 'lpz-v99999' in k && Object.keys(k).length === 3, JSON.stringify(k)); await js("caches.delete('lpz-v99999').then(()=>1)");
    srv.close(); srv.closeAllConnections(); try { await fetch(U); } catch { off = true; } ok('đã ngắt máy chủ', off);
    await go('index.html?embed=1'); await z(2500); let r = await js("(document.getElementById('lpVer')||{}).textContent+' | '+typeof LumaDM"); ok('mất mạng: mở được Plaza', /^v0/.test(r) && /object/.test(r), r);
    await go('pho/index.html?nhe'); for (let i = 0; i < 40 && !(await js('!!window.PHO')); i++) await z(400); r = await js("typeof window.PHO+' | '+(typeof THREE)"); ok('mất mạng: mở được Phố', /^object/.test(r), r);
    await go('poker/index.html'); await z(2500); r = await js("(document.querySelector('.verS')||{}).textContent+''"); ok('mất mạng: mở được Card', /Phiên bản|Version/.test(r), r);
    const ma = [...thieu].filter(x => /\.(m?js|css|html)(\?|$)/.test(x)); ok('mất mạng: đủ mọi tệp mã', !ma.length, ma.join(', ') || (thieu.size + ' hình, tiếng chưa dùng tới nên chưa lưu'));
    w.close();
  } catch (e) { ok('chạy bài thử', false, e.stack); }
  ch.kill(); console.log(bad ? bad + ' HỎNG' : 'TẤT CẢ ĐẠT'); process.exit(bad ? 1 : 0);
})();
