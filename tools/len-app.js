#!/usr/bin/env node
/* LÊN HAI TRANG RIÊNG: LUMA World (playlumaworld.pages.dev) và LUMA CARD (playlumacard.pages.dev), mỗi app một địa chỉ. docs/TRANG-THU.md
     node tools/len-app.js [commit]             → trang THỬ: https://thu.playlumaworld.pages.dev và https://thu.playlumacard.pages.dev, máy chủ thử
     node tools/len-app.js --chi card           → chỉ đưa một app (world hoặc card), app kia giữ bản đang có; dùng được cả với --that
     node tools/len-app.js --xem                → chỉ đóng gói và in ra, không đưa lên
     node tools/len-app.js lpz-v400 --that      → kiểm xem lên thật được không, không đưa gì lên
     node tools/len-app.js lpz-v400 --that --len → LÊN THẬT, chỉ chạy khi Sếp vừa nói "lên thật" cho đúng số bản đó
   Lấy mọi thứ từ commit, không lấy tệp đang sửa dở. Trang thử và trang thật là cùng một gói, khác tên trong manifest và hai tệp _headers, ban.json. */
const fs = require('fs'), path = require('path'), L = require('./len-chung.js'), { anhXa } = require('./dong-goi.js');
const a = process.argv.slice(2), THAT = a.includes('--that'), LEN = a.includes('--len'), XEM = a.includes('--xem'), ban = a.find(x => /^lpz-v\d+$/.test(x)), CHI = a.includes('--chi') ? a[a.indexOf('--chi') + 1] : '', ref = a.find((x, i) => !x.startsWith('--') && x !== ban && a[i - 1] !== '--chi') || 'HEAD';
const APP = { world: 'playlumaworld', card: 'playlumacard' }, NHANH_THAT = 'main';
// Kho chung với app kia (nhánh nguon: máy chủ, chung/). LUMA CARD có repo riêng ở origin nên kho chung mang tên plaza; LUMA WORLD vẫn dùng origin
const RIENG = L.git('remote').split(/\s+/).includes('plaza'), KHO = RIENG ? 'plaza' : 'origin';
const dc = (k, that) => 'https://' + (that ? '' : 'thu.') + APP[k] + '.pages.dev';
const docBan = async (k, that) => { try { const r = await L.lay(dc(k, that) + '/ban.json?' + Date.now()); return r.ok ? await r.json() : null; } catch (e) { return null; } };

