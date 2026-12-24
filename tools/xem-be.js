#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Kiểm bể kính ở Sảnh 3D nối với Bể Cảnh, và kỹ năng cá ở Swim, Roe, bằng Chrome ẩn (máy chủ riêng).
   Chạy: node tools/xem-be.js <thư-mục-ảnh> be|dang|kynang [rộngxcao] [vi|en]
   be: bể trống, ba cá thật, cá đói nước đục, đổi cá ngay lúc đang ở sảnh, bay vào thì cửa đứng ở Bể Cảnh, số lệnh vẽ · dang: ba dáng bể với tám cá · kynang: người đang chơi (14 ngày chuyển tiếp), hết hạn, người mới, cá cảnh, cá hết đời giữa ván */
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const [OUT = '.', P = 'be', CO = '390x844', NGU = 'vi'] = process.argv.slice(2), [W, H] = CO.split('x').map(Number), GOC = path.join(__dirname, '..'), CONG = 19300 + ({ be: 0, dang: 200, kynang: 600 }[P]) + W % 97 + (NGU === 'en' ? 97 : 0), B = 'http://127.0.0.1:' + (CONG + 1000) + '/';
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync), ng = ms => new Promise(r => setTimeout(r, ms));
const KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', glb: 'model/gltf-binary', m4a: 'audio/mp4' }, G = 3600e3, N = 24 * G;
let hong = 0; const dung = (d, t, x) => { console.log((d ? '  ok   ' : 'HỎNG ') + P + ' ' + CO + ' ' + t + (d || x === undefined ? '' : ' → ' + JSON.stringify(x))); if (!d) hong++; };
const canh = (ca, them) => ({ v: 1, cho: 3, t: Date.now(), nuoc: 1, reu: 0, hat: 1, so: [], da: [], ca: ca.map(([sp, v, doi, no], i) => ({ ma: 'x' + i, sp, v, ten: '', den: Date.now() - N, doi, song: N, no: no === undefined ? .8 : no, vui: .7, cs: [0, 0, 0], het: 0 })), ...them });
const trai = (...ds) => ({ food: { algae: 5, worm: 5, meat: 5 }, nextFishId: 9, fish: ds.map(([speciesId, variant], i) => ({ id: i + 1, speciesId, variant, mature: true, rolled: true, elapsedMs: 9e9, feedCount: 2, tankId: 'freshwater', lastTickAt: Date.now() })) });
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const dir = require('./cua-so.js').dir('lpbe-');
  const sv = http.createServer((q, r) => { const f = DUONG.join(decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(GOC) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': KIEU[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(CONG + 1000, '127.0.0.1');
  const ch = spawn(CHROME, [...require('./cua-so.js')(), '--mute-audio', '--remote-debugging-port=' + CONG, '--user-data-dir=' + dir, '--no-first-run', '--touch-events=enabled', '--enable-unsafe-swiftshader', 'about:blank'], { stdio: 'ignore' });
  try {
    let tg; for (let i = 0; i < 80 && !tg; i++) { await ng(200); try { tg = (await (await fetch('http://127.0.0.1:' + CONG + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
    const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0, sid; await new Promise(r => ws.onopen = r);
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.method === 'Runtime.exceptionThrown') dung(false, 'lỗi trang ' + JSON.stringify(d.params.exceptionDetails).slice(0, 400)); if (cho.has(d.id)) { cho.get(d.id)(d.result || {}); cho.delete(d.id); } };
    const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(s.slice(0, 100) + ' → ' + (r.exceptionDetails.exception || {}).description); return r.result && r.result.value; };
    const anh = async (n, clip) => fs.writeFileSync(path.join(OUT, n + '-' + W + (NGU === 'en' ? 'en' : '') + '.jpg'), Buffer.from((await cmd('Page.captureScreenshot', { format: 'jpeg', quality: 90, ...(clip ? { clip } : {}) })).data, 'base64'));
    const audit = async t => { await js(`document.head.insertAdjacentHTML('beforeend','<style>.caAnh img{animation:none!important}</style>')`); await ng(200); const r = String(await js(`(async()=>{const v=await (0,eval)(await (await fetch('/tools/audit-ui.js')).text());return typeof v==='string'?v:JSON.stringify(v)})()`)); dung(/KHÔNG THẤY LỖI/.test(r), 'audit ' + t, r.slice(0, 300)); };
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: true }); await cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    /* mở trang với đúng bộ dữ liệu này, chỉ ghi một lần cho mỗi lần gọi */
    let lan = 0; const mo = async (url, kho, xong) => { if (sid) await cmd('Page.removeScriptToEvaluateOnNewDocument', { identifier: sid }); const k = { lpGuide: { off: 1 }, lpPrefs: { lang: NGU }, lpSharedWallet: { chips: 10, gold: 50 }, ...kho }; lan++;
      sid = (await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `if(window.top===window&&sessionStorage.lanThu!=='${lan}'){localStorage.clear();sessionStorage.clear();sessionStorage.lanThu='${lan}';const k=${JSON.stringify(k)};for(const i in k)localStorage.setItem(i,JSON.stringify(k[i]))}` })).identifier;
      await cmd('Page.navigate', { url: B + url }); let ok; for (let i = 0; i < 120 && !ok; i++) { await ng(150); ok = await js(xong).catch(() => 0); } if (!ok) dung(false, 'không mở được ' + url); await ng(1500); };
    const SX = `document.body.classList.contains('baked')&&document.getElementById('loader').style.display==='none'&&SANH3D.soCa()>0`, U = 'sanh3d/index.html?stay&fps', can = async n => { const [x, y] = await js(`SANH3D.screen('reef')`), r = Math.min(W * .42, 170); await anh(n, { x: Math.max(0, x - r / 1.3), y: Math.max(0, y - r * 1.15), width: r * 1.5, height: r * 1.7, scale: 3 }); }, ve = async () => +/(\d+) lệnh vẽ/.exec(await js(`document.getElementById('fps').textContent`))[1];
    if (P === 'be') {
      await mo(U, {}, SX); await ng(1500); dung(await js(`SANH3D.soCa()`) === 4 && !await js(`SANH3D.beViec()`), 'bể trống: bốn cá bạc nhỏ, không chấm đỏ'); dung(await js(`JSON.parse(localStorage.lpCanhChuyen).t`) === 0, 'người mới: không có chuyển tiếp'); await can('be-trong'); const v0 = await ve();
      await mo(U, { lpCanhState: canh([['koi', 'normal', .45], ['angel', 'gold', .95], ['betta', 'rainbow', .4]]) }, SX); await ng(1500); dung(await js(`SANH3D.soCa()`) === 3 && !await js(`document.querySelector('.tag[data-st=reef] .dot')`), 'ba cá thật, không chấm đỏ'); await anh('be-sanh'); await can('be-ba'); const v1 = await ve(); dung(v1 <= 96 && v1 <= v0, 'số lệnh vẽ ' + v0 + ' → ' + v1); await audit('sảnh');
      await js(`(()=>{const s=JSON.parse(localStorage.lpCanhState);s.ca.push({...s.ca[0],ma:'moi',sp:'discus',v:'normal'});s.ca.forEach(f=>f.no=.1);s.nuoc=.2;s.cho=4;const o=localStorage.lpCanhState,n=localStorage.lpCanhState=JSON.stringify(s);dispatchEvent(new StorageEvent('storage',{key:'lpCanhState',oldValue:o,newValue:n}))})()`); await ng(2500);
      dung(await js(`SANH3D.soCa()`) === 4 && await js(`!!document.querySelector('.tag[data-st=reef] .dot')`), 'đổi cá khi đang ở sảnh: bốn cá, hiện chấm đỏ'); await can('be-duc'); dung(await js(`JSON.parse(localStorage.lpCanhState).ca[0].no`) === .1, 'sảnh chỉ đọc, không sửa bể');
      await js(`SANH3D.enter('reef')`); await ng(900); await anh('be-bay1'); await ng(500); await anh('be-bay'); dung(await js(`localStorage.lpReefCua`) === 'canh', 'bể cần chăm: cửa Reef đứng ở Bể Cảnh');
    } else if (P === 'dang') {
      for (const d of ['cong', 'cau']) { await mo(U + '&beca=mau&be=' + d, {}, SX); dung(await js(`SANH3D.soCa()`) === 8, 'dáng ' + d + ': tám cá'); await ng(1200); await can('be-' + d); dung(await ve() <= 96, 'dáng ' + d + ': ' + await ve() + ' lệnh vẽ'); }
      await mo(U + '&beca=mau', {}, SX); await can('be-tru8');
    } else {
      const SW = [`swim/index.html?fps`, `document.readyState==='complete'&&!!window.__swim&&!!document.querySelector('#caChon .perk')`], RO = [`roe/index.html`, `document.readyState==='complete'&&!!document.querySelector('#caChon')`], chu = () => js(`document.querySelector('#caChon').innerText.replace(/\\s+/g,' ')`), kv = { lpSwimState: { tutor: 1 } };
      for (const [ten, [u, x]] of [['swim', SW], ['roe', RO]]) {
        const cu = { ...kv, lpFishState: trai(['betta', 'gold'], ['koi', 'normal']) }, re = NGU === 'en' ? /14 days left/ : /Còn 14 ngày, nên/, mt = NGU === 'en' ? /Move a fish/ : /Đem cá về Bể Cảnh ở Reef/;
        await mo(u, cu, x); let t = await chu(); dung(re.test(t) && !mt.test(t), ten + ' người đang chơi: còn kỹ năng, nhắc 14 ngày', t); await anh('kn-' + ten + '-nhac'); await audit(ten + ' lời nhắc');
        await mo(u, { ...cu, lpCanhChuyen: { t: Date.now() - 15 * N } }, x); t = await chu(); dung(mt.test(t), ten + ' hết hạn: cá ở trại thôi cho kỹ năng', t); await anh('kn-' + ten + '-het');
        await mo(u, { ...cu, lpCanhChuyen: { t: 0 }, lpCanhState: canh([['koi', 'gold', .4]]) }, x); t = await chu(); dung(/Koi/.test(t) && !mt.test(t) && !re.test(t) && !/Betta/.test(t), ten + ' cá cảnh cho kỹ năng, không nhắc', t); await anh('kn-' + ten + '-canh');
        if (ten === 'swim') { await js(`document.querySelector('#overlay #goBtn').click()`); await ng(900); const g = () => js(`(()=>{const g=__swim.g;return g?[g.perk,g.power,__swim.spr[3]]:null})()`), a = JSON.stringify(await g()); await js(`(()=>{const s=JSON.parse(localStorage.lpCanhState);s.ca[0].doi=1;s.ca[0].het=Date.now();localStorage.lpCanhState=JSON.stringify(s)})()`); const b = JSON.stringify(await g()); dung(/koi/.test(a) && a === b, 'swim: cá hết đời giữa ván vẫn giữ kỹ năng', [a, b]); }
      }
    }
    ws.close();
  } catch (e) { dung(false, 'LỖI ' + e.message); } finally { sv.close(); ch.kill(); await ng(500); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); } catch (e) {} }
  console.log(hong ? 'CHƯA ĐẠT ' + hong : 'ĐẠT'); process.exit(hong ? 1 : 0);
})();
