# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 23/12/2026, bởi Claude; web `lpz-v364`, Card `lp-v158`; máy chủ `553dc51d`, bản liền trước `9eab316d`)

- **Mục tiêu đang theo**: nghe Sếp chơi thử bản `lpz-v361` rồi chỉnh. Mục tiêu lớn: `docs/KE-HOACH-AAA.md`. Phiên Opus điều hành, việc model nhỏ làm tốt thì giao phiên phụ Sonnet.
- **Lên web 23/12, `lpz-v364`**: mọi chế độ của Swim và Blocks đều có Vàng; trần ngày của Swim, Blocks, Bonbon là 100 mỗi game (`docs/KINH-TE-VANG.md`). Máy chủ không đổi. Mã lõi Blocks đã có chế độ `duel` nhưng chưa bật: `blocks/index.html` chưa nạp `dau.js`. Đấu bạn (`8d304ef` ở `master` máy Sếp) gộp vào bản này rồi mới lên; cách ghép Vàng với Đấu bạn xem nhánh `len-vang`.
- **Đã lên web và máy chủ 23/12** (`lpz-v361`):
  - **Swim đợt 2, 3**: Hành trình 30 màn (5 vùng, 3 sao mỗi màn, cá mập rượt ở màn 6, 12, 18, 24, 30), Săn ngọc 60 giây, ba bảng bạn bè mới (`nr`, `sn`, `sh`), nhiệm vụ, xem bạn chơi. Luật `swim/core/man.js`, hình `swim/game/man.js`, số đo ở `docs/KE-HOACH-SWIM-4.md`.
  - **Card**: Tip người chia bài ở bàn online (người còn trong ván thì ván xong mới trừ), cỡ chữ về thang chung `--t1` đến `--t6`, sửa nút nhỏ, nút đè nhau, Tip bị sót khi chuyển bàn offline lên online.
  - **Shop đợt 2, 3**: nội thất Đêm lam 720, Hoàng kim 1.800, vẹt 320, mèo 650 Vàng (`sanh3d/thu.js`); nhãn dán 110 và 280, bong bóng chat 40, 110, 120 (`img/stk/`, vẽ bằng `tools/ve-nhan-dan.js`).
  - **Reef**: cá bơi vòng sau cầu, thấy qua lòng vòm (`quaCau` trong `fish/game/scene.js`). **Bạn bè**: nút xem hết ô nền, thông báo bạn online không chồng lên bảng đang mở.
  - Đã kiểm: đủ các bài trong `npm test`, `thu-card-online`, `thu-shop`, `thu-chat`, `thu-xem`, `thu-back`, `thu-offline`, `dem-nut-vang` ở 360.
  - Chưa thử: điện thoại thật, đăng nhập Google thật.
- **Đổi Chip ra Vàng, đã lên web và máy chủ 23/12** (`lpz-v363`, bỏ qua số 362 vì phiên khác đang giữ): 33.000 Chip = 10 Vàng, 165.000 = 50, 330.000 = 100 (phí 10%), trần 100 Vàng/ngày, Card và Plaza tính chung (`lpDoiChip` ở máy, `w.sold` ở máy chủ). Gói Vàng ra Chip về một giá 3.000. Kiểm: `node tools/thu-doi-chip.js <thư-mục-ảnh>`. Chưa thử: điện thoại thật, Google thật.
- **Đang dở**: không có. Mọi nhánh phiên phụ đã gộp; các phiên và thư mục `.claude/worktrees/` có thể lưu trữ khi Sếp đồng ý.
- **Chờ Sếp**:
  - Chơi thử trên điện thoại: Swim (Hành trình, cá mập, Săn ngọc, Đua cá), Card (khay tố, thẻ kết ván, all-in, Tip online), Bonbon (Tiệm đông khách, Khay câu đố; khay 3 có quá khó không: `k3-03`, `k3-06`), nhãn dán khi nhắn tin.
  - Gửi FPS và tên máy: https://luma-plaza.github.io/swim/index.html?do=1, https://luma-plaza.github.io/sanh3d/index.html?fps (đeo bộ nội thất mới, nuôi cả vẹt lẫn mèo), https://luma-plaza.github.io/bonbon/index.html?fps=1
  - Hai bài nhạc sảnh mới (dự kiến 280 Vàng mỗi bài): cần Sếp làm bằng Suno, có tệp thì gắn vào `ITEMS` ở `poker/core/economy.js`.
  - Reef: quầng vàng vừa mắt chưa (`?gio=21` xem đêm). iPhone không rung: chờ làm app iOS hay không.
  - Cho xóa hay không: 4 tệp Swim cũ (1,5 MB) `swim/audio/bgm-swim.m4a`, `swim/models/swim.glb`, `swim/img/bg-menu.webp`, `swim/img/menu-hero.webp`; bản nháp `docs/KE-HOACH-CARD-2.nhap-22-12.md`.
- **Việc tiếp theo**:
  1. Sửa theo những gì Sếp thấy khi chơi thử trên điện thoại.
  2. 28/12/2026 mùa rank đầu bắt đầu; 4/1/2027 xem lần chốt bảng và trả thưởng đầu tiên.
  3. Nếu Sếp muốn: Blocks 1 đấu 1 online (chưa có kế hoạch).
