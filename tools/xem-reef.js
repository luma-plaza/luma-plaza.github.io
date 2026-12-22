#!/usr/bin/env node
/* Xem, kiểm và đo LUMA REEF bằng Chrome ẩn, có máy chủ riêng nên không cần mở 8741.
   Chạy: node tools/xem-reef.js <thư-mục-ảnh> [phần]   (bỏ trống phần = chạy hết)
   man: chụp mọi màn · co: 3 cỡ máy + audit-ui · phim: dải khung lúc bơi, ăn, lớn xong, mở hộp · kiem: bán, giao đơn, qua đêm, màu, nút (báo HỎNG nếu sai) · vang: mô phỏng lời lỗ · doi: trọn đời Koi 3D (mở hộp, rơi, đói, ăn, lớn, bán) · nhip: khung/giây khi hãm CPU */
const {spawn,spawnSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');
const CH=['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const OUT=path.resolve(process.argv[2]||'.'),P=process.argv[3];
const sai=t=>{process.exitCode=1;console.log('HỎNG',P,t)},dung=(ok,t)=>ok?console.log('  ok  ',t):sai(t);
const PORT={man:18711,co:18712,phim:18713,nhip:18714,kiem:18715,doi:18716,thu:18720+(+process.env.SO||0)}[P],B='http://127.0.0.1:'+(PORT+100)+'/';const G=path.join(__dirname,'..'),K={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',webp:'image/webp',jpg:'image/jpeg',png:'image/png',m4a:'audio/mp4',woff2:'font/woff2'};if(PORT)require('http').createServer((q,r)=>{const f=path.join(G,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':K[f.split('.').pop()]||'application/octet-stream','cache-control':'no-store'});fs.createReadStream(f).pipe(r)}).listen(PORT+100,'127.0.0.1');
const ng=ms=>new Promise(r=>setTimeout(r,ms));
const T=Date.now(),mk=(id,sp,tk,pct,fc,v='normal')=>({id,speciesId:sp,tankId:tk,pct,feedCount:fc,variant:v,rolled:true});
const base={v:2,xp:1600,nextFishId:99,food:{algae:14,worm:9,meat:4},decor:['shell','coral','bridge','lamp','chest','crystal'],frames:['coral-gold'],frame:'',book:{guppy:{normal:true,gold:true,rainbow:true},koi:{normal:true,crystal:true}},
 tanks:{freshwater:{owned:true,slots:8,pellets:[],layout:{coral:{x:24,y:95,size:20},chest:{x:76,y:92,size:20},lamp:{x:50,y:95,size:18,mode:1}}},tropical:{owned:true,slots:8,pellets:[],layout:{}},royal:{owned:true,slots:4,pellets:[],layout:{crystal:{x:50,y:95,size:22}}}},
 fish:[mk(1,'guppy','freshwater',.05,0),mk(2,'goldfish','freshwater',.34,0),mk(3,'koi','freshwater',.5,1),mk(4,'koi','freshwater',1,2,'gold'),mk(5,'guppy','freshwater',1,2,'rainbow'),mk(6,'goldfish','freshwater',1,2,'silver'),mk(7,'koi','freshwater',1,2,'crystal'),mk(8,'neon','freshwater',.2,0),
 mk(11,'neon','tropical',.6,1),mk(12,'betta','tropical',.5,1),mk(13,'angel','tropical',.5,1,'gold'),mk(14,'discus','tropical',1,2),mk(15,'discus','tropical',.4,1,'rainbow'),mk(16,'angel','tropical',1,2),
 mk(21,'arowana','royal',.5,1),mk(22,'arowana','royal',1,2,'rainbow'),mk(23,'koi','royal',.4,1,'gold')]};
const inject=(st,extra='')=>`if(!sessionStorage.x){sessionStorage.x=1;try{const s=${JSON.stringify(st)};if(s){const G={guppy:300,goldfish:1200,neon:1800,betta:3600,angel:7200,koi:14400,discus:28800,arowana:43200};s.fish.forEach(f=>{f.elapsedMs=G[f.speciesId]*1000*f.pct;f.mature=f.pct>=1;if(${!/kiem|doi/.test(P)})f.shown=1;f.lastTickAt=Date.now()});localStorage.setItem('lpFishState',JSON.stringify(s));}localStorage.setItem('lpGuide',JSON.stringify({off:1}));localStorage.setItem('lpPrefs',JSON.stringify({gfx:2}));localStorage.setItem('lpSharedWallet',JSON.stringify({chips:20000,gold:500}));${extra}}catch(e){}}`;
if(P==='vang')vang();
else if(!P){fs.mkdirSync(OUT,{recursive:true});const chay=p=>new Promise(r=>spawn(process.execPath,[__filename,OUT,p],{stdio:'inherit'}).on('exit',r));
 (async()=>{const a=await Promise.all(['man','co','phim','kiem','vang','doi'].map(chay));a.push(await chay('nhip'));process.exit(a.some(Boolean)?1:0)})()}
