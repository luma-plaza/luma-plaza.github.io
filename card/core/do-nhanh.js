/* LUMA CARD — đố nhanh ở màn chờ, thuần logic (chạy được trong Node).
 *   tao(bac, rnd) → { k, q, la?, ds, dung, vi, hoc }   bac 0 mới chơi · 1 quen tay · 2 chơi nhiều
 *     k 'bo'   hai bộ 5 lá, bộ nào mạnh hơn: ds = [{la, ten}, {la, ten}]
 *       'co'   2 lá riêng + 5 lá chung, bạn đang có gì        'ban'  4 lá chung, dễ có người cầm bài gì
 *       'theo' 2 lá riêng + 4 lá chung, theo hay bỏ           'biet' câu hỏi chữ
 *     q, vi = [mẫu câu, giá trị…] để dịch được; dung = số thứ tự đáp án đúng; hoc = mã bài học dạy phần này (core/hd.js)
 *   bacCua(số ván) → bac */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./cards.js'));
  else root.LP_DO = factory(root.LP_CARDS);
})(typeof self !== 'undefined' ? self : this, function (K) {
  'use strict';
  var BIET = [   // đáp án đúng luôn viết đầu; b = bậc thấp nhất được hỏi
    { b: 0, hoc: 'h1', q: 'Chưa ai cược, bạn muốn qua lượt mà không mất chip. Chọn gì?', a: ['Xem', 'Theo', 'Bỏ bài'], vi: 'Chưa ai cược thì được Xem miễn phí. Đừng bỏ bài khi chưa phải trả gì.' },
    { b: 0, hoc: 'h1', q: 'Đối thủ cược 300, bạn muốn ở lại ván. Chọn gì?', a: ['Theo', 'Xem', 'Bỏ bài'], vi: 'Có người cược thì phải Theo cho bằng, hoặc Tố cao hơn.' },
    { b: 0, hoc: 'h2', q: 'Mỗi người có mấy lá riêng?', a: ['2 lá', '3 lá', '5 lá'], vi: '2 lá riêng ghép với 5 lá chung, lấy 5 lá tốt nhất.' },
    { b: 0, hoc: 'h3', q: 'Bạn cầm đôi Át trước khi lật bài chung. Nên làm gì?', a: ['Tố', 'Chỉ theo', 'Bỏ bài'], vi: 'Đôi Át là bài khởi đầu mạnh nhất. Tố để pot lớn lên.' },
    { b: 1, hoc: 'h3', q: 'Bài rất mạnh mà bạn chỉ xem mãi thì sao?', a: ['Pot nhỏ, thắng ít', 'Đối thủ sẽ bỏ hết', 'Không khác gì'], vi: 'Bài mạnh thì tố, để người bài yếu phải trả tiền mới được ở lại.' },
    { b: 1, hoc: 'h6', q: 'Ngồi chỗ nào có lợi nhất?', a: ['Nút D', 'Blind nhỏ', 'Ngay sau blind lớn'], vi: 'Nút D nói sau cùng ở các vòng sau, thấy mọi người làm gì rồi mới quyết.' },
    { b: 1, hoc: 'h6', q: 'Phải nói trước cả bàn thì nên chơi thế nào?', a: ['Chặt hơn, ít bài hơn', 'Rộng tay hơn', 'Luôn all-in'], vi: 'Nói sớm thì chưa biết ai mạnh ai yếu, nên chỉ chơi bài tốt.' },
    { b: 1, hoc: 'h7', q: 'Tố lừa lúc nào ít rủi ro hơn?', a: ['Bài còn cửa lên Thùng', 'Bài không còn cửa nào', 'Đang có ba người theo'], vi: 'Còn lá ăn thì bị theo vẫn có thể thắng. Càng đông người càng khó lừa.' },
    { b: 2, hoc: 'h7', q: 'Đối thủ ván nào cũng theo tới cùng. Nên làm gì?', a: ['Tố khi bài mạnh, đừng lừa', 'Tố lừa nhiều hơn', 'Luôn bỏ bài'], vi: 'Người không chịu bỏ bài thì không lừa được. Có bài thật thì cược cho đáng.' },
    { b: 2, hoc: 'h8', q: 'Sit & Go: chỉ còn 7 lần blind lớn, cầm A-9. Nên làm gì?', a: ['All-in', 'Chỉ theo', 'Đợi đôi Át'], vi: 'Chip ít thì all-in hoặc bỏ. Theo rồi bỏ sẽ mất dần tới hết.' },
    { b: 2, hoc: 'h8', q: 'Vì sao Sit & Go không thể ngồi đợi mãi?', a: ['Blind tăng dần', 'Hết giờ là thua', 'Bài xấu dần'], vi: 'Blind tăng, không đánh thì chip tự mòn.' }];
  var BAN = {
    thung: ['Thùng', 'Ba lá chung cùng chất: ai cầm thêm hai lá chất đó là có Thùng.'],
    sanh: ['Sảnh', 'Các lá chung gần liền nhau: thêm hai lá đúng chỗ là thành Sảnh.'],
    cu: ['Cù lũ', 'Lá chung có một đôi: người có sẵn đôi khớp bàn dễ thành Cù lũ.'] };

  var nguyen = function (rnd, n) { return Math.floor(rnd() * n) % n; }, chon = function (rnd, ds) { return ds[nguyen(rnd, ds.length)]; };
  function tron(rnd, ds) { ds = ds.slice(); for (var i = ds.length - 1; i > 0; i--) { var j = nguyen(rnd, i + 1), t = ds[i]; ds[i] = ds[j]; ds[j] = t; } return ds; }
  function rut(rnd, n, tru) { var r = [], co = {}; (tru || []).forEach(function (c) { co[c] = 1; }); while (r.length < n) { var c = nguyen(rnd, 52); if (!co[c]) { co[c] = 1; r.push(c); } } return r; }
  var soLa = function (c) { return c >> 2; }, chat = function (c) { return c & 3; };
  var loai = function (cs) { return K.best5(cs).cat; };

  // bộ 5 lá thuộc đúng hạng cat (0 Mậu thầu … 7 Tứ quý)
  function boBai(rnd, cat) {
    for (;;) {
      var r = tron(rnd, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), s = tron(rnd, [0, 1, 2, 3]), la = function (i, j) { return r[i] * 4 + s[j]; }, le = function (i) { return r[i] * 4 + nguyen(rnd, 4); }, c;
      if (cat === 7) c = [la(0, 0), la(0, 1), la(0, 2), la(0, 3), le(1)];
      else if (cat === 6) c = [la(0, 0), la(0, 1), la(0, 2), la(1, 1), la(1, 3)];
      else if (cat === 5) c = [la(0, 0), la(1, 0), la(2, 0), la(3, 0), la(4, 0)];
      else if (cat === 4) { var d = nguyen(rnd, 9); c = [0, 1, 2, 3, 4].map(function (i) { return (d + i) * 4 + nguyen(rnd, 4); }); }
      else if (cat === 3) c = [la(0, 0), la(0, 1), la(0, 2), le(1), le(2)];
      else if (cat === 2) c = [la(0, 0), la(0, 1), la(1, 1), la(1, 2), le(2)];
      else if (cat === 1) c = [la(0, 0), la(0, 1), le(1), le(2), le(3)];
      else c = [le(0), le(1), le(2), le(3), le(4)];
      if (loai(c) === cat) return xep(c);
    }
  }
  // xếp cho dễ đọc: nhóm nhiều lá đứng trước, rồi lá to trước
  function xep(c) { var n = {}; c.forEach(function (x) { n[soLa(x)] = (n[soLa(x)] || 0) + 1; }); return c.slice().sort(function (a, b) { return n[soLa(b)] - n[soLa(a)] || soLa(b) - soLa(a) || a - b; }); }

  function hoiBo(rnd, bac) {
    for (;;) {
      var cung = bac > 0 && rnd() < .35, a = cung ? 1 + nguyen(rnd, 5) : nguyen(rnd, 8), b = cung ? a : nguyen(rnd, 8); if (!cung && (a === b || (bac > 0 && Math.abs(a - b) > 2))) continue;
      var x = boBai(rnd, a), y = boBai(rnd, b); if (x.some(function (c) { return y.indexOf(c) >= 0; })) continue;
      var p = K.evaluate(x), q = K.evaluate(y); if (p === q) continue;
      var hon = p > q ? a : b, kem = p > q ? b : a;
      return { k: 'bo', q: ['Bộ nào mạnh hơn?'], ds: [{ la: x, ten: K.CAT[a] }, { la: y, ten: K.CAT[b] }], dung: p > q ? 0 : 1, vi: cung ? ['Cùng là {0} thì so lá lớn hơn.', K.CAT[a]] : ['{0} mạnh hơn {1}.', K.CAT[hon], K.CAT[kem]], hoc: 'h2' };
    }
  }
  function hoiCo(rnd) {
    var can = 1 + nguyen(rnd, 6);
    for (;;) {
      var c = rut(rnd, 7), b = loai(c); if (b !== can || loai(c.slice(2)) >= b) continue;
      var ds = tron(rnd, [b, b > 1 ? b - 1 : b + 2, b + 1]);
      return { k: 'co', q: ['Bạn đang có gì?'], la: { rieng: c.slice(0, 2), chung: c.slice(2) }, ds: ds.map(function (i) { return K.CAT[i]; }), dung: ds.indexOf(b), vi: ['5 lá tốt nhất của bạn thành {0}.', K.CAT[b]], sang: K.best5(c).cards, hoc: 'h2' };
    }
  }
  // bàn 4 lá: có thể có Thùng, Sảnh, Cù lũ không
  function nguyCo(c) {
    var s = [0, 0, 0, 0], r = {}; c.forEach(function (x) { s[chat(x)]++; r[soLa(x)] = 1; if (soLa(x) === 12) r[-1] = 1; });
    var sanh = false; for (var d = -1; d <= 8; d++) { var n = 0; for (var i = 0; i < 5; i++) if (r[d + i]) n++; if (n >= 3) sanh = true; }
    return { thung: Math.max.apply(null, s) >= 3, sanh: sanh, cu: c.some(function (x, i) { return c.some(function (y, j) { return j > i && soLa(x) === soLa(y); }); }) };
  }
  function hoiBan(rnd) {
    var can = chon(rnd, ['thung', 'sanh', 'cu']);
    for (;;) {
      var c = rut(rnd, 4), n = nguyCo(c), co = Object.keys(n).filter(function (k) { return n[k]; }); if (co.length !== 1 || co[0] !== can) continue;
      var ds = tron(rnd, ['thung', 'sanh', 'cu']);
      return { k: 'ban', q: ['Nhìn bàn này, phải dè chừng bài gì?'], la: { chung: c }, ds: ds.map(function (k) { return BAN[k][0]; }), dung: ds.indexOf(can), vi: [BAN[can][1]], hoc: 'h5' };
    }
  }
  // số lá river cho Sảnh trở lên
  function laAn(c) { var n = 0; for (var x = 0; x < 52; x++) if (c.indexOf(x) < 0 && loai(c.concat(x)) >= 4) n++; return n; }
  function hoiTheo(rnd) {
    for (;;) {
      var c = rut(rnd, 6), s = [0, 0, 0, 0], r = {}; c.forEach(function (x) { s[chat(x)]++; r[soLa(x)] = 1; });
      if (Object.keys(r).length < 6 || Math.max.apply(null, s) > 4) continue;
      if (Math.max.apply(null, s) === 4 ? chat(c[0]) !== s.indexOf(4) || chat(c[1]) !== s.indexOf(4) : rnd() < .5) continue;
      if (loai(c) !== 0) continue;
      var n = laAn(c); if (n < 4 || laAn(c.slice(2)) > 0) continue;
      var goc = 100 * (6 + 2 * nguyen(rnd, 5)), cuoc = Math.round(goc * chon(rnd, [.1, .1, .15, .5, .75, 1]) / 10) * 10, eq = n / 46, can = cuoc / (goc + 2 * cuoc); if (Math.abs(eq - can) < .05) continue;
      var theo = eq > can, pt = function (x) { return Math.round(x * 100); };
      return { k: 'theo', q: ['Pot {0}, phải theo {1}. Theo hay bỏ?', goc + cuoc, cuoc], la: { rieng: c.slice(0, 2), chung: c.slice(2) }, ds: ['Theo', 'Bỏ bài'], dung: theo ? 0 : 1,
        vi: [theo ? 'Cần thắng {0}%, bạn có khoảng {1}% ({2} lá ăn). Theo có lời.' : 'Cần thắng {0}%, bạn chỉ có khoảng {1}% ({2} lá ăn). Bỏ là đúng.', pt(can), pt(eq), n], hoc: 'h4' };
    }
  }
  function hoiBiet(rnd, bac) {
    var x = chon(rnd, BIET.filter(function (y) { return y.b <= bac && y.b >= bac - 1; })), ds = tron(rnd, x.a);
    return { k: 'biet', q: [x.q], ds: ds, dung: ds.indexOf(x.a[0]), vi: [x.vi], hoc: x.hoc };
  }
  var LOAI = [['bo', 'bo', 'co', 'biet'], ['bo', 'co', 'ban', 'biet'], ['theo', 'theo', 'ban', 'biet', 'co']], HAM = { bo: hoiBo, co: hoiCo, ban: hoiBan, theo: hoiTheo, biet: hoiBiet };
  function tao(bac, rnd, k) { rnd = rnd || Math.random; bac = Math.max(0, Math.min(2, bac | 0)); return HAM[k || chon(rnd, LOAI[bac])](rnd, bac); }
  return { tao: tao, bacCua: function (van) { return van >= 300 ? 2 : van >= 30 ? 1 : 0; }, nguyCo: nguyCo, laAn: laAn, BIET: BIET, LOAI: LOAI };
});
