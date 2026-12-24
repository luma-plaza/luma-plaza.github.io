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
    ok('trang cũ ở /poker/ dẫn sang Card, trang gốc không dẫn sang Card', (await mo(dc.cu + 'poker/index.html?dung'), await js(`LumaChuyen.link('card').startsWith('https://playlumacard.pages.dev/')&&document.getElementById('mang').href.includes('playlumacard')`)) && (await mo(dc.cu), !(await js(`document.body.innerHTML.includes('playlumacard')`))));

    hoi = []; await mo(dc.world + 'index.html?2d=1#chuyen=' + du);
    let m = await doc();
    ok('World mới, máy trống: nhận thẳng, ví và cá và danh tính bạn bè sang đủ', hoi.length === 0 && JSON.parse(m.lpSharedWallet).chips === 123456 && JSON.parse(m.lpSharedWallet).gold === 789 && m.lpFishState === CU.lpFishState && m.lpMe === CU.lpMe && !m.lpAcct, { hoi, m: Object.keys(m) });
    ok('phần # bị xóa khỏi thanh địa chỉ', !(await js('location.hash')), await js('location.href'));

    await dat({ lpSharedWallet: JSON.stringify({ chips: 5, gold: 6 }), lpQuests: '{}' }); hoi = []; dongY = false; await mo(dc.world + 'index.html?2d=1#chuyen=' + du); m = await doc();
    ok('đã có dữ liệu mà bấm Hủy: giữ nguyên', hoi.length === 1 && /6 Vàng/.test(hoi[0]) && /789 Vàng/.test(hoi[0]) && !/Chip/.test(hoi[0]) && JSON.parse(m.lpSharedWallet).gold === 6 && !m.lpFishState, { hoi, v: m.lpSharedWallet });
    dongY = true; await mo(dc.world + 'index.html?2d=1#chuyen=' + du); m = await doc();
    ok('đồng ý thay: nhận dữ liệu cũ và giữ một bản của cái bị thay', JSON.parse(m.lpSharedWallet).gold === 789 && JSON.parse(JSON.parse(m.lpTruocChuyen).lpSharedWallet).gold === 6, m.lpTruocChuyen);

    await dat({}); hoi = []; await mo(dc.world + 'index.html?lobby=2d#chuyen=khong-phai-du-lieu'); ok('link hỏng: không hỏi, game vẫn mở', hoi.length === 0 && await js(`!!document.querySelector('#btnGold')`), hoi);

    // ---- Card: người chơi thật ở link cũ, có ván, đồ đã mua, đã chơi cả World ----
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: 'window.LP_CARD_THU=1' });
    const E = require('../chung/core/economy.js'), w = E.fresh(); w.chips = 1234567; w.stats.hand = 88; w.owned['back-royal'] = 1; w._swAt = 5;
    const CARD = Object.assign({}, CU, { lpWallet: E.pack(w), lpSharedWallet: JSON.stringify({ chips: 1234567, gold: 12, updatedAt: 5, source: 'poker' }), lpTuoi: JSON.stringify({ n: 'lon', t: 1 }), lpName: 'Sếp Duy', lpPokerTut: '1', lpBlocksState: 'x'.repeat(5000), lpSrvW: '{"chips":1200000}' });
    await mo(dc.cu + 'poker/index.html?dung'); await dat(CARD); await mo(dc.cu + 'poker/index.html?dung'); const l2 = await js(`document.getElementById('mang').href`), d2 = l2.split('#chuyen=')[1], g2 = await js(`LumaChuyen.giai(${JSON.stringify(d2)})`);
    ok('link sang Card: có ví, tên; không có khóa đăng nhập, không có dữ liệu game World', g2 && g2.lpWallet === CARD.lpWallet && g2.lpName === 'Sếp Duy' && !g2.lpAcct && !g2.lpPlazaAcct && !g2.lpFishState && !g2.lpBlocksState && !!g2.lpMaChuyen, Object.keys(g2 || {}));
    const chip = `G.api.W().chips`, l3 = dc.card + '#chuyen=' + d2, dem = async () => { for (let i = 0; i < 40; i++) { if (await js(`!!(window.G&&G.api&&G.moShop)`)) break; await nghi(200); } return js(`[${chip},G.api.W().stats.hand,!!G.api.W().owned['back-royal'],localStorage.lpName]`); };
    await mo(dc.card); await dat({ lpTuoi: CARD.lpTuoi, lpPokerTut: '1' }); await mo(dc.card); await dem(); hoi = []; await mo(l3); let v = await dem();
    ok('đã mở trang mới xem qua, chưa chơi: nhận thẳng, không hỏi', !hoi.length && v[0] === 1234567 && v[1] === 88 && v[2] && v[3] === 'Sếp Duy', { hoi, v });
    await js(`G.api.W().chips=999;G.api.saveW()`); await mo(l3); v = await dem(); ok('mở lại link cũ: không nhận lần hai, giữ tiến độ mới', !hoi.length && v[0] === 999, { hoi, v });
    const w2 = E.fresh(); w2.chips = 77000; w2.stats.hand = 5; w2._swAt = 9; const MOI2 = { lpTuoi: CARD.lpTuoi, lpPokerTut: '1', lpWallet: E.pack(w2), lpSharedWallet: JSON.stringify({ chips: 77000, gold: 0, updatedAt: 9 }) };
    await dat(MOI2); dongY = false; hoi = []; await mo(l3); v = await dem(); ok('đã chơi thật ở trang mới: hỏi, bấm Hủy thì giữ nguyên', hoi.length === 1 && /77\.000/.test(hoi[0]) && /1\.234\.567/.test(hoi[0]) && v[0] === 77000, { hoi, v });
    dongY = true; hoi = []; await mo(l3); v = await dem(); ok('hủy rồi mở lại vẫn mang được', hoi.length === 1 && v[0] === 1234567, { hoi, v });
    await dat(Object.assign({}, MOI2, { lpAcct: '{"t":1}' })); hoi = []; await mo(l3); ok('đã đăng nhập ở trang mới: không ghi đè ví', !hoi.length && (await js(`localStorage.lpWallet`)).includes('77000'), hoi);
    // tự chuyển trang, giữ mã mời trên đường dẫn
    await mo(dc.cu + 'poker/index.html?ban=ABC234&dung'); ok('giữ phần ?… của link mời', (await js(`document.getElementById('mang').href`)).startsWith('https://playlumacard.pages.dev/?ban=ABC234'), await js(`document.getElementById('mang').href.slice(0,80)`));
    await cmd('Page.navigate', { url: dc.cu + 'poker/index.html' }); await nghi(4000); const ls = await cmd('Page.getNavigationHistory'); ok('tự sang địa chỉ mới', ls.entries.some(x => x.url.startsWith('https://playlumacard.pages.dev/')) || /playlumacard/.test(await js('location.href+document.body.innerText') || ''), ls.entries.map(x => x.url.slice(0, 60)));
  } finally { ch.kill(); may.forEach(s => s.close()); await nghi(500); try { fs.rmSync(goi, { recursive: true, force: true }); } catch (e) {} }
  console.log(hong ? 'CÓ LỖI' : 'ĐẠT'); process.exit(hong ? 1 : 0);
})();
