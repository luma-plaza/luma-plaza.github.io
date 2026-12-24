const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Phần chung của tools/len-thu.js và tools/len-that.js (docs/TRANG-THU.md). Mọi thứ lấy từ một commit, không lấy tệp đang sửa dở trong thư mục. */
const { execFileSync, spawnSync } = require('child_process'), crypto = require('crypto'), fs = require('fs'), os = require('os'), path = require('path');
const GOC = path.join(__dirname, '..'), { anhXa } = require('./dong-goi.js');
const THU = 'https://luma-plaza-thu.haiduy2405.workers.dev', THAT = 'https://luma-plaza.github.io', MC_THU = 'https://luma-poker-thu.haiduy2405.workers.dev', MC_THAT = 'https://luma-poker.haiduy2405.workers.dev';
const git = (...a) => execFileSync('git', a, { cwd: GOC, encoding: 'utf8', maxBuffer: 1 << 28 }).trim();
const dung = m => { throw Object.assign(new Error(m), { dung: true }); };
// không gọi process.exit: Node trên Windows hay báo lỗi thư viện khi còn kết nối mạng đang đóng
const hong = e => { console.error((e.dung ? 'DỪNG: ' : 'HỎNG: ') + e.message); process.exitCode = 1; };
// tệp người chơi tải về; tài liệu, bộ kiểm, công cụ, bản gốc không tính
const laWeb = f => !/^(server|docs|nguon|tools|\.github|\.claude|node_modules)\//.test(f) && !/^(package(-lock)?\.json|\.gitignore)$/.test(f) && !/\.md$/.test(f) && !/(^|\/)selftest[^/]*$/.test(f) && !/^[^/]+\/(tools|docs)\//.test(f);
// mã máy chủ chạy thật: src và lõi luật Card dùng chung
const laMayChu = f => /^server\/(src\/|wrangler\.toml$)/.test(f) || /^((chung|card|poker)\/core)\//.test(f);
function tep(c) { return git('-c', 'core.quotepath=off', 'ls-tree', '-r', c).split('\n').map(l => { const m = l.match(/^\S+ blob (\S+)\t(.*)$/); return m && { h: m[1], f: m[2] }; }).filter(Boolean); }
const dau = ds => crypto.createHash('sha256').update(ds.map(x => x.h + ' ' + x.f).sort().join('\n')).digest('hex').slice(0, 16);
/* Hai kiểu commit. Mã nguồn chia thư mục (world/, card/, chung/): tệp web = bản gộp "goc", f là đường dẫn trên trang, g là chỗ trong kho.
   Kiểu phẳng (trước khi chia, và nhánh master đã dựng sẵn để GitHub Pages đọc): đường dẫn trên trang chính là chỗ trong kho.
   Commit dựng sẵn ghi "Nguon: <commit>" trong lời nhắn: mọi so sánh làm trên mã nguồn đó. */
function thongTin(ref) {
  let c = git('rev-parse', ref + '^{commit}');
  const nguon = (git('log', '-1', '--format=%B', c).match(/^Nguon: ([0-9a-f]{40})$/m) || [])[1]; if (nguon) c = git('rev-parse', nguon + '^{commit}');
  const goc = tep(c), chia = goc.some(x => x.f.startsWith('world/')), h = new Map(goc.map(x => [x.f, x.h]));
  const web = chia ? [...anhXa(goc.map(x => x.f), 'goc')].map(([u, g]) => ({ f: u, g, h: h.get(g) })) : goc.map(x => ({ f: x.f, g: x.f, h: x.h }));
  const doc = f => git('show', c + ':' + (web.find(x => x.f === f) || { g: f }).g), so = (s, re) => (s.match(re) || [])[1] || '';
  return { commit: c, chia, ds: web, web: dau(web.filter(x => laWeb(x.f))), mayChu: dau(goc.filter(x => laMayChu(x.f))), ban: so(doc('sw.js'), /BAN\s*=\s*'(lpz-v\d+)'/), card: so(doc('poker/sw.js'), /BAN\s*=\s*'(lp-v\d+)'/) };
}
/* Commit để đưa lên nhánh master của GitHub: chỉ tệp web, xếp đúng như trên trang, nối tiếp master cũ. Không đụng thư mục đang làm việc. */
function dungCay(t, cha) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'luma-cay-')), env = Object.assign({}, process.env, { GIT_INDEX_FILE: path.join(d, 'index') });
  const g = (a, input) => execFileSync('git', a, { cwd: GOC, env, input, encoding: 'utf8', maxBuffer: 1 << 28 }).trim();
  try {
    g(['update-index', '--add', '--index-info'], t.ds.filter(x => laWeb(x.f)).map(x => '100644 ' + x.h + '\t' + x.f).join('\n') + '\n');
    return g(['commit-tree', g(['write-tree']), '-p', cha], t.ban + ': trang gộp dựng từ mã nguồn\n\nNguon: ' + t.commit + '\n');
  } finally { try { fs.rmSync(d, { recursive: true, force: true }); } catch (e) {} }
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
module.exports = { GOC, THU, THAT, MC_THU, MC_THAT, git, dung, hong, laWeb, laMayChu, dau, thongTin, dungCay, trai, wrangler, nghi, lay, soWeb, soBan };
