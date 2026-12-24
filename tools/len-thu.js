#!/usr/bin/env node
/* LÊN THỬ: đưa một commit lên trang thử https://luma-plaza-thu.haiduy2405.workers.dev và máy chủ thử (dữ liệu riêng). Người chơi thật không thấy gì.
   Chạy: node tools/len-thu.js [commit]      (mặc định HEAD) · --xem: chỉ kiểm, không đưa lên. Quy trình: docs/TRANG-THU.md */
const fs = require('fs'), path = require('path'), L = require('./len-chung.js');
const a = process.argv.slice(2), XEM = a.includes('--xem'), ref = a.find(x => !x.startsWith('--')) || 'HEAD';
(async () => {
  const t = L.thongTin(ref); let cu = null; try { const r = await L.lay(L.THU + '/ban-thu.json'); if (r.ok) cu = await r.json(); } catch (e) {}
  console.log(`Bản ${t.ban}, Card ${t.card}, commit ${t.commit.slice(0, 7)}` + (cu ? ` · trang thử đang là ${cu.ban}, Card ${cu.card}, commit ${cu.commit.slice(0, 7)}` : ' · trang thử chưa có bản nào'));
  if (cu && cu.web !== t.web && cu.ban === t.ban) L.dung('nội dung đã đổi mà số bản vẫn là ' + t.ban + ', máy đã mở trang thử sẽ giữ ảnh và tiếng cũ. Chạy python tools/bump.py --build --poker <tệp…>, commit rồi lên lại.');
  if (XEM) return console.log('Chỉ xem, chưa đưa gì lên.');
  const x = L.trai(t.commit);
  try {
    if (!cu || cu.mayChu !== t.mayChu) { console.log('Máy chủ thử…'); L.wrangler(path.join(x.ra, 'server'), 'deploy', '--name', 'luma-poker-thu'); } else console.log('Máy chủ thử không đổi.');
    const w = path.join(x.d, 'web'), ds = t.ds.filter(z => L.laWeb(z.f));
    for (const z of ds) { const den = path.join(w, z.f); fs.mkdirSync(path.dirname(den), { recursive: true }); fs.copyFileSync(path.join(x.ra, z.f), den); }
    // tên khi cài ra màn hình chính; ngoài hai tệp này mọi tệp giống hệt bản sẽ lên trang thật
    for (const f of ['manifest.webmanifest', 'poker/manifest.webmanifest']) { const p = path.join(w, f), m = JSON.parse(fs.readFileSync(p, 'utf8')); m.name = 'THỬ ' + m.name; m.short_name = 'THỬ ' + (m.short_name || ''); fs.writeFileSync(p, JSON.stringify(m)); }
    fs.writeFileSync(path.join(w, '_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n  Access-Control-Allow-Origin: *\n');
    fs.writeFileSync(path.join(w, 'ban-thu.json'), JSON.stringify({ ban: t.ban, card: t.card, commit: t.commit, web: t.web, mayChu: t.mayChu, luc: new Date().toISOString() }));
    fs.copyFileSync(path.join(__dirname, 'trang-thu/worker.js'), path.join(x.d, 'worker.js'));
    fs.writeFileSync(path.join(x.d, 'wrangler.json'), JSON.stringify({ name: 'luma-plaza-thu', main: 'worker.js', compatibility_date: '2026-12-01', workers_dev: true, preview_urls: false, assets: { directory: 'web', binding: 'ASSETS', html_handling: 'none', not_found_handling: 'none' } }));
    console.log('Web thử, ' + ds.length + ' tệp…'); L.wrangler(x.d, 'deploy', '-c', 'wrangler.json');
    let moi = null; for (let i = 0; i < 20 && !(moi && moi.commit === t.commit); i++) { try { moi = await (await L.lay(L.THU + '/ban-thu.json?' + Date.now())).json(); } catch (e) {} if (!(moi && moi.commit === t.commit)) await L.nghi(2000); }
    if (!moi || moi.commit !== t.commit) L.dung('đã đẩy nhưng trang thử chưa trả bản mới, mở lại sau một phút rồi chạy lại lệnh này.');
    const s = await L.soWeb(L.THU, t.ds, ['manifest.webmanifest', 'poker/manifest.webmanifest']), mc = await L.lay(L.MC_THU + '/cau').then(r => r.status, () => 0);
    if (s.lech.length) { process.exitCode = 1; console.log('HỎNG: ' + s.lech.length + '/' + s.n + ' tệp lệch: ' + s.lech.slice(0, 10).join(', ')); }
    else if (mc !== 200) { process.exitCode = 1; console.log('HỎNG: máy chủ thử trả lời ' + mc); }
    else console.log(`ĐẠT: ${s.n} tệp trên trang thử khớp, máy chủ thử trả lời. Mời Sếp thử ${t.ban}: ${L.THU}`);
  } finally { x.xoa(); }
})().catch(e => { console.error('HỎNG:', e.message); process.exit(1); });
