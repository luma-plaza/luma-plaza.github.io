#!/usr/bin/env node
/* Xem và đo LUMA SWIM bằng Chrome ẩn (luôn có chuyển động) và người chơi giả. Dùng để so trước/sau mỗi đợt.
   Chạy: node tools/xem-swim.js <thư-mục-ảnh> [--cu=<thư-mục-swim-bản-cũ>] [menu canh phim ngoc ca nhip may]   (không ghi phần nào = làm hết)
   menu: màn chờ, đang chơi, tạm dừng, hết ván ở 3 cỡ máy + audit-ui · canh: 8 cảnh trong ván kèm số lệnh vẽ · phim: từng khung hình nhảy, đổi làn, va, chết, qua cua
   ngoc: viên ngọc trên đường, lúc ăn, lúc bay và ở bảng điểm phải cùng một màu, với đủ 5 màu ngọc
   muot: bơi 16 giây ở CPU thường, chậm 4 và 6 lần: khung trễ, chỗ khựng (ms khung, ms mã, mét, mã vẽ mới dịch, bề rộng vẽ), rác bộ nhớ, bậc tốc độ và tốc độ xoay máy quay lớn nhất
   nhip: khung/giây khi CPU chậm 1 và 4 lần, số khối hình giữ trong bộ nhớ khi bơi xa · may: 1.200 ván người chơi giả (quãng đường, lý do thua, Vàng) */
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const TS = process.argv.slice(2), CU = (TS.find(a => a.startsWith('--cu=')) || '').slice(5), CAC = ['menu', 'doi', 'tieng', 'canh', 'phim', 'ngoc', 'ca', 'may', 'nhip', 'ban', 'mui', 'moi', 'muot'];
const GOC = path.join(__dirname, '..'), OUT = path.resolve(TS.find(a => !a.startsWith('--')) || '.'), PHAN = process.env.XEM_SWIM_PHAN;
const nghi = ms => new Promise(r => setTimeout(r, ms));
const BOT = `window.__bot=function(g,R){const T=R.TYPES;
 const t=g.turns.find(t=>!t.done); if(t&&g.dist>=t.s-R.turnWindow(g)*.6)R.turnTry(g,t.fork?(window.__re||1):t.dir);
 const v=R.speedAt(g.dist)*(g.nhan||R.speedMult(g.dist,g)*(g.boostT>0?1.28:1));
 const ob=g.obs.filter(o=>!o.hit&&(o.tier||0)===g.tier&&T[o.type]&&o.z>g.dist-.6&&o.z-g.dist<v*.75);
 if(ob.length){const z=Math.min(...ob.map(o=>o.z)),row=ob.filter(o=>o.z<z+1),bl=new Set(row.flatMap(o=>o.dyn==='shark'?[o.to]:o.dyn==='neo'?[o.lane,o.to]:[o.lane]));
  if(!bl.has(g.lane)){}else{const free=[-1,0,1].filter(l=>!bl.has(l)).sort((a,b)=>Math.abs(a-g.lane)-Math.abs(b-g.lane))[0];
   if(free!==undefined){if(g.moveT>=1)R.laneMove(g,Math.sign(free-g.lane))}
   else{const o=row.find(o=>o.lane===g.lane);if(o&&(z-g.dist)<v*.28)(T[o.type]==='low'?R.jump:R.dive)(g)}}}};
 window.__toi=function(d,cond){const g=SWIM.g,R=SWIM.R;let n=0;while(n++<200000&&(g.dist<d||(cond&&!cond(g)))){__bot(g,R);R.step(g,1/60);g.hearts=3;g.over=false;g.invul=0;g.events.length=0}return g.dist};
 window.__auto=function(){const f=()=>{if(window.__stop)return;const g=SWIM.g;if(g&&SWIM.mode==='play'){__bot(g,SWIM.R);g.hearts=3}requestAnimationFrame(f)};f()};`;
