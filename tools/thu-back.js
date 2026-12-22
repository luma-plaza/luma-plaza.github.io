#!/usr/bin/env node
/* Thử nút Back trong game (kit/back.js) bằng Chrome ẩn. Chạy: node tools/thu-back.js  → in từng bước, mã 1 nếu có bước hỏng.
   Mỗi bước: [việc làm trước khi Back (JS), điều phải đúng sau khi Back (JS)]. */
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const nghi = ms => new Promise(r => setTimeout(r, ms)), c = s => `document.querySelector('${s}').click()`, an = s => `(e=>!e||!!e.closest('[hidden]')||!e.getClientRects().length)(document.querySelector('${s}'))`, hien = s => '!' + an(s);
const HOI = hien('.cfm:not(.out)'), HETHOI = `!document.querySelector('.cfm:not(.out)')`, PLAZA = `/^\\/(index.html|sanh3d\\/.*)?$/.test(location.pathname)`;
// hỏi theo mức mất mát (kit/confirm.js): không có gì để mất thì Back / nút Plaza đi thẳng về sảnh
const VE = [['', PLAZA, 3500], ['', `history.length<17&&${PLAZA}`]];
const hoi = chu => `(e=>!!e&&e.textContent.includes('${chu}'))(document.querySelector('.cfm:not(.out)'))`, NUT = `~${c('.bxBack,.rBack,.rnBack')}`, OK = `~${c('.cfmOk')}`, NO = `~${c('.cfmNo')}`;
const nut = (o, t) => `~[...document.querySelectorAll('${o} button')].find(b=>b.textContent.includes('${t}')).click()`, cho = (dk, ms) => `new Promise(r=>{const t=Date.now(),i=setInterval(()=>{const b=document.getElementById('aCall');if(window.G&&G.L&&b&&b.getClientRects().length&&!(${dk}))b.click();if((${dk})||Date.now()-t>${ms}){clearInterval(i);r()}},60)})`;
const VAOBAN = `~new Promise(r=>{const i=setInterval(()=>{if(!document.querySelector('#rooms .room'))return;clearInterval(i);${c('#rooms .room')};setTimeout(()=>{${c('#biGo')};setTimeout(r,2500)},300)},100)})`;   // chờ sảnh vẽ xong phòng rồi mới bấm
const VI = `JSON.parse(localStorage.lpSharedWallet).chips`, CUOC = `(G.T&&G.T.hand&&!G.T.hand.done&&G.T.hand.p[0]&&G.T.hand.p[0].total>0)`;
// bảng Plaza mở ngay trên game (kit/bang.js): BANG(ô) = khung đã nạp xong và ô đó đang hiện; TRONG(mã) chạy mã trong khung
const BANG = o => `(()=>{const b=document.querySelector('#lpBang.ok iframe'),e=b&&b.contentDocument.querySelector('${o}');return !!e&&!e.hidden})()`, TAT = `!LumaBang.on`, TRONG = m => `document.querySelector('#lpBang iframe').contentWindow.eval(${JSON.stringify(m)})`;
const O3D = `/sanh3d/.test(location.pathname)`, O2D = `/^\\/(index\\.html)?$/.test(location.pathname)&&!window.lpDi`, BANG3D = o => `${O3D}&&document.getElementById('panel').classList.contains('on')&&(e=>!!e&&!e.hidden)(document.getElementById('panel').contentDocument.querySelector('${o}'))`;
const KB = {
  // đổi cách viết số / ngôn ngữ trong Cài đặt: bảng nhúng tự tải lại, phải hiện lại Cài đặt và sảnh, game vẫn bấm được (từng bị treo ở Sảnh 3D)
  'so-3d': ['sanh3d/index.html?open=settings', [['~1', BANG3D('#settingsOvl'), 9000], [`~document.getElementById('panel').contentDocument.querySelector('button[data-num=comma]').click()`, `JSON.parse(localStorage.lpPrefs).num==='comma'&&document.getElementById('panel').contentDocument.documentElement.dataset.num==='comma'&&` + BANG3D('#settingsOvl'), 7000],
    ['', O3D + `&&!document.getElementById('panel').classList.contains('on')&&SANH3D.mode==='idle'&&(19000).toLocaleString()==='19,000'`, 5000], [`~document.getElementById('btnGold').click()`, BANG3D('#vaultOvl'), 5000]], 3500],
  'ngu-3d': ['sanh3d/index.html?open=settings', [['~1', BANG3D('#settingsOvl'), 9000], [`~document.getElementById('panel').contentDocument.querySelector('button[data-lang=en]').click()`, `JSON.parse(localStorage.lpPrefs).lang==='en'&&` + BANG3D('#settingsOvl'), 7000], ['', O3D + `&&window.LpLang&&LpLang.isEn&&!!window.SANH3D&&SANH3D.mode==='idle'`, 12000]], 3500],
  'so-2d': ['index.html?lobby=2d&open=settings', [['~1', O2D + '&&' + hien('#settingsOvl'), 7000], [`~${c('button[data-num=comma]')}`, O2D + `&&document.documentElement.dataset.num==='comma'&&(19000).toLocaleString()==='19,000'&&document.readyState==='complete'&&` + hien('#settingsOvl'), 7000]]],
  'so-game': ['blocks/index.html', [['~' + c('#goBtn'), an('#overlay')], [`~LumaBang.open('events')`, BANG('#guideOvl'), 9000], [`~` + TRONG(`document.querySelector('#ltabs [data-tab=settings]').click()`), BANG('#settingsOvl'), 5000], [`~` + TRONG(`document.querySelector('button[data-num=comma]').click()`), `JSON.parse(localStorage.lpPrefs).num==='comma'&&document.querySelector('#lpBang iframe').contentDocument.documentElement.dataset.num==='comma'&&` + BANG('#settingsOvl'), 9000], ['', TAT + `&&/blocks/.test(location.pathname)`, 5000]]],
  // Đợt B: bảng mở tại chỗ, về đúng sảnh đã đi ra
  'bang-blocks': ['blocks/index.html', [['~' + c('#goBtn'), an('#overlay')], [`~LumaBang.open('settings')`, BANG('#settingsOvl') + '&&' + hien('#reBtn'), 9000], ['', TAT + '&&' + hien('#reBtn') + '&&/blocks/.test(location.pathname)'],
    [`~LumaFriendsLive.api.all()`, BANG('#friendsOvl'), 9000], ['~' + TRONG(`document.querySelector('#friendsOvl [data-close]').click()`), TAT], [`~LumaBang.open('quests')`, BANG('#guideOvl'), 9000],
    ['~' + TRONG(`parent.postMessage({lp:1,nav:new URL('swim/index.html',location.href).href},location.origin)`), TAT + '&&' + hoi('Sang game khác')], [NO, HETHOI + '&&/blocks/.test(location.pathname)']]],
  'bang-ngon-ngu': ['bonbon/index.html', [[`~window._cu=1;LumaBang.open('settings')`, BANG('#settingsOvl'), 9000], [`~localStorage.setItem('lpPrefs',JSON.stringify({num:'comma'}));LumaBang.close()`, `!window._cu&&/bonbon/.test(location.pathname)&&document.readyState==='complete'&&!!window.LumaBang&&TAT`.replace('TAT', TAT), 5000]]],
  'bang-3d': ['sanh3d/index.html', [[`~LumaScene.go('../poker/index.html')`, `/poker/.test(location.pathname)&&!!(window.G&&G.openQuests)&&sessionStorage.lpEnter==='poker'&&!LumaScene.busy`, 9000], [`~void G.openQuests()`, BANG('#guideOvl'), 9000], ['~' + TRONG(`document.querySelector('#guideOvl [data-close]').click()`), TAT],
    [`~void G.goPlaza()`, O3D + `&&document.readyState==='complete'`, 9000]], 9000],
  'bang-3d-sang-game': ['sanh3d/index.html', [[`~LumaScene.go('../bonbon/index.html')`, `/bonbon/.test(location.pathname)&&!!window.LumaBang&&!LumaScene.busy`, 9000], [`~LumaScene.go('../fish/index.html')`, `/fish/.test(location.pathname)&&!!window.LumaBang&&sessionStorage.lpEnter==='reef'&&!LumaScene.busy`, 9000], [`~${c('.rBack')}`, O3D, 9000]], 9000],
  'bang-link-3d': ['index.html?open=friends', [['~1', BANG3D('#friendsOvl') + '&&!location.search', 15000], ['', `${O3D}&&!document.getElementById('panel').classList.contains('on')`], [`~location.href='../index.html?open=quests'`, BANG3D('#guideOvl') + '&&!location.search', 20000]], 6000],
  'bang-2d': ['index.html?lobby=2d', [[`~LumaScene.go('blocks/index.html')`, `/blocks/.test(location.pathname)&&!!window.LumaBang&&!LumaScene.busy`, 7000], [`~${c('.bxBack')}`, O2D, 7000], [`~location.href='index.html?open=settings'`, O2D + '&&' + hien('#settingsOvl') + '&&!location.search', 7000], ['', O2D + '&&' + an('#settingsOvl')]]],
  // đã đăng nhập: Vàng kiếm ở game con phải được gửi lên, không bị số máy chủ đè; kiếm thêm trong lúc chờ cũng còn
  'vi-dang-nhap': ['index.html?lobby=2d', [[`~localStorage.lpPlazaAcct=JSON.stringify({token:'t',exp:Date.now()+9e7,email:'a@b.c'});location.reload()`, `document.readyState==='complete'&&${an('#acctOut')}`, 5000],
    [`~localStorage.lpSrvW='{"chips":20000,"gold":10}';localStorage.lpSharedWallet=JSON.stringify({chips:20000,gold:25,updatedAt:Date.now()+5});window._s={chips:20000,gold:10};window.fetch=async(u,o)=>{if(!/wallet/.test(u))throw 0;const b=o.body&&JSON.parse(o.body);if(b){_s.chips+=b.dChips||0;_s.gold+=b.dGold||0;localStorage.lpSharedWallet=JSON.stringify({chips:20000,gold:28,updatedAt:Date.now()+9})}return new Response(JSON.stringify({ok:true,seeded:true,..._s}))};document.getElementById('acctSync').click()`,
      `_s.gold===25&&JSON.parse(localStorage.lpSharedWallet).gold===28&&JSON.parse(localStorage.lpSrvW).gold===25`], [`~${c('#acctLogout')}`, `!localStorage.lpSrvW`]]],
  plaza: ['index.html?lobby=2d', [[c('#evBan'), an('#checkinOvl')], [c('[data-tab=settings]'), an('#settingsOvl')], [c('[data-tab=settings]') + ';' + c('#btnOpenCred'), an('#credOvl') + '&&' + hien('#settingsOvl')], ['', an('#settingsOvl')],
    [c('[data-tab=friends]'), an('#friendsOvl')], [`void LumaReward.show({title:'x',gold:1,hold:9000})`, `!document.querySelector('.lkRw:not(.out)')`], ['', `document.getElementById('lpBackT').style.opacity==='1'&&LumaBack.depth===0`]]],
  // xóa dữ liệu: bấm nhanh không xóa, thả sớm không xóa, giữ đủ mới xóa
  'plaza-xoa': ['index.html?lobby=2d', [[`~document.getElementById('acctDel').click()`, hoi('Xóa dữ liệu')], [OK, hoi('Xóa dữ liệu')], [`~(b=>{b.dispatchEvent(new PointerEvent('pointerdown'));setTimeout(()=>b.dispatchEvent(new PointerEvent('pointerup')),500)})(document.querySelector('.cfmOk'));new Promise(r=>setTimeout(r,1500))`, hoi('Xóa dữ liệu')], ['', HETHOI],
    [`~document.getElementById('acctDel').click();document.querySelector('.cfmOk').dispatchEvent(new PointerEvent('pointerdown'));new Promise(r=>setTimeout(r,1500))`, HETHOI]]],
  sanh3d: ['sanh3d/index.html', [[c('#btnGold'), `!document.getElementById('panel').classList.contains('on')`], [c('#btnMe'), `!document.getElementById('panel').classList.contains('on')`], ['', `document.getElementById('lpBackT').style.opacity==='1'&&LumaBack.depth===0`]], 9000],
  fish: ['fish/index.html', [[c('.rTabs [data-tab=shop]'), `document.querySelector('.reef').dataset.view==='tank'`], [c('#openOptions'), an('#options')], [c('#tankList'), an('#fishDetail')], ...VE]],
  blocks: ['blocks/index.html', [[c('#setBtn'), hien('#goBtn')], [c('#goBtn'), hien('#chModeBtn')], [c('#decoBtn'), hien('#chModeBtn')], ['', hoi('Đổi chế độ')], ['', hien('#chModeBtn') + '&&' + HETHOI], [`~${c('#chModeBtn')};${c('.cfmOk')}`, hien('.mChip')], ...VE]],
  'blocks-van': ['blocks/index.html', [['~' + c('#goBtn'), an('#overlay')], [NUT, hoi('Ván đang chơi sẽ bị bỏ')], [NO, HETHOI + '&&' + an('#overlay')], ['', hien('#reBtn')], ['~' + c('#reBtn'), hoi('Chơi lại từ đầu')], [NO, hien('#reBtn')], [`~${c('#reBtn')};${c('.cfmOk')}`, an('#overlay')], [NUT, HOI], [OK, PLAZA, 3500]]],
  'blocks-ngay': ['blocks/index.html', [[nut('.modes', 'Ngày'), HETHOI], ['~' + c('#goBtn'), an('#overlay')], [NUT, hoi('mất lượt hôm nay')], [NO, HETHOI], ['', hien('#reBtn')], ['~' + c('#reBtn'), hoi('Điểm hiện tại được tính')], [OK, hien('#homeBtn')], [NUT, PLAZA, 3500]]],
  swim: ['swim/index.html', [[c('#goBtn'), hien('#overlay')], ['', hoi('Về màn chờ')], [OK, hien('#caChon')], ...VE], 3500],
  'swim-van': ['swim/index.html', [['~' + c('#goBtn'), an('#overlay')], [NUT, hoi('Ván đang chơi sẽ bị bỏ')], [NO, HETHOI], ['', hien('#reBtn')], ['~' + c('#reBtn'), hoi('Chơi lại từ đầu')], [OK, an('#overlay')], [NUT, HOI], [OK, PLAZA, 3500]], 3500],
  'swim-ngay': ['swim/index.html', [['~' + c('#dayBtn'), hien('#backBtn')], ['~' + c('#goBtn'), an('#overlay')], [NUT, hoi('mất lượt hôm nay')], [OK, PLAZA, 3500]], 3500],
  xem: ['xem.html?c=AAAAAAAA', VE],
  bonbon: ['bonbon/index.html', [[`(document.querySelector('[data-lv]')||{click(){}}).click()`, hien('.lvMap')], ...VE]],
  'bonbon-van': ['bonbon/index.html', [['~' + c('[data-lv]'), an('#ovl') + '&&' + HETHOI], [`~BONBON_DEBUG.g.movesUsed=3;${c('.bxBack')}`, hoi('Màn đang chơi sẽ bị bỏ')], [NO, HETHOI], ['~' + c('#btnRestart'), hoi('Chơi lại từ đầu')], [NO, `BONBON_DEBUG.g.movesUsed===3`], ['', hien('.lvMap')], ['~' + c('[data-lv]'), hoi('Chơi lại từ đầu')], [OK, an('#ovl') + '&&BONBON_DEBUG.g.movesUsed===0'], [NUT, PLAZA, 3500]]],
  poker: ['poker/index.html', [[c('#ltabs [data-pg=Shop]'), hien('#pgHome')], [c('#ltabs [data-pg=Shop]') + `;new Promise(r=>setTimeout(()=>{${c('.shi')};setTimeout(r,500)},900))`, an('#shDet') + '&&' + hien('#pgShop')], ['', hien('#pgHome')], [c('#lSet'), an('#settings.on')], [c('#evRules'), an('#rulesModal.on')],
    [c('#lGold'), an('.panel')], [c('#onJoin'), an('.panel')], [c('#rooms .room'), an('#buyin')], [VAOBAN.slice(1), hoi('Rời bàn')], ['', HETHOI + '&&' + hien('#table')], [c('#tHands'), an('#handsP.on')], ['', hoi('Rời bàn')], [OK, hien('#pgHome')], ...VE], 2500],
  // giữa ván: tắt/tải lại trang mất đúng phần đã cược, không được trả như đầu ván
  'poker-tai-lai': ['poker/index.html', [[`~sessionStorage.c0=${VI};` + VAOBAN.slice(1), hien('#table')], [`~${cho(CUOC, 15000)}`, `${CUOC}&&JSON.parse(localStorage.lpSeat).chips===G.T.seats[0].stack`], [`~sessionStorage.cuoc=G.T.hand.p[0].total;location.reload()`, `!!sessionStorage.cuoc&&document.readyState==='complete'&&${hien('#pgHome')}&&!localStorage.lpSeat&&+sessionStorage.cuoc>0&&+sessionStorage.c0-${VI}===+sessionStorage.cuoc`, 6000]], 2500],
  // ở bàn → Cài đặt → Plaza: hỏi đúng chuyện chip, rời rồi thì chip trên bàn về ví
  // rời bàn rồi về Plaza: ví chung chỉ mất đúng phần đã cược, không cộng chip bàn hai lần
  'poker-roi-ban': ['poker/index.html', [[`~sessionStorage.c0=${VI};` + VAOBAN.slice(1), hien('#table')], [`~${cho(CUOC, 15000)}`, CUOC], [`~sessionStorage.cuoc=G.T.hand.p[0].total;${c('#tLeave')}`, hoi('chip đã cược vào pot sẽ mất')], [OK, hien('#pgHome')], ['', `${PLAZA}&&!localStorage.lpSeat&&+sessionStorage.c0-${VI}===+sessionStorage.cuoc`, 5000]], 2500],
  // mua VIP bằng Vàng phải qua hộp giá
  'poker-vip': ['poker/index.html', [[`~G.gold.have=()=>500;window._chi=0;G.gold.spend=n=>{_chi=n;return true};` + VAOBAN.slice(1), hien('#table')], [`~(()=>{const b=document.createElement('button');b.dataset.vip=LP_AITOOL.PLANS[0].id;document.getElementById('coachP').querySelector('*').closest('#coachP').appendChild(b);b.click()})()`, hoi('VIP') + '&&_chi===0'], [NO, HETHOI + '&&_chi===0']], 2500],
  'poker-ban-plaza': ['poker/index.html', [[`~sessionStorage.c0=${VI};` + VAOBAN.slice(1), hien('#table')], [`~${cho(CUOC, 15000)};`, CUOC], [`~LP.openSettings();${c('#setGoPlaza')}`, BANG('#settingsOvl') + '&&' + HETHOI + '&&G.paused()', 9000], ['', TAT + '&&' + hien('#table')], [`~void G.goPlaza()`, hoi('chip đã cược vào pot sẽ mất')], [`~sessionStorage.cuoc=G.T.hand.p[0].total;${c('.cfmOk')}`, `${PLAZA}&&!localStorage.lpSeat&&+sessionStorage.c0-${VI}===+sessionStorage.cuoc`, 5000]], 2500]
};
const T = process.argv[2];
if (!T) { const hang = Object.keys(KB).map((k, i) => [k, i]), ma = []; Promise.all([...Array(6)].map(async () => { while (hang.length) { const [k, i] = hang.shift(); ma.push(await new Promise(r => spawn(process.execPath, [__filename, k, String(i)], { stdio: 'inherit' }).on('exit', r))); } })).then(() => { const h = ma.some(Boolean); console.log(h ? 'CÓ BƯỚC HỎNG' : 'TẤT CẢ ĐẠT'); process.exit(h ? 1 : 0); }); }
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
      if (ok !== true || String(t).startsWith('LỖI')) { hong++; console.log(T, 'HỎNG bước', i + 1, '|', truoc.slice(0, 90), '|', sau.slice(0, 110), '→', ok, t || '', await js('location.pathname+" "+LumaBack.depth+" c0="+sessionStorage.c0+" cuoc="+sessionStorage.cuoc+" vi="+(localStorage.lpSharedWallet||"").slice(0,90)+" ghe="+localStorage.lpSeat+" sanh="+(window.SANH3D&&SANH3D.mode)+" en="+(window.LpLang&&LpLang.isEn)+" prefs="+localStorage.lpPrefs')); }
      await nghi(250);
    }
    console.log(T, hong ? 'hỏng ' + hong : 'đạt ' + buoc.length + ' bước'); ws.close();
  } catch (e) { hong++; console.log(T, e.message); }
  ch.kill(); sv.close(); setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {} process.exit(hong ? 1 : 0); }, 400);
})();
