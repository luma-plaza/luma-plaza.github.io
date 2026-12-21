# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 21/12/2026, bởi Antigravity)

- **Mục tiêu**: **1 repo duy nhất** cho toàn bộ siêu game **LUMA Plaza** (`games\LUMA-PLAZA`) gồm sảnh Plaza (`/`), game con #1 **LUMA POKER** (`poker/`), game con #2 **LUMA Hồ Cá** (`fish/`) và **1 máy chủ Cloudflare Worker** (`server/`).
- **Vừa xong, đã commit & push lên GitHub Pages**:
  - **LUMA Hồ Cá (`fish/`)**: dựng hoàn chỉnh bản đầu (MVP) theo `docs/THIET-KE-HO-CA.md`: lõi thuần `fish/core/aquarium.js` + `fish/selftest.js` (8 loài cá, biến dị Hoàng kim 5% ×3 / Cầu vồng 1% ×10, cho ăn 2 lần ở 1/3 & 2/3 không chết, mở bể 4→10 ô, 3 đơn hàng/ngày +20 Vàng, Sách cá 24 ô), giao diện bể kính viền vàng `fish/index.html` đồng bộ Vàng chung `lpSharedWallet`, nối trực tiếp từ thẻ **LUMA Hồ Cá (VÀO CHƠI)** trên Plaza, tăng `sw.js` lên `lpz-v16`.
  - `1a88159`, `36883ba`: đẩy đợt rà soát & dọn dẹp 58 tệp lên `https://github.com/haiduy2405/luma-plaza` (`https://haiduy2405.github.io/luma-plaza/`).
- **Đã kiểm thật**:
  - `npm test` (tại gốc `LUMA-PLAZA`): Plaza **7/7**, Hồ Cá **7/7**, Poker `--nhanh` **151/151**, Server **55/55** + **32/32** — **0 lỗi**.
  - Trình duyệt dọc 450×900 (`http://127.0.0.1:8751/index.html` → `fish/index.html`): bấm **LUMA Hồ Cá (VÀO CHƠI)** chuyển thẳng vào bể cá, điểm danh Plaza (+12 Vàng) → mua Cá Bảy Màu (2 Vàng) giảm còn 10 Vàng, cá bơi trong bể (`1/4 ô`), đủ 3 đơn hàng ngày & 8 loài × 3 màu Sách cá, **0 lỗi JS / 0 lỗi 404**.
- **Chưa làm / chưa kiểm**:
  - Đăng nhập Google thật trên trang online `https://haiduy2405.github.io/luma-plaza/` (cần Sếp thêm `https://haiduy2405.github.io` vào *Authorized JavaScript origins* trên Google Cloud Console).
  - Ảnh riêng 8 loài cá (`img/fish/`) và ảnh nền thẻ Hồ Cá riêng (hiện dùng SVG cá đẹp + nền `zone-adventure.webp` tạm).
  - Chưa thử bàn online trên máy chủ live và chưa thử điện thoại thật.
- **Chờ Sếp**:
  - Thêm `https://haiduy2405.github.io` vào Google Cloud Console để bật đăng nhập Google trên web online, rồi mở `https://haiduy2405.github.io/luma-plaza/` thử thật.
- **Việc tiếp theo**:
  1. Thử thật đăng nhập Google chung Plaza ↔ Poker ↔ Hồ Cá trên web online.
  2. Vẽ ảnh riêng cho thẻ LUMA Hồ Cá & 8 loài cá (nếu Sếp muốn nâng cấp đồ họa) hoặc làm Giai đoạn 2 Hồ Cá / game con tiếp theo.
- **Lệnh & Đừng vấp**:
  - Kiểm toàn bộ: `npm test`. Xem trên trình duyệt: `python -m http.server 8751 --bind 127.0.0.1` trong `D:\DUY.LUMA\LUMALab\games\LUMA-PLAZA`. Deploy máy chủ: `cd server; npx wrangler deploy`.
  - Nhớ tăng `BAN` trong `sw.js` (`lpz-v16`) / `poker/sw.js` khi sửa mã; không sửa đè `poker/game/skin.js`; ảnh trong `plaza/plaza.css` dùng đường dẫn `../img/...`; cấm đổi Chip ngược về Vàng.

## Quyết định còn hiệu lực

- 21/12 (Sếp): Gộp toàn bộ siêu game **LUMA Plaza** (sảnh Plaza + `poker/` + `server/` + các game con sau) vào **1 repo duy nhất** `games\LUMA-PLAZA`.
- 21/12 (Sếp): Chuyển mọi phần trùng (điểm danh, đăng nhập Google, xóa dữ liệu máy chủ) ra tập trung tại LUMA Plaza, tránh 2 nơi trùng nội dung.
- 21/12 (Sếp): Chỉ có một **SẢNH GAME** duy nhất cho mọi game con; nút vào Poker ghi **VÀO CHƠI**; game nào (kể cả Poker) cũng có cách kiếm Vàng chỉ cần chơi.
- 21/12 (Sếp): Trần thu nhập offline tạm trên máy chủ `VAULT` là **100M chip / ngày** và **1.000 vàng / ngày**.

<!-- LICH-SU -->
