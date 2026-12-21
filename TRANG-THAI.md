# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 21/12/2026, bởi Antigravity)

- **Mục tiêu**: vỏ siêu game **LUMA Plaza** màn dọc 450×900 (web PWA + Android/iOS), dùng chung tài khoản Google (`luma-plaza`), ví Vàng + Chip trên máy chủ (`VAULT`), và phong cách đồ họa 16+ sang trọng đồng bộ hoàn toàn với **LUMA POKER**.
- **Vừa xong, đã commit**:
  - **Thiết kế lại toàn bộ sảnh LUMA Plaza theo chuẩn LUMA POKER**:
    - Khung thiết kế 450×900 tự thu phóng (`#stageWrap` + `#stage`, `--k`), nền mờ hậu cảnh + đại lộ `bg-lobby.webp`, phông `Baloo 2` + viền chữ game 3D, kéo chuột như vuốt điện thoại.
    - Thanh trên `.ltop`: avatar viền vàng, thanh cấp, **ví 2 viên nang viền vàng đôi** với đồng **Vàng** (`img/gold.webp` mới vẽ 3D) và **Chip** (`img/chip.webp`) lớn tràn mép, nút 3D `i6-profile` & `i6-gear`.
    - Hàng 3 sự kiện nổi (`Kho Vàng`, `Điểm danh`, `Sự kiện` dùng `i6-*`), băng quà điểm danh `nu-banner.webp` và bảng điểm danh 7 ngày có cô tiếp viên `nu-host.webp` nhô khung.
    - Khu **SẢNH GAME** (băng xéo `.pill.p1`): thẻ VIP **LUMA POKER** nền `nu-lounge.webp` + `logo.webp` + nút xanh lá 3D **VÀO BÀN** nối thẳng sang `../LUMA-POKER/index.html`.
    - Khu **KHU KIẾM VÀNG** (băng xéo `.pill.p2`): 3 thẻ tranh 16+ mới vẽ (`zone-farm.webp`, `zone-arena.webp`, `zone-adventure.webp`) cho **Nông trại**, **Đấu trường**, **Phiêu lưu**, lướt ngang mượt.
    - Thanh 5 nút đáy `#ltabs` có nút **PLAZA** nhô cao ở giữa; hộp thoại chuẩn nền mờ casino + viền vàng đôi.
    - Đồng bộ ví máy chủ `VAULT` (`GET/POST /wallet`), đổi Vàng → Chip trực tiếp qua máy chủ; `sw.js` nâng lên `lpz-v2`.
- **Đã kiểm thật**:
  - `node selftest.js`: **7/7 đạt, 0 lỗi**.
  - Trình duyệt thật tại `http://localhost:8749/LUMA-PLAZA/?v=2` (450×900): **0 lỗi JS, 0 lỗi 404** (toàn bộ 27 tài nguyên ảnh/phông tải 200 OK); đã kiểm thật điểm danh 7 ngày (`nu-host`), bảng Kho Vàng đổi `5 vàng → 10K chip`, thẻ xem trước **Nông trại** (`zone-farm.webp`) và nút **VÀO BÀN** của LUMA POKER.
- **Chưa làm / chưa kiểm**:
  - Chưa thử đăng nhập Google thật ở origin `localhost:8741` trên LUMA Plaza (do cổng 8741 đang bị tiến trình server cũ của `LUMA-POKER` giữ).
  - Chưa có game con kiếm Vàng thật đầu tiên (Nông trại / Đấu trường / Phiêu lưu).
  - Chưa có bộ icon PWA riêng cho LUMA Plaza.
- **Chờ Sếp**:
  - Duyệt giao diện sảnh LUMA Plaza bản mới và chọn game kiếm Vàng đầu tiên muốn dựng (**Nông trại** / **Đấu trường** / **Phiêu lưu**).
- **Việc tiếp theo**:
  1. Dựng game kiếm Vàng đầu tiên theo lựa chọn của Sếp, nối thưởng Vàng về `VAULT`.
  2. Thử đăng nhập Google thật trên `localhost:8741` (chung origin giữa Plaza và Poker).
  3. Nối nút sang LUMA Plaza từ bảng Vàng của `LUMA-POKER` khi triển khai web chính thức.
- **Lệnh**:
  - Kiểm: `node selftest.js`.
  - Xem trên trình duyệt: `python -m http.server 8749 --bind 127.0.0.1 --directory D:\DUY.LUMA\LUMALab\games` → mở `http://localhost:8749/LUMA-PLAZA/`.

## Quyết định còn hiệu lực

- 21/12 (Sếp): LUMA Plaza nằm ở dự án riêng `games\LUMA-PLAZA`, giữ `games\LUMA-POKER` nguyên vẹn.
- 21/12 (Sếp): Sảnh LUMA Plaza đồng bộ phong cách 16+ sang trọng của LUMA POKER (nền đại lộ, chữ viền `Baloo 2`, ví viên nang tràn mép, băng xéo, thẻ tranh 3D, thanh 5 nút đáy).
- 21/12 (Sếp): Trần thu nhập offline tạm trên máy chủ `VAULT` là **100M chip / ngày** và **1.000 vàng / ngày**.
- 21/12 (Sếp): LUMA POKER là cánh cửa bí mật; chỉ hé lộ LUMA Plaza khi người chơi cần/tò mò về Vàng. Vàng dùng chung toàn Plaza, đổi một chiều sang Chip, không đổi ngược, không nạp tiền thật.

<!-- LICH-SU -->
