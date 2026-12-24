// Test bộ lọc từ (loc-tu.js). node test-loc-tu.mjs
import { loc, ban, tenSach } from './src/loc-tu.js';
const res = []; let bad = 0; const ok = (c, n, x) => { res.push((c ? 'ok   ' : 'FAIL ') + n + (!c && x !== undefined ? '  ' + JSON.stringify(x) : '')); if (!c) bad++; };
for (const x of ['địt mẹ mày', 'Đ.M thua rồi', 'vcllll', 'v.c.l', 'f u c k you', 'F*U*C*K', 'fuuuck', 'fu\u200bck', 'mothers fucking', 'đồ con điếm', 'dit me may', 'lồnnn', 'đ\u1ecb\u0074', 'shits', 'địt'.normalize('NFD')]) ok(ban(x), 'bắt: ' + JSON.stringify(x), loc(x));
for (const x of ['Các bạn ơi', 'cac ban oi', 'buổi tối nay', 'buoi toi', 'to lớn quá', 'lon bia', 'Lồng đèn', 'đụng trúng rồi', 'đúng rồi', 'địch tới', 'chích thuốc', 'dm mình nhé', 'du lịch', 'Essex', 'Dickens', 'grape', 'shiitake', 'cocktail', 'class', 'đi đâu đó', 'đĩa nhạc', 'cặp đôi', 'vl', 'Bluff à?', 'Chúc may mắn!', 'L:12', '👨‍👩‍👧 vui quá', 'a.b.c', 'https://luma-plaza.github.io/?open=friends', 'Rủ bạn chơi LUMA BLOCKS', 'sáu giờ', 'S e o u l', 'du mau', 'không cần đi'])
  ok(loc(x) === x, 'để yên: ' + JSON.stringify(x), loc(x));
ok(loc('thua rồi đm, ván nữa') === 'thua rồi ***, ván nữa', 'chỉ thay đúng từ, giữ phần còn lại', loc('thua rồi đm, ván nữa'));
ok(loc('dòng 1\nvcl\ndòng 3') === 'dòng 1\n***\ndòng 3', 'giữ xuống dòng', loc('dòng 1\nvcl\ndòng 3'));
ok(tenSach('Bé Lồn', 'Khách') === 'Khách' && tenSach('Bé Na', 'Khách') === 'Bé Na', 'tên có từ tục thì thay cả tên');
ok(loc(null) === '' && loc(undefined) === '' && loc(12) === '12', 'giá trị lạ không làm hỏng');
{ const t = Date.now(); for (let i = 0; i < 200; i++) loc('d'.repeat(250) + ' f'.repeat(125)); ok(Date.now() - t < 1500, 'chuỗi xấu dài 500 chữ không làm chậm', Date.now() - t); }
console.log(res.join('\n')); console.log(bad ? `\n${bad} LỖI` : `\nĐẠT ${res.length}/${res.length}`); process.exit(bad ? 1 : 0);
