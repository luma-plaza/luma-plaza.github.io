# Kế hoạch nâng cấp LUMA PLAZA và các game

Lập 22/12/2026 sau đợt kiểm tổng thể `lpz-v199`. Thứ tự theo "rủi ro thấp, lợi ích thấy ngay" trước. Mỗi việc ghi rõ cách biết là xong. Việc nào cần Sếp chốt thì có dấu **[Sếp chốt]**.

## 1. Kết quả kiểm tổng thể (22/12/2026)

**Đã chạy thật:** `npm test` đạt hết (Plaza 10, Reef 15, Blocks 16, Swim 28, Poker 151, Server 61 + bạn bè 34); cú pháp mọi tệp JS sạch; không tham chiếu tệp hỏng; `audit-ui.js` ở 360×640 và 390×844 cho Plaza, Sảnh 3D, Blocks, Reef, Swim, Poker.

**Lỗi tìm thấy và đã sửa trong đợt này**

| # | Lỗi | Hậu quả | Sửa |
|---|-----|---------|-----|
| 1 | `aaa.css` ở Blocks/Reef/Swim còn `?v=142`, Plaza/Poker `?v=149`; `kit.css` 76 và 95; `swim.js` 97 và 102 | Người đã chơi game đó giữ bản CSS/JS cũ, không thấy sửa mới (hộp xác nhận, nút nhiệm vụ…) | Đồng bộ lại (`aaa.css?v=150`, `kit.css?v=96`, `swim.js?v=103`) + **công cụ `tools/kiem-tham-chieu.js` chạy trong `npm test`** để không tái phát |
| 2 | Ô Vàng/Chip ở đầu Plaza và Sảnh 3D cao 25px | Khó chạm bằng ngón tay | Nới vùng chạm lên 44px bằng phần tử ẩn, không đổi hình |
| 3 | Reef: nút `+10`, "Xem tất cả" thấp 27–29px | Khó chạm | Nới vùng chạm (lên được vài px, không lấn nút kế bên) |
| 4 | Người xem (chưa có ghế) ném đồ ở bàn online: ví máy bị trừ chip nhưng máy chủ từ chối | Mất chip oan | Chặn ở máy khách, báo "Ngồi vào bàn rồi mới ném đồ được" |

**Lệch cảnh báo của audit, không phải lỗi:** `.bxPad` ở Blocks (hai cột bên khác chiều cao theo thiết kế), hàng phòng Poker cuộn ngang, hộp hướng dẫn lần đầu đè lên nút.

**Còn mở, chưa sửa (đã ghi vào các đợt bên dưới):** `.fBar.hungry` và `.rTop` ở Reef báo lệch tâm dọc (cần nhìn bằng mắt); nút Back của trình duyệt chưa hỏi xác nhận; Poker tại bàn chưa tạm dừng khi hộp hướng dẫn hiện; chưa có CI; tài liệu `THIET-KE.md` còn ghi Nông trại/Đấu trường/Phiêu lưu đã đổi; chưa thử điện thoại thật cho `v185`…`v199`.

## 2. Các đợt

