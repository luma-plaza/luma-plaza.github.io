#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Chụp và đo căn hộ Phố LUMA bằng Chrome ẩn. Chạy: node tools/xem-nha.js <thư-mục-ảnh> [bo|can|nhe ...] (mặc định cả ba). HIEN=1 để xem trực tiếp.
   bo: ba bộ món, hai góc, in lệnh vẽ và tam giác, đổi món nhiều lần không được rò hình · can: cận từng món · nhe: mức đồ họa nhẹ */
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), http = require('http');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const OUT = process.argv[2] || '.', PHAN = process.argv.slice(3).length ? process.argv.slice(3) : ['bo', 'can', 'nhe'], GOC = path.join(__dirname, '..'), nghi = ms => new Promise(r => setTimeout(r, ms)); let hong = 0;
const KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css' };
const may = http.createServer((q, r) => { const p = DUONG.join(decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': KIEU[path.extname(p).slice(1)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
const la = (t, ok, x) => { if (!ok) hong++; console.log((ok ? 'đạt  ' : 'HỎNG ') + t + (x === undefined ? '' : ' → ' + x)); };
async function chay(B) {
  const dir = require('./cua-so.js').dir('lpnha-'), ch = spawn(CHROME, [...require('./cua-so.js')(0), '--mute-audio', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', 'about:blank'], { stdio: 'ignore' });
  try {
    let tg; for (let k = 0; k < 60 && !tg; k++) { await nghi(200); try { const c = fs.readFileSync(path.join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0]; tg = (await (await fetch('http://127.0.0.1:' + c + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
    const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
    ws.onmessage = m => { const d = JSON.parse(m.data);
      if (d.method === 'Runtime.exceptionThrown') { const x = d.params.exceptionDetails; la('trang không lỗi', false, (x.exception && x.exception.description || x.text).slice(0, 500)); }
      if (d.method === 'Runtime.consoleAPICalled' && /error|warning/.test(d.params.type)) la('console ' + d.params.type, false, d.params.args.map(a => a.value || a.description).join(' ').slice(0, 500));
      if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error' && !/favicon/.test(d.params.entry.url || '')) la('trang không lỗi', false, d.params.entry.text + ' ' + (d.params.entry.url || ''));
      if (cho.has(d.id)) { cho.get(d.id)(d.result || d.error); cho.delete(d.id); } };
    const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); }), js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw Error(s.slice(0, 90) + ' → ' + (r.exceptionDetails.exception || {}).description); return r.result && r.result.value; };
    const anh = async n => fs.writeFileSync(path.join(OUT, n + '.jpg'), Buffer.from((await cmd('Page.captureScreenshot', { format: 'jpeg', quality: 90 })).data, 'base64'));
    const mo = async q => { await cmd('Page.navigate', { url: B + 'pho/tools/thu-nha.html' + q }); for (let k = 0; k < 150 && !await js('!!window.NHA&&location.search===' + JSON.stringify(q)).catch(() => 0); k++) await nghi(100); if (!await js('!!window.NHA')) throw Error('trang không dựng được cảnh'); };
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Log.enable'); await cmd('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    const chup = async (ten, goc) => { const s = await js(`NHA.nhin('${goc}');NHA.ve(1.3)`); await nghi(80); await anh(ten); return s; };
    if (PHAN.includes('bo')) {
      await mo('?bo=1');
      for (const k of [1, 2, 3]) { await js(`NHA.nha.dat(NHA.boMon(${k - 1}))`); for (const g of ['phong', 'vao', 'trai', 'phai', 'cua']) { const s = await chup('bo' + k + '-' + g, g); if (g === 'phong') { console.log(`      bộ ${k}: ${s.ve} lệnh vẽ, ${s.tg} tam giác, ${s.hinh} hình, ${s.anh} ảnh`); la('bộ ' + k + ' trong trần', s.ve < 45 && s.tg < 60000, s.ve + ' / ' + s.tg); } } }
      const dem = await js(`(()=>{NHA.nhin('phong');NHA.nha.dat(NHA.boMon(0));const a=NHA.ve();for(let i=0;i<12;i++){NHA.nha.dat(NHA.boMon(i%3));NHA.ve()}NHA.nha.dat(NHA.boMon(0));const b=NHA.ve();return [a.hinh,b.hinh,a.tg,b.tg]})()`);
      la('đổi món nhiều lần không rò hình', dem[0] === dem[1] && dem[2] === dem[3], dem.join(' / '));
    }
    if (PHAN.includes('can')) { await mo('?bo=1&goc=sofa'); for (const k of [1, 2, 3]) { await js(`NHA.nha.dat(NHA.boMon(${k - 1}))`); for (const o of ['sofa', 'ban', 'giuong', 'den', 'tham', 'tranh', 'cay', 'goc']) await chup('can-' + o + '-' + k, o); } }
    if (PHAN.includes('nhe')) { await mo('?bo=3&gfx=nhe'); const s = await chup('nhe-bo3', 'phong'); console.log(`      nhẹ, bộ 3: ${s.ve} lệnh vẽ, ${s.tg} tam giác`); la('mức nhẹ trong trần', s.ve < 45 && s.tg < 40000, s.ve + ' / ' + s.tg); }
    ws.close();
  } catch (e) { hong++; console.log('HỎNG', e.message); } finally { ch.kill(); }
}
may.listen(0, '127.0.0.1', async () => { fs.mkdirSync(OUT, { recursive: true }); await chay('http://127.0.0.1:' + may.address().port + '/'); console.log(hong ? hong + ' HỎNG' : 'TẤT CẢ ĐẠT'); process.exit(hong ? 1 : 0); });
