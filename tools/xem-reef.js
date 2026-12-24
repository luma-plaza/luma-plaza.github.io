#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Xem, kiểm và đo LUMA REEF bằng Chrome ẩn, có máy chủ riêng nên không cần mở 8741.
   Chạy: node tools/xem-reef.js <thư-mục-ảnh> [phần]   (bỏ trống phần = chạy hết)
   an: mồi rơi, đớp ba miếng, món cá thèm, chạm cá để cho ăn · mohop: hỏi mua, quay tỉ lệ, lộ cá ở 3 cỡ máy (chữ đè nhau, tự thả); thêm 360|390|390b|412 để chạy song song từng phần · man: chụp mọi màn · co: 3 cỡ máy + audit-ui · phim: dải khung lúc bơi, ăn, lớn xong, mở hộp · kiem: bán, giao đơn, qua đêm, màu, nút (báo HỎNG nếu sai) · vang: mô phỏng lời lỗ · doi: trọn đời Koi 3D (mở hộp, rơi, đói, ăn, lớn, bán) · anhngu: mở mọi màn bằng tiếng Anh, báo HỎNG nếu còn chữ Việt · nhip: khung/giây khi hãm CPU */
const {spawn,spawnSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');
const CH=['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const OUT=path.resolve(process.argv[2]||'.'),P=process.argv[3];
const sai=t=>{process.exitCode=1;console.log('HỎNG',P,t)},dung=(ok,t)=>ok?console.log('  ok  ',t):sai(t);
const PORT={man:18711,co:18860+(+process.argv[4]||0)%37,phim:18713,nhip:18714,cau:18719,vuot:18712,cua:18550+(+process.argv[4]||0)%97+(/en/.test(process.argv[5])?100:/trong/.test(process.argv[5])?200:/nhieu/.test(process.argv[5])?50:0),bao:18400+(+process.argv[4]||0)%97,kiem:18715,anhngu:18717,doi:18716,an:18780+(+process.env.SO||0),mohop:18750+(parseInt(process.argv[4])||0)%97+(/b/.test(process.argv[4])?1:0),thu:18720+(+process.env.SO||0),camxuc:18320+(+process.argv[4]||0)%37+(/en/.test(process.argv[5])?37:0)}[P],B='http://127.0.0.1:'+(PORT+100)+'/';const G=path.join(__dirname,'..'),K={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',webp:'image/webp',jpg:'image/jpeg',png:'image/png',m4a:'audio/mp4',woff2:'font/woff2'};if(PORT)require('http').createServer((q,r)=>{const f=path.join(G,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':K[f.split('.').pop()]||'application/octet-stream','cache-control':'no-store'});fs.createReadStream(f).pipe(r)}).listen(PORT+100,'127.0.0.1');
const ng=ms=>new Promise(r=>setTimeout(r,ms));
const T=Date.now(),mk=(id,sp,tk,pct,fc,v='normal')=>({id,speciesId:sp,tankId:tk,pct,feedCount:fc,variant:v,rolled:true});
const base={v:2,xp:1600,nextFishId:99,food:{algae:14,worm:9,meat:4},decor:['shell','coral','bridge','lamp','chest','crystal'],frames:['coral-gold'],frame:'',book:{guppy:{normal:true,gold:true,rainbow:true},koi:{normal:true,crystal:true}},
 tanks:{freshwater:{owned:true,slots:8,pellets:[],layout:{coral:{x:24,y:95,size:20},chest:{x:76,y:92,size:20},lamp:{x:50,y:95,size:18,mode:1}}},tropical:{owned:true,slots:8,pellets:[],layout:{}},royal:{owned:true,slots:4,pellets:[],layout:{crystal:{x:50,y:95,size:22}}}},
 fish:[mk(1,'guppy','freshwater',.05,0),mk(2,'goldfish','freshwater',.34,0),mk(3,'koi','freshwater',.5,1),mk(4,'koi','freshwater',1,2,'gold'),mk(5,'guppy','freshwater',1,2,'rainbow'),mk(6,'goldfish','freshwater',1,2,'silver'),mk(7,'koi','freshwater',1,2,'crystal'),mk(8,'neon','freshwater',.2,0),
 mk(11,'neon','tropical',.6,1),mk(12,'betta','tropical',.5,1),mk(13,'angel','tropical',.5,1,'gold'),mk(14,'discus','tropical',1,2),mk(15,'discus','tropical',.4,1,'rainbow'),mk(16,'angel','tropical',1,2),
 mk(21,'arowana','royal',.5,1),mk(22,'arowana','royal',1,2,'rainbow'),mk(23,'koi','royal',.4,1,'gold')]};
const inject=(st,extra='')=>`if(!sessionStorage.x){sessionStorage.x=1;try{const s=${JSON.stringify(st)};if(s){const G={guppy:300,goldfish:1200,neon:1800,betta:3600,angel:7200,koi:14400,discus:28800,arowana:43200};s.fish.forEach(f=>{f.elapsedMs=G[f.speciesId]*1000*f.pct;f.mature=f.pct>=1;if(${!/kiem|doi|camxuc/.test(P)})f.shown=f.pct>=1?1:0;f.lastTickAt=Date.now()});localStorage.setItem('lpFishState',JSON.stringify(s));}localStorage.setItem('lpGuide',JSON.stringify({off:1}));localStorage.setItem('lpPrefs',JSON.stringify({gfx:2}));localStorage.setItem('lpSharedWallet',JSON.stringify({chips:20000,gold:500}));${extra}}catch(e){}}`;
if(P==='vang')vang();
else if(!P){fs.mkdirSync(OUT,{recursive:true});const chay=p=>new Promise(r=>spawn(process.execPath,[__filename,OUT,p],{stdio:'inherit'}).on('exit',r));
 (async()=>{const a=await Promise.all(['man','co','phim','kiem','vang','doi','anhngu'].map(chay));a.push(await chay('nhip'));process.exit(a.some(Boolean)?1:0)})()}
