# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 23/12/2026, bởi Claude; web `lpz-v370`, Card `lp-v163`; máy chủ `6302a6be`, bản liền trước `9d17fa21`)

- **Mục tiêu đang theo**: nghe Sếp chơi thử bản `lpz-v361` rồi chỉnh. Mục tiêu lớn: `docs/KE-HOACH-AAA.md`. Phiên Opus điều hành, việc model nhỏ làm tốt thì giao phiên phụ Sonnet.
- **Xong trên nhánh `reef-cuu-ho`, CHƯA lên web, `lpz-v371`, `lp-v164`** (CÓ sửa máy chủ `server/src/friends.js`: deploy máy chủ trước):
  - **Hoạt động của bạn bè**: trước đây chỉ cập nhật khi bạn đó về sảnh 2D và phá kỷ lục. Giờ máy chủ tự ghi "Chơi Bonbon · 12 phút" từ nhịp báo online của mọi game (`playAct`), và game gửi kèm thống kê (`stats()` ở `kit/friends-live.js`) nên kỷ lục, Chip, Vàng, Bảng điểm cũng mới ngay. Giữ 8 mục.
  - Thẻ bạn bè: nút không còn nền vàng nhòe, tự làm mới thì giữ chỗ đang đọc. Đã kiểm: `thu-hoat-dong` 390, 412 (vi), 360 (en), đủ phần `npm test`, `thu-chat` 360, `thu-back plaza`, `thu-offline`, `dem-nut-vang` 390. Chưa thử điện thoại thật. Lệnh: `node tools/thu-hoat-dong.js <ảnh> [390x844] [lệch-cổng] [vi|en]` (cần wrangler dev).
- **ĐANG DỞ (23/12, Sếp cho dừng để bàn giao): mở game luôn vào Sảnh 3D.** Nhánh `sanh-3d-mac-dinh`, tách từ `61fc246` (`lpz-v370`). Mã đã viết xong và commit ở máy, mới chỉ qua `node --check`; **CHƯA chạy thử, chưa soi giao diện, chưa tăng số bản, chưa lên web**.
  - Lời Sếp: mặc định 3D; ở 3D không có nút sang 2D bên ngoài, muốn đổi phải vào Cài đặt, mục đồ họa; ở 2D giữ nút 3D như cũ; hướng dẫn không nhắc cách đổi sang 2D.
  - Đã sửa: bỏ nút `#back` ở `sanh3d/index.html`; thêm hàng `#sanhRow` (Sảnh 3D, Sảnh 2D) ngay dưới mức đồ họa trong Cài đặt, hàm `doiSanh` ở `plaza/plaza.js`; mở Cài đặt từ trong game thì ẩn hàng này. Lựa chọn 2D nhớ ở `localStorage.lpSanh2d`; dấu cũ `lpLobby` bị xóa, nên ai từng bấm nút 2D cũ cũng về 3D. Máy bật tiết kiệm dữ liệu giờ cũng vào 3D; chỉ máy không có WebGL2 hoặc 3D tải kẹt mới tạm sang 2D.
  - Hướng dẫn `TOUR_3D`, `TOUR_2D` vốn không nhắc đổi sảnh nên không phải sửa; đã bỏ mô tả nút 2D ở `kit/hold-tip.js` và bản dịch thừa.
  - Còn làm: (1) `node tools/i18n-quet.js --kiem`, `npm test`; (2) `node tools/thu-back.js ve-2d-tu-chon`, rồi `dau-cu-3d`, `ve-3d-sau-tam`, `so-3d`, `bang-3d`, `plaza` (hai bài đầu vừa sửa hoặc viết mới, chưa chạy lần nào); (3) soi Sảnh 3D và Cài đặt ở 360x640, 390x844, 412x915 (vi, en) kèm `tools/audit-ui.js`, xem góc phải trên của Sảnh 3D sau khi mất nút; (4) `python tools/bump.py --build --poker kit/aaa.css kit/hold-tip.js kit/lang/en-chung.js kit/lang/en-plaza.js plaza/plaza.css plaza/plaza.js sanh3d/sanh3d.js`, `node tools/kiem-tham-chieu.js`; (5) hỏi Sếp rồi mới đẩy web. Máy chủ không đổi.
