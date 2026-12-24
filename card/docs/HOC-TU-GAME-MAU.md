# Học tính năng từ game poker mẫu (20/12/2026)

Em vào chơi thử một game poker thương mại trên web (Sếp đã đăng nhập sẵn), đi qua sảnh, menu, các thẻ dưới đáy, bàn chơi, nhiệm vụ trong bàn và mini-game.
**Chỉ học tính năng và luồng chơi.** Hình ảnh, tên, logo, nhân vật, nhạc và chữ của họ thì KHÔNG chép; LUMA POKER làm lại bằng ảnh Codex, tiếng SA3 và tên riêng.

## 1. Đã thấy gì

### Khung web và phát hành
- Thanh trên cùng có: nút "Add Shortcut" (thêm vào màn hình), App Store, Google Play, Bookmark. Game nằm trong một khung dọc ở giữa, hai bên là ảnh nền làm mờ.
- Màn chờ tải: logo kèm thanh tiến trình.

### Sảnh
- Góc trên trái: avatar, các huy hiệu nhỏ (hạng giải đấu, cấp độ, số vé, hạng VIP), số chip.
- Góc trên phải: hộp thư, bạn bè, menu ba gạch (có chấm đỏ báo tin mới).
  - Menu có: Giải thưởng, Thành tích, Biểu tượng cảm xúc, Xem lại bài, Cài đặt, mạng xã hội.
- Một hàng biểu tượng sự kiện có đồng hồ đếm ngược: quà chip theo giờ ("Thu ngân"), ưu đãi, lịch, bảng xếp hạng.
- Băng sự kiện "gom chữ cái": nhặt đủ chữ trong một từ thì nhận thưởng lớn, có đồng hồ.
- Chọn chế độ bằng tab lớn: Hold'em / Omaha. Bên dưới là băng chuyền thẻ bàn (mức cược, mức mua vào, nút CHƠI), kèm ô "Mẹo chơi poker" đổi câu liên tục.
- Phần thứ hai: Spin & Play / Sit & Go, thẻ giải có giải nhất và số người.
- Thanh 5 thẻ dưới đáy: Cửa hàng, Mục tiêu, **Sảnh** (giữa, nổi bật), Giải đấu, Bộ sưu tập thẻ.
- Giải đấu tuần: bảng xếp hạng theo thu nhập, ba vùng rớt hạng / ở lại / thăng hạng, thưởng theo hạng, đồng hồ kết thúc.
- Bộ sưu tập thẻ: mở hộp nhận thẻ, gom đủ bộ để nhận thưởng lớn.
- Cửa hàng: bán chip bằng tiền thật. **LUMA không làm** (luật: chỉ chip ảo, không nạp).

### Vào bàn
- Hộp mua vào: tên bàn, mức cược, số người đang chơi, thanh trượt mua vào (tối thiểu đến tối đa) với nút − và +, số dư hiện tại, hai công tắc "Tự động mua thêm" và "Tự động bù chip", nút MUA VÀO.
- Vào giữa ván thì hiện dòng "Vui lòng chờ đến khi ván đang chơi kết thúc".
- Có ghế trống hiện dấu +.

### Trong bàn
- Người chia bài nói câu ngắn trong bong bóng ("Chúc bạn may mắn!"), có nút "Boa cho dealer".
- Ba nút đặt trước khi chưa tới lượt: CHK/FOLD, CHECK, LUÔN CALL. Tới lượt thì đổi thành FOLD / CHECK hoặc CALL kèm số tiền / RAISE kèm số tiền.
- Thanh tố dọc có ALL-IN ở trên, các nút POT, 1/2, 3BB.
- Ô "Có thể ra" có lá bài nhỏ và chữ "Bất kỳ 10 / 5".
- Góc dưới phải: tên tay bài hiện tại (HIGH CARD, STRAIGHT) kèm thanh độ mạnh.
- Lá bài chung làm nên tay bài thì sáng viền tím.
- Lật bài lúc so bài: nhãn tên tay (TWO PAIR, ONE PAIR) đặt cạnh bài người chơi.
- Thắng thì dưới ô tiền hiện số xanh "+166.4K" một lúc.
- Góc trái có hai nút tròn: lịch sử/trò chuyện (có số tin chưa đọc) và biểu tượng cảm xúc.
- Nhiệm vụ ngay trong bàn: khi xong thì bảng nhỏ trượt ra "Challenge Complete" kèm thanh tiến độ.
  - Bảng nhiệm vụ: thanh mốc thưởng 0–5–10–15–20 vé; mỗi nhiệm vụ cho vé; nút THU THẬP.
