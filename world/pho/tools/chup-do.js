#!/usr/bin/env node
const DUONG = require('../../../tools/duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Chụp ảnh nhỏ của mọi món trong tiệm thời trang thành pho/img/do.webp (ô 160 px, 8 ô một hàng, thứ tự PhoDo.MON). Thêm hoặc đổi thứ tự món thì chạy lại: node pho/tools/chup-do.js */
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), http = require('http'), GOC = path.join(__dirname, '../..'), nghi = ms => new Promise(r => setTimeout(r, ms));
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync), KIEU = { html: 'text/html', js: 'text/javascript' };
const may = http.createServer((q, r) => { const p = DUONG.join(decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': KIEU[path.extname(p).slice(1)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
may.listen(0, '127.0.0.1', async () => {
  const dir = require('../../tools/cua-so.js').dir('lpdo-'), ch = spawn(CHROME, [...require('../../tools/cua-so.js')(0), '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' }); let ma = 1;
  try {
    let tg; for (let k = 0; k < 60 && !tg; k++) { await nghi(200); try { const c = fs.readFileSync(path.join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0]; tg = (await (await fetch('http://127.0.0.1:' + c + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
    const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r); ws.onmessage = m => { const d = JSON.parse(m.data); if (cho.has(d.id)) { cho.get(d.id)(d.result || d.error); cho.delete(d.id); } };
    const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); }), js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw Error((r.exceptionDetails.exception || {}).description); return r.result.value; };
    await cmd('Page.navigate', { url: 'http://127.0.0.1:' + may.address().port + '/pho/tools/chup-do.html' }); for (let k = 0; k < 80 && !await js('window.SAN||0').catch(() => 0); k++) await nghi(100);
    const u = await js('chup()'), ra = DUONG.join('pho/img/do.webp'); fs.writeFileSync(ra, Buffer.from(u.split(',')[1], 'base64')); console.log('Đã ghi', ra, (fs.statSync(ra).size / 1024).toFixed(0) + ' KB'); ma = 0; ws.close();
  } catch (e) { console.log('HỎNG', e.message); } finally { ch.kill(); may.close(); process.exit(ma); }
});
