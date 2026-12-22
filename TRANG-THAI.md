# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 22/12/2026, bởi Claude; web đang chạy `lpz-v356`, Card `lp-v151`; máy chủ `d2608539`, bản liền trước `fada6222`)

- **Mục tiêu đang theo**: `docs/KE-HOACH-AAA.md`. Hệ 20 rank của LUMA CARD (`docs/KE-HOACH-RANK.md`) đã lên web; thứ Hai 28/12/2026 (`SEASON0` trong `poker/core/rank.js`) mùa đầu bắt đầu, tuần này là chạy thử, không thưởng.
- **Vừa xong, đã lên web 22/12** (chi tiết: đầu `docs/LICH-SU-TRANG-THAI.md`):
  - Bàn Card (`dab431d`, `lpz-v355`): khung avatar nằm dưới lá bài, nhãn BET đủ nền, nhãn dài không chui dưới 5 lá chung, số "+thắng" không đè tên (`kit/aaa.css`); chữ thắng tự thu nhỏ hoặc xuống dòng (`FX.stamp`, `poker/game/fx.js`). Chơi ván thật trên Chrome ẩn ở 3 cỡ máy, `audit-ui`, mọi phần của `npm test` đạt; bản thật khớp commit.
  - Nhấn giữ 5 nút bật/tắt trong Cài đặt hiện chú thích (`kit/hold-tip.js`, bài `tools/thu-nhan-giu.js`).
  - Bonbon: đường về, bản đồ màn, về đúng sảnh 2D/3D (`59cd9b7`, `996a4d6`, `lpz-v356`).
  - Shop Plaza và khung theo rank (`cd01879`); hồ sơ, 64 thành tựu, nhiệm vụ, cân Vàng (`docs/KINH-TE-VANG.md`); hệ Rank (`4806a5c`); Reef quầng vàng.
  - Tất cả chưa thử trên điện thoại thật và tài khoản Google thật.
- **Đang dở**:
  - **Lỗi mất lá bài ở ván đầu (chưa sửa, chờ Sếp)**: vào bàn khi hình trang trí chưa tải xong thì cuối `G.init` (`poker/game/app.js`, dòng `reskin(); if (G.T) { buildTable(); paintAll(); }`) dựng lại bàn, xóa `#cards` và chip cược; tới lượt mình mà không thấy bài. Gặp 1 trong 6 lần thử trên web thật. Hướng sửa: ở đó chỉ gọi `drawTable(); buildTableBacks(); reskin()`, không `buildTable()`. Kiểm: làm chậm tải hình, vào bàn ngay, tới lượt mình phải có 2 lá `#cards .card[data-seat="0"]`.
  - **Shop Plaza đợt 1 (`docs/KE-HOACH-SHOP.md`, Sếp duyệt): viết xong, CHƯA commit, CHƯA lên web**, là phần lớn các tệp đang sửa trong `git status` (`plaza/`, `kit/deo.js`, `kit/sound.js`, `poker/`, `server/`). Chờ hình 12 thẻ tên, 6 ảnh theo `docs/YEU-CAU-CODEX-SHOP.md`: món chờ mang cờ `cho:1` trong `poker/core/economy.js`; có hình thì đổi ra `img/card-*.webp`, `img/av-s*.webp`, bỏ cờ, đặt `ra`. Kiểm: `node tools/thu-shop.js` (PHAN=1|2), `CHI=shopplaza node tools/dem-nut-vang.js`. Khi lên: tăng phiên bản, máy chủ trước, web sau. Giới hạn: người biết sửa máy vẫn gửi được mã đồ chưa mua; đồ mua trước 22/12 không có trong sổ `w.own`.
  - **Phiên khác đang làm chung cây**: thẻ người chơi ở bàn (`poker/game/nguoi-ban.js`, `tools/thu-nguoi-ban.js`), tên "Khách 1234", dòng "mã bàn / Blind" của bàn online xếp lại hai hàng (`poker/game/online.js`). Chưa commit; tách phần khi commit.
  - `server/src/index.js` bỏ mất `ng` khi chuyển bàn lên online, nên người máy có thể đổi ngôn ngữ và độ nói.
- **Chờ Sếp**:
  - Sửa lỗi mất lá bài rồi lên web luôn, hay chỉ sửa trên máy.
  - Duyệt `docs/KE-HOACH-SWIM-4.md` (Swim thêm 4 chế độ).
  - Reef: quầng vàng vừa mắt chưa (`?gio=21` xem đêm). iPhone không rung vì Safari không có lệnh rung; em khuyên chờ app iOS.
  - Thử điện thoại, gửi FPS và tên máy: https://luma-plaza.github.io/swim/index.html?do=1, https://luma-plaza.github.io/sanh3d/index.html?fps, https://luma-plaza.github.io/fish/index.html, https://luma-plaza.github.io/bonbon/index.html?fps=1; bàn Card, rank, nhạc, nhắn tin bạn thật, chế độ máy bay.
  - Cho xóa hay không 4 tệp Swim cũ (1,5 MB): `swim/audio/bgm-swim.m4a`, `swim/models/swim.glb`, `swim/img/bg-menu.webp`, `swim/img/menu-hero.webp`.
