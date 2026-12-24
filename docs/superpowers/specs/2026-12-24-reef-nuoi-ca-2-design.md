# Reef: cửa chọn game mới và nâng cấp Nuôi cá (24/12/2026)

**Trạng thái: Sếp duyệt "Làm cả 4 đợt" (24/12/2026).** Hình mẫu cửa: `docs/mau-cua-reef.jpg` (dựng nháp bằng tranh có sẵn).

## 1. Mục tiêu

- Mở Reef là biết ngay đang chọn game nào. Thêm game thứ tư, thứ năm không phải vẽ lại màn.
- Nuôi cá: giao diện đồng bộ và dễ đọc như phần bể; cá lớn là khoảnh khắc đáng chờ; lên cấp 12 rồi vẫn có việc để làm.

**Không làm:** loài cá mới, bể mới, tăng trần Vàng, đổi luật Vua Rạn và Giữ Rạn, đổi máy chủ.

**Coi là hỏng nếu:** vào bể chậm hơn bản cũ, mất cá hoặc Vàng đang có, giật hình hơn, Back về sai chỗ.

## 2. Đang yếu ở đâu (đã chạy thử và chụp ngày 24/12)

| Chỗ | Thấy gì |
|---|---|
| Cửa vào | Ba game chung một vùng biển, cá của game này bơi sát chữ của game kia; không có ranh giới, không có nút. Thêm game thứ tư là hết chỗ |
| Bảng chi tiết cá, danh sách cá | Còn hộp mờ và dải nền, trái luật "không đóng khung"; kiểu chữ tiêu đề khác các màn khác |
| Màu Pha lê | Koi pha lê trong bể màu xanh lam, trong danh sách cá lại xanh lá |
| Cửa hàng | Mỗi lần chỉ thấy khoảng 4 đến 6 loài; bể đầy thì mọi dòng chỉ ghi "Bể đầy" |
| Đơn hàng | Ba đơn nằm nửa trên, nửa dưới trống |
| Cá lớn xong | Cảnh tối đi, con cá vẫn nhỏ và có lúc quay lưng đúng lúc hiện tên |
| Người mới | Bể trống khoảng 2 giây rồi mới hiện nút Mở Cửa hàng |
| Cấp 12 | Thanh kinh nghiệm đứng yên, ghi "Cấp tối đa" |
| Sách cá | Mô phỏng 90 ngày: từ ngày 30 gần như đứng ở 16/24 ô, vì Cầu vồng chỉ 1% |

Mô phỏng bằng luật thật, 40 người chơi giả, luôn mua loài đắt nhất: ghé 2, 4, 8 lần mỗi ngày thì đạt cấp 12 sau khoảng 18, 12, 9 ngày. Người cố tình săn đủ sách sẽ hơn 16 ô.

Chưa kiểm: điện thoại thật, nghe tiếng bằng tai.

## 3. Cửa chọn game

| Cách | Được | Mất |
|---|---|---|
| **A. Một cảnh lớn, hàng game ở đáy (chọn)** | Mỗi lúc chỉ thấy một game; vẫn thấy tên mọi game; thêm game là thêm một hình tròn | Đổi sang game khác tốn thêm một chạm |
| B. Danh sách dải ngang cuộn dọc | Một chạm là vào | Vẫn nhiều tranh cạnh nhau, dễ lẫn như cũ khi có thêm game |
| C. Mở Reef vào thẳng bể, game khác nằm trong một thẻ | Người nuôi cá vào nhanh nhất | Vua Rạn, Giữ Rạn bị giấu, ít người tìm ra |

Cách A chạy thế này:

1. Cảnh của game đang chọn phủ kín màn. Dưới là tên, một dòng mô tả, một dòng tình trạng (cá đói, kỷ lục, số sao).
2. Một nút vàng: **VÀO BỂ** với Nuôi cá, **VÀO** với game khác.
3. Hàng hình tròn ở đáy, trong tầm ngón cái. Chạm hình, hoặc vuốt ngang trên cảnh, để đổi game. Bốn game vừa màn, từ game thứ năm hàng này cuộn ngang.
4. **Nhớ game chơi gần nhất**, lần sau mở ra đứng sẵn ở đó: vào lại vẫn một chạm như bây giờ. Lần đầu đứng ở Nuôi cá.
5. Số đỏ chỉ dành cho việc cần làm (cá đói), hiện cả khi đang xem game khác.
6. Cảnh Nuôi cá dùng chính cá trong bể của người chơi. Vua Rạn và Giữ Rạn dùng đúng tranh màn chờ của game đó, nên bấm VÀO là cảnh nối liền.
7. Back trong game về cửa, đứng đúng game vừa chơi; Back ở cửa về Plaza. `?vao=be` và khung xem bạn chơi giữ nguyên.

**Thêm game sau này:** khai một mục trong một bảng duy nhất (`fish/game/cua.js`: mã, tên, mô tả, tranh dọc, hình tròn, đường dẫn, hàm lấy tình trạng), thêm bản dịch. Không sửa bố cục.

**Đạt khi:** ba cỡ máy, Việt và Anh đều sạch `audit-ui`; đúng một nút vàng; vào lại game cũ một chạm; thử thêm game giả thứ 4, 5, 6 không vỡ; dữ liệu tải ở cửa không nặng hơn bản cũ.

