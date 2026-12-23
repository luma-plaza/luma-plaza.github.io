/* LUMA CARD — phần còn lại của một giải đông người (Hũ tham lam): những bàn mình không ngồi. Thuần logic.
 * Trước 23/12/2026 mỗi ván rụng 1–3 người bất kể blind hay chip, nên ngồi bỏ bài hết cũng vào top nhận thưởng.
 * Giờ mỗi người ở bàn khác có chồng chip thật: ai rụng thì chip sang người khác, tổng chip cả giải không đổi (số người × chip đầu giải).
 * Tốc độ rụng chỉnh theo giải toàn bot đánh thật (tools/mo-phong-hu.js).
 *   create(số người, chip đầu giải, số người ở bàn mình) → f {kho: [chip từng người ở bàn khác]}
 *   van(f, bb, rng)      → các bàn khác đánh một ván, trả số người vừa rụng
 *   them(f, đang ngồi)   → cần dồn bao nhiêu người từ bàn khác sang bàn mình
 *   lay(f, rng)          → lấy một người ra khỏi kho (trả chồng chip của họ)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LP_HU = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var SEATS = 9;
  function create(players, stack, atTable) { var a = []; for (var i = atTable; i < players; i++) a.push(stack); return { kho: a }; }
  function van(f, bb, rng) {
    rng = rng || Math.random; var k = f.kho, n = k.length; if (n < 2) return 0;
    var tong = 0; k.forEach(function (x) { tong += x; });
    var ep = bb / (tong / n);                                    // blind lớn so với chồng chip trung bình: càng lớn càng phải liều
    var ti = n / SEATS * Math.min(1.6, .12 + 9 * ep), dau = Math.floor(ti) + (rng() < ti % 1 ? 1 : 0);
    for (var t = 0; t < dau; t++) {
      var a = Math.floor(rng() * n), b = Math.floor(rng() * (n - 1)); if (b >= a) b++;
      if (!k[a] || !k[b]) continue;
      var nho = Math.min(k[a], k[b]), x = rng() < .42 + 2 * ep || nho <= 4 * bb ? nho : Math.round(nho * (.05 + rng() * .35));
      if (rng() < .5) { k[a] += x; k[b] -= x; } else { k[b] += x; k[a] -= x; }
    }
    f.kho = k.filter(function (x) { return x > 0; }); return n - f.kho.length;
  }
  function them(f, ngoi) {
    var con = ngoi + f.kho.length; if (con <= SEATS) return f.kho.length;      // bàn chung kết: ai còn cũng về một bàn
    var deu = Math.floor(con / Math.ceil(con / SEATS)); return ngoi <= deu - 2 ? Math.min(f.kho.length, deu - ngoi) : 0;
  }
  function lay(f, rng) { return f.kho.splice(Math.floor((rng || Math.random)() * f.kho.length), 1)[0]; }
  return { SEATS: SEATS, create: create, van: van, them: them, lay: lay };
});
