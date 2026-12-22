#!/usr/bin/env node
/* Xem và đo LUMA SWIM bằng Chrome ẩn (luôn có chuyển động) và người chơi giả. Dùng để so trước/sau mỗi đợt.
   Chạy: node tools/xem-swim.js <thư-mục-ảnh> [--cu=<thư-mục-swim-bản-cũ>] [menu canh phim nhip may]   (không ghi phần nào = làm hết)
   menu: màn chờ, đang chơi, tạm dừng, hết ván ở 3 cỡ máy + audit-ui · canh: 8 cảnh trong ván kèm số lệnh vẽ · phim: từng khung hình nhảy, đổi làn, va, chết, qua cua
   nhip: khung/giây khi CPU chậm 1 và 4 lần, số khối hình giữ trong bộ nhớ khi bơi xa · may: 1.200 ván người chơi giả (quãng đường, lý do thua, Vàng) */
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const TS = process.argv.slice(2), CU = (TS.find(a => a.startsWith('--cu=')) || '').slice(5), CAC = ['menu', 'canh', 'phim', 'may', 'nhip'];
const GOC = path.join(__dirname, '..'), OUT = path.resolve(TS.find(a => !a.startsWith('--')) || '.'), PHAN = process.env.XEM_SWIM_PHAN;
const nghi = ms => new Promise(r => setTimeout(r, ms));
const BOT = `window.__bot=function(g,R){const T=R.TYPES;
 const t=g.turns.find(t=>!t.done); if(t&&g.dist>=t.s-R.turnWindow(g)*.6)R.turnTry(g,t.fork?1:t.dir);
 const v=R.speedAt(g.dist)*R.speedMult(g.dist,g)*(g.boostT>0?1.28:1);
 const ob=g.obs.filter(o=>!o.hit&&(o.tier||0)===g.tier&&T[o.type]&&o.z>g.dist-.6&&o.z-g.dist<v*.75);
 if(ob.length){const z=Math.min(...ob.map(o=>o.z)),row=ob.filter(o=>o.z<z+1),bl=new Set(row.map(o=>o.dyn==='shark'?o.to:o.lane));
  if(!bl.has(g.lane)){}else{const free=[-1,0,1].filter(l=>!bl.has(l)).sort((a,b)=>Math.abs(a-g.lane)-Math.abs(b-g.lane))[0];
   if(free!==undefined){if(g.moveT>=1)R.laneMove(g,Math.sign(free-g.lane))}
   else{const o=row.find(o=>o.lane===g.lane);if(o&&(z-g.dist)<v*.28)(T[o.type]==='low'?R.jump:R.dive)(g)}}}};
 window.__toi=function(d,cond){const g=SWIM.g,R=SWIM.R;let n=0;while(n++<200000&&(g.dist<d||(cond&&!cond(g)))){__bot(g,R);R.step(g,1/60);g.hearts=3;g.over=false;g.invul=0;g.events.length=0}return g.dist};
 window.__auto=function(){const f=()=>{if(window.__stop)return;const g=SWIM.g;if(g&&SWIM.mode==='play'){__bot(g,SWIM.R);g.hearts=3}requestAnimationFrame(f)};f()};`;
