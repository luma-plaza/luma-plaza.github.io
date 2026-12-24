const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
// Đứng yên ở Sảnh 3D 40 giây, không được tự nhảy sang Sảnh 2D. Hai lối vào chạy cùng lúc: mở thẳng, và từ game quay về.
// Chạy: node tools/thu-dung-sanh.js        (khoảng 1 phút)
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const GOC = path.join(__dirname, '..'), P = 9940, nghi = ms => new Promise(r => setTimeout(r, ms)), CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
const KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', woff2: 'font/woff2', glb: 'model/gltf-binary', m4a: 'audio/mp4' };
const sv = http.createServer((q, r) => { const p = DUONG.join(decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': KIEU[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(P, '127.0.0.1');
async function thu(ten, cong, tuGame) {
  const ch = spawn(CHROME, [...require('./cua-so.js')(), '--mute-audio', '--remote-debugging-port=' + cong, '--user-data-dir=' + fs.mkdtempSync(path.join(os.tmpdir(), 'lpdung-')), '--no-first-run', '--enable-unsafe-swiftshader', '--window-size=390,844', 'about:blank'], { stdio: 'ignore' });
  try {
    let t; for (let i = 0; i < 80 && !t; i++) { await nghi(250); try { t = (await (await fetch(`http://127.0.0.1:${cong}/json`)).json()).find(x => x.type === 'page'); } catch (e) {} }
    const w = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => w.onopen = r); let n = 0; const q = {}; w.onmessage = e => { const m = JSON.parse(e.data); if (q[m.id]) q[m.id](m.result || {}); };
    const cmd = (method, params = {}) => new Promise(r => { q[++n] = r; w.send(JSON.stringify({ id: n, method, params })); }), js = async x => { const r = await cmd('Runtime.evaluate', { expression: x, returnByValue: true }); return r.result && r.result.value; };
    const doi = async (x, ms) => { for (const h = Date.now() + ms; Date.now() < h; await nghi(300)) if (await js(x)) return true; return false; };
    await cmd('Page.enable'); const U = `http://127.0.0.1:${P}/`, SAN = `location.pathname.includes('sanh3d')&&performance.getEntriesByName('s3-xong').length>0`;
    if (tuGame) { await cmd('Page.navigate', { url: U + 'blocks/index.html' }); await doi(`location.pathname.includes('blocks')&&!!window.LumaScene&&document.readyState==='complete'`, 15000); await nghi(1500); await js(`LumaScene.go('../sanh3d/index.html');1`); }
    else await cmd('Page.navigate', { url: U + 'sanh3d/index.html' });
    if (!await doi(SAN, 30000)) throw new Error('sảnh 3D không mở: ' + await js('location.pathname'));
    for (let s = 0; s < 40; s++) { await nghi(1000); const o = await js('location.pathname'); if (o && !o.includes('sanh3d')) { console.log(`HỎNG  ${ten}: sau ${s + 1} giây tự nhảy sang ${o} ${await js('location.search')}`); return false; } }
    console.log(`đạt   ${ten}: 40 giây vẫn ở sảnh 3D`); return true;
  } catch (e) { console.log(`HỎNG  ${ten}: ${e.message}`); return false; } finally { ch.kill(); }
}
Promise.all([thu('mở thẳng', P + 1, false), thu('từ game quay về', P + 2, true)]).then(k => { sv.close(); const ok = k.every(Boolean); console.log(ok ? 'ĐẠT' : 'HỎNG'); process.exit(ok ? 0 : 1); });