- Menu trong bàn: Rời bàn, Thông tin người dùng, Xem lại bài, Cài đặt.

### Mini-game
- **Máy xèng mở ngay trong bàn**, chơi trong lúc chờ ván. Có 3 hàng, số dòng, mức đặt mỗi dòng, ô "Chiến thắng", nút QUAY MIỄN PHÍ có đếm lượt, chế độ tự quay. Tiền đặt lấy từ chip.
- Băng "gom chữ cái" và hộp thẻ trong bộ sưu tập cũng là kiểu trò phụ.

## 2. LUMA POKER đã có gì so với danh sách trên
Đã có:
- Bàn dọc phối cảnh, nhãn hành động kèm tiền, thanh tố dọc, ô "Có thể", thanh tên tay bài.
- Đặt trước Xem/Bỏ và Theo mọi mức, đồng hồ lượt.
- Nhiệm vụ ở sảnh, cứu trợ chip, Sit & Go, 6/9 ghế.
- Hiệu ứng 2.5D, hé bài, tên bot giống người thật.

## 3. Sẽ làm (theo thứ tự)

**Đợt A: làm ngay trong phiên này**
1. **Cài như app (PWA):** manifest, biểu tượng, service worker để chơi khi không có mạng, nút "Thêm vào màn hình" ở sảnh. Trên máy tính, game nằm trong khung dọc giữa nền mờ, có thanh trên cùng gồm nút Cài app và chỗ cho CH Play.
2. **Hộp mua vào:** thanh trượt kèm − và +, số dư, công tắc "Tự động mua thêm" và "Tự động bù chip".
3. **Thanh 5 thẻ dưới đáy ở sảnh:** Cửa hàng (bằng Ngọc), Nhiệm vụ, Sảnh, Xếp hạng, Mini-game.
4. **Quà chip theo giờ ("Két chip"):** cứ 2 giờ nhận một lần, có đồng hồ đếm ngược ở sảnh.
5. **Mini-game "Máy xèng LUMA":** ảnh và biểu tượng của mình (chất bài, chip, kim cương, logo LUMA). Mỗi ngày được quay miễn phí vài lần; đặt bằng chip ảo, có giới hạn để không phá kinh tế. Mở được ở sảnh và ngay trong bàn khi đang chờ.
6. **Trong bàn:**
   - Người chia bài nói câu ngắn tiếng Việt, có nút boa cho dealer (trừ ít chip, dealer cảm ơn).
   - Hiện số "+tiền" màu xanh khi thắng.
   - Nhãn tên tay bài cạnh bài người lật lúc so bài.
   - Lá bài chung làm nên tay thắng thì sáng viền.
   - Bảng nhỏ "Hoàn thành nhiệm vụ" trượt ra ngay trong bàn.
7. **Bảng xếp hạng tuần** với bot, có vùng thăng hạng / rớt hạng, thưởng Ngọc theo hạng.

**Đợt B: phiên sau**
- Xem lại bài (lịch sử ván).
- Biểu tượng cảm xúc và ném đồ (ảnh đã có).
- Sự kiện "gom chữ LUMA": mỗi ván thắng có thể rơi một chữ, gom đủ chữ để nhận Ngọc.
- Bộ sưu tập thẻ.
- Thành tích.
- Màn chờ tải có logo.
- Đóng gói Android (Capacitor) cho CH Play. App Store làm sau.

## 4. Học thêm từ 20 ảnh Sếp chụp (20/12 khuya)

**Hồ sơ** (bảng có 6 thẻ tròn: Hồ sơ, Bộ thẻ, Thành tích, Xếp hạng, Cảm xúc, Xem lại bài):
- Avatar có nút sửa, kèm các huy hiệu (giải đấu, cấp độ có thanh kinh nghiệm, vé), số chip.
- **Phong cách chơi** là đồng hồ nửa vòng từ "lạnh" sang "nóng", kim chỉ theo kiểu chơi. Kèm tần suất Raise, tần suất Fold và Fold chia theo từng vòng (Pre-Flop / Flop / Turn / River).
- **Bảng ghi**: tổng số ván, tiền thắng trung bình mỗi ván, tỉ lệ thắng, pot lớn nhất đã thắng, tổng thu nhập, 5 lá bài đẹp nhất.
- **Sit & Go**: bảng theo từng mức giải (số lần chơi, số lần thắng, thắng đậm).

**Thành tích**: lưới thẻ có huy chương cấp. Mỗi thẻ có thưởng, tiến độ dạng 0/3 và bậc tiếp theo. Có cả loại "thắng bằng bài tệ" (thắng với 7-2, AA bị thua…) bên cạnh Sảnh, Thùng, Cù lũ, Tứ quý, TPS, TPS thượng.

