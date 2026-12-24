/* LUMA POKER — ví (Vàng + Chip) + nhiệm vụ (thuần logic, chạy được trong Node để test).
 * HAI APP (Sếp chốt 24/12/2026, docs/KE-HOACH-TACH-APP.md): LUMA CARD chỉ dùng CHIP, LUMA World chỉ dùng VÀNG, không đổi qua lại.
 *  - CHIP: chơi bài, ném đồ (giá theo mức cược bàn: món × BB), đồ trang trí, AI Tool VIP. Nhiệm vụ, điểm danh, rank thưởng chip.
 *  - VÀNG: chỉ còn ở các món Shop Plaza (isPlaza), tệp này là danh mục chung của cả hai Shop.
 *  - Quy từ Vàng cũ: giá đồ × ITEM_CHIPS (khớp các món cùng tầng vốn bán bằng Chip), thưởng và VIP × GOLD_CHIPS (giá đổi cũ).
 *  - Đã bỏ NGỌC: ví cũ còn ngọc thì đổi một lần sang chip (GEM_CHIPS chip / ngọc) khi mở ví.
 * Lưu trong máy (cách đóng gói + kiểm tổng lấy từ ví Bí Trận Kỳ). Online (M4) thì máy chủ giữ chip.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LP_ECO = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var START_CHIPS = 20000, GOLD_CHIPS = 3000, ITEM_CHIPS = 1000, GEM_CHIPS = 1000; // ví cũ: 1 ngọc = 1.000 chip (đổi một lần)
  var LOGIN = [ // quà đăng nhập liên tục ngày 1→7 rồi lặp
    { chips: 11000 }, { chips: 12000 }, { chips: 17000 }, { chips: 19000 }, { chips: 24000 }, { chips: 30000 }, { chips: 54000 }];
  var BAIL = { below: 2000, amount: 10000, perDay: 3, gapMs: 3 * 3600e3 }; // cứu trợ khi gần hết chip

  // ---- đồ ném nhau (trả chip mỗi lần ném: bb = số lần big blind của bàn) và đồ trang trí (mua bằng vàng, một lần) ----
  var THROW = [
    { id: 'rose', name: 'Hoa hồng', bb: 1 }, { id: 'tomato', name: 'Cà chua', bb: 1 }, { id: 'egg', name: 'Trứng thối', bb: 2 },
    { id: 'kiss', name: 'Nụ hôn gió', bb: 2 }, { id: 'beer', name: 'Ly bia', bb: 3 }, { id: 'champagne', name: 'Sâm panh', bb: 5 },
    { id: 'bomb', name: 'Bom pháo giấy', bb: 8 }, { id: 'cake', name: 'Bánh kem', bb: 10 }];
  // ---- CỬA HÀNG (Shop mới 22/12): 5 tầng độ hiếm, giá theo tầng, bằng Vàng (gold) hoặc Chip (chips) ----
  // tier: 1 Thường · 2 Hiếm · 3 Sử thi · 4 Huyền thoại · 5 Thần thoại. gold 0 = có sẵn, gold -1 = chỉ mở bằng thành tích.
  // Món có `chips` thì trả bằng Chip (không có gold): mọi món của Card. Đồ Plaza mua trong Card cũng trả Chip, xem price(…, 'card'). Giá TẠM.
  // look: dữ liệu hiển thị trong bàn (felt: c = 3 màu nỉ, rim = viền vàng, op = độ đậm vân; chip: den = 5 cặp màu mệnh giá lớn → nhỏ).
  var TIERS = [null, { k: 'r1', name: 'Thường' }, { k: 'r2', name: 'Hiếm' }, { k: 'r3', name: 'Sử thi' }, { k: 'r4', name: 'Huyền thoại' }, { k: 'r5', name: 'Thần thoại' }];
  var COSMETIC = [
    { id: 'felt-stone', slot: 'felt', tier: 1, name: 'Bàn Đá nâu', gold: 0, desc: 'Mặt đá nâu ấm, mộc mạc và dễ nhìn.', look: { c: ['#6d625a', '#51473f', '#2c2622'] } },
    { id: 'felt-velvet', slot: 'felt', tier: 1, name: 'Bàn Nhung tím', gold: 0, desc: 'Nhung tím mận êm, sắc màu của LUMA.', look: { c: ['#5e3c68', '#3c2645', '#1d1222'] } },
    { id: 'felt-leather', slot: 'felt', tier: 1, name: 'Bàn Da bò', chips: 40000, desc: 'Da bò thuộc màu nâu bò, thớ da mịn.', look: { c: ['#7a5a3e', '#56402c', '#241a11'], op: .4 } },
    { id: 'felt-moss', slot: 'felt', tier: 1, name: 'Bàn Nỉ rêu', chips: 40000, desc: 'Nỉ len xanh rêu xám, trầm và dịu mắt.', look: { c: ['#4f6648', '#334530', '#141d12'] } },
    { id: 'felt-mahogany', slot: 'felt', tier: 2, name: 'Bàn Gỗ gụ', chips: 120000, desc: 'Gỗ gụ đỏ nâu đánh vecni, vân gỗ dài.', look: { c: ['#7a3f26', '#552917', '#220e06'], op: .45 } },
    { id: 'felt-sapphire', slot: 'felt', tier: 2, name: 'Bàn Lam ngọc', chips: 150000, desc: 'Nỉ nhung xanh lam ngọc, mát và sang.', look: { c: ['#2f5e8c', '#1d3f63', '#0a1a2c'] } },
    { id: 'felt-emerald', slot: 'felt', tier: 3, name: 'Bàn Ngọc lục bảo', chips: 280000, desc: 'Nỉ xanh ngọc lục bảo của sòng bài cổ điển.', look: { c: ['#2e6e57', '#1b4838', '#0b231a'] } },
    { id: 'felt-midnight', slot: 'felt', tier: 3, name: 'Bàn Nhung đêm', chips: 320000, desc: 'Nhung xanh đêm thêu chòm sao chỉ vàng.', look: { c: ['#24305e', '#151d40', '#070a1c'], op: .4 } },
    { id: 'felt-onyx', slot: 'felt', tier: 4, name: 'Bàn Mã não viền vàng', chips: 650000, desc: 'Mã não vân khói và hổ phách, viền bàn chỉ vàng.', look: { c: ['#46464c', '#2a2a2f', '#101012'], rim: 1 } },
    { id: 'felt-marble', slot: 'felt', tier: 4, name: 'Bàn Cẩm thạch gân vàng', chips: 720000, desc: 'Cẩm thạch đen khói, gân vàng kim lấp lánh.', look: { c: ['#3c3a3e', '#232125', '#0b0a0c'], op: .55, rim: 1 } },
    { id: 'felt-ruby', slot: 'felt', tier: 5, name: 'Bàn Hồng ngọc Hoàng cung', chips: 1800000, desc: 'Nhung đỏ hồng ngọc dệt gấm chìm, viền vàng ròng.', look: { c: ['#8a1c3c', '#5c0f27', '#24040f'], op: .45, rim: 1, glow: '#ff4f7a' } },
    { id: 'felt-nebula', slot: 'felt', tier: 5, name: 'Bàn Tinh vân', chips: 1900000, desc: 'Bầu trời đêm tím than với tinh vân và bụi sao vàng.', look: { c: ['#3b2660', '#22143e', '#0b0618'], op: .6, rim: 1, glow: '#b06cff' } },

    { id: 'back-classic', slot: 'back', tier: 1, name: 'Lưng bài Cổ điển', gold: 0, desc: 'Đỏ đô hoa văn vàng, kiểu sòng bài xưa.' },
    { id: 'back-silk', slot: 'back', tier: 1, name: 'Lưng bài Lụa ngà', chips: 40000, desc: 'Lụa màu ngà, hoa văn thoi chìm nhẹ nhàng.' },
    { id: 'back-neon', slot: 'back', tier: 2, name: 'Lưng bài Neon', chips: 120000, desc: 'Tím đen viền neon hồng xanh, chất đêm phố.' },
    { id: 'back-jade', slot: 'back', tier: 2, name: 'Lưng bài Ngọc bích', chips: 120000, desc: 'Men ngọc bích xanh, viền vân mây vàng.' },
    { id: 'back-royal', slot: 'back', tier: 3, name: 'Lưng bài Hoàng gia', chips: 280000, desc: 'Xanh hoàng gia, hoa văn vàng chạm cầu kỳ.' },
    { id: 'back-peacock', slot: 'back', tier: 3, name: 'Lưng bài Lông công', chips: 320000, desc: 'Lông công lam ngọc khảm vàng đối xứng.' },
    { id: 'back-ruby', slot: 'back', tier: 4, name: 'Lưng bài Ren hồng ngọc', chips: 680000, desc: 'Men onyx, ren vàng chạm lộng, ruby giữa tâm.' },
    { id: 'back-celestial', slot: 'back', tier: 5, name: 'Lưng bài Thiên văn', chips: 1600000, desc: 'La bàn thiên văn vàng giữa trời đêm tím than.' },

    // khung ảnh đại diện: dùng chung cả Plaza, bán ở Shop Plaza (plaza/shop.js), không bán trong shop Card. frame-rank: tự đổi theo rank, xem frameOf
    { id: 'frame-rank', slot: 'frame', tier: 1, name: 'Khung theo rank', gold: 0, desc: 'Tự đổi theo rank LUMA CARD: Đồng, Bạc, Vàng, Bạch kim, Kim cương.' },
    { id: 'frame-none', slot: 'frame', tier: 1, name: 'Không khung', gold: 0, desc: 'Ảnh đại diện để trơn.' },
    { id: 'frame-silver', slot: 'frame', tier: 1, name: 'Khung Bạc', gold: 40, desc: 'Vòng bạc đánh bóng, gọn và sáng.' },
    { id: 'frame-rose', slot: 'frame', tier: 2, name: 'Khung Vàng hồng', gold: 110, desc: 'Vàng hồng khắc dây lá mảnh.' },
    { id: 'frame-gold', slot: 'frame', tier: 2, name: 'Khung Vàng', gold: 120, desc: 'Vàng 18K viền vát, bốn viên đá nhỏ.' },
    { id: 'frame-laurel', slot: 'frame', tier: 3, name: 'Khung Nguyệt quế', gold: 300, desc: 'Vòng nguyệt quế vàng buộc nơ tím.' },
    { id: 'frame-quads', slot: 'frame', tier: 4, name: 'Khung Tứ Quý', gold: -1, unlock: 'win-quads', desc: 'Bốn chất bài vàng đính ruby. Chỉ mở khi thắng bằng Tứ quý.' },
    { id: 'frame-crown', slot: 'frame', tier: 4, name: 'Khung Vương miện', gold: 750, desc: 'Vàng chạm trổ, vương miện ruby trên đỉnh.' },
    { id: 'frame-phoenix', slot: 'frame', tier: 5, name: 'Khung Phượng lửa', gold: 1800, desc: 'Đôi cánh lửa hồng ngọc ôm quanh ảnh.' },
    // khung của hệ Rank: không bán, hiện qua frame-rank. week: chỉ dùng tới giờ ghi trong owned
    { id: 'frame-rk0', slot: 'frame', tier: 1, name: 'Khung Rank Đồng', gold: -1, unlock: 'rank', how: 'Nhận sau tuần đầu chơi đủ 30 ván', desc: 'Đồng đỏ khắc vòng nguyệt quế.' },
    { id: 'frame-rk1', slot: 'frame', tier: 2, name: 'Khung Rank Bạc', gold: -1, unlock: 'rank', how: 'Nhận khi lên tới rank 16', desc: 'Bạc chạm hoa văn trên men xanh đêm.' },
    { id: 'frame-rk2', slot: 'frame', tier: 3, name: 'Khung Rank Vàng', gold: -1, unlock: 'rank', how: 'Nhận khi lên tới rank 12', desc: 'Mặt trời vàng 18K nạm ruby.' },
    { id: 'frame-rk3', slot: 'frame', tier: 4, name: 'Khung Rank Bạch kim', gold: -1, unlock: 'rank', how: 'Nhận khi lên tới rank 8', desc: 'Bạch kim đính sao tám cánh ngọc lục bảo.' },
    { id: 'frame-rk4', slot: 'frame', tier: 5, name: 'Khung Rank Kim cương', gold: -1, unlock: 'rank', how: 'Nhận khi lên tới rank 4', desc: 'Vàng trắng nạm kim cương, men tím than.' },
    { id: 'frame-champ', slot: 'frame', tier: 5, name: 'Khung Quán quân', gold: -1, unlock: 'rank', week: 1, how: 'Đứng nhất rank 1, đeo trong một tuần', desc: 'Vương miện kim cương, nguyệt quế vàng trắng và lửa vàng.' },

    { id: 'chip-classic', slot: 'chip', tier: 1, name: 'Chip Cổ điển', gold: 0, desc: 'Bộ chip màu quen thuộc.' },
    { id: 'chip-ivory', slot: 'chip', tier: 1, name: 'Chip Ngà', chips: 40000, desc: 'Ngà trắng sọc nâu gỗ, nhã nhặn.', look: { den: [['#5a3a22', '#a47a52'], ['#6e4a2c', '#c49a6c'], ['#8a6a48', '#dcc2a0'], ['#b8a488', '#f1e8d8'], ['#d8ccb6', '#fffaf0']] } },
    { id: 'chip-jade', slot: 'chip', tier: 2, name: 'Chip Ngọc bích', chips: 120000, desc: 'Ngọc bích xanh chạm mây vàng.', look: { den: [['#0f3d2e', '#2f7a5c'], ['#1b5a42', '#4fa07c'], ['#2e7a5a', '#7ccaa4'], ['#4f9a78', '#a8e6c6'], ['#c9a040', '#fde1a8']] } },
    { id: 'chip-crystal', slot: 'chip', tier: 3, name: 'Chip Pha lê', chips: 300000, desc: 'Pha lê xanh băng, cạnh giác lấp lánh.', look: { den: [['#2a4a7a', '#7ab6f4'], ['#3a6aa8', '#a8d4ff'], ['#5a8ac8', '#cfe8ff'], ['#8ab8e8', '#eef8ff'], ['#c8e4ff', '#ffffff']] } },
    { id: 'chip-obsidian', slot: 'chip', tier: 4, name: 'Chip Obsidian', chips: 620000, desc: 'Đá obsidian đen bóng khảm vàng.', look: { den: [['#0a0a0c', '#c9a040'], ['#18181c', '#dba92c'], ['#26262c', '#fbc543'], ['#34343c', '#fde1a8'], ['#44444c', '#fef4e0']] } },
    { id: 'chip-sun', slot: 'chip', tier: 5, name: 'Chip Mặt trời', chips: 1500000, desc: 'Vàng ròng chạm mặt trời, viền hồng ngọc.', look: { den: [['#8a1c3c', '#fbc543'], ['#b98e24', '#fef4e0'], ['#dba92c', '#fff6dc'], ['#fbc543', '#ffffff'], ['#fde1a8', '#ffffff']] } },

    // quà sự kiện của Card (card/core/sukien.js): không bán, chỉ hiện trong Shop khi đã có
    { id: 'felt-tet', slot: 'felt', tier: 4, name: 'Bàn Sơn mài mai vàng', gold: -1, unlock: 'sukien', how: 'Quà mốc cuối của sự kiện Tết', desc: 'Sơn mài đỏ son khảm hoa mai và mây vàng lá.', look: { c: ['#8a1f24', '#5a1016', '#22060a'], op: .55, rim: 1 } },
    { id: 'back-tet', slot: 'back', tier: 4, name: 'Lưng bài Hoa mai', gold: -1, unlock: 'sukien', how: 'Quà mốc cuối của sự kiện Tết', desc: 'Men đỏ son, bông mai vàng nở giữa cành đào chạm lộng.' },
    { id: 'chip-tet', slot: 'chip', tier: 4, name: 'Chip Mai vàng', gold: -1, unlock: 'sukien', how: 'Quà mốc cuối của sự kiện Tết', desc: 'Sơn mài đỏ và vàng ròng, hoa mai năm cánh giữa tâm.', look: { den: [['#5a0f16', '#fbc543'], ['#8a1c24', '#ffd873'], ['#b32a2c', '#ffe9a8'], ['#d9a03a', '#fff3cc'], ['#f3cf7a', '#b3172c']] } },
    { id: 'frame-tet', slot: 'frame', tier: 4, name: 'Khung Đào mai', gold: -1, unlock: 'sukien', how: 'Quà mốc cuối của sự kiện Tết', desc: 'Vòng vàng quấn hoa đào, hoa mai và đôi đèn lồng đỏ.' }];
  // ---- SHOP PLAZA (docs/KE-HOACH-SHOP.md): khung ở trên + thẻ tên, ảnh đại diện, danh hiệu, nhạc sảnh. Bán ở plaza/shop.js, không hiện trong shop Card.
  // cho: 1 = chưa có hình, chưa bán, chưa hiện (có hình thì bỏ cờ và đặt ra). ra: ngày lên kệ, giảm LAUNCH_OFF trong LAUNCH_DAYS ngày. ach: mở khi đạt thành tựu này (kit/quests.js)
  // file: tệp nhạc tính từ gốc Plaza
  [
    { id: 'card-none', slot: 'card', tier: 1, name: 'Không thẻ', gold: 0, desc: 'Tên để trơn, không có hình nền.' },
    { id: 'card-silk', slot: 'card', tier: 1, name: 'Thẻ Lụa mận', gold: 40, ra: '2026-12-23', desc: 'Lụa tím mận gấp nếp, một đường chỉ vàng.' },
    { id: 'card-slate', slot: 'card', tier: 1, name: 'Thẻ Đá đêm', gold: 40, ra: '2026-12-23', desc: 'Đá phiến đen xanh dưới ánh trăng.' },
    { id: 'card-garden', slot: 'card', tier: 2, name: 'Thẻ Vườn trăng', gold: 110, ra: '2026-12-23', desc: 'Vườn đêm, hoa trắng và đom đóm.' },
    { id: 'card-street', slot: 'card', tier: 2, name: 'Thẻ Phố đèn', gold: 120, ra: '2026-12-23', desc: 'Phố cổ sau mưa, đèn lồng soi mặt đường.' },
    { id: 'card-reef', slot: 'card', tier: 3, name: 'Thẻ Vịnh san hô', gold: 280, ra: '2026-12-23', desc: 'San hô hồng cam trong làn nước xanh ngọc.' },
    { id: 'card-theatre', slot: 'card', tier: 3, name: 'Thẻ Nhà hát', gold: 320, ra: '2026-12-23', desc: 'Khán phòng nhung đỏ, ban công mạ vàng.' },
    { id: 'card-observatory', slot: 'card', tier: 4, name: 'Thẻ Đài thiên văn', gold: 700, ra: '2026-12-23', desc: 'Thiên cầu vàng dưới dải ngân hà.' },
    { id: 'card-palace', slot: 'card', tier: 5, name: 'Thẻ Cung điện', gold: 1600, ra: '2026-12-23', desc: 'Đại sảnh ngọc trai, đèn chùm và bụi vàng.' },
    { id: 'card-a-reef', slot: 'card', tier: 4, name: 'Thẻ Sổ cá đầy', gold: -1, ach: 'a-rk8s', ra: '2026-12-23', desc: 'Tám loài cá bơi quanh rong và ngọc trai.' },
    { id: 'card-a-blocks', slot: 'card', tier: 4, name: 'Thẻ Khối vàng', gold: -1, ach: 'a-bbest', ra: '2026-12-23', desc: 'Khối thủy tinh xếp khít, một hàng phát sáng.' },
    { id: 'card-a-swim', slot: 'card', tier: 4, name: 'Thẻ Hải trình', gold: -1, ach: 'a-sdist', ra: '2026-12-23', desc: 'Đường bơi phát sáng qua hẻm biển sâu.' },
    { id: 'card-a-diamond', slot: 'card', tier: 4, name: 'Thẻ Bậc Kim cương', gold: -1, ach: 'a-rk4', ra: '2026-12-23', desc: 'Tinh thể kim cương trên men tím than.' },

    { id: 'av-s1', slot: 'avatar', tier: 2, name: 'Phi công', gold: 110, ra: '2026-12-23', desc: 'Áo da nâu, kính bay đẩy lên trán.' },
    { id: 'av-s2', slot: 'avatar', tier: 2, name: 'Họa sĩ', gold: 110, ra: '2026-12-23', desc: 'Tóc búi cài cọ, vệt màu còn trên má.' },
    { id: 'av-s3', slot: 'avatar', tier: 2, name: 'Người làm vườn đêm', gold: 120, ra: '2026-12-23', desc: 'Khăn lụa xanh rêu, hoa trắng bên tai.' },
    { id: 'av-s4', slot: 'avatar', tier: 3, name: 'Nhạc trưởng', gold: 280, ra: '2026-12-23', desc: 'Tóc bạc, áo đuôi tôm, ánh đèn sân khấu.' },
    { id: 'av-s5', slot: 'avatar', tier: 3, name: 'Thuyền trưởng', gold: 300, ra: '2026-12-23', desc: 'Áo hải quân xanh đậm, khuy vàng.' },
    { id: 'av-s6', slot: 'avatar', tier: 4, name: 'Nữ hoàng dạ tiệc', gold: 650, ra: '2026-12-23', desc: 'Váy rượu vang, vương miện mảnh và ngọc trai.' },

    { id: 'nhac-plaza', slot: 'music', tier: 1, name: 'Nhạc LUMA World', gold: 0, desc: 'Bài quen thuộc của sảnh.', file: 'audio/bgm-plaza.m4a' },
    { id: 'nhac-card', slot: 'music', tier: 1, name: 'Đĩa LUMA CARD', gold: 40, ra: '2026-12-22', desc: 'Nhạc bàn bài, nghe ngay ở sảnh.', file: 'poker/audio/bgm-card.m4a' },
    { id: 'nhac-blocks', slot: 'music', tier: 1, name: 'Đĩa LUMA BLOCKS', gold: 40, ra: '2026-12-22', desc: 'Nhạc chờ của LUMA BLOCKS.', file: 'blocks/audio/bgm-sanh.m4a' },
    { id: 'nhac-bonbon', slot: 'music', tier: 1, name: 'Đĩa LUMA BONBON', gold: 40, ra: '2026-12-22', desc: 'Nhạc bản đồ của LUMA BONBON.', file: 'bonbon/audio/bgm-ban-do.m4a' },
    { id: 'nhac-trang', slot: 'music', tier: 3, name: 'Đĩa Vườn trăng', gold: 280, ra: '2026-12-23', desc: 'Đàn tranh, sáo trúc và piano trong vườn đêm.', file: 'audio/bgm-trang.m4a' },
    { id: 'nhac-davu', slot: 'music', tier: 3, name: 'Đĩa Dạ vũ', gold: 280, ra: '2026-12-23', desc: 'Điệu valse đàn dây giữa cung điện đèn vàng.', file: 'audio/bgm-davu.m4a' },

    // danh hiệu: chỉ có bằng thành tựu, không bán (Sếp duyệt 22/12)
    { id: 'title-none', slot: 'title', tier: 1, name: 'Không danh hiệu', gold: 0, desc: 'Chỉ hiện tên.' },
    { id: 'title-regular', slot: 'title', tier: 1, name: 'Khách quen', gold: -1, ach: 'a-ci21', desc: 'Tuần nào cũng ghé chơi.' },
    { id: 'title-host', slot: 'title', tier: 2, name: 'Quảng giao', gold: -1, ach: 'a-fr5', desc: 'Đi đâu cũng có bạn.' },
    { id: 'title-diver', slot: 'title', tier: 2, name: 'Thợ lặn', gold: -1, ach: 'a-s50', desc: 'Quen từng dòng nước.' },
    { id: 'title-tank', slot: 'title', tier: 2, name: 'Chủ trại', gold: -1, ach: 'a-rtank', desc: 'Ba hồ cá, hồ nào cũng đẹp.' },
    { id: 'title-stack', slot: 'title', tier: 2, name: 'Thợ xếp khối', gold: -1, ach: 'a-b500', desc: 'Năm trăm dòng đã xóa.' },
    { id: 'title-candy', slot: 'title', tier: 2, name: 'Thợ kẹo', gold: -1, ach: 'a-n20', desc: 'Hai mươi màn kẹo đã qua.' },
    { id: 'title-bluff', slot: 'title', tier: 3, name: 'Kẻ tố láo', gold: -1, ach: 'a-bluff', desc: 'Bài yếu mà vẫn ăn pot.' },
    { id: 'title-sprint', slot: 'title', tier: 3, name: 'Tay tốc độ', gold: -1, ach: 'a-bsprint', desc: 'Bốn mươi hàng dưới hai phút.' },
    { id: 'title-champ', slot: 'title', tier: 4, name: 'Vua Sit & Go', gold: -1, ach: 'a-sng10', desc: 'Mười lần đứng đầu giải.' },
    { id: 'title-top', slot: 'title', tier: 5, name: 'Đỉnh bảng', gold: -1, ach: 'a-rk1', desc: 'Đã lên tới rank 1.' },
    // nội thất Sảnh 3D (sanh3d/phong.js đổi màu và chất liệu): chỉ mình thấy, không nằm trong look
    { id: 'room-none', slot: 'room', tier: 1, name: 'Nội thất gốc', gold: 0, desc: 'Sofa đỏ rượu, ghế mận và gỗ nâu quen thuộc.' },
    { id: 'room-jade', slot: 'room', tier: 3, name: 'Nội thất Ngọc lục', gold: 320, ra: '2026-12-23', desc: 'Nhung xanh ngọc lục, đồng cổ và mặt gỗ khảm ngọc cho Sảnh 3D.' },
    { id: 'room-night', slot: 'room', tier: 4, name: 'Nội thất Đêm lam', gold: 720, ra: '2026-12-23', desc: 'Nhung lam đêm, bạch kim, đá thanh kim và thảm sao cho Sảnh 3D.' },
    { id: 'room-gold', slot: 'room', tier: 5, name: 'Nội thất Hoàng kim', gold: 1800, ra: '2026-12-23', desc: 'Nhung sâm-panh, vàng đậm, đá đen vân vàng và thảm mặt trời cho Sảnh 3D.' },
    // dáng bể kính ở Sảnh 3D (sanh3d/be-canh.js), lối vào Reef: chỉ mình thấy; đổi dáng không đụng tới cá trong bể
    { id: 'tank-none', slot: 'tank', tier: 1, name: 'Bể Trụ kính', gold: 0, desc: 'Trụ kính tròn nắp vàng, có sẵn trong Sảnh 3D.' },
    { id: 'tank-cong', slot: 'tank', tier: 3, name: 'Bể Kính cong', gold: 320, ra: '2026-12-24', desc: 'Kính cong rộng, miệng hở thấy mặt nước, bệ nan vàng cho Sảnh 3D.' },
    { id: 'tank-cau', slot: 'tank', tier: 4, name: 'Bể Cầu ngọc', gold: 650, ra: '2026-12-24', desc: 'Quả cầu thủy tinh đặt trên đài vỏ sò vàng cho Sảnh 3D.' },
    // thú nuôi Sảnh 3D (sanh3d/thu.js): mỗi con một ô riêng nên nuôi cả hai được; mã -none là đang cất, không hiện trong shop
    { id: 'parrot-none', slot: 'parrot', tier: 1, name: 'Không nuôi vẹt', gold: 0, desc: 'Cọc đậu cạnh quầy để trống.' },
    { id: 'pet-parrot', slot: 'parrot', tier: 3, name: 'Vẹt lam vàng', gold: 320, ra: '2026-12-23', desc: 'Đậu cạnh quầy Shop trong Sảnh 3D, chạm vào thì vỗ cánh.' },
    { id: 'cat-none', slot: 'cat', tier: 1, name: 'Không nuôi mèo', gold: 0, desc: 'Sofa chỉ có gối.' },
    { id: 'pet-cat', slot: 'cat', tier: 4, name: 'Mèo đen', gold: 650, ra: '2026-12-23', desc: 'Nằm trên sofa trong Sảnh 3D, chạm vào thì ngẩng đầu vẫy đuôi.' },
    // nhắn tin bạn bè (plaza/nhan-tin.js, máy chủ server/src/friends.js): kiểu bong bóng đeo một, gói nhãn dán mua là có
    { id: 'bubble-none', slot: 'bubble', tier: 1, name: 'Chữ nổi', gold: 0, desc: 'Tin nhắn hiện như bình thường.' },
    { id: 'bubble-night', slot: 'bubble', tier: 1, name: 'Bong bóng Đêm', gold: 40, ra: '2026-12-23', desc: 'Nền lam đêm viền sáng, người nhận cũng thấy.' },
    { id: 'bubble-velvet', slot: 'bubble', tier: 2, name: 'Bong bóng Nhung đỏ', gold: 110, ra: '2026-12-23', desc: 'Nhung rượu vang viền chỉ vàng, người nhận cũng thấy.' },
    { id: 'bubble-pearl', slot: 'bubble', tier: 2, name: 'Bong bóng Ngọc trai', gold: 120, ra: '2026-12-23', desc: 'Ngọc trai sáng ánh hồng xanh, người nhận cũng thấy.' },
    // bộ icon chung (kit/icons.js, bảng BO): tim, sao, bánh răng ở mọi game có dùng; chỉ mình thấy, chỉ để đẹp
    { id: 'icon-ruby', slot: 'icon', tier: 1, name: 'Bộ icon Ruby', gold: 0, desc: 'Tim ruby, sao và bánh răng vàng quen thuộc.' },
    { id: 'icon-jade', slot: 'icon', tier: 2, name: 'Bộ icon Ngọc bích', gold: 110, ra: '2026-12-24', desc: 'Tim, sao, bánh răng ngọc bích viền vàng trong Swim, Reef, Slice, ROE và Blocks.' },
    { id: 'icon-thach', slot: 'icon', tier: 2, name: 'Bộ icon Thạch anh', gold: 120, ra: '2026-12-24', desc: 'Tim, sao thạch anh tím, viền vàng hồng trong Swim, Reef, Slice, ROE và Blocks.' },
    { id: 'icon-dem', slot: 'icon', tier: 3, name: 'Bộ icon Pha lê đêm', gold: 280, ra: '2026-12-24', desc: 'Pha lê lam cắt mặt, viền bạch kim trong Swim, Reef, Slice, ROE và Blocks.' },
    { id: 'stk-cat', slot: 'sticker', tier: 2, name: 'Nhãn dán Mèo đen', gold: 110, ra: '2026-12-23', desc: 'Sáu nhãn dán mèo đen để gửi bạn bè.' },
    { id: 'stk-parrot', slot: 'sticker', tier: 3, name: 'Nhãn dán Vẹt và Mèo', gold: 280, ra: '2026-12-23', desc: 'Tám nhãn dán vẹt lam vàng, có cả mèo đen, để gửi bạn bè.' }
  ].forEach(function (c) { COSMETIC.push(c); });
  var PLAZA = ['frame', 'card', 'avatar', 'title', 'music', 'room', 'tank', 'parrot', 'cat', 'bubble', 'sticker', 'icon'];     // các loại món thuộc Shop Plaza
  var isPlaza = function (c) { return !!c && PLAZA.indexOf(c.slot) >= 0; };
  var DEFAULT = { back: 'back-classic', felt: 'felt-stone', frame: 'frame-rank', chip: 'chip-classic', card: 'card-none', title: 'title-none', music: 'nhac-plaza', room: 'room-none', tank: 'tank-none', parrot: 'parrot-none', cat: 'cat-none', bubble: 'bubble-none', icon: 'icon-ruby' };   // ảnh đại diện nằm ở lpAvatar, không ở đây
  // bộ trọn gói: mua cả bộ rẻ hơn BUNDLE_OFF (chỉ tính món chưa có)
  var BUNDLES = [
    { id: 'b-night', tier: 4, name: 'Bộ Hoàng kim Đêm', items: ['felt-onyx', 'back-ruby', 'chip-obsidian'] },
    { id: 'b-garden', tier: 3, name: 'Bộ Vườn ngọc', items: ['felt-emerald', 'back-peacock', 'chip-crystal'] },
    { id: 'b-cosmos', tier: 5, name: 'Bộ Thiên hà', items: ['felt-nebula', 'back-celestial', 'chip-sun'] }];
  var PBUNDLES = [                                               // trọn bộ của Shop Plaza; còn món chưa có hình thì cả bộ chưa bán
    { id: 'pb-garden', tier: 3, name: 'Bộ Vườn đêm', items: ['frame-laurel', 'card-garden', 'av-s3'] },
    { id: 'pb-palace', tier: 5, name: 'Bộ Cung điện', items: ['frame-crown', 'card-palace', 'av-s6'] }];
  var BUNDLE_OFF = .2, FEAT_OFF = .2, FEAT_N = 3, LAUNCH_OFF = .2, LAUNCH_DAYS = 14, WEEK_OFF = .2, WEEK_N = 2;

  // ---- nhiệm vụ ----
  // Sự kiện ghi nhận: hand (chơi xong 1 ván), win (thắng pot), sd (thắng khi lật bài), allin (thắng ván có all-in),
  //   cat5..cat8 (thắng bằng Thùng/Cù lũ/Tứ quý/TPS), sng (chơi xong 1 Sit & Go), sngTop (vào top nhận thưởng), sngWin,
  //   throw (ném đồ), coach (xem lại một ván với Thầy), bluff (thắng mà bài yếu hơn người bỏ), fold7 (bỏ bài đúng theo Thầy)
  var DAILY_POOL = [
    { id: 'd-hand', ev: 'hand', n: 15, label: 'Chơi 15 ván', chips: 8000 },
    { id: 'd-win', ev: 'win', n: 5, label: 'Thắng 5 pot', chips: 9000 },
    { id: 'd-sd', ev: 'sd', n: 2, label: 'Thắng 2 ván khi lật bài', chips: 9000 },
    { id: 'd-sng', ev: 'sng', n: 1, label: 'Chơi xong 1 Sit & Go', chips: 14000 },
    { id: 'd-top', ev: 'sngTop', n: 1, label: 'Vào top nhận thưởng một Sit & Go', chips: 16000 },
    { id: 'd-allin', ev: 'allin', n: 1, label: 'Thắng một ván có all-in', chips: 9000 },
    { id: 'd-throw', ev: 'throw', n: 3, label: 'Ném đồ 3 lần', chips: 6000 },
    { id: 'd-coach', ev: 'coach', n: 1, label: 'Xem lại một ván cùng AI Tool', chips: 8000 },
    { id: 'd-flush', ev: 'cat5', n: 1, label: 'Thắng bằng Thùng trở lên', chips: 14000 }];
  var MAIN = [ // nhiệm vụ chính: làm theo thứ tự, dẫn người mới đi hết các phần của game
    { id: 'm1', ev: 'hand', n: 1, label: 'Chơi ván đầu tiên', chips: 21000 },
    { id: 'm2', ev: 'win', n: 1, label: 'Thắng pot đầu tiên', chips: 21000 },
    { id: 'm3', ev: 'coach', n: 1, label: 'Xem lại một ván cùng AI Tool', chips: 21000 },
    { id: 'm4', ev: 'sng', n: 1, label: 'Chơi xong một Sit & Go', chips: 42000 },
    { id: 'm5', ev: 'sd', n: 5, label: 'Thắng 5 ván khi lật bài', chips: 29000 },
    { id: 'm6', ev: 'sngTop', n: 1, label: 'Vào top nhận thưởng Sit & Go', chips: 68000 },
    { id: 'm7', ev: 'throw', n: 1, label: 'Ném đồ vào một người chơi', chips: 16000 },
    { id: 'm8', ev: 'sngWin', n: 1, label: 'Vô địch một Sit & Go', chips: 130000 }];
  var SIDE = [ // nhiệm vụ phụ / thành tích: làm lúc nào cũng được
    { id: 'a-hands100', ev: 'hand', n: 100, label: 'Chơi 100 ván', chips: 30000 },
    { id: 'a-hands1000', ev: 'hand', n: 1000, label: 'Chơi 1.000 ván', chips: 150000 },
    { id: 'a-fh', ev: 'cat6', n: 1, label: 'Thắng bằng Cù lũ', chips: 15000 },
    { id: 'win-quads', ev: 'cat7', n: 1, label: 'Thắng bằng Tứ quý', chips: 40000, unlocks: 'frame-quads' },
    { id: 'a-sf', ev: 'cat8', n: 1, label: 'Thắng bằng Thùng phá sảnh', chips: 100000 },
    { id: 'a-bluff', ev: 'bluff', n: 3, label: 'Tố láo thắng 3 ván', chips: 25000 },
    { id: 'a-sng10', ev: 'sngWin', n: 10, label: 'Vô địch 10 Sit & Go', chips: 120000 }];

  function fresh() {
    return { v: 2, chips: START_CHIPS, gold: 0, earnedGold: 0, earnedChips: START_CHIPS, owned: {}, eq: Object.assign({}, DEFAULT),
      login: { day: '', streak: 0 }, bail: { day: '', n: 0, at: 0 }, stats: {},
      daily: { day: '', ids: [], prog: {}, claimed: {} }, main: { i: 0, prog: 0 }, side: { prog: {}, claimed: {} },
      chest: { at: 0 }, slot: { day: '', free: 0 }, league: { week: '', tier: 0, earn: 0 } /* hạng cũ, chỉ để quy đổi sang rank */, guess: { day: '', free: 0, last: [] }, frRk: 1 /* khung đã theo rank */ };
  }
  function dayNum(d) { var p = String(d).split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5); }
  // vàng: trả lỗi (chuỗi) nếu không đủ
  function spendGold(s, n) { n = Math.floor(n); if (!(n >= 0)) return 'Số vàng không hợp lệ'; if (n > (s.gold || 0)) return 'Thiếu ' + (n - (s.gold || 0)) + ' vàng'; s.gold -= n; return null; }
  function addChips(s, n) { s.chips += n; if (n > 0) s.earnedChips += n; }

  function login(s, today) {
    if (s.login.day === today) return null;
    var cont = s.login.day && dayNum(today) - dayNum(s.login.day) === 1, streak = cont ? s.login.streak + 1 : 1, g = LOGIN[(streak - 1) % LOGIN.length];
    s.days = (s.days || 0) + 1;
    s.login = { day: today, streak: streak }; addChips(s, g.chips); return { day: streak, chips: g.chips };
  }
  function bailout(s, today, now) {
    if (s.chips >= BAIL.below) return 'Bạn còn đủ chip';
    if (s.bail.day !== today) s.bail = { day: today, n: 0, at: 0 };
    if (s.bail.n >= BAIL.perDay) return 'Hôm nay đã nhận đủ ' + BAIL.perDay + ' lần cứu trợ';
    if (now - s.bail.at < BAIL.gapMs) return 'Chờ thêm ' + Math.ceil((BAIL.gapMs - (now - s.bail.at)) / 60e3) + ' phút';
    s.bail.n++; s.bail.at = now; addChips(s, BAIL.amount); return null;
  }
  // chip: trả lỗi (chuỗi) nếu không đủ
  function spendChips(s, n) { if (n > s.chips) return 'Thiếu ' + (n - s.chips).toLocaleString('vi-VN') + ' chip'; s.chips -= n; return null; }
  // giá ném = món.bb × big blind của bàn (tối thiểu 100 chip)
  function throwCost(id, bb) { var it = THROW.filter(function (x) { return x.id === id; })[0]; return it ? it.bb * Math.max(100, Math.floor(bb) || 0) : 0; }
  function throwItem(s, id, bb, today) {
    var it = THROW.filter(function (x) { return x.id === id; })[0]; if (!it) return 'Không có món này';
    var e = spendChips(s, throwCost(id, bb)); if (e) return e;
    record(s, today || null, { throw: 1 }); return null;
  }
  function item(id) { return COSMETIC.filter(function (x) { return x.id === id; })[0]; }
  function owns(s, id) { var it = item(id); return !!it && ((!it.chips && it.gold === 0) || (it.week ? s.owned[id] > Date.now() : !!s.owned[id])); }
  // món nổi bật hôm nay: FEAT_N món tầng ≥3 của Card, xoay theo ngày UTC (cùng ngày ra cùng bộ, máy chủ tính giống)
  function featured(day) {
    var pool = COSMETIC.filter(function (c) { return c.tier >= 3 && c.chips > 0 && !isPlaza(c); }), d = dayNum(day), out = [], i = 0;
    while (out.length < FEAT_N && i < 50) { var c = pool[(d * 5 + i * 7) % pool.length]; if (out.indexOf(c.id) < 0) out.push(c.id); i++; }
    return out;
  }
  function isNew(it, day) { var k = it.ra && day ? dayNum(day) - dayNum(it.ra) : -1; return k >= 0 && k < LAUNCH_DAYS; }
  // Shop Plaza: WEEK_N món giảm giá trong tuần, đổi 0 giờ UTC thứ Hai, đi hết lượt mọi món rồi lặp lại. Món đang giá ra mắt thì bỏ qua
  function weekly(day) {
    var wk = Math.floor((dayNum(day) + 3) / 7), mon = new Date((wk * 7 - 3) * 864e5).toISOString().slice(0, 10), out = [], i;
    var pool = COSMETIC.filter(function (c) { return isPlaza(c) && c.gold > 0 && !c.cho && !(c.ra && dayNum(mon) - dayNum(c.ra) < LAUNCH_DAYS); });
    // xếp xen kẽ món rẻ và món đắt để hai món trong tuần không cùng tầm giá
    pool.sort(function (a, b) { return a.gold - b.gold || (a.id < b.id ? -1 : 1); }); var h = Math.ceil(pool.length / 2), mix = [];
    for (i = 0; i < h; i++) { mix.push(pool[i]); if (pool[i + h]) mix.push(pool[i + h]); }
    for (i = 0; i < Math.min(WEEK_N, mix.length); i++) out.push(mix[(wk * WEEK_N + i) % mix.length].id);
    return out;
  }
  // giá một món: {cur:'gold'|'chips', n, was} (was = giá gốc khi đang giảm). day = ngày UTC 'YYYY-MM-DD' (để tính món nổi bật)
  // app 'card': đồ Plaza (khung, ảnh đại diện…) trả bằng Chip
  function price(id, day, app) {
    var it = item(id); if (!it) return null;
    if (it.chips) { var ft = day && featured(day).indexOf(id) >= 0; return { cur: 'chips', n: Math.round(it.chips * (ft ? 1 - FEAT_OFF : 1)), was: ft ? it.chips : 0 }; }
    if (app === 'card' && it.gold > 0) { var v = price(id, day); return { cur: 'chips', n: v.n * ITEM_CHIPS, was: v.was * ITEM_CHIPS }; }
    if (!(it.gold > 0)) return { cur: 'gold', n: it.gold, was: 0 };
    if (isPlaza(it)) {                                            // hai kiểu giảm không cộng dồn
      var off = day && isNew(it, day) ? LAUNCH_OFF : day && weekly(day).indexOf(id) >= 0 ? WEEK_OFF : 0;
      return { cur: 'gold', n: Math.round(it.gold * (1 - off)), was: off ? it.gold : 0 };
    }
    return { cur: 'gold', n: it.gold, was: 0 };
  }
  // nhãn dán: mã → gói và chữ đi kèm (chữ này cũng là tin thay thế cho máy khách cũ). Hình: img/stk/<mã>.webp (tools/ve-nhan-dan.js)
  var STICKER = {};
  [['stk-cat', [['meo-chao', 'Chào bạn'], ['meo-thuong', 'Thương ghê'], ['meo-ngu', 'Ngủ ngon'], ['meo-ua', 'Ủa?'], ['meo-gg', 'GG'], ['meo-buon', 'Buồn ghê']]],
    ['stk-parrot', [['vet-vao', 'Vào chơi!'], ['vet-hay', 'Hay quá!'], ['vet-doi', 'Đợi xíu'], ['vet-haha', 'Haha'], ['vet-dinh', 'Đỉnh quá'], ['vet-bye', 'Tạm biệt'], ['doi-choi', 'Chơi tiếp!'], ['doi-on', 'Cảm ơn nhé']]]]
    .forEach(function (g) { g[1].forEach(function (x) { STICKER[x[0]] = { pack: g[0], name: x[1] }; }); });
  function sticker(k) { return typeof k === 'string' && Object.prototype.hasOwnProperty.call(STICKER, k) ? STICKER[k] : null; }
  function bubble(k) { var it = typeof k === 'string' && item(k); return it && it.slot === 'bubble' && k !== DEFAULT.bubble ? k : ''; }
  function buy(s, id, day, app) {
    var it = item(id); if (!it) return 'Không có món này'; if (owns(s, id)) return 'Đã có';
    if (it.cho) return 'Món này chưa bán';
    if (!it.chips && it.gold < 0) return 'Chỉ mở được bằng thành tích';
    var p = price(id, day, app), e = p.cur === 'chips' ? spendChips(s, p.n) : spendGold(s, p.n); if (e) return e;
    s.owned[id] = 1; return null;
  }
  // quà ghé Shop Plaza lần đầu: một thẻ tên tầng Thường
  function giftable(id) { var it = item(id); return !!it && it.slot === 'card' && it.tier === 1 && it.gold > 0 && !it.cho; }
  function gift(s, id) { if (s.gift) return 'Đã nhận quà rồi'; if (!giftable(id)) return 'Món này không nằm trong quà'; if (owns(s, id)) return 'Đã có'; s.gift = 1; s.owned[id] = 1; return null; }
  function bundleReady(b) { return b.items.every(function (k) { return !item(k).cho; }); }
  function bundle(id) { return BUNDLES.concat(PBUNDLES).filter(function (b) { return b.id === id; })[0]; }
  // giá bộ: tổng giá các món chưa có, giảm BUNDLE_OFF. Bộ của Card trả Chip, bộ Plaza trả Vàng. {cur, n, was: tổng giá gốc, left: số món chưa có}
  // Bộ của Shop Plaza giảm trên giá lẻ của ngày đó (day), để lúc nào cũng rẻ hơn mua từng món
  function bundlePrice(s, id, day, app) {
    var b = bundle(id); if (!b) return null; var sum = 0, le = 0, left = 0;
    b.items.forEach(function (k) { if (!owns(s, k)) { var it = item(k); sum += it.chips || it.gold; le += isPlaza(it) ? price(k, day).n : it.chips; left++; } });
    if (app === 'card' && PBUNDLES.indexOf(b) >= 0) return { cur: 'chips', n: Math.round(le * (1 - BUNDLE_OFF)) * ITEM_CHIPS, was: sum * ITEM_CHIPS, left: left };
    return { cur: BUNDLES.indexOf(b) >= 0 ? 'chips' : 'gold', n: Math.round(le * (1 - BUNDLE_OFF)), was: sum, left: left };
  }
  function buyBundle(s, id, day, app) {
    var p = bundlePrice(s, id, day, app); if (!p) return 'Không có bộ này'; if (!bundleReady(bundle(id))) return 'Bộ này chưa bán'; if (!p.left) return 'Đã có cả bộ';
    var e = p.cur === 'chips' ? spendChips(s, p.n) : spendGold(s, p.n); if (e) return e;
    bundle(id).items.forEach(function (k) { s.owned[k] = 1; }); return null;
  }
  function equip(s, id) { var it = item(id); if (!it) return 'Không có món này'; if (!owns(s, id)) return 'Chưa sở hữu'; if (it.week && s.eq[it.slot] !== id) s.eqBack = s.eq[it.slot]; s.eq[it.slot] = id; s.eqAt = Date.now(); return null; }   // eqAt: lần đổi đồ gần nhất, để tab cũ không ghi đè

  // món mượn theo tuần đã hết hạn: đeo lại món trước đó
  function unequip(s, slot) { var b = item(s.eqBack); s.eq[slot] = b && b.slot === slot && !b.week && owns(s, b.id) ? b.id : DEFAULT[slot]; s.eqAt = Date.now(); }

  // hình khung đang hiện quanh ảnh: '' là không khung. Theo rank thì lấy khung của bậc hiện tại, đang là Quán quân thì khung Quán quân
  function frameOf(s, rank) {
    var f = s.eq.frame; if (f === 'frame-none') return '';
    if (f !== 'frame-rank' && item(f) && owns(s, f)) return f;
    return owns(s, 'frame-champ') ? 'frame-champ' : 'frame-rk' + Math.floor((20 - Math.max(1, Math.min(20, Math.floor(rank) || 20))) / 4);
  }

  // ---- đồ đang đeo gửi cho người khác xem: {fr: khung, cd: thẻ tên, tt: danh hiệu}. 'frame-rank' để nguyên, máy người xem tự vẽ theo rank ----
  function look(s, rank) {
    var fr = s.eq.frame === 'frame-rank' ? (owns(s, 'frame-champ') ? 'frame-champ' : 'frame-rank') : frameOf(s, rank) || 'frame-none';
    return cleanLook({ fr: fr, cd: s.eq.card, tt: s.eq.title });
  }
  // chỉ giữ mã có thật và đúng loại; món mặc định của thẻ và danh hiệu thì bỏ cho gọn
  function cleanLook(o) {
    var out = {}, k = { fr: 'frame', cd: 'card', tt: 'title' };
    Object.keys(k).forEach(function (f) { var it = o && typeof o[f] === 'string' && item(o[f]); if (it && it.slot === k[f] && !it.cho && (f === 'fr' || it.id !== DEFAULT[k[f]])) out[f] = it.id; });
    return out;
  }
  // hình khung cần vẽ cho một người khác: '' là để trơn. Hồ sơ cũ chưa có mã khung: có rank thì vẽ khung theo rank
  function frameSee(fr, rank) {
    if (fr === 'frame-none' || (!fr && !(rank >= 1))) return '';
    if (fr && fr !== 'frame-rank' && item(fr)) return fr;
    return 'frame-rk' + Math.floor((20 - Math.max(1, Math.min(20, Math.floor(rank) || 20))) / 4);
  }
  // đồ đeo của người máy, cố định theo mã người: phần lớn để khung rank, một ít đeo khung mua, thẻ và danh hiệu
  function botLook(seed) {
    var g = seeded('deo:' + seed), x = g(), pick = function (a) { return a[Math.floor(g() * a.length)]; }, on = function (slot, max) { return COSMETIC.filter(function (c) { return c.slot === slot && !c.cho && c.id !== DEFAULT[slot] && c.unlock !== 'rank' && c.unlock !== 'sukien' && c.id !== 'frame-none' && c.tier <= max; }).map(function (c) { return c.id; }); };
    var fr = x < .7 ? 'frame-rank' : x < .76 ? 'frame-none' : pick(on('frame', x < .97 ? 3 : 4)), cd = g() < .4 ? pick(on('card', g() < .9 ? 3 : 4)) : '', tt = g() < .35 ? pick(on('title', 3)) : '';
    return cleanLook({ fr: fr, cd: cd, tt: tt });
  }

  // 3 nhiệm vụ ngày, chọn theo ngày (cùng ngày ra cùng bộ, khỏi lưu ngẫu nhiên)
  // mỗi ngày một việc dễ, một việc vừa, một việc khó, để ngày nào cũng mở được rương
  var DAILY_NHOM = [['d-hand', 'd-win', 'd-throw'], ['d-sd', 'd-allin', 'd-coach'], ['d-sng', 'd-flush', 'd-top']], DAILY_CHEST = 12000;
  function dailyIds(today) { var d = dayNum(today); return [DAILY_NHOM[0][d % 3], DAILY_NHOM[1][(d + Math.floor(d / 3)) % 3], DAILY_NHOM[2][(2 * d + Math.floor(d / 9)) % 3]]; }
  // việc và rương của hôm trước đã xong mà quên nhận: dồn vào daily.no, không mất
  function dailyNo(D) { var no = Math.max(0, Math.floor(+D.no) || 0), du = 0, ids = D.ids || []; ids.forEach(function (id) { var q = find(DAILY_POOL, id); if (!q) return; if (D.claimed[id]) du++; else if ((D.prog[id] || 0) >= q.n) { du++; no += q.chips; } }); return no + (ids.length && du === ids.length && !D.ruong ? DAILY_CHEST : 0); }
  function dailyDay(s, today) { if (s.daily.day !== today) { var no = dailyNo(s.daily); s.daily = { day: today, ids: dailyIds(today), prog: {}, claimed: {} }; if (no) s.daily.no = no; } return s.daily; }
  // Ghi nhận sự kiện: counts = {hand:1, win:1, …}
  function record(s, today, counts) {
    Object.keys(counts).forEach(function (k) { s.stats[k] = (s.stats[k] || 0) + counts[k]; });
    if (counts.cat7) s.owned['frame-quads'] = 1;   // nhiệm vụ nay ở Plaza chung; khung Tứ quý mở thẳng khi thắng bằng Tứ quý
    if (today) { var D = dailyDay(s, today); D.ids.forEach(function (id) { var q = find(DAILY_POOL, id); if (counts[q.ev]) D.prog[id] = Math.min(q.n, (D.prog[id] || 0) + counts[q.ev]); }); }
    var m = MAIN[s.main.i]; if (m && counts[m.ev]) s.main.prog = Math.min(m.n, s.main.prog + counts[m.ev]);
    SIDE.forEach(function (q) { if (counts[q.ev]) s.side.prog[q.id] = Math.min(q.n, (s.side.prog[q.id] || 0) + counts[q.ev]); });
  }
  function find(list, id) { return list.filter(function (q) { return q.id === id; })[0]; }
  function quests(s, today) {
    var D = dailyDay(s, today), m = MAIN[s.main.i];
    return {
      daily: D.ids.map(function (id) { var q = find(DAILY_POOL, id); return Object.assign({}, q, { prog: D.prog[id] || 0, claimed: !!D.claimed[id] }); }),
      main: m ? Object.assign({}, m, { prog: s.main.prog, step: s.main.i + 1, of: MAIN.length }) : null,
      side: SIDE.map(function (q) { return Object.assign({}, q, { prog: s.side.prog[q.id] || 0, claimed: !!s.side.claimed[q.id] }); })
    };
  }
  // nhận thưởng: kind 'daily' | 'main' | 'side'. Trả về {chips} hoặc null
  function claim(s, today, kind, id) {
    var q;
    if (kind === 'daily') { var D = dailyDay(s, today); q = find(DAILY_POOL, id); if (!q || D.ids.indexOf(id) < 0 || D.claimed[id] || (D.prog[id] || 0) < q.n) return null; D.claimed[id] = 1; }
    else if (kind === 'main') { q = MAIN[s.main.i]; if (!q || q.id !== id || s.main.prog < q.n) return null; s.main = { i: s.main.i + 1, prog: 0 }; }
    else if (kind === 'side') { q = find(SIDE, id); if (!q || s.side.claimed[id] || (s.side.prog[id] || 0) < q.n) return null; s.side.claimed[id] = 2; if (q.unlocks) s.owned[q.unlocks] = 1; }
    else return null;
    if (q.chips) addChips(s, q.chips);
    return { chips: q.chips || 0 };
  }

  // ---- két chip: miễn phí mỗi 2 giờ ----
  var CHEST = { gapMs: 2 * 3600e3, chips: 4000 };
  function chestLeft(s, now) { return Math.max(0, (s.chest.at || 0) + CHEST.gapMs - now); }
  function openChest(s, now) { if (chestLeft(s, now) > 0) return null; s.chest.at = now; addChips(s, CHEST.chips); return CHEST.chips; }

  // ---- mini-game máy xèng LUMA: 3 cuộn × 3 hàng, 5 đường (3 hàng + 2 chéo). Chip ảo. ----
  // Ô sinh độc lập theo trọng số. Trả thưởng theo lần cược mỗi đường (lb = tổng cược / 5).
  //  3 ô giống nhau trên đường: PAY3; 2 ô đầu giống nhau: PAY2. Kiểm tỉ lệ trả trong selftest (~90–96%).
  var SYM = ['J', 'Q', 'K', 'A', 'chip', 'gem', 'luma'];
  var WEIGHT = [30, 26, 22, 18, 10, 6, 3];
  var PAY3 = { J: 12, Q: 18, K: 28, A: 40, chip: 80, gem: 200, luma: 1000 };
  var PAY2 = { J: 0, Q: 0, K: 1, A: 1, chip: 2, gem: 4, luma: 10 };
  var LINES = [[[0, 0], [1, 0], [2, 0]], [[0, 1], [1, 1], [2, 1]], [[0, 2], [1, 2], [2, 2]], [[0, 0], [1, 1], [2, 2]], [[0, 2], [1, 1], [2, 0]]];
  var SLOT = { bets: [500, 1000, 2500, 5000, 10000], freePerDay: 3, freeBet: 1000, SYM: SYM, WEIGHT: WEIGHT, PAY3: PAY3, PAY2: PAY2, LINES: LINES };
  function pick(rng) { var t = 0, i, W = 0; for (i = 0; i < WEIGHT.length; i++) W += WEIGHT[i]; var r = rng() * W; for (i = 0; i < WEIGHT.length; i++) { t += WEIGHT[i]; if (r < t) return SYM[i]; } return SYM[0]; }
  // grid[c][r]; trả {grid, lines:[{k, sym, n, win}], win}
  function slotEval(grid, bet) {
    var lb = bet / 5, out = [], tot = 0;
    LINES.forEach(function (L, k) {
      var a = grid[L[0][0]][L[0][1]], b = grid[L[1][0]][L[1][1]], c = grid[L[2][0]][L[2][1]], w = 0, n = 0;
      if (a === b && b === c) { w = PAY3[a] * lb; n = 3; } else if (a === b && PAY2[a]) { w = PAY2[a] * lb; n = 2; }
      if (w) { out.push({ k: k, sym: a, n: n, win: Math.round(w) }); tot += Math.round(w); }
    });
    return { grid: grid, lines: out, win: tot };
  }
  function slotFree(s, today) { if (s.slot.day !== today) s.slot = { day: today, free: SLOT.freePerDay }; return s.slot.free; }
  // bet = tổng cược (một trong SLOT.bets). free = dùng lượt miễn phí. Trả lỗi (chuỗi) hoặc kết quả.
  function spin(s, today, bet, rng, free) {
    rng = rng || Math.random;
    if (free) { if (slotFree(s, today) <= 0) return 'Hết lượt quay miễn phí hôm nay'; s.slot.free--; bet = SLOT.freeBet; }
    else { if (SLOT.bets.indexOf(bet) < 0) return 'Mức cược không hợp lệ'; var e = spendChips(s, bet); if (e) return e; }
    var g = [0, 1, 2].map(function () { return [pick(rng), pick(rng), pick(rng)]; }), r = slotEval(g, bet);
    if (r.win) addChips(s, r.win);
    r.bet = bet; r.free = !!free; return r;
  }

  function weekId(now) { var d = new Date(now); var day = (d.getDay() + 6) % 7; d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - day); return d.toLocaleDateString('sv-SE'); }
  function seeded(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } var a = h >>> 0;
    return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  // ---- mini-game Đoán lá: bộ 52 lá + 2 Joker, rút 1 lá. Đen/Đỏ ×1.9 (Joker không đen không đỏ), Át ×13, Joker ×26 ----
  var GUESS = { bets: [500, 1000, 2500, 5000, 10000], pay: { black: 1.9, red: 1.9, ace: 13, joker: 26 }, freePerDay: 3, freeBet: 1000 };
  function guessFree(s, today) { if (s.guess.day !== today) s.guess = { day: today, free: GUESS.freePerDay, last: s.guess.last || [] }; return s.guess.free; }
  // lá: 0..51 như cards.js (chất = c & 3: 0♠ 1♥ 2♦ 3♣, hạng = c >> 2, 12 = Át), 52/53 = Joker
  function guess(s, today, pick, bet, rng, free) {
    rng = rng || Math.random; if (!GUESS.pay[pick]) return 'Chọn Đen, Đỏ, Át hoặc Joker';
    if (free) { if (guessFree(s, today) <= 0) return 'Hết lượt miễn phí hôm nay'; s.guess.free--; bet = GUESS.freeBet; }
    else { guessFree(s, today); if (GUESS.bets.indexOf(bet) < 0) return 'Mức cược không hợp lệ'; var e = spendChips(s, bet); if (e) return e; }
    var c = Math.floor(rng() * 54), joker = c >= 52, suit = c & 3, red = !joker && (suit === 1 || suit === 2), black = !joker && !red, ace = !joker && (c >> 2) === 12;
    var hit = pick === 'joker' ? joker : pick === 'ace' ? ace : pick === 'red' ? red : black, win = hit ? Math.round(bet * GUESS.pay[pick]) : 0;
    if (win) addChips(s, win);
    s.guess.last = [c].concat(s.guess.last || []).slice(0, 12);
    return { card: c, joker: joker, hit: hit, win: win, bet: bet, free: !!free };
  }

  // ---- bộ cảm xúc Lumi: 24 cái, 6 cái đầu có sẵn, còn lại mở theo 3 đường mốc ----
  var EMO = { free: 6, tracks: [
    { key: 'hand', name: 'Số ván đã chơi', from: 7, at: [10, 30, 60, 100, 200, 400] },
    { key: 'won', name: 'Chip đã thắng', from: 13, at: [20000, 100000, 500000, 2000000, 10000000, 50000000] },
    { key: 'days', name: 'Số ngày đã vào game', from: 19, at: [2, 3, 5, 7, 14, 30] }] };
  function emoVal(s, key) { return key === 'hand' ? (s.stats.hand || 0) : key === 'won' ? ((s.prof && s.prof.won) || 0) : Math.max(s.days || 0, (s.login && s.login.streak) || 0); }
  // trả mảng 24 phần tử: {n, open, track, need, have}
  function emotes(s) {
    var out = []; for (var n = 1; n <= 24; n++) out.push({ n: n, open: n <= EMO.free });
    EMO.tracks.forEach(function (t) { var v = emoVal(s, t.key); t.at.forEach(function (need, k) { var e = out[t.from - 1 + k]; e.track = t.key; e.need = need; e.have = v; e.open = v >= need; }); });
    return out;
  }
  // ví cũ có ngọc: đổi một lần sang chip; s.gemsMoved ghi lại để báo người chơi một lần
  function migrate(s) {
    if ('gems' in s) { var g = Math.max(0, Math.floor(s.gems) || 0); if (g) { addChips(s, g * GEM_CHIPS); s.gemsMoved = { gems: g, chips: g * GEM_CHIPS }; } delete s.gems; delete s.earnedGems; }
    if (typeof s.gold !== 'number' || !(s.gold >= 0)) s.gold = 0; s.v = 2; return s;
  }
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
  function pack(s) { var d = JSON.stringify(s); return JSON.stringify({ d: d, h: hash('lp:' + d + ':♠') }); }
  function unpack(str) {
    try {
      var o = JSON.parse(str); if (!o || typeof o.d !== 'string' || o.h !== hash('lp:' + o.d + ':♠')) return fresh();
      var d = JSON.parse(o.d), s = migrate(Object.assign(fresh(), d)); s.eq = Object.assign({}, DEFAULT, s.eq);
      if (!d.frRk && /^frame-(none|rk\d)$/.test(s.eq.frame)) s.eq.frame = 'frame-rank';   // một lần: ai chưa đeo khung mua thì chuyển sang khung theo rank
      Object.keys(s.eq).forEach(function (k) { if (!owns(s, s.eq[k])) unequip(s, k); });
      return s;
    } catch (e) { return fresh(); }
  }
  return { DAILY_CHEST: DAILY_CHEST, STICKER: STICKER, sticker: sticker, bubble: bubble, fresh: fresh, login: login, bailout: bailout, spendChips: spendChips, addChips: addChips, spendGold: spendGold, GOLD_CHIPS: GOLD_CHIPS, ITEM_CHIPS: ITEM_CHIPS, GEM_CHIPS: GEM_CHIPS, migrate: migrate, throwItem: throwItem, throwCost: throwCost, buy: buy, equip: equip, unequip: unequip, frameOf: frameOf, look: look, cleanLook: cleanLook, frameSee: frameSee, botLook: botLook, weekly: weekly, isNew: isNew, isPlaza: isPlaza, gift: gift, giftable: giftable, bundleReady: bundleReady, PBUNDLES: PBUNDLES, PLAZA: PLAZA, owns: owns, item: item, price: price, featured: featured, bundle: bundle, bundlePrice: bundlePrice, buyBundle: buyBundle, TIERS: TIERS, BUNDLES: BUNDLES, FEAT_OFF: FEAT_OFF, BUNDLE_OFF: BUNDLE_OFF,
    record: record, quests: quests, chestLeft: chestLeft, openChest: openChest, spin: spin, slotEval: slotEval, slotFree: slotFree,
    emotes: emotes, EMO: EMO, guess: guess, guessFree: guessFree, GUESS: GUESS, weekId: weekId, seeded: seeded, CHEST: CHEST, SLOT: SLOT,
     claim: claim, pack: pack, unpack: unpack,
    THROW: THROW, COSMETIC: COSMETIC, DEFAULT: DEFAULT, LOGIN: LOGIN, BAIL: BAIL, DAILY_POOL: DAILY_POOL, MAIN: MAIN, SIDE: SIDE, START_CHIPS: START_CHIPS };
});
