/* LUMA POKER — cấu hình chế độ chơi: bàn thường (Texas Hold'em) và Sit & Go, bàn 9 ghế, người chơi tự mời bao nhiêu người tùy ý (2–9).
 * Số liệu là bản đầu để thử, chỉnh sau khi chơi.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LP_MODES = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // Bàn thường: mua vào 40–100 BB, tự mua lại khi hết (nếu ví còn chip)
  var CASH = [
    { id: 'c1', name: 'Phòng Đồng', sb: 50, bb: 100, buyMin: 4000, buyMax: 10000 },
    { id: 'c2', name: 'Phòng Bạc', sb: 250, bb: 500, buyMin: 20000, buyMax: 50000 },
    { id: 'c3', name: 'Phòng Vàng', sb: 1000, bb: 2000, buyMin: 80000, buyMax: 200000 },
    { id: 'c4', name: 'Phòng Kim Cương', sb: 5000, bb: 10000, buyMin: 400000, buyMax: 1000000 },
    { id: 'c5', name: 'Phòng Hoàng Gia', sb: 25000, bb: 50000, buyMin: 2000000, buyMax: 5000000 }
  ];
  // Sit & Go: phí vào cố định, ai cũng bắt đầu cùng số chip giải (không phải chip ví), blind tăng theo cấp.
  // Offline tăng cấp theo số ván (bot đánh nhanh), online tăng theo phút.
  // bac: người máy khôn cỡ phòng nào (0 = Đồng … 4 = Hoàng Gia)
  var GREED = [
    { id: 'g1', bac: 0, name: 'Pot 20', players: 20, fee: 5000, stack: 2000, top: 3, pcts: [50, 30, 20] },
    { id: 'g2', bac: 1, name: 'Pot 30', players: 30, fee: 10000, stack: 2500, top: 3, pcts: [50, 30, 20] },
    { id: 'g3', bac: 1, name: 'Pot 50', players: 50, fee: 20000, stack: 3000, top: 5, pcts: [36, 24, 17, 13, 10] },
    { id: 'g4', bac: 2, name: 'Pot 100', players: 100, fee: 50000, stack: 4000, top: 10, pcts: [28, 18, 13, 10, 8, 6, 5, 4.5, 4, 3.5] }
  ];
  function greedPrizes(room) {
    var pool = room.players * room.fee;
    return room.pcts.map(function (p) { return Math.floor(pool * p / 100); });
  }
  var SNG_BLINDS = [ // [sb, bb, ante]
    [10, 20, 0], [15, 30, 0], [25, 50, 0], [40, 80, 0], [50, 100, 10], [75, 150, 15], [100, 200, 25],
    [150, 300, 30], [200, 400, 50], [300, 600, 75], [400, 800, 100], [600, 1200, 150], [800, 1600, 200], [1000, 2000, 250],
    [1500, 3000, 400], [2000, 4000, 500], [3000, 6000, 750], [5000, 10000, 1250], [8000, 16000, 2000]
  ];
  var SNG = [
    { id: 's1', name: 'Sit & Go Đồng', fee: 2000, stack: 1500 },
    { id: 's2', name: 'Sit & Go Bạc', fee: 10000, stack: 1500 },
    { id: 's3', name: 'Sit & Go Vàng', fee: 50000, stack: 1500 },
    { id: 's4', name: 'Sit & Go Kim Cương', fee: 250000, stack: 1500 }
  ];
  var HANDS_PER_LEVEL = 5, MINUTES_PER_LEVEL = 4;
  // 23/12: 8 → 5 ván một mức. Mức cũ cho ngồi bỏ bài hết mà vẫn có thưởng (Sit & Go 9 người: 80% số giải); đo bằng tools/mo-phong-hu.js
  // Thưởng theo thứ hạng, phần trăm tổng phí (nhà cái không giữ lại gì: đây là chip ảo)
  // theo số người lúc bắt đầu (2–9): 2–3 người nhất ăn hết, 4–6 người 65/35, 7–9 người 50/30/20
  var PAYOUT = { 3: [100], 6: [65, 35], 9: [50, 30, 20] };
  function payout(size) { return size <= 3 ? PAYOUT[3] : size <= 6 ? PAYOUT[6] : PAYOUT[9]; }
  function prizes(size, fee) { return payout(size).map(function (p) { return Math.floor(size * fee * p / 100); }); }
  function level(handsPlayed) { var i = Math.min(SNG_BLINDS.length - 1, Math.floor(handsPlayed / HANDS_PER_LEVEL)); var b = SNG_BLINDS[i]; return { idx: i, sb: b[0], bb: b[1], ante: b[2] }; }
  return { CASH: CASH, SNG: SNG, GREED: GREED, greedPrizes: greedPrizes, SNG_BLINDS: SNG_BLINDS, PAYOUT: PAYOUT, SIZES: [2, 3, 4, 6, 7, 9], SEATS: 9, payout: payout, HANDS_PER_LEVEL: HANDS_PER_LEVEL, MINUTES_PER_LEVEL: MINUTES_PER_LEVEL, prizes: prizes, level: level };
});
