#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Phát thử nhạc nền từng game trong Chrome ẩn (tắt tiếng): đúng tệp, đang chạy, vòng qua điểm nối không dừng. Chạy: node tools/thu-nhac.js [ios]
   ios: giả lập iPhone (audio.volume khóa ở 1), nhạc phải nghe được qua LumaVol và tắt nhạc là dừng hẳn. */
const { spawn } = require('child_process'), http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const G = path.join(__dirname, '..'), IOS = process.argv.includes('ios'), P = IOS ? 8795 : 8793, C = IOS ? 9395 : 9393, nghi = ms => new Promise(r => setTimeout(r, ms));
const M = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', m4a: 'audio/mp4', mp3: 'audio/mpeg', webp: 'image/webp', svg: 'image/svg+xml', woff2: 'font/woff2' };
const may = http.createServer((q, r) => {
  const f = DUONG.join(decodeURIComponent(q.url.split('?')[0])); let b; try { b = fs.readFileSync(f); } catch (e) { r.writeHead(404); return r.end(); }
  const h = { 'Content-Type': M[f.split('.').pop()] || 'application/octet-stream', 'Accept-Ranges': 'bytes' }, m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || '');
  if (!m) { r.writeHead(200, h); return r.end(b); }
  const s = +m[1], e = m[2] ? +m[2] : b.length - 1; r.writeHead(206, { ...h, 'Content-Range': `bytes ${s}-${e}/${b.length}` }); r.end(b.subarray(s, e + 1));
}).listen(P);
const TRANG = [
  ['Sảnh 2D', 'index.html?lobby=2d', '', 'audio/bgm-plaza.m4a'], ['Sảnh 3D', 'sanh3d/index.html', '', 'audio/bgm-plaza.m4a'],
  ['Đĩa Vườn trăng', 'index.html?lobby=2d', "LumaSound.thu('audio/bgm-trang.m4a')", 'audio/bgm-trang.m4a'], ['Đĩa Dạ vũ', 'index.html?lobby=2d', "LumaSound.thu('audio/bgm-davu.m4a')", 'audio/bgm-davu.m4a'],
  ['Card sảnh', 'poker/index.html', '', 'poker/audio/bgm-card.m4a'], ['Card bàn', 'poker/index.html', "setTimeout(()=>LP.music.set('table'),500)", 'poker/audio/bgm-card.m4a'],
  ['Blocks chơi', 'blocks/index.html', "document.querySelector('#goBtn').click()", 'blocks/audio/bgm-choi.m4a'], ['Bonbon chơi', 'bonbon/index.html', "BonbonSound.unlock&&BonbonSound.unlock();BonbonSound.music('play')", 'bonbon/audio/bgm-choi.m4a'],
  ['ROE màn chờ', 'roe/index.html', '', 'roe/audio/bgm-roe.m4a']];
