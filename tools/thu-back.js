#!/usr/bin/env node
/* Thử nút Back trong game (kit/back.js) bằng Chrome ẩn. Chạy: node tools/thu-back.js  → in từng bước, mã 1 nếu có bước hỏng.
   Mỗi bước: [việc làm trước khi Back (JS), điều phải đúng sau khi Back (JS)]. */
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const nghi = ms => new Promise(r => setTimeout(r, ms)), c = s => `document.querySelector('${s}').click()`, an = s => `(e=>!e||!!e.closest('[hidden]')||!e.getClientRects().length)(document.querySelector('${s}'))`, hien = s => '!' + an(s);
const HOI = hien('.cfm:not(.out)'), HETHOI = `!document.querySelector('.cfm:not(.out)')`, PLAZA = `/^\\/(index.html|sanh3d\\/.*)?$/.test(location.pathname)`;
const VE = [[``, HOI], [``, HETHOI], [``, HOI], [`~${c('.cfmOk')}`, PLAZA, 3500], [``, `history.length<17&&${PLAZA}`]];
const KB = {
  plaza: ['index.html?lobby=2d', [[c('#evBan'), an('#checkinOvl')], [c('[data-tab=settings]'), an('#settingsOvl')], [c('[data-tab=settings]') + ';' + c('#btnOpenCred'), an('#credOvl') + '&&' + hien('#settingsOvl')], ['', an('#settingsOvl')],
    [c('[data-tab=friends]'), an('#friendsOvl')], [`void LumaReward.show({title:'x',gold:1,hold:9000})`, `!document.querySelector('.lkRw:not(.out)')`], ['', `document.getElementById('lpBackT').style.opacity==='1'&&LumaBack.depth===0`]]],
  sanh3d: ['sanh3d/index.html', [[c('#btnGold'), `!document.getElementById('panel').classList.contains('on')`], [c('#btnMe'), `!document.getElementById('panel').classList.contains('on')`], ['', `document.getElementById('lpBackT').style.opacity==='1'&&LumaBack.depth===0`]], 9000],
  fish: ['fish/index.html', [[c('.rTabs [data-tab=shop]'), `document.querySelector('.reef').dataset.view==='tank'`], [c('#openOptions'), an('#options')], [c('[data-tank-list]'), an('#fishDetail')], ...VE]],
  blocks: ['blocks/index.html', [[c('#setBtn'), hien('#goBtn')], [c('#goBtn'), hien('#chModeBtn')], [c('#decoBtn'), hien('#chModeBtn')], ['', HOI], ['', hien('#chModeBtn') + '&&' + HETHOI], [`~${c('#chModeBtn')};${c('.cfmOk')}`, hien('.mChip')], ...VE]],
  swim: ['swim/index.html', [[c('#goBtn'), hien('#overlay')], ['', HOI], [`~${c('.cfmOk')}`, hien('.fishPick')], ...VE], 3500],
  bonbon: ['bonbon/index.html', [[`(document.querySelector('[data-lv]')||{click(){}}).click()`, hien('.lvMap')], ...VE]],
  poker: ['poker/index.html', [[c('#ltabs [data-pg=Shop]'), hien('#pgHome')], [c('#ltabs [data-pg=Shop]') + `;new Promise(r=>setTimeout(()=>{${c('.shi')};setTimeout(r,500)},900))`, an('#shDet') + '&&' + hien('#pgShop')], ['', hien('#pgHome')], [c('#lSet'), an('#settings.on')], [c('#evRules'), an('#rulesModal.on')],
    [c('#lGold'), an('.panel')], [c('#onJoin'), an('.panel')], [c('#rooms .room'), an('#buyin')], [c('#rooms .room') + `;new Promise(r=>setTimeout(()=>{${c('#biGo')};setTimeout(r,2500)},300))`, hien('#leaveP')], ['', an('#leaveP') + '&&' + hien('#table')], [c('#tHands'), an('#handsP.on')], ['', hien('#leaveP')], [`~${c('#lvGo')}`, hien('#pgHome')], ...VE], 2500]
};
const T = process.argv[2];
if (!T) Promise.all(Object.keys(KB).map((k, i) => new Promise(r => spawn(process.execPath, [__filename, k, String(i)], { stdio: 'inherit' }).on('exit', r)))).then(m => { const h = m.some(Boolean); console.log(h ? 'CÓ BƯỚC HỎNG' : 'TẤT CẢ ĐẠT'); process.exit(h ? 1 : 0); });
else (async () => {
  const CONG = 9600 + +(process.argv[3] || 0), GOC = path.join(__dirname, '..'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lpback-')), KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml' };
  const sv = require('http').createServer((q, r) => { let p = path.join(GOC, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith(path.sep)) p += 'index.html'; if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': KIEU[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(CONG + 100, '127.0.0.1');
  const ch = spawn(CHROME, ['--headless=new', '--remote-debugging-port=' + CONG, '--user-data-dir=' + dir, '--no-first-run', '--enable-unsafe-swiftshader', 'about:blank'], { stdio: 'ignore' });
  let hong = 0;
  try {
    let tg; for (let i = 0; i < 50 && !tg; i++) { await nghi(200); try { tg = (await (await fetch('http://127.0.0.1:' + CONG + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
    const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.method === 'Runtime.exceptionThrown') { hong++; const x = d.params.exceptionDetails; console.log(T, 'LỖI TRANG', x.url, x.lineNumber, (x.exception || {}).description); } if (d.id) { cho.get(d.id)(d.result || {}); cho.delete(d.id); } };
    const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true }); return r.exceptionDetails ? 'LỖI ' + ((r.exceptionDetails.exception || {}).description || '').split('\n')[0] : r.result && r.result.value; };
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Network.setBlockedURLs', { urls: ['*workers.dev*', '*accounts.google.com*'] });
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: "try{localStorage.setItem('lpGuide',JSON.stringify({off:1}))}catch(e){}" });
    await cmd('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    const [url, buoc, dau] = KB[T]; await cmd('Page.navigate', { url: 'http://127.0.0.1:' + (CONG + 100) + '/' + url }); await nghi(dau || 2500);
    for (const [i, [truoc, sau, doi]] of buoc.entries()) {
      const khongBack = truoc[0] === '~';               // bước chỉ bấm, không Back
      const t = truoc ? await js(khongBack ? truoc.slice(1) : truoc) : 0; if (truoc) await nghi(450);
      if (truoc) { for (const type of ['keyDown', 'keyUp']) await cmd('Input.dispatchKeyEvent', { type, key: 'Shift', code: 'ShiftLeft', windowsVirtualKeyCode: 16 }); await nghi(60); }   // như một lần chạm thật: nạp lại đệm
      if (!khongBack) await js('history.back()');
      let ok; for (let k = 0; k < (doi || 1500) / 150 && ok !== true; k++) { await nghi(150); ok = await js(sau); }
      if (ok !== true || String(t).startsWith('LỖI')) { hong++; console.log(T, 'HỎNG bước', i + 1, '|', truoc.slice(0, 90), '|', sau.slice(0, 110), '→', ok, t || '', await js('location.pathname+" "+LumaBack.depth')); }
      await nghi(250);
    }
    console.log(T, hong ? 'hỏng ' + hong : 'đạt ' + buoc.length + ' bước'); ws.close();
  } catch (e) { hong++; console.log(T, e.message); }
  ch.kill(); sv.close(); setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {} process.exit(hong ? 1 : 0); }, 400);
})();
