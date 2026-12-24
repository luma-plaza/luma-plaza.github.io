#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Bò đi hết đường vào ra: ở mỗi màn bấm từng nút thấy được; nút nào mở ra chỗ mới thì đi tiếp vào trong, xong bấm Back và so "chữ ký màn hình" với chỗ vừa đứng.
   Luật: Back luôn về đúng chỗ trước đó (kể cả bảng đang mở, thẻ đang xem). Chạy: node tools/thu-duong.js [mục] [lệch-cổng]; không ghi mục thì chạy hết, 5 mục một lúc.
   DAI=1 in cả các bước đạt. Mã 1 nếu có chỗ lùi sai. */
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), http = require('http');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(fs.existsSync), GOC = path.join(__dirname, '..'), nghi = ms => new Promise(r => setTimeout(r, ms));
// mục: [đường dẫn, đi sâu mấy lớp, nút bỏ qua (biểu thức), việc làm trước (JS), chỉ bấm nút khớp ở lớp 0]
const BO = 'Xóa|Đăng xuất|Mua|Đổi mã|Tải ảnh|Ảnh của|đồng bộ|Đồng bộ|English|Tiếng Việt|Sao chép|Chia sẻ|Cài app|Quét|Xem lại|Hướng dẫn chơi|Bật|toàn màn|Lưu hồ sơ|Google|Gửi góp ý|Kết bạn|Hủy kết bạn|19[.,]000';
const MUC = {
  'plaza-ho-so': ['index.html?lobby=2d', 4, '', '', 'lMe|lWho'], 'plaza-bang': ['index.html?lobby=2d', 3, '', '', 'gdBan|evBan|lkBan|evCheck|evEvent'], 'plaza-vi': ['index.html?lobby=2d', 3, '', '', 'lbBan|btnGold|btnChip|vShop|evVault'], 'plaza-ban': ['index.html?lobby=2d', 4, '', '', 'data-tab=friends'],
  'plaza-the': ['index.html?lobby=2d', 4, '', '', 'data-tab=(settings|events|checkin)'], 'plaza-game': ['index.html?lobby=2d', 1, '', '', 'zCard|Card|btnPlay|play'],
  blocks: ['blocks/index.html', 3], swim: ['swim/index.html', 3], bonbon: ['bonbon/index.html', 3], slice: ['slice/index.html', 3], reef: ['fish/index.html', 2], be: ['fish/index.html?vao=be', 3], ran: ['fish/ran.html', 3], vua: ['fish/vua.html', 3],
  'card-ho-so': ['poker/index.html', 3, '', '', 'lMe|lWho|lGold|lChip'], 'card-su-kien': ['poker/index.html', 3, '', '', '#ev|onJoin|tabSet'], 'card-ban': ['poker/index.html', 3, 'Vào bàn|biGo|Ngồi', '', 'room|data-pg'], 'sanh3d': ['sanh3d/index.html', 2, 'mute|nhạc'], xem: ['xem.html?c=AAAAAAAA', 1]
};
const NHO = `try{if(!sessionStorage._n){sessionStorage._n=1;localStorage.setItem('lpPokerTut','2');localStorage.setItem('lpTuoi','{"n":"lon","t":0}');localStorage.setItem('lpGuide','{"off":1}');localStorage.setItem('lpName','An');localStorage.setItem('lpSwimState',JSON.stringify({tutor:1,best:3000}));
localStorage.setItem('lpBlocksState',JSON.stringify({games:60,lines:600,best:9000}));localStorage.setItem('lpBonbonState',JSON.stringify({v:1,levels:Object.fromEntries([1,2,3,4,5,6,7,8,9].map(i=>[i,1])),day:'',goldToday:0}));
localStorage.setItem('lpMe','{"c":"ABCDEFGH","k":"aaaaaaaaaaaaaaaaaaaaaaaa"}');}
// máy chủ giả: có một người bạn đang chơi Blocks và một cuộc trò chuyện
const BAN={code:'BBBBBBBB',name:'Bình',lv:5,av:'p2',on:false,seen:Date.now(),g:{g:'blocks',s:'Marathon'},w:1,u:0,lm:'chào',lt:Date.now(),lo:0,act:[{k:'g',g:'swim',v:300000,t:Date.now()}],s:{ph:3,pw:1,pc:20000,gd:10,bb:900,sb:800,rl:2,ad:3,aa:72},since:Date.now()-9e7};
const f0=window.fetch;window.fetch=async(u,o)=>{const s=String(u&&u.url||u);if(/workers\\.dev\\/p$|:8787\\/p$/.test(s)){const b=JSON.parse(o.body),v={code:'ABCDEFGH',name:'An',lv:3,av:'p1',friends:[BAN],reqIn:[],reqOut:[],inv:[]};
return new Response(JSON.stringify(b.a==='chat'?{...v,chatWith:'BBBBBBBB',msgs:[{i:'aaaaaaaa01',o:0,t:Date.now()-60000,x:'chào'}],un:0,rd:0}:b.a==='inbox'||b.a==='live'||b.a==='watch'?{err:'thử'}:b.a==='read'?{ok:true}:v))}return f0(u,o)}}catch(e){}`;
// chữ ký: đường dẫn + các lớp phủ quá 40% màn hình + tiêu đề đang thấy; khung nhúng thì tính cả bên trong
const KY = `(()=>{const ky=(w,sau)=>{const d=w.document,W=innerWidth,H=innerHeight,thay=e=>{if(e.checkVisibility&&!e.checkVisibility({opacityProperty:true,visibilityProperty:true}))return false;const r=e.getBoundingClientRect();return r.width>1&&r.height>1&&r.right>0&&r.bottom>0&&r.left<W&&r.top<H};
const lop=[...d.querySelectorAll('.ovl,.cfm:not(.out),.panel,.modal,#dm,.frDet,#avPop,.lpage,.screen,#overlay,#ovl,#cua,.reef,#options,#fishDetail,#shopGuide,#man,#lpBang,#panel,.rvl:not(.out),#prof,#meEdit,#buyin,#checkin,#guess,#slot,#shDet,#scen,.lvMap,.kDau')].filter(e=>thay(e)&&!(e.id==='overlay'&&!e.innerHTML.trim())).map(e=>(e.id||'')+'.'+[...e.classList].filter(c=>!/^(on|in|vao|show|ok|busy)$/.test(c)).join('.')+(e.dataset.view?'='+e.dataset.view:'')+(e.dataset.man?'='+e.dataset.man:''));
const chu=[...d.querySelectorAll('h1,h2,h3,.pill,.choTen,.endTag,.kDau b,.dmTop b,.frBig>b,.qTab.on,[data-qt].on,[role=tab][aria-selected=true]')].filter(thay).slice(0,8).map(e=>e.textContent.replace(/[^\\p{L}\\d\\s]/gu,'').replace(/\\d+/g,'#').trim().slice(0,24));
const kh=sau?[]:[...d.querySelectorAll('#lpBang.ok iframe,#panel.on')].filter(e=>e.contentWindow).map(e=>'['+ky(e.contentWindow,1)+']');return (sau?'':location.pathname.replace(/index\\.html$/,'')+(window.lpDi?'~':''))+' '+lop.join(' ')+' «'+chu.join('·')+'»'+kh.join('')};return ky(window)+(window.LumaScene&&LumaScene.busy?' ĐANG-CHUYỂN':'')})()`;
// mọi nút bấm được của lớp trên cùng: [khóa, x, y]
const NUT = `(()=>{const ra=[];let w=window,ox=0,oy=0;const kh=document.querySelector('#lpBang.ok iframe')||document.querySelector('iframe#panel.on');if(kh){const r=kh.getBoundingClientRect();w=kh.contentWindow;ox=r.x;oy=r.y}const d=w.document,dem={};
for(const e of d.querySelectorAll('button,a[href],[role=button],.shi,.zCard,.frRow,.room,summary,#lMe,#lWho,#pfAv,#lGold,.pbal,[data-pg]')){if(e.disabled||e.closest('[hidden]')||e.target==='_blank'||e.closest('.cfm.out'))continue;const s=w.getComputedStyle(e);if(s.visibility==='hidden'||s.display==='none')continue;let r=e.getBoundingClientRect();if(r.width<4||r.height<4)continue;
const dt=[...e.attributes].filter(a=>/^data-(?!tip)/.test(a.name)).map(a=>a.name+'='+a.value.slice(0,14)).join(',');let k=(e.id?'#'+e.id:'')+'.'+String(e.className.baseVal===undefined?e.className:'').split(' ')[0]+'['+dt+']'+(e.getAttribute('aria-label')||e.textContent).replace(/\\s+/g,' ').replace(/[0-9]+/g,'#').trim().slice(0,26);
const loai=(e.className+'').split(' ')[0]+(e.getAttribute('data-go')||'')+(e.closest('.ovl,.lpage,#overlay,#ovl')||{}).id+(/^#/.test(k)?k:e.children.length>1?'':k);dem[loai]=(dem[loai]||0)+1;if(dem[loai]>2&&!e.id)continue;ra.push(k)}return [...new Set(ra)]})()`;
const TOI = k => `(()=>{let w=window,ox=0,oy=0;const kh=document.querySelector('#lpBang.ok iframe')||document.querySelector('iframe#panel.on');if(kh){const r=kh.getBoundingClientRect();w=kh.contentWindow;ox=r.x;oy=r.y}const d=w.document;for(const e of d.querySelectorAll('button,a[href],[role=button],.shi,.zCard,.frRow,.room,summary,#lMe,#lWho,#pfAv,#lGold,.pbal,[data-pg]')){const dt=[...e.attributes].filter(a=>/^data-(?!tip)/.test(a.name)).map(a=>a.name+'='+a.value.slice(0,14)).join(',');const q=(e.id?'#'+e.id:'')+'.'+String(e.className.baseVal===undefined?e.className:'').split(' ')[0]+'['+dt+']'+(e.getAttribute('aria-label')||e.textContent).replace(/\\s+/g,' ').replace(/[0-9]+/g,'#').trim().slice(0,26);if(q!==${JSON.stringify('')}+${'K'})continue;const r0=e.getBoundingClientRect();if(r0.width<4)continue;e.scrollIntoView({block:'center',inline:'center',behavior:'instant'});const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,t=d.elementFromPoint(x,y);if(!t||!(t===e||e.contains(t)||t.contains(e)&&t.closest('button')))continue;return [x+ox,y+oy]}return null})()`.replace('K)', JSON.stringify(k) + ')');