const TAT = `(()=>{localStorage.setItem('lpPrefs',JSON.stringify(Object.assign({},JSON.parse(localStorage.getItem('lpPrefs')||'{}'),{music:false})));if(window.LumaSound)LumaSound.thu('');if(window.LP&&LP.music&&LP.music.stop)LP.music.stop();if(window.BonbonSound)BonbonSound.music('play');dispatchEvent(new Event('storage'))})()`;
(async () => {
  const exe = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
  const cr = spawn(exe, [...require('./cua-so.js')(), '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--no-first-run', `--remote-debugging-port=${C}`, '--user-data-dir=' + require('./cua-so.js').dir('nhac-'), '--window-size=390,844', 'about:blank']);
  await nghi(2000); let hong = 0, xongDo = 0, moCua; const cua = new Promise(r => { moCua = r; });   // các trang chung localStorage: đo xong hết mới tắt nhạc
  const goc = new WebSocket((await (await fetch(`http://127.0.0.1:${C}/json/version`)).json()).webSocketDebuggerUrl); await new Promise(r => goc.onopen = r);
  // mỗi trang một cửa sổ: trang bị che thì document.hidden = true và game tự tắt nhạc
  const moi = id => new Promise(r => { const f = e => { const d = JSON.parse(e.data); if (d.id === id) { goc.removeEventListener('message', f); r(d.result.targetId); } }; goc.addEventListener('message', f); goc.send(JSON.stringify({ id, method: 'Target.createTarget', params: { url: 'about:blank', newWindow: true, width: 390, height: 844 } })); });
  await Promise.all(TRANG.map(async ([ten, url, ma, tep], i) => {
    const w = new WebSocket(`ws://127.0.0.1:${C}/devtools/page/${await moi(i + 1)}`); await new Promise(r => w.onopen = r);
    let n = 0; const cho = {}; w.onmessage = e => { const d = JSON.parse(e.data); if (cho[d.id]) cho[d.id](d.result); };
    const goi = (method, params = {}) => new Promise(r => { cho[++n] = r; w.send(JSON.stringify({ id: n, method, params })); });
    const js = async x => { const r = await goi('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true, userGesture: true }); return r.exceptionDetails ? 'LỖI ' + (r.exceptionDetails.exception || {}).description : r.result.value; };
    await goi('Page.enable'); await goi('Page.addScriptToEvaluateOnNewDocument', { source: 'localStorage.lpTuoi=JSON.stringify({n:"lon",t:0});window._m=new Set();const _p=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){_m.add(this);return _p.call(this)};' + (IOS ? "Object.defineProperty(HTMLMediaElement.prototype,'volume',{get(){return 1},set(){},configurable:true});" : '') });
    await goi('Page.navigate', { url: `http://127.0.0.1:${P}/${url}` }); await nghi(9000);
    await goi('Input.dispatchMouseEvent', { type: 'mousePressed', x: 3, y: 420, button: 'left', clickCount: 1 }); await goi('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 3, y: 420, button: 'left', clickCount: 1 });
    const loi = ma ? await js(ma) : ''; await nghi(4500);
    const D = `(()=>{const a=[..._m].filter(x=>!x.paused&&x.loop).map(x=>[new URL(x.src).pathname.slice(1),+x.currentTime.toFixed(1),+x.duration.toFixed(1),+x.volume.toFixed(2)]);return a})()`;
    const a = await js(D); await js(`[..._m].filter(x=>!x.paused&&x.loop).forEach(x=>x.currentTime=x.duration-1)`); await nghi(3000); const b = await js(D);
    // iPhone: độ to đi qua LumaVol; tắt nhạc thì mọi bài phải dừng thật
    let ios = true; if (IOS) { const to = await js(`window.LumaVol?(LumaVol.khoa?[..._m].filter(x=>!x.paused&&x.loop).map(x=>+LumaVol.get(x).toFixed(2)):'không nhận ra máy khóa'):'game tự lo'`); if (++xongDo === TRANG.length) moCua(); await cua; await js(TAT); await nghi(2500); const con = await js(`[..._m].filter(x=>!x.paused&&x.loop).length`); ios = con === 0 && (to === 'game tự lo' || (Array.isArray(to) && to[0] > .1 && to[0] < .7)); console.log('      ', ten, 'độ to', JSON.stringify(to), '· sau khi tắt còn', con, 'bài kêu'); }
    const ok = ios && Array.isArray(a) && a.length === 1 && a[0][0] === tep && a[0][1] > 0 && Array.isArray(b) && b.length === 1 && b[0][1] > .3 && b[0][1] < 6;
    if (!ok) hong++; console.log(ok ? 'ĐẠT ' : 'HỎNG', ten, '·', JSON.stringify(a), '→ sau điểm nối', JSON.stringify(b), await js('document.hidden') ? 'BỊ CHE' : '', typeof loi === 'string' && loi.startsWith('LỖI') ? loi : ''); w.close();
  }));
  goc.close(); cr.kill(); may.close(); console.log(hong ? `HỎNG ${hong}` : 'NHẠC: ĐẠT'); process.exit(hong ? 1 : 0);
})();