- **Lên web 23/12, `lpz-v370`** (Card `lp-v163`; máy chủ giữ nguyên):
  - Cửa vào Reef chia đôi Nuôi cá / Giữ Rạn (`#cua` trong `fish/index.html`; `?vao=be` vào thẳng bể), số đỏ cá đói trên nhãn bể, dọn kho ngoại tuyến cũ. `thu-nhan-giu` đang hỏng ở phần Bonbon vì bài thử chưa theo màn chọn chế độ mới.
- **Đã lên trước đó, 23/12** (`lpz-v361` đến `v369`): Bonbon 80 màn và ba chế độ mới, Reef Giữ Rạn, ảnh Codex, Shop Plaza, Blocks đấu bạn, đổi Chip ra Vàng. Chi tiết: đầu `docs/LICH-SU-TRANG-THAI.md`.
- **Đang dở: làm lại đường vào ra** (Sếp giao, rồi bảo dừng để bàn giao). Mới dò lỗi, chưa sửa gì trong game. Gốc lỗi, danh sách chỗ lùi sai, hướng đề xuất và phần bài thử còn thô: `docs/KE-HOACH-DUONG-LUI.md`. Bài thử: `tools/thu-duong.js`.
- **Đang dở, của phiên khác**: không có.
- **Chờ Sếp**:
  - Cho deploy máy chủ rồi đưa `lpz-v371` lên web (đã hỏi, chưa trả lời).
  - Chơi thử trên điện thoại: Reef Giữ Rạn, Swim, Card (khay tố, all-in, Tip online), Bonbon (màn 41 trở đi, các chế độ mới, khay `k3-03`, `k3-06`), nhãn dán khi nhắn tin.
  - Gửi FPS và tên máy: https://luma-plaza.github.io/swim/index.html?do=1, https://luma-plaza.github.io/sanh3d/index.html?fps (đeo bộ nội thất mới, nuôi cả vẹt lẫn mèo), https://luma-plaza.github.io/bonbon/index.html?fps=1
  - Làm hai bài nhạc sảnh mới bằng Suno (gắn vào `ITEMS` ở `poker/core/economy.js`).
  - Reef: quầng vàng vừa mắt chưa (`?gio=21` xem đêm). iPhone không rung: chờ làm app iOS hay không.
  - Cho xóa hay không: 4 tệp Swim cũ (1,5 MB) `swim/audio/bgm-swim.m4a`, `swim/models/swim.glb`, `swim/img/bg-menu.webp`, `swim/img/menu-hero.webp`; bản nháp `docs/KE-HOACH-CARD-2.nhap-22-12.md`.
- **Việc tiếp theo** (làm trong worktree `.claude/worktrees/reef-moi`, nhánh `reef-cuu-ho`):
  0. Làm lại đường vào ra theo `docs/KE-HOACH-DUONG-LUI.md`.
  1. Sửa theo những gì Sếp thấy khi chơi thử trên điện thoại.
  2. 28/12/2026 mùa rank đầu bắt đầu; 4/1/2027 xem lần chốt bảng và trả thưởng đầu tiên.
  3. Gộp phần của các phiên ở mục Đang dở khi họ xong; nhánh `master` ở máy Sếp còn ở `d98fad9`, thư mục gốc còn bản sửa chưa commit của các phiên: phần nào đã có trên `origin/master` thì bỏ, đừng commit lại. Bản sau từ `lpz-v371`, `lp-v164`.