const T = process.argv[2];
if (!T) { const hang = Object.keys(MUC).map((k, i) => [k, i]), ma = []; Promise.all([...Array(5)].map(async () => { while (hang.length) { const [k, i] = hang.shift(); ma.push(await new Promise(r => { let s = ''; const p = spawn(process.execPath, [__filename, k, String(i)]); p.stdout.on('data', x => s += x); p.stderr.on('data', x => s += x); p.on('exit', c => { console.log(s.trimEnd()); r(c); }); })); } })).then(() => { const h = ma.some(Boolean); console.log(h ? 'CÒN CHỖ LÙI SAI' : 'MỌI ĐƯỜNG ĐỀU LÙI ĐÚNG'); process.exit(h ? 1 : 0); }); }
else (async () => {
  const [url, SAU, bo, truoc, loc] = MUC[T], CONG = 10900 + (+process.argv[3] || 0) * 3, dir = require('./cua-so.js').dir('lpduong-'), KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml' }, reBo = new RegExp('data-sanh|btnGo3d|data-(t|pt|rt|av|ex|makeup|sk|chest)=|#pauseBtn|#dung|data-a=(q|ping)|#watch|#x\\.|#c3\\.|' + BO + (bo ? '|' + bo : '')), HAN = Date.now() + (+process.env.HAN || 230) * 1000;
  const sv = http.createServer((q, r) => { let p = DUONG.join(decodeURIComponent(q.url.split('?')[0])); if (p.endsWith(path.sep)) p += 'index.html'; if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': KIEU[p.split('.').pop()] || 'application/octet-stream', 'cache-control': 'max-age=600' }); fs.createReadStream(p).pipe(r); }).listen(CONG + 1, '127.0.0.1');
  const ch = spawn(CHROME, [...require('./cua-so.js')(), '--mute-audio', '--remote-debugging-port=' + CONG, '--user-data-dir=' + dir, '--no-first-run', '--enable-unsafe-swiftshader', 'about:blank'], { stdio: 'ignore' });
  const sai = [], loiTrang = new Set(); let di = 0, dat = 0;
  try {
    let tg; for (let i = 0; i < 80 && !tg; i++) { await nghi(200); try { tg = (await (await fetch('http://127.0.0.1:' + CONG + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
    const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => { ws.onopen = r; });
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.method === 'Runtime.exceptionThrown') loiTrang.add(((d.params.exceptionDetails.exception || {}).description || d.params.exceptionDetails.text).slice(0, 200)); if (d.id) { cho.get(d.id)(d.result || {}); cho.delete(d.id); } };
    const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); setTimeout(() => r({}), 9000); });
    const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true, userGesture: true }); return r.result && r.result.value; };
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Network.setBlockedURLs', { urls: ['*workers.dev*', '*accounts.google.com*'] });
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: NHO }); await cmd('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    const ky = async () => { let a = '', n = 0; for (const t = Date.now(); Date.now() - t < 14000;) { await nghi(160); const b = await js(KY); if (b && b === a && !/ĐANG-CHUYỂN|~/.test(b)) { if (++n >= 2) return b; } else { n = 0; a = b; } } return a || ''; };
    const bam = async k => { let p; for (let i = 0; i < 2 && !p; i++) { p = await js(TOI(k)); if (!p) await nghi(90); } if (!p) return false; for (const type of ['mousePressed', 'mouseReleased']) await cmd('Input.dispatchMouseEvent', { type, x: p[0], y: p[1], button: 'left', clickCount: 1 }); await nghi(250); return true; };
    const T0 = Date.now(), vet = (...a) => { if (process.env.VET) console.log(((Date.now() - T0) / 1000).toFixed(1), ...a.map(x => String(x).slice(0, 170))); };
    const lui = async () => { await js('history.back()'); await nghi(250); return ky(); };
    const moi = async () => { await cmd('Page.navigate', { url: 'about:blank' }); await cmd('Page.navigate', { url: 'http://127.0.0.1:' + (CONG + 1) + '/' + url }); for (let i = 0; i < 40 && !await js('document.readyState==="complete"&&location.protocol==="http:"'); i++) await nghi(150); await nghi(900); if (/sanh3d/.test(url)) for (let i = 0; i < 80 && !await js('!!(window.SANH3D&&SANH3D.mode==="idle")'); i++) await nghi(250); if (truoc) await js(truoc); return ky(); };
    const lai = async d => { await moi(); for (const k of d) if (!await bam(k)) return ''; else await ky(); return ky(); };          // dựng lại đúng chỗ đang đứng
    const qua = new Set(), G = s => s.replace(/«.*?»/g, ''), ten = k => k.replace(/\[\]/, '').slice(0, 60);
    const bo2 = async (duong, S, to = []) => {
      if (qua.has(S) || Date.now() > HAN) return; qua.add(S); const day = S.trim().split(' ')[0];
      for (const k of await js(NUT) || []) {
        if (Date.now() > HAN) return; if (reBo.test(k) || (!duong.length && loc && !new RegExp(loc).test(k))) continue; if (/ĐÓNG|Đóng|aria|^\.px|Quay lại|Về |backBtn|frBack|bxBack|rBack|bdVe|cfmNo|cfmOk/.test(k)) continue;      // nút lùi/đóng: kiểm riêng ở dưới
        if (duong.length && /data-(tab|pg)=|^#l(Me|Who|Gold)\./.test(k)) continue;      // thẻ dưới đáy: mở lại từ đầu, Back về màn chính (thu-back.js kiểm)
        if (!await bam(k)) { vet('không bấm được', k); continue; } const N = await ky(); vet('bấm', k, '→', N); if (N === S) continue; if (to.includes(N)) { await lai(duong); continue; } di++;      // nút tự đưa về chỗ trước (chọn xong ảnh, Lưu…) không phải là đi tới
        const khac = N.trim().split(' ')[0] !== day, daQua = qua.has(N);
        if (!khac && !daQua && duong.length + 1 < SAU) { await bo2([...duong, k], N, [...to, S]); if (Date.now() > HAN) return; const o = await ky(); if (o !== N) await lai([...duong, k]); }
        let V = await lui(), buoc = 1; vet('  lùi →', V); if (V === N) { V = await lui(); vet('  lùi nữa →', V); } /* lớp không có trong chữ ký (nghi thức nhận quà, mẹo, chế độ ngắm) vừa đóng */ if (/^\S+ +«|table\.screen|=choi/.test(N.trim())) while (V !== S && buoc < 5) { if (/\.cfm/.test(V)) { await js(`document.querySelector('.cfm:not(.out) .cfmOk').click()`); await nghi(400); V = await ky(); } else V = await lui(); buoc++; }   // đang chơi: tạm dừng, hỏi, rồi mới ra
        if (V === S) { dat++; if (process.env.DAI) console.log('  đạt ', duong.concat(k).map(ten).join(' › ')); continue; }
        // đổi thẻ trong cùng một bảng không phải là vào chỗ mới: Back đóng bảng là đúng
        if (G(N) === G(S)) { await lai(duong); continue; }
        sai.push(duong.concat(k).map(ten).join(' › ') + '\n      ở     ' + N.slice(0, 230) + '\n      lùi ra ' + V.slice(0, 230) + '\n      phải là ' + S.slice(0, 230)); if (await lai(duong) !== S && !duong.length) S = await moi();
      }
    };
    const S0 = await moi(); await bo2([], S0);
    console.log(`== ${T}: ${qua.size} màn, ${di} lượt vào, ${dat} lùi đúng, ${sai.length} sai${Date.now() > HAN ? ' (hết giờ, chưa đi hết)' : ''}`); sai.forEach(s => console.log('  SAI  ' + s)); loiTrang.forEach(s => console.log('  LỖI TRANG ' + s)); ws.close();
  } catch (e) { sai.push(e.stack); console.log(T, e.stack); }
  ch.kill(); sv.close(); setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {} process.exit(sai.length ? 1 : 0); }, 400);
})();
