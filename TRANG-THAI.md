# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 24/12/2026, bởi Claude; trên web `lpz-v388`, Card `lp-v180`; máy chủ `89f9b6e6`, bản liền trước `752b7444`)

- **Mục tiêu đang theo**: nghe Sếp chơi thử rồi chỉnh. Mục tiêu lớn: `docs/KE-HOACH-AAA.md`.
- **Trên web**: `lpz-v388` (Vua Rạn nâng cấp bốn đợt, LUMA SLICE vòng 2). Chi tiết các bản đã lên: đầu `docs/LICH-SU-TRANG-THAI.md`.
- **Xong, CHƯA lên web, gom một lần** (nhánh `be-canh`, cây làm việc `.claude/worktrees/be-canh`; Sếp chốt 24/12: Reef chờ Bể Cảnh rồi lên cùng lúc). **Làm tiếp ở `be-canh`**, `reef-2` đã gộp vào đây, đừng làm ở đó nữa. Chưa thử điện thoại thật.
  - **`lpz-v389`, `lp-v181`**: cấp Plaza lên đều từ mọi game.
  - **Reef ba đợt**: cửa chọn game mới (`fish/game/cua.js`), giao diện Trại Cá dọn lại, cảnh chào, cá lớn, phản hồi khi cho ăn và bán. Thiết kế: `docs/superpowers/specs/2026-12-24-reef-nuoi-ca-2-design.md`.
  - **Bể Cảnh Đợt 0, 1**: `fish/canh.html`, cá đã lớn đem về sống theo giờ thật, cho ăn, lau rêu, thay nước, đặt tên, chia tay, Sổ kỷ niệm; lưu `lpCanhState`. Shop Plaza bán ba dáng bể kính. "Nuôi cá" đổi tên thành **Trại Cá**, ba bể cũ thành **Hồ** (mã dữ liệu giữ nguyên).
  - **Bể Cảnh Đợt 2**: cá trong bể kính ở Sảnh 3D là cá thật của Bể Cảnh (loài, màu, tuổi, nước đục, chấm đỏ khi cần chăm; bể trống thì có bốn cá bạc nhỏ). Kỹ năng ở Swim, Roe chỉ tính cá trong Bể Cảnh; ai đang có cá ở Trại thì được 14 ngày chuyển tiếp kèm lời nhắc (`lpCanhChuyen`). Luật ở `kyNang()` trong `fish/core/canh.js`.
  - Thiết kế Bể Cảnh và các đợt sau: `docs/superpowers/specs/2026-12-24-reef-be-canh-design.md`.
  - **Đã kiểm trên bản này**: các phần của `npm test` chạy riêng từng bài; `xem-be`, `xem-canh trai`, `xem-reef mohop`, `xem-sanh` ba cỡ (91 lệnh vẽ, như trước), `xem-swim menu`, `xem-roe cho,the`, `thu-offline`, `thu-back` (fish-cua, fish, swim, roe), `dem-nut-vang` nhóm reef ở 390. **Chưa kiểm**: tốc độ sảnh trên điện thoại thật, xem bạn chơi (`thu-xem`) sau khi đổi cách lấy kỹ năng.
- **Chờ Sếp**:
  - Chơi thử trên điện thoại https://luma-plaza.github.io (góc dưới sảnh ghi `lpz-v388`): Sảnh 3D mượt không, Back về sai chỗ nào không; Vua Rạn, Giữ Rạn, Slice, Swim, Card, Bonbon từ màn 41.
  - Gửi FPS và tên máy: https://luma-plaza.github.io/swim/index.html?do=1, https://luma-plaza.github.io/sanh3d/index.html?fps (đeo bộ nội thất mới, nuôi cả vẹt lẫn mèo), https://luma-plaza.github.io/bonbon/index.html?fps=1
  - Reef: quầng vàng vừa mắt chưa (`?gio=21` xem đêm). iPhone không rung: chờ làm app iOS hay không.
  - Cho xóa hay không: 4 tệp Swim cũ (1,5 MB) `swim/audio/bgm-swim.m4a`, `swim/models/swim.glb`, `swim/img/bg-menu.webp`, `swim/img/menu-hero.webp`; tranh cửa Reef cũ (450 KB) `fish/cua/bien.webp`, `dan.webp`, `vua-ca.webp`; bản nháp `docs/KE-HOACH-CARD-2.nhap-22-12.md` (chưa commit, ở thư mục chính).
- **Việc tiếp theo**:
  1. Sếp chơi thử ở máy: `python -m http.server 8751 --bind 127.0.0.1 --directory C:\LUMALab\games\LUMA-PLAZA\.claude\worktrees\be-canh`, rồi mở http://127.0.0.1:8751/sanh3d/index.html; bể mẫu có nút tua giờ http://127.0.0.1:8751/fish/canh.html?mau=1; bể sảnh đủ tám cá: thêm `?beca=mau&be=tru|cong|cau`.
  2. Sếp duyệt thì lên web: chạy `thu-xem` swim, roe, fish trước; gộp `be-canh` với `master` và bản đang trên web (`git fetch` trước; thư mục chính đang có việc dở của phiên khác, làm ở cây làm việc sạch); đưa máy chủ lên trước (giá dáng bể); `bump.py --build --poker` kèm mọi tệp đã sửa so với bản trên web; sửa tay `?v=` của `phong.js`, `be-canh.js` nếu có đổi thêm. Đưa lên là bắt đầu đếm 14 ngày chuyển tiếp ở máy từng người chơi.
  3. Bể Cảnh Đợt 3 (tiệm đồ), 4 (nét riêng, khách ngắm bể), 5 (sao lưu cá theo tài khoản Google, nên làm sớm). Chờ Sếp chọn. Còn thiếu: xem bạn chơi cho Bể Cảnh.
  4. Sửa theo những gì Sếp thấy khi chơi thử. 28/12/2026 mùa rank đầu bắt đầu; 4/1/2027 xem lần chốt bảng và trả thưởng đầu tiên.
  5. Nhánh cũ, đừng gộp lại: danh sách ở mục đầu `docs/LICH-SU-TRANG-THAI.md`.
