/* LUMA CARD — sự kiện theo ngày lễ, thuần logic (Node, Worker và trình duyệt dùng chung). Kế hoạch: docs/KE-HOACH-SU-KIEN-CARD.md
 * Thêm sự kiện mới = thêm một dòng vào LICH, một bộ hình (img/sk/<kieu>-*.webp) và một kiểu trang trí ở sanh/trang-tri.js.
 * Ngày viết theo giờ Việt Nam, tính cả ngày cuối. Ngày âm lịch ghi sẵn từng năm, không để máy tự đổi.
 * Sổ của người chơi (nằm trong ví, s.sk): {mã: {ng: {ngày: [ván, pot thắng, việc lễ]}, nhan: {mốc: 1}}}
 * Dấu tính từ sổ, không cộng dồn riêng, nên gộp hai máy chỉ cần lấy số lớn hơn của từng ô. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LP_SUKIEN = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var NGAY = 864e5, MUI = 7 * 3600e3, TRA_MUON = 30;           // quà đã đủ dấu mà quên nhận: còn trả trong 30 ngày sau sự kiện
  // hai việc đầu giống nhau ở mọi sự kiện, việc thứ ba (le) hợp dịp lễ. Tổng 100 dấu mỗi ngày
  var VIEC = [{ k: 'hand', n: 10, dau: 40, label: 'Chơi 10 ván' }, { k: 'win', n: 3, dau: 30, label: 'Thắng 3 pot' }];
  var LICH = [
    { id: 'nam-moi-2027', kieu: 'phaohoa', ten: 'Năm mới', tu: '2026-12-31', den: '2027-01-03' },      // chỉ trang trí
    { id: 'tet-2027', kieu: 'tet', ten: 'Tết Nguyên đán', tu: '2027-01-30', den: '2027-02-12', dau: 'bao lì xì',
      le: { k: 'doi', n: 1, dau: 30, label: 'Thắng bằng Đôi trở lên' },
      moc: [[60, 20000], [160, 30000], [280, 50000], [420, 70000], [560, 90000], [700, 110000], [840, 130000]],
      mon: ['felt-tet', 'back-tet', 'chip-tet', 'frame-tet'] }
  ];
  var so = function (x, max) { x = Math.floor(+x); return x > 0 ? Math.min(x, max) : 0; };
  var ngayVN = function (t) { return new Date(t + MUI).toISOString().slice(0, 10); };
  var dau0 = function (d) { return Date.parse(d + 'T00:00:00Z') - MUI; };      // 0 giờ Việt Nam của ngày d
  function lay(id) { return LICH.filter(function (e) { return e.id === id; })[0] || null; }
  function dangMo(e, t) { var d = ngayVN(t); return d >= e.tu && d <= e.den; }
  // sự kiện đang chạy. tat: danh sách mã đang tắt ở trang quản trị, '*' là tắt hết
  function dang(t, tat) { tat = tat || []; return tat.indexOf('*') >= 0 ? null : LICH.filter(function (e) { return dangMo(e, t) && tat.indexOf(e.id) < 0; })[0] || null; }
  var het = function (e) { return dau0(e.den) + NGAY; };       // thời điểm kết thúc
  var soNgay = function (e) { return Math.round((het(e) - dau0(e.tu)) / NGAY); };
  var viec = function (e) { return VIEC.concat(e.le); };
  var soCua = function (s, e) { s.sk = s.sk || {}; var o = s.sk[e.id] = s.sk[e.id] || {}; o.ng = o.ng || {}; o.nhan = o.nhan || {}; return o; };
  var dauNgay = function (e, a) { return viec(e).reduce(function (n, v, i) { return n + ((a && a[i] || 0) >= v.n ? v.dau : 0); }, 0); };
  function dauCua(s, e) { var ng = soCua(s, e).ng; return Object.keys(ng).reduce(function (n, d) { return n + dauNgay(e, ng[d]); }, 0); }

  // ghi một ván: dem = {hand: 1, win: 1, doi: 1}. Trả số dấu vừa được
  function ghi(s, e, t, dem) {
    if (!e || !e.moc || !dangMo(e, t)) return 0;
    var ng = soCua(s, e).ng, d = ngayVN(t), a = ng[d] || [0, 0, 0], cu = dauNgay(e, a);
    ng[d] = viec(e).map(function (v, i) { return Math.min(v.n, (a[i] || 0) + (dem[v.k] || 0)); });
    return dauNgay(e, ng[d]) - cu;
  }
  // mọi thứ cần vẽ
  function xem(s, e, t) {
    var o = soCua(s, e), n = dauCua(s, e), a = o.ng[ngayVN(t)] || [0, 0, 0];
    return { dau: n, max: soNgay(e) * 100, con: Math.max(0, Math.ceil((het(e) - t) / NGAY)),
      viec: viec(e).map(function (v, i) { return { label: v.label, n: v.n, dau: v.dau, prog: Math.min(v.n, a[i] || 0) }; }),
      moc: e.moc.map(function (m, i) { return { i: i, can: m[0], chips: m[1], mon: i === e.moc.length - 1 ? e.mon : [], du: n >= m[0], nhan: !!o.nhan[i] }; }) };
  }
  var cho = function (s, e) { return e.moc ? xem(s, e, 0).moc.filter(function (m) { return m.du && !m.nhan; }) : []; };
  // nhận mọi mốc đã đủ dấu: chỉ đánh dấu và trả {chips, mon, n}; nơi gọi tự cộng vào ví
  function nhan(s, e, t) {
    if (!e || !e.moc || t < dau0(e.tu) || t >= het(e) + TRA_MUON * NGAY) return { chips: 0, mon: [], n: 0 };
    var o = soCua(s, e), ds = cho(s, e), r = { chips: 0, mon: [], n: ds.length };
    ds.forEach(function (m) { o.nhan[m.i] = 1; r.chips += m.chips; r.mon = r.mon.concat(m.mon); }); return r;
  }
  // sự kiện đã xong mà còn quà chưa nhận
  function sot(s, t) { return LICH.filter(function (e) { return e.moc && s.sk && s.sk[e.id] && t >= het(e) && t < het(e) + TRA_MUON * NGAY && cho(s, e).length; }); }
  // gộp sổ từ nơi khác gửi tới: chỉ nhận ngày trong sự kiện và không quá hôm nay, mỗi ô không quá mức của việc
  function gop(s, e, moi, t) {
    if (!e || !e.moc || !moi || typeof moi !== 'object') return; var o = soCua(s, e), nay = ngayVN(t), V = viec(e), ng = moi.ng || {}, nh = moi.nhan || {};
    Object.keys(ng).forEach(function (d) { if (!/^\d{4}-\d\d-\d\d$/.test(d) || d < e.tu || d > e.den || d > nay || dau0(d) !== dau0(d) || !Array.isArray(ng[d])) return; var a = o.ng[d] || [0, 0, 0]; o.ng[d] = V.map(function (v, i) { return Math.max(so(a[i], v.n), so(ng[d][i], v.n)); }); });
    e.moc.forEach(function (_, i) { if (nh[i]) o.nhan[i] = 1; });
  }
  return { LICH: LICH, VIEC: VIEC, lay: lay, dang: dang, ghi: ghi, xem: xem, cho: cho, nhan: nhan, sot: sot, gop: gop, ngayVN: ngayVN, dau0: dau0, het: het, soNgay: soNgay, soCua: soCua };
});