/* thư mục không có trang .html nào: Cloudflare trả thẳng, không tốn lượt chạy mã */
function loTrinh(ds) {
  const coHtml = new Set(['']), moi = new Set();
  for (const u of ds) if (u.endsWith('.html')) for (let d = path.posix.dirname(u); d !== '.'; d = path.posix.dirname(d)) coHtml.add(d);
  for (const u of ds) { const p = u.split('/'); for (let i = 1; i < p.length; i++) { const d = p.slice(0, i).join('/'); if (!coHtml.has(d)) { moi.add('/' + d + '/*'); break; } } }
  if (moi.size > 99) L.dung('_routes.json quá 100 dòng, gộp bớt thư mục.');
  return { version: 1, include: ['/*'], exclude: [...moi].sort() };
}
/* gói một app ra thư mục w; trả về danh sách tệp để so sau khi lên */
function goi(k, t, x, w, that) {
  for (const z of t.app[k]) { const den = path.join(w, z.f); fs.mkdirSync(path.dirname(den), { recursive: true }); fs.copyFileSync(path.join(x.ra, z.g), den); }
  if (!that) { const p = path.join(w, 'manifest.webmanifest'), m = JSON.parse(fs.readFileSync(p, 'utf8')); m.name = 'THỬ ' + m.name; m.short_name = 'THỬ ' + m.short_name; fs.writeFileSync(p, JSON.stringify(m)); fs.writeFileSync(path.join(w, '_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n'); }
  fs.copyFileSync(path.join(__dirname, 'trang-app/_worker.js'), path.join(w, '_worker.js'));
  fs.writeFileSync(path.join(w, '_routes.json'), JSON.stringify(loTrinh(t.app[k].map(z => z.f))));
  fs.writeFileSync(path.join(w, '404.html'), '<!DOCTYPE html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Không có trang này</title><body style="background:#0b0a12;color:#f3ecdc;font:17px system-ui;text-align:center;padding:30vh 24px"><p>Không có trang này.</p><p><a href="/" style="color:#f0c66a">Về trang chính</a></p>');      // thiếu tệp này thì Pages trả trang chủ cho mọi đường dẫn sai
  fs.writeFileSync(path.join(w, 'ban.json'), JSON.stringify({ ban: t.ban, card: t.card, commit: t.commit, web: t.dau[k], mayChu: t.mayChu, luc: new Date().toISOString() }));
}
function thongTin(r) {
  const t = L.thongTin(r); if (!t.chia) L.dung('commit này chưa chia thư mục world/, card/, chung/.');
  const kho = L.git('-c', 'core.quotepath=off', 'ls-tree', '-r', t.commit).split('\n').map(l => l.match(/^\S+ blob (\S+)\t(.*)$/)).filter(Boolean), h = new Map(kho.map(m => [m[2], m[1]]));
  t.app = {}; t.dau = {}; for (const k in APP) { t.app[k] = [...anhXa([...h.keys()], k)].map(([f, g]) => ({ f, g, h: h.get(g) })).filter(z => L.laWeb(z.f)); t.dau[k] = L.dau(t.app[k]); }
  return t;
}
module.exports = { loTrinh, goi, thongTin, APP, dc };

if (require.main === module) (async () => {
  if (a.includes('--chi') && !APP[CHI]) L.dung('--chi world hoặc --chi card.');
  const t = thongTin(ref), ks = Object.keys(APP).filter(k => !CHI || k === CHI), cu = {}, thu = {};
  for (const k of ks) { thu[k] = await docBan(k, false); cu[k] = THAT ? await docBan(k, true) : thu[k]; }
  console.log(`Bản ${t.ban}, Card ${t.card}, commit ${t.commit.slice(0, 7)} → ` + ks.map(k => `${k}: ${t.app[k].length} tệp, đang là ${cu[k] ? cu[k].ban : 'chưa có'}`).join(' · '));
  if (THAT) {
    if (!ban) L.dung('ghi rõ số bản Sếp đã duyệt, ví dụ: node tools/len-app.js lpz-v400 --that');
    if (t.ban !== ban) L.dung(`commit này là ${t.ban}, không phải ${ban}.`);
    for (const k of ks) {
      if (!thu[k] || thu[k].web !== t.dau[k] || thu[k].mayChu !== t.mayChu) L.dung(`${k} khác bản đang ở trang thử (${thu[k] ? thu[k].ban : 'chưa có'}). Chạy node tools/len-app.js, Sếp thử lại rồi mới lên thật.`);
      if (cu[k]) { if (L.soBan(t.ban) <= L.soBan(cu[k].ban)) L.dung(`số bản chưa lớn hơn ${k} thật (${cu[k].ban}).`); try { L.git('merge-base', '--is-ancestor', cu[k].commit, t.commit); } catch (e) { L.dung(`${k} thật có commit mà bản này chưa có.`); } }
    }
    L.git('fetch', '-q', KHO, 'master'); try { L.git('merge-base', '--is-ancestor', L.thongTin(KHO + '/master').commit, t.commit); } catch (e) { L.dung(KHO + '/master có commit mà bản này chưa có. Gộp vào, lên thử lại.'); }
    if (!LEN) return console.log('Lên thật được. Chỉ kiểm, chưa đưa gì lên; Sếp duyệt rồi thì thêm --len.');
  } else for (const k of ks) if (cu[k] && cu[k].web !== t.dau[k] && cu[k].ban === t.ban) L.dung('nội dung đã đổi mà số bản vẫn là ' + t.ban + '. Chạy python tools/bump.py --build --poker <tệp…>, commit rồi lên lại.');
  const x = L.trai(t.commit);
  try {
    const w = k => path.join(x.d, 'web-' + k); for (const k of ks) goi(k, t, x, w(k), THAT);
    if (XEM) return console.log('Chỉ xem, chưa đưa gì lên.');
    if (ks.some(k => !cu[k] || cu[k].mayChu !== t.mayChu)) {
      console.log('Máy chủ ' + (THAT ? 'thật…' : 'thử…')); const s = L.wrangler(path.join(x.ra, 'server'), 'deploy', ...(THAT ? [] : ['--name', 'luma-poker-thu'])); console.log((s.match(/Version ID: .*/) || ['đã lên'])[0]);
      if ((await L.lay((THAT ? L.MC_THAT : L.MC_THU) + '/cau')).status !== 200) L.dung('máy chủ không trả lời đúng, CHƯA đưa web lên.');
    } else console.log('Máy chủ không đổi.');
    if (THAT) { L.git('push', KHO, t.commit + ':refs/heads/nguon'); if (RIENG) L.git('push', 'origin', t.commit + ':refs/heads/main'); }
    for (const k of ks) {
      console.log(k + '…'); L.wrangler(x.d, 'pages', 'deploy', w(k), '--project-name', APP[k], '--branch', THAT ? NHANH_THAT : 'thu', '--commit-hash', t.commit, '--commit-message', t.ban, '--commit-dirty=true');
      let m = null; for (let i = 0; i < 45 && !(m && m.commit === t.commit); i++) { m = await docBan(k, THAT); if (!(m && m.commit === t.commit)) await L.nghi(4000); }
      if (!m || m.commit !== t.commit) L.dung(`đã đẩy nhưng ${dc(k, THAT)} chưa trả bản mới.`);
      const s = await L.soWeb(dc(k, THAT), t.app[k], THAT ? [] : ['manifest.webmanifest']);
      for (let i = 0; i < 4 && s.lech.length; i++) { await L.nghi(15000); const lai = new Set(s.lech); s.lech = (await L.soWeb(dc(k, THAT), t.app[k].filter(x => lai.has(x.f)), [])).lech; }      // địa chỉ mới đang lan thì vài tệp chưa trả lời: so lại riêng các tệp đó
      if (s.lech.length) { process.exitCode = 1; console.log(`HỎNG: ${k} ${s.lech.length}/${s.n} tệp lệch: ` + s.lech.slice(0, 10).join(', ')); } else console.log(`ĐẠT: ${k} ${s.n} tệp khớp, ${dc(k, THAT)}`);
    }
  } finally { x.xoa(); }
})().catch(L.hong);
