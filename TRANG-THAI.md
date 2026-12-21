# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 21/12/2026, bởi Antigravity)

- **Mục tiêu**: trung tâm siêu game **LUMA Plaza** màn dọc 450×900 (web PWA + Android/iOS), giữ tập trung các tính năng chung (tài khoản Google, điểm danh 7 ngày, Kho Vàng `VAULT`, sự kiện chung) và một **SẢNH GAME** thống nhất nơi mọi game con đều thưởng Vàng khi chơi.
- **Vừa xong, đã commit**:
  - **Chuyển cảnh 2 chiều mượt không nháy trắng (`#portal` qua `sessionStorage['lpPortal']`) & tách không gian Plaza ↔ Poker**:
    - LUMA Plaza giữ nền đại lộ ngoài trời (`bg-lobby.webp`); khi bấm **VÀO CHƠI** hiện màn chuyển cảnh đèn chùm + logo `LUMA POKER` rồi mở thẳng vào **Phòng Casino trong nhà** (`bg-casino.webp`) của Poker; khi bấm **`‹ Plaza`** ở Poker có màn chuyển cảnh lùi nhẹ quay về đại lộ Plaza (`sw.js` `lpz-v4`).
  - `92373b4`: Gộp toàn bộ 4 game vào một `SẢNH GAME` duy nhất (`earnGold: true` cho cả Poker), đổi nút thành `VÀO CHƠI`, gom điểm danh/đăng nhập/xóa dữ liệu về LUMA Plaza.
  - Trước đó (`72586df`): dựng sảnh 450×900 đồng bộ đồ họa 16+ LUMA POKER (`bg-lobby.webp`, `Baloo 2`, ví 2 viên nang + `gold.webp` 3D, `nu-banner.webp`, `nu-lounge.webp`, `nu-host.webp`, 3 tranh khu `zone-*.webp`, thanh 5 nút đáy).
- **Đã kiểm thật**:
  - `node selftest.js`: **7/7 đạt, 0 lỗi**.
  - Trình duyệt thật 450×900 (`http://localhost:8749/LUMA-PLAZA/?v=3`): **0 lỗi JS, 0 lỗi 404**; kiểm trọn luồng `LUMA Plaza` (1 mục `SẢNH GAME`, nút `VÀO CHƠI`) → `LUMA POKER` (không còn banner/popup điểm danh trùng, Nhiệm vụ thưởng cả Chip + Vàng, Cài đặt dẫn về Plaza) → bấm Vàng → **Ra sảnh LUMA Plaza** quay lại mượt.
- **Chưa làm / chưa kiểm**:
  - Chưa thử đăng nhập Google thật ở origin `localhost:8741` (cổng 8741 đang bị server cũ giữ).
  - Chưa có game con tiếp theo (**Nông trại** / **Đấu trường** / **Phiêu lưu**) và bộ icon PWA riêng cho Plaza.
- **Chờ Sếp**:
  - Chọn game con tiếp theo muốn dựng trong **SẢNH GAME** (**Nông trại** / **Đấu trường** / **Phiêu lưu**).
- **Việc tiếp theo**:
  1. Dựng game con tiếp theo theo lựa chọn của Sếp, nối thưởng Vàng về `VAULT`.
  2. Thử đăng nhập Google thật chung Plaza ↔ Poker trên `localhost:8741`.
- **Lệnh**:
  - Kiểm: `node selftest.js`.
  - Xem chung Plaza + Poker: `python -m http.server 8749 --bind 127.0.0.1 --directory D:\DUY.LUMA\LUMALab\games` → mở `http://localhost:8749/LUMA-PLAZA/`.

## Quyết định còn hiệu lực

- 21/12 (Sếp): LUMA Plaza nằm ở dự án riêng `games\LUMA-PLAZA`, giữ `games\LUMA-POKER` riêng repo.
- 21/12 (Sếp): Chuyển mọi phần trùng (điểm danh, đăng nhập Google, xóa dữ liệu máy chủ) ra tập trung tại LUMA Plaza, tránh 2 nơi trùng nội dung.
- 21/12 (Sếp): Chỉ có một **SẢNH GAME** duy nhất cho mọi game con; nút vào Poker ghi **VÀO CHƠI**; game nào (kể cả Poker) cũng có cách kiếm Vàng chỉ cần chơi.
- 21/12 (Sếp): Trần thu nhập offline tạm trên máy chủ `VAULT` là **100M chip / ngày** và **1.000 vàng / ngày**.

<!-- LICH-SU -->