- **Lệnh** (từ gốc dự án): web thử cổng 8741; `cd server; npx wrangler dev --port 8787`, mở `poker/index.html?srv=dev`. `npm test`. `node tools/xem-swim.js <thư-mục-ảnh> man` (hoặc `dua`, `menu`; `CHE=xa,man` với `nhipdua` để đo khung hình). `node tools/mo-phong-man.js 60 0/6` cân màn. `node tools/thu-card-online.js <thư-mục-ảnh>`. `PHAN=1 node tools/thu-shop.js <thư-mục-ảnh>` và `PHAN=2`. `node tools/thu-chat.js <thư-mục-ảnh> 360x640` (cần wrangler dev). `node tools/xem-reef.js <thư-mục-ảnh> cau`. Lên bản: `python tools/bump.py --build --poker <tệp…>` rồi `node tools/kiem-tham-chieu.js`; deploy máy chủ trước, đẩy web sau, **xin Sếp từng lần**.
- **Đừng vấp**:
  1. Nhiều phiên cùng repo: chỉ `git add` phần của mình. Dòng trống thêm trong `.gitignore` không rõ của ai, để nguyên. Lên web khi thư mục còn việc dở: đẩy từ `git worktree` sạch.
  2. Máy bận thì bài thử trình duyệt hỏng giả (`webSocketDebuggerUrl`, `reading 'click'`): chạy riêng lại, ví dụ `node tools/thu-back.js <tên-phần> <số>`. `thu-nhan-giu` dùng cổng cố định, hai phiên chạy cùng lúc là hỏng giả.
  3. Nút trong `.panel` bị `kit/aaa.css` tô vàng; đừng dùng `data-fr`, `data-sk` cho việc khác vì `kit/look.css` xóa nền.
  4. Đừng quay lại máy chủ trước `18541225` (hỏng nút xóa hồ sơ, bản cũ hơn nữa mất tin nhắn).
  5. Không sửa `poker/game/skin.js`; `bonbon/core/levels.js`, `fish/game/ca-hinh.js` sinh tự động.
  6. Giới hạn đã biết: hồ sơ bạn bè không gắn Google nên người sửa máy vẫn khoe được đồ chưa mua; đồ mua trước 22/12 không có trong sổ máy chủ.
  7. `tools/thu-card-online.js` chạy 1 đến 3 phút: thua all-in có khi còn dư chip, phải hai ván mới hết. Đừng hạ mốc chờ rồi tưởng game hỏng.
  8. Tệp nạp bằng `import`/chuỗi trong mã (`sanh3d/thu.js`, `phong.js`, `do-vat.js`, `poker/game/chat.js`) thì `bump.py` không tăng hộ, sửa `?v=` bằng tay.
  9. `game.css` có nhiều `@keyframes` trùng tên, cái sau đè cái trước (`tipIn` từng làm thẻ người chơi lệch trái): đặt tên riêng.
- **Đọc thêm khi cần**: `docs/KE-HOACH-SHOP.md`; Rank, Bonbon, Reef, nợ cũ: đầu `docs/LICH-SU-TRANG-THAI.md`.

## Quyết định còn hiệu lực (luật giao diện, nút, hộp hỏi ở `CLAUDE.md`)

- 23/12: cho đổi Chip ngược ra Vàng, phí 10%, trần 100 Vàng/ngày; mọi gói Vàng ra Chip một giá 1 Vàng = 3.000 Chip.
- 23/12: Swim: chế độ nào cũng có Vàng xứng công sức và thời gian; mức ở mục 5 `docs/KE-HOACH-SWIM-4.md`, trần ngày 100 (Sếp chốt ở phiên Blocks, chung cho Blocks, Swim, Bonbon)..
- 22/12: bàn Card online: nhắn riêng chỉ với bạn bè, người lạ thì không; chạm người khác phải thấy Chip, Vàng của họ và có nút kết bạn.
- 22/12: từ ván Card 151 trong ngày, thắng thua đều không tính điểm rank. Mức chặn 1.000 Vàng/ngày giữ nguyên.
- 22/12: Bonbon: khoảng một nửa số ván thắng được 3 sao; mỗi sao mới 1 Vàng, cả đời 120 Vàng.
- 22/12: rời game luôn về đúng sảnh 2D/3D người chơi đã chọn; máy tự chuyển tạm (`?tam=1`) không được ghi thành lựa chọn.
- 22/12: Shop Plaza bán đồ dùng chung bằng Vàng; danh hiệu không bán, chỉ mở bằng thành tựu; khung mặc định theo rank, khung mua đeo thay được. Đổi Vàng ra Chip làm trong Card.
- Quyết định cũ hơn (Back, Swim, shop Card, Bonbon, trần Vàng, Sảnh 3D): vẫn hiệu lực, xem đầu `docs/LICH-SU-TRANG-THAI.md`.

<!-- LICH-SU -->
## Lịch sử (không nạp tự động)

Đã chuyển sang `docs/LICH-SU-TRANG-THAI.md` (22/12/2026).
