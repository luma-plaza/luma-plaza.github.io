# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 22/12/2026 23:45, bởi Claude; web đang chạy `lpz-v356`, Card `lp-v151`; máy chủ `d2608539`, bản liền trước `fada6222`)

- **Mục tiêu đang theo**: Shop Plaza đợt 1 theo `docs/KE-HOACH-SHOP.md` (Sếp duyệt 22/12, gồm giá, danh hiệu không bán, giảm 20% hai món mỗi tuần). Mục tiêu lớn: `docs/KE-HOACH-AAA.md`.
- **Vừa xong, CHƯA commit, CHƯA lên web, CHƯA deploy máy chủ**: mã Shop đợt 1.
  - Shop: `plaza/shop.js`, `#shopOvl` trong `index.html`, cuối `plaza/plaza.css`. Danh mục, giá, luật mua: `poker/core/economy.js`. Vẽ khung, thẻ, danh hiệu: `kit/deo.js`. Nhạc sảnh và nghe thử: `kit/sound.js` (`lpNhacSanh`).
  - Máy chủ: sổ đồ đã mua `w.own` và quà đầu (`server/src/{wallet,vault}.js`); khung, thẻ, danh hiệu cho bạn bè và bàn Card (`friends, room, table-do`); ảnh `s1..s6` (`rank, room`).
  - Đã chạy và đạt: từng phần `npm test` (trừ i18n), `thu-shop`, `dem-nut-vang` các màn `shopplaza*` ở 3 cỡ máy, `thu-back`, `thu-nhan-giu`. Lúc đó phiên khác chưa sửa xong, nên phải chạy lại trước khi lên.
  - Chưa thử: điện thoại thật, tài khoản Google thật, bàn online thật có đồ đeo.
- **Đang dở**:
  - Codex đang giao hình vào `nguon/codex-shop-20261222/` (không nằm trong git): lúc 23:40 có 5/18, là `the-lua-man, the-vinh-san-ho, the-cung-dien, nguoi-1, nguoi-6`; đã xem, đạt. Đơn: `docs/YEU-CAU-CODEX-SHOP.md`.
  - 12 thẻ, 6 ảnh, 2 bộ và quà đầu đang ẩn bằng cờ `cho:1` trong `economy.js`.
  - Phiên BLOCKS đang sửa thẻ người chơi bàn online (`poker/game/nguoi-ban.js`, `tools/thu-nguoi-ban.js`), chung tệp với Shop: `poker/game/{app,online,nem,friends}.js`, `game.css`, `poker/index.html`, `poker/core/nguoi.js`, `server/src/{room,table-do,friends}.js`. Họ chờ phần Shop commit trước. `i18n` thiếu câu "Khách {0}{1}" (`room.js`) là phần của họ, đã nhắn.
  - Lỗi nhỏ cũ: `server/src/index.js` bỏ mất `ng` khi chuyển bàn lên online, người máy có thể đổi ngôn ngữ.
- **Chờ Sếp**:
  - Shop mới: chờ đủ 18 hình rồi lên (em khuyên), hay lên trước với khung, danh hiệu, nhạc?
  - Duyệt `docs/KE-HOACH-SWIM-4.md` (Swim thêm 4 chế độ).
  - Reef: quầng vàng vừa mắt chưa (`?gio=21` xem đêm). iPhone không rung: chờ làm app iOS hay không.
  - Thử điện thoại thật và Google thật: Rank, Shop, bàn Card, Bonbon. Gửi FPS và tên máy: https://luma-plaza.github.io/swim/index.html?do=1, https://luma-plaza.github.io/sanh3d/index.html?fps, https://luma-plaza.github.io/bonbon/index.html?fps=1
  - Cho xóa hay không 4 tệp Swim cũ (1,5 MB): `swim/audio/bgm-swim.m4a`, `swim/models/swim.glb`, `swim/img/bg-menu.webp`, `swim/img/menu-hero.webp`.
