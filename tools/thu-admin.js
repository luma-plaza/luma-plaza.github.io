#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Thử trang quản trị bằng Chrome thật với máy chủ thật chạy trên máy (wrangler dev cổng 8787, dữ liệu tạm): người chơi vào sảnh, admin thấy, tặng Vàng, đổi tên, gửi thông báo, đóng game,
   Tổng quan, báo lỗi tự động trong Hộp thư, phiên quá 30 ngày, đủ 5 mục ở 3 cỡ màn. Trước đó so khuôn dữ liệu mẫu (mau-quan-tri.js) với máy chủ.
   Chạy: node tools/thu-admin.js [thư-mục-ảnh | -] [1|2|3]. Không ghi phần thì chạy cả ba cùng lúc (cổng 8787, 8797, 8807; bận thì đợi). Phần 2: trả lời góp ý, hẹn giờ, quà nhiều người. Phần 3: bảng rank, dữ liệu mẫu. Chỉ so khuôn (không cần trình duyệt): node tools/thu-admin.js --mau */
const { spawn, execSync } = require('child_process'), fs = require('fs'), path = require('path'), http = require('http'), crypto = require('crypto');
const GOC = path.join(__dirname, '..'), CHI_MAU = process.argv[2] === '--mau', OUT = CHI_MAU || process.argv[2] === '-' ? '' : process.argv[2], PHAN = process.argv[3] || '', CONG_MC = 8787 + 10 * ((+PHAN || 1) - 1), cuaSo = require('./cua-so.js'), CONG = 11300 + 400 * (+process.argv[3] || 0) + Math.floor(Math.random() * 400), nghi = ms => new Promise(r => setTimeout(r, ms)), KEY = 'khoa-thu-admin', API = 'http://127.0.0.1:' + CONG_MC;
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2' };
let hong = 0; const ok = (d, t, x) => { if (!d) hong++; console.log((d ? 'ok   ' : 'HỎNG ') + t + (d || x === undefined ? '' : ' | ' + JSON.stringify(x))); };
const NGAY = 864e5, phien = (s, con = 180) => { const p = Buffer.from(JSON.stringify({ s, e: Date.now() + con * NGAY })).toString('base64url'); return p + '.' + crypto.createHmac('sha256', KEY).update(p).digest('base64url'); };
// ---- dữ liệu mẫu phải cùng khuôn với So.xem() + gy: chạy sổ và hộp góp ý thật trong Node, so tập khóa và kiểu của từng loại bản ghi ----
async function soKhuon() {
  const { So } = await import('../server/src/so.js'), { Inbox } = await import('../server/src/inbox.js');
  const kho = () => { const m = new Map(); return { get: async k => structuredClone(m.get(k)), put: async (k, v) => { m.set(k, structuredClone(v)); }, del: async k => { [].concat(k).forEach(x => m.delete(x)); }, list: async o => { const pre = typeof o === 'string' ? o : o.prefix; let a = [...m].filter(([k]) => k.startsWith(pre)).sort(); if (o.reverse) a.reverse(); return new Map(a.slice(0, o.limit || a.length)); } }; };
  let T = Date.now() - 12 * NGAY; const so = new So(kho(), () => T), ib = new Inbox({ storage: kho() }), goi = (p, o) => ib.fetch(new Request('https://i/' + p, o && { method: 'POST', body: JSON.stringify(o) })).then(r => r.json());
  let gd0 = 0; const nguoi = (c, ms, g) => so.bao({ c, name: c, lv: 2, rk: 0, av: 'p1', tao: T, g: g || '', s: '', ms, mc: g ? { [g + '|Vô tận']: 6e4 } : {}, gd: gd0 += 5, pc: gd0 * 1e3, q: 0, khoa: 0 });
  await nguoi('AAAAAAAA', { slice: 6e4 }, 'slice'); await nguoi('BBBBBBBB', {}); T += NGAY; await nguoi('AAAAAAAA', { blocks: 6e4 }); T += 11 * NGAY; await nguoi('CCCCCCCC', { plaza: 6e4 });
  const loi = (k, ver) => so.loi({ k, g: 'slice', ver, msg: 'TypeError: x', src: '/a.js:1', may: 'ios', m: 'maythu0001' });
  await loi('a', 'v1'); await so.loiXong('a', true); await loi('a', 'v2'); await loi('b', 'v1'); await so.loiXong('b', true);
  await so.dat({ tb: { i: 'x', x: 'tin', het: T + NGAY } }); await so.dat({ tb: { i: 'y', x: 'hẹn', tu: T + 1e5, het: T + NGAY } }); await so.dat({ dong: 'roe', x: 'sửa', mo: T + 1e5 }); await so.banBao('ABC234', { n: 2, may: 1, m: 'cash', r: 'Phòng' }); const xt = await so.nhomXem('7ng', 5, 'quà', 'dot000000001'); await so.nhomLay(xt.i, 40); await so.nhomXong(xt.i, [['AAAAAAAA', 1]], []); await so.nhatKy('tb', 'tin'); await so.nhatKy('qua', '1 Vàng', 'AAAAAAAA');
  for (const msg of ['một', 'hai']) await goi('', { who: 'w', msg, contact: '', ver: 'v', plat: 'web', ...(msg === 'hai' ? { c: 'AAAAAAAA', name: 'A' } : {}) });
  const k = (await goi(''))[0].k; await goi('done', { k, on: true }); await goi('tl', { k, tl: { i: 'gy-1', x: 'a', g: 1, t: T } });
  await goi('bao', { c: 'AAAAAAAA', name: 'A', w: 'BBBBBBBB', ten: 'B', noi: 'chat', ly: 'spam', x: 'a', may: 1 }); await goi('done', { k: (await goi('dsbao'))[0].k, on: true });
  const that = Object.assign(await so.xem(), { gy: await goi(''), bx: await goi('dsbao') });
  const w = {}; require('vm').runInNewContext(fs.readFileSync(path.join(__dirname, 'mau-quan-tri.js'), 'utf8'), { window: w });
  const mau = JSON.parse(JSON.stringify(w.MAU_QT(30))), trong = w.MAU_QT(0);
  const LOAI = {
    'gốc': d => [d], 'ng': d => d.ng, 'ngay': d => d.ngay, 'ngay.g': d => d.ngay.flatMap(x => Object.values(x.g)), 'ql': d => d.ql, 'loi': d => d.loi, 'gy': d => d.gy, 'bx': d => d.bx, 'gy.tl': d => d.gy.flatMap(x => x.tl || []),
    'cfg': d => [d.cfg], 'cfg.tb': d => d.cfg.tb ? [d.cfg.tb] : [], 'cfg.hen': d => d.cfg.hen ? [d.cfg.hen] : [], 'cfg.dong': d => Object.values(d.cfg.dong), 'log': d => d.log, 'dot': d => d.dot, 'vang': d => [d.vang], 'vang.ngay': d => d.vang.ngay, 'vang.top': d => [d.vang.top], 'vang.top.x': d => Object.values(d.vang.top).flat(), 'ban': d => d.ban
  };
  const kieu = v => v === null ? null : Array.isArray(v) ? 'mảng' : typeof v;
  const khuon = ds => { const o = {}; ds.forEach(x => Object.entries(x).forEach(([k, v]) => { (o[k] = o[k] || new Set()); if (kieu(v)) o[k].add(kieu(v)); })); return o; };
  for (const [ten, lay] of Object.entries(LOAI)) {
    const a = khuon(lay(that)), b = khuon(lay(mau)), ka = Object.keys(a).sort().join(), kb = Object.keys(b).sort().join();
    ok(ka === kb && ka, 'khuôn mẫu ' + ten + ' khớp máy chủ', { may: ka, mau: kb });
    const lech = Object.keys(a).filter(k => b[k] && a[k].size && [...b[k]].some(t => !a[k].has(t))); ok(!lech.length, 'kiểu mẫu ' + ten + ' khớp máy chủ', lech.map(k => [k, [...a[k]], [...b[k]]]));
  }
  ok(Object.keys(trong).sort().join() === Object.keys(that).sort().join() && !trong.ng.length && !trong.ngay.length && !trong.loi.length && !trong.gy.length, 'mẫu ?mau=0 là sổ trống, đủ khóa');
  const hai = [w.MAU_QT(30), w.MAU_QT(30)].map(d => JSON.stringify(d.ng.map(p => [p.c, p.name, p.tg, p.ng]))); ok(hai[0] === hai[1], 'mẫu cố định theo hạt giống');
  const m = mau, homNay = Date.parse(m.nay);
  ok(m.ng.some(p => p.name.length === 18) && m.ng.some(p => p.s.length === 28) && m.ng.some(p => !Object.keys(p.tg).length) && m.ngay.every(x => (homNay - Date.parse(x.d)) / NGAY !== 4) && m.loi.some(x => x.msg.length === 240) && m.gy.some(x => x.msg.length === 1500), 'mẫu có đủ trường hợp khó');
}