const chay = p => new Promise(r => spawn(process.execPath, [__filename, ...TS], { stdio: 'inherit', env: { ...process.env, XEM_SWIM_PHAN: p } }).on('exit', r));
if (!PHAN) (async () => {                                     // nhịp đo riêng sau cùng để không bị các phần kia làm chậm
  fs.mkdirSync(OUT, { recursive: true }); const chon = CAC.filter(p => TS.includes(p)), lam = chon.length ? chon : CAC;
  const ma = await Promise.all(lam.filter(p => p !== 'nhip' && p !== 'muot').map(chay)); if (lam.includes('muot')) ma.push(await chay('muot')); if (lam.includes('nhip')) ma.push(await chay('nhip'));
  process.exit(ma.some(Boolean) ? 1 : 0);
})();
else if (PHAN === 'may') may();
else (async () => {
  let loi = 0; const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'swx-'));
  const K = { html:'text/html', js:'text/javascript', css:'text/css', json:'application/json', webp:'image/webp', png:'image/png', m4a:'audio/mp4', woff2:'font/woff2', svg:'image/svg+xml', glb:'model/gltf-binary' };
  const sv = require('http').createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), p = CU && u.startsWith('/swim/') ? path.join(CU, u.slice(5)) : path.join(GOC, u); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, {'content-type': K[p.split('.').pop()] || 'application/octet-stream','cache-control':'no-store'}); fs.createReadStream(p).pipe(r); }).listen(0, '127.0.0.1'); await new Promise(r => sv.once('listening', r));
  const B = 'http://127.0.0.1:' + sv.address().port + '/';
  const ch = spawn(CHROME, ['--headless=new','--remote-debugging-port=0','--user-data-dir='+dir,'--no-first-run','--touch-events=enabled','--mute-audio','--enable-precise-memory-info','--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','about:blank'], {stdio:'ignore'});
  const chan = setTimeout(() => { console.log(PHAN, 'QUÁ GIỜ'); ch.kill(); process.exit(1); }, 100000);
  try {
    let tg; for (let i=0;i<100&&!tg;i++){ await nghi(200); try { const cong=fs.readFileSync(path.join(dir,'DevToolsActivePort'),'utf8').split('\n')[0]; tg=(await (await fetch('http://127.0.0.1:'+cong+'/json')).json()).find(t=>t.type==='page'); } catch(e){} }
    const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id=0; await new Promise(r=>ws.onopen=r);
    ws.onmessage = m => { const d=JSON.parse(m.data); if (d.method==='Runtime.consoleAPICalled' && d.params.type==='error') loi++, console.log(PHAN,'LỖI BẢNG ĐIỀU KHIỂN',String((d.params.args[0]||{}).value).slice(0,500)); if (d.method==='Runtime.exceptionThrown') loi++, console.log(PHAN,'LỖI TRANG',(d.params.exceptionDetails.exception||{}).description?.slice(0,300)); if (cho.has(d.id)) { cho.get(d.id)(d.result||{}); cho.delete(d.id);} };
    const cmd=(method,params={})=>new Promise(r=>{cho.set(++id,r);ws.send(JSON.stringify({id,method,params}));});
    const js=async s=>{const r=await cmd('Runtime.evaluate',{expression:s,awaitPromise:true,returnByValue:true}); if(r.exceptionDetails) throw new Error(s.slice(0,80)+' → '+((r.exceptionDetails.exception||{}).description||'').slice(0,300)); return r.result.value;};
    const anh=async(f,clip)=>fs.writeFileSync(path.join(OUT,f+'.jpg'),Buffer.from((await cmd('Page.captureScreenshot',{format:'jpeg',quality:88,clip})).data,'base64'));
    const mo=async(w=390,h=844,dsf=2)=>{await cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:dsf,mobile:true});await cmd('Page.navigate',{url:B+'swim/index.html?fps=1&motion=1'});for(let i=0;i<80;i++){await nghi(100);try{if(await js('!!(window.SWIM&&window.__swim&&__swim.spr[1]&&document.readyState==="complete")'))break}catch(e){}}await nghi(900);await js(BOT);};
    await cmd('Page.enable');await cmd('Runtime.enable');await cmd('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
    await cmd('Page.addScriptToEvaluateOnNewDocument',{source:`try{localStorage.setItem('lpGuide',JSON.stringify({off:1}));localStorage.setItem('lpPrefs',JSON.stringify({gfx:2,calm:false}));localStorage.setItem('lpSwimState',JSON.stringify({v:2,games:5,best:900,tutor:1,dist:3000}))}catch(e){}`+(PHAN==='phim'||PHAN==='ngoc'?`;(()=>{let T=1000,q=[];performance.now=()=>T;window.requestAnimationFrame=f=>{q.push(f);return q.length};window.__buoc=ms=>{for(let i=0;i<ms/16;i++){T+=16;const a=q;q=[];a.forEach(f=>f(T))}}})()`:'')});
    if (PHAN==='menu') { for (const [w,h] of [[390,844],[360,640],[412,915]]) { await mo(w,h); await anh('menu-'+w); console.log(w,'menu',String(await js(`(async()=>{const v=await (0,eval)(await (await fetch('/tools/audit-ui.js')).text());return typeof v==='string'?v:JSON.stringify(v)})()`)).slice(0,500));
        await js('SWIM.start()'); await nghi(700); await anh('choi-'+w); console.log(w,'chơi',String(await js(`(async()=>{const v=await (0,eval)(await (await fetch('/tools/audit-ui.js')).text());return typeof v==='string'?v:JSON.stringify(v)})()`)).slice(0,500));
        await js('document.getElementById("pauseBtn").click()'); await nghi(400); await anh('dung-'+w); await js('LUMA_SWIM.over()'); await nghi(600); await anh('het-'+w);
        const kiem=async t=>{const v=String(await js(`(async()=>{const v=await (0,eval)(await (await fetch('/tools/audit-ui.js')).text());return typeof v==='string'?v:JSON.stringify(v)})()`)); console.log(w,t,v.slice(0,500)); if(!v.includes('KHÔNG THẤY LỖI')) loi++;}; await kiem('hết ván');
        await js('LUMA_SWIM.save.so=6;document.getElementById("soBtn").click()'); await nghi(300); await anh('so-'+w); await kiem('sổ'); await js('document.getElementById("backBtn").click()'); await nghi(200); console.log('nền dòng sổ',await js('(()=>{const c=getComputedStyle(document.getElementById("soBtn"));return c.backgroundImage+c.backgroundColor+c.boxShadow+getComputedStyle(document.getElementById("soBtn"),"::before").background+getComputedStyle(document.getElementById("soBtn"),"::after").background})()'));
        await js('0'); if(w===390){await mo(); await js('document.getElementById("prBtn").click()');await nghi(500);await anh('tap');} } }
    if (PHAN==='doi') {                                        // màn chờ nhiều cá: vuốt đổi cá, bấm Bắt đầu lao vào đường, phá kỷ lục
      await mo(); await js(`localStorage.setItem('lpFishState',JSON.stringify({fish:['guppy','goldfish','betta','koi','angelfish','discus','arowana'].map((s,i)=>({id:'t'+i,speciesId:s,variant:'normal'}))}))`); await mo();
      const ten=()=>js('document.querySelector(".caTen b").textContent'), dau=await ten(), cham=(type,x)=>cmd('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:330}]});
      await cham('touchStart',300); for(let x=280;x>=120;x-=20) await cham('touchMove',x); await cham('touchEnd'); await nghi(700); const sau=await ten(); console.log('vuốt:',dau,'→',sau); if(dau===sau) loi++; await anh('doi-vuot');
      for(let i=0;i<4;i++){ await js('document.querySelector("[data-d=\\"1\\"]").click()'); await nghi(650); await anh('doi-ca'+i); }
      await js('document.getElementById("goBtn").click()'); for(let i=0;i<8;i++){ await anh('doi-vao'+i); await nghi(90); }
      await js('SWIM.g.dist=1300;SWIM.g.obs.length=0'); await nghi(200); await js('LUMA_SWIM.over()'); await nghi(500); await anh('doi-het0'); await nghi(1700); await anh('doi-het1'); console.log('nghi thức kỷ lục:',await js('!!document.querySelector(".lkRw")')); await nghi(3200); await anh('doi-het2'); }
    if (PHAN==='tieng') {                                      // đo âm lượng thật ở đầu ra: từng tiếng, từng lớp nhạc, lúc đục; không thay được tai người
      await cmd('Page.addScriptToEvaluateOnNewDocument',{source:`(()=>{const c=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...a){if(d===this.context.destination){const n=window.__an=this.context.createAnalyser();n.fftSize=2048;c.call(this,n)}return c.call(this,d,...a)};
        window.__do=async ms=>{const b=new Float32Array(2048),t=performance.now();let m=0,s=0,n=0,z=0;while(performance.now()-t<ms){__an.getFloatTimeDomainData(b);let e=0,k=0;for(let i=0;i<2048;i++){e+=b[i]*b[i];m=Math.max(m,Math.abs(b[i]));if(i&&(b[i]<0)!==(b[i-1]<0))k++}s+=e/2048;z+=k*(e/2048);n++;await new Promise(r=>setTimeout(r,30))}return [+m.toFixed(3),+Math.sqrt(s/n).toFixed(4),s?Math.round(z/s*48000/4096):0]}})()`});
      await mo(); await cmd('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:195,y:300}]}); await cmd('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); await js('SwimSound.unlock();0'); await nghi(1500); let t=await js('SwimSound.tinh()'); console.log('nạp tiếng',JSON.stringify(t)); if(!t.co||t.ctx!=='running') loi++;
      console.log('tiếng: [đỉnh, trung bình, độ sáng Hz]'); for(const [n,a] of [['lane'],['jump'],['dive'],['pearl',{combo:1}],['pearl',{combo:9}],['hit',{type:'coral'}],['hit',{type:'net'}],['hit',{type:'rock'}],['hit',{type:'jelly'}],['near'],['pop'],['shark'],['rumble'],['ring'],['chest'],['zone'],['gold'],['over']]) { const d=await js(`(SwimSound.play('${n}',${JSON.stringify(a||null)}),__do(700))`); console.log(' ',n,a?JSON.stringify(a):'',JSON.stringify(d)); if(d[0]<.01||d[0]>1) {loi++;console.log('  ^ HỎNG');} await nghi(700); }
      await js('SwimSound.nhac(true)'); await nghi(4500); t=await js('SwimSound.tinh()'); if(!t.nhac) {loi++;console.log('NHẠC KHÔNG CHẠY');}
      for(const [n,l,v,k] of [['bơi chậm','{nhanh:0,cao:0}','reef',0],['bơi nhanh','{nhanh:1,cao:0}','reef',0],['cao trào','{nhanh:1,cao:1}','cave',0],['còn 1 tim','{nhanh:1,cao:1,tim1:1}','cave',0],['nhanh, đang lặn','{nhanh:1,cao:0}','current',.55]]) { await js(`(SwimSound.lop(${l}),SwimSound.vung('${v}'),SwimSound.duc(${k}),0)`); await nghi(3000); console.log('nhạc',n,JSON.stringify(await js('__do(3750)'))); }
      await js('SwimSound.duc(0);SwimSound.nhac(false)'); await nghi(1500); console.log('tắt nhạc',JSON.stringify(await js('__do(500)'))); }
    if (PHAN==='canh') { await mo(); console.log(await js(`(()=>{const c=document.createElement('canvas').getContext('webgl');const e=c.getExtension('WEBGL_debug_renderer_info');return c.getParameter(e.UNMASKED_RENDERER_WEBGL)})()`));
      await js('SWIM.start()');
      await js('window.__re=-1');
      const vung=(v,ex='')=>`g=>SWIM.R.zoneAt(g.dist,g)==='${v}'&&g.tier===0&&!g.turns.some(t=>Math.abs(t.s-g.dist-20)<30)${ex}`;
      const c=[['c1-dau',30],['c3-cua',150,`g=>{const t=g.turns.find(t=>!t.done);return t&&t.s-g.dist<24&&t.s-g.dist>18}`],['c4-cau',500,`g=>g.tier===1&&g.elev>3.5`],['c2-hang',700,vung('cave')],['c9-voi',1118],['c9-voi2',1150],['c10-tau',1260,vung('wreck')],['c11-neo',1400,vung('wreck','&&g.obs.some(o=>o.type==="anchor"&&o.z-g.dist<16&&o.z-g.dist>9)')],['c6-camap',1500,`g=>g.obs.some(o=>o.dyn==='shark'&&o.z-g.dist<20&&o.z-g.dist>12)`],['c12-tau2',1800,vung('wreck')],['c13-vuc',2260,vung('abyss')],['c14-den',2400,vung('abyss','&&g.obs.some(o=>o.type==="lantern"&&o.go&&o.z-g.dist<18&&o.z-g.dist>8)')],['c15-vuc2',2900,vung('abyss')],['c5-hailuu',3780,vung('current')]];
      for (const [n,d,q] of c) { await js(`(()=>{const g=SWIM.g;g.over=false;g.hearts=3;__toi(${d},${q||'null'})})()`); await js('SWIM.g.invul=0'); await nghi(120); await js('window.__k=SWIM.g.speedK;SWIM.g.speedK=.001'); await nghi(700); await anh(n); console.log(n,await js('JSON.stringify([SWIM.g.dist|0,SWIM.R.zoneAt(SWIM.g.dist,SWIM.g),SWIM.info().calls,SWIM.info().triangles])')); if (await js('SWIM.info().calls')>100) { loi++; console.log('QUÁ 100 LỆNH VẼ'); } await js('SWIM.g.speedK=1'); }
      }
    if (PHAN==='phim') { await mo(390,844,1); const phim=async(ten,setup,lenh,n=15,buoc=48)=>{ await js('SWIM.start();__buoc(100)'); await js(setup); await js('__buoc(64)'); await js(lenh); const d=path.join(OUT,'_'+ten); fs.mkdirSync(d,{recursive:true}); for(let i=0;i<n;i++){ await js(`__buoc(${buoc})`); await anh('_'+ten+'/'+String(i).padStart(2,'0'),{x:0,y:250,width:390,height:560,scale:.75}); } require('child_process').spawnSync('ffmpeg',['-y','-v','error','-i',path.join(d,'%02d.jpg'),'-vf','tile=5x3:padding=4','-frames:v','1',path.join(OUT,'phim-'+ten+'.jpg')]); };
      const sach='const g=SWIM.g;g.obs.length=0;g.nextZ=1e9;g.noTurns=g.noDecks=true;g.turns.length=0;g.segs.length=1;g.decks.length=0;';
      await phim('nhay',`(()=>{${sach}})()`,'SWIM.R.jump(SWIM.g)'); await phim('lan',`(()=>{${sach}})()`,'SWIM.R.laneMove(SWIM.g,1)',15,16);
      await phim('va',`(()=>{${sach}g.obs.push({z:g.dist+5,lane:0,type:'rock',row:1,hit:false})})()`,'0'); await phim('chet',`(()=>{${sach}g.hearts=1;g.obs.push({z:g.dist+5,lane:0,type:'rock',row:1,hit:false})})()`,'0');
      await phim('cua',`(()=>{const g=SWIM.g;__toi(100,g=>{const t=g.turns.find(t=>!t.done);return t&&t.s-g.dist<14});})()`,'(()=>{const g=SWIM.g,t=g.turns.find(t=>!t.done);SWIM.R.turnTry(g,t.dir)})()',15,96); }
    if (PHAN==='ngoc') { for (const mau of ['none','pink','violet','gold','black']) {
      await cmd('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('lpSwimState',JSON.stringify({v:2,games:5,best:900,tutor:1,dist:3000,owned:['pearl:${mau}'],equip:{trail:'trail:none',frame:'frame:none',pearl:'pearl:${mau}'}}))`});
      await mo(390,844,2); await js('SWIM.start();__buoc(400)'); await js(`(()=>{const g=SWIM.g;g.obs.length=0;g.nextZ=1e9;g.noTurns=g.noDecks=true;g.turns.length=0;g.decks.length=0;for(const z of [4,14,18])g.obs.push({z:g.dist+z,lane:0,type:'pearl',row:1,hit:false})})()`); await js('__buoc(32)');
      const d=path.join(OUT,'_ngoc-'+mau); fs.mkdirSync(d,{recursive:true});
      for (let i=0,n=0;i<60&&n<8;i++) { await js('__buoc(48)'); if (await js('SWIM.g.pearls')||i===0) { await js('for(const a of document.getAnimations())if(a.effect.target.className==="pFly"){a.pause();a.currentTime='+(n-1)*80+'}'); await anh('_ngoc-'+mau+'/'+n++,{x:0,y:30,width:390,height:560,scale:.75}); } }
      require('child_process').spawnSync('ffmpeg',['-y','-v','error','-i',path.join(d,'%d.jpg'),'-vf','tile=4x2:padding=4','-frames:v','1',path.join(OUT,'ngoc-'+mau+'.jpg')]);
      await js('for(const a of document.getAnimations())if(a.effect.target.className==="pFly")a.finish()'); await nghi(100); await anh('ngoc-so-'+mau,{x:250,y:30,width:140,height:50,scale:2});
      await js('LUMA_SWIM.over()'); await js('__buoc(3000)'); await nghi(400); await anh('ngoc-het-'+mau,{x:30,y:390,width:330,height:120,scale:1.5}); } }
    if (PHAN==='ca') { await mo(1000,560,1.6);       // 8 loài cạnh nhau nhìn từ sau, rồi 5 biến dị
      await js(`(()=>{const s=__swim,T=s.THREE;for(const e of document.querySelectorAll('#stage>*'))if(e.id!=='cv')e.style.visibility='hidden';s.fishSpr.scale.setScalar(.001);
        const cv=document.getElementById('cv');Object.assign(cv.style,{position:'fixed',left:0,top:0,width:'1000px',height:'560px',zIndex:9999});document.body.appendChild(cv);
        window.__xep=(ds,cot,goc,xoe=1)=>{(window.__ds||[]).forEach(o=>s.scene.remove(o));window.__ds=ds.map(([l,b],i)=>{const o=s.dungCa(l,b,s.renderer);o.position.set((i%cot-(cot-1)/2)*(cot>4?1.75:2.15),2.55-Math.floor(i/cot)*2.1,0);o.rotation.y=goc||0;o.userData.U.uPha.value=i*1.3+1;o.userData.U.uXoe.value=xoe;s.scene.add(o);return o});};
        const cam=new T.PerspectiveCamera(36,1000/560,.1,80);cam.position.set(0,4.2,7.2);cam.lookAt(0,1.45,0);const v0=s.renderer.render.bind(s.renderer);s.renderer.setPixelRatio(1.6);s.renderer.setSize(1000,560,false);window.__chup=()=>{s.renderer.setPixelRatio(1.6);s.renderer.setSize(1000,560,false);v0(s.scene,cam)};s.renderer.render=()=>__chup();})()`);
      const L=`['guppy','goldfish','neon','betta','angel','koi','discus','arowana']`;
      for (const [n,e] of [['ca-sau',`__xep(${L}.map(l=>[l,'normal']),4)`],['ca-ngang',`__xep(${L}.map(l=>[l,'normal']),4,1.45,0)`],['ca-chech',`__xep(${L}.map(l=>[l,'normal']),4,2.3,0)`],['ca-bien-sau',`__xep(['guppy','koi'].flatMap(l=>['normal','silver','gold','crystal','rainbow'].map(b=>[l,b])),5)`],['ca-bien',`__xep(['guppy','koi'].flatMap(l=>['normal','silver','gold','crystal','rainbow'].map(b=>[l,b])),5,1.35,0)`]]) { await js(e); await nghi(900); await anh(n); }
      await js('__swim.camera.zoom=1.75;__swim.camera.updateProjectionMatrix()');      // soi gần từng nhóm bốn con: chếch trước, đang xoay đuôi, từ sau
      for (const [n,g,x] of [['chech',2.3,0],['xoay',.9,.5],['sau',0,1]]) for (const k of [0,4]) { await js(`__swim.camera.zoom=1.75;__swim.camera.updateProjectionMatrix();__xep(${L}.slice(${k},${k+4}).map(l=>[l,'normal']),2,${g},${x})`); await nghi(700); await anh('ca-gan-'+n+k); } }
    if (PHAN==='ban') {                                         // phao mốc bạn bè và dòng hết ván, danh sách bạn giả; tên có dấu < phải hiện nguyên chữ
      const DS=[['Bình',190,'p2'],['Mai Anh',330,'p1'],['Khôi',352,'p3'],['Tuấn <b>Long',640,'zz']].map(([name,sb,av],i)=>({code:'AAAAAAA'+i,name,av,s:{sb}}));
      for (const [w,h] of [[390,844],[360,640],[412,915]]) { await mo(w,h); await js(`LumaFriendsLive.feed(${JSON.stringify(DS)});LUMA_SWIM.save.best=5000`); await nghi(2300);
        await js('window.__stop=0;window.__pop=[];new MutationObserver(m=>m.forEach(x=>x.addedNodes.forEach(n=>{if(n.className&&String(n.className).includes("nearPop"))__pop.push(n.textContent)}))).observe(document.getElementById("stage"),{childList:true});SWIM.start();__auto();0');
        for (const [ten,diem] of [['a',165],['b',195],['c',330]]) { for(let i=0;i<260;i++){await js('SWIM.g.hearts=3;SWIM.g.shield=true');if(await js(`SWIM.R.score(SWIM.g)>${diem}`))break;await nghi(40);} await anh('ban-'+w+ten); }
        for(let i=0;i<120;i++){await js('SWIM.g.hearts=3;SWIM.g.shield=true');if(await js('SWIM.R.score(SWIM.g)>400'))break;await nghi(40);}
        const p=JSON.parse(await js('JSON.stringify(__pop)')).filter(t=>/VƯỢT/.test(t)); console.log(w,'đã vượt',JSON.stringify(p)); if(!p.some(t=>t==='VƯỢT Bình!')||!p.some(t=>t==='VƯỢT Khôi +1!')) loi++;
        await js('window.__stop=1;LUMA_SWIM.over()'); await nghi(700); await anh('ban-'+w+'-het'); const e=await js('document.querySelector(".endSub").textContent'); console.log(w,e); if(!/vượt Tuấn <b>Long/.test(e)) loi++;
        console.log(w,String(await js(`(async()=>{const v=await (0,eval)(await (await fetch('/tools/audit-ui.js')).text());return JSON.stringify(v)})()`)).slice(0,300)); } }
    if (PHAN==='mui') {                                         // mũi tên khúc cua: tâm và khoảng cách so với hàng chữ, đo trên nét chữ thật
      for (const [w,h] of [[390,844],[360,640],[412,915]]) { await mo(w,h,3); await js('SWIM.start();SWIM.g.obs.length=0'); await nghi(300); await js('SWIM.g.speedK=1e-6;SWIM.g.obs.length=0');
        for (const [ten,fork,dir] of [['trai',0,-1],['phai',0,1],['nga',1,1]]) for (const hot of [0,1]) {
          const r=JSON.parse(await js(`(async()=>{const c=document.getElementById('turnCue'),ds=SWIM.g.turns,R=SWIM.R;SWIM.g.turns=[{s:SWIM.g.dist+${hot?2:40},dir:${dir},fork:${fork?'true':'false'}}];SWIM.g.obs.length=0;await new Promise(r=>setTimeout(r,350));
            c.getAnimations({subtree:true}).forEach(a=>a.cancel());const k=c.getBoundingClientRect().width/c.offsetWidth,sp=c.querySelector('span'),cs=getComputedStyle(sp),x=document.createElement('canvas').getContext('2d');x.font=cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily;
            const rg=document.createRange();rg.selectNodeContents(sp);const s=rg.getBoundingClientRect(),q=x.measureText('H'),e=document.createElement('i');e.style.cssText='display:inline-block;width:0;height:0';sp.appendChild(e);const nen=e.getBoundingClientRect().bottom,tam=nen-q.actualBoundingBoxAscent*k/2;e.remove();const ls=parseFloat(cs.letterSpacing)*k;
            return JSON.stringify([...c.querySelectorAll('b path')].map(p=>{const b=p.getBoundingClientRect();return {lech:+((b.top+b.height/2-tam)/k).toFixed(1),cach:+((b.left<s.left?s.left-b.right:b.left-(s.right-ls))/k).toFixed(1)}}))})()`));
          console.log(w,ten,hot?'sát góc':'từ xa',JSON.stringify(r)); if(r.some(o=>Math.abs(o.lech)>1)) {loi++;console.log('LỆCH');}
          const b=JSON.parse(await js(`JSON.stringify((r=>({x:r.left,y:r.top-12,width:r.width,height:r.height+24}))(document.getElementById('turnCue').getBoundingClientRect()))`)); await anh('mui-'+w+'-'+ten+hot,{...b,scale:1}); } } }
    if (PHAN==='moi') {                                         // Đà bơi đầy và lướt, phá đá, cua đẹp, cá voi, cổng kỷ lục, huy hiệu mới, bản tiếng Anh
      await mo(); await js('SWIM.start()'); await js('window.__re=1;__auto()');
      const den=async(d,q='1')=>{for(let i=0;i<120;i++){await js('SWIM.g.hearts=3;SWIM.g.shield=true'); if(await js(`SWIM.g.dist>${d}&&(${q})`)) return true; await nghi(50);} loi++; console.log('không tới được',d,q); return false;};
      await js('SWIM.g.dist=60;SWIM.g.obs.length=0;SWIM.g.da=.7'); await den(66); await anh('m1-da');
      await js('window.__stop=1;(g=>{g.obs=[];g.da=.999;for(let i=2;i<14;i+=2)g.obs.push({type:"pearl",lane:g.lane,z:g.dist+i+3,row:-50,hit:false})})(SWIM.g)'); await den(70,'SWIM.g.luot>0'); await nghi(200); await anh('m2-luot'); await js('SWIM.g.obs.push({type:"rock",lane:SWIM.g.lane,z:SWIM.g.dist+9,row:-51,hit:false})'); for(let i=0;i<40&&!await js('SWIM.g.nPha>0');i++) await nghi(30); await anh('m3-luot2'); await nghi(130); await anh('m3b'); if(!await js('SWIM.g.nPha>0')){loi++;console.log('LƯỚT KHÔNG PHÁ ĐÁ');} await js('window.__stop=0;__auto()');
      await js(`SWIM.R.zoneAt;SWIM.g.dist=1076;SWIM.g.obs.length=0`); for(const [i,t] of [[0,900],[1,900],[2,1200],[3,1200]]){await nghi(t);await js('SWIM.g.hearts=3;SWIM.g.shield=true');await anh('m4-voi'+i);} console.log('vùng cá voi',await js('SWIM.R.zoneAt(1100,SWIM.g)'));
      await mo(390,844); await js('LUMA_SWIM.save.best=320;SWIM.start();__auto()'); for(let i=0;i<200;i++){await js('SWIM.g.hearts=3;SWIM.g.shield=true'); if(await js('SWIM.R.score(SWIM.g)>285'))break; await nghi(50);} await anh('m5-cong'); for(let i=0;i<60;i++){ if(await js('SWIM.R.score(SWIM.g)>322'))break; await nghi(30);} await anh('m6-qua'); console.log('điểm lúc chụp',await js('SWIM.R.score(SWIM.g)'));
      await js('LUMA_SWIM.save.so=3;SWIM.g.dist=Math.max(SWIM.g.dist,601)'); await nghi(1500); await js('window.__stop=1;LUMA_SWIM.over()'); await nghi(700); await anh('m7-het'); await nghi(1600); await anh('m8-huyhieu'); console.log('mục đã xong',await js('LUMA_SWIM.save.so'));
      await cmd('Page.addScriptToEvaluateOnNewDocument',{source:`try{localStorage.setItem('lpPrefs',JSON.stringify({gfx:2,calm:false,lang:'en'}))}catch(e){}`}); await mo(360,640); await anh('m9-en'); await js('document.getElementById("soBtn").click()'); await nghi(300); await anh('m10-en'); console.log('thiếu bản dịch',await js('JSON.stringify(LpLang.missing?LpLang.missing():[])'));
    }
    if (PHAN==='muot') {
      await cmd('Page.addScriptToEvaluateOnNewDocument',{source:`(()=>{const q=window.requestAnimationFrame.bind(window);window.__js=0;window.requestAnimationFrame=f=>q(t=>{const a=performance.now();f(t);window.__js+=performance.now()-a});window.__q=q})()`});
      for (const cpu of [1,4,6]) { await mo(390,844,3); await cmd('Emulation.setCPUThrottlingRate',{rate:cpu}); await js('window.__stop=0'); console.log('làm nóng xong sau', await js('(async()=>{while(!LUMA_SWIM.am()&&performance.now()<9000)await new Promise(r=>setTimeout(r,50));return Math.round(performance.now())+" ms"})()'));
        const r=await js(`(async()=>{SWIM.start();__auto();const R=SWIM.R,L=[],X=[];let last=0,h0=performance.memory.usedJSHeapSize,cap=0,gc=0,p0=__swim.renderer.info.programs.length;const px=[document.getElementById('cv').width,document.getElementById('cv').height];
          await new Promise(res=>{const t0=performance.now();const f=t=>{const j=__js;__js=0;const h=performance.memory.usedJSHeapSize;if(h>h0)cap+=h-h0;else if(h<h0-2e5)gc++;h0=h;const pr=__swim.renderer.info.programs.length;
            {const w=__swim.scene.children.find(o=>o.type==='Group'&&o.children.length>20);if(w&&SWIM.g)X.push([w.rotation.y,t-last,SWIM.g.nhan?R.speedNow(SWIM.g):0])}if(last)L.push([t-last,j,SWIM.g?SWIM.g.dist|0:0,pr-p0,document.getElementById('cv').width]);p0=pr;last=t;t-t0<16000?__q(f):res()};__q(f)});
          window.__stop=1;const d=L.map(x=>x[0]).sort((a,b)=>a-b),j=L.map(x=>x[1]).sort((a,b)=>a-b),p=(a,k)=>+a[Math.floor(a.length*k)].toFixed(1);
          let xoay=0,bac=0;for(let i=1;i<X.length;i++){const q=X[i][1];if(q>0&&q<60)xoay=Math.max(xoay,Math.abs(X[i][0]-X[i-1][0])*57.3/q*1000);bac=Math.max(bac,Math.abs(X[i][2]-X[i-1][2])/Math.max(1,q/16.7))}const sau=L.slice(60);return JSON.stringify({px,nang34:sau.filter(x=>x[0]>34).length,xoay:Math.round(xoay),bac:+bac.toFixed(2),khung:L.length,p50:p(d,.5),p95:p(d,.95),p99:p(d,.99),max:p(d,.9999),tre:L.filter(x=>x[0]>25).length,js50:p(j,.5),js95:p(j,.95),js99:p(j,.99),jsmax:p(j,.9999),tai:Math.round(performance.getEntriesByName(new URL('models/bien-sau.glb',location).href)[0]?.responseEnd||0),KBkhung:Math.round(cap/L.length/1024),gc,nang:L.filter(x=>x[0]>25||x[1]>14).slice(0,14).map(x=>x.map(v=>Math.round(v)))})})()`);
        console.log('CPU/'+cpu,r); } }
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
