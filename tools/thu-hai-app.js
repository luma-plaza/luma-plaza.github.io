#!/usr/bin/env node
/* Mở hai trang riêng đúng như khi ở địa chỉ mới (World và Card, mỗi cái ở gốc trang của nó) rồi ghi lại tệp thiếu và lỗi mã.
   Chạy: node tools/thu-hai-app.js [thư-mục-ảnh]. Trang được đóng gói bằng tools/dong-goi.js nên chỉ có tệp git theo dõi. */
const { spawn, execFileSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(fs.existsSync), nghi = ms => new Promise(r => setTimeout(r, ms));
const ANH = process.argv[2] || '';
const c = s => `document.querySelector('${s}')&&document.querySelector('${s}').click()`;
const APP = {
  world: { trang: [['index.html?2d=1', ''], ['index.html?2d=1&open=settings', ''], ['index.html?2d=1&open=board', ''], ['index.html?2d=1&open=events', ''], ['index.html?2d=1', c('#btnGold')], ['sanh3d/index.html', ''], ['pho/index.html', ''], ['fish/index.html', ''], ['fish/index.html?vao=be', ''], ['fish/ran.html', ''], ['fish/vua.html', ''], ['fish/canh.html', ''], ['blocks/index.html', ''], ['swim/index.html', ''], ['bonbon/index.html', ''], ['slice/index.html', ''], ['roe/index.html', ''], ['cai-dat.html', ''], ['privacy.html', ''], ['xem.html', ''], ['quan-tri/index.html?mau=20', '']], khong: /\/poker\/|bgm-card/ },
  card: { trang: [['index.html', ''], ['index.html', c('#ltabs [data-pg=Shop]')], ['index.html', c('#ltabs [data-pg=Rank]')], ['index.html', c('#ltabs [data-pg=Set]')], ['index.html', c('#lMe')], ['index.html', c('#ltabs [data-pg=Mini]')], ['index.html', c('#rooms .room') + ";setTimeout(()=>{" + c('#biGo') + "},800)"], ['privacy.html', '']], khong: /\/(fish|blocks|swim|bonbon|slice|roe|pho|sanh3d(?!\/(do-vat|bien-hieu|room\/))|plaza)\// }
};

(async () => {
  const goi = fs.mkdtempSync(path.join(os.tmpdir(), 'lphaiapp-')), dir = require('./cua-so.js').dir('lphaiapp-');
  const KIEU = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', woff2: 'font/woff2', m4a: 'audio/mp4' };
  const may = [], cong = {}, thieu = [];
  for (const k of Object.keys(APP)) {
    const goc = path.join(goi, k); execFileSync(process.execPath, [path.join(__dirname, 'dong-goi.js'), k, goc], { stdio: 'ignore' });
    const sv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; fs.readFile(path.join(goc, u), (e, b) => { if (e && !/favicon\.ico$/.test(u)) thieu.push(k + ' ' + u); r.writeHead(e ? 404 : 200, { 'content-type': KIEU[u.split('.').pop()] || 'application/octet-stream' }); r.end(b); }); });
    await new Promise(ok => sv.listen(0, '127.0.0.1', ok)); may.push(sv); cong[k] = sv.address().port;
  }
  const CDP = 9300 + (process.pid % 300);
  const ch = spawn(CHROME, [...require('./cua-so.js')(), '--mute-audio', '--remote-debugging-port=' + CDP, '--user-data-dir=' + dir, '--no-first-run', '--enable-unsafe-swiftshader', 'about:blank'], { stdio: 'ignore' });
  let hong = 0;
  try {
    let tg; for (let i = 0; i < 50 && !tg; i++) { await nghi(200); try { tg = (await (await fetch('http://127.0.0.1:' + CDP + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
    const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0, loi = [], ngoai = [], app = '';
    await new Promise(r => ws.onopen = r);
    ws.onmessage = m => { const d = JSON.parse(m.data);
      if (d.method === 'Runtime.exceptionThrown') { const x = d.params.exceptionDetails; loi.push((x.exception && x.exception.description || x.text).split('\n')[0]); }
      if (d.method === 'Network.requestWillBeSent' && APP[app] && APP[app].khong.test(d.params.request.url)) ngoai.push(d.params.request.url);
      if (cho.has(d.id)) { cho.get(d.id)(d.result); cho.delete(d.id); } };
    const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true }); return r.result && r.result.value; };
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Network.setBlockedURLs', { urls: ['*workers.dev*', '*accounts.google.com*'] });
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: "try{localStorage.setItem('lpGuide',JSON.stringify({off:1}));localStorage.setItem('lpTuoi',JSON.stringify({n:'lon',t:Date.now()}))}catch(e){}" });
    await cmd('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    for (const [k, v] of Object.entries(APP)) {
      app = k;
      for (const [i, [u, bam]] of v.trang.entries()) {
        const truoc = thieu.length; loi = []; ngoai = [];
        await cmd('Page.navigate', { url: `http://127.0.0.1:${cong[k]}/${u}` }); await nghi(3000);
        if (bam) { await js(bam); await nghi(3000); }
        const anhHong = await js(`[...document.images].filter(m=>m.complete&&!m.naturalWidth&&m.getAttribute('src')).map(m=>m.src)`) || [];
        const moi = [...new Set([...thieu.slice(truoc), ...anhHong, ...loi, ...ngoai.map(x => 'gọi sang app kia: ' + x)])];
        if (moi.length) hong++;
        console.log(moi.length ? 'HỎNG' : 'đạt ', k, u, bam ? '(bấm)' : '', moi.slice(0, 6).join(' | '));
        if (ANH) { fs.mkdirSync(ANH, { recursive: true }); fs.writeFileSync(path.join(ANH, `${k}-${i}.png`), Buffer.from((await cmd('Page.captureScreenshot')).data, 'base64')); }
      }
    }
  } finally { ch.kill(); may.forEach(s => s.close()); await nghi(500); try { fs.rmSync(goi, { recursive: true, force: true }); } catch (e) {} }
  console.log(hong ? hong + ' MÀN HỎNG' : 'TẤT CẢ ĐẠT'); process.exit(hong ? 1 : 0);
})();
