# Kế hoạch nâng cấp LUMA CARD (Poker) theo chiều dọc

Soạn 22/12/2026. **LUMA CARD = game `poker/`** (đổi tên hiển thị ngày 21/12). Khuôn mẫu là kế hoạch Blocks và Swim: chia đợt nhỏ, mỗi đợt có tiêu chí "xong", kiểm ở 360×640 / 390×844 / 412×915, `npm test` và `audit-ui` trước khi báo. **Đây là bản kế hoạch, chưa sửa mã. Các mục đánh dấu [Sếp chốt] cần Sếp duyệt trước khi làm.**

## 1. Hiện trạng (đã có, không làm lại)

- Lõi luật thuần logic `poker/core/` (No-Limit Hold'em, pot phụ, ante, hòa), 151 test.
- 3 chế độ: bàn thường 5 phòng (Đồng → Hoàng Gia), Sit & Go 4 mức, **Hũ tham lam** (Pot 20/30/50/100).
- 10 bot có tính cách và cử chỉ lộ bài (tell), bot "khôn" nhớ lối chơi đối thủ, tilt, bot giả người (không gắn nhãn).
- **AI Tool** (Thầy chỉ bài): tỉ lệ thắng, pot odds, outs, chấm quyết định, xem lại ván, sổ tay đối thủ; miễn phí ~10 ván/ngày, VIP bằng Vàng.
- Online: bàn mời bạn qua Durable Object, máy chủ giữ bộ bài; bạn bè, ném đồ, cửa hàng trang trí, nhiệm vụ, máy xèng, xếp hạng tuần, hồ sơ.

Điểm yếu em thấy qua tài liệu và mã (**chưa chơi thử trên điện thoại thật, cần đo để chắc**):
1. Mục "Đợt 3 — LUMA CARD" của `KE-HOACH-NANG-CAP.md` còn treo: tạm dừng đồng hồ lượt khi hộp hướng dẫn hiện, thống kê cá nhân, cân bằng SNG/Hũ bằng dữ liệu mô phỏng, thêm phản ứng cảm xúc cho bot.
2. **Người mới chưa có bài học trong bàn**: có AI Tool nhưng chưa có hướng dẫn tương tác như Blocks/Swim.
3. **Chưa có chế độ luyện theo tình huống** (không cần chờ cả ván), nên người học chậm.
4. **Chưa có bảng điểm bạn bè** cho Poker (Blocks và Swim đã có qua khóa thống kê công khai).
5. Lịch sử ván chỉ xem lại ván vừa chơi; chưa có thống kê tích lũy (tỉ lệ thắng, tay mạnh nhất, lỗi hay mắc).
6. Chưa có số đo hiệu năng bàn trên Android (kiểu `LUMA_BLOCKS.perf()`).
7. Cân bằng kinh tế Hũ tham lam/SNG chưa kiểm bằng mô phỏng số lượng lớn.

## 2. Nguyên tắc

- Không thêm biến thể mới (Omaha, Stud…). Chỉ làm sâu những gì đang có.
- Giữ các luật Sếp đã chốt: bot chỉ nhận `Table.view`, bot không gắn nhãn, chip không đổi ngược về Vàng, không nạp/đổi thưởng, UI không đóng khung (`kit/aaa.css`), không sửa đè `poker/game/skin.js`.
- Mọi đổi luật đi qua `core/` và có test. Tăng `BAN` ở `sw.js` và `poker/sw.js` khi sửa mã.
- Vàng chỉ từ mốc có trần chung (35/ngày cho game con); nguồn Vàng mới cần Sếp duyệt.

## 3. Đợt A — Cảm giác bàn chơi (rủi ro thấp, thấy ngay)

| # | Việc | Xong khi |
|---|---|---|
| A1 ✔ 22/12 | **Tạm dừng đồng hồ lượt và bot** khi hộp hướng dẫn/xác nhận/Back hiện ở bàn đang chơi (mục còn treo). | Bật hộp lúc tới lượt: đồng hồ đứng, tắt thì chạy lại; có test lõi |
| A2 ✔ 22/12 | **Nút cược nhanh một chạm**: ½ pot, ⅔ pot, pot, all-in cạnh thanh trượt; nhớ lựa chọn gần nhất. (Cần xem bàn hiện có gì rồi mới làm, tránh làm trùng.) | Một tay đánh được mọi mức tố không phải kéo |
| A3 ✔ 22/12 (chưa nghe thật) | **Tầng âm thanh theo độ căng** và rung theo `hap` (chia bài, tới lượt mình, all-in, thắng pot lớn). Theo `lpPrefs`. | Nghe thật trên điện thoại, tắt được |
| A4 ✔ 22/12 | **Phản ứng cảm xúc của bot** không dùng lời (thở dài, ôm đầu, vỗ bàn) khi thua pot lớn/bị bluff; bot nào cũng vậy để không lộ bot. | Có ít nhất 6 phản ứng, tần suất thấp, tắt khi `calm` |
| A5 ✔ 22/12 | **Màn kết ván giàu thông tin**: tay thắng/thua, pot, lỗi lớn nhất của ván (từ AI Tool), nút "Ván tiếp" ngay trong tầm ngón cái. | Đọc rõ ở 360×640 |

## 4. Đợt B — Chiều sâu và học chơi [Sếp chốt B1, B2]

| # | Việc | Xong khi |
|---|---|---|
| B1 ✔ 22/12 | **Hướng dẫn tương tác 4 bài** ngay ở bàn thật (bài tay, vòng cược, thứ hạng tay, pot odds), bài chia cố định, sai thì thử lại, có nút Bỏ qua. Xong ghi thành tích (+1 Vàng như Swim/Blocks). | Bot hướng dẫn chạy đủ 4 bài trong trình duyệt |
| B2 ✔ 22/12 | **Thử thách ngày "Tình huống"**: mỗi ngày 5 tình huống bài cho sẵn (hạt giống theo ngày, như Blocks/Swim), người chơi chọn Bỏ/Theo/Tố, chấm bằng `equity` của AI Tool. Một lượt/ngày; Vàng theo mốc điểm **trong trần 35/ngày**. | Cùng ngày ra cùng 5 tình huống; có test chấm điểm |
| B3 ✔ 22/12 | **Thống kê cá nhân** trong hồ sơ: số ván, tỉ lệ thắng, tay mạnh nhất, pot lớn nhất, tỉ lệ vào pot, lỗi hay mắc (từ chấm quyết định). | Lưu cục bộ, hiện ở hồ sơ |
| B4 | **Lịch sử 20 ván gần nhất** để xem lại với AI Tool (không chỉ ván vừa chơi). | Mở lại được ván cũ, không phình bộ nhớ |

## 5. Đợt C — Cân bằng bằng dữ liệu

| # | Việc | Xong khi |
|---|---|---|
| C1 | **Chạy mô phỏng lớn** (script `poker/tools/`): bot với bot hàng chục nghìn ván; đo tỉ lệ vào pot, lãi/lỗ từng tính cách, độ dài SNG/Hũ tham lam. | Có báo cáo số liệu ghi vào `poker/docs/` |
| C2 | **Cân lại Hũ tham lam và Sit & Go** (phí, stack, tỉ lệ thưởng) theo số đo: không phòng nào quá dễ lời hoặc quá dễ cháy. [Sếp chốt số mới] | Kỳ vọng thưởng rơi vào khoảng đã duyệt, test kinh tế đạt |
| C3 | **Kiểm vòng tiền**: chip vào/ra mỗi ngày (cứu trợ, nhiệm vụ, đổi Vàng→Chip) để không lạm phát. | Bảng cân đối chip nằm trong tài liệu |

## 6. Đợt D — Xã hội và online

| # | Việc | Xong khi |
|---|---|---|
| D1 | **Bảng điểm bạn bè** trong tab Bạn bè của Plaza: tay mạnh nhất, pot lớn nhất, vô địch SNG, qua khóa thống kê công khai (cần thêm khóa ở server, deploy lại Worker). [Sếp chốt] | Hai tài khoản thật thấy nhau |
| D2 | **Mời nhanh một chạm** từ danh sách bạn đang online; nhận lời mời hiện ngay ở mọi game con. | Thử hai máy |
| D3 | **Mất mạng giữa ván online**: nối lại, bot tiếp quản tạm hoặc tự bỏ bài đúng luật, thông báo rõ. | Thử ngắt mạng thật |

## 7. Đợt E — Hiệu năng và thử máy thật

| # | Việc | Xong khi |
|---|---|---|
| E1 | `LUMA_POKER.perf()` (FPS, khung chậm nhất, thời gian vẽ) và tự hạ hiệu ứng khi dưới ngưỡng. | Có số đo ghi vào `TRANG-THAI.md` |
| E2 ✔ 22/12 | Rà `audit-ui` ba cỡ màn ở **bàn đang chơi** (chưa kiểm sau đợt "độ đọc": nút hành động, Tip/Chat/xếp hạng tay, tiêu đề phòng). | "KHÔNG THẤY LỖI CƠ BẢN" cả ba cỡ |
| E3 | Sếp thử trên Android/iPhone thật, ghi lỗi vào một chỗ. | Danh sách lỗi có thứ tự |

## 8. Thứ tự đề xuất

**A (A1 trước) → E2 → B1 + B3 → B2 → C1/C2 → D1 → còn lại.** Lý do: A và E2 sửa cái người chơi chạm hằng ngày, rủi ro thấp; B1/B2 kéo người mới ở lại; C cần dữ liệu trước khi đổi số; D1 cần deploy server nên để sau.

## 9. Cần Sếp quyết

1. Duyệt Đợt A và hai mục B1, B2.
2. B2 có cho **Vàng** không (đề xuất: có, theo mốc, trong trần 35/ngày chung).
3. D1 có thêm khóa thống kê công khai ở server không (cần deploy Worker).
