# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 21/12/2026, bởi Antigravity)

- **Mục tiêu**: **1 repo duy nhất** cho toàn bộ siêu game **LUMA Plaza** (`games\LUMA-PLAZA`) gồm sảnh Plaza (`/`), game con **LUMA POKER** (`poker/`), các game con sắp mở (Nông trại, Đấu trường, Phiêu lưu) và **1 máy chủ Cloudflare Worker** (`server/`).
- **Vừa xong, đã commit**:
  - `ebbcb96`: **Điểm danh theo lịch tháng & Điểm danh bù** (`core/plaza.js`, `index.html`, `plaza/plaza.css`, `plaza/plaza.js`, `selftest.js`, `sw.js` `lpz-v14`): bảng lịch 7 cột (`T2..CN`) theo tháng thực, quà ngày thường `+5`, ngày bội số 7 `+12`, cuối tháng `+20` vàng; 4 mốc tích lũy tháng (`7/14/21/đủ tháng` → `+15/+30/+50/+100` vàng); chạm trực tiếp ô `BÙ` để điểm danh bù (miễn phí 3 lượt/tháng, chơi mỗi 5 ván Poker +1 lượt, tối đa 8 lượt/tháng).
  - `e5e35ba`: Gộp thành **1 repo duy nhất** (`LUMA-PLAZA` gồm sảnh Plaza `/`, `poker/`, `server/`, `privacy.html`, `package.json`). Thư mục cũ `games\LUMA-POKER` giữ nguyên làm bản sao dự phòng.
  - `95ae863`, `810ac39`: Bỏ nút Bạn bè trùng ở góc trên phải Plaza; đồng bộ ví Chip & Vàng 2 chiều qua khóa chung `lpSharedWallet`.
  - Trước đó: nút **Luật chơi Poker** (`#evRules`, 3 thẻ + 10 thứ hạng bài), bỏ hẳn **Chơi nhanh 2X**, hệ nút sơn mài viền vàng dát 16+, tách nền Sapphire Plaza / đại lộ casino Poker, 1 Hồ sơ chung (`lpName`/`lpAvatar`), deploy máy chủ `VAULT` (`https://luma-poker.haiduy2405.workers.dev`).
- **Đã kiểm thật**:
  - `npm test` (tại gốc `LUMA-PLAZA`): Plaza **7/7**, Poker `--nhanh` **151/151**, Server `test-vault` + `test-feedback` + `test-room` (**55/55**) + `test-friends` (**32/32**) — **0 lỗi**.
  - Trình duyệt 450×900 (`http://localhost:8749/LUMA-PLAZA/index.html?v=17` ↔ `poker/index.html`): lịch tháng 12/2026 hiển thị đủ 31 ô gọn đẹp, bấm bù ngày 14 cộng ngay `+12` vàng & giảm lượt bù `3/3 → 2/3`; chuyển Plaza ↔ `poker/` khớp ví 2 chiều, **0 lỗi JS / 0 lỗi 404**.
- **Chưa làm / chưa kiểm**:
  - Chưa nối remote GitHub (Sếp chưa tạo repo online).
  - Chưa thử đăng nhập Google thật (VAULT) trên origin `localhost:8741`, chưa thử bàn online trên máy chủ live và chưa thử điện thoại thật.
  - Chưa chạy `npm install` trong `LUMA-PLAZA/server/` (khi cần `npx wrangler deploy` từ repo mới thì chạy `cd server; npm install`; bản bí mật cục bộ đang ở `games\LUMA-POKER\server\BI-MAT.local.txt`).
- **Chờ Sếp**:
  - Tạo repo GitHub online khi muốn đẩy lên mạng; chọn game con tiếp theo (**Nông trại** / **Đấu trường** / **Phiêu lưu**); quyết định khi nào dọn thư mục dự phòng `games\LUMA-POKER`.
- **Việc tiếp theo**:
  1. Nối 1 repo GitHub + bật web online (GitHub Pages / Cloudflare Pages) để có trang chủ & quyền riêng tư cho Google OAuth.
  2. Thử thật đăng nhập Google chung Plaza ↔ Poker + bàn online.
  3. Dựng game con tiếp theo trong `games\LUMA-PLAZA`.
- **Lệnh & Đừng vấp**:
  - Kiểm toàn bộ: `npm test`. Xem trên trình duyệt: `python -m http.server 8741 --bind 127.0.0.1` trong `D:\DUY.LUMA\LUMALab\games\LUMA-PLAZA`. Deploy máy chủ: `cd server; npx wrangler deploy`.
  - Nhớ tăng `BAN` trong `sw.js` (`lpz-v14`) / `poker/sw.js` (`lp-v52`) khi sửa mã; không sửa đè `poker/game/skin.js`; ảnh trong `plaza/plaza.css` dùng đường dẫn `../img/...`; cấm đổi Chip ngược về Vàng.

## Quyết định còn hiệu lực

- 21/12 (Sếp): Gộp toàn bộ siêu game **LUMA Plaza** (sảnh Plaza + `poker/` + `server/` + các game con sau) vào **1 repo duy nhất** `games\LUMA-PLAZA`.
- 21/12 (Sếp): Chuyển mọi phần trùng (điểm danh, đăng nhập Google, xóa dữ liệu máy chủ) ra tập trung tại LUMA Plaza, tránh 2 nơi trùng nội dung.
- 21/12 (Sếp): Chỉ có một **SẢNH GAME** duy nhất cho mọi game con; nút vào Poker ghi **VÀO CHƠI**; game nào (kể cả Poker) cũng có cách kiếm Vàng chỉ cần chơi.
- 21/12 (Sếp): Trần thu nhập offline tạm trên máy chủ `VAULT` là **100M chip / ngày** và **1.000 vàng / ngày**.

<!-- LICH-SU -->