### Đợt 1 — Chắc nền (làm trước, rủi ro thấp)
1. **CI tự chạy `npm test` khi push** (GitHub Actions). Xong khi: push một commit làm hỏng test thì thấy đỏ trên GitHub.
2. **Script bump một lệnh**: `python tools/bump.py` tự tăng `?v=`, `BAN`, `#lpVer`, thay cho sửa tay 6–10 chỗ mỗi lần (nguồn gốc lỗi #1). Xong khi: một lệnh làm `kiem-tham-chieu.js` vẫn đạt.
3. **Audit giao diện chạy tự động**: gói `audit-ui.js` + ba cỡ màn vào một lệnh `npm run audit` (cần Chrome headless), lưu danh sách lỗi đã duyệt để bỏ nhiễu. Xong khi: ra đúng bảng "không lỗi" hoặc danh sách lỗi thật.
4. **Dọn kho**: `sanh3d/room/bake_shell.png` (3,2MB), `bake_props.png` (2,6MB) và `tools/blender/room.blend*` (1,8MB) không được web dùng (web dùng `.webp`). Chuyển ra ngoài Git. **[Sếp chốt]** vì là xóa khỏi repo.
5. **Cập nhật `THIET-KE.md`** cho đúng hiện tại (Sảnh 3D mặc định, LUMA CARD/Blocks/Reef/Swim, bỏ Nông trại/Đấu trường/Phiêu lưu).
6. **Thử điện thoại thật** danh mục `v185`…`v199` do Sếp chơi, ghi lỗi vào một chỗ.

### Đợt 2 — Plaza (sảnh và tài khoản)
1. **Nút Back của điện thoại/trình duyệt** cũng hỏi "Về Plaza?" như nút trên màn (dùng `history.pushState` + `popstate`). Xong khi: bấm Back trong Blocks/Reef/Swim hiện hộp xác nhận.
2. **Hiệu năng Sảnh 3D trên máy yếu**: đo FPS thật trên một máy Android tầm trung, thêm hạ chất lượng tự động (giảm độ phân giải render, tắt bóng) khi dưới 40 FPS. Xong khi: có số FPS ghi trong `TRANG-THAI.md`.
3. **Hướng dẫn gọn hơn**: tour lần đầu còn 8 bước (đã bỏ nút "Hành trình" ở Sảnh 3D); cho phép bỏ qua tất cả ngay bước 1.
4. **Hồ sơ và Bạn bè**: chạy `audit-ui` ba cỡ màn cho hồ sơ/thẻ bạn bè; thử hai tài khoản thật; thêm nhắn "mời chơi" nhanh.
5. **Thông báo trong app thống nhất** (một lớp `LumaToast` cho mọi game thay các hộp riêng).
6. **PWA offline thật**: kiểm tra cache `sw.js` (131 tệp) có tải đủ khi mất mạng, bảng báo "đang offline".

### Đợt 3 — Từng game
**LUMA CARD (Poker)**
- Tạm dừng đồng hồ lượt và bot khi hộp hướng dẫn/xác nhận hiện ở bàn đang chơi.
- Bot phản ứng thỉnh thoảng bằng ném đồ (đã làm v198); thêm vài phản ứng khác (cảm xúc) không dùng lời.
- Thống kê cá nhân (tỉ lệ thắng, tay mạnh nhất) trong hồ sơ.
- Cân bằng Sit & Go và giải tham lam bằng dữ liệu bot mô phỏng.

**LUMA BLOCKS**
- Chế độ Thử thách hằng ngày (bàn cho sẵn, một lượt/ngày) làm nguồn Vàng thứ hai trong trần 35/ngày.
- Hiệu ứng combo và rung nhẹ (theo `lpPrefs`).
- Bảng điểm bạn bè (chỉ điểm cao nhất, qua server).

**LUMA REEF**
- Nhìn bằng mắt `.fBar.hungry` và `.rTop` rồi sửa nếu lệch.
- Cá mới và sự kiện theo mùa; nhiệm vụ đơn hàng đổi hằng ngày.
- Cho ăn hàng loạt (một chạm) vì thao tác kéo thả tốn nhiều lần chạm.

**LUMA SWIM**
- Kiểm gợi ý tạm dừng bằng chơi thật (mới kiểm cú pháp).
- Thêm vật cản/đợt mới, bảng điểm tuần.

### Đợt 4 — Kinh tế và máy chủ
1. **Vàng/Chip tin vào máy khách** (ví cục bộ đồng bộ lên `VAULT`, chỉ có trần ngày). Nếu sau này có bảng xếp hạng công khai hoặc phần thưởng thật thì phải chuyển sang tính ở máy chủ. Trước mắt: nhật ký giao dịch phía máy chủ để phát hiện bất thường. **[Sếp chốt]** có làm trước khi có bảng xếp hạng không.
2. **Giới hạn tần suất** cho `/p` (bạn bè), `/feedback`, `/wallet` (hiện chỉ có chặn ném đồ 700ms).
3. **Sao lưu `VAULT`** định kỳ (xuất dữ liệu Durable Object).
4. Sửa cảnh báo hệ thống còn mở: tác vụ `LUMALab sao luu SSD ve o D` không đọc được nhật ký.

### Đợt 5 — Phát hành
1. Đóng gói Capacitor Android (rồi iOS) theo `docs` M3.
2. Xuất bản OAuth Google, trang `privacy.html` đã có.
3. Báo lỗi ẩn danh (đếm lỗi JS, không thu dữ liệu cá nhân) để biết lỗi thật trên máy người chơi.

## 3. Thứ tự đề nghị
Đợt 1 (mục 1, 2, 5) → thử điện thoại thật → Đợt 2.1, 2.2 → Đợt 3 theo game Sếp thấy hay chơi nhất → Đợt 4 trước khi có bảng xếp hạng → Đợt 5.

## 4. Luật giữ chất lượng (đã áp dụng)
- Mỗi lần sửa UI: audit ba cỡ màn + phóng to từng cụm; mỗi lần sửa mã: `npm test` (đã gồm kiểm `?v=`).
- Không báo "xong" khi chưa chạy thật; phần chưa thử phải ghi rõ trong `TRANG-THAI.md`.
