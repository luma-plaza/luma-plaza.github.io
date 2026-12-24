#!/usr/bin/env node
/* Thử chuyển dữ liệu từ địa chỉ cũ sang địa chỉ mới bằng Chrome ẩn: trang cũ (cu/) và hai trang mới ở ba cổng = ba bộ nhớ riêng.
   Chạy: node tools/thu-chuyen-nha.js. Địa chỉ mới thật được đổi sang máy chủ thử trên máy ngay trước khi bấm. */
const { spawn, execFileSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(fs.existsSync), nghi = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const goi = fs.mkdtempSync(path.join(os.tmpdir(), 'lpchuyen-')), dir = require('./cua-so.js').dir('lpchuyen-'), may = [], dc = {};
  const KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', webp: 'image/webp', png: 'image/png', woff2: 'font/woff2' };
  for (const k of ['cu', 'world', 'card']) {
    const goc = path.join(goi, k); execFileSync(process.execPath, [path.join(__dirname, 'dong-goi.js'), k, goc], { stdio: 'ignore' });
    const sv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; fs.readFile(path.join(goc, u), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': KIEU[u.split('.').pop()] || 'application/octet-stream' }); r.end(b); }); });
    await new Promise(ok => sv.listen(0, '127.0.0.1', ok)); may.push(sv); dc[k] = 'http://127.0.0.1:' + sv.address().port + '/';
  }
  const CDP = 9600 + (process.pid % 300);
  const ch = spawn(CHROME, [...require('./cua-so.js')(), '--mute-audio', '--remote-debugging-port=' + CDP, '--user-data-dir=' + dir, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  let hong = 0;
  const ok = (ten, dk, them) => { if (!dk) hong++; console.log(dk ? 'đạt ' : 'HỎNG', ten, dk ? '' : JSON.stringify(them)); };
  try {
    let tg; for (let i = 0; i < 50 && !tg; i++) { await nghi(200); try { tg = (await (await fetch('http://127.0.0.1:' + CDP + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
    const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0, hoi = [], dongY = true;
    await new Promise(r => ws.onopen = r);
    const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    ws.onmessage = m => { const d = JSON.parse(m.data);
      if (d.method === 'Page.javascriptDialogOpening') { hoi.push(d.params.message); cmd('Page.handleJavaScriptDialog', { accept: dongY }); }
      if (cho.has(d.id)) { cho.get(d.id)(d.result); cho.delete(d.id); } };
    const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true }); return r.result && r.result.value; };
    const mo = async u => { await cmd('Page.navigate', { url: 'about:blank' }); await cmd('Page.navigate', { url: u }); await nghi(2500); };
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Network.setBlockedURLs', { urls: ['*workers.dev*', '*accounts.google.com*', '*pages.dev*'] });

    const VI = JSON.stringify({ chips: 123456, gold: 789, updatedAt: 1, source: 'thu' });
    const CU = { lpSharedWallet: VI, lpFishState: '{"ca":"Cá Koi ✨"}', lpMe: '{"code":"ABC234"}', lpAcct: 'BI-MAT-1', lpPlazaAcct: 'BI-MAT-2', khac: 'x' };
    const dat = o => js(`localStorage.clear();${Object.entries(o).map(([k, v]) => `localStorage.setItem(${JSON.stringify(k)},${JSON.stringify(v)})`).join(';')};1`);
    const doc = () => js(`Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)]))`);

    await mo(dc.cu); await dat(CU);
    const link = await js(`LumaChuyen.link('world')`), du = link.split('#chuyen=')[1];
    ok('trang cũ tạo link sang World, dữ liệu nằm sau dấu #', link.startsWith('https://playlumaworld.pages.dev/#chuyen=') && !!du, link.slice(0, 80));
    const goi1 = await js(`LumaChuyen.giai(${JSON.stringify(du)})`);
    ok('không mang khóa đăng nhập và khóa lạ', goi1 && !goi1.lpAcct && !goi1.lpPlazaAcct && !goi1.khac && goi1.lpSharedWallet === VI, goi1);
    ok('trang cũ ở /poker/ dẫn sang Card, trang gốc không dẫn sang Card', (await mo(dc.cu + 'poker/index.html'), await js(`LumaChuyen.link('card').startsWith('https://playlumacard.pages.dev/')&&document.getElementById('mang').href.includes('playlumacard')`)) && (await mo(dc.cu), !(await js(`document.body.innerHTML.includes('playlumacard')`))));

    hoi = []; await mo(dc.world + 'index.html?2d=1#chuyen=' + du);
    let m = await doc();
    ok('World mới: hỏi một lần, ví và cá và danh tính bạn bè sang đủ', hoi.length === 1 && JSON.parse(m.lpSharedWallet).chips === 123456 && JSON.parse(m.lpSharedWallet).gold === 789 && m.lpFishState === CU.lpFishState && m.lpMe === CU.lpMe && !m.lpAcct, { hoi, m: Object.keys(m) });
    ok('phần # bị xóa khỏi thanh địa chỉ', !(await js('location.hash')), await js('location.href'));

    await dat({ lpSharedWallet: JSON.stringify({ chips: 5, gold: 6 }), lpQuests: '{}' }); hoi = []; dongY = false; await mo(dc.world + 'index.html?2d=1#chuyen=' + du); m = await doc();
    ok('đã có dữ liệu mà bấm Hủy: giữ nguyên', hoi.length === 1 && /đã có dữ liệu/.test(hoi[0]) && JSON.parse(m.lpSharedWallet).gold === 6 && !m.lpFishState, { hoi, v: m.lpSharedWallet });
    dongY = true; await mo(dc.world + 'index.html?2d=1#chuyen=' + du); m = await doc();
    ok('đồng ý thay: nhận dữ liệu cũ và giữ một bản của cái bị thay', JSON.parse(m.lpSharedWallet).gold === 789 && JSON.parse(JSON.parse(m.lpTruocChuyen).lpSharedWallet).gold === 6, m.lpTruocChuyen);

    await dat({}); hoi = []; await mo(dc.world + 'index.html?2d=1#chuyen=khong-phai-du-lieu'); ok('link hỏng: không hỏi, game vẫn mở', hoi.length === 0 && await js(`!!document.querySelector('#btnGold')`), hoi);

    await mo(dc.card); await dat({ lpTuoi: JSON.stringify({ n: 'lon', t: 1 }) }); hoi = []; await mo(dc.card + '#chuyen=' + du); m = await doc();
    ok('Card mới: nhận Chip', hoi.length === 1 && JSON.parse(m.lpSharedWallet).chips === 123456, { hoi, v: m.lpSharedWallet });
  } finally { ch.kill(); may.forEach(s => s.close()); await nghi(500); try { fs.rmSync(goi, { recursive: true, force: true }); } catch (e) {} }
  console.log(hong ? 'CÓ LỖI' : 'ĐẠT'); process.exit(hong ? 1 : 0);
})();
