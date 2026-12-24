#!/usr/bin/env node
/* Gom một trang thành thư mục tự đứng để đưa lên mạng: node tools/dong-goi.js <goc|world|card> <thư-mục-mới>
   Chỉ lấy tệp git đang theo dõi (không bao giờ kèm tệp bí mật trên máy). Thư mục đích phải chưa có hoặc đang trống. */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), D = require('./duong.js');

/* danh sách tệp trong kho → Map đường dẫn trên trang → tệp trong kho; thư mục riêng thắng chung/ */
function anhXa(tep, kieu) {
  const ra = new Map();
  for (const f of tep) { const u = D.trang(f, kieu); if (u !== null && (!ra.has(u) || ra.get(u).startsWith('chung/'))) ra.set(u, f); }
  // Card ở /poker/ tìm tệp của nó trước (poker/core, poker/img, poker/fonts) như trên trang riêng: bản gộp cần thêm một chỗ cho phần chung (kit thì Card gọi ../kit)
  if (kieu === 'goc') for (const f of tep) { const m = f.match(/^chung\/((?!kit\/).*)$/); if (m && !ra.has('poker/' + m[1])) ra.set('poker/' + m[1], f); }
  return ra;
}
function danhSach(kieu) {
  return anhXa(execFileSync('git', ['-c', 'core.quotepath=off', 'ls-files'], { cwd: D.GOC, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter(Boolean), kieu);
}
module.exports = { anhXa, danhSach };

if (require.main === module) {
  const [kieu, den] = process.argv.slice(2);
  if (!D.KIEU.includes(kieu) || !den) { console.log('Dùng: node tools/dong-goi.js <goc|world|card> <thư-mục-mới>'); process.exit(1); }
  if (fs.existsSync(den) && fs.readdirSync(den).length) { console.log('Thư mục đích đang có tệp, chọn thư mục khác: ' + den); process.exit(1); }
  const ds = danhSach(kieu);
  for (const [u, f] of ds) { const d = path.join(den, u); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.copyFileSync(path.join(D.GOC, f), d); }
  console.log(`ĐẠT: ${ds.size} tệp của trang ${kieu} ở ${den}`);
}