**Biểu tượng cảm xúc phải mở khóa dần** theo các mốc:
- vốn chip, chip đã kiếm được, số ván đã chơi, số ngày đã chơi, điểm danh liên tục;
- có một bộ "giới hạn" (đồ ném theo mùa);
- có thêm các nhãn chữ (NICE HAND, BLUFF, GOOD LUCK…).

Mỗi mốc là một ô, ô đã đạt có dấu tích, ô chưa đạt có ổ khóa.

**Xem lại bài**: 20 ván gần nhất. Mỗi ván ghi:
- kết quả: FOLD hoặc CHIẾN THẮNG;
- mức blind và tên tay bài;
- số chip được hoặc mất (+/-);
- 2 lá của mình và bài chung. Lá chưa lật thì để úp, lá làm nên tay bài thì sáng viền.

**Hộp thư / Bạn bè**: quà tặng, mời bạn, tạo bàn chơi cùng bạn bè, gợi ý kết bạn. LUMA để tới bản online (M4).

**Trong bàn**:
- Bảng **thứ hạng bài** trượt ra từ cạnh phải.
- Bảng **cảm xúc + câu nói nhanh** gồm hai thẻ:
  - lưới emoji;
  - các câu ngắn: Xin chào, Bài đẹp!, Cảm ơn!, Quá may, Bluff!, Tạm biệt…
- Hai công tắc: "Tự động mở phần trò chuyện" và "Chặn biểu tượng cảm xúc".
- Kết thúc ván, dealer báo "X là người chiến thắng!", chữ "POT" lớn, nhãn "Người thắng" cạnh bài.

**Mini-game thứ hai** (đoán lá):
- Úp một chồng bài, chọn mức cược rồi đoán Đen ×1.9, Đỏ ×1.9, Át ×13, Joker ×26.
- Có nút "Cược lại như lần trước", lượt miễn phí, bảng kết quả các lần trước, công tắc tự mở sau khi Fold.

**LUMA sẽ làm (đợt này)**:
- Hồ sơ gồm phong cách chơi, bảng ghi, Sit & Go và bài đẹp nhất.
- Thẻ Thành tích dùng nhiệm vụ phụ đã có.
- Xem lại 20 ván.
- Trong bàn: bảng thứ hạng bài, cảm xúc và câu nói nhanh. Bot cũng thỉnh thoảng nói và thả cảm xúc lại.
- Mini-game "Đoán lá LUMA" (Đen/Đỏ/Át/Joker), có lượt miễn phí.

**Để sau**:
- Mở khóa cảm xúc theo mốc (cần vẽ bộ cảm xúc bằng Codex).
- Bạn bè, hộp thư (bản online).

## 5. Thêm 5 ảnh

- **Bảng quảng cáo bật lên khi vào sảnh** (Holiday Sale), có ô "Không hiển thị lại". Đó là bán chip bằng tiền thật: **LUMA không làm**. Nhưng học cách dùng bảng bật lên đầu ngày cho thứ của mình: bảng điểm danh, sự kiện.
- **Tay chơi hàng đầu**: mùa giải có đồng hồ, "Nhà vô địch trước đây", 4 cột #1 (Tiền mặt theo chip kiếm được, Sit & Go theo điểm, Cuộc đấu, Vốn chip), dưới là danh sách hạng, dòng của mình luôn hiện ở đáy (hạng 9999+).
- **Sự kiện điểm danh 7 ngày**: thang dọc ngày 1→7, thưởng tăng dần (ngày 7 rất lớn), ngày đã nhận có dấu tích, ngày hôm nay sáng lên, đồng hồ "có thể nhận sau". LUMA đã có quà đăng nhập 7 ngày nhưng chỉ hiện dòng chữ nhỏ, nên làm thành bảng thang như vậy.
- **Cửa hàng** bán chip bằng USD: **không làm**.
- **Cashier**: hai rương mở bằng phiếu kiếm từ nhiệm vụ, có chọn số lượng và nút TỐI ĐA. LUMA không đổi Ngọc ra chip (luật hai loại tiền), nên chưa làm; có thể thêm sau nếu Sếp muốn có "phiếu".

**Làm thêm đợt này**: bảng điểm danh 7 ngày bật lên lần đầu vào game mỗi ngày; bảng "Tay chơi hàng đầu" với 3 hạng mục (Chip kiếm được, Sit & Go, Vốn chip), dòng của mình ghim ở đáy.

**Không làm:** bán chip bằng tiền thật, VIP trả phí, Omaha (ngoài 2 chế độ đã chốt).
