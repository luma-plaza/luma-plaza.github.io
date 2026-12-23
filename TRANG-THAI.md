# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 23/12/2026, bởi Claude; web đang chạy `lpz-v360`, Card `lp-v154`; máy chủ `ea4cd87a`, bản liền trước `d7094ebf`)

- **Card vòng 2 (đợt 0 đến 6)** đã gộp vào `master` và lên web cùng máy chủ 23/12 (`docs/KE-HOACH-CARD-2.md`). `docs/KE-HOACH-CARD-2.nhap-22-12.md` là bản nháp cũ chưa theo dõi, Sếp không cần thì xóa.
- **Mục tiêu đang theo**: nghe Sếp chơi thử bản `lpz-v360` rồi chỉnh. Mục tiêu lớn: `docs/KE-HOACH-AAA.md`. Sếp muốn phiên Opus điều hành, việc model nhỏ làm tốt thì giao phiên phụ Sonnet. 23/12 Sếp bảo "còn việc hay kế hoạch gì làm hết đi".
- **Đã lên web và máy chủ 23/12** (`lpz-v360`, `lp-v154`):
  - **Bonbon, Tiệm đông khách**: luật `bonbon/core/tiem.js`, cân bằng `tools/mo-phong-tiem.js` (ván 4–5 phút; mới, vừa, giỏi thường được khoảng 9, 12, 14 khách). Kỷ lục tuần ở bảng điểm bạn bè (khóa `ht`, `hw`).
  - **Bonbon, Khay câu đố**: luật `cau-do.js`, 60 câu sinh bằng `tools/tao-cau-do.js` (đừng sửa tay `cau-do-data.js`), giải 8 câu mở khay kế, mỗi câu 1 Vàng một lần. Cả hai mở sau màn 5, xem bạn chơi được. Kế hoạch: `docs/KE-HOACH-BONBON-3.md`.
  - **Shop đợt 2, làm thử**: nội thất Ngọc lục 320 Vàng cho Sảnh 3D.
  - **Swim đợt 1**: Đua cá, Nước rút (`docs/KE-HOACH-SWIM-4.md`).
  - Từ bản `lpz-v357`: Shop đợt 1 đủ hình thật, thẻ người chơi ở bàn Card online, sửa mất lá bài ván đầu, mốc sao Bonbon dễ hơn, người máy giữ ngôn ngữ. Ngày lên kệ `ra: '2026-12-23'` trong `poker/core/economy.js`: lên muộn hơn thì đổi.
  - Chưa thử: điện thoại thật, đăng nhập Google thật.
- **Đang dở (23/12, chưa lên web)**: trên `master` đã có Swim đợt 2, 3 (Hành trình 30 màn, Săn ngọc; cần deploy máy chủ vì khóa `nr`, `sn`, `sh`), Tip dealer ở bàn online, nội thất Đêm lam, Hoàng kim, vẹt, mèo, cá Reef bơi sau cầu. Còn chờ gộp hai nhánh phiên phụ: `claude/card-no-cu-e7b23b` (gom cỡ chữ Card) và `claude/noi-that-76b1fe` (nhãn dán, bong bóng chat, vẽ lại mèo). Gộp xong: `bump`, chạy đủ bài kiểm, rồi xin Sếp deploy và đẩy web. Món nợ khựng khi vào Card: đo lại thì chỉ còn lúc màn đang che, coi như xong. Hai bài nhạc sảnh mới cần Sếp làm bằng Suno.
- **Chờ Sếp**:
  - Chơi thử Card mới trên điện thoại: khay tố, thẻ kết ván, cảnh all-in, mặt bàn.
  - Chơi thử hai chế độ Bonbon và Swim đợt 1 trên điện thoại: có vui không, khay 3 có quá khó không (`k3-03`, `k3-06`).
  - Đo Sảnh 3D trên điện thoại (`sanh3d/index.html?fps`) với bộ Ngọc lục; đạt mới làm Đêm lam, Hoàng kim, vẹt, mèo. Shop đợt 3 chỉ làm nếu người chơi nhắn tin nhiều. Swim đợt 2, 3 quyết sau khi chơi đợt 1.
  - Reef: quầng vàng vừa mắt chưa (`?gio=21` xem đêm). iPhone không rung: chờ làm app iOS hay không.
  - Gửi FPS và tên máy: https://luma-plaza.github.io/swim/index.html?do=1, https://luma-plaza.github.io/sanh3d/index.html?fps, https://luma-plaza.github.io/bonbon/index.html?fps=1
  - Cho xóa hay không 4 tệp Swim cũ (1,5 MB): `swim/audio/bgm-swim.m4a`, `swim/models/swim.glb`, `swim/img/bg-menu.webp`, `swim/img/menu-hero.webp`.