else{
(async()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'reefx-'));
const ch=spawn(CH,['--headless=new','--remote-debugging-port='+PORT,'--user-data-dir='+dir,'--no-first-run','--touch-events=enabled','--mute-audio','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:'ignore'});
try{let tg;for(let i=0;i<100&&!tg;i++){await ng(200);try{tg=(await(await fetch('http://127.0.0.1:'+PORT+'/json')).json()).find(t=>t.type==='page')}catch(e){}}
const ws=new WebSocket(tg.webSocketDebuggerUrl),w8=new Map();let id=0;await new Promise(r=>ws.onopen=r);
ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.method==='Runtime.exceptionThrown')sai('lỗi trang '+JSON.stringify(d.params.exceptionDetails).slice(0,300));if(w8.has(d.id)){w8.get(d.id)(d.result||{});w8.delete(d.id)}};
const cmd=(method,params={})=>new Promise(r=>{w8.set(++id,r);ws.send(JSON.stringify({id,method,params}))});
const js=async s=>{const r=await cmd('Runtime.evaluate',{expression:s,awaitPromise:true,returnByValue:true});if(r.exceptionDetails){console.log(P,'JS',s.slice(0,80),(r.exceptionDetails.exception||{}).description?.slice(0,200));return}return r.result.value};
const anh=async(f,clip)=>fs.writeFileSync(path.join(OUT,f+'.jpg'),Buffer.from((await cmd('Page.captureScreenshot',{format:'jpeg',quality:88,...(clip?{clip}:{})})).data,'base64'));
let sid,duoi='';const mo=async(st,w=390,h=844,dsf=2,extra='')=>{if(sid)await cmd('Page.removeScriptToEvaluateOnNewDocument',{identifier:sid});sid=(await cmd('Page.addScriptToEvaluateOnNewDocument',{source:inject(st,extra)})).identifier;await cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:dsf,mobile:true});await js('try{sessionStorage.clear()}catch(e){}');await cmd('Page.navigate',{url:B+'fish/index.html'+duoi});for(let i=0;i<150;i++){await ng(100);if(await js(`location.pathname==='/fish/index.html'&&document.readyState==='complete'&&!!document.querySelector('#tankCanvas>*')`))break}await ng(900)};
await cmd('Page.enable');await cmd('Runtime.enable');await cmd('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
const tab=t=>js(`document.querySelector('[data-tab=${t}]').click()`);
// thu: chụp nhanh một tình huống. node tools/xem-reef.js <ảnh.jpg-không-đuôi…> thu '<tham số url>' '<js>' [chờ ms] [rộngxcao] [bể]
if(P==='thu'){const [q,l,c,k,be]=process.argv.slice(4);const [w,h]=(k||'390x844').split('x').map(Number),s=JSON.parse(JSON.stringify(base));if(be)s.activeTank=be;duoi=q||'';await mo(s,w,h,2);if(l)console.log(await js(l));await ng(+c||300);await anh('thu-'+(process.env.TEN||'1'))}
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
if(P==='co')for(const [w,h] of [[360,640],[390,844],[412,915]]){await mo(base,w,h,2);for(const t of ['tank','shop','orders','book']){await tab(t);await ng(500);console.log(w+'x'+h,t,String(await js(`(async()=>{const v=await(0,eval)(await(await fetch('/tools/audit-ui.js')).text());return typeof v==='string'?v:JSON.stringify(v)})()`)).replace(/\n/g,' | ').slice(0,500));if(w!==390)await anh('co-'+w+'-'+t)}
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
 const near=JSON.parse(JSON.stringify(base));near.fish[0].pct=.998;near.fish[0].feedCount=2;await mo(near,390,844,1);await phim('phim-lonxong',6,500,{x:0,y:0,width:390,height:844,scale:1},6);
 // mở hộp
 await js(`document.querySelector('[data-tab=shop]').click()`);await js(`Math.random=()=>.005;(()=>{const s=JSON.parse(localStorage.lpFishState)})()`);
 const few=JSON.parse(JSON.stringify(base));few.fish=few.fish.slice(0,3);await mo(few,390,844,1);await js(`document.querySelector('[data-tab=shop]').click();window.__r=Math.random;document.querySelector('[data-buy=koi]').click()`);await ng(600);await anh('14-hoimua');await js(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>/THẢ XUỐNG/.test(b.textContent));Math.random=()=>.005;b.click();setTimeout(()=>Math.random=window.__r,60)})()`);await phim('phim-mohop',12,560,{x:0,y:0,width:390,height:844,scale:1},6);
}
if(P==='kiem'){
 const V=()=>js('JSON.parse(localStorage.lpSharedWallet).gold'),bam=s=>js(`document.querySelector(${JSON.stringify(s)}).click()`),mau=s=>js(`document.querySelector(${JSON.stringify(s)}).textContent`),hoi=()=>js('LumaConfirm.isOpen()'),ds=async()=>{await js(`document.querySelector('#tankList').click()`);await ng(250)},con=()=>js(`JSON.parse(localStorage.lpFishState).fish.map(f=>f.speciesId+'/'+f.variant).join(' ')`);
 const d=new Date().toLocaleDateString('sv-SE'),don=(x,sp='koi')=>[1,2,3].map(i=>({id:x+'-'+i,speciesId:sp,variant:'normal',need:1,done:0,reward:45,claimed:false}));
 const bo=(fish,them={})=>Object.assign(JSON.parse(JSON.stringify(base)),{fish,ordersDay:d,orders:don(d)},them);
 // bán: nhãn = số vào ví; cá hiếm phải hỏi
 await mo(bo([mk(1,'guppy','freshwater',1,2,'silver'),mk(2,'koi','freshwater',1,2,'rainbow'),mk(3,'koi','freshwater',1,2)]));
 await ds();let v=await V(),n=+(await mau('[data-fd-sell="1"]')).match(/\d+/)[0];await bam('[data-fd-sell="1"]');await ng(300);dung(await V()-v===n,'bán Bảy Màu ánh bạc: nhãn '+n+', ví tăng '+(await V()-v));
 await ds();v=await V();n=+(await mau('[data-fd-sell="2"]')).replace(/\D/g,'');await bam('[data-fd-sell="2"]');await ng(400);dung(await hoi(),'bán Koi cầu vồng thì hỏi trước');await anh('hoi-ban');await bam('.cfmNo');await ng(400);dung(await V()===v&&(await con()).includes('rainbow'),'bấm Giữ lại: cá và ví nguyên vẹn');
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
 await mo(bo([mk(1,'guppy','freshwater',.34,0),mk(2,'koi','freshwater',.34,0),mk(3,'koi','freshwater',.67,1),mk(4,'goldfish','freshwater',.1,0)],{food:{algae:5,worm:5,meat:5}}));dung(await js(`document.querySelector('#feedAll b').textContent`)==='3','nút bát ghi đúng 3 cá đói');
 await cham(.5,.08);await ng(900);dung(await kho()==='{"algae":4,"worm":3,"meat":5}','chạm mặt nước: rắc 1 tảo, 2 trùn: '+await kho());await cham(.5,.08);await ng(700);dung(await kho()==='{"algae":4,"worm":3,"meat":5}','chạm lần nữa khi mồi còn đó: không rắc thừa');
 for(let i=0;i<120&&await js(`!!document.querySelector('.isHungry')`);i++)await ng(100);dung(!(await js(`!!document.querySelector('.isHungry')`)),'cả ba con ăn được mồi');
 await cham(.5,.5);await ng(200);dung(await js(`!!document.querySelector('.gokinh')`)&&await kho()==='{"algae":4,"worm":3,"meat":5}','gõ kính: có vòng sóng, không tốn mồi');
 await mo(bo([mk(1,'koi','freshwater',.34,0)],{food:{algae:5,worm:0,meat:0}}));await cham(.5,.08);await ng(400);dung(await hoi(),'hết trùn: chạm mặt nước hỏi mua');await bam('.cfmNo');
 // khoảnh khắc trưởng thành: lần lượt từng con, chỉ một lần
 await mo(bo([mk(1,'koi','freshwater',1,2,'gold'),mk(2,'guppy','freshwater',1,2)]));for(let i=0;i<30&&!(await js(`document.querySelector('#spot').classList.contains('on')`));i++)await ng(100);const t1=await mau('#spot b');await ng(700);await anh('lon-1');await cham(.5,.5);await ng(500);const t2=await mau('#spot b');dung(t1!==t2,'hai con lớn lúc vắng: diễn lần lượt '+t1+' rồi '+t2);await cham(.5,.5);await ng(400);dung(await js(`JSON.parse(localStorage.lpFishState).fish.every(f=>f.shown)&&!document.querySelector('#spot').classList.contains('on')`),'diễn xong thì nhớ, không diễn lại');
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
function vang(){const A=require('../fish/core/aquarium.js');let R=1;const rng=()=>{R=R*48271%2147483647;return R/2147483647};
 for(const s of A.SPECIES){const o=[];for(const n of [1,2,4,8]){let t=0;for(let k=0;k<20000;k++){const st=A.freshState();let g=0;for(let i=0;i<n;i++)g+=A.reefPay(st,A.sellPrice({speciesId:s.id,variant:A.rollVariant(rng)}),'d',s.cost).paid;t+=g-n*(s.cost+2*A.foodById(s.food).cost/10)}o.push((t/20000).toFixed(1).padStart(7))}console.log('  lời/ngày',s.id.padEnd(9),o.join(''));if(o.some(x=>+x<0))sai(s.id+' bị lỗ')}}
