# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 21/12/2026, bởi Antigravity)

- **Mục tiêu**: **1 repo duy nhất** cho toàn bộ siêu game **LUMA Plaza** (`games\LUMA-PLAZA`) gồm sảnh Plaza (`/`), game con **LUMA POKER** (`poker/`), game con sắp mở **LUMA Hồ Cá** (`docs/THIET-KE-HO-CA.md`) và **1 máy chủ Cloudflare Worker** (`server/`).
- **Vừa xong, đã commit**:
  - `1a88159`: **Rà soát & dọn dẹp toàn dự án**: xóa 34 tệp ảnh/âm thanh thừa, thêm `server/src/cors.js` (nhận origin `https://haiduy2405.github.io`), tối ưu mã Plaza/Poker/Server, thêm bản thiết kế `docs/THIET-KE-HO-CA.md`.
  - GitHub & Web online: đã nối remote `https://github.com/haiduy2405/luma-plaza.git`, bật GitHub Pages (`https://haiduy2405.github.io/luma-plaza/`), deploy lại máy chủ Worker nhận trang online.
  - Trước đó: lịch điểm danh tháng & điểm danh bù (`ebbcb96`), gộp 1 repo duy nhất (`e5e35ba`), đồng bộ ví 2 chiều `lpSharedWallet` (`810ac39`).
- **Đã kiểm thật**:
  - `npm test` (tại gốc `LUMA-PLAZA`): Plaza **7/7**, Poker `--nhanh` **151/151**, Server `test-vault` + `test-feedback` + `test-room` (**55/55**) + `test-friends` (**32/32**) — **0 lỗi**.
  - Trình duyệt dọc 450×900 (`http://127.0.0.1:8750/index.html` ↔ `poker/index.html`): Plaza, bảng Điểm danh tháng 12/2026 và Poker hiển thị đầy đủ ảnh/UI, **0 lỗi JS / 0 lỗi 404** sau khi xóa 34 tệp thừa.
- **Chưa làm / chưa kiểm**:
  - Chưa `git push` commit dọn dẹp `1a88159` lên GitHub (chờ Sếp xác nhận).
  - Chưa thử đăng nhập Google thật (VAULT) trên trang online (cần Sếp thêm `https://haiduy2405.github.io` vào *Authorized JavaScript origins* trên Google Cloud Console) và chưa thử bàn online / điện thoại thật.
- **Chờ Sếp**:
  - Xác nhận đẩy (`git push`) bản dọn dẹp `1a88159` lên GitHub Pages.
  - Thêm `https://haiduy2405.github.io` vào Google Cloud Console (OAuth Client) để đăng nhập Google chạy trên web online.
  - Chốt bản thiết kế `docs/THIET-KE-HO-CA.md`: tên **LUMA Hồ Cá**, 8 loài cá, bể 4 lên 10 ô, cá đói không chết, người chơi chăm kiếm ~150–300 Vàng/ngày.
- **Việc tiếp theo**:
  1. Push bản dọn dẹp lên GitHub Pages & kiểm thử đăng nhập Google thật trên trang online.
  2. Bắt tay dựng game con **LUMA Hồ Cá** sau khi Sếp chốt thiết kế.
- **Lệnh & Đừng vấp**:
  - Kiểm toàn bộ: `npm test`. Xem trên trình duyệt: `python -m http.server 8750 --bind 127.0.0.1` trong `D:\DUY.LUMA\LUMALab\games\LUMA-PLAZA`. Deploy máy chủ: `cd server; npx wrangler deploy`.
  - Nhớ tăng `BAN` trong `sw.js` / `poker/sw.js` khi sửa mã; không sửa đè `poker/game/skin.js`; ảnh trong `plaza/plaza.css` dùng đường dẫn `../img/...`; cấm đổi Chip ngược về Vàng.

## Quyết định còn hiệu lực

- 21/12 (Sếp): Gộp toàn bộ siêu game **LUMA Plaza** (sảnh Plaza + `poker/` + `server/` + các game con sau) vào **1 repo duy nhất** `games\LUMA-PLAZA`.
- 21/12 (Sếp): Chuyển mọi phần trùng (điểm danh, đăng nhập Google, xóa dữ liệu máy chủ) ra tập trung tại LUMA Plaza, tránh 2 nơi trùng nội dung.
- 21/12 (Sếp): Chỉ có một **SẢNH GAME** duy nhất cho mọi game con; nút vào Poker ghi **VÀO CHƠI**; game nào (kể cả Poker) cũng có cách kiếm Vàng chỉ cần chơi.
- 21/12 (Sếp): Trần thu nhập offline tạm trên máy chủ `VAULT` là **100M chip / ngày** và **1.000 vàng / ngày**.

<!-- LICH-SU -->