- **Lệnh**: `npm test`; web thử cổng 8741; máy chủ thử `cd server; npx wrangler dev --port 8787`. Lên bản: `python tools/bump.py --build --poker <tệp…>` rồi `node tools/kiem-tham-chieu.js`; deploy máy chủ trước, đẩy web sau, **xin Sếp từng lần**. Lệnh từng bài thử: đầu `docs/LICH-SU-TRANG-THAI.md`.
- **Đừng vấp**:
  1. Nhiều phiên cùng repo: chỉ `git add` phần của mình. Dòng trống thêm trong `.gitignore` không rõ của ai, để nguyên. Lên web khi thư mục còn việc dở: đẩy từ `git worktree` sạch.
  2. Máy bận thì bài thử trình duyệt hỏng giả (`webSocketDebuggerUrl`, `reading 'click'`): chạy riêng lại, ví dụ `node tools/thu-back.js <tên-phần> <số>`. `thu-nhan-giu` dùng cổng cố định, hai phiên chạy cùng lúc là hỏng giả.
  3. Đừng quay lại máy chủ trước `18541225` (hỏng nút xóa hồ sơ, bản cũ hơn nữa mất tin nhắn).
  4. Không sửa `poker/game/skin.js`; `bonbon/core/levels.js`, `fish/game/ca-hinh.js` sinh tự động.
  5. Tệp nạp bằng `import`/chuỗi trong mã (`sanh3d/thu.js`, `phong.js`, `do-vat.js`, `poker/game/chat.js`) thì `bump.py` không tăng hộ, sửa `?v=` bằng tay.
  6. `sw.js`, `poker/sw.js`: ngoài lúc cài, đừng gọi `caches.open(BAN)` khi chưa hỏi `caches.has`, vì nó tự tạo lại kho đã dọn. Đã sửa từ bản `lpz-v370`, `lp-v163`. Thử từ bản cũ lên bản mới: `TU=origin/master node tools/thu-offline.js`.
- **Đọc thêm khi cần**: thêm bốn điều dễ vấp (nút `.panel` bị tô vàng, `@keyframes` trùng tên, id `lSet`, hồ sơ bạn bè) và chi tiết `v361` đến `v370` ở đầu `docs/LICH-SU-TRANG-THAI.md`; `docs/KE-HOACH-SHOP.md`; Rank, Bonbon, Reef, nợ cũ: đầu `docs/LICH-SU-TRANG-THAI.md`.

## Quyết định còn hiệu lực (luật giao diện, nút, hộp hỏi ở `CLAUDE.md`)

- 23/12: mở game luôn vào Sảnh 3D; ở 3D chỉ đổi sang 2D được trong Cài đặt, mục đồ họa; ở 2D giữ nút 3D; hướng dẫn không nhắc cách đổi sang 2D.
- 23/12: khung theo rank thuộc Hồ sơ, không nằm trong Shop. Shop Plaza chỉ bày món mua bằng Vàng; món mở bằng rank hoặc thành tựu ở Tủ đồ.
- 23/12: cho đổi Chip ngược ra Vàng, phí 10%, trần 100 Vàng/ngày; mọi gói Vàng ra Chip một giá 1 Vàng = 3.000 Chip.
- 23/12: Swim: chế độ nào cũng có Vàng xứng công sức và thời gian; mức ở mục 5 `docs/KE-HOACH-SWIM-4.md`, trần ngày 100 (Sếp chốt ở phiên Blocks, chung cho Blocks, Swim, Bonbon)..
- 22/12: bàn Card online: nhắn riêng chỉ với bạn bè, người lạ thì không; chạm người khác phải thấy Chip, Vàng của họ và có nút kết bạn.
- 22/12: từ ván Card 151 trong ngày, thắng thua đều không tính điểm rank. Mức chặn 1.000 Vàng/ngày giữ nguyên.
- 23/12: Bonbon: Hành trình là chế độ dễ, phần lớn ván thắng đạt 3 sao, thử thách để cho chế độ khác; mỗi sao mới 1 Vàng, cả đời 240 Vàng (80 màn).
- 22/12: rời game luôn về đúng sảnh 2D/3D người chơi đã chọn; máy tự chuyển tạm (`?tam=1`) không được ghi thành lựa chọn.
- 22/12: Shop Plaza bán đồ dùng chung bằng Vàng; danh hiệu không bán, chỉ mở bằng thành tựu; khung mặc định theo rank, khung mua đeo thay được. Đổi Vàng ra Chip làm trong Card.
- Quyết định cũ hơn (Back, Swim, shop Card, Bonbon, trần Vàng, Sảnh 3D): vẫn hiệu lực, xem đầu `docs/LICH-SU-TRANG-THAI.md`.

<!-- LICH-SU -->
## Lịch sử (không nạp tự động)

Đã chuyển sang `docs/LICH-SU-TRANG-THAI.md` (22/12/2026).
