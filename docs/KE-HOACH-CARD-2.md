# Kế hoạch nâng cấp LUMA CARD, vòng 2: làm sâu trên màn dọc

Soạn 22/12/2026. **Sếp đã duyệt Đợt 0 và 1 (23/12); các đợt sau chờ duyệt.** Nối tiếp `KE-HOACH-CARD.md` (phần lớn đã xong). "Chiều dọc" ở đây là làm sâu cái đang có: không thêm Omaha hay biến thể khác, và mọi thứ chơi được bằng một tay trên điện thoại dọc.

**Mục tiêu một câu:** bấm không nhầm, nhìn một giây là hiểu, và ván lớn thì nhớ lâu.

## Trạng thái (23/12/2026)

**Đợt 0 đến 6 đã xong mã và lên web** (`lpz-v357`, `lp-v152`, commit `8e09e1b`). Nút Ván sau bỏ theo ý Sếp vì làm lộ bot.

- **Chờ deploy máy chủ** (`server/src/room.js`, `table-do.js`): thêm giờ ở bàn online, nối lại giữa lượt được 8 giây, vừa rớt mạng thì chờ 12 giây, ván sau chờ cảnh all-in diễn xong. Máy khách tự nhận ra máy chủ cũ và ẩn nút thêm giờ.
- **Chưa thử**: điện thoại thật, hai máy thật chơi 30 phút, Google thật.
- **Số đo**: bot mới thắng bot cũ 108 ± 37 BB/100 ván (20.006 ván, `tools/mo-phong-bot.js`); ép máy chậm 4 lần vẫn 59,8 FPS (bản cũ 59,9).
- **Bài thử**: `node tools/thu-card-2.js <thư-mục-ảnh> 360|390|412`, `thu-ban-card.js`, `thu-card-online.js` (hai người, máy chủ thử riêng; `CU=1 SERVER=<thư mục>` để thử với máy chủ cũ).
- **Bài học**: đừng dùng `:has()` ở `#table`, `#stage`; làm việc tính kiểu tăng gấp bốn. Dùng lớp `oTo, oKet, oGio, oSng, oBang, oModal, oXL` do `poker/game/bao.js` gắn.

## 1. Card đang ở đâu

Nguồn: ảnh chụp game thật ở 3 cỡ máy, đọc mã, và mô phỏng bằng chính bot của game. Chưa thử trên điện thoại thật.

**Đang tốt, giữ nguyên:** dealer và không khí sòng bài, bài của mình to rõ, vòng đồng hồ quanh bài, bot có tính cách, AI Tool, hé bài, 20 rank, thẻ phòng và ảnh nền sảnh (Sếp đã chốt giữ).

| # | Vấn đề | Bằng chứng |
|---|---|---|
| 1 | Bỏ bài xong phải chờ (**Sếp chấp nhận 23/12**, để bot giống người) | Mô phỏng 250 ván mỗi cỡ bàn: chờ giữa khoảng 23 giây (4 người) tới 31 giây (7 người); 10% ván lâu nhất từ 35–47 giây. Đây là ước tính, gồm 4,5 giây thẻ kết ván |
| 2 | **Dễ all-in nhầm** | Nút ALL-IN ở hàng tố nhanh ăn ngay một chạm, nằm sát ½, ⅔, POT. Thanh kéo lên đỉnh rồi bấm cũng không hỏi lại |
| 3 | **Dễ bỏ bài nhầm** | Hai ô "Xem / Bỏ", "Theo mọi mức" nằm đúng chỗ FOLD, CHECK, BET. Tới lượt đúng lúc ngón tay đang chạm là trúng nút khác |
| 4 | "Theo mọi mức" theo luôn cả all-in | `app.js`, `heroTurn` |
| 5 | **Bảng tố che đối thủ** | Thanh tím đứng đè hai ghế bên phải, màu lạc tông, không có nút đóng |
| 6 | **Máy nhỏ bị thu bé** | Ở 360×640, nút FOLD cao 37px, nút tố nhanh 33px, chữ nhỏ nhất 6,4px, 33/49 chữ dưới 11px, hai bên còn bỏ trống. Ở 390×844 có 31/62 chữ dưới 11px |
| 7 | **Hai con số trái nhau** | Cùng một lúc AI ghi "Thắng 33%", thanh sức bài ghi 54. Đôi 5 nằm trên bàn mà ghi "ĐÔI" như của mình |
| 8 | **Mắt không biết nhìn đâu** | Khung đồng của người đã bỏ bài vẫn sáng như người đang chơi; bài chung chỉ rộng khoảng 40px, giữa bàn trống |
| 9 | **Chữ POT có lúc sai** | Ván kết thúc còn ghi 1.13K. Nguyên nhân gần như chắc: đồng chip bay cuối đáp sớm thì cộng dư (`collectBets`). Tiền thật vẫn đúng |
| 10 | Thắng một ván báo ba lần | Dòng "X THẮNG", số "+tiền", rồi thẻ kết ván. Mình thắng mà bài của mình lại bị tối đi |
| 11 | **Bàn online thiếu đồ** | Không có thẻ kết ván, không khoe bài được, không lưu lịch sử, không tự mua lại |
| 12 | Xong nhiệm vụ trong bàn không báo | Mã gọi `questPop` nhưng chưa ai viết hàm này |
| 13 | Nửa Anh nửa Việt | FOLD, RAISE, "Raise to" cạnh "Xem / Bỏ", "ĐẾN LƯỢT" |

