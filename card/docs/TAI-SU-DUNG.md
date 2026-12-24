# Lấy gì từ Bí Trận Kỳ và Wishbrawl (20/12/2026)

Sếp giao: lấy hết những gì đã làm ở hai dự án mà không ảnh hưởng tới game poker (ghi công, nút, giao diện…). **Chỉ chép sang, không sửa gì ở hai dự án gốc.**

## Từ Bí Trận Kỳ (bản 1.0.3, web + Capacitor, đã phát hành)

| Ở LUMA POKER | Lấy từ | Đã đổi gì | Mức kiểm |
|---|---|---|---|
| `kit/kit.css` | `index.html`: cảm giác app, nút sơn mài + nút vàng lá có vệt sáng, nút đỏ son, công tắc, thanh âm lượng, bảng, toast, tài khoản, góp ý, ghi công, bảng tải APK, nhắc xoay dọc | Gom về một tệp, biến màu sang casino (đen nhung, vàng kim, đỏ, tím) | Đã mở trên trình duyệt 375×812 |
| `kit/kit.js` | `index.html`: cài đặt, Web Audio (giải mã sau chạm đầu, bus âm lượng, đổi cao độ nhẹ), nhạc theo tâm trạng có chuyển mờ và hạ nhạc, rung Capacitor/web, toast, cài đặt, ghi công, góp ý, bảng APK (cả trường hợp mở trong Zalo/Facebook), chặn menu giữ lâu, link ngoài trong app, tiếng chạm nút và mở bảng | Thành `window.LP` dùng chung, cấu hình qua `LP.setup`; một tiếng có nhiều biến thể | Đã bấm thử Cài đặt, Ghi công, Góp ý; chưa có tệp tiếng thật |
| `kit/account.js` | `index.html` phần tài khoản Google (web GIS + plugin `@capgo/capacitor-social-login`, đồng bộ 30 giây, xóa dữ liệu bấm 2 lần) | Dùng chung, nhận `clientId`, `sync`, `onReload` | Chưa chạy: chưa có Client ID |
| `kit/sync.js` | `sync.js` | Game tự khai khóa và cách gộp | Có test |
| `core/economy.js` (cách đóng gói ví) | `wallet.js`: quà đăng nhập 7 ngày, nhiệm vụ ngày chọn theo ngày, đóng gói + kiểm tổng chống sửa tay | Viết lại cho hai loại tiền chip/ngọc, nhiệm vụ chính + phụ, cứu trợ | Có test |
| `server/src/vault.js`, `inbox.js`, test | `server/src/` | Đổi tiêu đề trang góp ý; `index.js`, `wrangler.toml` viết mới (chưa có bàn online) | `npm test` 14 ok |
| `fonts/` | `fonts/` Be Vietnam Pro + giấy phép OFL | Bỏ WenKai (phông chữ Hán) | |
| `privacy.html` | `privacy.html` | Bản nháp cho poker | |
| `tools/am-thanh/` | `tools/am-thanh/` (sinh SA3/ACE-Step, bật ComfyUI vá WMI, đo, cắt + cân độ to) | Thêm loại `nen` = SA3 Medium | Chưa chạy lại |
| `docs/tham-khao/` | `docs/GOOGLE-DANG-NHAP.md`, `CH-PLAY.md`, `QUY-CHUAN-HINH-ANH.md`, `SHOP-TRANG-TRI.md` | Chép nguyên, đọc khi tới M4/M5 | |

Chưa lấy (lấy khi tới mốc): `build.py` (gộp một tệp + mã `?v=` chống cache, M1), cấu hình Capacitor + Android (M5, gói mới `com.lumalab.lumapoker`), khung phòng WebSocket (M4, viết lại vì máy chủ poker phải giữ bài).

## Từ Wishbrawl (Godot, nên chỉ lấy công cụ và quy chuẩn, không lấy mã game)

| Ở LUMA POKER | Lấy từ | Dùng để |
|---|---|---|
| `tools/am-thanh/tu-wishbrawl/xu_ly.py`, `do_mau.py`, `do_tung_ban.py` | `nguon/sa3-v2-sua-1512/` | Chọn bản SA3 theo độ sáng đích (không chọn "càng tối càng tốt"), ghép lớp trầm + lớp sắc |
| `tools/am-thanh/tu-wishbrawl/do_het.py`, `soi.py` | `cong-cu/earshot/` | Đo hàng loạt: độ to, đỉnh, trễ đầu, cụt đuôi (cần venv earshot của Wishbrawl) |
| `docs/tham-khao/HIEU-UNG.md` | `game/docs/HIEU-UNG.md` | Màu có nghĩa, giới hạn số hiệu ứng cùng lúc |
| `docs/tham-khao/AM-THANH-CACH-KHAI.md`, `SOAT-AM-THANH-1612.md` | `game/docs/` | Định dạng tệp tiếng, lỗi hay gặp (đục, thiếu "bốp" 2–5 kHz) |
| Ý thiết kế | `CHOT-SHOP-LINH-NGOC.md` | Mở dần tính năng cho người mới, thẻ bị khóa vẫn hiện số còn thiếu |