function kiemUI(A) {
    const soi = fs.readFileSync(path.join(__dirname, 'audit-ui.js'), 'utf8').trim().replace(/^\/\*[\s\S]*?\*\/\s*/, '').replace(/;\s*$/, '');
    return async ten => { for (const [r, c] of [[360, 640], [412, 915], [390, 844]]) { await A.co(r, c); await nghi(150); const s = String(await A.js(`String(${soi})`)); ok(/KHÔNG THẤY LỖI/.test(s) && await A.js(`document.documentElement.scrollWidth<=innerWidth`), 'giao diện ' + r + ' ' + ten, s.slice(0, 500)); if (r === 360) await A.anh('360-' + ten); } };
}
// ---- phần 2: trả lời góp ý (Đợt 2) ----
async function phan2({ A, B, mucDen, vang }) {
    await A.mo('quan-tri/index.html'); await A.doi(`!document.getElementById('dau').hidden`, 'admin vào được'); await B.mo('index.html?lobby=2d'); await B.doi(`!!(JSON.parse(localStorage.lpMe||'{}').c)`, 'người chơi vào sảnh, có mã'); await nghi(1500);
    // trả lời góp ý: người chơi gửi từ bảng Góp ý ở sảnh, admin trả lời kèm Vàng, người đó thấy ở sảnh 2D; thư thứ hai không Vàng thấy ở Sảnh 3D
    await B.mo('index.html?lobby=2d&open=feedback'); await B.doi(`!document.getElementById('fbOvl').hidden`, 'mở bảng Góp ý'); await B.js(`document.getElementById('fbMsg').value='Cho em hỏi <b>màn 12</b> qua sao ạ'`); await B.bam(`document.getElementById('fbSend')`); await B.doi(`document.getElementById('fbMsg').value===''`, 'người chơi gửi góp ý');
    const traLoi = async (chu, so) => { await mucDen('hopthu'); await A.bam(`document.querySelector('[data-v=hop][data-n=gopy]')`); await A.bam(`document.getElementById('taiLai')`); await A.doi(`[...document.querySelectorAll('.gy')].some(x=>/màn 12/.test(x.innerText)&&x.querySelector('[data-v=form]'))`, 'góp ý kèm tên, có nút trả lời'); await A.bam(`[...document.querySelectorAll('.gy')].find(x=>/màn 12/.test(x.innerText)).querySelector('[data-v=form]')`); await A.js(`document.getElementById('fx').value=${JSON.stringify(chu)};document.getElementById('fg').value='${so}'`); await A.anh('14-tra-loi' + (so || '')); await A.bam(`document.querySelector('[data-v=traloi]')`); await A.doi(`[...document.querySelectorAll('.gy .tl')].some(x=>x.innerText.includes(${JSON.stringify(chu)}))`, 'câu trả lời nằm dưới góp ý'); };
    await traLoi('Bắn đổi màu trước nhé <i>!</i>', '20'); const v4 = await vang(); await B.mo('index.html?lobby=2d'); await B.doi(`!!document.getElementById('cauThu')`, 'người góp ý thấy câu trả lời ở sảnh', 45);
    ok(/Bắn đổi màu trước nhé i!\/i/.test(await B.js(`document.getElementById('cauThu').innerText`)) && /màn 12/.test(await B.js(`document.getElementById('cauThu').innerText`)) && await vang() === v4, 'thư hiện đúng chữ (bỏ dấu thẻ như tin nhắn), chưa bấm thì chưa cộng'); for (const [r, c] of [[360, 640], [412, 915], [390, 844]]) { await B.co(r, c); await nghi(200); await B.anh('15-thu-' + r); }
    await B.bam(`document.querySelector('#cauThu button')`); await nghi(1500); ok(await vang() === v4 + 20 && !await B.js(`!!document.getElementById('cauThu')`), 'bấm nhận: cộng đúng 20 Vàng', [v4, await vang()]); await B.mo('index.html?lobby=2d'); await nghi(4000); ok(await vang() === v4 + 20 && !await B.js(`!!document.getElementById('cauThu')`), 'mở lại không hiện, không cộng nữa');
    await traLoi('Chúc bạn chơi vui', ''); await B.mo('sanh3d/index.html'); await B.doi(`!!document.getElementById('cauThu')`, 'Sảnh 3D: thấy câu trả lời', 60); await B.anh('16-thu-3d'); await B.bam(`document.querySelector('#cauThu button')`); await nghi(1500); ok(await vang() === v4 + 20, 'thư không kèm Vàng: ví giữ nguyên');
    // hẹn giờ: đặt bằng tay trên trang (ngày mai), rồi hẹn vài giây qua máy chủ để thấy nó tự chạy
    const kiem = kiemUI(A);
    const lenh = o => fetch(API + '/admin', { method: 'POST', headers: { Authorization: 'Bearer ' + phien('12345') }, body: JSON.stringify(o) }).then(r => r.json()), mai = new Date(Date.now() + 31 * 3600e3).toISOString().slice(0, 16);
    await mucDen('dat'); await A.bam(`document.querySelector('[data-f=tb]')`); await A.js(`document.getElementById('fx').value='Mai có mùa rank mới';document.getElementById('ft').value='${mai}'`); await kiem('hen-tin'); await A.bam(`document.querySelector('[data-v=guitb]')`); await A.doi(`new RegExp('Hẹn gửi lúc ${mai.slice(11)}').test(document.body.innerText)`, 'hẹn tin ngày mai, đúng giờ Việt Nam đã gõ');
    await A.bam(`document.querySelector('[data-f="dong:roe"]')`); await A.js(`document.getElementById('ft').value='${mai}'`); await kiem('hen-dong'); await A.bam(`document.querySelector('[data-v=dong]')`); await A.doi(`/Tự mở lúc ${mai.slice(11)}/.test(document.body.innerText)`, 'đóng Roe có giờ tự mở'); await kiem('dat-co-hen');
    await A.bam(`document.querySelector('[data-v=bohen]')`); await A.doi(`!document.querySelector('[data-v=bohen]')`, 'bỏ hẹn');
    const den = Date.now() + 12000; await lenh({ a: 'dong', g: 'slice', x: '', mo: den }); await lenh({ a: 'tb', x: 'Tin hẹn vài giây', tu: den }); await nghi(400);
    await B.mo('slice/index.html'); await B.doi(`/Mở lại lúc/.test((document.getElementById('cauDong')||{}).innerText||'')`, 'Slice đang đóng, ghi giờ mở lại', 9); await B.anh('17-dong-co-gio');
    await nghi(Math.max(0, den + 600 - Date.now())); await B.mo('slice/index.html'); await nghi(2500); ok(!await B.js(`!!document.getElementById('cauDong')`), 'tới giờ: Slice tự mở'); await B.mo('index.html?lobby=2d'); await B.doi(`/Tin hẹn vài giây/.test((document.querySelector('#cauTin.on')||{}).innerText||'')`, 'tới giờ: tin hẹn hiện ở sảnh');
    // quà nhiều người: điền, xem trước, sửa lại, gửi; bấm gửi hai lần và gọi lại máy chủ vẫn chỉ một phần
    for (const name of ['Hà', 'Tú']) await fetch(API + '/p', { method: 'POST', body: JSON.stringify({ a: 'hello', k: crypto.randomBytes(12).toString('hex'), name, lv: 2, g: 'blocks', gs: '' }) });
    await mucDen('nguoi'); await A.bam(`document.getElementById('taiLai')`); await nghi(600); await A.bam(`document.querySelector('[data-f=nhom]')`); await A.js(`document.getElementById('fg').value='101'`); await A.bam(`document.querySelector('[data-v=xemNhom]')`); ok(await A.js(`/từ 1 đến 100/.test(document.getElementById('bao').textContent)&&!!document.querySelector('[data-v=xemNhom]')`), 'quá 100 Vàng mỗi người: không cho xem trước');
    await A.js(`document.getElementById('fg').value='6';document.getElementById('fx').value='Giáng sinh vui vẻ'`); await kiem('qua-nhom'); await A.bam(`document.querySelector('[data-v=xemNhom]')`); await A.doi(`/3 người, tổng 18 Vàng/.test(document.body.innerText)`, 'xem trước: 3 người, tổng 18 Vàng'); await kiem('qua-xem-truoc');
    const i = await A.js(`document.querySelector('[data-v=guiNhom]').dataset.i`), v5 = await vang(); await A.js(`(()=>{const b=document.querySelector('[data-v=guiNhom]');b.click();b.click()})()`); await A.doi(`/Đã gửi quà cho 3 người/.test(document.getElementById('bao').textContent)`, 'gửi xong'); await A.bam(`document.querySelector('[data-f=nhom]')`); await A.doi(`/đã gửi 3[/]3/.test(document.body.innerText)`, 'đợt quà gần đây ghi 3/3'); await kiem('qua-xong');
    const l2 = await lenh({ a: 'guinhom', i }); ok(l2.con === 0 && l2.xong === 3, 'gọi gửi lần nữa: không thêm gì', l2); await B.mo('index.html?lobby=2d'); await B.doi(`!!document.querySelector('.lkRw')`, 'người chơi thấy quà nhóm', 45); await nghi(1100); ok(await vang() === v5 + 6, 'mỗi người đúng một phần 6 Vàng', [v5, await vang()]);
}
// ---- phần 3: bảng rank và dữ liệu mẫu ----
async function phan3({ A, mucDen }) {
    const kiem = kiemUI(A); await A.mo('quan-tri/index.html'); await A.doi(`!document.getElementById('dau').hidden`, 'admin vào được');
    // bảng rank: một người đánh 40 ván thật qua máy chủ, rồi xem trên trang; tuần đã chốt xem bằng dữ liệu mẫu
    const kr = crypto.randomBytes(12).toString('hex'), nay = Date.now(), rk = await (await fetch(API + '/rank', { method: 'POST', body: JSON.stringify({ a: 'sync', k: kr, name: 'Hà <b>', av: 'p1', dv: 'may1', ev: Array.from({ length: 40 }, (_, i) => ({ t: nay - (40 - i) * 5000, m: 'h', b: 20, c: 4 })) }) })).json(); ok(rk.pos >= 1, 'người chơi vào bảng rank', rk);
    await mucDen('game'); await A.bam(`document.querySelector('[data-v=xemG][data-n=rank]')`); await A.doi(`/Rank 20\\s+1 người/.test(document.body.innerText)&&/Chốt lúc 00:00/.test(document.body.innerText)`, 'rank 20 có 1 người, có giờ chốt'); await kiem('rank'); await A.bam(`document.querySelector('[data-v=rk][data-n="20"]')`); await A.doi(`[...document.querySelectorAll('.rk:not(.may)')].some(x=>/Hà/.test(x.innerText)&&/Người thật/.test(x.innerText))`, 'bảng rank 20 có người thật'); ok(!await A.js(`!!document.querySelector('.rk b b')||/k:[0-9a-f]{8}/.test(document.body.innerHTML)`), 'bảng rank: không chèn thẻ, không lộ mã sổ'); await kiem('rank-20');
    await A.mo('quan-tri/index.html?mau=200'); await A.doi(`!document.getElementById('dau').hidden`, 'mở dữ liệu mẫu'); await mucDen('game'); await A.bam(`document.querySelector('[data-v=xemG][data-n=rank]')`); await A.doi(`!!document.querySelector('[data-v=rk][data-n="7"]')`, 'mẫu: danh sách rank'); await A.bam(`document.querySelector('[data-v=rk][data-n="7"]')`); await A.doi(`!!document.querySelector('.rk')`, 'mẫu: bảng rank 7'); await A.bam(`document.querySelector('[data-v=rkTuan]')`); await A.doi(`/Đã chốt lúc 00:00 04.01/.test(document.body.innerText)&&/người thật trong top 10 đã nhận thưởng/.test(document.body.innerText)`, 'mẫu: tuần đã chốt, đếm người đã nhận'); await kiem('rank-da-chot');
    await A.bam(`document.querySelector('[data-v=xemG][data-n=gio]')`); await A.bam(`document.querySelector('[data-v=moG][data-n=blocks]')`); ok(/Marathon/.test(await A.js(`document.querySelector('.moG').innerText`)), 'chạm Blocks: thấy phút từng chế độ'); await kiem('mau-cd'); await A.bam(`document.querySelector('[data-v=xemG][data-n=vang]')`); await kiem('mau-vang'); await A.bam(`document.querySelector('[data-v=tien][data-n=c]')`); await kiem('mau-chip'); await mucDen('tong'); ok(/2 bàn, 4 người đang ngồi/.test(await A.js(`document.body.innerText`)), 'Tổng quan: bàn Card online'); await kiem('mau-tong');
    const csv = await A.js(`(()=>{QT.D.ng[0].name='=HYPERLINK("x"),1';return [QT.csv('nguoi'),QT.csv('ngay')]})()`); ok(csv[0].charCodeAt(0) === 0xfeff && csv[0].includes(`"'=HYPERLINK(""x""),1"`) && csv[0].trim().split('\r\n').length === 201 && csv[1].trim().split('\r\n').length >= 10, 'CSV: có BOM, đủ dòng, tên giống công thức bị vô hiệu', csv[0].slice(0, 300));
    // số đầu trang và Tổng quan nhảy đúng chỗ, xếp danh sách, chữ đang gõ không mất, nút Back lùi từng bước
    await A.bam(`document.querySelector('#hud [data-loc=on]')`); ok(await A.js(`document.querySelectorAll('.hang[data-v=ai]').length===+document.getElementById('sOn').textContent&&!document.querySelector('.hang[data-v=ai]:not(.on)')`), 'chạm số online: chỉ hiện người online');
    await A.js(`(()=>{const s=document.querySelector('[data-go=xep]');s.value='gd';s.dispatchEvent(new Event('input',{bubbles:true}))})()`); ok(await A.js(`(()=>{const a=[...document.querySelectorAll('.hang[data-v=ai] em')].map(x=>+x.innerText.replace(/\\D/g,''));return a.length>5&&a.every((x,i)=>!i||a[i-1]>=x)})()`), 'xếp theo Vàng giảm dần');
    await A.bam(`document.querySelector('.hang[data-v=ai]')`); await A.bam(`document.querySelector('[data-f=qua]')`); await A.bam(`document.querySelector('[data-v=dienG][data-n="50"]')`); await A.js(`QT.ve()`); ok(await A.js(`document.getElementById('fg').value==='50'`), 'chọn nhanh 50 Vàng, vẽ lại không mất số đang nhập'); await kiem('mau-ho-so');
    const lui = async (s, t) => { await A.js(`history.back()`); await A.doi(s, t, 5); }; await lui(`!document.getElementById('fg')&&!!document.querySelector('.ho')`, 'Back lần 1: đóng ô tặng, còn ở hồ sơ'); await lui(`!document.querySelector('.ho')&&!!document.getElementById('dsNg')`, 'Back lần 2: về danh sách'); await lui(`!document.getElementById('hud').hidden`, 'Back lần 3: về Tổng quan');
    await A.bam(`document.querySelector('.nhanh [data-f=tb]')`); ok(await A.js(`!!document.querySelector('[data-v=guitb]')`), 'việc nhanh: mở sẵn ô viết thông báo'); await mucDen('tong'); await A.bam(`document.querySelector('.dang [data-tim]')`); ok(await A.js(`document.querySelectorAll('.hang.on').length>0&&!!document.querySelector('.tim').value`), 'chạm game đang có người: hiện người đang chơi game đó'); await A.bam(`document.querySelector('.hang[data-v=ai]')`); await A.bam(`document.querySelector('[data-v=lui]')`);
    await A.js(`QT.S.loc=QT.S.tim=QT.S.xep=''`); await mucDen('nguoi'); await kiem('mau-nguoi'); await mucDen('dat'); await kiem('mau-dat'); await mucDen('hopthu'); await A.bam(`document.querySelector('[data-v=hop][data-n=gopy]')`); await kiem('mau-gop-y');
}

