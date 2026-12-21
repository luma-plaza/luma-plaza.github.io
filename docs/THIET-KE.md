# LUMA PLAZA — trang thiết kế

Cập nhật 21/12/2026.

## Một câu
Siêu game màn hình dọc phong cách 16+ sang trọng — sảnh trung tâm nối nhiều game con (mở đầu bằng **LUMA POKER**, tiếp theo **Nông trại**, **Đấu trường**, **Phiêu lưu**), dùng chung **tài khoản Google**, **ví Vàng trên máy chủ**, đồ trang trí và hệ thống thiết kế.

## Đã chốt ✔
- ✔ Tên: **LUMA PLAZA** (dự án Google Cloud: `luma-plaza`).
- ✔ Quan hệ với **LUMA POKER**: Poker là game con đầu tiên và là cánh cửa bí mật — người chơi vào Poker chơi bình thường, chỉ khi cần/tò mò về Vàng mới thấy cánh cửa ra LUMA Plaza.
- ✔ **Tiền tệ**:
  - **Vàng** (chung cả Plaza): kiếm từ đăng nhập hằng ngày và các game con (Nông trại, Đấu trường, Phiêu lưu…). Dùng mua đồ trang trí chung, tính năng VIP (như AI Tool VIP), và đổi một chiều ra tiền riêng của từng game con (như Chip Poker).
  - **Chip** (chỉ trong Poker): thắng thua trong ván bài, ném đồ, nhiệm vụ Poker. Không đổi ngược thành Vàng.
  - Không nạp tiền thật, không đổi thưởng, không chuyển/tặng giữa người chơi.
- ✔ **Ví máy chủ (`VAULT`)**: dùng chung Durable Object `VAULT` gắn `g:<sub>` của tài khoản Google. Trần thu nhập offline tạm: **100M chip / ngày** và **1.000 vàng / ngày**.
- ✔ **Đồng bộ thiết kế**: dùng chung bảng màu OKLCH (`kit/kit.css`), phông `Be Vietnam Pro`, nút vàng lá/sơn mài, cảm giác app dọc 16+ chuyên nghiệp.

## Kiến trúc vỏ Plaza (M0 — đang dựng)
1. **Sảnh trung tâm**: thẻ lớn vào **LUMA POKER** + 3 khu sắp mở (**Nông trại**, **Đấu trường**, **Phiêu lưu**).
2. **Kho Vàng**: hiển thị số dư Vàng & Chip từ `VAULT`, trần nhận offline còn lại trong ngày, đổi Vàng → Chip một chiều qua `POST /wallet`.
3. **Tài khoản Google**: đăng nhập một lần bằng Client ID `luma-plaza`, đồng bộ ví `VAULT`.
4. **Cổng cắm game con (`core/plaza.js`)**: mỗi game con khai báo `id`, `name`, `tag`, `status` (`live` | `soon`), `currency`, `earnGold`, `url` — thêm game mới chỉ cần đăng ký vào danh mục và nối ví Vàng qua `/wallet`.

## Mốc tiếp theo (đề xuất, chờ Sếp chốt)
- **M1** (21/12: Reef và LUMA Blocks đã mở, ô Nông trại được thay bằng LUMA Blocks): Chọn game kiếm Vàng kế tiếp (Đấu trường / Phiêu lưu) để người chơi hết vàng ở Poker bước ra Plaza có ngay chỗ kiếm vàng thật.
- **M2**: Tủ đồ trang trí & hồ sơ chung Plaza (khung ảnh, danh hiệu, ảnh đại diện dùng chung qua mọi game con).
- **M3**: Đóng gói chung web + Android (Capacitor) và trang chủ / quyền riêng tư để Publish OAuth Google.
