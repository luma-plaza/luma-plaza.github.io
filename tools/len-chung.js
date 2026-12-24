const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Phần chung của tools/len-thu.js và tools/len-that.js (docs/TRANG-THU.md). Mọi thứ lấy từ một commit, không lấy tệp đang sửa dở trong thư mục. */
const { execFileSync, spawnSync } = require('child_process'), crypto = require('crypto'), fs = require('fs'), os = require('os'), path = require('path');
const GOC = path.join(__dirname, '..');
const THU = 'https://luma-plaza-thu.haiduy2405.workers.dev', THAT = 'https://luma-plaza.github.io', MC_THU = 'https://luma-poker-thu.haiduy2405.workers.dev', MC_THAT = 'https://luma-poker.haiduy2405.workers.dev';
const git = (...a) => execFileSync('git', a, { cwd: GOC, encoding: 'utf8', maxBuffer: 1 << 28 }).trim();
const dung = m => { throw Object.assign(new Error(m), { dung: true }); };
// không gọi process.exit: Node trên Windows hay báo lỗi thư viện khi còn kết nối mạng đang đóng
const hong = e => { console.error((e.dung ? 'DỪNG: ' : 'HỎNG: ') + e.message); process.exitCode = 1; };
// tệp người chơi tải về; tài liệu, bộ kiểm, công cụ, bản gốc không tính
const laWeb = f => !/^(server|docs|nguon|tools|\.github|\.claude|node_modules)\//.test(f) && !/^(package(-lock)?\.json|\.gitignore)$/.test(f) && !/\.md$/.test(f) && !/(^|\/)selftest[^/]*$/.test(f) && !/^[^/]+\/(tools|docs)\//.test(f);
// mã máy chủ chạy thật: src và lõi luật Card dùng chung
const laMayChu = f => /^server\/(src\/|wrangler\.toml$)/.test(f) || /^poker\/core\//.test(f);
function tep(c) { return git('-c', 'core.quotepath=off', 'ls-tree', '-r', c).split('\n').map(l => { const m = l.match(/^\S+ blob (\S+)\t(.*)$/); return m && { h: m[1], f: m[2] }; }).filter(Boolean); }
const dau = ds => crypto.createHash('sha256').update(ds.map(x => x.h + ' ' + x.f).sort().join('\n')).digest('hex').slice(0, 16);
function thongTin(ref) {
  const c = git('rev-parse', ref + '^{commit}'), ds = tep(c), doc = f => git('show', c + ':' + f), so = (s, re) => (s.match(re) || [])[1] || '';
  return { commit: c, ds, web: dau(ds.filter(x => laWeb(x.f))), mayChu: dau(ds.filter(x => laMayChu(x.f))), ban: so(doc('sw.js'), /BAN\s*=\s*'(lpz-v\d+)'/), card: so(doc('poker/sw.js'), /BAN\s*=\s*'(lp-v\d+)'/) };
}
// trải commit ra thư mục tạm (đúng byte trong git, không đổi xuống dòng)
function trai(c) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'luma-len-')), tar = path.join(d, 'x.tar'), ra = path.join(d, 'ma'); fs.mkdirSync(ra);
  git('-c', 'core.autocrlf=false', 'archive', '--format=tar', '-o', tar, c); execFileSync('tar', ['-xf', 'x.tar', '-C', 'ma'], { cwd: d }); fs.unlinkSync(tar);
  return { d, ra, xoa: () => { try { fs.rmSync(d, { recursive: true, force: true }); } catch (e) {} } };
}
function wrangler(cwd, ...a) {
  const w = DUONG.join('server/node_modules/wrangler/bin/wrangler.js'); if (!fs.existsSync(w)) dung('chưa có wrangler: chạy npm --prefix server ci');
  const r = spawnSync(process.execPath, [w, ...a], { cwd, encoding: 'utf8', maxBuffer: 1 << 26 }), s = (r.stdout || '') + (r.stderr || '');
  if (r.status) { console.error(s.slice(-3000)); throw new Error('wrangler ' + a[0] + ' hỏng'); } return s;
}
const nghi = ms => new Promise(r => setTimeout(r, ms));
const lay = u => fetch(u, { cache: 'no-store', headers: { 'cache-control': 'no-cache' }, signal: AbortSignal.timeout(20000) });
const blob = b => crypto.createHash('sha1').update('blob ' + b.length + '\0').update(b).digest('hex');
// so từng tệp trên web với git, 12 tệp một lượt; trả về danh sách lệch
async function soWeb(goc, ds, bo = []) {
  const hang = ds.filter(x => laWeb(x.f) && !bo.includes(x.f)), lech = [], n = hang.length;
  await Promise.all(Array.from({ length: 12 }, async () => { for (let x; (x = hang.shift());) { let ok = false; for (let i = 0; i < 3 && !ok; i++) { try { const r = await lay(goc + '/' + x.f.split('/').map(encodeURIComponent).join('/') + '?so=' + x.h.slice(0, 8)); ok = r.ok && blob(Buffer.from(await r.arrayBuffer())) === x.h; } catch (e) {} if (!ok) await nghi(700); } if (!ok) lech.push(x.f); } }));
  return { n, lech };
}
const soBan = b => +String(b).replace(/\D/g, '') || 0;
module.exports = { GOC, THU, THAT, MC_THU, MC_THAT, git, dung, hong, laWeb, laMayChu, thongTin, trai, wrangler, nghi, lay, soWeb, soBan };