## 2. Học gì, tránh gì

Phần lớn là từ trang trợ giúp, bài viết và đánh giá người chơi; một số chỉ đọc được đoạn trích. Chưa cầm máy chơi thử các game này, nên không lấy kích thước bố cục của họ làm chuẩn.

| Học | Từ đâu | Làm cho LUMA |
|---|---|---|
| App chỉ có màn dọc, chơi một tay | [GGPoker](https://help.ggpoker.nl/en-US/article/Mobile-App---Frequently-Asked-Questions) | Mọi nút quyết định nằm ở 1/3 dưới |
| Mức tố có sẵn, chạm số để gõ, hỏi lại khi cược lớn | [GGPoker](https://ggpoker.com/blog/all-about-the-ggpoker-mobile-app/) | Khay tố mới (Đợt 2) |
| Nút và thanh kéo trong tầm một ngón, xem lại ván màn dọc, hiện % khi all-in | [partypoker](https://pokerfuse.com/news/poker-room-news/211022-exclusive-partypokers-new-mobile-app-switches-portrait-mode/) | Đợt 2, 4, 5 |
| Xem lá bài đáng lẽ ra tiếp | [Rabbit Hunt](https://help.ggpoker.com/article/Table-Features-and-Settings---Frequently-Asked-Questions) | Đợt 4 |
| Âm và rung lớn dần theo độ lớn | [Balatro](https://blakecrosley.com/guides/design/balatro) | Bốn bậc ăn mừng (Đợt 4) |

| Tránh | Người chơi than ở đâu |
|---|---|
| Bấm "xem" thành "theo", ô đặt trước dính sang ván sau | [Zynga](https://apps.apple.com/us/app/id354902315), [Governor of Poker 3](https://apps.apple.com/us/app/id877638937) |
| Bảng mời chào bật lên khi vào game, đổi bàn | [Governor of Poker 3](https://apps.apple.com/us/app/id877638937) |
| Rớt mạng một chút là mất bài | [ClubGG](https://apps.apple.com/us/app/id1529839330) |
| Lật bài chậm mà không bỏ qua được | [Board Game Arena](https://forum.boardgamearena.com/viewtopic.php?p=169671) |
| Máy tự bỏ bài thay người chơi | [GGPoker Auto-Fold](https://www.pokerstrategy.com/news/world-of-poker/GGpoker-launch-controversial-Auto-Fold-feature_127667/) |

**Em chủ động không làm:** bảo hiểm all-in (giống cá cược hơn là chơi bài), chia bài hai lần (rối cho người mới), trả tiền mua thêm giờ, quảng cáo hay mời mua.

## 3. Bố cục mới

```
┌────────────────────────────┐
│ ‹            Phòng · 50/100│  thông tin, ít chạm
│      ghế   DEALER   ghế    │
│  ghế                  ghế  │
│            POT             │
│  ghế   BÀI CHUNG TO   ghế  │  mắt nhìn vào đây
│  ghế                  ghế  │
│ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─│
│  mình   [BÀI MÌNH]  tên tay│
│    ½      ⅔      POT       │  vùng ngón cái
│  BỎ       THEO 100      TỐ │
└────────────────────────────┘
```

- **Bài chung to hơn khoảng 20%.** POT nằm ngay trên. Vùng giữa chỉ có bài, chip và POT.
- **Ba mức sáng cho ghế:** người tới lượt sáng nhất; người còn chơi bình thường; người bỏ bài mờ cả khung, bỏ nhãn FOLD sau một giây.
- **Máy thấp:** cho khung bàn co xuống 800 như Plaza (Card đang giữ tối thiểu 900), để 360×640 dùng hết bề ngang.
- **Cỡ tối thiểu ở cả ba máy:** nút hành động cao 48px, nút khác 44px, số tiền 13px, chữ còn lại 11px.
- **Ít chữ:** nút AI, trò chuyện, thứ hạng bài gom vào một nút như hiện nay, ghi nhớ mục hay dùng.

### Khay tố

Chạm **TỐ** thì hàng nút đổi thành khay tại chỗ, không che ghế nào:

1. Số tiền to ở giữa, kèm số BB; chạm vào để gõ.
2. Bốn mức hợp vòng bài. Trước flop: 2,5BB, 3BB, 4BB, POT. Sau flop: ⅓, ½, ⅔, POT.
3. Thanh kéo ngang, có − và + mỗi nấc nửa BB; cách mép màn hình 24px để không trúng cử chỉ Back.
4. Bên trái **Quay lại** (chữ nổi), bên phải **TỐ 300** là nút vàng duy nhất.
5. **ALL-IN tách riêng và phải nhấn giữ nửa giây.** Theo một mức ăn hết chip cũng vậy.

Hàng tố nhanh một chạm vẫn giữ, bỏ ALL-IN ra khỏi đó.

## 4. Thông báo và bảng

Mọi thông báo đi qua **một hàng đợi**, chia ba bậc:

| Bậc | Dùng cho | Cách hiện |
|---|---|---|
| Nhẹ | Người vào/ra, tăng blind, xong nhiệm vụ | Một dòng dưới tên phòng, 2 giây, không che gì |
| Vừa | Kết ván, lời mời của bạn | Vùng giữa dưới, chạm để qua |
| Nặng | Hết chip, hết giải, rời bàn | Bảng, một nút vàng |

- Đang tới lượt mình thì chỉ bậc Nhẹ được hiện, còn lại chờ.
- Mỗi lần vào sảnh nhiều nhất **một** bảng tự bật. Cái khác thành chấm đỏ.
- **Kết ván nói một lần:** thắng thì "+11.35K", tên tay bài, điểm rank; bài thắng sáng, không làm tối bài mình. Bỏ bài thì không hiện thẻ. Sao và lỗi AI chấm thu thành một dòng, chạm mới mở.
- **Hết chip:** một bảng nêu còn bao nhiêu, mua lại bao nhiêu, hoặc xuống phòng vừa túi. Bỏ hộp hỏi chồng lên bảng.
- **Rời bàn (mới): Tổng kết phiên.** Lãi/lỗ, số ván, ván hay nhất kèm nút xem lại, điểm rank. Thay cho nhiều thông báo lẻ.

## 5. Các đợt

### Đợt 0: Sửa lỗi và chống bấm nhầm
Vấn đề 2, 3, 4, 9, 12.
- ALL-IN nhấn giữ. Khóa nút 0,3 giây đầu lượt. Ô đặt trước nằm đúng trên nút cùng nghĩa (Xem/Bỏ trên FOLD, Theo trên CALL), nên chạm trễ vẫn ra đúng ý.
- "Theo mọi mức" đổi thành "Theo 100" đúng mức đang thấy; có người tố thêm thì tự hủy.
- Lõi luật: lệnh "xem" không hợp lệ thì báo lỗi, không tự đổi thành "theo" như hiện nay.
- Bảng tố có nút đóng. POT luôn khớp tiền thật. Viết `questPop`.

*Xong khi:* bài thử bấm loạn 1.000 lượt không có all-in hay theo ngoài ý; POT trên màn khớp lõi sau mỗi vòng cược.

### Đợt 1: Nhịp ván
**Sếp chốt 23/12: không có nút Ván sau, không cho bot đánh nhanh hơn khi mình đã bỏ bài.** Bot phải giống người thật, mà người thật thì không ai tua được. Luật này áp cho cả các đợt sau.
- Chỉ gọn phần không dính tới bot: bỏ bài thì thẻ kết ván chỉ hiện 1,8 giây (trước 4,5), thắng thua 3,8 giây.
- Chạm bàn lúc lật bài, trả thưởng để qua nhanh. Cài đặt có **Hoạt ảnh nhanh**: chỉ rút chia bài, lật bài, gom chip.

*Xong khi:* giờ nghĩ của bot giống hệt trước, mọi lúc.

### Đợt 2: Bố cục, nút, khay tố
Vấn đề 5, 6, 7, 8, 13 và mục 3. **Em dựng một màn mẫu cho Sếp duyệt trước**, rồi mới sửa bàn thật.
- Thanh sức bài bỏ con số, chỉ còn tên tay và mức yếu, vừa, mạnh. Phần trăm chỉ có ở AI Tool. Đôi nằm trên bàn thì ghi "Đôi trên bàn".

*Xong khi:* `audit-ui` sạch ở ba cỡ, lúc chờ, tới lượt, mở khay tố, so bài; đạt cỡ tối thiểu ở mục 3.

### Đợt 3: Thông báo, bảng, sảnh
Vấn đề 10 và mục 4.
- Sảnh: thêm một nút vàng **Chơi ngay**, vào phòng hợp túi tiền hoặc phòng vừa chơi. Giữ thẻ phòng và ảnh nền cũ.
- Hộp mua vào ghi thêm số BB và nhớ mức lần trước.

*Xong khi:* chạy kịch bản dồn nhiều sự kiện cùng lúc, không có hai bảng chồng nhau.

### Đợt 4: Khoảnh khắc lớn
- **All-in:** lật bài hai bên, hiện % thắng từng người, mỗi lá ra thì % nhảy theo; lá river chậm lại khi còn cửa lật kèo. Chạm để bỏ qua.
- **Bốn bậc ăn mừng** theo cỡ pot và độ hiếm. Pot nhỏ xong trong 1 giây; tứ quý trở lên mới có nghi thức riêng.
- **Lá bài tiếp theo:** ván kết thúc sớm thì chạm để xem các lá chưa ra. Miễn phí, chỉ để thỏa tò mò.
- Mặt bàn, chip, ánh đèn theo Đợt 4 của `KE-HOACH-AAA.md`. Sợi nỉ và bóng đổ nướng sẵn vào ảnh để nhẹ máy.

*Xong khi:* tắt tiếng xem một ván all-in vẫn hiểu ai đang dẫn; không ván thường nào bị kéo dài thêm.

### Đợt 5: Chiều sâu
- **Bot đọc bài:** hiện bot tính sức bài so với bài ngẫu nhiên. Thêm phỏng đoán theo hành động (người vừa tố lớn thường mạnh). Bot vẫn không thấy bài úp.
- **Xem lại từng nước** cho 20 ván gần nhất, có AI chấm từng quyết định. Chỉ hiện bài mà người chơi đã được thấy.
- **Duyên nợ:** người quen gặp lại có tỉ số với mình (ai ăn ai bao nhiêu), nối vào trí nhớ bot sẵn có.
- **Tùy chọn bàn:** bộ bài bốn màu, hiện theo BB, tay trái, tắt đồ ném và chat từng người.
- **Thêm giờ:** mỗi phiên ba lần, mỗi lần 15 giây, miễn phí.

*Xong khi:* đấu mô phỏng 20.000 ván, bot mới thắng bot cũ nhưng mười tính cách vẫn khác nhau rõ.

### Đợt 6: Online ngang offline, thử máy thật
Vấn đề 11.
- Thẻ kết ván, khoe bài, lịch sử, thống kê, tự mua lại cho bàn online. Nối lại mạng êm: xem được miễn phí thì không bao giờ bị bỏ bài.
- Đo FPS trên Android tầm trung và iPhone, giảm bộ lọc CSS.

*Xong khi:* hai máy thật chơi 30 phút, có ngắt mạng thử. Cần deploy máy chủ, em xin Sếp riêng.

**Thứ tự:** 0 → 1 → 2 → 3 → 4 → 5 → 6. Mỗi đợt dùng được ngay, Sếp chơi thử rồi mới sang đợt sau. Sau 0 và 1, đợt đáng làm nhất là 2.

## 6. Ai làm gì

| Opus 5.6 (em) | Sonnet | Haiku |
|---|---|---|
| Hướng thiết kế, màn mẫu, khay tố | Viết bài thử, kịch bản chụp ảnh | Bổ sung bản dịch Anh |
| Luật, bot, nhịp ván, cân bằng rank | Thông báo và bảng theo mẫu em chốt | Rà cỡ chữ, cỡ nút, liệt kê chỗ sai |
| Diễn xuất all-in, ăn mừng | Tùy chọn bàn, lịch sử, tổng kết phiên | Chạy bộ kiểm, gom log |
| Duyệt mọi thay đổi, nhìn ảnh, chơi thử | Nối online theo giao thức em viết | |

Mỗi lúc chỉ một phiên sửa `app.js` và `game.css`, vì hai tệp này dễ đè nhau. Phiên nhỏ báo xong thì em tự kiểm lại trước khi báo Sếp.

## 7. Luật phải giữ

Bot không thấy bài úp, không gắn nhãn bot, không xếp bài. Không tính năng nào được làm lộ bot, kể cả tua nhanh hay bỏ qua lượt của họ. Chip không đổi ngược ra Vàng, không nạp tiền. UI không đóng khung, mỗi màn một nút vàng. Không sửa đè `poker/game/skin.js`. Chữ mới phải có bản tiếng Anh. Lên web và deploy phải xin Sếp từng lần.

## 8. Sếp quyết

1. ~~Duyệt Đợt 0 và 1~~: đã duyệt 23/12, bỏ nút Ván sau.
2. **Chữ trên nút:** Việt hóa thành BỎ, XEM, THEO, TỐ (em khuyên, bản tiếng Anh vẫn là FOLD, CHECK, CALL, RAISE), hay giữ tiếng Anh cho đúng chất poker?
3. **Nút Chơi ngay** ở sảnh: thêm không? Em khuyên có.