- **Lệnh**: `npm test`; web thử cổng 8741; máy chủ thử `cd server; npx wrangler dev --port 8787`. Lên bản: `python tools/bump.py --build --poker <tệp…>` rồi `node tools/kiem-tham-chieu.js`; deploy máy chủ trước, đẩy web sau, **xin Sếp từng lần**. Lệnh từng bài thử: đầu `docs/LICH-SU-TRANG-THAI.md`. Bể sảnh và kỹ năng: `node tools/xem-be.js <ảnh> be|dang|kynang [rộngxcao] [vi|en]`.
- **Đừng vấp**:
  1. Nhiều phiên cùng repo: chỉ `git add` phần của mình. Lên web khi thư mục còn việc dở: đẩy từ `git worktree` sạch.
  2. Máy bận thì bài thử trình duyệt hỏng giả (`webSocketDebuggerUrl`, `reading 'click'`): chạy riêng lại, ví dụ `node tools/thu-back.js <tên-phần> <số>`. `thu-nhan-giu` dùng cổng cố định, hai phiên chạy cùng lúc là hỏng giả.
  3. Đừng quay lại máy chủ trước `18541225` (hỏng nút xóa hồ sơ, bản cũ hơn nữa mất tin nhắn).
  4. Không sửa `poker/game/skin.js`; `bonbon/core/levels.js`, `fish/game/ca-hinh.js` sinh tự động.
  5. Tệp nạp bằng `import`/chuỗi trong mã (`sanh3d/thu.js`, `phong.js`, `do-vat.js`, `be-canh.js`, `bien-hieu.js`, `poker/game/chat.js`) thì `bump.py` không tăng hộ, sửa `?v=` bằng tay.
  6. `sw.js`, `poker/sw.js`: ngoài lúc cài, đừng gọi `caches.open(BAN)` khi chưa hỏi `caches.has`, vì nó tự tạo lại kho đã dọn. Thử từ bản cũ lên bản mới: `TU=origin/master node tools/thu-offline.js`.
  7. `thu-back.js`, `dem-nut-vang.js` dùng cổng cố định: hai lần chạy cùng lúc là `EADDRINUSE` (`dem-nut-vang` đổi cổng bằng `LECH=300`).
- **Đọc thêm khi cần**: `docs/LICH-SU-TRANG-THAI.md` (bản cũ, điều dễ vấp khác), `docs/KE-HOACH-SHOP.md`.

## Quyết định còn hiệu lực (luật giao diện, nút, hộp hỏi ở `CLAUDE.md`)

- 24/12: kỹ năng cá, cách gọi Trại, Hồ, Bể: xem mục `fish/` trong `CLAUDE.md`.
- 23/12: Bảng điểm chỉ so với bạn bè, không làm bảng toàn Plaza.
- 23/12: mở game luôn vào Sảnh 3D; ở 3D chỉ đổi sang 2D được trong Cài đặt, mục đồ họa; ở 2D giữ nút 3D; hướng dẫn không nhắc cách đổi sang 2D.
- 23/12: khung theo rank thuộc Hồ sơ, không nằm trong Shop. Shop Plaza chỉ bày món mua bằng Vàng; món mở bằng rank hoặc thành tựu ở Tủ đồ.
- 23/12: cho đổi Chip ngược ra Vàng, phí 10%, trần 100 Vàng/ngày; mọi gói Vàng ra Chip một giá 1 Vàng = 3.000 Chip.
- 23/12: Swim: chế độ nào cũng có Vàng xứng công sức và thời gian; mức ở mục 5 `docs/KE-HOACH-SWIM-4.md`, trần ngày 100 (Sếp chốt ở phiên Blocks, chung cho Blocks, Swim, Bonbon)..
- 23/12: Bonbon: Hành trình là chế độ dễ, phần lớn ván thắng đạt 3 sao, thử thách để cho chế độ khác; mỗi sao mới 1 Vàng, cả đời 240 Vàng (80 màn).
- 22/12: rời game luôn về đúng sảnh 2D/3D người chơi đã chọn; máy tự chuyển tạm (`?tam=1`) không được ghi thành lựa chọn.
- 22/12: Shop Plaza bán đồ dùng chung bằng Vàng; danh hiệu không bán, chỉ mở bằng thành tựu; khung mặc định theo rank, khung mua đeo thay được. Đổi Vàng ra Chip làm trong Card.
- Quyết định cũ hơn (Back, Swim, shop Card, Bonbon, trần Vàng, Sảnh 3D): vẫn hiệu lực, xem đầu `docs/LICH-SU-TRANG-THAI.md`.

<!-- LICH-SU -->
## Lịch sử (không nạp tự động)

Đã chuyển sang `docs/LICH-SU-TRANG-THAI.md` (22/12/2026).
