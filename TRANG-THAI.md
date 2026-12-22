# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 22/12/2026, bởi Claude — Plaza `lpz-v306`, Poker `lp-v124`)

- **Mục tiêu đang theo**: nâng cấp **chiều dọc** toàn Plaza lên tầm AAA (Sếp giao 22/12; mở rộng nội dung để sau). Kế hoạch: `docs/KE-HOACH-AAA.md` (Đợt 0–7).
- **Vừa xong**:
  - **Đợt 0 xong, commit `edbba95`, đã đẩy GitHub Pages**: web thật là `lpz-v306`, giá Shop khớp máy chủ (Bàn Ngọc lục bảo 280). Sửa: Swim cá mặc định = Cá Bảy Màu từ màn chờ (Sếp chốt, không có cá mặc định riêng; ai nuôi Bảy Màu thật thì được luôn kỹ năng); Sảnh 2D bỏ thanh trống và số phiên bản đè góc; tên ở sảnh Card đủ dấu; ngăn mini-game ẩn hẳn; Reef không cắt chữ dưới nút; tiêu đề vàng đủ dấu; không rung trước lần chạm đầu. `npm test` đạt trên đúng bản đã commit; xem ở 360×640, 390×844, 412×915.
  - Commit `aac6bb1` (Tip dealer 1/2/3 BB) và `0eafa64` (Bonbon bước 6). Tip trừ chip sau ván: đã xem thật, đúng.
  - Deploy máy chủ bản Shop mới: version `55f67eca-630b-4d8f-889e-246c14137cd9`, trang gốc trả 200. Bản trước để quay lui: `43821550-3a51-4308-b378-e4cdabe7800c`. Chưa thử mua thật bằng tài khoản Google.
  - Nhạc nền Bonbon: `bonbon/audio/bgm-ban-do.m4a` (62,5 giây), `bgm-choi.m4a` (86,5 giây), sinh bằng ACE-Step (`bonbon/tools/nhac.json`, `lam_nhac.py`). Kiểm trên trình duyệt: chuyển bài, tắt, bật lại đúng. `npm test` đạt.
  - Rà chạy thật toàn Plaza ở 390×844, viết `docs/KE-HOACH-AAA.md`.
- **Đang dở / chưa kiểm**:
  - **Nhấn giữ biểu tượng hiện thông tin (CHƯA COMMIT, đã kiểm, `lpz-v307` / `lp-v125`)**: `kit/hold-tip.js` nạp ở cả 7 trang; tên lấy từ `aria-label`/`title`, lời giải thích ở bảng `MO_TA` trong tệp đó. Kiểm: `node tools/thu-nhan-giu.js` (cảm ứng thật của Chrome, 33 bước, ~15 giây), tìm biểu tượng thiếu tên bằng `tools/audit-tip.js`. Kèm: `kit/lang/en-chung.js`, `poker/game/nem.js`, `fish/game/fish.js` (lớp `ic-bowl`/`ic-clock`), thẻ script và `?v=` ở các trang HTML, `sw.js`, `poker/sw.js`. Chưa thử trên điện thoại thật.
  - `server/test-room.mjs` hỏng chập chờn ở các ca kiểm hành vi ngẫu nhiên của bot (treo máy, thời gian nghĩ, số câu chat): mỗi lần chạy hỏng một ca khác nhau.
  - `audit-ui.js` còn báo ở chỗ đã có từ trước: Reef `.rTop` (lưới hai hàng), Blocks `.bxPad` (cụm phím), sảnh Card thẻ cuộn dưới thanh đáy.
  - Nhạc Bonbon chưa ai nghe bằng tai. Chưa thử điện thoại thật, iPhone, bàn online hai người.
  - Từ trước: ví `lpWallet` có thể bị tab cũ ghi đè món đang trang bị; bảng điểm bạn bè cho thử thách ngày Bonbon chưa làm; Tip chưa có ở bàn online.
