#!/usr/bin/env node
/* Kiểm trang thử trên mạng (docs/TRANG-THU.md): mở từng trang bằng Chrome thật, xem có gọi nhầm máy chủ THẬT không, có gọi được máy chủ thử không, lỗi mã, service worker.
   Chạy sau node tools/len-thu.js: node tools/thu-trang-thu.js [thư-mục-ảnh]  (~40 giây)
   APP=world hoặc APP=card: mở trang riêng của app đó (tools/len-app.js).
   THAT=1: mở trang THẬT sau khi lên thật; chặn mọi lượt gọi máy chủ để không sinh "Khách" giả trong sổ người chơi. */
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), cuaSo = require('./cua-so.js'), L = require('./len-chung.js');
const THAT = process.env.THAT === '1', APP = process.env.APP || '', WEB = APP ? require('./len-app.js').dc(APP, THAT) : THAT ? L.THAT : L.THU, MC = THAT ? L.MC_THAT : L.MC_THU;
const ANH = process.argv[2], CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const TRANG = APP === 'card' ? ['index.html', 'index.html?src=app', 'privacy.html'] : ['index.html?lobby=2d', 'index.html?open=friends', 'sanh3d/index.html', 'pho/index.html', 'poker/index.html', 'blocks/index.html', 'blocks/index.html?dau=ABC234', 'fish/index.html', 'fish/ran.html', 'fish/vua.html', 'swim/index.html', 'bonbon/index.html', 'slice/index.html', 'roe/index.html', 'cai-dat.html', 'quan-tri/index.html', 'fish/canh.html'].filter(x => APP !== 'world' || !/^poker/.test(x));
let hong = 0, goiThu = 0, swCo = false; const gg = []; const ok = (d, t, x) => { if (!d) hong++; console.log((d ? 'ok   ' : 'HỎNG ') + t + (d ? '' : ' | ' + JSON.stringify(x))); };
(async () => {
  const d = cuaSo.dir('lpthu-'), p = spawn(CHROME, [...cuaSo(0), '--mute-audio', '--remote-debugging-port=0', '--user-data-dir=' + d, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  try {
    let c; for (let i = 0; i < 100 && !c; i++) { await L.nghi(150); try { c = fs.readFileSync(path.join(d, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch (e) {} } if (!c) throw new Error('không mở được Chrome');
    const mo = async (u, i) => {
      const tg = await (await fetch(`http://127.0.0.1:${c}/json/new?about:blank`, { method: 'PUT' })).json(), ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(), goi = [], loi = []; let id = 0; await new Promise(r => ws.onopen = r);
      ws.onmessage = m => { const x = JSON.parse(m.data); if (x.id) { cho.get(x.id)(x.result || {}); cho.delete(x.id); return; } const a = x.method === 'Network.requestWillBeSent' ? x.params.request.url : x.method === 'Network.webSocketCreated' ? x.params.url : ''; if (/luma-poker/.test(a)) goi.push(a.split('?')[0]); if (x.method === 'Runtime.exceptionThrown') loi.push((x.params.exceptionDetails.exception || {}).description || x.params.exceptionDetails.text); if (x.method === 'Network.responseReceived' && x.params.response.status >= 400 && !/favicon\.ico$/.test(x.params.response.url)) (/accounts\.google\.com/.test(x.params.response.url) ? gg : loi).push(x.params.response.status + ' ' + x.params.response.url); };
      const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
      await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable'); if (THAT) await cmd('Network.setBlockedURLs', { urls: ['*luma-poker*'] }); await cmd('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
      await cmd('Page.navigate', { url: WEB + '/' + u }); await L.nghi(8000);
      const j = (await cmd('Runtime.evaluate', { returnByValue: true, awaitPromise: true, expression: `(async()=>{if(${!THAT}&&window.LumaMay)await fetch(LumaMay.api+'/cau').catch(()=>{});return({ten:document.title,may:window.LumaMay&&LumaMay.api,ver:(document.getElementById('lpVer')||{}).textContent||''})})()` })).result.value;
      if (u.startsWith('index.html') && ((await cmd('Runtime.evaluate', { returnByValue: true, awaitPromise: true, expression: `(async()=>{for(let i=0;i<80;i++){const r=await navigator.serviceWorker.getRegistration();if(r&&r.active&&r.active.state==='activated')return true;await new Promise(z=>setTimeout(z,250))}return false})()` })).result || {}).value) swCo = true;
      if (ANH) fs.writeFileSync(path.join(ANH, i + '-' + u.replace(/\W+/g, '-') + '.png'), Buffer.from((await cmd('Page.captureScreenshot')).data, 'base64'));
      ws.close(); fetch(`http://127.0.0.1:${c}/json/close/${tg.id}`).catch(() => {}); return { goi, loi, j };
    };
    const ds = TRANG.map((u, i) => [u, i]); if (ANH) fs.mkdirSync(ANH, { recursive: true });
    await Promise.all(Array.from({ length: 4 }, async () => { for (let x; (x = ds.shift());) { const r = await mo(...x), nham = r.goi.filter(z => !z.includes(new URL(MC).hostname)); goiThu += r.goi.length - nham.length; ok(!nham.length && !r.loi.length && r.j && (/^privacy/.test(x[0]) ? !!r.j.ten : r.j.may === MC && /^THỬ/.test(r.j.ten) !== THAT), x[0] + (r.j && r.j.ver ? ' · ' + r.j.ver.trim() : ''), { nham, loi: r.loi, j: r.j }); } }));
    ok(goiThu > 0 || (THAT && APP === 'card'), 'gọi đúng máy chủ ' + (THAT ? 'thật, đã chặn' : 'thử') + ' (' + goiThu + ' lượt)');
    if (gg.length) console.log('LƯU Ý: Google chưa nhận địa chỉ trang thử nên chưa đăng nhập được, xem mục Google Cloud trong docs/TRANG-THU.md');
    const sw = await (await fetch(`http://127.0.0.1:${c}/json/list`)).json(); ok(swCo || sw.some(x => x.type === 'service_worker' && x.url.startsWith(WEB)), 'service worker cài được', sw.map(x => x.type + ' ' + x.url));
  } catch (e) { ok(false, 'bài thử dừng', e.message); }
  p.kill(); console.log(hong ? 'HỎNG ' + hong : 'ĐẠT'); process.exitCode = hong ? 1 : 0;
})();
