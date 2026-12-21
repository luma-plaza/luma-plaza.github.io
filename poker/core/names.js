/* LUMA POKER — tên hiển thị của bot, bắt chước cách người Việt đặt tên tài khoản game (không dùng tên người nổi tiếng).
 * Tên khớp giới tính và độ tuổi của avatar bot (persona). make(personaId, rng) → chuỗi.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LP_NAMES = factory();
})(this, function () {
  'use strict';
  var HO = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Huỳnh', 'Phan', 'Vũ', 'Võ', 'Đặng', 'Bùi', 'Đỗ', 'Hồ', 'Ngô', 'Dương', 'Lý', 'Trương', 'Đinh', 'Mai', 'Lâm'];
  var NAM = ['Hùng', 'Dũng', 'Tuấn', 'Minh', 'Long', 'Hải', 'Phong', 'Thắng', 'Quân', 'Khoa', 'Bảo', 'Huy', 'Nam', 'Sơn', 'Trung', 'Đức', 'Tài', 'Lộc', 'Phát',
    'Vinh', 'Kiên', 'Toàn', 'Cường', 'Hiếu', 'Tú', 'Duy', 'Khánh', 'Thành', 'Lâm', 'Hưng', 'Tâm', 'Phúc', 'Thịnh', 'Đạt', 'Quang', 'Tiến', 'Hoà', 'Nhân', 'Trí', 'Việt'];
  var NU = ['Linh', 'Trang', 'Thảo', 'Ngọc', 'Hương', 'Lan', 'Mai', 'Vy', 'Nhi', 'Hà', 'Thu', 'Hằng', 'Yến', 'Quỳnh', 'Châu', 'My', 'Như', 'Uyên', 'Ánh', 'Phương',
    'Hạnh', 'Dung', 'Loan', 'Tuyết', 'Oanh', 'Giang', 'Thủy', 'Hoa', 'Diễm', 'Trâm'];
  var NOI = ['Sài Gòn', 'Hà Nội', 'Đà Nẵng', 'Cần Thơ', 'Bình Dương', 'Hải Phòng', 'Nha Trang', 'Vũng Tàu', 'Biên Hòa', 'Huế', 'Q7', 'Thủ Đức', 'Gò Vấp',
    'Long An', 'Đồng Nai', 'Bắc Ninh', 'Nghệ An', 'Thanh Hóa', 'Quảng Ninh', 'Đà Lạt', 'Tây Ninh', 'Bến Tre', 'Q1', 'Hà Đông'];
  var BIET_NAM = ['Gà', 'Béo', 'Tồ', 'Còi', 'Đen', 'Bự', 'Lì', 'Ken', 'Bin', 'Bo', 'Tí', 'Su', 'Cu', 'Mập', 'Ròm', 'Bờm'];
  var BIET_NU = ['Bé', 'Mèo', 'Thỏ', 'Xù', 'Na', 'Bông', 'Su', 'Kem', 'Mít', 'Bơ', 'Sữa', 'Cún'];
  var TA = ['king', 'boss', 'lucky', 'ace', 'pro', 'vip', 'master', 'shark', 'tiger', 'dragon', 'ghost', 'joker', 'zero', 'max', 'rich', 'bigboy', 'allin', 'royal'];
  var TA_NU = ['princess', 'queen', 'baby', 'angel', 'cutie', 'honey', 'lucky', 'bunny', 'sweet', 'kitty', 'rose', 'lady'];
  // giới tính, năm sinh (khoảng) theo avatar
  var P = { hung: ['m', 1955, 1964], ba: ['m', 1950, 1958], khang: ['m', 1968, 1975], phu: ['m', 1983, 1988], long: ['m', 1978, 1984],
    tuan: ['m', 1992, 1998], bin: ['m', 2002, 2006], vy: ['f', 1999, 2004], linh: ['f', 1993, 1998], mai: ['f', 1977, 1983],
    p1: ['m', 1996, 2003], p2: ['f', 1993, 1999], p3: ['m', 1966, 1974], p4: ['f', 1980, 1987] };

  function bo(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D'); }
  function pick(a, r) { return a[Math.floor(r() * a.length)]; }
  function make(id, rng) {
    var r = rng || Math.random, p = P[id] || ['m', 1985, 1995], f = p[0] === 'f';
    var y = p[1] + Math.floor(r() * (p[2] - p[1] + 1)), yy = String(y).slice(2), ten = pick(f ? NU : NAM, r), ho = pick(HO, r);
    var dec = y >= 2000 ? '2k' + (y % 10) : String(y).charAt(2) + 'x', t = bo(ten).toLowerCase(), h = bo(ho).toLowerCase();
    var old = y < 1972, young = y >= 1993;
    var mau = [
      function () { return ho + ' ' + ten; },
      function () { return ten + ' ' + pick(NOI, r); },
      function () { return t + '.' + dec; },
      function () { return t + yy; },
      function () { return t + '_' + h; },
      function () { return ten + ' ' + pick(f ? BIET_NU : BIET_NAM, r); },
      function () { return pick(f ? TA_NU : TA, r) + '_' + t; },
      function () { return pick(f ? TA_NU : TA, r) + t + yy; },
      function () { return 'Player' + (10000 + Math.floor(r() * 89999)); }
    ];
    if (old) mau.push(function () { return (f ? 'Cô ' : pick(['Chú ', 'Bác ', 'Ông '], r)) + ten + ' ' + pick(NOI, r); },
      function () { return ho + (f ? ' Thị ' : ' Văn ') + ten; }, function () { return ho + (f ? ' Thị ' : ' Văn ') + ten; });
    else if (!young) mau.push(function () { return (f ? 'Chị ' : 'Anh ') + ten + ' ' + pick(NOI, r); }, function () { return (f ? 'Chị ' : 'Anh ') + pick(f ? BIET_NU : BIET_NAM, r); },
      function () { return ten + ' ' + yy; });
    else mau.push(function () { return (f ? pick(['Bé ', 'Em ', ''], r) : '') + ten + ' ' + dec; }, function () { return t + '.' + h + '.' + yy; },
      function () { return pick(f ? BIET_NU : BIET_NAM, r) + ' ' + ten + ' ' + dec; }, function () { return t.toUpperCase() + ' ' + pick(['VN', 'SG', 'HN', 'PRO', 'TV'], r); });
    var s = pick(mau, r)(), k = 0;
    while (s.length > 16 && k++ < 8) s = pick(mau, r)();
    if (r() < .12 && !/^Player/.test(s)) s = s.charAt(0).toUpperCase() + s.slice(1);
    return s.length > 16 ? ho + ' ' + ten : s;
  }
  return { make: make, PERSONA_INFO: P };
});