## 4. Các đợt

**Đợt 1: Cửa chọn game.** Như mục 3. Gửi Sếp ảnh rồi mới sang Đợt 2.

**Đợt 2: Dọn giao diện Nuôi cá.**
- Chi tiết cá: con cá thật bơi to phía trên, chữ nổi, hết hộp mờ; thông số đổi sang biểu tượng, nhấn giữ ra giải thích.
- Danh sách cá: hết dải nền; việc cần làm lên trước (bán được, giao được, đang đói).
- Màu độ hiếm lấy từ một nguồn, giống nhau ở mọi màn.
- Cửa hàng: thấy cả 8 loài với ít cuộn hơn; loài nuôi được đứng trước; bể đầy thì báo một lần ở đầu trang, kèm lối đi bán cá hoặc mở ô.
- Đơn hàng: dùng hết màn, thấy ngay con cá sẽ giao.
- Người mới: nút bắt đầu hiện ngay khi vào bể trống.

**Đợt 3: Cảm xúc khi nuôi.**
- Cá lớn xong: máy quay tiến lại gần, cá luôn quay mặt ra, độ hiếm nào có ánh sáng và tiếng của độ hiếm đó.
- Quay lại sau khi vắng: một cảnh chào ngắn gồm con nào lớn, con nào đói; chạm một lần là cho ăn hết (nếu đủ mồi).
- Cho ăn, bán, giao đơn: mỗi việc có phản hồi riêng về hình, tiếng, rung. Bật "giảm chuyển động" thì rút gọn.

**Đợt 4: Đường dài sau cấp 12 (thêm luật mới, Sếp chọn làm hay không).**
- **Ghép đôi:** hai cá trưởng thành cùng loài cho một trứng; bố mẹ càng hiếm thì tỉ lệ ra màu hiếm càng cao. Nhờ vậy Sách cá có đường đi tới, không chỉ trông vào 1% may rủi.
- **Cá cưng:** giữ một con yêu thích, không chiếm ô nuôi, bơi ở cửa Reef và trong bể.
- Vàng không tăng: vẫn trần lời 40 Vàng/ngày. Số liệu ghép đôi chốt bằng mô phỏng và báo Sếp trước khi viết giao diện.

Thứ tự 1, 2, 3, 4. Mỗi đợt một nhánh, một commit, quay lui được. Lên web xin Sếp từng lần.

## 5. Chia việc

| Ai | Việc | Tệp được sửa |
|---|---|---|
| **Opus 5.6 (phiên này, điều hành)** | Cửa chọn game; làm mẫu bảng chi tiết cá; cảnh cá lớn, cảnh chào; luật và số liệu ghép đôi; duyệt từng phần, gộp, xin lên web | `fish/game/cua.js`, `fish.js`, `scene.js`, `fish/core/` |
| **Sonnet, phiên phụ 1: bài thử** | Viết lại phần cửa trong `xem-reef.js`, `thu-back.js`, `thu-tai-tho.js`; thêm ca thử 4 đến 6 game, ca giữ nguyên bản lưu cũ | chỉ `tools/`, `fish/selftest.js` |
| **Sonnet, phiên phụ 2: nhân mẫu** | Theo mẫu chi tiết cá đã duyệt, làm danh sách cá, cửa hàng, đơn hàng; bản Anh | phần các màn đó trong `fish.js`, `fish.css`; `fish/lang/en.js` |
| **Haiku, phiên phụ 3: soi lỗi** | Sau mỗi đợt: chụp 3 cỡ máy, 2 ngôn ngữ, chạy bộ kiểm, đo khung hình. Chỉ báo, không sửa | không sửa tệp nào |
| **Sonnet, phiên phụ 4 (nếu làm Đợt 4)** | Công cụ mô phỏng ghép đôi, bài thử luật, cập nhật `KINH-TE-VANG.md` | `tools/`, `fish/selftest.js`, `docs/` |

- Phiên phụ 1 chạy song song với Opus ở Đợt 1. Phiên phụ 2 chỉ bắt đầu khi mẫu của Opus đã gộp, và lúc đó Opus không sửa `fish.js`, `fish.css`.
- Mỗi phiên phụ có thư mục và nhánh riêng, không tự lên web. Opus đọc thay đổi và chạy lại bài thử rồi mới gộp.
- Tranh: Đợt 1 đến 3 dùng tranh có sẵn. Đợt 4 nếu cần tranh trứng thì viết phiếu cho Codex.

## 6. Rủi ro

| Rủi ro | Cách giữ |
|---|---|
| Mất cá, Vàng của người đang chơi | Giữ khóa `lpFishState`, chỉ thêm trường mới; thử bằng bản lưu cũ |
| Đẹp trên máy tính, giật trên điện thoại | So khung hình với `lpz-v388`; Sếp thử máy thật sau Đợt 1 và Đợt 3 |
| Nhiều phiên sửa cùng tệp | Bảng tệp ở mục 5; nhánh riêng |
| Ghép đôi thành lỗ hổng kiếm Vàng | Mô phỏng nhiều kiểu chơi trước khi viết giao diện |
