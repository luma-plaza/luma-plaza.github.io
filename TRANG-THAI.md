# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 21/12/2026, bởi Antigravity)

- **Mục tiêu**: trung tâm siêu game **LUMA Plaza** màn dọc 450×900 (web PWA + Android/iOS), giữ tập trung các tính năng chung (tài khoản Google, điểm danh 7 ngày, Kho Vàng `VAULT`, sự kiện chung) và một **SẢNH GAME** thống nhất nơi mọi game con đều thưởng Vàng khi chơi.
- **Vừa xong, đã commit**:
  - **Đồng bộ ví Chip & Vàng 2 chiều với LUMA POKER (`core/plaza.js`, `plaza/plaza.js`, `sw.js` `lpz-v10`)**: dùng chung 1 khóa ví `lpSharedWallet` (tự gộp số dư cũ với `lpWallet`, cập nhật mốc `lpSrvW` khi đồng bộ VAULT, lắng nghe `storage`/`pageshow`/`visibilitychange`) nên số Chip và Vàng giữa Plaza (thanh trên, thẻ Poker, Kho Vàng, Hồ sơ) và Poker luôn là 1 số duy nhất.
  - `9efb994`, `01b9d55`: Đồng bộ hệ nút sơn mài viền vàng dát 16+ trên toàn Plaza.
  - `224a6c5`, `5a45b05`, `922a41d`: Nền Quảng trường pha lê Sapphire riêng (`bg-plaza.webp`), 1 Hồ sơ chung (`lpName`/`lpAvatar`), tập trung Bạn bè (`/p`), Cài đặt chung (`lpPrefs`), Góp ý (`/feedback`), Ghi công tại Plaza.
- **Đã kiểm thật**:
  - `node selftest.js`: **7/7 đạt, 0 lỗi**.
  - Trình duyệt thật 450×900 (`LUMA-POKER` ↔ `LUMA-PLAZA`): **0 lỗi JS, 0 lỗi 404**; kiểm đồng bộ 2 chiều Chip & Vàng (`29K/5` → đổi 5 vàng ra +10K chip ở Plaza thành `39K/0` → vào Poker `39K/0` → thắng Mini Poker thành `40.4K/0` → về Plaza `40.4K/0` khớp mọi vị trí).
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
