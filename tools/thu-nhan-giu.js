#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Thử nhấn giữ biểu tượng (kit/hold-tip.js) bằng CẢM ỨNG THẬT của Chrome (không cần cài gì thêm; hồ sơ tạm riêng).
   Tự mở máy chủ tệp riêng (python http.server rớt kết nối khi 4 trình duyệt cùng tải). Chạy: node tools/thu-nhan-giu.js [thư-mục-ảnh]
   Tự chia 4 phần chạy song song (3 cỡ màn + Blocks/Reef), xong trong khoảng 20 giây. */
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const OUT = process.argv[2] || '', PHAN = process.argv[3], CONG = 9377 + (+PHAN || 0), B = 'http://127.0.0.1:' + (CONG + 100) + '/', dir = require('./cua-so.js').dir('lptip-'), nghi = ms => new Promise(r => setTimeout(r, ms));
if (PHAN === undefined) Promise.all([0, 1, 2, 3].map(i => new Promise(r => spawn(process.execPath, [__filename, OUT, String(i)], { stdio: 'inherit' }).on('exit', r)))).then(m => { const x = m.filter(Boolean).length; console.log(x ? x + ' PHẦN HỎNG' : 'TẤT CẢ ĐẠT'); process.exit(x ? 1 : 0); });
else (async () => {
  const GOC = path.join(__dirname, '..'), KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', woff2: 'font/woff2' };
  const sv = require('http').createServer((q, r) => { const p = DUONG.join(decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': KIEU[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(CONG + 100, '127.0.0.1');
  const ch = spawn(CHROME, [...require('./cua-so.js')(), '--mute-audio', '--remote-debugging-port=' + CONG, '--user-data-dir=' + dir, '--no-first-run', '--touch-events=enabled', 'about:blank'], { stdio: 'ignore' });
  let loi = 0; const ok = (c, t) => { console.log((c ? 'ĐẠT   ' : 'HỎNG  ') + t); if (!c) loi++; };
  try {
    let tg; for (let i = 0; i < 50 && !tg; i++) { await nghi(200); try { tg = (await (await fetch('http://127.0.0.1:' + CONG + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
    const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
    ws.onmessage = m => { const d = JSON.parse(m.data); if (cho.has(d.id)) { cho.get(d.id)(d.result || d.error); cho.delete(d.id); } };
    const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(s + ' → ' + r.exceptionDetails.exception.description); return r.result.value; };
    const tam = s => js(`(()=>{const e=document.querySelector(${JSON.stringify(s)}),r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
    const giu = async (s, ms, dx = 0) => { const p = await tam(s); await cmd('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] }); if (dx) { await nghi(80); await cmd('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: p.x, y: p.y + dx }] }); } await nghi(ms); };
    const nha = () => cmd('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    const tip = () => js(`(()=>{const b=document.getElementById('lpTip');return b&&b.classList.contains('on')?b.innerText.replace(/\\n+/,' — '):''})()`);
    const mo = async (u, w, h) => { await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true }); await cmd('Emulation.setTouchEmulationEnabled', { enabled: true }); await cmd('Page.navigate', { url: 'about:blank' }); await cmd('Page.navigate', { url: B + u }); await den(`location.href.includes('${u.split('?')[0]}')&&document.readyState==='complete'&&!!window.LpTip`, 15000); await nghi(1500); await js(`document.querySelectorAll('button').forEach(b=>/Chơi thôi|Bỏ qua tất cả/.test(b.textContent)&&b.click())`); await nghi(700); };
    // chờ tới khi điều kiện đúng (máy bận thì chờ lâu hơn, không đoán giờ)
    const den = async (s, ms = 3000) => { for (const t0 = Date.now(); Date.now() - t0 < ms; await nghi(80)) if (await js(s).catch(() => false)) return true; return false; };
    const anh = async n => { if (OUT) fs.writeFileSync(path.join(OUT, n + '.png'), Buffer.from((await cmd('Page.captureScreenshot')).data, 'base64')); };
    const trong = () => js(`(()=>{const r=document.getElementById('lpTip').getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight})()`);
    await cmd('Page.enable');
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: "try{localStorage.setItem('lpGuide',JSON.stringify({off:1}))}catch(e){}" });   // hướng dẫn hiện trễ sẽ che nút
    for (const [w, h] of [[360, 640], [390, 844], [412, 915]].slice(+PHAN, +PHAN + 1)) {
      const c = w + 'x' + h + ' ';
      await mo('index.html?lobby=2d', w, h);
      await giu('#ltabs [data-tab=vault]', 650); let t = await tip(); if (!t) { const p = await tam('#ltabs [data-tab=vault]'); console.log('  đang che:', await js(`(e=>e&&e.outerHTML.slice(0,160))(document.elementFromPoint(${p.x},${p.y}))`)); } ok(/^Kho Vàng/.test(t), c + 'Sảnh giữ thẻ Kho Vàng: ' + t); ok(await trong(), c + 'thông tin nằm trọn trong màn'); await anh('sanh-' + w);
      await nha(); await nghi(300); ok(await js(`document.getElementById('vaultOvl').hidden`), c + 'thả tay không mở Kho Vàng'); await nghi(1700); ok(!(await tip()), c + 'thông tin tự tắt');
      await giu('#ltabs [data-tab=vault]', 60); await nha(); ok(await den(`!document.getElementById('vaultOvl').hidden`), c + 'chạm nhanh vẫn mở Kho Vàng'); await nghi(500);
      await giu('#vaultOvl .px', 650); t = await tip(); ok(t === 'Đóng', c + 'giữ nút X: ' + t); await nha();
      await mo('index.html?lobby=2d', w, h); await js(`document.querySelector('#ltabs [data-tab=settings]').click()`); await nghi(700);
      for (const [i, n] of [['oGuide', 'Hướng dẫn'], ['oSfx', 'Âm thanh'], ['oMusic', 'Nhạc'], ['oHap', 'Rung'], ['oCalm', 'Giảm chuyển động']]) {
        const cu = await js(`document.getElementById('${i}').checked`); await giu('#' + i, 650); t = await tip(); if (i === 'oCalm') await anh('caidat-' + w); await nha(); await nghi(250);
        ok(t.startsWith(n) && cu === await js(`document.getElementById('${i}').checked`), c + 'Cài đặt giữ ' + i + ' hiện tên, không đổi trạng thái: ' + t);
      }
      await giu('#oCalm', 60); await nha(); ok(await den(`document.getElementById('oCalm').checked`), c + 'chạm nhanh vẫn bật được Giảm chuyển động');
      await mo('index.html?lobby=2d', w, h); await giu('#btnGold', 600, 40); ok(!(await tip()), c + 'kéo tay thì không hiện'); await nha();
      await mo('bonbon/index.html', w, h); await js(`document.querySelector('#ovl [data-go=map]').click()`); await nghi(500); await js(`[...document.querySelectorAll('#ovl button')].find(b=>/Màn 1$/.test(b.getAttribute('aria-label')||'')).click()`); await nghi(900);
      ok(await js(`document.getElementById('btnUndo').disabled!==undefined`), c + 'Bonbon btnUndo disabled=' + await js(`document.getElementById('btnUndo').disabled`));
      await giu('#btnUndo', 650); t = await tip(); ok(/^Nước cứu/.test(t), c + 'Bonbon giữ Nước cứu: ' + t); await anh('bonbon-' + w); await nha();
      await giu('#btnRestart', 650); t = await tip(); await nha(); ok(/Chơi lại/.test(t), c + 'Bonbon giữ Chơi lại: ' + t);
    }
    if (PHAN === '3') {
    await mo('blocks/index.html', 390, 844); await js(`document.getElementById('goBtn').click()`); await nghi(4200);
    await giu('.bxPad [data-act=left]', 650); ok(!(await tip()), 'Blocks đang chơi: giữ nút trái không hiện thông tin'); await nha();
    await giu('.bxStats .wide', 650); ok(/^Điểm/.test(await tip()), 'Blocks đang chơi: giữ biểu tượng Điểm'); await nha();
    await mo('fish/index.html?vao=be', 390, 844); await giu('#foodBar [data-drag]', 650); ok(!!(await tip()), 'Reef giữ thức ăn: ' + await tip()); await anh('reef'); await nha();
    }
    ws.close();
  } catch (e) { console.log('LỖI', e); loi++; } finally { sv.close(); ch.kill(); await nghi(500); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); } catch (e) {} }
  process.exit(loi ? 1 : 0);
})();
