# Thiết kế lại giao diện LUMA PLAZA — phân cấp thị giác (kế hoạch, 22/12/2026)

Vấn đề Sếp nêu: người chơi không biết nhìn đâu trước, đâu sau; nhiều chữ cùng màu, cùng cỡ. Chẩn đoán từ màn Swim cũ: 11 khối chữ ngang hàng nhau (tiêu đề, mô tả, 3 nút cá, dòng kỹ năng, 2 bảng 8 ô thưởng, dòng trần Vàng, dòng thống kê, nút BẮT ĐẦU, 3 nút phụ vẽ giống BẮT ĐẦU, 2 dòng gợi ý trùng nhau) và thanh tim/mét/ngọc của ván chơi lộ ra phía sau menu.

## 1. Sáu luật dùng cho mọi màn

1. **Mỗi màn có đúng 1 việc chính** (một nút vàng đặc, to nhất). Mọi thứ khác phải nhạt hơn nó.
2. **Sáu bậc, không hơn**: (1) tiêu đề/ảnh chủ đạo; (2) thứ người chơi sắp chọn; (3) con số họ quan tâm nhất (Vàng, tiến độ); (4) nút chính; (5) lối phụ — chữ nhạt, không nền, ngăn bằng vạch mảnh; (6) thông tin tham khảo — nhỏ nhất, mờ nhất.
3. **Vàng chỉ dành cho 3 thứ**: nút chính, con số quan trọng, mục đang chọn. Chữ còn lại trắng xanh (nội dung) hoặc xanh xám nhạt (phụ).
4. **Cỡ chữ theo thang**: 28–34 tiêu đề · 19–24 số chính / nút chính · 14 mục chọn · 12–13 chữ phụ · 11 tham khảo. Không dùng hai cỡ liền kề trong cùng một cụm.
5. **Giấu cái ít cần**: bảng mốc thưởng, mô tả dài, luật → nằm sau một dòng "Xem …" (một chạm), không bày sẵn.
6. **Không lặp**: một thông tin chỉ xuất hiện một lần ở một màn; HUD của ván chơi ẩn khi đang ở menu.

Giữ nguyên luật cũ: điện thoại dọc, nút ≥44px, không hộp/khung (chữ nổi + gạch chân/vạch mảnh), hệ vàng OKLCH ở `kit/aaa.css`.

## 2. Đã làm thử: màn chờ LUMA SWIM (lpz-v247)

Trước → sau: 11 khối → 6 bậc. Tiêu đề; chọn cá (chữ, mục chọn vàng + gạch chân, kỹ năng 1 dòng xanh xám); **Vàng hôm nay 14 / 35** là con số vàng to duy nhất kèm thanh tiến độ; "Xem mốc thưởng" mở/đóng 2 dòng mốc (trước là 2 bảng × 8 ô); **BẮT ĐẦU** cao 60px; 3 lối phụ (Thử thách ngày · Tập luyện · Hướng dẫn) chỉ là chữ nhạt ngăn bằng vạch; một dòng thống kê mờ. Bỏ dòng gợi ý trùng và HUD phía sau.

## 3. Kiểm kê các màn khác (đề xuất làm theo thứ tự)

| # | Màn | Vấn đề thấy rõ | Hướng sửa |
|---|---|---|---|
| 1 | **Sảnh Plaza 2D** | Banner Điểm danh, Vòng quay, tiêu đề khu, 4 thẻ game cùng độ nổi; mỗi thẻ có 5–6 chữ (tên, phụ đề, mô tả, nhãn Kiếm Vàng, nhãn Đang mở, nút VÀO CHƠI) | Thẻ game: ảnh + tên + 1 dòng trạng thái ("Còn 16p 5s", "Hôm nay 14/35") + nút; bỏ mô tả dài và 2 nhãn trùng ý; điểm danh/vòng quay thu thành 1 hàng "việc hôm nay" nhỏ có chấm đỏ |
| 2 | **Sảnh 3D** | Nhiều nhãn nổi cùng cỡ, hướng dẫn chen vào | Chỉ nhãn khu đang gần/đang chạm sáng lên, còn lại mờ |
| 3 | **Màn chờ + kết thúc Blocks, Reef** | Cùng bệnh với Swim cũ (bảng thưởng, nhiều nút) | Áp mẫu 6 bậc của Swim |
| 4 | **Màn kết thúc ván Swim/Blocks** | Bảng 5 dòng đều vàng | Số điểm to + kỷ lục; dòng phụ nhạt; 1 mẹo |
| 5 | **Hồ sơ, Kho Vàng, Nhiệm vụ, Bạn bè, Cài đặt** | Bảng nổi nhiều mục cùng cấp; "Nhận tất cả" lẫn trong danh sách | Mỗi bảng: 1 hành động chính cố định ở đáy; nhóm theo tiêu đề nhỏ nhạt |
| 6 | **Poker (LUMA CARD)** | Sảnh có nhiều bàn/ chế độ ngang hàng | Chốt sau, dùng cùng thang |

## 4. Cách làm và kiểm
- Gom thang chữ/màu thành biến trong `kit/aaa.css` (`--t1…--t6`, `--tx-main/--tx-sub/--tx-dim`) để mọi game dùng chung, rồi từng màn chỉ gọi lớp.
- Mỗi màn xong: chụp trước/sau, `audit-ui` ở 360×640, 390×844, 412×915, zoom từng cụm, nhờ Sếp nhìn thử trên điện thoại thật.
- Thứ tự: 1 → 3 → 4 → 5 → 2 → 6.
