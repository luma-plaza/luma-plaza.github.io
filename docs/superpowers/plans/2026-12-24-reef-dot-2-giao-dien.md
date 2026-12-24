# Reef Đợt 2: dọn giao diện Nuôi cá

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans.

**Goal:** Danh sách cá, cửa hàng, đơn hàng cùng một kiểu với bảng chi tiết cá mẫu, dễ đọc, không hộp.

**Architecture:** Chỉ đổi phần dựng HTML trong `fish/game/fish.js` và kiểu trong `fish/game/bang.css`. Luật ở `fish/core/` giữ nguyên.

**Spec:** `docs/superpowers/specs/2026-12-24-reef-nuoi-ca-2-design.md` mục 4, Đợt 2.

**Mẫu phải theo:** `showFishDetail` trong `fish/game/fish.js` và phần đầu `fish/game/bang.css` (`.nuocSau`, `.nutChu`, `.h-*`, `.ctSo`).

## Global Constraints
- Không hộp, không nền mờ, không dải nền sau nút hoặc dòng. Tối đa một nút vàng khối mỗi màn.
- Chữ nhỏ nhất 14px (đơn vị khung 450), tên 18px trở lên. Vùng chạm ít nhất 44px. Biểu tượng thay chữ phải có `data-tip`.
- Chữ giao diện dùng `var(--display)` cho tên và số, `var(--font)` cho câu. Không dùng phông có chân.
- Giữ nguyên mọi thuộc tính `data-*` và id đang có (`data-fd-open`, `data-fd-sell`, `data-fd-close`, `data-fd-expand`, `data-buy`, `data-goto`, `data-tank-list`, `data-deliver`, `data-fid`, `data-go`, `#tankList`).
- Chữ mới có bản dịch trong `fish/lang/en.js`. Kiểu mới viết vào `bang.css`; gỡ luật cũ không còn dùng trong `fish.css`.

## Review Focus
1. Bể 8 con, máy 360x640: con cuối cuộn tới được, không bị nút Đóng che.
2. Bể trống: danh sách nói rõ chưa có cá và có lối sang cửa hàng.
3. Bể đầy nhưng đủ Vàng: vẫn xem được giá và thông tin từng loài.
4. Tên dài ở tiếng Anh, số tiền 5 chữ số: không đè nhau.
5. Cả ba đơn đã xong: màn không trông như bị lỗi.

### Task 0: Mẫu chi tiết cá, màu độ hiếm, bể trống (Opus) — xong

### Task 1: Danh sách cá (`showTankList`)
- [ ] Đầu bảng: tên bể (kiểu `h3` của mẫu), `8/8` kèm biểu tượng cá; bỏ dòng liệt kê từng loài.
- [ ] Xếp: giao được đơn, bán được, đang đói, còn lại (sắp lớn trước). Mỗi dòng: ảnh cá to hơn (khoảng 84px), tên, độ hiếm bằng `.h-*`, trạng thái ngắn; bên phải là `Bán +N` chữ vàng nổi, biểu tượng món thèm, hoặc thời gian còn lại.
- [ ] Có đơn cần con đó thì thêm biểu tượng đơn hàng (`img/nav-orders.webp`) có `data-tip`.
- [ ] Danh sách cao theo màn, nút Thêm ô và Đóng dùng `.nutChu`, luôn thấy được.

### Task 2: Cửa hàng (nhánh `tab === 'shop'`)
- [ ] Mỗi loài một dòng ngang: ảnh trái, tên và số liệu giữa, giá phải. Ở 390x844 thấy ít nhất 6 loài khi chưa cuộn.
- [ ] Thứ tự: mua được ở bể này, cần bể khác, chưa đủ cấp. Nhóm sau mờ hơn nhưng vẫn đọc được.
- [ ] Bể đầy: một dòng báo ở đầu trang kèm lối mở danh sách cá (`data-tank-list`); từng loài vẫn hiện giá, nút mua khóa.
- [ ] Chạm hình cá để mua vẫn chạy như cũ.

### Task 3: Đơn hàng (nhánh `tab === 'orders'`)
- [ ] Ba đơn chia đều phần cao của màn. Mỗi đơn: người đặt, con cá cần (to), tiến độ, thưởng.
- [ ] Đã có cá hợp: hiện đúng con sẽ giao và nút Giao; chưa có: ghi loài đó đang nuôi tới đâu nếu có, không thì Tìm cá.
- [ ] Đã xong: con cá sáng, dấu tích; xong cả ba thì hiện phần thưởng thêm đã nhận.

Mỗi Task: chụp trước và sau ở 360x640, 390x844, 412x915, Việt và Anh; `audit-ui` sạch; `node fish/selftest.js`, `node tools/i18n-quet.js --kiem`, `node tools/xem-reef.js <ảnh> kiem`, `anhngu`, `node tools/thu-back.js fish <số>` và `fish-the` đạt; commit riêng.
