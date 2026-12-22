#!/usr/bin/env node
/* Luật "mỗi màn tối đa MỘT nút vàng khối" (Sếp chốt 22/12/2026). Mở từng màn bằng Chrome ẩn ở 3 cỡ điện thoại, đếm nút vàng khối đang thấy, chạy audit-ui, chụp ảnh.
   Chạy: node tools/dem-nut-vang.js [thư-mục-ảnh] [390]  → mã 1 nếu có màn quá một nút. Thêm màn mới vào MAN. Biến CHI=card-rank: chỉ chạy các màn có tên bắt đầu như vậy; TIENG=en: tiếng Anh. */
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const OUT = process.argv[2], CO = [[360, 640], [390, 844], [412, 915]].filter(x => !process.argv[3] || +process.argv[3] === x[0]), PHAN = process.argv[4], SO = 6, CONG = 9720 + (+PHAN || 0), nghi = ms => new Promise(r => setTimeout(r, ms)), c = s => `document.querySelector('${s}').click()`;
const L = 'index.html?lobby=2d', P = 'poker/index.html';
// [tên, trang, [việc làm lần lượt], chờ tải]
const MAN = [
  ['sanh2d', L], ['sanh2d-cuoi', L, [`document.querySelectorAll('.zCard').forEach(e=>e.scrollIntoView({block:'center'}))`]], ['diemdanh', L, [c('#evBan')]], ['vongquay', L, [c('#lkBan')]], ['nhiemvu', L + '&open=quests'], ['thanhtuu', L + '&open=quests', [c('[data-qt=ach]')]], ['thanhtuu-bonbon', L + '&open=quests', [c('[data-qt=ach]'), c('.achLoc [data-g=bonbon]')]],
  ['caidat', L + '&open=settings'], ['hoso', L, [c('#lMe')]], ['hoso-hang', L, [`(()=>{const d=Math.floor((Date.now()+252e5)/864e5),wk=new Date((d-(d+3)%7)*864e5).toISOString().slice(0,10);localStorage.setItem('lpRank',JSON.stringify({st:{r:7,wk,p:1284.5,n:46,best:5},pos:12,N:50,q:[],due:[]}))})()`, c('#lMe')]],
  ['ghicong', L + '&open=settings', [c('#btnOpenCred')]], ['banbe', L, [c('[data-tab=friends]')]], ['khovang', L, [`(document.querySelector('[data-tab=vault]')||document.getElementById('btnGold')).click()`]],
  ['hoi-doivang', L, [`void LumaConfirm.ask({kicker:'ĐỔI VÀNG',title:'+3.000 Chip',lines:['Đổi một chiều.'],cost:1,gold:9,okText:'ĐỔI NGAY'})`]], ['hoi-huyban', L, [`void LumaConfirm.ask({kicker:'BẠN BÈ',title:'Hủy kết bạn với An?',lines:['Hai bên sẽ không còn thấy nhau.'],okText:'HỦY KẾT BẠN',cancelText:'Thôi',giu:true})`]],
  ['sanh3d', 'sanh3d/index.html', [], 9000],
  ['blocks', 'blocks/index.html'], ['blocks-trangtri', 'blocks/index.html', [c('#decoBtn')]], ['blocks-dung', 'blocks/index.html', [c('#goBtn'), `document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape',bubbles:true}))`]], ['blocks-dung-hoi', 'blocks/index.html', [c('#goBtn'), 'history.back()', c('#chModeBtn')]],
  ['swim', 'swim/index.html', [], 4500], ['swim-tap', 'swim/index.html', [`[...document.querySelectorAll('#overlay button')].find(b=>/tập/i.test(b.textContent+(b.getAttribute('aria-label')||''))).click()`], 4500], ['swim-hoi', 'swim/index.html', [c('#goBtn'), 'history.back()'], 4500],
  ['reef', 'fish/index.html'], ['reef-cuahang', 'fish/index.html', [c('.rTabs [data-tab=shop]')]], ['reef-roi', 'fish/index.html', ['void LumaConfirm.leave()']],
  ['bonbon', 'bonbon/index.html'],
  ['card', P], ['card-shop', P, [c('#ltabs [data-pg=Shop]')]], ['card-mon', P, [c('#ltabs [data-pg=Shop]'), c('.shi')]], ['card-caidat', P, [c('#lSet')]], ['card-luat', P, [c('#evRules')]], ['card-rank', P, [c('#ltabs [data-pg=Rank]')]], ['card-rank-cuoi', P, [c('#ltabs [data-pg=Rank]'), `document.querySelector('#rkDai [data-r="19"]').click()`, `document.querySelector('.rcut.down').scrollIntoView({block:'center'})`]], ['card-rank-thuong', P, [c('#ltabs [data-pg=Rank]'), c('#rkGift')]], ['card-rank-luat', P, [c('#ltabs [data-pg=Rank]'), c('#rkInfo')]], ['card-rank-tongket', P, [`(S=>{S.due=[{wk:'2026-12-21',r:18,nr:16,pos:2,n:50,p:1311,chips:32000,gold:5,loc:1}]})(G.rank.state());G.rank.tongKet()`]], ['card-rank-1', P, [c('#ltabs [data-pg=Rank]'), `document.querySelector('#rkDai [data-r="1"]').click()`]], ['card-rank-ruongmo', P, [`(S=>{S.due=[{wk:'2026-12-21',r:4,nr:3,pos:1,n:50,p:2411,chips:1450000,gold:73,loc:1}]})(G.rank.state());G.rank.tongKet()`, `document.querySelector('.rkTK').classList.add('mo')`]],
  ['card-rank-khung', P, [`(S=>{localStorage.removeItem('lpWallet');G.api.W().owned={};S.st.fw=1;S.st.best=1;S.champ=LP_RANK.addWeek(S.st.wk,-1)})(G.rank.state());G.rank.tongKet()`, `document.querySelector('.lkRw').click()`]], ['card-rank-khungshop', P, [`(S=>{localStorage.removeItem('lpWallet');G.api.W().owned={};S.st.fw=1;S.st.best=1;S.champ=LP_RANK.addWeek(S.st.wk,-1)})(G.rank.state());G.rank.tongKet()`, `document.querySelector('.lkRw').click()`, c('#ltabs [data-pg=Shop]'), `[...document.querySelectorAll('#shTabs button')].find(b=>b.dataset.c==='frame').click();document.getElementById('shopList').scrollIntoView()`]], ['card-hoso', P, [c('#lProf')]], ['card-vang', P, [c('#lGold')]], ['card-vaoban', P, [c('#rooms .room')]], ['card-roiban', P, [c('#rooms .room'), c('#biGo'), 'new Promise(r=>setTimeout(r,2000))', c('#tLeave')]]
];
// nút vàng khối = nền chuyển sắc đặc của --lk-gold, đang thấy và nằm trong màn, không bị lớp khác phủ
const DEM = `[...document.querySelectorAll('button,a,[role=button],.go,.zBtn')].filter(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();if(!/rgb\\(255, 244, 203\\)/.test(s.backgroundImage)||!r.width||s.visibility==='hidden'||r.bottom<=0||r.top>=innerHeight||r.right<=0||r.left>=innerWidth)return false;const x=Math.min(innerWidth-1,Math.max(0,(r.left+r.right)/2)),y=Math.min(innerHeight-1,Math.max(0,(r.top+r.bottom)/2)),t=document.elementFromPoint(x,y);return !t||e.contains(t)||(t.contains(e)&&!t.matches('.ovl,.modal,.cfm,#stage'))}).map(e=>(e.id?'#'+e.id:'.'+e.className)+' '+e.textContent.trim().slice(0,24))`;
// nút (không phải nút vàng khối) mà vẫn có nền/viền: in ra để rà, không tính là hỏng (công tắc, ô bàn chơi có thể có nền)
const NEN = `[...new Set([...document.querySelectorAll('button,a,.go')].filter(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();if(!r.width||s.visibility==='hidden'||/rgb\\(255, 244, 203\\)/.test(s.backgroundImage)||/url\\(/.test(s.backgroundImage))return false;const t=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);if(!t||!e.contains(t))return false;return s.backgroundImage!=='none'||!/, 0\\)$|transparent/.test(s.backgroundColor)||(parseFloat(s.borderTopWidth)>0&&s.borderTopStyle!=='none'&&!/, 0\\)$/.test(s.borderTopColor))}).map(e=>(e.id?'#'+e.id:'.'+e.className)))].slice(0,12)`;
// chạy song song: chia đều các màn cho SO cửa sổ Chrome
if (PHAN === undefined) Promise.all([...Array(SO).keys()].map(i => new Promise(r => spawn(process.execPath, [__filename, OUT || '', process.argv[3] || '', String(i)], { stdio: 'inherit' }).on('exit', r)))).then(m => { const h = m.some(Boolean); console.log(h ? 'HỎNG' : 'ĐẠT'); process.exit(h ? 1 : 0); });
else (async () => {
  const GOC = path.join(__dirname, '..'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lpvang-')), KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', woff2: 'font/woff2' };
  const sv = require('http').createServer((q, r) => { const p = path.join(GOC, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': KIEU[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(CONG + 100, '127.0.0.1');
  const ch = spawn(CHROME, [...require('./cua-so.js')(+PHAN || 0), '--mute-audio', '--remote-debugging-port=' + CONG, '--user-data-dir=' + dir, '--no-first-run', '--enable-unsafe-swiftshader', 'about:blank'], { stdio: 'ignore' });
  let hong = 0;
  try {
    let tg; for (let i = 0; i < 50 && !tg; i++) { await nghi(200); try { tg = (await (await fetch('http://127.0.0.1:' + CONG + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
    const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { cho.get(d.id)(d.result || {}); cho.delete(d.id); } };
    const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(((r.exceptionDetails.exception || {}).description || 'lỗi').split('\n')[0]); return r.result && r.result.value; };
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Network.setBlockedURLs', { urls: ['*workers.dev*', '*accounts.google.com*'] });
    // hồ sơ giả đủ thưởng chờ + tắt hướng dẫn, để các nút nhận đều hiện
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `try{if('${process.env.TIENG || ''}')localStorage.setItem('lpPrefs',JSON.stringify({lang:'${process.env.TIENG || ''}'}));localStorage.setItem('lpGuide',JSON.stringify({off:1}));if(!localStorage.lpBlocksState)localStorage.setItem('lpBlocksState',JSON.stringify({games:60,lines:600,best:9000}));if(!localStorage.lpFishState)localStorage.setItem('lpFishState',JSON.stringify({soldTotal:25,ordersDone:3}))}catch(e){}` });
    const VIEC = CO.flatMap(x => MAN.filter(m => !process.env.CHI || m[0].startsWith(process.env.CHI)).map(m => [x, m])).filter((_, i) => i % SO === +PHAN);
    for (const [[w, h], [ten, url, viec, doi]] of VIEC) {
      const n = ten + '-' + w; let v = [], a = '', loi = '', nen = [];
      await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true });
      await cmd('Page.navigate', { url: 'http://127.0.0.1:' + (CONG + 100) + '/' + url }); await nghi(doi || 2300);
      try { for (const x of viec || []) { for (let k = 0; ; k++) { try { await js(x); break; } catch (e) { if (k > 11 || !/reading 'click'/.test(e.message)) throw e; await nghi(400); } } await nghi(900); }   // máy bận thì nút hiện muộn: chờ tối đa 5 giây
        v = await js(DEM); nen = await js(NEN); a = String(await js(`(async()=>{const r=(0,eval)(await (await fetch('/tools/audit-ui.js')).text());return typeof r==='string'?r:JSON.stringify(r)})()`)); } catch (e) { loi = e.message; }
      if (OUT) fs.writeFileSync(path.join(OUT, n + '.jpg'), Buffer.from((await cmd('Page.captureScreenshot', { format: 'jpeg', quality: 80 })).data, 'base64'));
      if (v.length > 1 || loi) hong++;
      console.log((v.length > 1 ? 'QUÁ ' : loi ? 'LỖI ' : 'ok   ') + n + ' | ' + v.length + ' ' + JSON.stringify(v) + (loi ? ' | ' + loi : '') + (nen.length ? ' | có nền: ' + nen.join(' ') : '') + (/KHÔNG THẤY LỖI/.test(a) ? '' : ' | audit: ' + a.replace(/\n/g, ' ; ').slice(0, 260)));
    }
    ws.close();
  } catch (e) { hong++; console.log(e.message); }
  ch.kill(); sv.close(); setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {} process.exit(hong ? 1 : 0); }, 400);
})();
