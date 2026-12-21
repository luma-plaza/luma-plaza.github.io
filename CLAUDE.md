# LUMA PLAZA — luật cho mọi phiên

Siêu game **LUMA Plaza** màn hình dọc, phong cách người lớn 16+ sang trọng, web PWA + Android/iOS (Capacitor). Đọc `docs/THIET-KE.md` (đã chốt gì), `TRANG-THAI.md` (đang ở đâu).

## Cấu trúc 1 repo duy nhất

- **Gốc (`/`)**: sảnh trung tâm **LUMA Plaza** (`index.html`, `core/plaza.js`, `plaza/`, `kit/`, `img/`, `fonts/`, `privacy.html`). Tập trung tài khoản Google, điểm danh 7 ngày, Kho Vàng, Bạn bè, Cài đặt chung, Góp ý, Ghi công.
- **`poker/`**: game con #1 **LUMA POKER** (`poker/index.html`, `poker/core/`, `poker/game/`). Nối về Plaza qua `../index.html`; Plaza mở Poker qua `poker/index.html`.
- **`server/`**: **1 máy chủ Cloudflare Worker duy nhất** (`https://luma-poker.haiduy2405.workers.dev`) giữ ví `VAULT`, bàn online `TableRoom`, bạn bè `PlayerBox`, góp ý `Inbox`. Dùng chung lõi luật từ `../poker/core/`.

## Luật chung

- Web thuần, không framework. Lõi `core/` và `poker/core/` là thuần logic (chạy được trong Node/Worker): không chạm DOM.
- Đồng bộ hệ thống màu OKLCH (`kit/kit.css`) và hệ nút sơn mài viền vàng dát 16+ trên toàn Plaza và các game con.
- **Tiền tệ chung**:
  - **Vàng**: chung toàn Plaza (kiếm từ điểm danh và mọi game con kể cả Poker; mua trang trí, AI Tool VIP, hoặc đổi ra Chip một chiều).
  - **Chip**: chỉ dùng trong Poker, **không đổi ngược về Vàng**.
  - Không nạp tiền thật, không đổi thưởng, không chuyển/tặng tiền giữa người chơi.
  - Ví cục bộ đồng bộ 2 chiều qua khóa chung `lpSharedWallet`; khi đăng nhập Google thì đồng bộ qua `VAULT` (trần offline tạm: **100M chip/ngày**, **1.000 vàng/ngày**).
- **Luật riêng trong `poker/`**:
  - Bot chỉ nhận `Table.view(T, ghế)`, không bao giờ thấy bài úp người khác; bot giả người (không gắn nhãn bot).
  - Vào bàn chỉ có mình, chạm ghế trống để mời người chơi hoặc bạn; bỏ tính năng Chơi nhanh 2X.
  - Không chép hình/logo/tên game khác; không sửa đè `poker/game/skin.js`; nhớ tăng `BAN` trong `sw.js` / `poker/sw.js` khi sửa mã.
- **Không commit bí mật**: `server/BI-MAT.local.txt`, `.env`, `server/.wrangler/`, `node_modules/` nằm trong `.gitignore`.

## Lệnh kiểm tra & chạy

- Kiểm toàn bộ (Plaza + Poker + Server): `npm test` (hoặc chạy riêng `node selftest.js`, `node poker/selftest.js --nhanh`, `cd server; npm test`).
- Chạy thử trên trình duyệt: `python -m http.server 8741 --bind 127.0.0.1` trong thư mục `LUMA-PLAZA` (Google OAuth nhận origin `localhost:8741`).
- Deploy máy chủ: `cd server; npx wrangler deploy`.
