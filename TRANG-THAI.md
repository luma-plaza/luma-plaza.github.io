# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 21/12/2026, bởi Antigravity)

- **Mục tiêu**: vỏ siêu game **LUMA Plaza** màn dọc (web PWA + Android/iOS), dùng chung tài khoản Google (`luma-plaza`), ví Vàng + Chip trên máy chủ (`VAULT`), và bảng màu 16+ OKLCH với **LUMA POKER**.
- **Vừa xong (khởi tạo dự án riêng `games\LUMA-PLAZA`, đã commit)**:
  - Bộ tài liệu dự án: `CLAUDE.md`, `docs/THIET-KE.md`, `docs/TAI-SU-DUNG.md`, `.gitignore`.
  - Đồng bộ thiết kế: mượn nguyên bảng màu OKLCH + nút/modal từ `kit/kit.css` và phông `Be Vietnam Pro` từ `LUMA-POKER` (không sửa `LUMA-POKER`).
  - Lõi thuần logic `core/plaza.js`: danh mục 4 khu (`LUMA POKER` đang mở; `Nông trại`, `Đấu trường`, `Phiêu lưu` sắp mở kiếm Vàng), điểm danh 7 ngày nhận Vàng, đổi Vàng → Chip một chiều khớp tỉ giá Poker, `applyVault` đồng bộ số dư + hạn mức trần ngày từ máy chủ.
  - Vỏ siêu game `index.html`, `plaza/plaza.css`, `plaza/plaza.js`, `manifest.webmanifest`, `sw.js`:
    - Sảnh dọc 450px phong cách 16+ sang trọng: thanh số dư Vàng & Chip, banner điểm danh Vàng, thẻ nổi bật mở thẳng **LUMA POKER**, lưới 3 khu kiếm Vàng sắp mở.
    - Đăng nhập Google (`luma-plaza`) dùng chung `POST /auth` và `GET/POST /wallet` với máy chủ đã deploy (`https://luma-poker.haiduy2405.workers.dev`); tự nhận lại phiên `lpAcct` nếu chạy cùng origin.
    - Bảng **Kho Vàng**: xem số dư Vàng/Chip, hạn mức đồng bộ offline còn lại trong ngày (`100M chip`, `1.000 vàng`), đổi Vàng → Chip trực tiếp qua `POST /wallet {op:'exchange'}`.
- **Đã kiểm thật**:
  - `node selftest.js`: **7/7 đạt, 0 lỗi** (danh mục game, đường dẫn local/live, điểm danh 7 ngày, đổi Vàng→Chip, `applyVault`, định dạng số, toàn vẹn tệp `sw.js`).
  - `node --check core/plaza.js`, `plaza/plaza.js`, `sw.js`: 0 lỗi cú pháp.
- **Chưa làm / chưa kiểm**:
  - Chưa mở thử trên trình duyệt thật (`localhost:8741`) để kiểm đăng nhập Google + bấm chuyển sang `LUMA-POKER`.
  - Chưa có game con kiếm Vàng thật đầu tiên (Nông trại / Đấu trường / Phiêu lưu).
  - Chưa có bộ icon PWA riêng cho LUMA Plaza.
- **Chờ Sếp**:
  - Chốt game kiếm Vàng đầu tiên muốn dựng trong LUMA Plaza (Nông trại, Đấu trường hay Phiêu lưu).
- **Việc tiếp theo**:
  1. Mở xem vỏ LUMA Plaza trên trình duyệt (`python -m http.server 8741 --bind 127.0.0.1` từ thư mục `games` để thử bấm nối sang `LUMA-POKER` cùng origin).
  2. Dựng game kiếm Vàng đầu tiên theo lựa chọn của Sếp, nối thưởng Vàng về `VAULT`.
  3. Nối nút "Bước ra LUMA Plaza" trong bảng Vàng của `LUMA-POKER` khi có bản web chính thức.
- **Lệnh**:
  - Kiểm: `node selftest.js`.
  - Xem trên trình duyệt (để bấm sang được `../LUMA-POKER/`): chạy `python -m http.server 8741 --bind 127.0.0.1` ở `D:\DUY.LUMA\LUMALab\games`, rồi mở `http://localhost:8741/LUMA-PLAZA/`.

## Quyết định còn hiệu lực

- 21/12 (Sếp): LUMA Plaza nằm ở dự án riêng `games\LUMA-PLAZA`, giữ `games\LUMA-POKER` nguyên vẹn.
- 21/12 (Sếp): Trần thu nhập offline tạm trên máy chủ `VAULT` là **100M chip / ngày** và **1.000 vàng / ngày**.
- 21/12 (Sếp): LUMA POKER là cánh cửa bí mật; chỉ hé lộ LUMA Plaza khi người chơi cần/tò mò về Vàng. Vàng dùng chung toàn Plaza, đổi một chiều sang Chip, không đổi ngược, không nạp tiền thật.

<!-- LICH-SU -->