- **Chờ Sếp**: duyệt Đợt 1 LUMA Look; nghe thử nhạc Bonbon trên web thật.
- **Việc tiếp theo (theo thứ tự)**: 1. Đợt 1 LUMA Look (`docs/KE-HOACH-AAA.md`). 2. Đợt 2 LUMA SWIM (giữ Cá Bảy Màu làm mặc định).
- **Lệnh chạy và kiểm** (từ `C:\LUMALab\games\LUMA-PLAZA`): chạy thử `python -m http.server 8741 --bind 127.0.0.1`. Test (~15 giây): `PYTHONIOENCODING=utf-8 python C:\LUMALab\KHO-TRI-THUC\cong-cu\gon.py -- npm test`. Tăng phiên bản: `python tools/bump.py <tệp…>` và `--build` / `--poker`, rồi `node tools/kiem-tham-chieu.js`. Sinh nhạc: bật `poker/tools/am-thanh/chay_comfy.py` bằng python nhúng của ComfyUI, chạy `sinh.py`, xong nhớ tắt. Deploy máy chủ `cd server; npx wrangler deploy` (**xin Sếp từng lần**).
- **Đừng vấp**: (1) `bonbon/core/levels.js` sinh tự động: sửa thiết kế trong `bonbon/tools/tao-man.js`. (2) Sảnh 3D ẩn mọi khối không có `userData.dyn` khi `room.glb` nạp xong: khối mới phải đánh dấu dyn; khu treo cao dùng trường `y` trong `STATIONS`. (3) Trong Bonbon không đặt biến CSS tên `--sh` (đụng khung `kit/phone.js`); dùng `--tsh`. (4) Khung trình duyệt bị ẩn thì RAF/animation chạy chậm: ảnh chụp lúc lớp phủ đang mờ dần trông như lỗi, chờ thêm rồi chụp lại. (5) Cache: xóa service worker + `fetch(url,{cache:'reload'})` đúng URL có `?v=`. (6) Luật Plaza: icon có sẵn, ít chữ, UI không đóng khung, phone-first; `kit/aaa.css` luật nút rất mạnh. (7) Nhiều phiên cùng repo: chỉ `git add` tệp của mình; không commit `server/BI-MAT.local.txt`, `.env`; không tiền thật. (8) `poker/game/skin.js` không sửa; sửa Poker nhớ tăng `BAN` ở `poker/sw.js`.
- **Đọc thêm khi cần**: `poker/docs/YEU-CAU-CODEX-SHOP.md` (phiếu ảnh Shop), `docs/KE-HOACH-BONBON.md` (kế hoạch + tiến độ Bonbon), `docs/YEU-CAU-CODEX-ANH.md` (phiếu ảnh + kết quả), `CLAUDE.md`, `docs/THIET-KE-UI.md`; lịch sử cũ ở `docs/LICH-SU-TRANG-THAI.md`.

## Quyết định còn hiệu lực

- 22/12: Swim không vẽ cá mặc định riêng; mặc định dùng cá bậc thấp nhất (Cá Bảy Màu).
- 22/12: Shop LUMA CARD kiểu gacha sang (không chép tên/hình game khác), 5 tầng độ hiếm, ảnh Codex vẽ, chỉ bán món hiện thật ở bàn; Tip dealer có 3 mức 1/2/3 BB, hiệu ứng theo mức, báo cả bàn.
- 22/12: game mới **LUMA BONBON** (ghép 3 chủ đề sô-cô-la sang): Sếp duyệt chủ đề, tên tạm LUMA BONBON, 40 màn bản đầu, trần 35 Vàng/ngày, cơ chế riêng Nước cứu; không chép tên/hình/bản đồ của Candy Crush. Lối vào = đèn chùm treo trên cổng BƠI ở Sảnh 3D. Ảnh do Codex vẽ.

- 22/12: voice chat **không tự làm** (tốn TURN); dùng nút mở Messenger/Zalo của bạn bè. Chat bàn Poker **có lưu lịch sử** (60 tin).
- 22/12: luật giao diện — icon có sẵn của Plaza, ít chữ nhất có thể, chi tiết phụ chạm mới hiện, phone-first (bộ nhớ `icon-thay-chu`, `icon-co-san`).

- 21/12: điện thoại dọc là nền tảng chính; Vàng Blocks/Swim trần 35/ngày; 1 Vàng = 3000 chip một chiều; Swim thay ô Đấu trường.
- 21/12: Sảnh 3D là mặc định, chốt phòng `7.8m`, bỏ `#dock`, đủ 9 khu tương tác trực tiếp; mục Poker đổi thành **LUMA CARD**.
- 21/12: tắt tự động fullscreen (chỉ bật thủ công trong Cài đặt); giữ nguyên kiểu thẻ phòng cũ và ảnh nền gốc ở sảnh Poker.

<!-- LICH-SU -->
## Lịch sử (không nạp tự động)

Đã chuyển sang `docs/LICH-SU-TRANG-THAI.md` (22/12/2026).
