#!/usr/bin/env node
/* Thử Bonbon bằng Chrome ẩn: không mất kết quả khi tắt trang, ván dở mở lại đúng, số trên quầy khớp luật.
   Chạy: node tools/thu-bonbon.js   → in từng mục, mã 1 nếu có mục hỏng (khoảng 1 phút, các mục chạy song song) */
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const GOC = path.join(__dirname, '..'), nghi = ms => new Promise(r => setTimeout(r, ms));
const KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', m4a: 'audio/mp4', woff2: 'font/woff2', svg: 'image/svg+xml' };
const VI = `JSON.parse(localStorage.lpSharedWallet||'{"gold":5}').gold`, SAO = i => `(JSON.parse(localStorage.lpBonbonState).levels[BONBON_LEVELS[${i}].id]||0)`;
// tự chơi tới khi luật báo hết ván, không chờ phần diễn của nước cuối
const CHOI = dk => `(async()=>{const D=BONBON_DEBUG,ng=ms=>new Promise(r=>setTimeout(r,ms)),t0=performance.now();while(!(${dk})&&performance.now()-t0<50000){const h=D.M.hint(D.g);if(!h)break;D.tryMove(h.a,h.b);if(${dk})break;while(D.busy)await ng(16)}return D.g.over+','+D.g.won+','+D.g.movesUsed})()`;
const DEMAN = i => `localStorage.setItem('lpBonbonState',JSON.stringify({v:1,levels:Object.fromEntries(BONBON_LEVELS.slice(0,${i}).map(l=>[l.id,1])),day:'',goldToday:0}));localStorage.removeItem('lpBonbonVan')`;
const MUC = {
  // thắng rồi tắt trang ngay khi phần diễn cuối còn chạy: đủ sao, Vàng cộng đúng một lần
  'tat-luc-thang': async (b, sai) => {
    for (let lan = 0; lan < 4; lan++) {
      await b.js(DEMAN(1)); await b.mo(); await b.js('BONBON_DEBUG.start(1)'); const v0 = await b.js(VI);
      const r = await b.js(CHOI('D.g.over')); if (!/true,true/.test(r)) continue;
      const dien = await b.js('BONBON_DEBUG.busy'), sao = await b.js(SAO(1)), v1 = await b.js(VI);
      await b.mo(); const s2 = await b.js(SAO(1)), v2 = await b.js(VI);
      if (!dien || !sao || v1 - v0 !== sao || s2 !== sao || v2 !== v1) sai(JSON.stringify({ dien, sao, v0, v1, s2, v2 }));
      if (await b.js('localStorage.lpBonbonVan')) sai('ván đã xong mà còn lưu ván dở');
      return `sao ${sao}, Vàng ${v0} → ${v1}, mở lại vẫn ${v2}`;
    }
    sai('4 ván không ván nào thắng');
  },
  // đi vài nước, dùng Nước cứu, tắt giữa lúc đang nổ → mở lại đúng ván; rời game không hỏi, chơi lại vẫn hỏi
  'van-do': async (b, sai) => {
    await b.js(DEMAN(9)); await b.mo(); await b.js('BONBON_DEBUG.start(6)'); await b.js(CHOI('D.g.movesUsed>=3||D.g.over')); 
    for (let i = 0; i < 80 && await b.js('BONBON_DEBUG.busy'); i++) await nghi(100);
    await b.js(`document.getElementById('btnUndo').click()`); await b.js(CHOI('D.g.movesUsed>=3||D.g.over'));
    const G = `JSON.stringify([BONBON_DEBUG.g.lv.id,BONBON_DEBUG.g.moves,BONBON_DEBUG.g.score,BONBON_DEBUG.g.rs,BONBON_DEBUG.g.undoLeft,BONBON_DEBUG.g.cells])`, a = await b.js(G);
    await b.mo(); const c = await b.js(G); if (a !== c) sai('ván mở lại khác ván cũ'); if (await b.js(`!document.getElementById('ovl').hidden`)) sai('mở lại không vào thẳng bàn');
    if (await b.js('LumaConfirm.risky()')) sai('ván đã giữ mà rời game vẫn báo mất'); await b.js(`document.getElementById('btnRestart').click()`); await nghi(200);
    if (!await b.js(`!!document.querySelector('.cfm:not(.out)')`)) sai('chơi lại không hỏi'); await b.js(`document.querySelector('.cfmOk').click()`); await nghi(400);
    if (await b.js('BONBON_DEBUG.g.movesUsed') || await b.js('localStorage.lpBonbonVan')) sai('chơi lại rồi mà ván cũ còn'); return 'mở lại đúng ' + JSON.parse(a).slice(0, 3).join(' / ');
  },
  // Thử thách ngày: mở lại đúng ván, xong chỉ tính một lần thử
  'ngay': async (b, sai) => {
    await b.js(DEMAN(5)); await b.mo(); await b.js(`document.querySelector('[data-go=daily]').click()`); await nghi(300); await b.js(CHOI('D.g.movesUsed>=2')); const d = await b.js('BONBON_DEBUG.g.score');
    await b.mo(); if (await b.js('BONBON_DEBUG.g.score') !== d || !await b.js('!!BONBON_DEBUG.g.lv.daily')) sai('không mở lại được ván ngày');
    const r = await b.js(CHOI('D.g.over')); await b.mo(); const s = JSON.parse(await b.js('JSON.stringify(JSON.parse(localStorage.lpBonbonState).daily)')); if (s.tries !== 1 || s.won !== /true,true/.test(r)) sai(JSON.stringify(s) + r); return JSON.stringify(s);
  },
};
async function chay(ten, fn, i) {
  const CONG = 18810 + i, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bbt-')); let loi = 0; const sai = t => { loi++; console.log('HỎNG', ten + ':', t); };
  const sv = require('http').createServer((q, r) => { const p = path.join(GOC, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': KIEU[p.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(p).pipe(r); }).listen(CONG + 100, '127.0.0.1');
  const ch = spawn(CHROME, ['--headless=new', '--remote-debugging-port=' + CONG, '--user-data-dir=' + dir, '--no-first-run', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
  try {
    let tg; for (let k = 0; k < 120 && !tg; k++) { await nghi(200); try { tg = (await (await fetch('http://127.0.0.1:' + CONG + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
    const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.method === 'Runtime.exceptionThrown') sai('lỗi trang ' + JSON.stringify(d.params.exceptionDetails).slice(0, 400)); if (cho.has(d.id)) { cho.get(d.id)(d.result || {}); cho.delete(d.id); } };
    const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(s.slice(0, 90) + ' → ' + ((r.exceptionDetails.exception || {}).description || '').slice(0, 300)); return r.result.value; };
    const mo = async () => { await cmd('Page.navigate', { url: 'http://127.0.0.1:' + (CONG + 100) + '/bonbon/index.html?fx=1&n=' + Date.now() }); await nghi(300); for (let k = 0; k < 60; k++) { try { if (await js('!!(window.BONBON_DEBUG&&document.readyState==="complete")')) break; } catch (e) {} await nghi(100); } await nghi(300); };
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('lpGuide',JSON.stringify({off:1}))}catch(e){}` });
    await mo(); const kq = await fn({ js, mo }, sai); if (!loi) console.log('ĐẠT', ten + ':', kq || ''); ws.close();
  } catch (e) { sai(e.message); } finally { sv.close(); ch.kill(); await nghi(500); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); } catch (e) {} }
  return loi;
}
Promise.all(Object.entries(MUC).map(([t, f], i) => chay(t, f, i))).then(a => process.exit(a.some(Boolean) ? 1 : 0));
