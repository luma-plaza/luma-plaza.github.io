/* LUMA POKER — hướng dẫn tương tác: 8 bài, mỗi bài là MỘT ván thật với bài xếp sẵn và đối thủ đánh theo kịch bản (thuần logic).
 * Hai người (bạn ngồi ghế 0 là blind lớn, đối thủ là nút D kiêm blind nhỏ nên nói trước ở vòng đầu; nut:'hero' thì ngược lại, bạn nói sau cùng từ flop). Không động tới ví chip.
 *   LESSONS[i] = { id, title, goal, hero:[2 lá], bot:[2 lá], board:[5 lá], script:[bước…], expect:'win'|'fold', take }
 *   bước = { who:'bot', type, to? }  hoặc  { who:'hero', need:'call'|'check'|'fold'|'raise'|'allin', text(c) }
 *   chang = chặng (CHANG), stack = chip mỗi người nếu khác STACK. Mã bài (id) lưu ở máy người chơi (lpHoc): không đổi.
 *   deck(lesson) → bộ bài xếp sẵn cho Table.startHand(T, null, deck); lá rút đầu tiên nằm cuối mảng.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./cards.js'));
  else root.LP_HD = factory(root.LP_CARDS);
})(typeof self !== 'undefined' ? self : this, function (K) {
  'use strict';
  var P = function (s) { return s.split(' ').map(K.parse); };
  var STACK = 10000, SB = 50, BB = 100, HERO = 0, BOT = 4;

  var CHANG = ['Cơ bản', 'Đọc bàn', 'Nâng cao'];
  var LESSONS = [
    { id: 'h1', chang: 0, title: 'Theo, xem, bỏ', goal: 'Biết ba hành động cơ bản khi tới lượt.',
      hero: P('Ad 4c'), bot: P('Kh Qs'), board: P('8h 7s 2d 9c 3h'), expect: 'fold',
      script: [
        { who: 'bot', type: 'raise', to: 300 },
        { who: 'hero', need: 'call', text: function () { return 'Đối thủ tố lên 300. Muốn ở lại ván phải THEO (CALL) cho bằng: thêm 200 chip.'; } },
        { who: 'hero', need: 'check', text: function () { return 'Ba lá chung đã lật. Chưa ai cược nên bạn được XEM (CHECK): qua lượt, không mất thêm chip.'; } },
        { who: 'bot', type: 'raise', to: 400 },
        { who: 'hero', need: 'fold', text: function () { return 'Đối thủ cược 400 mà bài bạn còn yếu (chưa ghép được gì). BỎ BÀI (FOLD) để giữ phần chip còn lại. Bỏ bài đúng lúc là kỹ năng.'; } }
      ],
      take: 'THEO để ở lại, XEM khi chưa ai cược, BỎ khi bài yếu mà phải trả nhiều.' },
    { id: 'h2', chang: 0, title: 'Thứ hạng bài', goal: 'Đọc bài mình đang có và so tay ở cuối ván.',
      hero: P('7s 6s'), bot: P('Ac Kd'), board: P('7d 2c 9h 6d 6h'), expect: 'win',
      script: [
        { who: 'bot', type: 'call' },
        { who: 'hero', need: 'check', text: function () { return 'Mỗi người có 2 lá riêng. Đối thủ chỉ theo blind, bạn được XEM miễn phí để xem 3 lá chung.'; } },
        { who: 'hero', need: 'check', text: function (c) { return 'Bạn đang có: ' + (c.name || 'Đôi') + '. Hai lá riêng ghép với lá chung thành bộ bài tốt nhất 5 lá. XEM tiếp.'; } },
        { who: 'bot', type: 'check' },
        { who: 'hero', need: 'check', text: function (c) { return 'Lá thứ tư lật ra. Bạn đang có: ' + (c.name || 'Thú') + ' (hai đôi). Thứ hạng từ thấp lên cao: Mậu thầu, Đôi, Thú, Sám cô, Sảnh, Thùng, Cù lũ. XEM.'; } },
        { who: 'bot', type: 'check' },
        { who: 'hero', need: 'check', text: function (c) { return 'Lá cuối đã lật. Bạn có: ' + (c.name || 'Cù lũ') + ', rất mạnh! Cứ XEM trước, xem đối thủ làm gì.'; } },
        { who: 'bot', type: 'raise', to: 300 },
        { who: 'hero', need: 'call', text: function () { return 'Đối thủ cược 300. Bài bạn mạnh hơn nhiều, THEO rồi lật bài so tay (Showdown).'; } }
      ],
      take: 'Bộ bài tốt nhất ghép từ 7 lá (2 riêng + 5 chung). Hạng cao hơn thì thắng.' },
    { id: 'h3', chang: 0, title: 'Tố khi bài mạnh', goal: 'Biết khi nào TỐ để pot lớn lên.',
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
    { id: 'h5', chang: 1, title: 'Đọc bài chung', goal: 'Nhìn bàn để biết người khác có thể có gì.',
      hero: P('As Kd'), bot: P('Qh 9h'), board: P('Kh 8h 3c 6h 2s'), expect: 'fold',
      script: [
        { who: 'bot', type: 'raise', to: 300 },
        { who: 'hero', need: 'call', text: function () { return 'Át và Già là bài khởi đầu tốt. THEO.'; } },
        { who: 'hero', need: 'check', text: function () { return 'Bạn có đôi Già. Để ý: bàn có 2 lá Cơ. XEM thử đối thủ làm gì.'; } },
        { who: 'bot', type: 'raise', to: 300 },
        { who: 'hero', need: 'call', text: function () { return 'Đôi Già vẫn đủ tốt để THEO. Nhưng coi chừng lá Cơ thứ ba.'; } },
        { who: 'hero', need: 'check', text: function () { return 'Lá Cơ thứ ba đã ra! Ai cầm 2 lá Cơ là có Thùng, hơn hẳn đôi Già. XEM.'; } },
        { who: 'bot', type: 'raise', to: 1200 },
        { who: 'hero', need: 'fold', text: function () { return 'Đối thủ cược lớn đúng lúc bàn nguy hiểm. Một đôi không đủ, BỎ BÀI.'; } }
      ],
      take: 'Bàn có 3 lá cùng chất, 3 lá gần liền nhau hoặc một đôi: một đôi của bạn có thể đã thua.' },
    { id: 'h4', chang: 1, title: 'Theo hay bỏ? (pot odds)', goal: 'Tính nhanh có lời khi theo không.',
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
      take: 'Theo khi tỉ lệ thắng của bạn lớn hơn phần cần để theo có lời (pot odds).' },
    { id: 'h6', chang: 1, title: 'Lợi thế nói sau', goal: 'Biết vì sao nút D là chỗ tốt nhất.', nut: 'hero',
      hero: P('Qc Jc'), bot: P('8d 8c'), board: P('Qd 7s 3h 2c 5s'), expect: 'win',
      script: [
        { who: 'hero', need: 'call', text: function () { return 'Bạn giữ nút D: từ lúc lật bài chung, bạn luôn nói sau cùng. Bài đẹp, THEO để vào ván.'; } },
        { who: 'bot', type: 'check' },
        { who: 'bot', type: 'check' },
        { who: 'hero', need: 'raise', text: function () { return 'Bạn có đôi Đầm lớn nhất bàn. Đối thủ vừa XEM, dấu hiệu bài không mạnh. TỐ.'; } },
        { who: 'bot', type: 'call' },
        { who: 'bot', type: 'check' },
        { who: 'hero', need: 'raise', text: function () { return 'Lại XEM. Nhờ nói sau, bạn biết đối thủ yếu trước khi quyết. TỐ tiếp.'; } },
        { who: 'bot', type: 'fold' }
      ],
      take: 'Nói sau thì biết nhiều hơn. Ngồi gần nút D chơi rộng tay, phải nói trước thì chơi chặt.' },
    { id: 'h7', chang: 2, title: 'Tố lừa có cửa', goal: 'Tố khi bài chưa mạnh nhưng vẫn còn lá ăn.', nut: 'hero',
      hero: P('Ah 5h'), bot: P('Jc Td'), board: P('Kh 9h 2c 4s 7d'), expect: 'win',
      script: [
        { who: 'hero', need: 'raise', text: function () { return 'Át cùng chất, lại giữ nút D. TỐ để giành thế chủ động.'; } },
        { who: 'bot', type: 'call' },
        { who: 'bot', type: 'check' },
        { who: 'hero', need: 'raise', text: function () { return 'Bạn chưa có đôi nào, nhưng còn 9 lá Cơ để thành Thùng. TỐ: đối thủ bỏ thì thắng ngay, theo thì vẫn còn cửa.'; } },
        { who: 'bot', type: 'call' },
        { who: 'bot', type: 'check' },
        { who: 'hero', need: 'raise', text: function () { return 'Chưa ra Cơ. Đối thủ vẫn chỉ XEM, có vẻ yếu. TỐ lần nữa, kể chuyện như đang có đôi Già.'; } },
        { who: 'bot', type: 'fold' }
      ],
      take: 'Tố lừa tốt nhất khi còn lá ăn, ít đối thủ, và họ tỏ ra yếu. Người hay theo thì đừng lừa.' },
    { id: 'h8', chang: 2, title: 'Sit & Go: ít chip', goal: 'Biết khi nào all-in lúc blind đã lớn.', nut: 'hero', stack: 800,
      hero: P('Ad 9d'), bot: P('Ks Tc'), board: P('9s 5c 2h Jd 4c'), expect: 'win',
      script: [
        { who: 'hero', need: 'allin', text: function () { return 'Blind 50/100 mà bạn còn 800, chỉ 8 lần blind lớn. Theo rồi bỏ sẽ mòn dần. Chạm TỐ rồi nhấn giữ ALL-IN.'; } },
        { who: 'bot', type: 'call' }
      ],
      take: 'Còn dưới 10 lần blind lớn: bài khá thì all-in, bài xấu thì bỏ. Đừng theo cầm chừng.' }
  ];

  // Bộ bài xếp sẵn theo đúng thứ tự Table.startHand rút (người sau nút D nhận lá trước): hero, bot, hero, bot, đốt, flop×3, đốt, turn, đốt, river (hai người, đối thủ là nút).
  function deck(L) {
    var used = {}, a = L.nut === 'hero' ? L.bot : L.hero, b = L.nut === 'hero' ? L.hero : L.bot, seq = [a[0], b[0], a[1], b[1], -1, L.board[0], L.board[1], L.board[2], -1, L.board[3], -1, L.board[4]];
    seq.forEach(function (c) { if (c >= 0) { if (used[c]) throw new Error('lá trùng trong bài ' + L.id); used[c] = 1; } });
    var rest = []; for (var c = 0; c < 52; c++) if (!used[c]) rest.push(c);
    var k = 0; seq = seq.map(function (c) { return c >= 0 ? c : rest.pop(); });
    return rest.concat(seq.reverse());
  }
  // da = {mã bài: 1}: bài kế tiếp nên học (ưu tiên uu nếu chưa học), hết bài thì -1
  function ke(da, uu) { var i = LESSONS.findIndex(function (L) { return L.id === uu && !da[L.id]; }); return i >= 0 ? i : LESSONS.findIndex(function (L) { return !da[L.id]; }); }
  var nut = function (L) { return L.nut === 'hero' ? HERO : BOT; };
  return { LESSONS: LESSONS, CHANG: CHANG, ke: ke, nut: nut, deck: deck, STACK: STACK, SB: SB, BB: BB, HERO: HERO, BOT: BOT };
});