else{
(async()=>{const dir=require('./cua-so.js').dir('reefx-');
const ch=spawn(CH,[...require('./cua-so.js')(),'--remote-debugging-port='+PORT,'--user-data-dir='+dir,'--no-first-run','--touch-events=enabled','--mute-audio','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:'ignore'});
try{let tg;for(let i=0;i<100&&!tg;i++){await ng(200);try{tg=(await(await fetch('http://127.0.0.1:'+PORT+'/json')).json()).find(t=>t.type==='page')}catch(e){}}
const ws=new WebSocket(tg.webSocketDebuggerUrl),w8=new Map();let id=0;await new Promise(r=>ws.onopen=r);
ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.method==='Runtime.exceptionThrown')sai('lỗi trang '+JSON.stringify(d.params.exceptionDetails).slice(0,300));if(w8.has(d.id)){w8.get(d.id)(d.result||{});w8.delete(d.id)}};
const cmd=(method,params={})=>new Promise(r=>{w8.set(++id,r);ws.send(JSON.stringify({id,method,params}))});
const js=async s=>{const r=await cmd('Runtime.evaluate',{expression:s,awaitPromise:true,returnByValue:true});if(r.exceptionDetails){console.log(P,'JS',s.slice(0,80),(r.exceptionDetails.exception||{}).description?.slice(0,200));return}return r.result.value};
const anh=async(f,clip)=>fs.writeFileSync(path.join(OUT,f+'.jpg'),Buffer.from((await cmd('Page.captureScreenshot',{format:'jpeg',quality:88,...(clip?{clip}:{})})).data,'base64'));
let sid,duoi='';const mo=async(st,w=390,h=844,dsf=2,extra='')=>{if(sid)await cmd('Page.removeScriptToEvaluateOnNewDocument',{identifier:sid});sid=(await cmd('Page.addScriptToEvaluateOnNewDocument',{source:inject(st,extra)})).identifier;await cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:dsf,mobile:true});await js('try{sessionStorage.clear()}catch(e){}');await cmd('Page.navigate',{url:B+'fish/index.html'+(duoi?duoi+(/vao=|xem=/.test(duoi)?'':'&vao=be'):'?vao=be')});for(let i=0;i<150;i++){await ng(100);if(await js(`location.pathname==='/fish/index.html'&&document.readyState==='complete'&&!!document.querySelector('#tankCanvas>*')`))break}await ng(900)};
await cmd('Page.enable');await cmd('Runtime.enable');await cmd('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
const tab=t=>js(`document.querySelector('[data-tab=${t}]').click()`);
// thu: chụp nhanh một tình huống. node tools/xem-reef.js <ảnh.jpg-không-đuôi…> thu '<tham số url>' '<js>' [chờ ms] [rộngxcao] [bể]
if(P==='thu'){const [q,l,c,k,be]=process.argv.slice(4);const [w,h]=(k||'390x844').split('x').map(Number),s=JSON.parse(JSON.stringify(base));if(be)s.activeTank=be;duoi=q||'';await mo(s,w,h,2);if(l)console.log(await js(l));await ng(+c||300);await anh('thu-'+(process.env.TEN||'1'))}
// cau: cá bơi vòng sau cầu, thấy qua lòng vòm; cầu chỉ đổi lớp trước/sau, xong thì trở lại
if(P==='cau'){const s=JSON.parse(JSON.stringify(base));s.tanks.freshwater.layout={bridge:{x:50,y:94,size:34}};s.fish=s.fish.filter(f=>[2,5,8].includes(f.id));await mo(s);
 const co=()=>js(`!!document.querySelector('[data-prop=bridge].che')`);let t=0;for(;t<45e3&&!await co();t+=200)await ng(200);dung(await co(),'có cá đi sau cầu sau '+t/1000+' giây');
 let i=0,k=0;for(;k<20e3&&await co();k+=600){if(i<14)await anh('cau-'+String(++i).padStart(2,'0'),await js(`(r=>({x:r.x,y:r.bottom-260,width:r.width,height:260,scale:1}))(tankWrap.getBoundingClientRect())`));await ng(600)}dung(!await co(),'qua xong cầu trở lại lớp sau')}
// vuot: vuốt ngang bằng chạm thật để đổi bể; vuốt dọc và chạm thì không đổi; chụp icon món thèm cạnh mồi thật
if(P==='vuot'){const s=JSON.parse(JSON.stringify(base));s.tanks.royal.owned=false;s.fish=[mk(1,'guppy','freshwater',.34,0),mk(2,'koi','freshwater',.67,1),mk(12,'betta','tropical',.34,0)];await mo(s);
 const th=(type,x,y)=>cmd('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]}),keo=async(x,y,dx,dy)=>{await th('touchStart',x,y);for(let i=1;i<=8;i++){await th('touchMove',x+dx*i/8,y+dy*i/8);await ng(16)}await th('touchEnd');await ng(1300)},be=()=>js('JSON.parse(localStorage.lpFishState).activeTank');
 const y=await js(`(r=>r.top+r.height*.45)(tankWrap.getBoundingClientRect())`);await js(`document.querySelector('[data-drag=worm]').dispatchEvent(new MouseEvent('click',{bubbles:true,detail:0}))`);await ng(700);await anh('vuot-icon');
 await keo(200,y,4,120);dung(await be()==='freshwater','vuốt dọc: ở yên');await keo(300,y,-160,6);dung(await be()==='tropical','vuốt sang trái: qua bể kế');await anh('vuot-2');await keo(300,y,-160,0);dung(await be()==='tropical'&&/chưa mở/.test(await js('toast.textContent')),'bể chưa mua: báo chưa mở');
 await keo(100,y,160,4);dung(await be()==='freshwater','vuốt sang phải: về bể trước');dung(await js(`document.querySelector('#fishDetail').hidden`),'vuốt không mở nhầm bảng cá')}
// bao: nhãn bể báo đúng số cá đói, đơn giao được, cá bán được. node tools/xem-reef.js <ảnh> bao [360|390|412] [en]
if(P==='bao'){const en=process.argv[5]==='en',w=+process.argv[4]||390,h={360:640,390:844,412:915}[w];const s=JSON.parse(JSON.stringify(base));s.activeTank='freshwater';s.fish=[mk(1,'guppy','freshwater',.34,0),mk(2,'koi','freshwater',.34,0),mk(12,'betta','tropical',.34,0),mk(13,'angel','tropical',.67,1),mk(14,'discus','tropical',1,2),mk(22,'arowana','royal',1,2)];
 await mo(s,w,h,2,en?"localStorage.setItem('lpPrefs',JSON.stringify({gfx:2,lang:'en'}));":'');
 const doc=()=>js(`JSON.stringify([...document.querySelectorAll('.tkBtn')].map(b=>[b.querySelector('.tkDoi').hidden?0:+b.querySelector('.tkDoi').textContent,b.querySelector('img.tkBao')?'don':b.querySelector('.tkBao')?'vang':'',b.dataset.tip]))`);
 const v=JSON.parse(await doc());console.log(JSON.stringify(v));dung(v[0][0]===2&&v[1][0]===2&&v[2][0]===0,'số đỏ: Nước Ngọt 2, Thủy Sinh 2, Hoàng Gia không');dung(!v[0][1]&&v[1][1]&&v[2][1],'có icon khi cá lớn bán hoặc giao được');
 await anh('bao-'+w+(en?'-en':''),{x:0,y:0,width:w,height:230,scale:2});console.log(w,String(await js(`(async()=>{const v=await(0,eval)(await(await fetch('/tools/audit-ui.js')).text());return typeof v==='string'?v:JSON.stringify(v)})()`)).replace(/\n/g,' | ').slice(0,400));
 await js(`window._n=document.querySelector('[data-tank=freshwater]');document.querySelector('#feedAll').click()`);await ng(6000);const u=JSON.parse(await doc());dung(u[0][0]===0,'cho ăn xong số đỏ tự tắt');dung(await js(`window._n===document.querySelector('[data-tank=freshwater]')`),'nút không bị dựng lại');
 await js(`document.querySelector('[data-tank=tropical]').click()`);await ng(1800);dung(await js(`document.querySelector('[data-tank=tropical]').classList.contains('on')&&document.querySelectorAll('.tkBtn.on').length===1`),'chạm nhãn sang bể, chỉ một nhãn sáng')}
// camxuc: Đợt 3 (docs/superpowers/plans/2026-12-24-reef-dot-3-cam-xuc.md). node tools/xem-reef.js <ảnh> camxuc [390|360|412] [en|calm]
if(P==='camxuc'){const k=process.argv[5]||'',w=+process.argv[4]||390,h={360:640,390:844,412:915}[w],ten='cx-'+w+(k?'-'+k:'');fs.mkdirSync(OUT,{recursive:true});duoi='?vao=be';
 const G=(ph,them='')=>`localStorage.setItem('lpPrefs',JSON.stringify({gfx:2${k==='en'?",lang:'en'":''}${k==='calm'?',calm:true':''}}));`+(ph===null?'':`localStorage.setItem('lpReefGhe',JSON.stringify(Date.now()-${ph}*6e4));`)+them;
 const co=()=>js(`!!document.querySelector('#chao')`),kho=()=>js(`JSON.stringify(JSON.parse(localStorage.lpFishState).food)`),bam=s=>js(`document.querySelector('${s}').click()`);
 const cho=async(dk,ms=9000)=>{for(const t=Date.now();Date.now()-t<ms;await ng(60))if(await js(`(()=>{try{return !!(${dk})}catch(e){return false}})()`))return true;return false};
 const dem=()=>js(`JSON.parse(localStorage.lpFishState).fish.filter(f=>f.mature&&!f.shown).length`);
 const audit=async nhan=>{const v=await js(`(async()=>await(0,eval)(await(await fetch('/tools/audit-ui.js')).text()))()`),t=[].concat(v).join(' | ');dung(/^KHÔNG THẤY LỖI CƠ BẢN/.test(t),'audit-ui '+nhan+(/^KHÔNG/.test(t)?'':': '+t.slice(0,400)))};
 // guppy (bể đang mở), betta và cá rồng (hai bể kia) cùng đói: ba bể đều có việc
 const S=f=>{const s=JSON.parse(JSON.stringify(base));for(const x of s.fish)if([1,12,21].includes(x.id)){x.pct=.34;x.feedCount=0}f&&f(s);return s};
 // vắng 3 giờ, đủ mồi: cho ăn hết ở cả ba bể, chạm hai lần chỉ trừ một lần
 await mo(S(),w,h,2,G(185));dung(await cho(`document.querySelector('#chao')`),'vắng 3 giờ: có cảnh chào');await ng(900);await anh(ten+'-chao');await audit('cảnh chào');
 if(k==='en')dung(!/[đĐ]|[\u0300-\u036f]/.test((await js(`document.querySelector('#chao').textContent`)).normalize('NFD')),'cảnh chào không còn chữ Việt');
 dung(await js(`document.querySelectorAll('#chao .btnGold').length===1`),'một nút vàng');
 const truoc=JSON.parse(await kho()),can=await js(`AQUARIUM_CORE.chiaMoi(JSON.parse(localStorage.lpFishState)).chia.length`);
 await js(`(b=>{b.click();b.click()})(document.querySelector('#chao .btnGold'))`);await ng(3000);const sau=JSON.parse(await kho()),mat=Object.keys(truoc).reduce((n,x)=>n+truoc[x]-sau[x],0);
 dung(can===3&&mat===can,'cho ăn hết, chạm hai lần: trừ đúng '+can+' phần (thấy '+mat+')');dung(!await co(),'cảnh chào đã đóng');
 dung(await js(`JSON.parse(localStorage.lpFishState).fish.filter(f=>f.tankId!=='freshwater').every(f=>!AQUARIUM_CORE.fishStage(f).hungry)`),'cá ở bể khác đã ăn');
 // cá lớn xong: chữ hiện, có máy quay (giảm chuyển động thì không)
 if(k!=='calm')await cho(`!document.querySelector('#spot.bung')`,6000);dung(await cho(`document.querySelector('#spot.bung')`,9000),'cá lớn xong: bừng sáng');await ng(700);await anh(ten+'-lon');
 dung(await js(`document.querySelector('#tankWrap').classList.contains('quayGan')`)===(k!=='calm'),'máy quay '+(k==='calm'?'đứng yên':'tiến lại'));
 if(!k){
  // thiếu mồi: cho được bao nhiêu thì cho, không âm, nói rõ thiếu
  await mo(S(s=>{s.food={algae:1,worm:0,meat:0}}),w,h,2,G(60));await cho(`document.querySelector('#chao')`);dung(await js(`!!document.querySelector('#chao .thieu')`),'thiếu mồi: nói còn thiếu gì');await anh(ten+'-thieu');await audit('thiếu mồi');
  await bam('#chao .btnGold');await ng(2500);const f=JSON.parse(await kho());dung(Object.values(f).every(n=>n===0),'thiếu mồi: kho về 0, không âm '+JSON.stringify(f));
  await mo(S(s=>{s.food={algae:0,worm:0,meat:0}}),w,h,2,G(60));await cho(`document.querySelector('#chao')`);dung(/VÀO TRẠI/.test(await js(`document.querySelector('#chao .btnGold').textContent`)),'hết sạch mồi: nút là VÀO BỂ');
  await js('LumaBack.back()');await ng(700);dung(!await co()&&await js(`location.pathname.endsWith('/fish/index.html')&&!document.body.classList.contains('dangCua')`),'Back: chỉ đóng cảnh chào, vẫn ở bể');
  // vắng ngắn, bể trống: không hiện
  await mo(S(),w,h,1,G(.2));await ng(1500);dung(!await co(),'vắng 12 giây: không chào');
  await mo(S(s=>{s.fish=[]}),w,h,1,G(600));await ng(1500);dung(!await co(),'bể trống: không chào');
  // đang ở cửa: cá lớn chờ, vào bể mới diễn
  duoi='?vao=cua';await mo(S(),w,h,1,G(.2));const c0=await dem();await ng(4500);dung(c0>0&&await dem()===c0,'ở cửa: '+c0+' con lớn vẫn chờ (còn '+await dem()+')');
  await bam('#cuaVao');dung(await cho(`document.querySelector('#spot.bung')`,8000),'vào bể rồi mới diễn');duoi='?vao=be';
  // giao đơn: cá bay tới khách, khách cảm ơn
  await mo(S(s=>{s.fish.forEach(f=>f.shown=1);s.ordersDay=new Date().toLocaleDateString('sv-SE');s.orders=['discus','goldfish','koi'].map((x,i)=>({id:s.ordersDay+'-'+(i+1),speciesId:x,variant:'normal',need:1+(i>1),done:0,reward:9,claimed:false}))}),w,h,2,G(.2));await bam('[data-tab=orders]');await ng(400);
  const g=await js(`(()=>{const b=document.querySelector('[data-deliver]');if(!b)return 0;b.click();return 1})()`);if(g){dung(await cho(`document.querySelector('.giaoCa,.cfm')`,1500),'giao đơn: cá bay');dung(await cho(`document.querySelector('.camOn')`,2500),'giao đơn: khách cảm ơn');await ng(250);await anh(ten+'-giao')}else sai('giao đơn: không thấy nút Giao');
 }
}
// cua: cửa chọn game (hợp đồng ở docs/superpowers/plans/2026-12-24-reef-dot-1-cua.md). node tools/xem-reef.js <ảnh> cua [360|390|412] [en|trong|nhieu]
//  (bỏ trống) đổi ba game bằng chạm thật, vào rồi lùi, và các ca Review Focus 1–4 · en: tiếng Anh · trong: người mới · nhieu: sáu game (Review Focus 5)
if(P==='cua'){const k=process.argv[5]||'',w=+process.argv[4]||390,h={360:640,390:844,412:915}[w],s=JSON.parse(JSON.stringify(base));s.activeTank='freshwater';s.fish=[mk(1,'guppy','freshwater',.34,0),mk(2,'koi','freshwater',.34,0),mk(12,'betta','tropical',.34,0),mk(14,'discus','tropical',1,2)];duoi='?vao=cua';fs.mkdirSync(OUT,{recursive:true});
 const luu="localStorage.setItem('lpVuaState','{\"best\":148210}');localStorage.setItem('lpRanState',JSON.stringify({v:1,sao:{1:7,2:7,3:3},best:0,bao:[]}));",
  dau=k==='en'?luu+"localStorage.setItem('lpPrefs',JSON.stringify({gfx:2,lang:'en'}));":k==='trong'?"['lpGuide','lpVuaState','lpRanState','lpReefCua','lpFishState'].forEach(x=>localStorage.removeItem(x));":luu;
 const vao=(extra='')=>mo(k==='trong'?null:s,w,h,2,dau+extra),ten=w+(k?'-'+k:'');
 const cho=async(dk,ms=9000)=>{for(const t=Date.now();Date.now()-t<ms;await ng(100))if(await js(`(()=>{try{return !!(${dk})}catch(e){return false}})()`))return true;return false};
 const th=(type,x,y)=>cmd('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
 const khung=sel=>js(`(e=>{if(!e)return null;const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2,l:r.left,r:r.right,t:r.top,b:r.bottom}})(document.querySelector('${sel}'))`);
 // chạm thật vào giữa phần tử; báo HỎNG nếu không có hoặc bị lớp khác che
 const cham=async sel=>{const p=await khung(sel);if(!p){sai('không có '+sel);return}if(!await js(`document.querySelector('${sel}').contains(document.elementFromPoint(${p.x},${p.y}))`))sai(sel+' bị che ở giữa');await th('touchStart',p.x,p.y);await th('touchEnd')};
 const vuot=async(x,y,x2,y2)=>{await th('touchStart',x,y);for(let i=1;i<=8;i++){await th('touchMove',x+(x2-x)*i/8,y+(y2-y)*i/8);await ng(16)}await th('touchEnd')};
 const chip=g=>`#cuaHang .cuaChon[data-game="${g}"]`,dang=()=>js(`document.querySelector('#cua').dataset.game`);
 const audit=async nhan=>{const v=await js(`(async()=>await(0,eval)(await(await fetch('/tools/audit-ui.js')).text()))()`),t=[].concat(v).join(' | ');dung(/^KHÔNG THẤY LỖI CƠ BẢN/.test(t),'audit-ui '+nhan+(/^KHÔNG/.test(t)?'':': '+t.slice(0,400)))};
 const thieu=()=>js(`['#cua[data-game]','#cuaHang .cuaChon[data-game]','#cuaTen','#cuaTa','#cuaTin','#cuaVao','.cuaCanh[data-game]'].filter(q=>!document.querySelector(q)).concat(window.ReefCua&&ReefCua.them&&ReefCua.chon?[]:['ReefCua.them/chon'])`);
 const VN={nuoi:['Trại Cá','Nuôi cá lớn để bán hoặc đem về làm cảnh','VÀO TRẠI'],canh:['Bể Cảnh','Cá của bạn sống thật từng ngày','VÀO'],vua:['Vua Rạn','Cá lớn nuốt cá bé','VÀO'],ran:['Giữ Rạn','Nhặt ngọc, bắn thú dữ','VÀO']};
 // mọi thứ trên cửa phải khớp game g đang đứng
 const soi=async g=>{const v=await js(`(()=>{const c=document.querySelector('#cua'),t=i=>document.getElementById(i).textContent.replace(/\\s+/g,' ').trim(),
   thay=e=>{if(getComputedStyle(e).display==='none'||getComputedStyle(e).visibility==='hidden')return false;for(let p=e;p;p=p.parentElement)if(getComputedStyle(p).opacity==='0')return false;return true},L=[...document.querySelectorAll('.cuaCanh')];
   return{g:c.dataset.game,an:c.hidden,ten:t('cuaTen'),ta:t('cuaTa'),tin:t('cuaTin'),nut:t('cuaVao').toLocaleUpperCase('vi'),chon:[...document.querySelectorAll('.cuaChon[aria-pressed="true"]')].map(e=>e.dataset.game).join(),
   on:L.filter(e=>e.classList.contains('on')).map(e=>e.dataset.game).join(),thay:L.filter(thay).map(e=>e.dataset.game).join(),doi:(d=>d?(d.hidden||!d.getClientRects().length?0:+d.textContent):-1)(document.querySelector('.cuaChon[data-game=nuoi] .tkDoi'))}})()`);
  if(!v){sai(g+': không đọc được cửa');return}
  dung(!v.an&&v.g===g&&v.chon===g,g+': #cua[data-game] và nút tròn đang chọn (thấy '+v.g+' / '+v.chon+')');
  dung(v.on===g&&v.thay===g,g+': đúng một .cuaCanh.on và chỉ lớp đó thấy được (on='+v.on+', thấy='+v.thay+')');
  if(k==='en'){const co=[v.ten,v.ta,v.tin,v.nut].filter(x=>/[đĐ]|[\u0300-\u036f]/.test(x.normalize('NFD')));dung(v.ten&&v.ta&&v.nut&&!co.length,g+': tiếng Anh, không còn chữ Việt '+co.join(' / '))}
  else dung(v.ten===VN[g][0]&&v.ta===VN[g][1]&&v.nut===VN[g][2],g+': tên, mô tả, chữ nút ('+[v.ten,v.ta,v.nut].join(' / ')+')');
  const tin=k==='trong'?{nuoi:/\S/,canh:/0\/3/,vua:/^(?!.*148)/,ran:/1\/15.*0\/45/}[g]:{nuoi:/(Cấp|Level) 12\s*3 (cá đang đói|fish hungry)/,canh:/0\/3/,vua:/148[.,]210/,ran:/4\/15.*8\/45/}[g];dung(tin.test(v.tin),g+': tình trạng "'+v.tin+'"');
  dung(v.doi===(k==='trong'?0:3),g+': số cá đói trên nút Nuôi cá = '+v.doi)};
 await vao();await ng(900);
 const mat=await thieu();
 if(!mat||mat.length)sai('thiếu phần tử của cửa mới: '+(mat||['không đọc được trang']).join(', '));
 else if(k==='nhieu'){
  await js(`[5,6].forEach(i=>ReefCua.them({id:'g'+i,name:'Game thử '+i,line:'Một dòng mô tả dài vừa phải số '+i,anh:'img/logo.webp',hinh:'img/logo.webp',url:'ran.html'}))`);await ng(600);
  const ds=await js(`[...document.querySelectorAll('#cuaHang .cuaChon')].map(e=>e.dataset.game)`);dung(ds.length===6&&new Set(ds).size===6,'sáu nút tròn: '+ds.join());
  const trong=async(g,cach)=>{await ng(800);const c=await khung(chip(g)),H=await khung('#cuaHang');dung(await dang()===g&&c&&c.l>=Math.max(0,H.l)-1&&c.r<=Math.min(w,H.r)+1&&c.t>=0&&c.b<=h+1,cach+' '+g+': hình đang chọn nằm trọn trong màn'+(c?' ['+Math.round(c.l)+'…'+Math.round(c.r)+'/'+w+']':''))};
  for(const g of [...ds,...ds.slice().reverse()]){await js(`ReefCua.chon('${g}')`);await trong(g,'chon')}
  await anh('cua-'+ten+'-dau');await audit('đứng ở game đầu');
  for(const g of ds.slice(1)){await vuot(w-40,h*.35,40,h*.35);await trong(g,'vuốt tới')}
  dung(await js(`document.querySelector('#cuaTen').textContent.includes('Game thử 6')`),'tên đổi theo game thứ sáu');
  await anh('cua-'+ten+'-cuoi');await audit('đứng ở game thứ sáu')}
 else{
  const thuTu=await js(`[...document.querySelectorAll('#cuaHang .cuaChon')].map(e=>e.dataset.game)`);dung(thuTu.slice().sort().join()==='canh,nuoi,ran,vua','bốn nút tròn: '+thuTu.join());
  await soi('nuoi');await audit('nuoi');await anh('cua-'+ten+'-nuoi');
  for(const g of ['canh','vua','ran','nuoi']){await cham(chip(g));await ng(900);await soi(g);if(g!=='nuoi'){await audit(g);await anh('cua-'+ten+'-'+g)}}
  dung(await js(`localStorage.getItem('lpReefCua')===null`),'mới đổi qua lại, chưa bấm VÀO: chưa ghi lpReefCua');
  if(k==='trong'){await ng(900);dung(await js(`!document.querySelector('.lgT')`),'ở cửa chưa hiện mẹo nuôi cá')}
  // vào bể rồi lùi: đứng ở Nuôi cá
  await cham('#cuaVao');dung(await cho(`document.querySelector('#cua').hidden&&!document.body.classList.contains('dangCua')&&getComputedStyle(document.querySelector('.reef')).visibility==='visible'`,4000),'VÀO BỂ: vào bể');
  dung(await js(`localStorage.getItem('lpReefCua')==='nuoi'`),'ghi lpReefCua=nuoi');await anh('cua-'+ten+'-be');
  if(k==='trong'){dung(await cho(`document.querySelector('.lgT')`,3000),'vào bể lần đầu mới hiện mẹo');await js('LumaGuide.close()')}
  await js(`document.querySelector('#veCua').click()`);await ng(900);await soi('nuoi');
  // vào game khác rồi lùi: đứng đúng game đó
  for(const g of ['ran','vua','canh']){await cham(chip(g));await ng(700);await cham('#cuaVao');
   dung(await cho(`location.pathname.endsWith('/${g}.html')&&document.readyState==='complete'&&window.LumaBack&&!(window.LumaScene&&LumaScene.busy)`),'VÀO: tới '+g+'.html');await ng(700);
   dung(await js(`localStorage.getItem('lpReefCua')==='${g}'`),'ghi lpReefCua='+g);await js('LumaBack.back()');
   dung(await cho(`location.pathname.endsWith('/fish/index.html')&&document.querySelector('#cua:not([hidden])[data-game]')&&!(window.LumaScene&&LumaScene.busy)`),'lùi từ '+g+': về cửa');await ng(900);await soi(g)}
  if(!k){
   const moiVao=async(extra)=>{await vao(extra);await ng(600)},GHI=m=>`localStorage.setItem('lpReefCua','${m}');`;
   // Review Focus 1: mã lạ hoặc game đã gỡ trong lpReefCua thì đứng ở Nuôi cá (ca đối chứng: mã đúng thì được đọc)
   await moiVao(GHI('ran'));dung(await dang()==='ran','RF1 đối chứng: lpReefCua=ran thì đứng ở ran');
   for(const m of ['bien-sau','constructor','']){await moiVao(GHI(m));await soi('nuoi')}
   // Review Focus 2: mở thẳng Vua Rạn (không qua cửa) rồi lùi thì cửa đứng ở Vua Rạn, dù lần vào trước là game khác
   await moiVao(GHI('ran'));await js(`sessionStorage.removeItem('lpDuong')`);await cmd('Page.navigate',{url:B+'fish/vua.html'});
   dung(await cho(`location.pathname.endsWith('/vua.html')&&document.readyState==='complete'&&window.LumaBack`),'RF2 mở thẳng vua.html');await ng(900);await js('LumaBack.back()');
   dung(await cho(`location.pathname.endsWith('/fish/index.html')&&document.querySelector('#cua:not([hidden])[data-game]')`),'RF2 lùi: về cửa Reef');await ng(900);dung(await dang()==='vua','RF2 cửa đứng ở Vua Rạn (thấy '+await dang()+')');
   // đếm số lần vào: bể thì gọi LumaGuide.meo một lần, game khác thì gọi LumaScene.go một lần (bản đếm không chuyển trang)
   const DEM=`window._go=[];window._meo=0;LumaScene.go=u=>{_go.push(u)};window.LumaGuide=window.LumaGuide||{};LumaGuide.meo=()=>{_meo++};`;
   const chuaVao=async t=>{await ng(1200);dung(await js(`location.pathname.endsWith('/fish/index.html')&&!cua.hidden&&document.body.classList.contains('dangCua')&&!_go.length&&!_meo`),t+': không vào game')};
   // Review Focus 3: vuốt ngang rồi nhả ngay trên nút VÀO thì không vào
   for(const g of ['nuoi','ran']){
    const chuan=async()=>{await moiVao(GHI(g));await js(DEM);return khung('#cuaVao')};
    let p=await chuan();const ngoai=p.r<w-30?w-10:p.l>30?10:p.r-8;await vuot(ngoai,p.y,p.x,p.y);await chuaVao('RF3 '+g+' vuốt từ cạnh nút vào giữa nút');
    p=await chuan();await vuot(p.r-8,p.y,p.l+8,p.y);await chuaVao('RF3 '+g+' vuốt ngang trong lòng nút');
    p=await chuan();const chuot=(type,x,y)=>cmd('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1});
    await chuot('mousePressed',ngoai,p.y);for(let i=1;i<=8;i++)await chuot('mouseMoved',ngoai+(p.x-ngoai)*i/8,p.y);await chuot('mouseReleased',p.x,p.y);await chuaVao('RF3 '+g+' kéo chuột rồi nhả trên nút')}
   // vuốt trên cảnh đổi game; vuốt dọc thì không
   await moiVao(GHI('nuoi'));await js(DEM);const ds=await js(`[...document.querySelectorAll('#cuaHang .cuaChon')].map(e=>e.dataset.game)`);
   await vuot(w-40,h*.35,40,h*.35);await ng(900);await soi(ds[1]);await vuot(40,h*.35,w-40,h*.35);await ng(900);await soi(ds[0]);await vuot(w/2,h*.25,w/2+5,h*.5);await ng(900);await soi(ds[0]);await vuot(w-8,h*.35,40,h*.35);await ng(900);await soi(ds[0]);await chuaVao('vuốt đổi game');
   // Review Focus 4: chạm VÀO hai lần liền chỉ vào một lần
   for(const g of ['nuoi','ran','vua']){await moiVao(GHI(g));await js(DEM);const p=await khung('#cuaVao');for(let i=0;i<2;i++){await th('touchStart',p.x,p.y);await th('touchEnd');await ng(60)}await ng(1500);
    const n=await js(g==='nuoi'?'[_meo,_go.length]':'[_go.length,_meo]');dung(n&&n[0]===1&&n[1]===0,'RF4 '+g+': chạm hai lần, vào đúng một lần ('+n+')')}
  }
 }
}
if(P==='man'){
 await mo(null);await anh('01-trong');
 await mo(base);await anh('02-ngot');await js(`document.querySelector('#watch').click()`);await ng(900);await anh('03-ngam');await js(`document.querySelector('#watch').click()`);
 await js(`document.querySelector('[data-tank=tropical]').click()`);await ng(2500);await anh('04-thuysinh');
 await js(`document.querySelector('[data-tank=royal]').click()`);await ng(2500);await anh('05-hoanggia');await js(`document.querySelector('[data-tank=freshwater]').click()`);
 await tab('shop');await ng(500);await anh('06-shop');await js(`document.querySelector('#panelBody').scrollTop=9999`);await ng(300);await anh('07-shop-cuoi');
 await js(`document.querySelector('#objects').click()`);await ng(500);await anh('08-trangtri');await js(`document.querySelector('#stock').click()`);
 await tab('orders');await ng(400);await anh('09-don');await tab('book');await ng(400);await anh('10-sach');await tab('tank');await ng(300);
 await js(`document.querySelector('#tankList').click();document.querySelector('[data-fd-open="7"]').click()`);await ng(900);await anh('11-chitiet');await js(`document.querySelector('[data-fd-close]').click();document.querySelector('#tankList').click()`);await ng(500);await anh('12-lietke');await js(`document.querySelector('[data-fd-close]').click();document.querySelector('#openOptions').click()`);await ng(500);await anh('13-caidat');
}
if(P==='co')for(const [w,h] of [[360,640],[390,844],[412,915]].filter(x=>!process.argv[4]||x[0]===+process.argv[4])){await mo(base,w,h,2);for(const t of ['tank','shop','orders','book']){await tab(t);await ng(500);console.log(w+'x'+h,t,String(await js(`(async()=>{const v=await(0,eval)(await(await fetch('/tools/audit-ui.js')).text());return typeof v==='string'?v:JSON.stringify(v)})()`)).replace(/\n/g,' | ').slice(0,500));if(w!==390)await anh('co-'+w+'-'+t)}
 await tab('tank');console.log(w+'x'+h,'bể chiếm',await js(`(()=>{const r=document.querySelector('#tankWrap').getBoundingClientRect(),f=document.querySelector('.swimFish').getBoundingClientRect(),n=document.querySelector('.fishSprite')||{};return JSON.stringify({be:[r.width|0,r.height|0],phanTram:Math.round(r.height/innerHeight*100),ngang:document.documentElement.scrollWidth>innerWidth})})()`))}
if(P==='phim'){
 await mo(base,390,844,1);const o=JSON.parse(await js(`(()=>{const r=document.querySelector('#tankWrap').getBoundingClientRect();return JSON.stringify([r.left,r.top,r.width,r.height])})()`));const c={x:o[0],y:o[1],width:o[2],height:o[3],scale:1};
 const phim=async(ten,n,ms,clip,cols)=>{const d='_'+ten;fs.mkdirSync(path.join(OUT,d),{recursive:true});for(let i=0;i<n;i++){const t=Date.now();await anh(d+'/'+String(i).padStart(2,'0'),clip);await ng(Math.max(0,ms-(Date.now()-t)))}spawnSync('ffmpeg',['-y','-v','error','-i',path.join(OUT,d,'%02d.jpg'),'-vf','scale=300:-1,tile='+cols+'x'+Math.ceil(n/cols)+':padding=4','-frames:v','1',path.join(OUT,ten+'.jpg')])};
 await phim('phim-boi',8,250,c,4);
 // thả ăn bằng chạm thật
 const r=JSON.parse(await js(`(()=>{const r=document.querySelector('[data-drag=algae]').getBoundingClientRect();return JSON.stringify([r.left+r.width/2,r.top+r.height/2])})()`));
 const th=(type,x,y)=>cmd('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
 await th('touchStart',...r);await ng(40);await th('touchEnd');await ng(300);console.log('chạm thức ăn, toast =',await js(`document.querySelector('#toast').hidden?'(không)':document.querySelector('#toast').textContent`),'| kho',await js(`JSON.parse(localStorage.lpFishState).food.algae`));
 await th('touchStart',...r);for(let i=1;i<=8;i++){await th('touchMove',r[0]+(190-r[0])*i/8,r[1]+(o[1]+80-r[1])*i/8);await ng(16)}await th('touchEnd');await phim('phim-an',8,450,c,4);console.log('sau kéo, kho',await js(`JSON.parse(localStorage.lpFishState).food.algae`));
 // cá lớn xong: đặt 1 con còn 1,5s
 const near=JSON.parse(JSON.stringify(base));near.fish[0].pct=.998;near.fish[0].feedCount=2;near.fish[0].variant='gold';await mo(near,390,844,1);await phim('phim-lonxong',12,420,{x:0,y:0,width:390,height:844,scale:1},6);
 // mở hộp
 await js(`document.querySelector('[data-tab=shop]').click()`);await js(`Math.random=()=>.005;(()=>{const s=JSON.parse(localStorage.lpFishState)})()`);
 const few=JSON.parse(JSON.stringify(base));few.fish=few.fish.slice(0,3);await mo(few,390,844,1);await js(`document.querySelector('[data-tab=shop]').click();window.__r=Math.random;document.querySelector('[data-buy=koi]').click()`);await ng(600);await anh('14-hoimua');await js(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='MUA');Math.random=()=>.005;b.click();setTimeout(()=>Math.random=window.__r,60)})()`);await phim('phim-mohop',12,560,{x:0,y:0,width:390,height:844,scale:1},6);
}
if(P==='anhngu'){
 // mọi loài × màu × trạng thái (đói, đang lớn, lớn xong) rồi mở hết các bảng; chữ còn dấu tiếng Việt trên trang là HỎNG
 const VN=/[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i,sot=new Map(),LO=[['guppy','freshwater'],['goldfish','freshwater'],['koi','freshwater'],['neon','tropical'],['betta','tropical'],['angel','tropical'],['discus','tropical'],['arowana','royal']],MAUS=['normal','silver','crystal','gold','rainbow'];
 const soi=async o=>{for(const t of await js(`(()=>{const a=[],w=document.createTreeWalker(document.body,5,{acceptNode:n=>n.nodeType===1&&(/SCRIPT|STYLE/.test(n.nodeName)||n.hasAttribute('data-noi18n'))?2:1});let n;while(n=w.nextNode()){if(n.nodeType===3)a.push(n.data.trim());else for(const k of ['aria-label','title','alt','placeholder'])if(n.hasAttribute(k))a.push(n.getAttribute(k))}return a.concat(LpLang.missing())})()`)||[])if((VN.test(t)||/\d[gp]\b/.test(t))&&!sot.has(t))sot.set(t,o)};
 const st=JSON.parse(JSON.stringify(base));let i=100;st.fish=[];for(const [sp,tk] of LO)for(const v of MAUS)for(const [pct,fc] of [[.2,1],[.6,1],[1,2]])st.fish.push(mk(i++,sp,tk,pct,fc,v));for(const k in st.tanks)st.tanks[k].slots=60;
 duoi='?lang=en&i18n=debug';await mo(st);{const c=['Đói — cần 1 Trùn Huyết (34%)','Còn 7m 2s (77%)','Không có kỹ năng'];for(const x of c){const r=await js('LpT('+JSON.stringify(x)+')');console.log('   ',x,'→',r);if(VN.test(r))sot.set(x,'ghép câu')}}await soi('bể');
 for(const tk of ['freshwater','tropical','royal']){await js(`document.querySelector('[data-tank=${tk}]').click()`);await ng(1300);await js(`document.querySelector('#tankList').click()`);await ng(150);await soi('danh sách '+tk);
  const ids=await js(`[...document.querySelectorAll('[data-fd-open]')].map(e=>e.dataset.fdOpen)`);
  for(const d of ids){await js(`document.querySelector('[data-fd-open="${d}"]').click()`);await ng(40);await soi('chi tiết');await js(`document.querySelector('[data-fd-back]').click()`);await ng(20)}
  await js(`document.querySelector('[data-fd-close]').click()`);
  for(const t of ['shop','orders','book','tank']){await tab(t);await ng(200);await soi(t)}}
 await tab('shop');await js(`document.querySelector('#objects').click()`);await ng(250);await soi('trang trí');await js(`document.querySelector('#stock').click();document.querySelector('[data-shop-guide]').click()`);await ng(200);await soi('hướng dẫn 1');await js(`document.querySelector('[data-sg-page="1"]').click()`);await ng(200);await soi('hướng dẫn 2');await js(`document.querySelector('[data-sg-close]').click();document.querySelector('#openOptions').click()`);await ng(250);await soi('cài đặt');await js(`document.querySelector('#closeOptions').click()`);
 for(const sp of LO){await js(`document.querySelector('[data-tank=${sp[1]}]').click()`);await ng(1300);await js(`document.querySelector('[data-buy=${sp[0]}]:not(:disabled)')?.click()`);await ng(250);await soi('hỏi mua '+sp[0]);if(await js('LumaConfirm.isOpen()')){await js(`document.querySelector('.cfmNo').click()`);await ng(350)}}
 for(const [t,o] of sot)console.log('    còn chữ Việt ['+o+']:',t);dung(st.fish.length===120&&!sot.size,'tiếng Anh: '+st.fish.length+' con cá và mọi bảng, còn '+sot.size+' câu chưa dịch');
}
if(P==='kiem'){
 const V=()=>js('JSON.parse(localStorage.lpSharedWallet).gold'),bam=s=>js(`document.querySelector(${JSON.stringify(s)}).click()`),mau=s=>js(`document.querySelector(${JSON.stringify(s)}).textContent`),hoi=()=>js('LumaConfirm.isOpen()'),ds=async()=>{await js(`document.querySelector('#tankList').click()`);await ng(250)},con=()=>js(`JSON.parse(localStorage.lpFishState).fish.map(f=>f.speciesId+'/'+f.variant).join(' ')`);
 const d=new Date().toLocaleDateString('sv-SE'),don=(x,sp='koi')=>[1,2,3].map(i=>({id:x+'-'+i,speciesId:sp,variant:'normal',need:1,done:0,reward:45,claimed:false}));
 const bo=(fish,them={})=>Object.assign(JSON.parse(JSON.stringify(base)),{fish,ordersDay:d,orders:don(d)},them);
 // bán: nhãn = số vào ví; cá hiếm phải hỏi
 await mo(bo([mk(1,'guppy','freshwater',1,2,'silver'),mk(2,'koi','freshwater',1,2,'rainbow'),mk(3,'koi','freshwater',1,2)]));
 await ds();let v=await V(),n=+(await mau('[data-fd-sell="1"]')).match(/\d+/)[0];await bam('[data-fd-sell="1"]');await ng(300);dung(await V()-v===n,'bán Bảy Màu ánh bạc: nhãn '+n+', ví tăng '+(await V()-v));
 await ds();v=await V();n=+(await mau('[data-fd-sell="2"]')).replace(/\D/g,'');await bam('[data-fd-sell="2"]');await ng(400);dung(await hoi(),'bán Koi cầu vồng thì hỏi trước');await anh('hoi-ban');await bam('.cfmNo');await ng(400);dung(await V()===v&&(await con()).includes('rainbow'),'bấm Giữ lại: cá và ví nguyên vẹn');
 // shop: chạm hình cá cũng hỏi mua như bấm nút giá
 await tab('shop');await ng(300);await js(`document.querySelector('[data-buy=guppy]').closest('.fcard').querySelector('.fArt img').click()`);await ng(400);dung(await hoi()&&/Bảy Màu/.test(await mau('.cfm')),'chạm hình cá trong shop: hiện hỏi mua');await bam('.cfmNo');await ng(400);
 // chi tiết mở từ danh sách: nút quay lại và Back của máy đều về danh sách; mở thẳng từ bể thì không có nút
 const oDs=()=>js(`!document.querySelector('#fishDetail').hidden&&!!document.querySelector('#fishDetail .fdList')`);
 await tab('tank');await ds();await bam('[data-fd-open="3"]');await ng(700);await anh('chitiet-ds');dung(!(await oDs()),'mở chi tiết từ danh sách');await bam('[data-fd-back]');await ng(300);dung(await oDs(),'nút Danh sách cá: về lại danh sách');
 await bam('[data-fd-open="3"]');await ng(300);await js('history.back()');await ng(500);dung(await oDs(),'Back của máy: về lại danh sách');await bam('[data-fd-close]');await ng(300);
 // giao đơn: lấy con rẻ nhất; chỉ còn con quý thì hỏi
 await tab('orders');await ng(200);v=await V();n=+(await mau('.card:has([data-deliver]:not(:disabled)) .ordR')).replace(/\D/g,'');await bam('[data-deliver]:not(:disabled)');await ng(400);dung(await V()-v===n,'thưởng đơn: nhãn '+n+', ví tăng '+(await V()-v));dung(!(await hoi())&&(await con())==='koi/rainbow','giao đơn Koi: tự lấy con thường, giữ cầu vồng');
 await bam('[data-deliver]:not(:disabled)');await ng(400);dung(await hoi(),'chỉ còn cầu vồng thì hỏi trước khi giao');await anh('hoi-giao');await bam('.cfmNo');await ng(300);dung((await con())==='koi/rainbow','không giao thì cá còn');
 await tab('tank');await ng(200);await ds();n=+(await mau('[data-fd-sell="2"]')).replace(/\D/g,'');await bam('[data-fd-sell="2"]');await ng(400);v=await V();await bam('.cfmOk');await ng(400);dung(await V()-v===n&&n<304,'đồng ý bán, đã quá trần: nhãn '+n+', ví tăng '+(await V()-v));
 await mo(bo([mk(1,'arowana','royal',1,2)],{activeTank:'royal'}));await ds();v=await V();await bam('[data-fd-sell]');await ng(300);dung(await V()-v===150,'Cá Rồng mua 120 bán được '+(await V()-v));
 // đơn cũ qua ngày thì đổi; thưởng ghi đúng
 await mo(bo([],{ordersDay:'2020-01-01',orders:don('2020-01-01')}));dung(await js(`JSON.parse(localStorage.lpFishState).ordersDay`)===d,'đơn sang ngày mới');await tab('orders');await ng(200);dung(/\+3/.test(await mau('.ordSum')),'thưởng đủ 3 đơn ghi +3');
 await mo(bo([]));await js(`window.__D=Date;Date=class extends __D{constructor(...a){a.length?super(...a):super(__D.now()+864e5)}static now(){return __D.now()+864e5}}`);await ng(1400);dung(await js(`JSON.parse(localStorage.lpFishState).ordersDay`)!==d,'mở qua nửa đêm: đơn tự đổi');
 // bảng chi tiết: cảnh sau lùi mờ; màu độ hiếm giống nhau ở mọi nơi
 await mo(bo([{...mk(7,'goldfish','freshwater',1,2,'crystal'),shown:1}]));await ng(600);await js(`document.querySelector('[data-fish="7"]').click()`);await ng(900);dung(await js(`document.documentElement.classList.contains('lk-behind')`),'mở chi tiết thì cảnh sau lùi mờ');await anh('chitiet');
 dung(await js(`!!document.querySelector('.swimFish.in3d')&&!!document.querySelector('.fdHero .ca3d')`),'chạm cá đã lớn: bảng mở với con cá sống');
 // chạm mặt nước: mỗi con đói một phần đúng loại; hết kho thì hỏi mua
 const cham=(x,y)=>js(`(()=>{const t=document.querySelector('#tankWrap'),r=t.getBoundingClientRect();t.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1,clientX:r.left+r.width*${x},clientY:r.top+r.height*${y}}))})()`),kho=()=>js(`JSON.stringify(JSON.parse(localStorage.lpFishState).food)`);
 await mo(bo([mk(1,'guppy','freshwater',.34,0),mk(2,'koi','freshwater',.34,0),mk(3,'koi','freshwater',.67,1),mk(4,'goldfish','freshwater',.1,0)],{food:{algae:5,worm:5,meat:5}}));dung(await js(`[...document.querySelectorAll('#feedAll span')].map(s=>s.querySelector('img').src.match(/food.(\\w+)/)[1]+s.querySelector('b').textContent).join()`)==='algae1,worm2','nút trên mặt nước ghi đúng món và số cá đói');
 await cham(.5,.08);await ng(900);dung(await kho()==='{"algae":4,"worm":3,"meat":5}','chạm mặt nước: rắc 1 tảo, 2 trùn: '+await kho());await cham(.5,.08);await ng(700);dung(await kho()==='{"algae":4,"worm":3,"meat":5}','chạm lần nữa khi mồi còn đó: không rắc thừa');
 for(let i=0;i<120&&await js(`!!document.querySelector('.isHungry')`);i++)await ng(100);dung(!(await js(`!!document.querySelector('.isHungry')`)),'cả ba con ăn được mồi');
 await cham(.5,.5);await ng(200);dung(await js(`!!document.querySelector('.gokinh')`)&&await kho()==='{"algae":4,"worm":3,"meat":5}','gõ kính: có vòng sóng, không tốn mồi');
 await mo(bo([mk(1,'koi','freshwater',.34,0)],{food:{algae:5,worm:0,meat:0}}));await cham(.5,.08);await ng(400);dung(await hoi(),'hết trùn: chạm mặt nước hỏi mua');await bam('.cfmNo');
 // khoảnh khắc trưởng thành: lần lượt từng con, chỉ một lần
 await mo(bo([mk(1,'koi','freshwater',1,2,'gold'),mk(2,'guppy','freshwater',1,2)]));for(let i=0;i<30&&!(await js(`document.querySelector('#spot').classList.contains('on')`));i++)await ng(100);const t1=await mau('#spot b');await ng(700);await anh('lon-1');await cham(.5,.5);for(let i=0;i<40&&!(await js(`!!document.querySelector('#spot b')&&document.querySelector('#spot b').textContent!==${JSON.stringify(t1)}`));i++)await ng(100);const t2=await js(`(document.querySelector('#spot b')||{}).textContent`);dung(t1&&t2&&t1!==t2,'hai con lớn lúc vắng: diễn lần lượt '+t1+' rồi '+t2);await cham(.5,.5);await ng(400);dung(await js(`JSON.parse(localStorage.lpFishState).fish.every(f=>f.shown)&&!document.querySelector('#spot').classList.contains('on')`),'diễn xong thì nhớ, không diễn lại');
 // sang bể: lướt rồi lưu đúng bể; cửa hàng ba trạng thái; sách cá
 await bam('[data-tank=tropical]');await ng(1300);dung(await js(`JSON.parse(localStorage.lpFishState).activeTank`)==='tropical','lướt sang bể Thủy Sinh');
 await mo(bo([],{xp:0}));await tab('shop');await ng(200);dung(await js(`['.buy[data-buy]','.locked .buy[disabled]'].every(q=>document.querySelector('#panelBody '+q))`),'cửa hàng: có con mua được, có con khóa cấp');await mo(bo([],{activeTank:'freshwater'}));await tab('shop');await ng(200);await bam('[data-goto=tropical]');await ng(300);dung(await js(`JSON.parse(localStorage.lpFishState).activeTank`)==='tropical','bấm loài khác bể thì sang đúng bể');
 await tab('book');await ng(300);await bam('[data-trang="5"]');await ng(700);dung(await js(`!!document.querySelector('.bkStage .ca3d')&&document.querySelectorAll('.bkMaus .bong').length===3`),'sách cá: Koi đã có thì bơi, ba màu thiếu chỉ là bóng');
 // mở hộp: nút chỉ hiện khi cá đã lộ
 await mo(bo([]));await tab('shop');await bam('[data-buy=koi]');await ng(500);await js(`[...document.querySelectorAll('.cfmOk')][0].click()`);await ng(1500);dung(await js(`getComputedStyle(document.querySelector('.rvGo')).opacity`)==='0','trứng chưa nở thì chưa có nút');await anh('trung');await js(`document.querySelector('.rvl').click()`);await ng(2300);dung(await js(`!document.querySelector('.rvl')||getComputedStyle(document.querySelector('.rvGo')).opacity>.9`),'cá lộ rồi mới có nút');
 // thả qua đêm
 const dem=bo([mk(1,'discus','tropical',.1,0)],{activeTank:'tropical'});dem.tanks.tropical.pellets=[{food:'algae',x:.4,time:Date.now()-36e6},{food:'algae',x:.6,time:Date.now()-36e6}];await mo(dem,390,844,2,`{const s=JSON.parse(localStorage.lpFishState);s.fish[0].lastTickAt-=36e6;localStorage.setItem('lpFishState',JSON.stringify(s))}`);dung(await js(`!!document.querySelector('.isMature')`),'Cá Đĩa thả sẵn 2 mồi, tắt máy 10 giờ: đã lớn');
 // mức đồ họa
 for(const [g,t] of [[2,'dep'],[1,'nhe']]){await js(`localStorage.setItem('lpPrefs',JSON.stringify({gfx:${g}}));LumaGfx.refresh()`);await ng(500);console.log('  mức',t,'canvas nước',await js(`document.querySelector('#water').width+'x'+document.querySelector('#water').height`))}await anh('muc-nhe');
}
if(P==='an'){
 const s=JSON.parse(JSON.stringify(base));s.fish=[mk(1,'guppy','freshwater',.34,0),mk(2,'koi','freshwater',.67,1),mk(3,'goldfish','freshwater',.1,0)];s.food={algae:5,worm:5,meat:5};await mo(s,390,844,1.5);
 dung(await js(`[...document.querySelectorAll('.swimFish.isHungry')].map(e=>e.dataset.sheet.split('-')[0]+':'+e.querySelector('.fTag img').src.match(/food.(\\w+)/)[1]).sort().join()`)==='guppy:algae,koi:worm','mỗi con đói hiện đúng món nó ăn');
 await js(`(()=>{window.__v=[];const o=new MutationObserver(l=>l.forEach(m=>m.addedNodes.forEach(n=>{if(n.className==='no')__v.push(n.querySelectorAll('.on').length)})));o.observe(document.querySelector('#effects'),{childList:true})})()`);
 // mồi không ai ăn (tép): đo thời gian chìm
 await js(`document.querySelector('[data-drag=meat]').dispatchEvent(new MouseEvent('click',{bubbles:true,detail:0}))`);const y=()=>js(`(()=>{const p=document.querySelector('#effects .pellet[data-kind=meat]').getBoundingClientRect(),t=document.querySelector('#tankWrap').getBoundingClientRect();return (p.top+p.height/2-t.top)/t.height})()`);
 await ng(4000);const y4=await y();dung(y4>.3&&y4<.62,'tép (mồi nặng nhất) sau 4 giây mới tới '+Math.round(y4*100)+'% chiều sâu, bản cũ đã chạm đáy');
 // chạm con Koi đang đói: nó được đúng một phần trùn
 await js(`document.querySelector('[data-sheet^=koi]').dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1}))`);const kho=()=>js(`JSON.stringify(JSON.parse(localStorage.lpFishState).food)`);await ng(100);dung(await kho()==='{"algae":5,"worm":4,"meat":4}','chạm con đói: rắc đúng một phần món của nó');
 const d='_an';fs.mkdirSync(path.join(OUT,d),{recursive:true});let i=0,co=new Set(),xong=0,mieng=[];const box=JSON.parse(await js(`(()=>{const r=document.querySelector('#tankWrap').getBoundingClientRect();return JSON.stringify([r.left,r.top,r.width,r.height])})()`));
 for(const t0=Date.now();Date.now()-t0<11000&&xong<9;){await anh(d+'/'+String(i++).padStart(3,'0'),{x:box[0],y:box[1],width:box[2],height:box[3]*.62,scale:1});const k=await js(`(()=>{const p=document.querySelector('#effects .pellet[data-kind=worm]');return p?+(p.style.transform.match(/scale\\(([\\d.]+)/)||[0,1])[1]:-1})()`);co.add(k);if(k>.3&&k<.95)mieng.push(await js(`(()=>{const p=document.querySelector('#effects .pellet[data-kind=worm]'),e=document.querySelector('[data-sheet^=koi]');if(!p)return .36;const a=p.getBoundingClientRect(),b=e.getBoundingClientRect();return Math.abs(a.left+a.width/2-b.left-b.width/2)/b.width})()`));if(k<0)xong++;await ng(40)}
 for(const k of fs.readdirSync(path.join(OUT,d)))if(+k.slice(0,3)>=i)fs.rmSync(path.join(OUT,d,k));
 dung([...co].some(k=>k>0&&k<.9),'mồi nhỏ dần theo từng miếng: '+[...co].join(' '));dung(mieng.length&&Math.min(...mieng)>.2,'mồi nằm ở miệng suốt lúc nhai (lệch tâm thân '+mieng.map(x=>x.toFixed(2)).join(' ')+')');dung(await js(`__v.join()`)==='2','ăn xong hiện đủ 2 chấm no');dung(await js(`!document.querySelector('[data-sheet^=koi].isHungry')`),'Koi hết đói');
 spawnSync('ffmpeg',['-y','-v','error','-start_number',String(Math.max(0,i-24)),'-i',path.join(OUT,d,'%03d.jpg'),'-vf','scale=300:-1,tile=6x4:padding=4','-frames:v','1',path.join(OUT,'phim-an3.jpg')]);
}
if(P==='mohop'){
 // chữ đè nhau hoặc tràn màn trong màn mở hộp; cá chỉ được thả khi bấm nút
 const de=`(()=>{const b=document.querySelector('.rvl');if(!b)return 'mất màn mở hộp';const o=[],w=document.createTreeWalker(b,4);let n;while(n=w.nextNode()){if(!n.textContent.trim()||getComputedStyle(n.parentElement).visibility==='hidden'||+getComputedStyle(n.parentElement).opacity<.05)continue;const r=document.createRange();r.selectNodeContents(n);for(const q of r.getClientRects())if(q.width>1)o.push([n.textContent.trim().slice(0,24),q])}const e=[];o.forEach(([t,a],i)=>{if(a.left<0||a.right>innerWidth+.5||a.top<0||a.bottom>innerHeight+.5)e.push('tràn: '+t);for(const [u,c] of o.slice(i+1))if(u!==t&&Math.min(a.right,c.right)-Math.max(a.left,c.left)>2&&Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)>4)e.push(t+' × '+u)});return e.join(' | ')})()`;
 const ca=[['guppy','freshwater',.9],['koi','freshwater',.2],['angel','tropical',.1],['discus','tropical',.03],['arowana','royal',.005]];
 for(const [w,h] of [[360,640],[390,844],[412,915]].filter(x=>!process.argv[4]||x[0]===parseInt(process.argv[4])))for(const [sp,be,rn] of w!==390?[ca[0],ca[3],ca[4]]:/b/.test(process.argv[4])?ca.slice(3):process.argv[4]?ca.slice(0,3):ca){const s=JSON.parse(JSON.stringify(base));s.fish=s.fish.slice(0,2);s.activeTank=be;await mo(s,w,h,2);const ten='mh-'+w+'-'+sp;
  await tab('shop');await ng(300);if(sp===ca[0][0])await anh('mh-'+w+'-shop');await js(`document.querySelector('[data-buy=${sp}]').click()`);await ng(500);await anh(ten+'-1hoi');
  await js(`(()=>{const r=Math.random;Math.random=()=>${rn};document.querySelector('.cfmOk').click();setTimeout(()=>Math.random=r,40)})()`);await ng(1700);await anh(ten+'-2quay');
  dung(await js(`!document.querySelector('#tankCanvas .swimFish:last-child')||document.querySelectorAll('.swimFish').length<3||!!document.querySelector('.rvl')`),ten+': đang quay');
  for(let i=0;i<60&&!(await js(`!!document.querySelector('.rvl.ready')`));i++)await ng(100);await ng(700);await anh(ten+'-3lo');const e=await js(de);dung(!e,ten+': chữ không đè, không tràn '+(e||''));
  const ui=String(await js(`(async()=>{const v=await(0,eval)(await(await fetch('/tools/audit-ui.js')).text());return typeof v==='string'?v:JSON.stringify(v)})()`));dung(/KHÔNG THẤY/.test(ui),ten+': audit-ui '+ui.replace(/\s+/g,' ').slice(0,400));
  await ng(2300);dung(await js(`!!document.querySelector('.rvl:not(.out)')`),ten+': chờ 3 giây, chưa bấm thì chưa thả');
  await js(`document.querySelector('.rvl')?.click()`);await ng(500);dung(await js(`!!document.querySelector('.rvl:not(.out)')`),ten+': chạm ra ngoài nút không thả');
  await js(`document.querySelector('.rvGo')?.click()`);await ng(200);await anh(ten+'-4tha');await ng(700);dung(await js(`!document.querySelector('.rvl')`),ten+': bấm nút thì thả');await anh(ten+'-5roi')}
}
if(P==='doi'){
 await cmd('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});await cmd('Page.navigate',{url:B+'fish/index.html?mau=1'});await ng(1800);
 const bam=s=>js(`document.querySelector(${JSON.stringify(s)}).click()`),that=await js(`JSON.stringify([localStorage.lpFishState,localStorage.lpSharedWallet])`);
 const chuoi=async(ten,n,ms,cho)=>{for(let i=0;i<n;i++){const t=Date.now();await anh(ten+'-'+i);await ng(Math.max(0,ms-(Date.now()-t)))}};
 const doi=async(bt,ms=20000)=>{for(let t=Date.now();Date.now()-t<ms;await ng(120))if(await js(bt))return true;return false};
 for(const mau of ['thuong','cauvong']){await bam('[data-tab=shop]');await ng(300);await bam('[data-buy=koi]');await ng(500);await bam('.cfmOk');await ng(900);await js(`document.querySelector('.rvl').click()`);
  await ng(1500);await anh('doi-'+mau+'-mohop');dung(await js(`!!document.querySelector('.rvFish .ca3d')`),mau+': màn mở hộp dùng cá 3D');await doi(`document.querySelector('.rvl')?.classList.contains('ready')`);await js(`document.querySelector('.rvGo').click()`);await doi(`!document.querySelector('.rvl')`,3000);await chuoi('doi-'+mau+'-roi',5,200);
  if(mau==='cauvong')break;
  dung(await doi(`document.querySelector('.swimFish.isHungry.in3d')`,18000),'cá con lớn 1/3 thì đói');await ng(1200);await chuoi('doi-doi',2,500);
  for(const lan of [1,2]){await js(`(()=>{const b=document.querySelector('[data-drag=worm]');b.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:0}))})()`);await chuoi('doi-an'+lan,6,300);dung(await doi(`!document.querySelector('.swimFish.isHungry')`,15000),'ăn lần '+lan+' xong');await anh('doi-an'+lan+'-xong');if(lan===1)dung(await doi(`document.querySelector('.swimFish.isHungry')`,18000),'đói lần hai')}
  dung(await doi(`document.querySelector('.swimFish.isMature')`,18000),'trưởng thành');await chuoi('doi-lon',4,280);
  await js(`document.querySelector('.swimFish').click()`);await ng(400);if(!(await js(`!document.querySelector('#fishDetail').hidden`)))await js(`document.querySelector('.swimFish').click()`);await ng(900);await anh('doi-chitiet');await bam('[data-fd-sell]');await chuoi('doi-ban',4,220);await ng(900);dung(!(await js(`document.querySelector('.swimFish')`)),'bán xong bể trống')}
 dung(await js(`JSON.stringify([localStorage.lpFishState,localStorage.lpSharedWallet])`)===that,'bản thử không đụng bể và ví thật');
}
if(P==='nhip'){const mix=JSON.parse(JSON.stringify(base));for(const th of [1,4,6]){await mo(mix,390,844,2.6);await cmd('Emulation.setCPUThrottlingRate',{rate:th});await ng(800);console.log('CPU chậm',th,await js(`new Promise(r=>{const a=[];let l=performance.now(),t0=l;(function f(n){a.push(n-l);l=n;n-t0<5000?requestAnimationFrame(f):(a.sort((x,y)=>x-y),r(JSON.stringify({fps:Math.round(a.length/5),p95:+a[a.length*.95|0].toFixed(1),max:+a[a.length-1].toFixed(1)})))})(l)})`));
  if(th===4){const m=await cmd('Performance.enable');await js(`document.querySelector('#toast')`);} }
 await cmd('Emulation.setCPUThrottlingRate',{rate:1});console.log('nút DOM',await js('document.querySelectorAll("*").length'),'tải',await js(`JSON.stringify({kb:Math.round(performance.getEntriesByType('resource').reduce((s,e)=>s+e.decodedBodySize,0)/1024),n:performance.getEntriesByType('resource').length})`),'GPU',await js(`(()=>{const g=document.createElement('canvas').getContext('webgl'),e=g.getExtension('WEBGL_debug_renderer_info');return e&&g.getParameter(e.UNMASKED_RENDERER_WEBGL)})()`));}
}finally{ch.kill();await ng(500);try{fs.rmSync(dir,{recursive:true,force:true})}catch(e){}}process.exit()})();
}

/* vang: lời trung bình mỗi ngày khi nuôi 1/2/4/8 con cùng loài, đã tính độ hiếm, trần ngày, tiền giống và thức ăn */
function vang(){const A=require(DUONG.tep('fish/core/aquarium.js'));let R=1;const rng=()=>{R=R*48271%2147483647;return R/2147483647};
 for(const s of A.SPECIES){const o=[];for(const n of [1,2,4,8]){let t=0;for(let k=0;k<20000;k++){const st=A.freshState();let g=0;for(let i=0;i<n;i++)g+=A.reefPay(st,A.sellPrice({speciesId:s.id,variant:A.rollVariant(rng)}),'d',s.cost).paid;t+=g-n*(s.cost+2*A.foodById(s.food).cost/10)}o.push((t/20000).toFixed(1).padStart(7))}console.log('  lời/ngày',s.id.padEnd(9),o.join(''));if(o.some(x=>+x<0))sai(s.id+' bị lỗ')}}
