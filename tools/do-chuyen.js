#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Đo độ mượt lúc ra vào sảnh và game: đếm khung THẬT SỰ ra màn hình (vết của bộ ghép hình Chrome), có hãm CPU.
   Chạy: node tools/do-chuyen.js [đường,đường…] [hãm CPU, mặc định 4] [thư-mục-ảnh: chụp dải khung thay vì chỉ đo]
   Biến O=10000: ở lại game 10 giây rồi mới về (giống người chơi thật, trang sảnh nằm trong bộ nhớ lùi của trình duyệt).
   Đường: 3d-poker, 3d-fish, 3d-swim, 3d-blocks, 3d-bonbon, 3d-slice (vào rồi về Sảnh 3D), 2d-poker… (vào rồi về Sảnh 2D). Bỏ trống = tất cả.
   In mỗi chặng theo ba pha: PHỦ vào, giữ kín, MỞ ra; "trễ đầu" là từ lúc bấm tới khung đầu tiên (hình chưa chuyển động).
   Lần đầu vào một game GPU phải biên dịch shader nên lặp một đường hai lần (2d-fish,2d-fish) để xem lần sau. "khựng" là khe dài nhất giữa hai khung (ms); PHỦ/MỞ trên 70 ms thì báo GIẬT.
   "sau khi mở" ở Sảnh 2D luôn thấp vì trang đứng yên không cần vẽ khung mới. */
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const G5 = ['poker', 'fish', 'swim', 'blocks', 'bonbon', 'slice'], TAT = [...G5.map(g => '3d-' + g), ...G5.map(g => '2d-' + g)];
const DS = (process.argv[2] && process.argv[2] !== 'tat-ca' ? process.argv[2].split(',') : TAT), HAM = +(process.argv[3] || 4), ANH = process.argv[4], CONG = 9700 + (+process.env.SO || 0), B = 'http://127.0.0.1:' + (CONG + 100) + '/', nghi = ms => new Promise(r => setTimeout(r, ms));
const KHU = { poker: 'poker', fish: 'reef', swim: 'runner', blocks: 'blocks', bonbon: 'bonbon', slice: 'slice' };
const TIEM = `try{localStorage.setItem('lpGuide',JSON.stringify({off:1}))}catch(e){}
if(window.top===window){let on=0;const m=()=>{const c=!!document.getElementById('lpSceneCv');if(c!==!!on){on=c?1:0;performance.mark(c?'lpOn':'lpOff')}};new MutationObserver(m).observe(document,{childList:true,subtree:true});performance.mark('lpTrang')}`;
(async () => {
  const GOC = path.join(__dirname, '..'), dir = require('./cua-so.js').dir('lpchuyen-'), KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', woff2: 'font/woff2', glb: 'model/gltf-binary', m4a: 'audio/mp4' };
  if (ANH) fs.mkdirSync(ANH, { recursive: true });
  const sv = require('http').createServer((q, r) => { const p = DUONG.join(decodeURIComponent(q.url.split('?')[0].replace(/\/$/, '/index.html'))); if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': KIEU[p.split('.').pop()] || 'application/octet-stream', 'cache-control': 'max-age=600' }); fs.createReadStream(p).pipe(r); }).listen(CONG + 100, '127.0.0.1');
  const ch = spawn(CHROME, [...require('./cua-so.js')(), '--mute-audio', '--remote-debugging-port=' + CONG, '--user-data-dir=' + dir, '--no-first-run', '--touch-events=enabled', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--window-size=420,900', 'about:blank'], { stdio: 'ignore' });
  let loi = 0;
  try {
    let tg; for (let i = 0; i < 50 && !tg; i++) { await nghi(200); try { tg = (await (await fetch('http://127.0.0.1:' + CONG + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
    const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0, vet = [], xong = null, phim = null; await new Promise(r => ws.onopen = r);
    ws.onmessage = m => { const d = JSON.parse(m.data);
      if (d.method === 'Tracing.dataCollected') vet.push(...d.params.value); if (d.method === 'Tracing.tracingComplete' && xong) xong();
      if (d.method === 'Page.screencastFrame') { cmd('Page.screencastFrameAck', { sessionId: d.params.sessionId }); if (phim) phim.push([d.params.metadata.timestamp, d.params.data]); }
      if (d.method === 'Runtime.exceptionThrown') { loi++; const x = d.params.exceptionDetails; console.log('LỖI TRANG', x.url, x.lineNumber, (x.exception && x.exception.description || x.text).slice(0, 300)); }
      if (cho.has(d.id)) { cho.get(d.id)(d.result || d.error); cho.delete(d.id); } };
    const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true, userGesture: true }); return r && r.result && r.result.value; };
    const doi = async (s, ms) => { for (const e = Date.now() + ms; Date.now() < e; await nghi(80)) if (await js(s)) return true; return false; };
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    await cmd('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }); await cmd('Page.addScriptToEvaluateOnNewDocument', { source: TIEM });
    await cmd('Page.navigate', { url: B + 'privacy.html' }); await nghi(500);
    console.log('card hình:', await js(`(()=>{const g=document.createElement('canvas').getContext('webgl'),e=g.getExtension('WEBGL_debug_renderer_info');return g.getParameter(e.UNMASKED_RENDERER_WEBGL)})()`), '| hãm CPU', HAM + 'x');
    const chang = async (ten, bam, toi) => {
      vet = []; phim = ANH ? [] : null;
      if (ANH) await cmd('Page.startScreencast', { format: 'jpeg', quality: 60, maxWidth: 260, maxHeight: 560 });
      else await cmd('Tracing.start', { traceConfig: { includedCategories: ['viz', 'blink.user_timing', 'devtools.timeline', 'disabled-by-default-devtools.timeline'], excludedCategories: ['*'] }, transferMode: 'ReportEvents' });
      await js(bam); const ok = await doi(`${toi}&&!!window.LumaScene&&!LumaScene.busy&&!document.getElementById('lpSceneCv')`, 25000); await nghi(1300);
      if (!ok) { loi++; console.log('HỎNG', ten, await js('location.pathname+" bận="+(window.LumaScene&&LumaScene.busy)')); }
      if (ANH) { await cmd('Page.stopScreencast'); const n = Math.min(40, phim.length), t0 = phim[0][0]; for (let i = 0; i < n; i++) { const f = phim[Math.floor(i * (phim.length - 1) / Math.max(1, n - 1))]; fs.writeFileSync(path.join(ANH, ten.replace(/\W+/g, '-') + '-' + String(Math.round((f[0] - t0) * 1000)).padStart(5, '0') + '.jpg'), Buffer.from(f[1], 'base64')); } console.log(ten, phim.length, 'khung'); return; }
      const p = new Promise(r => xong = r); await cmd('Tracing.end'); await p;
      const dau = vet.filter(e => /^lp(On|Off|Trang|Kin|Mo)$/.test(e.name)).map(e => [e.name, e.ts / 1000]).sort((a, b) => a[1] - b[1]), on = dau.find(x => x[0] === 'lpOn'), off = [...dau].reverse().find(x => x[0] === 'lpOff');
      if (!on || !off || dau.filter(x => x[0] === 'lpOn').length < 2) { loi++; console.log('HỎNG', ten, 'trang mới không có lớp phủ', dau.map(x => x[0]).join(' ')); return; }
      const ve = vet.filter(e => e.name === 'Display::DrawAndSwap' && (e.ph === 'X' || e.ph === 'B')).map(e => e.ts / 1000).sort((a, b) => a - b);
      const luong = new Set(vet.filter(e => e.name === 'FireAnimationFrame').map(e => e.pid + '/' + e.tid)), chinh = e => luong.has(e.pid + '/' + e.tid) ? e.pid : -1;
      const doan = (a, b) => { const v = [a, ...ve.filter(t => t > a && t < b), b]; let mx = 0, at = 0, dung = 0; for (let i = 1; i < v.length; i++) { const k = v[i] - v[i - 1]; if (k > mx) { mx = k; at = v[i - 1]; } if (k > 50) dung += k - 50; } return { tb: Math.round((v.length - 2) * 1000 / (b - a)), mx: Math.round(mx), at: Math.round(at - on[1]), dung: Math.round(dung) }; };
      const nghen = Math.round(Math.max(0, ...vet.filter(e => e.ph === 'X' && /RunTask/.test(e.name) && e.ts / 1000 > on[1] && e.ts / 1000 < off[1] && e.pid === chinh(e)).map(e => e.dur / 1000)));
      const kin = dau.find(x => x[0] === 'lpKin'), mo = [...dau].reverse().find(x => x[0] === 'lpMo'), K = kin ? kin[1] : on[1] + 460, M = mo ? mo[1] : off[1] - 620;
      const V = doan(on[1], K), P = doan(K, M), R = doan(M, off[1]), giua = (a, b) => { const v = ve.filter(t => t >= a && t <= b); let m = 0; for (let i = 1; i < v.length; i++) m = Math.max(m, v[i] - v[i - 1]); return Math.round(m); }, S = doan(off[1], off[1] + 1200), o = x => (x.tb + ' fps, khựng ' + x.mx).padEnd(18), kV = giua(on[1], K), kR = giua(M, off[1]), tre = Math.round((ve.find(t => t > on[1]) || on[1]) - on[1]), xau = kV > 70 || kR > 70;
      console.log(ten.padEnd(12), 'tổng', String(Math.round(off[1] - on[1])).padStart(4), '| trễ đầu', String(tre).padStart(3), '| PHỦ khựng', String(kV).padStart(3), '| giữ', String(Math.round(M - K)).padStart(4) + ' ms:', o(P), '| MỞ khựng', String(kR).padStart(3), '| luồng chính nghẽn', String(nghen).padStart(4), '| sau khi mở', o(S), xau ? '  <<< GIẬT' : '', process.env.CHITIET ? '\n   ' + dau.map(x => x[0] + '@' + Math.round(x[1] - on[1])).join(' ') + '\n   việc nặng: ' + vet.filter(e => e.ph === 'X' && e.dur > 60000 && /RunTask|EvaluateScript|FunctionCall|FireAnimationFrame|Layout|Decode|DrawAndSwap|GPUTask/.test(e.name)).sort((a, b) => a.ts - b.ts).map(e => e.name + '@' + Math.round(e.ts / 1000 - on[1]) + ':' + Math.round(e.dur / 1000)).slice(0, 40).join(' ') : '');
    };
    for (const d of DS) {
      const [sanh, g] = d.split('-'), ba = sanh === '3d', TOI = ba ? `/sanh3d/.test(location.pathname)&&!!window.SANH3D&&document.body.classList.contains('baked')` : `!/sanh3d|${G5.join('|')}/.test(location.pathname)&&document.readyState==='complete'`;
      await cmd('Emulation.setCPUThrottlingRate', { rate: 1 }); await cmd('Page.navigate', { url: B + 'privacy.html' }); await nghi(300); await js(`sessionStorage.clear()`);
      await cmd('Page.navigate', { url: B + (ba ? 'sanh3d/index.html' : 'index.html?lobby=2d') }); await nghi(700); await doi(ba ? TOI + `&&document.getElementById('loader').style.display==='none'` : TOI, 15000); await nghi(1500);
      await cmd('Emulation.setCPUThrottlingRate', { rate: HAM });
      await chang(sanh + '→' + g, ba ? `SANH3D.enter('${KHU[g]}')&&0` : `LumaScene.go('${g}/index.html')`, `/\\/${g}\\//.test(location.pathname)`);
      await nghi(+process.env.O || 800); await chang(g + '→' + sanh, `LumaScene.go('../index.html')`, TOI);
    }
    ws.close();
  } catch (e) { console.log('LỖI', e.message); loi++; } finally { sv.close(); ch.kill(); await nghi(500); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); } catch (e) {} }
  process.exit(loi ? 1 : 0);
})();
