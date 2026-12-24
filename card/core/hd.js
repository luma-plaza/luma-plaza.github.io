/* LUMA POKER — hướng dẫn tương tác: 4 bài, mỗi bài là MỘT ván thật với bài xếp sẵn và đối thủ đánh theo kịch bản (thuần logic).
 * Hai người (bạn ngồi ghế 0 là mù lớn, đối thủ là nút/mù nhỏ nên nói trước ở vòng đầu). Không động tới ví chip.
 *   LESSONS[i] = { id, title, goal, hero:[2 lá], bot:[2 lá], board:[5 lá], script:[bước…], expect:'win'|'fold', take }
 *   bước = { who:'bot', type, to? }  hoặc  { who:'hero', need:'call'|'check'|'fold'|'raise', text(c) }
 *   deck(lesson) → bộ bài xếp sẵn cho Table.startHand(T, null, deck); lá rút đầu tiên nằm cuối mảng.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./cards.js'));
  else root.LP_HD = factory(root.LP_CARDS);
})(typeof self !== 'undefined' ? self : this, function (K) {
  'use strict';
  var P = function (s) { return s.split(' ').map(K.parse); };
  var STACK = 10000, SB = 50, BB = 100, HERO = 0, BOT = 4;

  var LESSONS = [
    { id: 'h1', title: 'Theo, xem, bỏ', goal: 'Biết ba hành động cơ bản khi tới lượt.',
      hero: P('Ad 4c'), bot: P('Kh Qs'), board: P('8h 7s 2d 9c 3h'), expect: 'fold',
      script: [
        { who: 'bot', type: 'raise', to: 300 },
        { who: 'hero', need: 'call', text: function () { return 'Đối thủ tố lên 300. Muốn ở lại ván phải THEO (CALL) cho bằng: thêm 200 chip.'; } },
        { who: 'hero', need: 'check', text: function () { return 'Ba lá chung đã lật. Chưa ai cược nên bạn được XEM (CHECK): qua lượt, không mất thêm chip.'; } },
        { who: 'bot', type: 'raise', to: 400 },
        { who: 'hero', need: 'fold', text: function () { return 'Đối thủ cược 400 mà bài bạn còn yếu (chưa ghép được gì). BỎ BÀI (FOLD) để giữ phần chip còn lại. Bỏ bài đúng lúc là kỹ năng.'; } }
      ],
      take: 'THEO để ở lại, XEM khi chưa ai cược, BỎ khi bài yếu mà phải trả nhiều.' },
    { id: 'h2', title: 'Thứ hạng bài', goal: 'Đọc bài mình đang có và so tay ở cuối ván.',
      hero: P('7s 6s'), bot: P('Ac Kd'), board: P('7d 2c 9h 6d 6h'), expect: 'win',
      script: [
        { who: 'bot', type: 'call' },
        { who: 'hero', need: 'check', text: function () { return 'Mỗi người có 2 lá riêng. Đối thủ chỉ theo mù, bạn được XEM miễn phí để xem 3 lá chung.'; } },
        { who: 'hero', need: 'check', text: function (c) { return 'Bạn đang có: ' + (c.name || 'Đôi') + '. Hai lá riêng ghép với lá chung thành bộ bài tốt nhất 5 lá. XEM tiếp.'; } },
        { who: 'bot', type: 'check' },
        { who: 'hero', need: 'check', text: function (c) { return 'Lá thứ tư lật ra. Bạn đang có: ' + (c.name || 'Thú') + ' (hai đôi). Thứ hạng từ thấp lên cao: Mậu thầu, Đôi, Thú, Sám cô, Sảnh, Thùng, Cù lũ. XEM.'; } },
        { who: 'bot', type: 'check' },
        { who: 'hero', need: 'check', text: function (c) { return 'Lá cuối đã lật. Bạn có: ' + (c.name || 'Cù lũ') + ', rất mạnh! Cứ XEM trước, xem đối thủ làm gì.'; } },
        { who: 'bot', type: 'raise', to: 300 },
        { who: 'hero', need: 'call', text: function () { return 'Đối thủ cược 300. Bài bạn mạnh hơn nhiều, THEO rồi lật bài so tay (Showdown).'; } }
      ],
      take: 'Bộ bài tốt nhất ghép từ 7 lá (2 riêng + 5 chung). Hạng cao hơn thì thắng.' },
    { id: 'h3', title: 'Tố khi bài mạnh', goal: 'Biết khi nào TỐ để pot lớn lên.',
      hero: P('As Ad'), bot: P('Jh 9c'), board: P('Ah 7c 2d 9s Kc'), expect: 'win',
      script: [
        { who: 'bot', type: 'call' },
        { who: 'hero', need: 'raise', text: function () { return 'Bạn có đôi Át, bài khởi đầu mạnh nhất! Muốn pot lớn thì TỐ (RAISE). Chạm một mức nhanh ½ hoặc POT.'; } },
        { who: 'bot', type: 'call' },
        { who: 'hero', need: 'raise', text: function () { return 'Lá Át nữa trên bàn: bạn có SÁM CÔ (3 lá Át). Tiếp tục TỐ để đối thủ trả giá cho việc ở lại.'; } },
        { who: 'bot', type: 'call' },
        { who: 'hero', need: 'raise', text: function () { return 'Vẫn rất mạnh. TỐ tiếp, nếu đối thủ sợ sẽ bỏ bài và bạn thắng pot.'; } },
        { who: 'bot', type: 'fold' }
      ],
      take: 'Bài mạnh thì tố để pot lớn; bài yếu thì đừng.' },
    { id: 'h4', title: 'Theo hay bỏ? (pot odds)', goal: 'Tính nhanh có lời khi theo không.',
      hero: P('9h 8h'), bot: P('Ks Qd'), board: P('Kh 5h 2c 3h Ac'), expect: 'win',
      script: [
        { who: 'bot', type: 'raise', to: 300 },
        { who: 'hero', need: 'call', text: function () { return 'Đối thủ tố 300. Bạn có hai lá Cơ cùng chất: có thể ghép Thùng nếu ra thêm lá Cơ. THEO.'; } },
        { who: 'hero', need: 'check', text: function () { return 'Flop có 2 lá Cơ nữa: bạn còn thiếu đúng 1 lá Cơ để thành Thùng. XEM xem đối thủ làm gì.'; } },
        { who: 'bot', type: 'raise', to: 300 },
        { who: 'hero', need: 'call', text: function (c) { var n = c.need ? Math.round(c.need * 100) : 25; return 'Phải bỏ 300 vào pot 900: cần thắng khoảng ' + n + '% mới có lời. Bạn còn 9 lá Cơ có thể ra (≈ 36% lúc này). 36% lớn hơn ' + n + '% nên THEO là đúng.'; } },
        { who: 'hero', need: 'raise', text: function () { return 'Lá Cơ đã ra: bạn có THÙNG! Bài rất mạnh, giờ TỐ để lấy thêm chip.'; } },
        { who: 'bot', type: 'call' },
        { who: 'hero', need: 'check', text: function () { return 'Lá cuối không giúp ai. Bạn XEM, rồi so tay: Thùng thắng Đôi.'; } },
        { who: 'bot', type: 'check' }
      ],
      take: 'Theo khi tỉ lệ thắng của bạn lớn hơn phần cần để theo có lời (pot odds).' }
  ];

  // Bộ bài xếp sẵn theo đúng thứ tự Table.startHand rút: hero, bot, hero, bot, đốt, flop×3, đốt, turn, đốt, river (hai người, đối thủ là nút).
  function deck(L) {
    var used = {}, seq = [L.hero[0], L.bot[0], L.hero[1], L.bot[1], -1, L.board[0], L.board[1], L.board[2], -1, L.board[3], -1, L.board[4]];
    seq.forEach(function (c) { if (c >= 0) { if (used[c]) throw new Error('lá trùng trong bài ' + L.id); used[c] = 1; } });
    var rest = []; for (var c = 0; c < 52; c++) if (!used[c]) rest.push(c);
    var k = 0; seq = seq.map(function (c) { return c >= 0 ? c : rest.pop(); });
    return rest.concat(seq.reverse());
  }
  return { LESSONS: LESSONS, deck: deck, STACK: STACK, SB: SB, BB: BB, HERO: HERO, BOT: BOT };
});