const chay = p => new Promise(r => spawn(process.execPath, [__filename, ...TS], { stdio: 'inherit', env: { ...process.env, XEM_SWIM_PHAN: p } }).on('exit', r));
if (!PHAN) (async () => {                                     // nhịp đo riêng sau cùng để không bị các phần kia làm chậm
  fs.mkdirSync(OUT, { recursive: true }); const chon = CAC.filter(p => TS.includes(p)), lam = chon.length ? chon : CAC;
  const ma = await Promise.all(lam.filter(p => p !== 'nhip').map(chay)); if (lam.includes('nhip')) ma.push(await chay('nhip'));
  process.exit(ma.some(Boolean) ? 1 : 0);
})();
else if (PHAN === 'may') may();
else (async () => {
  let loi = 0; const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'swx-'));
  const K = { html:'text/html', js:'text/javascript', css:'text/css', json:'application/json', webp:'image/webp', png:'image/png', m4a:'audio/mp4', woff2:'font/woff2', svg:'image/svg+xml', glb:'model/gltf-binary' };
  const sv = require('http').createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), p = CU && u.startsWith('/swim/') ? path.join(CU, u.slice(5)) : path.join(GOC, u); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, {'content-type': K[p.split('.').pop()] || 'application/octet-stream','cache-control':'no-store'}); fs.createReadStream(p).pipe(r); }).listen(0, '127.0.0.1'); await new Promise(r => sv.once('listening', r));
  const B = 'http://127.0.0.1:' + sv.address().port + '/';
  const ch = spawn(CHROME, ['--headless=new','--remote-debugging-port=0','--user-data-dir='+dir,'--no-first-run','--touch-events=enabled','--mute-audio','--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','about:blank'], {stdio:'ignore'});
  const chan = setTimeout(() => { console.log(PHAN, 'QUÁ GIỜ'); ch.kill(); process.exit(1); }, 100000);
  try {
    let tg; for (let i=0;i<100&&!tg;i++){ await nghi(200); try { const cong=fs.readFileSync(path.join(dir,'DevToolsActivePort'),'utf8').split('\n')[0]; tg=(await (await fetch('http://127.0.0.1:'+cong+'/json')).json()).find(t=>t.type==='page'); } catch(e){} }
    const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id=0; await new Promise(r=>ws.onopen=r);
    ws.onmessage = m => { const d=JSON.parse(m.data); if (d.method==='Runtime.exceptionThrown') loi++, console.log(PHAN,'LỖI TRANG',(d.params.exceptionDetails.exception||{}).description?.slice(0,300)); if (cho.has(d.id)) { cho.get(d.id)(d.result||{}); cho.delete(d.id);} };
    const cmd=(method,params={})=>new Promise(r=>{cho.set(++id,r);ws.send(JSON.stringify({id,method,params}));});
    const js=async s=>{const r=await cmd('Runtime.evaluate',{expression:s,awaitPromise:true,returnByValue:true}); if(r.exceptionDetails) throw new Error(s.slice(0,80)+' → '+((r.exceptionDetails.exception||{}).description||'').slice(0,300)); return r.result.value;};
    const anh=async(f,clip)=>fs.writeFileSync(path.join(OUT,f+'.jpg'),Buffer.from((await cmd('Page.captureScreenshot',{format:'jpeg',quality:88,clip})).data,'base64'));
    const mo=async(w=390,h=844,dsf=2)=>{await cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:dsf,mobile:true});await cmd('Page.navigate',{url:B+'swim/index.html?fps=1&motion=1'});for(let i=0;i<80;i++){await nghi(100);try{if(await js('!!(window.SWIM&&window.__swim&&__swim.spr[1]&&document.readyState==="complete")'))break}catch(e){}}await nghi(900);await js(BOT);};
    await cmd('Page.enable');await cmd('Runtime.enable');await cmd('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
    await cmd('Page.addScriptToEvaluateOnNewDocument',{source:`try{localStorage.setItem('lpGuide',JSON.stringify({off:1}));localStorage.setItem('lpPrefs',JSON.stringify({gfx:2,calm:false}));localStorage.setItem('lpSwimState',JSON.stringify({v:2,games:5,best:900,tutor:1,dist:3000}))}catch(e){}`+(PHAN==='phim'?`;(()=>{let T=1000,q=[];performance.now=()=>T;window.requestAnimationFrame=f=>{q.push(f);return q.length};window.__buoc=ms=>{for(let i=0;i<ms/16;i++){T+=16;const a=q;q=[];a.forEach(f=>f(T))}}})()`:'')});
    if (PHAN==='menu') { for (const [w,h] of [[390,844],[360,640],[412,915]]) { await mo(w,h); await anh('menu-'+w); console.log(w,'menu',String(await js(`(async()=>{const v=await (0,eval)(await (await fetch('/tools/audit-ui.js')).text());return typeof v==='string'?v:JSON.stringify(v)})()`)).slice(0,500));
        await js('SWIM.start()'); await nghi(700); await anh('choi-'+w); console.log(w,'chơi',String(await js(`(async()=>{const v=await (0,eval)(await (await fetch('/tools/audit-ui.js')).text());return typeof v==='string'?v:JSON.stringify(v)})()`)).slice(0,500));
        await js('document.getElementById("pauseBtn").click()'); await nghi(400); await anh('dung-'+w); await js('LUMA_SWIM.over()'); await nghi(600); await anh('het-'+w);
        await js('0'); if(w===390){await mo(); await js('document.getElementById("prBtn").click()');await nghi(500);await anh('tap');} } }
    if (PHAN==='canh') { await mo(); console.log(await js(`(()=>{const c=document.createElement('canvas').getContext('webgl');const e=c.getExtension('WEBGL_debug_renderer_info');return c.getParameter(e.UNMASKED_RENDERER_WEBGL)})()`));
      await js('SWIM.start()');
      const c=[['c1-dau',30],['c2-hang',250],['c3-cua',400,`g=>{const t=g.turns.find(t=>!t.done);return t&&t.s-g.dist<24&&t.s-g.dist>18}`],['c4-cau',500,`g=>g.tier===1&&g.elev>3.5`],['c5-hailuu',600,`g=>SWIM.R.zoneAt(g.dist,g)==='current'&&g.tier===0`],['c6-camap',900,`g=>g.obs.some(o=>o.dyn==='shark'&&o.z-g.dist<20&&o.z-g.dist>12)`],['c7-sau',1500],['c8-3000',3000]];
      for (const [n,d,q] of c) { await js(`(()=>{const g=SWIM.g;g.over=false;g.hearts=3;__toi(${d},${q||'null'})})()`); await js('SWIM.g.invul=0'); await nghi(120); await js('window.__k=SWIM.g.speedK;SWIM.g.speedK=.001'); await nghi(700); await anh(n); console.log(n,await js('JSON.stringify([SWIM.g.dist|0,SWIM.R.zoneAt(SWIM.g.dist,SWIM.g),SWIM.info().calls,SWIM.info().triangles])')); await js('SWIM.g.speedK=1'); }
      }
    if (PHAN==='phim') { await mo(390,844,1); const phim=async(ten,setup,lenh,n=15,buoc=48)=>{ await js('SWIM.start();__buoc(100)'); await js(setup); await js('__buoc(64)'); await js(lenh); const d=path.join(OUT,'_'+ten); fs.mkdirSync(d,{recursive:true}); for(let i=0;i<n;i++){ await js(`__buoc(${buoc})`); await anh('_'+ten+'/'+String(i).padStart(2,'0'),{x:0,y:250,width:390,height:560,scale:.75}); } require('child_process').spawnSync('ffmpeg',['-y','-v','error','-i',path.join(d,'%02d.jpg'),'-vf','tile=5x3:padding=4','-frames:v','1',path.join(OUT,'phim-'+ten+'.jpg')]); };
      const sach='const g=SWIM.g;g.obs.length=0;g.nextZ=1e9;g.noTurns=g.noDecks=true;g.turns.length=0;g.segs.length=1;g.decks.length=0;';
      await phim('nhay',`(()=>{${sach}})()`,'SWIM.R.jump(SWIM.g)'); await phim('lan',`(()=>{${sach}})()`,'SWIM.R.laneMove(SWIM.g,1)',15,16);
      await phim('va',`(()=>{${sach}g.obs.push({z:g.dist+5,lane:0,type:'rock',row:1,hit:false})})()`,'0'); await phim('chet',`(()=>{${sach}g.hearts=1;g.obs.push({z:g.dist+5,lane:0,type:'rock',row:1,hit:false})})()`,'0');
      await phim('cua',`(()=>{const g=SWIM.g;__toi(100,g=>{const t=g.turns.find(t=>!t.done);return t&&t.s-g.dist<14});})()`,'(()=>{const g=SWIM.g,t=g.turns.find(t=>!t.done);SWIM.R.turnTry(g,t.dir)})()',15,96); }
    if (PHAN==='nhip') { for (const cpu of [1,4]) { await mo(390,844,2); await cmd('Emulation.setCPUThrottlingRate',{rate:cpu}); await js('SWIM.start();__toi(300);__auto()'); const m0=await js('JSON.stringify(__swim.scene&&performance.memory&&performance.memory.usedJSHeapSize)'); await nghi(7000); console.log('CPU chậm',cpu,'lần', await js('JSON.stringify(LUMA_SWIM.perf())'), 'dist', await js('SWIM.g.dist|0')); }
      await cmd('Emulation.setCPUThrottlingRate',{rate:1});
      console.log('bơi 0→4.800 m, mỗi 800 m [vật trong cảnh, khối hình trong bộ nhớ]:', await js(`(async()=>{const o=[];const c=()=>{let n=0;__swim.scene.traverse(()=>n++);return [n,LUMA_SWIM.perf().geos]};window.__stop=1;SWIM.start();o.push(c());for(let k=1;k<=6;k++){for(let j=0;j<10;j++){__toi(k*800-800+j*80);await new Promise(r=>requestAnimationFrame(r))}o.push(c())}return JSON.stringify(o)})()`)); }
  } catch(e) { loi++; console.log(PHAN,'HỎNG',e.message); }
  clearTimeout(chan); ch.kill(); sv.close(); await nghi(500); try { fs.rmSync(dir,{recursive:true}); } catch(e){} process.exit(loi ? 1 : 0);
})();

