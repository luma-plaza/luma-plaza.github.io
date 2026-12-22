# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 23/12/2026, bởi Claude; web đang chạy `lpz-v356`, Card `lp-v151`; máy chủ `d2608539`, bản liền trước `fada6222`)

- **Mục tiêu đang theo**: đưa bản `lpz-v357` lên web. Mục tiêu lớn: `docs/KE-HOACH-AAA.md`. Sếp muốn phiên Opus điều hành, việc model nhỏ làm tốt thì giao phiên phụ Sonnet.
- **Vừa xong, đã commit ở `master`, CHƯA đẩy web, CHƯA deploy máy chủ** (`lpz-v357`, `lp-v152`):
  - Shop Plaza đợt 1 đủ 18 hình thật (`img/card-*.webp`, `img/av-s1..s6.webp`), ngày lên kệ `ra: '2026-12-23'` trong `poker/core/economy.js`: lên muộn hơn thì đổi ngày để đủ 14 ngày giảm giá.
  - Thẻ người chơi ở bàn Card online (chung commit với Shop vì chung tệp).
  - Card: vào bàn khi hình chưa tải xong không còn mất lá bài ván đầu (`G.init`, `poker/game/app.js`; bài `tools/thu-mat-bai.js`, `CU=1` dựng lại lỗi cũ).
  - Bonbon: mốc sao dễ hơn. Máy chủ: người máy giữ ngôn ngữ và độ nói khi bàn lên online (`server/src/index.js`).
  - Đã chạy và đạt: mọi phần `npm test`, `thu-shop`, `thu-nguoi-ban`, `thu-back`, `thu-offline`, `thu-bonbon`, `thu-nhan-giu`, `thu-mat-bai`, các màn `shopplaza*` của `dem-nut-vang` ở 3 cỡ máy.
  - Chưa thử: điện thoại thật, Google thật, máy chủ thật; `thu-xem poker` chưa chạy lại trên bản này.
- **Đang dở**: phiên phụ Sonnet gộp thử Swim đợt 1 (nhánh `swim4`) vào nhánh `claude/gop-swim-*`, cắt từ `master` bản `lpz-v357`. Chưa vào `master`. Xem báo cáo của phiên đó và `git log --oneline master..<nhánh>`.
- **Chờ Sếp**:
  - Cho deploy máy chủ rồi đẩy web bản `lpz-v357` không?
  - Swim đợt 1: cho lên web không? Đợt 2, 3 quyết sau khi chơi thử.
  - Bonbon chế độ mới: chọn ở `docs/KE-HOACH-BONBON-3.md` mục 8 (em khuyên Tiệm đông khách, rồi Khay câu đố).
  - Reef: quầng vàng vừa mắt chưa (`?gio=21` xem đêm). iPhone không rung: chờ làm app iOS hay không.
  - Thử điện thoại thật và Google thật: Rank, Shop, bàn Card, Bonbon. Gửi FPS và tên máy: https://luma-plaza.github.io/swim/index.html?do=1, https://luma-plaza.github.io/sanh3d/index.html?fps, https://luma-plaza.github.io/bonbon/index.html?fps=1
  - Cho xóa hay không 4 tệp Swim cũ (1,5 MB): `swim/audio/bgm-swim.m4a`, `swim/models/swim.glb`, `swim/img/bg-menu.webp`, `swim/img/menu-hero.webp`.
- **Việc tiếp theo**:
  1. Sếp đồng ý: `git fetch`, `cd server; npx wrangler deploy` (**máy chủ trước**), kiểm máy chủ, rồi `git push origin master`, xem web thật ra `lpz-v357`.
  2. Swim: Sếp đồng ý thì đưa nhánh gộp vào `master`, chạy lại bài thử, đẩy web (không cần deploy máy chủ).
  3. Bonbon: theo lựa chọn của Sếp, bắt đầu từ mục 6 của kế hoạch.
  4. 28/12/2026 mùa rank đầu bắt đầu; 4/1/2027 xem lần chốt bảng và trả thưởng đầu tiên.
  5. Shop đợt 2, 3 chưa được giao.
- **Lệnh** (từ gốc dự án): web thử cổng 8741; `cd server; npx wrangler dev --port 8787`, mở `poker/index.html?srv=dev`. `npm test`. `PHAN=1 node tools/thu-shop.js <thư-mục-ảnh>` và `PHAN=2` chạy cùng lúc được. `CHI=shopplaza LECH=300 node tools/dem-nut-vang.js <thư-mục-ảnh-có-sẵn> [360]`. Đẩy web và deploy phải **xin Sếp từng lần**.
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
