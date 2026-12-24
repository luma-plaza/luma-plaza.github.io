/* LUMA POKER — hướng dẫn tương tác: 8 bài, mỗi bài là MỘT ván thật với bài xếp sẵn và đối thủ đánh theo kịch bản (thuần logic).
 * Hai người (bạn ngồi ghế 0 là blind lớn, đối thủ là nút D kiêm blind nhỏ nên nói trước ở vòng đầu; nut:'hero' thì ngược lại, bạn nói sau cùng từ flop). Không động tới ví chip.
 *   LESSONS[i] = { id, title, goal, hero:[2 lá], bot:[2 lá], board:[5 lá], script:[bước…], expect:'win'|'fold', take }
 *   bước = { who:'bot', type, to? }  hoặc  { who:'hero', need:'call'|'check'|'fold'|'raise'|'allin', soi:'bai'|'ban'|'bo'|'pot'|'d'|'nut', text: vài chữ }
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
        { who: 'hero', need: 'call', soi: 'nut', text: 'Trả thêm 200 để ở lại' },
        { who: 'hero', need: 'check', soi: 'ban', text: 'Chưa ai cược: xem miễn phí' },
        { who: 'bot', type: 'raise', to: 400 },
        { who: 'hero', need: 'fold', soi: 'bai', text: 'Bài yếu, giá cao: bỏ' }
      ],
      take: 'THEO để ở lại, XEM khi chưa ai cược, BỎ khi bài yếu mà phải trả nhiều.' },
    { id: 'h2', chang: 0, title: 'Thứ hạng bài', goal: 'Đọc bài mình đang có và so tay ở cuối ván.',
      hero: P('7s 6s'), bot: P('Ac Kd'), board: P('7d 2c 9h 6d 6h'), expect: 'win',
      script: [
        { who: 'bot', type: 'call' },
        { who: 'hero', need: 'check', soi: 'nut', text: 'Xem miễn phí 3 lá chung' },
        { who: 'hero', need: 'check', soi: 'ban', text: 'Đôi Bảy: lá bạn ghép lá bàn' },
        { who: 'bot', type: 'check' },
        { who: 'hero', need: 'check', soi: 'ban', text: 'Thêm đôi Sáu: thành Thú' },
        { who: 'bot', type: 'check' },
        { who: 'hero', need: 'check', soi: 'ban', text: 'Ba lá Sáu, hai lá Bảy: Cù lũ' },
        { who: 'bot', type: 'raise', to: 300 },
        { who: 'hero', need: 'call', soi: 'bai', text: 'Bài mạnh hơn hẳn: theo' }
      ],
      take: 'Bộ bài tốt nhất ghép từ 7 lá (2 riêng + 5 chung). Hạng cao hơn thì thắng.' },
    { id: 'h3', chang: 0, title: 'Tố khi bài mạnh', goal: 'Biết khi nào TỐ để pot lớn lên.',
      hero: P('As Ad'), bot: P('Jh 9c'), board: P('Ah 7c 2d 9s Kc'), expect: 'win',
      script: [
        { who: 'bot', type: 'call' },
        { who: 'hero', need: 'raise', soi: 'bai', text: 'Đôi Át, mạnh nhất: tố lên' },
        { who: 'bot', type: 'call' },
        { who: 'hero', need: 'raise', soi: 'ban', text: 'Ba lá Át: tố tiếp' },
        { who: 'bot', type: 'call' },
        { who: 'hero', need: 'raise', soi: 'ban', text: 'Vẫn rất mạnh: tố nữa' },
        { who: 'bot', type: 'fold' }
      ],
      take: 'Bài mạnh thì tố để pot lớn; bài yếu thì đừng.' },
    { id: 'h5', chang: 1, title: 'Đọc bài chung', goal: 'Nhìn bàn để biết người khác có thể có gì.',
      hero: P('As Kd'), bot: P('Qh 9h'), board: P('Kh 8h 3c 6h 2s'), expect: 'fold',
      script: [
        { who: 'bot', type: 'raise', to: 300 },
        { who: 'hero', need: 'call', soi: 'bai', text: 'Át và Già: đáng theo' },
        { who: 'hero', need: 'check', soi: 'ban', text: 'Có đôi Già, nhưng bàn 2 lá Cơ' },
        { who: 'bot', type: 'raise', to: 300 },
        { who: 'hero', need: 'call', soi: 'bai', text: 'Vẫn đủ tốt để theo' },
        { who: 'hero', need: 'check', soi: 'ban', text: 'Lá Cơ thứ ba: coi chừng Thùng' },
        { who: 'bot', type: 'raise', to: 1200 },
        { who: 'hero', need: 'fold', soi: 'bo', text: 'Họ cược lớn: một đôi không đủ' }
      ],
      take: 'Bàn có 3 lá cùng chất, 3 lá gần liền nhau hoặc một đôi: một đôi của bạn có thể đã thua.' },
    { id: 'h4', chang: 1, title: 'Theo hay bỏ? (pot odds)', goal: 'Tính nhanh có lời khi theo không.',
      hero: P('9h 8h'), bot: P('Ks Qd'), board: P('Kh 5h 2c 3h Ac'), expect: 'win',
      script: [
        { who: 'bot', type: 'raise', to: 300 },
        { who: 'hero', need: 'call', soi: 'bai', text: 'Hai lá Cơ: có thể thành Thùng' },
        { who: 'hero', need: 'check', soi: 'ban', text: 'Còn thiếu đúng 1 lá Cơ' },
        { who: 'bot', type: 'raise', to: 300 },
        { who: 'hero', need: 'call', soi: 'pot', text: 'Cần 25%, bạn có 36%: theo có lời' },
        { who: 'hero', need: 'raise', soi: 'ban', text: 'Thành Thùng rồi: tố' },
        { who: 'bot', type: 'call' },
        { who: 'hero', need: 'check', soi: 'nut', text: 'Xem, rồi lật bài so tay' },
        { who: 'bot', type: 'check' }
      ],
      take: 'Theo khi tỉ lệ thắng của bạn lớn hơn phần cần để theo có lời (pot odds).' },
    { id: 'h6', chang: 1, title: 'Lợi thế nói sau', goal: 'Biết vì sao nút D là chỗ tốt nhất.', nut: 'hero',
      hero: P('Qc Jc'), bot: P('8d 8c'), board: P('Qd 7s 3h 2c 5s'), expect: 'win',
      script: [
        { who: 'hero', need: 'call', soi: 'd', text: 'Bạn giữ nút D: nói sau cùng' },
        { who: 'bot', type: 'check' },
        { who: 'bot', type: 'check' },
        { who: 'hero', need: 'raise', soi: 'ban', text: 'Họ chỉ xem, bạn có đôi Đầm: tố' },
        { who: 'bot', type: 'call' },
        { who: 'bot', type: 'check' },
        { who: 'hero', need: 'raise', soi: 'bo', text: 'Lại xem: họ yếu, tố tiếp' },
        { who: 'bot', type: 'fold' }
      ],
      take: 'Nói sau thì biết nhiều hơn. Ngồi gần nút D chơi rộng tay, phải nói trước thì chơi chặt.' },
    { id: 'h7', chang: 2, title: 'Tố lừa có cửa', goal: 'Tố khi bài chưa mạnh nhưng vẫn còn lá ăn.', nut: 'hero',
      hero: P('Ah 5h'), bot: P('Jc Td'), board: P('Kh 9h 2c 4s 7d'), expect: 'win',
      script: [
        { who: 'hero', need: 'raise', soi: 'bai', text: 'Át cùng chất: tố giành thế' },
        { who: 'bot', type: 'call' },
        { who: 'bot', type: 'check' },
        { who: 'hero', need: 'raise', soi: 'ban', text: 'Chưa có đôi, nhưng còn 9 lá Cơ' },
        { who: 'bot', type: 'call' },
        { who: 'bot', type: 'check' },
        { who: 'hero', need: 'raise', soi: 'bo', text: 'Họ vẫn yếu: tố lần nữa' },
        { who: 'bot', type: 'fold' }
      ],
      take: 'Tố lừa tốt nhất khi còn lá ăn, ít đối thủ, và họ tỏ ra yếu. Người hay theo thì đừng lừa.' },
    { id: 'h8', chang: 2, title: 'Sit & Go: ít chip', goal: 'Biết khi nào all-in lúc blind đã lớn.', nut: 'hero', stack: 800,
      hero: P('Ad 9d'), bot: P('Ks Tc'), board: P('9s 5c 2h Jd 4c'), expect: 'win',
      script: [
        { who: 'hero', need: 'allin', soi: 'bai', text: 'Chỉ còn 8 blind: dồn hết' },
        { who: 'bot', type: 'call' }
      ],
      take: 'Còn dưới 10 lần blind lớn: bài khá thì all-in, bài xấu thì bỏ. Đừng theo cầm chừng.' }
  ];

  // Ván đầu tiên của người mới (app.js startTut('van')): năm chạm, gần như không chữ, kết bằng all-in thắng Cù lũ. Không tính vào 8 bài
  var VAN = { id: 'van', chang: 0, title: 'Ván đầu', goal: '', hero: P('Qh Qs'), bot: P('Ac Kd'), board: P('Qd 7c 2h 7s Kc'), expect: 'win',
    script: [
      { who: 'bot', type: 'raise', to: 300 },
      { who: 'hero', need: 'call', soi: 'bai', text: 'Bài của bạn' },
      { who: 'hero', need: 'check', soi: 'ban', text: 'Ba lá Đầm!' },
      { who: 'bot', type: 'raise', to: 400 },
      { who: 'hero', need: 'call', soi: 'nut', text: '' },
      { who: 'hero', need: 'check', soi: 'ban', text: 'Thêm đôi Bảy: Cù lũ!' },
      { who: 'bot', type: 'check' },
      { who: 'hero', need: 'allin', soi: 'nut', text: '' },
      { who: 'bot', type: 'call' }
    ], take: '' };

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
  return { LESSONS: LESSONS, VAN: VAN, CHANG: CHANG, ke: ke, nut: nut, deck: deck, STACK: STACK, SB: SB, BB: BB, HERO: HERO, BOT: BOT };
});