- **Việc tiếp theo**:
  1. Đủ hình: đổi thẻ ra `img/card-*.webp`, ảnh ra `img/av-s1..s6.webp` (tên theo `id` trong `economy.js`), bỏ `cho`, đặt `ra` là ngày lên. Bài thử trong `poker/selftest.js`, `server/test-vault.mjs`, `tools/thu-shop.js` có đoạn dựa vào `cho`: sửa theo. Xem hình thật ở shop, danh sách bạn, chat.
  2. Tăng phiên bản: `python tools/bump.py <tệp đã sửa…> --build --poker`, rồi `node tools/kiem-tham-chieu.js`. Chạy lại đủ bài thử.
  3. Commit riêng phần Shop (`git add -p` ở tệp chung), nhắn phiên BLOCKS. Xin Sếp rồi đưa lên: **máy chủ trước, web sau**. `wrangler deploy` lấy cả phần dở của phiên khác trong thư mục, nên báo họ trước.
  4. 28/12/2026 mùa rank đầu bắt đầu; 4/1/2027 xem lần chốt bảng và trả thưởng đầu tiên.
  5. Shop đợt 2, 3 trong kế hoạch chưa làm, chưa được giao.
- **Lệnh** (từ gốc dự án): web thử cổng 8741; `cd server; npx wrangler dev --port 8787`, mở `poker/index.html?srv=dev`. `npm test`. `PHAN=1 node tools/thu-shop.js <thư-mục-ảnh>` và `PHAN=2` chạy cùng lúc được (khoảng 1 phút). `CHI=shopplaza LECH=300 node tools/dem-nut-vang.js <thư-mục-ảnh>`. Đẩy web và deploy phải **xin Sếp từng lần**; `git fetch` trước khi đẩy.
- **Đừng vấp**:
  1. Nhiều phiên cùng repo: chỉ `git add` phần của mình. Dòng sửa trong `.gitignore` và `bonbon/tools/tao-man.js` không thuộc Shop.
  2. Máy bận thì `thu-back` hỏng giả: chạy riêng `node tools/thu-back.js <tên-phần> <số>`.
  3. Nút trong `.panel` bị `kit/aaa.css` tô vàng; đừng dùng `data-fr`, `data-sk` cho việc khác vì `kit/look.css` xóa nền.
  4. Đừng quay lại máy chủ trước `18541225` (hỏng nút xóa hồ sơ, bản cũ hơn nữa mất tin nhắn).
  5. Không sửa `poker/game/skin.js`; `bonbon/core/levels.js`, `fish/game/ca-hinh.js` sinh tự động.
  6. Giới hạn đã biết: hồ sơ bạn bè không gắn Google nên người sửa máy vẫn khoe được đồ chưa mua; đồ mua trước 22/12 không có trong sổ máy chủ.
- **Đọc thêm khi cần**: `docs/KE-HOACH-SHOP.md`; Rank, Bonbon, Reef, nợ cũ: đầu `docs/LICH-SU-TRANG-THAI.md`.

## Quyết định còn hiệu lực (luật giao diện, nút, hộp hỏi ở `CLAUDE.md`)

- 22/12: từ ván Card 151 trong ngày, thắng thua đều không tính điểm rank. Mức chặn 1.000 Vàng/ngày giữ nguyên.
- 22/12: Shop Plaza bán đồ dùng chung bằng Vàng; danh hiệu không bán, chỉ mở bằng thành tựu; khung mặc định theo rank, khung mua đeo thay được. Đổi Vàng ra Chip làm trong Card.
- 22/12: từ ván 151 trong ngày không tính điểm rank; mức chặn 1.000 Vàng/ngày giữ nguyên.
- 22/12: nút Back của điện thoại là Back trong game; ở sảnh bấm hai lần là thoát.
- 22/12: Swim mặc định dùng cá bậc thấp nhất (Cá Bảy Màu). Tạm bỏ gọi thoại, kể cả nút Messenger/Zalo, tới khi Sếp có hướng mới; chat bàn Poker lưu 60 tin.
- 22/12: Shop Card kiểu gacha sang, 5 tầng hiếm, chỉ bán món hiện thật ở bàn; Tip dealer 1/2/3 BB.
- 22/12: Bonbon 40 màn, trần 35 Vàng/ngày, có Nước cứu (miễn phí, một lần mỗi màn, dùng được cả khi hết lượt), lối vào là đèn chùm trên cổng BƠI; ảnh do Codex vẽ.
- 21/12: Vàng Blocks và Swim trần 35/ngày; 1 Vàng = 3000 chip một chiều. Sảnh 3D mặc định, phòng `7.8m`, 9 khu, bỏ `#dock`; Poker tên **LUMA CARD**; chỉ bật toàn màn hình thủ công; giữ kiểu thẻ phòng cũ và ảnh nền gốc ở sảnh Poker.

<!-- LICH-SU -->
## Lịch sử (không nạp tự động)

Đã chuyển sang `docs/LICH-SU-TRANG-THAI.md` (22/12/2026).
