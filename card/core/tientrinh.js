/* LUMA CARD — tiến trình dài hơi, thuần logic (chạy được trong Node): việc tuần, rương ngày và rương tuần, thành tích mở rộng, cấp.
 * Thay phần nhiệm vụ và cấp mà Card từng mượn của Plaza (kit/quests.js). Thưởng chỉ có Chip; danh hiệu và thẻ tên mở bằng thành tích.
 * s = ví (core/economy.js). Tính thẳng từ s.stats nên những gì đã chơi trước đây cũng được tính.
 *   s.tuan {w: tuần, base: ảnh chụp stats đầu tuần, nhan: {id:1}, ruong: 1, no: chip tuần trước xong mà chưa nhận}
 *   s.daily.ruong: đã mở rương ngày · s.tt {id:1}: thành tích đã nhận · s.cap: đã nhận quà tới cấp mấy
 * ngoai = số liệu nằm ngoài ví: {hoc: đã xong 4 bài học, ban: số bạn nhiều nhất, bac: rank cao nhất (1 là nhất)} */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../../chung/core/economy.js'));
  else root.LP_TIENTRINH = factory(root.LP_ECO);
})(typeof self !== 'undefined' ? self : this, function (ECO) {
  'use strict';
  var RUONG_NGAY = ECO.DAILY_CHEST, RUONG_TUAN = 60000;
  // mỗi tuần 4 việc, mỗi nhóm một việc xoay theo tuần
  var TUAN = [
    [{ id: 'w-nv', k: 'dq', n: 10, label: 'Nhận thưởng 10 nhiệm vụ ngày', chips: 40000 }],
    [{ id: 'w-h100', k: 'hand', n: 100, label: 'Chơi 100 ván', chips: 30000 }, { id: 'w-w25', k: 'win', n: 25, label: 'Thắng 25 pot', chips: 30000 }],
    [{ id: 'w-sng', k: 'sng', n: 4, label: 'Chơi xong 4 Sit & Go', chips: 30000 }, { id: 'w-top', k: 'sngTop', n: 2, label: 'Vào top nhận thưởng 2 Sit & Go', chips: 35000 }],
    [{ id: 'w-sd', k: 'sd', n: 10, label: 'Thắng 10 ván khi lật bài', chips: 30000 }, { id: 'w-ai', k: 'coach', n: 5, label: 'Xem lại 5 ván cùng AI Tool', chips: 30000 }, { id: 'w-all', k: 'allin', n: 4, label: 'Thắng 4 ván có all-in', chips: 30000 }]];
  // mo: món mở ra khi ĐẠT (không cần bấm nhận). SIDE của economy.js vẫn tính như cũ, MO_SIDE chỉ thêm món cho chúng
  var MO_SIDE = { 'a-bluff': 'title-bluff', 'a-sng10': 'title-champ', 'win-quads': 'frame-quads' };
  var THEM = [
    { id: 't-hoc', k: '+hoc', n: 1, label: 'Hoàn thành 4 bài học trên bàn', chips: 20000 },
    { id: 't-ngay7', k: '+ngay', n: 7, label: 'Vào chơi 7 ngày', chips: 20000 },
    { id: 't-ngay21', k: '+ngay', n: 21, label: 'Vào chơi 21 ngày', chips: 60000, mo: 'title-regular' },
    { id: 't-win100', k: 'win', n: 100, label: 'Thắng 100 pot', chips: 40000 },
    { id: 't-sd50', k: 'sd', n: 50, label: 'Thắng 50 ván khi lật bài', chips: 40000 },
    { id: 't-all20', k: 'allin', n: 20, label: 'Thắng 20 ván có all-in', chips: 40000 },
    { id: 't-thung20', k: 'cat5', n: 20, label: 'Thắng 20 ván bằng Thùng trở lên', chips: 60000 },
    { id: 't-top10', k: 'sngTop', n: 10, label: 'Vào top nhận thưởng 10 Sit & Go', chips: 60000 },
    { id: 't-ai30', k: 'coach', n: 30, label: 'Xem lại 30 ván cùng AI Tool', chips: 40000 },
    { id: 't-nem50', k: 'throw', n: 50, label: 'Ném đồ 50 lần', chips: 25000 },
    { id: 't-h5000', k: 'hand', n: 5000, label: 'Chơi 5.000 ván', chips: 300000 },
    { id: 't-ban1', k: '+ban', n: 1, label: 'Kết bạn với một người', chips: 10000 },
    { id: 't-ban5', k: '+ban', n: 5, label: 'Có 5 người bạn', chips: 40000, mo: 'title-host' },
    { id: 't-rk16', k: '+bac', n: 4, label: 'Lên rank 16, bậc Bạc', chips: 30000 },
    { id: 't-rk12', k: '+bac', n: 8, label: 'Lên rank 12, bậc Vàng', chips: 60000 },
    { id: 't-rk8', k: '+bac', n: 12, label: 'Lên rank 8, bậc Bạch kim', chips: 100000 },
    { id: 't-rk4', k: '+bac', n: 16, label: 'Lên rank 4, bậc Kim cương', chips: 200000, mo: 'card-a-diamond' },
    { id: 't-rk1', k: '+bac', n: 19, label: 'Lên rank 1', chips: 500000, mo: 'title-top' }];
  var so = function (x) { x = Math.floor(+x); return x > 0 ? x : 0; };
  function lay(s, k, ngoai) {
    if (k.charAt(0) !== '+') return so(s.stats[k]);
    if (k === '+ngay') return Math.max(so(s.days), so(s.login && s.login.streak));
    if (k === '+bac') return ngoai && ngoai.bac >= 1 && ngoai.bac <= 20 ? 20 - ngoai.bac : 0;
    return so(ngoai && ngoai[k.slice(1)]);
  }
  // ---- tuần ---- tuan: 'YYYY-MM-DD' của thứ Hai (LP_RANK.week)
  function viecTuan(tuan) { var i = Math.floor((Date.parse(tuan + 'T00:00:00Z') / 864e5 + 3) / 7) || 0; return TUAN.map(function (p) { return p[i % p.length]; }); }
  function hangTuan(s, t) {
    return viecTuan(t.w).map(function (q) { return { kind: 'tuan', ev: q.k, id: q.id, label: q.label, n: q.n, chips: q.chips, prog: Math.min(q.n, Math.max(0, so(s.stats[q.k]) - so(t.base[q.k]))), claimed: !!t.nhan[q.id] }; });
  }
  var du = function (x) { return x.claimed || x.prog >= x.n; };
  function ruongTuan(t, ds) { var c = ds.filter(du).length; return { kind: 'rt', id: 'rt', label: 'Rương tuần: xong cả 4 việc', n: ds.length, prog: c, chips: RUONG_TUAN, claimed: !!t.ruong }; }
  function moTuan(s, tuan) {
    var t = s.tuan;
    if (t && t.w === tuan) return t;
    var no = 0;
    if (t && t.w) { var ds = hangTuan(s, t); no = so(t.no); ds.concat(ruongTuan(t, ds)).forEach(function (x) { if (!x.claimed && x.prog >= x.n) no += x.chips; }); }
    return s.tuan = { w: tuan, base: Object.assign({}, s.stats), nhan: {}, ruong: 0, no: no };
  }
  // ---- cấp ---- 1 ván 1 điểm, mỗi ngày vào chơi 5 điểm; cấp L cần 5 × (L − 1)² điểm (cùng công thức cấp của LUMA World)
  function capCua(s) {
    var p = so(s.stats.hand) + 5 * lay(s, '+ngay'), lv = Math.floor(Math.sqrt(p / 5)) + 1, a = 5 * (lv - 1) * (lv - 1), b = 5 * lv * lv;
    return { lv: lv, left: b - p, pct: Math.round(100 * (p - a) / (b - a)) };
  }
  var quaCap = function (L) { return Math.min(60000, 4000 + 1000 * L); };
  function capCho(s) { var lv = capCua(s).lv, n = 0; for (var L = Math.max(1, so(s.cap)) + 1; L <= lv; L++) n += quaCap(L); return n; }

  /* mọi thứ cần vẽ: {cap, main[], buoc, daily[], ngay (rương), tuan[], rtuan, no, tich[]}. Hàng: {kind, id, label, n, prog, chips, claimed, mo?} */
  function xem(s, homNay, tuan, ngoai) {
    var q = ECO.quests(s, homNay), gan = function (k) { return function (x) { var o = Object.assign({ kind: k }, x); if (k === 'side' && MO_SIDE[x.id]) o.mo = MO_SIDE[x.id]; return o; }; };
    var daily = q.daily.map(gan('daily')), t = moTuan(s, tuan), wk = hangTuan(s, t), c = capCua(s);
    return {
      cap: Object.assign({ kind: 'cap', id: 'cap', label: 'Quà lên cấp', n: 1, prog: capCho(s) ? 1 : 0, chips: capCho(s), claimed: false }, c),
      main: q.main ? [gan('main')(q.main)] : [], buoc: q.main, daily: daily,
      ngay: { kind: 'rn', id: 'rn', label: 'Rương ngày: xong cả 3 việc', n: daily.length, prog: daily.filter(du).length, chips: RUONG_NGAY, claimed: !!s.daily.ruong },
      tuan: wk, rtuan: ruongTuan(t, wk), noNgay: s.daily.no ? { kind: 'nn', id: 'nn', label: 'Thưởng hôm trước chưa nhận', n: 1, prog: 1, chips: s.daily.no, claimed: false } : null, no: t.no ? { kind: 'no', id: 'no', label: 'Thưởng tuần trước chưa nhận', n: 1, prog: 1, chips: t.no, claimed: false } : null,
      tich: q.side.map(gan('side')).concat(THEM.map(function (x) { return { kind: 'tich', ev: x.k, id: x.id, label: x.label, n: x.n, prog: Math.min(x.n, lay(s, x.k, ngoai)), chips: x.chips, mo: x.mo, claimed: !!(s.tt && s.tt[x.id]) }; }))
    };
  }
  function phang(v) { return v.main.concat(v.daily, v.ngay, v.noNgay || [], v.no || [], v.tuan, v.rtuan, v.cap, v.tich); }
  // nhận thưởng, trả số Chip (0: chưa đủ hoặc đã nhận)
  function nhan(s, homNay, tuan, kind, id, ngoai) {
    if (kind === 'daily' || kind === 'main' || kind === 'side') { var r = ECO.claim(s, homNay, kind, id); if (r && kind === 'daily') s.stats.dq = so(s.stats.dq) + 1; return r ? r.chips : 0; }
    var x = phang(xem(s, homNay, tuan, ngoai)).filter(function (y) { return y.kind === kind && y.id === id; })[0];
    if (!x || x.claimed || x.prog < x.n || !(x.chips > 0)) return 0;
    if (kind === 'tuan') s.tuan.nhan[id] = 1; else if (kind === 'rt') s.tuan.ruong = 1; else if (kind === 'rn') s.daily.ruong = 1; else if (kind === 'no') s.tuan.no = 0; else if (kind === 'nn') delete s.daily.no;
    else if (kind === 'cap') s.cap = x.lv; else if (kind === 'tich') (s.tt = s.tt || {})[id] = 1; else return 0;
    ECO.addChips(s, x.chips); return x.chips;
  }
  // món mở bằng thành tích đã đạt mà chưa có trong ví: trao luôn, trả danh sách mã
  function traoMon(s, homNay, tuan, ngoai) {
    return xem(s, homNay, tuan, ngoai).tich.filter(function (x) { return x.mo && du(x) && !s.owned[x.mo]; }).map(function (x) { s.owned[x.mo] = 1; return x.mo; });
  }
  /* chơi hai máy: gộp tiến độ của bản lưu kia (b) vào ví a. Số đếm lấy bên lớn hơn (không cộng, khỏi tính hai lần), việc bên nào đã nhận thì coi là đã nhận */
  function gop(a, b) {
    var lon = function (x, y) { x = Object.assign({}, x); Object.keys(y || {}).forEach(function (k) { if (typeof y[k] === 'number' && !(x[k] >= y[k])) x[k] = y[k]; }); return x; };
    a.stats = lon(a.stats, b.stats); a.tt = lon(a.tt, b.tt); a.cap = Math.max(so(a.cap), so(b.cap)); if (so(b.days) > so(a.days)) a.days = b.days;
    if (b.side) a.side = { prog: lon(a.side.prog, b.side.prog), claimed: lon(a.side.claimed, b.side.claimed) };
    if (b.main && (b.main.i > a.main.i || b.main.i === a.main.i && b.main.prog > a.main.prog)) a.main = { i: b.main.i, prog: b.main.prog };
    if (b.login && b.login.day > a.login.day) a.login = Object.assign({}, b.login);
    var d = b.daily, t = b.tuan;
    if (d && d.day > a.daily.day) a.daily = JSON.parse(JSON.stringify(d));
    else if (d && d.day && d.day === a.daily.day) { a.daily.prog = lon(a.daily.prog, d.prog); a.daily.claimed = lon(a.daily.claimed, d.claimed); if (d.ruong) a.daily.ruong = 1; }
    if (t && t.w && (!a.tuan || t.w > a.tuan.w)) a.tuan = JSON.parse(JSON.stringify(t));
    else if (t && a.tuan && t.w === a.tuan.w) { a.tuan.nhan = lon(a.tuan.nhan, t.nhan); if (t.ruong) a.tuan.ruong = 1; Object.keys(a.tuan.base).forEach(function (k) { if (typeof t.base[k] === 'number' && t.base[k] < a.tuan.base[k]) a.tuan.base[k] = t.base[k]; }); }
    return a;
  }
  return { gop: gop, TUAN: TUAN, THEM: THEM, MO_SIDE: MO_SIDE, RUONG_NGAY: RUONG_NGAY, RUONG_TUAN: RUONG_TUAN, viecTuan: viecTuan, xem: xem, phang: phang, nhan: nhan, traoMon: traoMon, capCua: capCua, quaCap: quaCap };
});