- **Việc tiếp theo**:
  1. Sửa theo những gì Sếp thấy khi chơi thử trên điện thoại.
  2. Swim, nhìn lại khi chơi thật: chữ "VƯỢT!" có mờ quá không, chấm đối thủ trên thanh đua có dễ thấy không.
  3. 28/12/2026 mùa rank đầu bắt đầu; 4/1/2027 xem lần chốt bảng và trả thưởng đầu tiên.
- **Lệnh** (từ gốc dự án): web thử cổng 8741; `cd server; npx wrangler dev --port 8787`, mở `poker/index.html?srv=dev`. `npm test`. `LECH=300 node tools/thu-bonbon.js <thư-mục-ảnh hoặc ""> tiem,caudo,anh-tiem,anh-cd`. `node tools/thu-xem.js <thư-mục-ảnh> tiem` (hoặc `caudo`). `PHAN=1 node tools/thu-shop.js <thư-mục-ảnh>` và `PHAN=2`. `CHI=shopplaza LECH=300 node tools/dem-nut-vang.js <thư-mục-ảnh-có-sẵn> [360]`. Đẩy web và deploy phải **xin Sếp từng lần**.
- **Đừng vấp**:
  1. Nhiều phiên cùng repo: chỉ `git add` phần của mình. Dòng trống thêm trong `.gitignore` không rõ của ai, để nguyên. Lên web khi thư mục còn việc dở: đẩy từ `git worktree` sạch.
  2. Máy bận thì bài thử trình duyệt hỏng giả (`webSocketDebuggerUrl`, `reading 'click'`): chạy riêng lại, ví dụ `node tools/thu-back.js <tên-phần> <số>`. `thu-nhan-giu` dùng cổng cố định, hai phiên chạy cùng lúc là hỏng giả.
  3. Nút trong `.panel` bị `kit/aaa.css` tô vàng; đừng dùng `data-fr`, `data-sk` cho việc khác vì `kit/look.css` xóa nền.
  4. Đừng quay lại máy chủ trước `18541225` (hỏng nút xóa hồ sơ, bản cũ hơn nữa mất tin nhắn).
  5. Không sửa `poker/game/skin.js`; `bonbon/core/levels.js`, `fish/game/ca-hinh.js` sinh tự động.
  6. Giới hạn đã biết: hồ sơ bạn bè không gắn Google nên người sửa máy vẫn khoe được đồ chưa mua; đồ mua trước 22/12 không có trong sổ máy chủ.
  7. `game.css` có nhiều `@keyframes` trùng tên, cái sau đè cái trước (`tipIn` từng làm thẻ người chơi lệch trái): đặt tên riêng.
- **Đọc thêm khi cần**: `docs/KE-HOACH-SHOP.md`; Rank, Bonbon, Reef, nợ cũ: đầu `docs/LICH-SU-TRANG-THAI.md`.

## Quyết định còn hiệu lực (luật giao diện, nút, hộp hỏi ở `CLAUDE.md`)

- 22/12: bàn Card online: nhắn riêng chỉ với bạn bè, người lạ thì không; chạm người khác phải thấy Chip, Vàng của họ và có nút kết bạn.
- 22/12: từ ván Card 151 trong ngày, thắng thua đều không tính điểm rank. Mức chặn 1.000 Vàng/ngày giữ nguyên.
- 22/12: Bonbon: khoảng một nửa số ván thắng được 3 sao; mỗi sao mới 1 Vàng, cả đời 120 Vàng.
- 22/12: rời game luôn về đúng sảnh 2D/3D người chơi đã chọn; máy tự chuyển tạm (`?tam=1`) không được ghi thành lựa chọn.
- 22/12: Shop Plaza bán đồ dùng chung bằng Vàng; danh hiệu không bán, chỉ mở bằng thành tựu; khung mặc định theo rank, khung mua đeo thay được. Đổi Vàng ra Chip làm trong Card.
- Quyết định cũ hơn (Back, Swim, shop Card, Bonbon, trần Vàng, Sảnh 3D): vẫn hiệu lực, xem đầu `docs/LICH-SU-TRANG-THAI.md`.

<!-- LICH-SU -->
## Lịch sử (không nạp tự động)

Đã chuyển sang `docs/LICH-SU-TRANG-THAI.md` (22/12/2026).
