/* Một kho mã, nhiều trang: mỗi trang = thư mục riêng chồng lên chung/ (docs/KE-HOACH-CHIA-THU-MUC.md).
     world : world/ rồi chung/          → playlumaworld
     card  : card/  rồi chung/          → playlumacard
     goc   : World ở gốc, Card ở /poker/ → địa chỉ đang chạy (luma-plaza.github.io) và trang thử
   Máy chủ thử, công cụ đóng gói và bài kiểm đều hỏi tệp ở đây, đừng tự ghép đường dẫn. */
const fs = require('fs'), path = require('path');
const GOC = path.join(__dirname, '..');
const KIEU = ['goc', 'world', 'card', 'cu'];          // cu: trang báo địa chỉ mới, đặt ở địa chỉ cũ sau khi chuyển
const O_GOC = /^(tools|docs|server)(\/|$)|^(selftest\.js|package\.json|package-lock\.json|CLAUDE\.md|TRANG-THAI\.md)$/;   // tệp của kho, không thuộc trang nào
const KHONG_DUA = /^card\/(tools|docs)\/|^card\/(README\.md|selftest(-rank)?\.js)$/;                                        // có trong kho, không đưa lên trang

/* đường dẫn trên trang ('poker/img/a.webp') → các chỗ có thể nằm trong kho, theo thứ tự ưu tiên */
function lop(u, kieu) {
  if (!KIEU.includes(kieu)) throw new Error('kiểu trang lạ: ' + kieu);
  if (O_GOC.test(u)) return [u];
  if (kieu === 'goc') { const m = u.match(/^poker(\/|$)(.*)$/); return m ? ['card/' + m[2], 'chung/' + m[2]] : ['world/' + u, 'chung/' + u]; }
  return [kieu + '/' + u, 'chung/' + u];
}
/* tệp thật trên đĩa ứng với một đường dẫn trên trang; không có thì trả chỗ ưu tiên nhất (để báo thiếu) */
function tep(u, kieu = 'goc') {
  const ds = lop(u.replace(/\\/g, '/').replace(/^\/+/, ''), kieu).map(x => path.join(GOC, x));
  return ds.find(fs.existsSync) || ds[0];
}
/* chiều ngược lại: tệp trong kho → đường dẫn trên trang (null nếu trang đó không có tệp này) */
function trang(f, kieu = 'goc') {
  if (KHONG_DUA.test(f)) return null;
  if (f === 'tools/mau-quan-tri.js' && kieu !== 'card') return f;                                  // dữ liệu mẫu của trang quản trị (quan-tri/?mau=…)
  const m = f.match(/^(world|card|chung|cu)\/(.*)$/);
  if (!m || (m[1] === 'cu' && kieu !== 'cu')) return null;
  const [, thu, r] = m;
  if (kieu === 'goc') return thu === 'card' ? 'poker/' + r : r;
  if (kieu === 'cu') return thu === 'cu' || f === 'chung/kit/chuyen-nha.js' ? r : null;
  return thu === kieu || thu === 'chung' ? r : null;
}
/* như path.join(GOC, …) trên bản gộp: join('poker/img', 'a.webp') → card/img hoặc chung/img */
const join = (...p) => { const u = path.posix.join(...p.map(x => String(x).replace(/\\/g, '/'))); return tep(u === '.' ? '' : u); };
module.exports = { GOC, KIEU, lop, tep, join, trang };