// người chơi giả: nhìn thấy hàng sau rt giây (lệch ngẫu nhiên), bỏ sót với xác suất miss. Chỉ để so trước/sau, không thay người thật
function may() {
const R = require(path.join(CU || path.join(GOC, 'swim'), 'core', 'swim.js'));
// người chơi giả: nhìn thấy hàng ở tầm phản ứng rt giây, sai lệch ngẫu nhiên, bỏ sót với xác suất miss
function van(rt,miss){const g=R.newGame();let seen=new Map(),tseen=new Map();const T=R.TYPES;
 while(!g.over&&g.t<400){const v=R.speedAt(g.dist)*R.speedMult(g.dist,g)*(g.boostT>0?1.28:1);
  for(const t of g.turns)if(!t.done&&g.dist>=t.s-R.turnWindow(g)){if(!tseen.has(t))tseen.set(t,g.t+(Math.random()<miss?9:rt*(.4+Math.random()*.8)));if(g.t>=tseen.get(t))R.turnTry(g,t.fork?1:t.dir);}
  const ob=g.obs.filter(o=>!o.hit&&(o.tier||0)===g.tier&&T[o.type]&&o.z>g.dist-.5&&o.z-g.dist<v*(rt+.35));
  if(ob.length){const z=Math.min(...ob.map(o=>o.z)),row=ob.filter(o=>o.z<z+1),k=row[0].row;if(!seen.has(k))seen.set(k,g.t+(Math.random()<miss?9:rt*(.5+Math.random()*.7)));
   if(g.t>=seen.get(k)){const bl=new Set(row.map(o=>o.dyn==='shark'?o.to:o.lane));if(bl.has(g.lane)){const f=[-1,0,1].filter(l=>!bl.has(l)).sort((a,b)=>Math.abs(a-g.lane)-Math.abs(b-g.lane))[0];
    if(f!==undefined){if(g.moveT>=1)R.laneMove(g,Math.sign(f-g.lane));}else{const o=row.find(o=>o.lane===g.lane);if(o&&z-g.dist<v*.28)(T[o.type]==='low'?R.jump:R.dive)(g);}}}}
  R.step(g,1/60);g.events.length=0;}
 return g;}
for(const [ten,rt,miss] of [['mới',.45,.12],['vừa',.35,.05],['giỏi',.28,.015]]){const a=[],c={},gd=[];for(let i=0;i<400;i++){const g=van(rt,miss);a.push(g.dist|0);c[g.lastHit]=(c[g.lastHit]||0)+1;gd.push(R.tierGold(R.score(g))+R.pearlGold(g.pearls))}a.sort((x,y)=>x-y);console.log(ten,'m: 10%',a[40],'giữa',a[200],'90%',a[360],'| giây giữa ~',(a[200]/18|0),'| chết vì',JSON.stringify(c),'| Vàng TB',(gd.reduce((x,y)=>x+y)/400).toFixed(1));}
}
