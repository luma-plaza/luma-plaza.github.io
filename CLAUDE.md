# LUMA PLAZA — luật cho mọi phiên

Siêu game **LUMA Plaza** màn hình dọc, phong cách người lớn 16+ sang trọng, web PWA + Android (Capacitor). Đọc `docs/THIET-KE.md` (đã chốt gì), `TRANG-THAI.md` (đang ở đâu).

- Web thuần, không framework. Lõi `core/` là thuần logic (chạy được trong Node để test): không chạm DOM.
- Đồng bộ hệ thống màu OKLCH và cảm giác app từ `kit/kit.css` (lấy chung với `LUMA-POKER`). Sửa màu bằng biến trong `:root`, không sửa từng chỗ.
- **Tiền tệ chung**:
  - **Vàng**: tiền tệ chung toàn Plaza (kiếm từ đăng nhập hằng ngày và các game con; dùng mua đồ trang trí, VIP, hoặc đổi ra tiền riêng của game con như Chip Poker).
  - **Tiền riêng game con** (như Chip của LUMA POKER): chỉ dùng trong game đó, **không đổi ngược về Vàng**.
  - Không nạp tiền thật, không đổi thưởng, không chuyển/tặng tiền giữa người chơi.
- **Ví trên máy chủ (`VAULT`)**: dùng chung tài khoản Google (`luma-plaza`) và máy chủ Cloudflare Worker với `LUMA-POKER` (`GET/POST /wallet`, trần offline tạm: 100M chip/ngày, 1.000 vàng/ngày).
- **Bí mật chiều vào**: người chơi ở `LUMA POKER` không thấy chữ "LUMA Plaza" cho tới khi cần vàng / bấm vào vàng; ngược lại ở `LUMA Plaza` là sảnh trung tâm kết nối mọi game con.
- Không sửa `LUMA-POKER` khi mượn file sang; ghi rõ file tái sử dụng trong `docs/TAI-SU-DUNG.md`.
- Kiểm: `node selftest.js`. Xem trên trình duyệt: `python -m http.server 8741 --bind 127.0.0.1` (Google OAuth nhận origin `localhost:8741`).
