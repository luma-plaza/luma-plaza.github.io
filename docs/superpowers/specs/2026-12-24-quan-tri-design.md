# Trang quản trị LUMA Plaza

Sếp duyệt "theo bản đề xuất" ngày 24/12/2026.

**Vì sao**: Sếp gửi link cho bạn bè nhưng không biết ai đã vào, ai đang chơi, thích game nào; cần chỗ xem và chỉnh.

## Xem được gì
- Đang online, hôm nay, mới hôm nay. Từng người: tên, cấp, ngày vào đầu, lần cuối, số ngày đã chơi, số phút từng game, Vàng và Chip.
- Từng game: số người và số phút (hôm nay, 7 ngày, 14 ngày); từng ngày: số người, người mới, số phút.
- Góp ý: đọc, đánh dấu đã xử lý.

## Chỉnh được gì
- Tặng Vàng (1 đến 500 mỗi lần, kèm lời nhắn): quà nằm ở hộp người chơi, máy họ nhận khi ở Plaza.
- Đổi tên phản cảm: tên cũ bị thay cho tới khi người chơi tự đặt tên khác.
- Khóa phần online: không kết bạn, nhắn tin, mời, xem bạn, ngồi bàn Card online. Vẫn chơi một mình.
- Thông báo tới mọi người (hiện một lần ở sảnh, còn hiệu lực 1, 3 hoặc 7 ngày).
- Tạm đóng một game kèm lý do; ván đang chơi không bị cắt, lần mở sau mới chặn.
- Nhật ký 300 lần chỉnh gần nhất.

## Giới hạn
- Không đọc tin nhắn riêng, không thấy bài úp, không trừ Vàng, không xóa người chơi.
- Người chơi xóa hồ sơ bạn bè thì sổ quản trị xóa theo, số liệu ngày chỉ còn mã vô danh.
- Người đã vào trước khi có sổ chỉ hiện khi mở lại game. Người tắt hồ sơ bạn bè không hiện.
- Khóa gắn với hồ sơ: người cố tình có thể tạo hồ sơ mới. Phòng đấu Blocks 1-1 vào bằng mã không biết hồ sơ nên không chặn.
- Trang quyền riêng tư phải ghi rõ admin xem được gì.

## Cách làm (Approaches)
1. **Đã chọn: sổ chung trên máy chủ hiện có** (Durable Object `SoChung`), hộp mỗi người tự báo vào sổ mỗi phút.
2. Dịch vụ thống kê ngoài: trái cam kết không công cụ theo dõi, không chỉnh được gì.
3. Trang chạy trên máy Sếp: không xem được bằng điện thoại.

Đăng nhập: tài khoản Google sẵn có; máy chủ so mã tài khoản với bí mật `ADMIN_SUBS`. Chưa đặt bí mật thì không ai vào được.
