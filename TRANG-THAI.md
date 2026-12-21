# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 21/12/2026, bởi Antigravity)

- **Mục tiêu**: **1 repo duy nhất** cho toàn bộ siêu game **LUMA Plaza** (`games\LUMA-PLAZA`) gồm sảnh Plaza (`/`), game con **LUMA POKER** (`poker/`), các game con sắp mở (Nông trại, Đấu trường, Phiêu lưu) và **1 máy chủ Cloudflare Worker** (`server/`).
- **Vừa xong, đã commit**:
  - **Điểm danh theo lịch tháng & Điểm danh bù (`core/plaza.js`, `index.html`, `plaza/plaza.css`, `plaza/plaza.js`, `selftest.js`, `sw.js` `lpz-v14`)**: đổi bảng 7 ngày thành bảng lịch 7 cột (`T2..CN`) theo đúng tháng hiện tại, có quà đặc biệt các ngày bội số 7 (`+12` vàng) & cuối tháng (`+20` vàng), 4 mốc tích lũy tháng (`7 / 14 / 21 / đủ tháng` thưởng `+15 / +30 / +50 / +100` vàng), và **Điểm danh bù** trực tiếp vào ô ngày bị lỡ (miễn phí 3 lượt/tháng, chơi mỗi 5 ván Poker +1 lượt, tối đa 8 lượt/tháng).
  - `e5e35ba`: Gộp thành **1 repo duy nhất** (`LUMA-PLAZA` gồm sảnh Plaza `/`, `poker/`, `server/`, `privacy.html`, `package.json`). Thư mục cũ `games\LUMA-POKER` vẫn giữ nguyên làm bản sao an toàn.
  - `95ae863`, `810ac39`: Bỏ nút Bạn bè trùng ở góc trên phải Plaza; đồng bộ ví Chip & Vàng 2 chiều qua khóa chung `lpSharedWallet`.
  - Trước đó: thêm nút **Luật chơi Poker** (`#evRules`), bỏ hẳn **Chơi nhanh 2X**, đồng bộ hệ nút sơn mài viền vàng dát 16+, tách nền Sapphire Plaza / đại lộ casino Poker, 1 Hồ sơ chung, deploy máy chủ `VAULT` (`https://luma-poker.haiduy2405.workers.dev`).
- **Đã kiểm thật**:
  - `node selftest.js`: **7/7 đạt, 0 lỗi**.
  - `node poker/selftest.js --nhanh`: **151/151 đạt, 0 lỗi**.
  - `cd server; npm test`: `test-vault.mjs` + `test-feedback.mjs` + `test-room.mjs` (**55/55**) + `test-friends.mjs` (**32/32**) — **0 lỗi**.
  - Trình duyệt 450×900 (`http://localhost:8749/LUMA-PLAZA/index.html?v=15` ↔ `http://localhost:8749/LUMA-PLAZA/poker/index.html`): chuyển qua lại mượt, ví khớp `40.4K` chip / `0` vàng cả 2 chiều, nút **Luật chơi** hiện đủ, **0 lỗi JS / 0 lỗi 404**.
- **Chưa làm / chưa kiểm**:
  - Chưa nối remote GitHub (Sếp chưa tạo repo online).
  - Chưa thử đăng nhập Google thật (VAULT) trên origin `localhost:8741`, chưa thử bàn online trên máy chủ live và chưa thử điện thoại thật.
  - Chưa cài `node_modules` bên trong `LUMA-PLAZA/server/` (khi cần `npx wrangler deploy` từ repo mới chỉ cần `cd server; npm install` hoặc chép `BI-MAT.local.txt` giữ cục bộ).
- **Chờ Sếp**:
  - Tạo repo GitHub online (khi Sếp sẵn sàng đẩy lên mạng).
  - Chọn game con tiếp theo muốn dựng trong **SẢNH PLAZA** (**Nông trại** / **Đấu trường** / **Phiêu lưu**).
  - Quyết định giữ hay dọn thư mục cũ `games\LUMA-POKER` sau khi chốt hẳn bản gộp.
- **Việc tiếp theo**:
  1. Nối 1 repo GitHub + bật trang web online (GitHub Pages / Cloudflare Pages) để có trang chủ & quyền riêng tư cho Google OAuth.
  2. Thử thật đăng nhập Google chung Plaza ↔ Poker + bàn online.
  3. Dựng game con tiếp theo trong `games\LUMA-PLAZA`.
- **Lệnh**:
  - Kiểm toàn bộ: `npm test` (chạy Plaza + Poker + Server).
  - Xem trên trình duyệt: `python -m http.server 8741 --bind 127.0.0.1` trong `D:\DUY.LUMA\LUMALab\games\LUMA-PLAZA`.
  - Deploy máy chủ: `cd server; npx wrangler deploy`.

## Quyết định còn hiệu lực

- 21/12 (Sếp): Gộp toàn bộ siêu game **LUMA Plaza** (sảnh Plaza + `poker/` + `server/` + các game con sau) vào **1 repo duy nhất** `games\LUMA-PLAZA`.
- 21/12 (Sếp): Chuyển mọi phần trùng (điểm danh, đăng nhập Google, xóa dữ liệu máy chủ) ra tập trung tại LUMA Plaza, tránh 2 nơi trùng nội dung.
- 21/12 (Sếp): Chỉ có một **SẢNH GAME** duy nhất cho mọi game con; nút vào Poker ghi **VÀO CHƠI**; game nào (kể cả Poker) cũng có cách kiếm Vàng chỉ cần chơi.
- 21/12 (Sếp): Trần thu nhập offline tạm trên máy chủ `VAULT` là **100M chip / ngày** và **1.000 vàng / ngày**.

<!-- LICH-SU -->
