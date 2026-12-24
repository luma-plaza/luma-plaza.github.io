# LUMA CARD: màn chờ biết dạy, lộ trình học 8 bài (24/12/2026)

Sếp duyệt 24/12 ("Làm luôn"). Mục đích: thời gian chờ tải dùng để dạy chơi; người mới hiểu nhanh, không bỏ game.

## Màn chờ (`card/game/man-cho.js`, `man-cho.css`, câu đố `card/core/do-nhanh.js`)
- Ảnh phòng `sanh-cho.webp` sáng dần theo phần trăm tải thật (đếm từng tệp tải xong), không bao giờ lùi.
- Một câu đố bài, chạm để trả lời, có một câu giải thích. Trình độ theo số ván đã chơi: dưới 30, dưới 300, còn lại.
- Tải xong là vào sảnh ngay. Chỉ ai đã trả lời ít nhất một câu mới được giữ lại, có nút Vào sảnh. Câu chưa kịp trả lời để dành lần mở sau.
- Trả lời sai thì gợi ý đúng bài học. Chỉ có ở Sảnh 3D; sảnh gọn 2D không có màn chờ.
- Lưu `lpDo` {h: số ván, sai: {mã bài: số lần}, cho: câu để dành}.

## Hướng dẫn (`card/core/hd.js`, bảng Luật chơi ở `card/game/vang.js`)
- 8 bài, 3 chặng: Cơ bản (h1 h2 h3), Đọc bàn (h5 h4 h6), Nâng cao (h7 h8). Chọn bài nào cũng được, nhớ bài đã học ở `lpHoc`.
- Xong 4 bài bất kỳ thì `lpPokerTut` = '1' như cũ (thành tích "Hoàn thành 4 bài học" giữ nguyên).
- Tên gọi theo đúng chữ hiện trên bàn: Thú (hai đôi), Sám cô (bộ ba), blind.

## Cách khác không chọn
Mẹo chữ chạy khi tải: rẻ hơn nhưng ít người đọc, hướng dẫn vẫn như cũ.