- **Việc tiếp theo**: 1. Lỗi mất lá bài. 2. Xong và đưa Shop Plaza đợt 1 lên. 3. Thứ Hai 4/1/2027 xem lần chốt bảng rank và trả thưởng đầu tiên có đúng không. 4. Sửa theo số đo điện thoại, rồi đợt kế trong `docs/KE-HOACH-AAA.md`.
- **Nợ cũ**: máy chủ thật còn tài khoản thử "Thu A", "Thu B"; Tip ở bàn online; gom cỡ chữ Card; cá Reef chưa chui qua lòng cầu; vào hoặc rời Card lần đầu khựng 0,1–0,2 giây.
- **Lệnh** (từ gốc dự án): web thử cổng 8741; `cd server; npx wrangler dev --port 8787` rồi mở `poker/index.html?srv=dev`; `npm test`; `node tools/thu-rank.js <thư-mục-ảnh>`; `CHI=card-rank node tools/dem-nut-vang.js <thư-mục-ảnh> [360]`; `node tools/{thu-back,thu-offline}.js`; `python tools/bump.py <tệp…> --build --poker` rồi `node tools/kiem-tham-chieu.js`. Đẩy web và `npx wrangler deploy` phải **xin Sếp từng lần**.
- **Đừng vấp**:
  1. Nhiều phiên chung cây: chỉ `git add` tệp của mình, `git fetch` trước khi đẩy. Lên web riêng một việc: `git worktree add` từ `master`, áp phần của mình, `bump.py`, kiểm, đẩy; rồi `bump.py` lại ở cây chính. `bump.py` có thể hỏng giữa chừng khi tệp đang bị khóa: chạy `kiem-tham-chieu.js` và sửa trang còn số cũ, đừng chạy lại (sẽ tăng thêm một số).
  2. Bài thử trình duyệt chạy lần lượt (trùng cổng thì hỏng giả); `thu-chat` chạy riêng; `test-room.mjs` đôi lúc hỏng ngẫu nhiên. `dem-nut-vang` báo "ĐÈ NHAU" giữa bảng nổi và thẻ phòng phía sau là bình thường.
  3. Nút trong `.panel` dùng `data-a` bị mất nền vàng. Nhãn hành động ở ghế mang lớp theo tên lệnh (`.bub.bet`), dễ trùng lớp khác.
  4. Quay lại máy chủ cũ: bản trước `4159a80d` làm mất tin nhắn, bản trước `18541225` làm hỏng nút xóa hồ sơ.
  5. Trang mới cần `<meta name="color-scheme" content="dark">`; vùng kéo cần `touch-action:none`; chuyển trang gọi `LumaScene.go`; lớp mới khai với `kit/back.js`. Đổi dữ liệu lưu thì sửa `privacy.html`. Không sửa `poker/game/skin.js`.
  6. Đừng sửa tay `bonbon/core/levels.js`, `fish/game/ca-hinh.js`. Tệp Swim mới phải vào importmap và `CORE` của `sw.js`. Câu ghép số cần mẫu dịch `{0}`.
  7. GitHub Pages báo 503: `gh run rerun <mã> --failed`.
- **Đọc thêm khi cần**: `docs/KE-HOACH-RANK.md`, `docs/LICH-SU-TRANG-THAI.md`.

## Quyết định còn hiệu lực (luật giao diện, nút, hộp hỏi ở `CLAUDE.md`)

- 22/12: từ ván Card 151 trong ngày, thắng thua đều không tính điểm rank. Mức chặn 1.000 Vàng/ngày giữ nguyên.
- 22/12: nút Back của điện thoại là Back trong game; ở sảnh bấm hai lần là thoát.
- 22/12: Swim mặc định dùng cá bậc thấp nhất (Cá Bảy Màu). Tạm bỏ gọi thoại, kể cả nút Messenger/Zalo, tới khi Sếp có hướng mới; chat bàn Poker lưu 60 tin.
- 22/12: Shop Card kiểu gacha sang, 5 tầng hiếm, chỉ bán món hiện thật ở bàn; Tip dealer 1/2/3 BB.
- 22/12: Bonbon 40 màn, trần 35 Vàng/ngày, có Nước cứu (miễn phí, một lần mỗi màn, dùng được cả khi hết lượt), lối vào là đèn chùm trên cổng BƠI; ảnh do Codex vẽ.
- 21/12: Vàng Blocks và Swim trần 35/ngày; 1 Vàng = 3000 chip một chiều. Sảnh 3D mặc định, phòng `7.8m`, 9 khu, bỏ `#dock`; Poker tên **LUMA CARD**; chỉ bật toàn màn hình thủ công; giữ kiểu thẻ phòng cũ và ảnh nền gốc ở sảnh Poker.

<!-- LICH-SU -->
## Lịch sử (không nạp tự động)

Đã chuyển sang `docs/LICH-SU-TRANG-THAI.md` (22/12/2026).
