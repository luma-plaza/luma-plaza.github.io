#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Vào bàn Card khi hình trang trí còn đang tải: lá bài của mình phải còn nguyên sau khi hình tải xong.
   Hình trang trí bị giữ lại tới khi mình đã có 2 lá, rồi mới thả. Chạy: node tools/thu-mat-bai.js   (CU=1: dựng lại lỗi cũ, bài này phải HỎNG) */
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), http = require('http');
const GOC = path.join(__dirname, '..'), P = 12500 + Math.floor(Math.random() * 200) * 2, nghi = ms => new Promise(r => setTimeout(r, ms));
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp' };
let hong = 0, giu = [], tha = false; const ok = (c, t, x) => { if (!c) hong++; console.log((c ? 'ok   ' : 'HỎNG ') + t + (c ? '' : ' | ' + JSON.stringify(x))); };
const sv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), p = DUONG.join(u);
  const gui = () => { if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } let b = fs.readFileSync(p);
    if (process.env.CU && u.endsWith('poker/game/app.js')) { const s = b.toString(), n = s.replace('if (G.T) { drawTable(); buildTableBacks(); paintAll(); }', 'if (G.T) { buildTable(); paintAll(); }'); if (n === s) throw new Error('không dựng lại được lỗi cũ'); b = Buffer.from(n); }
    r.writeHead(200, { 'content-type': KIEU[p.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(b); };
  if (!tha && /img\/(felt|back|chip)-/.test(u)) giu.push(gui); else gui();
}).listen(P + 1, '127.0.0.1');
(async () => {
  const ch = spawn(CHROME, [...require('./cua-so.js')(), '--mute-audio', '--remote-debugging-port=' + P, '--user-data-dir=' + require('./cua-so.js').dir('lpbai-'), '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  try {
    let t; for (let i = 0; i < 100 && !t; i++) { await nghi(200); try { t = (await (await fetch('http://127.0.0.1:' + P + '/json')).json()).find(x => x.type === 'page'); } catch (e) {} }
    const ws = new WebSocket(t.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { cho.get(d.id)(d.result || {}); cho.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') ok(false, 'trang báo lỗi', (d.params.exceptionDetails.exception || {}).description); };
    const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true }); return r.exceptionDetails ? 'LỖI ' + (r.exceptionDetails.exception || {}).description : r.result && r.result.value; };
    const doi = async (s, ten) => { let v; for (let i = 0; i < 150; i++) { v = await js(s); if (v === true) return true; await nghi(100); } ok(false, 'chờ quá lâu: ' + ten, v); return false; };
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Network.setBlockedURLs', { urls: ['*workers.dev*', '*accounts.google.com*'] });
    await cmd('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('lpPokerTut','2');localStorage.setItem('lpTuoi',JSON.stringify({n:'lon',t:0}));localStorage.setItem('lpGuide','{"off":1}')` });
    await cmd('Page.navigate', { url: `http://127.0.0.1:${P + 1}/poker/index.html` });
    await doi(`!!(window.G&&G.api&&G.api.startSession&&G.api.ART['av-p1'])`, 'trang Card');
    for (let i = 0; i < 60 && !giu.length; i++) await nghi(100); ok(giu.length > 0, 'hình trang trí đang bị giữ lại');
    js(`void G.api.startSession('cash', LP_MODES.CASH[0], LP_MODES.CASH[0].buyMin)`);
    const LA = `document.querySelectorAll('#cards .card[data-seat="0"],#heroCards .card').length`;
    await doi(LA + '>=2', 'mình được chia 2 lá'); const van = await js('G.T.handNo');
    await js(`window.__la=[...document.querySelectorAll('#cards .card')];1`); tha = true; giu.splice(0).forEach(f => f());
    await doi(`!!(G.api.ART['felt-velvet']&&G.api.ART['back-royal'])`, 'hình tải xong'); await nghi(500);
    const s = await js(`({van:G.T.handNo,la:${LA},con:__la.filter(x=>x.isConnected).length,xong:!!G.T.hand.done})`);
    ok(s.van === van && !s.xong, 'vẫn đang ở ván đầu', s); ok(s.la >= 2 && s.con > 0, 'hình tải xong mà lá bài của mình vẫn còn', s);
  } catch (e) { ok(false, e.message); }
  ch.kill(); sv.close(); console.log(hong ? 'HỎNG ' + hong : 'ĐẠT'); setTimeout(() => process.exit(hong ? 1 : 0), 300);
})();
