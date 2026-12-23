#!/usr/bin/env node
/* Thử đổi Chip ra Vàng (phí 10%, trần 100 Vàng/ngày) ở bảng Vàng trong Card và Kho Vàng ở Plaza, cả lúc chưa đăng nhập lẫn đã đăng nhập (máy chủ giả).
   Chạy: node tools/thu-doi-chip.js <thư-mục-ảnh>. Ba cỡ điện thoại chạy song song, khoảng nửa phút. */
const { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const OUT = process.argv[2] || '.', I = process.argv[3], CO = [[360, 640], [390, 844], [412, 915]], nghi = ms => new Promise(r => setTimeout(r, ms));
if (I === undefined) Promise.all(CO.map((_, i) => new Promise(r => spawn(process.execPath, [__filename, OUT, String(i)], { stdio: 'inherit' }).on('exit', r)))).then(m => process.exit(m.some(Boolean) ? 1 : 0));
else (async () => {
  const GOC = path.join(__dirname, '..'), [w, h] = CO[+I], CONG = 9841 + +I, dir = require('./cua-so.js').dir('lpdoi-');
  const KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', woff2: 'font/woff2' };
  const sv = require('http').createServer((q, r) => { const p = path.join(GOC, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': KIEU[path.extname(p).slice(1)] || 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(CONG + 100, '127.0.0.1');
  const ch = spawn(CHROME, [...require('./cua-so.js')(+I), '--mute-audio', '--remote-debugging-port=' + CONG, '--user-data-dir=' + dir, '--no-first-run', '--touch-events=enabled', '--enable-unsafe-swiftshader', 'about:blank'], { stdio: 'ignore' });
  let hong = 0; const ok = (d, t, x) => { if (!d) hong++; console.log((d ? 'ok   ' : 'HỎNG ') + w + ' ' + t + (d ? '' : '  ' + JSON.stringify(x))); };
  try {
    let tg; for (let i = 0; i < 75 && !tg; i++) { await nghi(200); try { tg = (await (await fetch('http://127.0.0.1:' + CONG + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
    const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.method === 'Runtime.exceptionThrown') { const x = d.params.exceptionDetails; ok(false, 'lỗi trang', (x.exception && x.exception.description || x.text).slice(0, 300)); } if (cho.has(d.id)) { cho.get(d.id)(d.result || {}); cho.delete(d.id); } };
    const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(s.slice(0, 120) + ' → ' + (r.exceptionDetails.exception || {}).description); return r.result && r.result.value; };
    const den = async (s, t = 15000) => { for (const h = Date.now() + t; Date.now() < h; await nghi(100)) { try { if (await js(s)) return true; } catch (e) {} } return false; };
    const anh = async n => { await nghi(500); fs.writeFileSync(path.join(OUT, n + '-' + w + '.jpg'), Buffer.from((await cmd('Page.captureScreenshot', { format: 'jpeg', quality: 85 })).data, 'base64')); };
    const kiem = async t => { const r = String(await js(`(async()=>{const v=await (0,eval)(await (await fetch('/tools/audit-ui.js')).text());return typeof v==='string'?v:JSON.stringify(v)})()`)); ok(/KHÔNG THẤY LỖI|^\[\]$/.test(r), 'audit-ui ' + t, r); };
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true });
    // máy chủ giả: chỉ bật khi localStorage.gia có ví. GIA.mat = giả mất mạng
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('lpGuide',JSON.stringify({off:1}))}catch(e){}
      (()=>{const f0=window.fetch;window.fetch=async(u,o)=>{const G=JSON.parse(localStorage.gia||'null');if(new URL(String(u&&u.url||u),location.href).origin===location.origin)return f0(u,o);if(!G||!/\\/wallet$/.test(String(u)))return new Response('{}',{status:503});   /* không gọi máy chủ thật bằng thẻ giả */
        if(G.mat)throw new TypeError('mat mang');
        const b=o&&o.body?JSON.parse(o.body):{},P={s10:[33000,10],s50:[165000,50],s100:[330000,100]}[b.id];let ok=true,err;(G.ops=G.ops||[]).push(b.op||'get');
        if(b.op==='sync'){G.chips+=b.dChips||0;G.gold+=b.dGold||0}if(b.op==='sell'){if(G.sold+P[1]>100||G.chips<P[0]){ok=false;err='từ chối'}else{G.chips-=P[0];G.gold+=P[1];G.sold+=P[1]}}
        localStorage.gia=JSON.stringify(G);return new Response(JSON.stringify({ok,err,chips:G.chips,gold:G.gold,seeded:true,holds:{},own:[],cap:{day:new Date().toISOString().slice(0,10),chipsLeft:1e8,goldLeft:1000,maxChips:1e8,maxGold:1000,sellLeft:100-G.sold}}),{status:ok?200:400})}})()` });
    const VI = `JSON.parse(localStorage.lpSharedWallet)`, vi = async () => JSON.parse(await js(`(()=>{const s=${VI},d=JSON.parse(localStorage.lpDoiChip||'{"n":0}');return JSON.stringify([s.chips,s.gold,d.n])})()`)), la = (a, ...b) => JSON.stringify(a) === JSON.stringify(b);
    const PK = 'poker/index.html', PZ = 'index.html?lobby=2d', bam = s => js(`document.querySelector('${s}').click()`), hop = `!!document.querySelector('.cfm:not(.out) .cfmOk')`, B = 'http://127.0.0.1:' + (CONG + 100) + '/';
    const mo = async (u, san) => { await cmd('Page.navigate', { url: B + u }); if (!await den(san)) throw new Error('không mở được ' + u); await nghi(1200); };
    const SK = `document.readyState==='complete'&&!!(window.G&&G.openGold)`, SZ = `document.readyState==='complete'&&(document.querySelector('#vaultOvl').hidden&&document.querySelector('#btnGold').click(),!!document.querySelector('#sellList [data-sell]'))`;
    const dat = async (chips, gold, them = '') => { await cmd('Page.navigate', { url: B + 'privacy.html' }); await den(`document.readyState==='complete'&&/privacy/.test(location.href)`); await js(`(()=>{localStorage.clear();localStorage.lpSharedWallet=JSON.stringify({chips:${chips},gold:${gold},updatedAt:Date.now()+500,source:'plaza'});localStorage.lpPlazaState='';localStorage.removeItem('lpPlazaState');${them}})()`); };
    const doi = async (s, co) => { await bam(s); const a = await den(hop, 3000); if (co) await anh(co); if (a) { if (co) await kiem(co); await bam('.cfm:not(.out) .cfmOk'); } await nghi(900); return a; };
    // quà đăng nhập trong Card cộng Chip/Vàng lúc mở, nên so theo phần chênh
    const chenh = async (f) => { const a = await vi(); await f(); const b = await vi(); return b.map((x, i) => x - a[i]); };

    await dat(500000, 5); await mo(PK, SK); await js('G.openGold()'); await den(`!!document.querySelector('#goldP [data-sell]')`); await anh('card');
    // sảnh nằm mờ phía sau bảng không bấm được: giấu đi để audit chỉ soi bảng
    const giau = v => js(`(()=>{const p=document.querySelector('#goldP');for(let e=p;e&&e.id!=='stage';e=e.parentElement)[...e.parentElement.children].forEach(x=>{if(x!==e)x.style.display=${v}?'none':''})})()`); await giau(1); await kiem('bảng Vàng Card'); await giau(0);
    let d = await chenh(async () => { await bam('[data-sell=s50]'); await den(hop, 3000); await bam('.cfm:not(.out) .cfmNo'); await nghi(600); }); ok(la(d, 0, 0, 0), 'Card: bấm Để sau thì không đổi', d);
    d = await chenh(() => doi('[data-sell=s50]', 'hop')); ok(la(d, -165000, 50, 50), 'Card, chưa đăng nhập: 165.000 chip → 50 vàng', d); await anh('card-sau');
    d = await chenh(() => doi('[data-sell=s100]')); ok(la(d, 0, 0, 0), 'Card: quá trần hoặc thiếu chip thì không đổi', d);
    await mo(PZ, SZ); await anh('plaza'); await kiem('Kho Vàng');
    ok(/50/.test(await js(`document.querySelector('#sellSub').textContent`)), 'Plaza thấy phần đã đổi bên Card (còn 50)');
    d = await chenh(() => doi('#sellList [data-sell=s50]')); ok(la(d, -165000, 50, 50), 'Plaza, chưa đăng nhập: đổi nốt 50 vàng', d);
    d = await chenh(() => doi('#sellList [data-sell=s10]')); ok(la(d, 0, 0, 0), 'Plaza: hết trần 100 vàng/ngày', d);

    const DN = (c, g) => `localStorage.gia=JSON.stringify({chips:${c},gold:${g},sold:0});localStorage.lpSrvW=JSON.stringify({chips:${c},gold:${g}});const A=JSON.stringify({token:'t',exp:Date.now()+9e7,email:'a@b.c'});localStorage.lpPlazaAcct=A;localStorage.lpAcct=A;`;
    const may = async () => JSON.parse(await js('localStorage.gia'));
    for (const [ten, u, san, nut] of [['Card', PK, SK, '#goldP [data-sell=s50]'], ['Plaza', PZ, SZ, '#sellList [data-sell=s50]']]) {
      await dat(300000, 5, DN(200000, 5)); await mo(u, san); await nghi(1800); if (ten === 'Card') await js('G.openGold()');       // máy vừa thắng 100.000 chip chưa gửi lên
      d = await chenh(() => doi(nut)); await nghi(600); let m = await may(), v = await vi();
      ok(la(d, -165000, 50, 50) && m.chips === v[0] && m.gold === v[1] && m.sold === 50 && v[0] >= 135000, ten + ', đã đăng nhập: đổi qua máy chủ, không mất phần chip chưa gửi', [d, v, m]);
      await js(`(()=>{const G=JSON.parse(localStorage.gia);G.mat=1;localStorage.gia=JSON.stringify(G)})()`); const n = m.ops.length;
      d = await chenh(() => doi(nut.replace('s50', 's10'))); m = await may(); ok(la(d, 0, 0, 0) && m.ops.length === n, ten + ', đã đăng nhập mà mất mạng: không đổi, không mất gì', [d, m]);
    }
    await dat(500000, 5, `localStorage.lpPrefs=JSON.stringify({lang:'en'});`); await mo(PK, SK); await js('G.openGold()'); await anh('card-en');
  } catch (e) { ok(false, 'bài thử dừng giữa chừng', String(e && e.stack || e).slice(0, 400)); }
  ch.kill(); sv.close(); console.log(w + 'x' + h + (hong ? ': HỎNG ' + hong : ': ĐẠT')); process.exit(hong ? 1 : 0);
})();
