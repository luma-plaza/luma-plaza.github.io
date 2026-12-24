#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Thử hệ Rank của Card bằng Chrome ẩn, chơi ván thật: node tools/thu-rank.js [thư-mục-ảnh]  (khoảng 1 phút, bốn bài chạy song song)
   van: chơi một ván, thẻ kết ván có điểm rank, tải lại còn điểm · roi: rời giữa ván vẫn trừ điểm · tuan: sang tuần, tổng kết, nhận thưởng đúng một lần
   giai: rời Sit & Go đang chơi thì trừ 10 điểm. Không gọi máy chủ thật (máy chủ thử ở server/test-rank.mjs). */
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p => fs.existsSync(p));
const OUT = process.argv[2] || '', BAI = ['van', 'roi', 'tuan', 'giai'], PHAN = process.argv[3], CONG = 9860 + BAI.indexOf(PHAN), nghi = ms => new Promise(r => setTimeout(r, ms));
if (!PHAN) Promise.all(BAI.map(b => new Promise(r => spawn(process.execPath, [__filename, OUT, b], { stdio: 'inherit' }).on('exit', r)))).then(m => { const h = m.some(Boolean); console.log(h ? 'RANK: HỎNG' : 'RANK: ĐẠT'); process.exit(h ? 1 : 0); });
else (async () => {
  const GOC = path.join(__dirname, '..'), dir = require('./cua-so.js').dir('lprank-'), KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2' };
  const sv = require('http').createServer((q, r) => { const p = DUONG.join(decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': KIEU[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(CONG + 50, '127.0.0.1');
  const ch = spawn(CHROME, [...require('./cua-so.js')(BAI.indexOf(PHAN)), '--mute-audio', '--remote-debugging-port=' + CONG, '--user-data-dir=' + dir, '--no-first-run', '--enable-unsafe-swiftshader', 'about:blank'], { stdio: 'ignore' });
  let hong = 0; const ok = (c, t, x) => { if (!c) hong++; console.log((c ? 'ok   ' : 'HỎNG ') + PHAN + ': ' + t + (c ? '' : ' ' + JSON.stringify(x))); };
  try {
    let tg; for (let i = 0; i < 60 && !tg; i++) { await nghi(200); try { tg = (await (await fetch('http://127.0.0.1:' + CONG + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
    const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.method === 'Runtime.exceptionThrown') { const x = d.params.exceptionDetails; ok(false, 'lỗi trang', (x.exception || {}).description || x.text); } if (d.id) { cho.get(d.id)(d.result || {}); cho.delete(d.id); } };
    const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(((r.exceptionDetails.exception || {}).description || 'lỗi').split('\n')[0]); return r.result && r.result.value; };
    const doi = async (s, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (await js(s)) return true; await nghi(150); } return false; };
    const anh = async n => { if (OUT) fs.writeFileSync(path.join(OUT, 'rank-' + n + '.jpg'), Buffer.from((await cmd('Page.captureScreenshot', { format: 'jpeg', quality: 85 })).data, 'base64')); };
    const mo = async () => { await cmd('Page.navigate', { url: `http://127.0.0.1:${CONG + 50}/poker/index.html` }); await nghi(500); await doi(`!!(window.G&&G.rank&&!document.getElementById('lobby').hidden)`, 15000); await nghi(1500); };
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Network.setBlockedURLs', { urls: ['*workers.dev*', '*accounts.google.com*'] });
    await cmd('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    const LECH = PHAN === 'tuan' ? 14 : 0;                  // bài "tuan": đồng hồ chạy sớm 14 ngày, sổ còn ở tuần 28/12
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('lpPokerTut','2');localStorage.setItem('lpTuoi','{"n":"lon","t":0}');localStorage.setItem('lpGuide',JSON.stringify({off:1}));localStorage.setItem('lpFrOff','1');}catch(e){}
      if(${LECH}){const D0=Date,L=${LECH}*864e5;window.Date=class extends D0{constructor(...a){a.length?super(...a):super(D0.now()+L)}static now(){return D0.now()+L}};
        if(!localStorage.lpRank)localStorage.setItem('lpRank',JSON.stringify({st:{r:15,wk:'2026-12-28',p:9000,n:60,d:'2026-12-30',dn:9,od:0,idle:0,best:15},q:[],due:[],dv:'thu'}))}` });
    const st = () => js(`G.rank.st()`), ban = `document.querySelector('.room.tile').click()`, choi = async () => { await js(ban); await nghi(900); await js(`document.getElementById('biGo').click()`); };
    const BAM = `!document.getElementById('actions').classList.contains('off')`;
    await mo();
    if (PHAN === 'van') {
      await doi(`!!document.querySelector('#lMyLv .huy')`, 6000); ok(await js(`!!document.querySelector('#lMyLv .huy')&&!/Cấp/.test(document.querySelector('.ltop').textContent)`), 'sảnh có huy hiệu rank, không còn chữ Cấp');
      await js(`(w=>{w.owned['frame-champ']=Date.now()+864e5;G.api.ECO.equip(w,'frame-champ');G.api.saveW();G.reskin()})(G.api.W())`); await nghi(400); await anh('sanh');
      await choi(); await doi(`document.querySelectorAll('#table .seat .lv .huy').length>2`, 8000); await nghi(1200); await anh('ban');
      ok(await js(`[...document.querySelectorAll('#table .seat .lv')].every(e=>e.hidden||e.querySelector('.huy'))`), 'ghế nào cũng hiện huy hiệu rank');
      let xong = false; for (let i = 0; i < 800 && !xong; i++) { await js(`${BAM}&&document.getElementById('aCall').click()`); xong = await js(`!document.getElementById('handEnd').hidden&&!!document.querySelector('#handEnd .heR')`); await nghi(150); }
      ok(xong, 'thẻ kết ván có dòng điểm rank'); await anh('ketvan'); await nghi(1500); await anh('ketvan2'); ok(await js(`getComputedStyle(document.getElementById('coach')).visibility==='hidden'||document.getElementById('coach').hidden`), 'thẻ AI không đè thẻ kết ván'); const a = await st(), dong = await js(`(document.querySelector('#handEnd .heR b')||{}).textContent`);
      ok(a.n >= 1 && Math.abs(+String(dong).replace('−', '-').replace(',', '.') - (a.p - 1000)) < .11, 'ván vừa chơi được cộng/trừ điểm (' + dong + ', còn ' + a.p + ')', a);
      await mo(); const b = await st(); ok(b.n >= a.n && (b.p === a.p || b.n > a.n), 'tải lại trang: điểm còn nguyên', [a, b]);
    }
    if (PHAN === 'roi') {
      await choi(); let den = false;                          // chờ tới lượt mình mà đã có chip trong pot: ván đứng yên ở đó, không kịp kết thúc trước lúc bấm Rời
      for (let i = 0; i < 700 && !den; i++) { den = await js(`${BAM}&&!!(G.T.hand&&!G.T.hand.done&&G.T.hand.p[0]&&G.T.hand.p[0].total>0)`); if (!den) { await js(`${BAM}?document.getElementById('aCall').click():!document.getElementById('handEnd').hidden&&document.querySelector('#handEnd .heGo')&&document.querySelector('#handEnd .heGo').click()`); await nghi(120); } }
      const a = await st(), bo = await js(`G.T.hand.p[0].total/G.T.bb`); await js(`document.getElementById('tLeave').click()`); await nghi(700); await js(`document.querySelector('.cfmOk').click()`); await nghi(900);
      const b = await st(); ok(den && b.n === a.n + 1 && Math.abs(a.p - b.p - bo) < .11, 'rời giữa ván: trừ đúng số đã bỏ vào pot (' + bo + ' BB)', [a, b, bo]);
    }
    if (PHAN === 'tuan') {
      ok(await doi(`!!document.querySelector('.rkTK')`, 6000) || await js(`G.rank.tongKet(),!!document.querySelector('.rkTK')`), 'mở Card tuần mới: hiện tổng kết tuần', await js(`JSON.stringify(G.rank.state())`)); await nghi(1800); await anh('tongket');
      const a = await st(), d = await js(`G.rank.state().due[0]`), v0 = await js(`[G.api.W().chips,G.api.W().gold]`); ok(a.r === 13 && a.p === 1000 && a.n === 0 && d && d.pos === 1 && d.chips > 0, 'đứng đầu rank 15 thì lên hai rank, điểm về 1000', [a, d]);
      await js(`document.getElementById('rkOk').click()`); await nghi(900); const v1 = await js(`[G.api.W().chips,G.api.W().gold]`); ok(d && v1[0] - v0[0] === d.chips && v1[1] - v0[1] === d.gold, 'nhận đúng thưởng', [v0, v1]);
      await mo(); await nghi(1500); const v2 = await js(`[G.api.W().chips,G.api.W().gold,!!document.querySelector('.rkTK')]`); ok(v2[0] === v1[0] && v2[1] === v1[1] && !v2[2], 'tải lại: không nhận lần hai', v2);
    }
    if (PHAN === 'giai') {
      await js(`__lp.startSession('sng',__lp.MD.SNG[0])`); await doi(`!document.getElementById('sngGo').hidden`, 20000); await js(`document.getElementById('sngGo').click()`); await nghi(700); await js(`document.querySelector('.cfmOk').click()`);
      ok(await doi(`!!(G.sng&&G.sng.started&&G.T.hand)`, 8000), 'giải bắt đầu và chia bài');
      const a = await st(); await js(`document.getElementById('tLeave').click()`); await nghi(700); await js(`document.querySelector('.cfmOk')&&document.querySelector('.cfmOk').click()`); await nghi(900);
      const b = await st(); ok(Math.abs(a.p - b.p - 10) < .01, 'rời giải đang chơi: trừ 10 điểm', [a, b]);
    }
    ws.close();
  } catch (e) { ok(false, 'hỏng giữa chừng', e.message); }
  ch.kill(); sv.close(); setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {} process.exit(hong ? 1 : 0); }, 400);
})();