(async () => {
  if (!CHI_MAU && !PHAN) {                                          // không chọn phần: chạy cả ba cùng lúc, mỗi phần một máy chủ riêng
    const ma = await Promise.all(['1', '2', '3'].map(k => new Promise(r => { let x = ''; const p = spawn(process.execPath, [__filename, OUT || '-', k], { stdio: 'pipe' }); p.stdout.on('data', d => x += d); p.stderr.on('data', d => x += d); p.on('close', m => { console.log('== phần ' + k + '\n' + x.trim()); r(m); }); })));
    process.exit(ma.some(Boolean) ? 1 : 0);
  }
  if (!(PHAN > '1')) await soKhuon();
  if (CHI_MAU) { console.log(hong ? 'HỎNG ' + hong : 'ĐẠT'); process.exit(hong ? 1 : 0); }
  for (let i = 0; ; i++) { try { await fetch(API, { signal: AbortSignal.timeout(3000) }); } catch (e) { if (e.name !== 'TimeoutError') break; } if (i === 0) console.log('Cổng ' + CONG_MC + ' đang có máy chủ khác, đợi nó trống…'); if (i > 120) { console.log('HỎNG cổng ' + CONG_MC + ' bận quá 10 phút'); process.exit(1); } await nghi(5000); }
  const w = spawn('npx', ['wrangler', 'dev', '--port', String(CONG_MC), '--inspector-port', String(CONG_MC + 1000), '--var', 'SESSION_KEY:' + KEY, '--var', 'ADMIN_SUBS:12345', '--var', 'CAU_MS:300', '--persist-to', '"' + cuaSo.dir('lpadm-') + '"'], { cwd: DUONG.join('server'), shell: true, stdio: 'pipe' }); let log = ''; w.stdout.on('data', d => log += d); w.stderr.on('data', d => log += d);
  const sv = http.createServer((q, r) => { let p = DUONG.join(decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': KIEU[p.split('.').pop()] || 'application/octet-stream' }); if (PHAN > '1' && p.endsWith('.js')) return r.end(fs.readFileSync(p, 'utf8').replaceAll('127.0.0.1:8787', '127.0.0.1:' + CONG_MC)); fs.createReadStream(p).pipe(r); }).listen(CONG, '127.0.0.1');
  const ch = [];
  async function may(n, truoc) {                                   // một người = một Chrome riêng
    const d = cuaSo.dir('lpadm-c'), p = spawn(CHROME, [...cuaSo(n), '--mute-audio', '--remote-debugging-port=0', '--user-data-dir=' + d, '--no-first-run', 'about:blank'], { stdio: 'ignore' }); ch.push(p);
    let c; for (let i = 0; i < 100 && !c; i++) { await nghi(150); try { c = fs.readFileSync(path.join(d, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch (e) {} }
    let tg; for (let i = 0; i < 50 && !tg; i++) { try { tg = (await (await fetch('http://127.0.0.1:' + c + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} if (!tg) await nghi(150); }
    const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
    ws.onmessage = m => { const x = JSON.parse(m.data); if (x.id) { cho.get(x.id)(x.result || {}); cho.delete(x.id); } else if (x.method === 'Runtime.exceptionThrown') ok(false, 'trang báo lỗi', (x.params.exceptionDetails.exception || {}).description); };
    const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(s.slice(0, 90) + ' → ' + (r.exceptionDetails.exception || {}).description); return r.result && r.result.value; };
    const M = { cmd, js, doi: async (s, t, giay = 20) => { for (let i = 0; i < giay * 5; i++) { try { if (await js(s)) { ok(true, t); return true; } } catch (e) {} await nghi(200); } ok(false, t + ' (chờ quá lâu)'); return false; },
      mo: u => cmd('Page.navigate', { url: 'http://127.0.0.1:' + CONG + '/' + u + (u.includes('?') ? '&' : '?') + 'srv=dev' }), co: (r, c) => cmd('Emulation.setDeviceMetricsOverride', { width: r, height: c, deviceScaleFactor: 2, mobile: true }),
      anh: async t => { if (!OUT) return; fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, t + '.png'), Buffer.from((await cmd('Page.captureScreenshot', { format: 'png' })).data, 'base64')); },
      bam: async s => { await js(`(()=>{const e=${s};if(!e)throw new Error('không thấy nút');e.click()})()`); } };
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Network.setBlockedURLs', { urls: ['*accounts.google.com*'] }); await M.co(390, 844);
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `try{if(location.protocol==='http:'){localStorage.setItem('lpGuide','{"off":1}');${truoc}}}catch(e){}` }); return M;
  }
  try {
    for (let i = 0; i < 120; i++) { try { if ((await fetch(API)).ok) break; } catch (e) {} await nghi(500); }
    const A = await may(0, `localStorage.lpAdm=localStorage.lpAdm||'${JSON.stringify({ token: phien('12345'), exp: Date.now() + 180 * 864e5 })}'`), B = await may(1, `localStorage.lpName=localStorage.lpName||'<i>Nam</i>'`);
    const mucDen = m => A.bam(`document.querySelector('#muc [data-m=${m}]')`), vang = () => B.js(`JSON.parse(localStorage.lpSharedWallet).gold`);
    if (PHAN > '1') { await (PHAN === '2' ? phan2 : phan3)({ A, B, mucDen, vang }); throw 'xong'; }
    await fetch(API + '/feedback', { method: 'POST', body: JSON.stringify({ msg: 'Slice hay quá <b>!</b>', ver: 'thử', plat: 'web' }) });
    await A.mo('quan-tri/index.html'); await A.doi(`!document.getElementById('dau').hidden`, 'admin vào được'); await A.anh('0-trong');
    await B.mo('index.html?lobby=2d'); await B.doi(`!!(JSON.parse(localStorage.lpMe||'{}').c)`, 'người chơi vào sảnh, có mã'); await nghi(1500);
    // thêm vài người cho đủ cảnh, gọi thẳng máy chủ
    const nguoi = async (name, g, gs) => { const k = crypto.randomBytes(12).toString('hex'), r = await (await fetch(API + '/p', { method: 'POST', body: JSON.stringify({ a: 'hello', k, name, lv: 4, g, gs, s: { gd: 125, pc: 48000 } }) })).json(); return { k, c: r.code }; };
    await nguoi('Hà', 'slice', 'Vô tận'); await nguoi('Người chơi tên dài', 'blocks', 'Thử thách ngày');
    // Tổng quan: việc cần xem
    await A.bam(`document.getElementById('taiLai')`); await A.doi(`/1 góp ý chưa xử lý/.test(document.getElementById('ruot').innerText)&&!!document.querySelector('#muc [data-m=tong][aria-current]')`, 'Tổng quan hiện việc cần xem (góp ý)');
    ok(!await A.js(`/lỗi trong game/.test(document.getElementById('ruot').innerText)`), 'chơi bình thường chưa có lỗi nào được báo', await A.js(`document.getElementById('ruot').innerText.slice(0,300)`));
    // báo lỗi gửi thẳng tới POST /loi: 5 lần từ 3 máy phải gộp một dòng
    const CAU = 'TypeError: <img src=x onerror="window.__xss=1"> <b>đậm</b> hỏng rồi', tt = [];
    for (const i of [1, 2, 3, 1, 2]) tt.push((await fetch(API + '/loi', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ g: 'slice', ver: 'lpz-v389', msg: CAU, src: '/slice/game/slice.js?v=12:240', may: i === 3 ? 'android' : 'ios', m: 'maythu000' + i }) })).status);
    ok(tt.every(x => x === 204), 'POST /loi trả 204', tt);
    await A.bam(`document.getElementById('taiLai')`); await A.doi(`/1 lỗi trong game/.test(document.getElementById('ruot').innerText)&&document.getElementById('ruot').innerText.includes('Slice: TypeError')`, 'Tổng quan hiện lỗi trong game'); await A.anh('0-tong-quan');
    await A.bam(`document.querySelector('#ruot [data-v=den][data-hop=loi]')`);
    const chuRuot = () => A.js(`document.getElementById('ruot').innerText`);
    ok(await A.js(`document.querySelectorAll('.gy').length`) === 1 && /5 lần trên 3 máy/.test(await chuRuot()), 'Hộp thư: một dòng gộp, đúng 5 lần trên 3 máy', await chuRuot());
    ok((await chuRuot()).includes(CAU) && await A.js(`!document.querySelector('#ruot .gy img:not(.ig),#ruot .gy p b')&&!window.__xss`), 'câu lỗi có thẻ HTML hiện nguyên chữ', await chuRuot()); await A.anh('0-loi');
    await A.bam(`document.querySelector('[data-v=loi]')`); await A.doi(`!!document.querySelector('[data-v=xo][data-n=xong]')`, 'có phần Đã xử lý'); await A.bam(`document.querySelector('[data-v=xo][data-n=xong]')`); await A.doi(`!!document.querySelector('.gy.xong')&&/Không có lỗi nào chờ xử lý/.test(document.getElementById('ruot').innerText)`, 'đánh dấu lỗi đã xử lý');
    await mucDen('tong'); ok(!/lỗi trong game/.test(await chuRuot()), 'lỗi đã xử lý thì Tổng quan thôi nhắc');
    await mucDen('nguoi'); await A.doi(`['Nam','Hà','Người chơi tên dài'].every(n=>[...document.querySelectorAll('.hang.on')].some(x=>x.innerText.includes(n)))&&+document.getElementById('sOn').textContent>=3&&+document.getElementById('sMoi').textContent>=3`, 'admin thấy 3 người online, 3 người mới');
    ok(!await A.js(`document.querySelector('#ruot i:not(.cham)')`), 'tên có thẻ HTML hiện nguyên chữ'); await A.anh('1-nguoi');
    await A.bam(`[...document.querySelectorAll('.hang')].find(x=>/Nam/.test(x.innerText))`); await A.anh('2-ho-so');
    // tặng Vàng
    const v0 = await vang();
    await A.bam(`document.querySelector('[data-f=qua]')`); await A.js(`document.getElementById('fg').value='50';document.getElementById('fx').value='Cảm ơn đã chơi thử'`); await A.anh('3-tang'); await A.bam(`document.querySelector('[data-v=qua]')`); await A.doi(`/Quà chưa nhận/.test(document.body.innerText)`, 'admin thấy quà đang chờ nhận');
    await B.doi(`!!document.querySelector('.lkRw')`, 'người chơi thấy màn nhận quà', 45); await nghi(1100); await B.anh('4-nhan-qua'); ok(await vang() === v0 + 50, 'cộng đúng 50 Vàng', [v0, await vang()]);
    await B.mo('index.html?lobby=2d'); await nghi(4000); ok(await vang() === v0 + 50, 'mở lại không cộng lần hai', await vang());
    // đổi tên
    await A.bam(`document.querySelector('[data-f=ten]')`); await A.js(`document.getElementById('fx').value='Nam'`); await A.bam(`document.querySelector('[data-v=ten]')`); await A.doi(`document.querySelector('.to').textContent==='Nam'`, 'admin đổi tên'); await B.mo('index.html?lobby=2d'); await B.doi(`localStorage.lpName==='Nam'`, 'máy người chơi nhận tên mới', 45);
    // thông báo và đóng game
    await mucDen('dat'); await A.bam(`document.querySelector('[data-f=tb]')`); await A.js(`document.getElementById('fx').value='Tối nay 20 giờ có bản mới, mọi người vào thử nhé!'`); await A.bam(`document.querySelector('[data-v=guitb]')`); await A.doi(`/Hiện đến/.test(document.body.innerText)`, 'gửi thông báo');
    await A.bam(`document.querySelector('[data-f="dong:slice"]')`); await A.js(`document.getElementById('fx').value='Đang sửa lỗi, tối mở lại'`); await A.anh('5-dong'); await A.bam(`document.querySelector('[data-v=dong]')`); await A.doi(`!!document.querySelector('[data-v=mo][data-g=slice]')`, 'đóng Slice'); await A.anh('6-cai-dat');
    const cho = nghi(600);
    const soi = fs.readFileSync(path.join(__dirname, 'audit-ui.js'), 'utf8');
    for (const [r, c] of [[360, 640], [390, 844], [412, 915]]) { await A.co(r, c); await nghi(250); for (const m of ['tong', 'nguoi', 'game', 'hopthu', 'gopy', 'xau', 'dat']) { await mucDen(m === 'gopy' || m === 'xau' ? 'hopthu' : m); if (m === 'hopthu' || m === 'gopy') await A.bam(`document.querySelector('[data-v=hop][data-n=${m === 'gopy' ? 'gopy' : 'loi'}]')`); await nghi(120); const s = String(await A.js(`String(${soi.trim().replace(/^\/\*[\s\S]*?\*\/\s*/, '').replace(/;\s*$/, '')})`)); ok(/KHÔNG THẤY LỖI/.test(s) && await A.js(`document.documentElement.scrollWidth<=innerWidth`), 'giao diện ' + r + ' ' + m, s.slice(0, 600)); if (r === 360) await A.anh('360-' + m); } }
    const C = await may(2, `localStorage.lpAdm=localStorage.lpAdm||'${JSON.stringify({ token: phien('99999'), exp: Date.now() + 180 * 864e5 })}'`); await C.mo('quan-tri/index.html'); await C.doi(`/99999/.test(document.body.innerText)&&!document.querySelector('.hang')`, 'người lạ: không vào được, chỉ thấy mã của mình'); await C.anh('12-nguoi-la');
    // phiên cấp hơn 30 ngày trước (còn 149 ngày): máy chủ từ chối, trang đòi đăng nhập lại
    const cuTk = phien('12345', 149), rc = await fetch(API + '/admin', { method: 'POST', headers: { Authorization: 'Bearer ' + cuTk }, body: '{"a":"xem"}' }), jc = await rc.json();
    ok(rc.status === 401 && jc.cu === 1, 'máy chủ: phiên 31 ngày tuổi trả 401', [rc.status, jc]);
    const DOI = `/Đăng nhập bằng tài khoản Google/.test(document.body.innerText)&&document.getElementById('dau').hidden&&!document.querySelector('.hang')`;
    for (const [han, ten] of [[149, 'trang: phiên cũ thì đòi đăng nhập lại'], [180, 'trang: máy chủ trả 401 thì đòi đăng nhập lại']]) {
      await C.js(`localStorage.lpAdm=${JSON.stringify(JSON.stringify({ token: cuTk, exp: Date.now() + han * NGAY }))};window.__giu=1`); await C.mo('quan-tri/index.html'); await C.doi(`!window.__giu&&${DOI}`, ten);
    }
    await C.anh('13-phien-cu');
    await cho; await B.mo('index.html?lobby=2d'); await B.doi(`!!document.querySelector('#cauTin.on')`, 'thông báo hiện ở sảnh'); await nghi(500); await B.anh('7-thong-bao'); await B.mo('sanh3d/index.html'); await nghi(4000); ok(!await B.js(`!!document.getElementById('cauTin')`), 'thông báo chỉ hiện một lần');
    await B.mo('slice/index.html'); await B.doi(`!!document.getElementById('cauDong')`, 'Slice bị chặn lúc mở'); await nghi(800); await B.anh('8-game-dong'); await B.mo('blocks/index.html'); await nghi(2500); ok(!await B.js(`!!document.getElementById('cauDong')`), 'Blocks vẫn mở'); await B.mo('slice/index.html?mo=1'); await nghi(2500); ok(!await B.js(`!!document.getElementById('cauDong')`), 'mở thử (?mo=1) vào được');
    // quà ở Sảnh 3D (sảnh mặc định): bảng Plaza nhúng nhận hộ
    const me = JSON.parse(await B.js(`localStorage.lpMe`)); await fetch(API + '/admin', { method: 'POST', headers: { Authorization: 'Bearer ' + phien('12345') }, body: JSON.stringify({ a: 'qua', c: me.c, g: 7, x: 'Quà ở sảnh 3D' }) }); const v3 = await vang(); await B.mo('sanh3d/index.html');
    await B.doi(`!!document.querySelector('.lkRw')`, 'Sảnh 3D: hiện màn nhận quà', 60); await nghi(1200); await B.anh('9-qua-3d'); ok(await vang() === v3 + 7, 'Sảnh 3D: cộng đúng Vàng', [v3, await vang()]);
    // góp ý, game, nút, ba cỡ màn
    await mucDen('hopthu'); await A.bam(`document.querySelector('[data-v=hop][data-n=gopy]')`); ok(/Slice hay quá <b>!<\/b>/.test(await A.js(`document.body.innerText`)), 'đọc góp ý, thẻ HTML hiện nguyên chữ'); await A.anh('10-gop-y'); await A.bam(`[...document.querySelectorAll('.gy')].find(x=>/Slice hay/.test(x.innerText)).querySelector('[data-v=gopy]')`); await A.doi(`!!document.querySelector('.gap')`, 'góp ý chuyển sang Đã xử lý'); await A.js(`QT.S.xo.xong||document.querySelector('.gap').click()`); await A.doi(`[...document.querySelectorAll('.gy.xong')].some(x=>/Slice hay/.test(x.innerText))`, 'đánh dấu đã xử lý');
    await mucDen('game'); await A.anh('11-game');
  } catch (e) { if (e !== 'xong') ok(false, 'bài thử dừng', e.message); if (!log.includes('Ready')) console.log(log.slice(-1500)); }
  ch.forEach(p => p.kill()); sv.close(); try { execSync('taskkill /T /F /PID ' + w.pid, { stdio: 'ignore' }); } catch (e) { w.kill(); }
  console.log(hong ? 'HỎNG ' + hong : 'ĐẠT'); setTimeout(() => process.exit(hong ? 1 : 0), 400);
})();
