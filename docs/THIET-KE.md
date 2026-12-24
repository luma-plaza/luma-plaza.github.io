# LUMA PLAZA — trang thiết kế

Cập nhật 22/12/2026 (kế hoạch chi tiết các đợt tiếp theo: `KE-HOACH-NANG-CAP.md`).

## Một câu
Siêu game màn hình dọc, sang trọng, 13+ (LUMA CARD là app riêng 18+) — sảnh trung tâm nối nhiều game con (hiện có **LUMA CARD** (Poker), **LUMA BLOCKS** (xếp hình), **LUMA REEF** (nuôi cá), **LUMA SWIM** (bơi); Sảnh 3D là sảnh mặc định, Sảnh 2D vẫn dùng được), dùng chung **tài khoản Google**, **ví Vàng trên máy chủ**, đồ trang trí và hệ thống thiết kế.

## Đã chốt ✔
- ✔ Tên: **LUMA PLAZA** (dự án Google Cloud: `luma-plaza`).
- ✔ Quan hệ với **LUMA POKER**: Poker là game con đầu tiên và là cánh cửa bí mật — người chơi vào Poker chơi bình thường, chỉ khi cần/tò mò về Vàng mới thấy cánh cửa ra LUMA Plaza.
- ✔ **Tiền tệ**:
  - **Vàng** (chung cả Plaza): kiếm từ đăng nhập hằng ngày và các game con (Nông trại, Đấu trường, Phiêu lưu…). Dùng mua đồ trang trí chung, tính năng VIP (như AI Tool VIP), và đổi ra tiền riêng của từng game con (như Chip Poker).
  - **Chip** (chỉ trong Poker): thắng thua trong ván bài, ném đồ, nhiệm vụ Poker. Đổi ngược thành Vàng mất 10%, trần 100 Vàng/ngày (Sếp chốt 23/12/2026).
  - Không nạp tiền thật, không đổi thưởng, không chuyển/tặng giữa người chơi.
- ✔ **Ví máy chủ (`VAULT`)**: dùng chung Durable Object `VAULT` gắn `g:<sub>` của tài khoản Google. Trần thu nhập offline tạm: **100M chip / ngày** và **1.000 vàng / ngày**.
- ✔ **Đồng bộ thiết kế**: dùng chung bảng màu OKLCH (`kit/kit.css`), phông `Be Vietnam Pro`, nút vàng lá/sơn mài, cảm giác app dọc chuyên nghiệp.

## Kiến trúc vỏ Plaza (M0 — đang dựng)
1. **Sảnh trung tâm**: Sảnh 3D (`sanh3d/`) mặc định, Sảnh 2D (`index.html`); vào các game con LUMA CARD, BLOCKS, REEF, SWIM cùng Điểm danh, Bạn bè, Nhiệm vụ, Vòng quay, Kho Vàng, Cài đặt.
2. **Kho Vàng**: hiển thị số dư Vàng & Chip từ `VAULT`, trần nhận offline còn lại trong ngày, đổi Vàng ↔ Chip qua `POST /wallet`.
3. **Tài khoản Google**: đăng nhập một lần bằng Client ID `luma-plaza`, đồng bộ ví `VAULT`.
4. **Cổng cắm game con (`core/plaza.js`)**: mỗi game con khai báo `id`, `name`, `tag`, `status` (`live` | `soon`), `currency`, `earnGold`, `url` — thêm game mới chỉ cần đăng ký vào danh mục và nối ví Vàng qua `/wallet`.

## Mốc tiếp theo (đề xuất, chờ Sếp chốt)
- **M1** (xong 21/12): Reef, LUMA Blocks, LUMA Swim đã mở; Nông trại/Đấu trường/Phiêu lưu bỏ khỏi kế hoạch (thay bằng bốn game trên).
- **M2** (phần lớn xong): hồ sơ chung Plaza, ảnh đại diện, thẻ bạn bè, thành tựu. Còn: tủ đồ trang trí chung.
- **M3**: Đóng gói chung web + Android (Capacitor) và trang chủ / quyền riêng tư để Publish OAuth Google.
