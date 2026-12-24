# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 24/12/2026, bởi Claude)

- **Đang ở đâu**: trang thật https://luma-plaza.github.io và trang thử https://luma-plaza-thu.haiduy2405.workers.dev cùng là `lpz-v396`, Card `lp-v188` (Sếp duyệt "lên thật lpz-v396" 24/12, commit `c632c54`, gồm Phố LUMA). Máy chủ thật `3a1b2c87`, bản ngay trước là `020e83e4`.
- **LUẬT LÊN BẢN (Sếp chốt 24/12, mọi phiên theo, `docs/TRANG-THU.md`)**: lên trang thử trước (`node tools/len-thu.js`), Sếp chơi thử; chỉ khi Sếp nói "lên thật" kèm đúng số bản mới chạy `node tools/len-that.js lpz-vNNN --len`. Không `git push origin master`, không `wrangler deploy` máy chủ thật bằng tay. Trang thử chỉ chứa một bản: Sếp đang thử dở thì hỏi trước khi đưa bản khác lên. Phiên ở worktree cũ: gộp `master` vào trước khi lên thử, nhánh cũ chưa có hai lệnh này.
- **MỚI NHẤT, chờ Sếp duyệt: đổi tên thành LUMA World và hạ tuổi từ 16+**: đề xuất ở `docs/KE-HOACH-LUMA-WORLD.md` (tên "LUMA World: Thành Phố Ánh Sáng", mức 13+, tách LUMA CARD thành app riêng 18+). Chưa sửa mã; đừng đổi chữ 16+ khi Card còn trong app.
- **Phố mới, chặng 1 xong trên máy** (commit `df683f3`, chỉ hiện với `?moi`): chờ Sếp đi thử rồi mới làm chặng 2. Mở trên điện thoại cùng Wi-Fi: `node tools/thu-dien-thoai.js` rồi vào địa chỉ in ra. Sếp cho biết: phố rộng hay hẹp, tìm nơi có dễ không, FPS. Đã kiểm: 32 bài node đạt, 60 FPS trên máy tính; chưa thử điện thoại thật. Kế hoạch: `docs/KE-HOACH-PHO-2.md`; nếu Sếp tách Card thì vai trò khách sạn trong đó phải sửa lại.
- **Reef ba đợt và Bể Cảnh Đợt 0–2 xong, CHƯA gộp, chưa lên web**: nhánh `be-canh` (cây `.claude/worktrees/be-canh`, đã gồm `reef-2`), 24 commit chưa có ở `master`; Sếp chốt 24/12 lên cùng một lần. Đọc `TRANG-THAI.md` trong cây đó. Gộp thử với `master` ngày 24/12: 17 chỗ xung đột (có `fish/game/fish.js`, `index.html`, `kit/back.js`). Số bản `v389` ghi ở nhánh đó đã cũ.
- **Mục tiêu đang theo**: Sếp đã gửi link cho bạn bè; xem họ chơi gì qua trang quản trị, nghe Sếp chơi thử rồi chỉnh. Mục tiêu lớn: `docs/KE-HOACH-AAA.md`.
- **Vừa xong**: trang thử và hai lệnh lên bản. Kiểm: 31 bài của `npm test` đạt, `node tools/thu-trang-thu.js` đạt 16 trang, 1019 tệp khớp, bàn Card online nối được. `len-that.js` đã lên thật lần đầu với `lpz-v396`: 120 tệp đổi đều khớp, bộ kiểm GitHub đạt. Kiểm trang thật sau khi lên: `THAT=1 node tools/thu-trang-thu.js` (chặn gọi máy chủ, không sinh khách giả).
- **Phố LUMA, Đợt 1 xong 24/12, đã lên trang thật `lpz-v396`**: `pho/index.html`. Tiệm thời trang, bến câu (trần 60 Vàng/ngày), nút Ra phố ở Sảnh 2D và 3D, căn hộ mua và bày đồ, khách máy có dấu máy còn người thật có tên với chấm xanh. Thiết kế, lộ trình: `docs/THANH-PHO.md`. Kiểm: `npm run test:pho`, `node tools/xem-pho.js <thư-mục-ảnh> choi`, `node tools/thu-back.js`, tai thỏ `pho,photu,phonha,phocau`, `CHI=pho node tools/dem-nut-vang.js`.
- **Đã lên trang thật 24/12**: trang quản trị ba đợt, bốn bộ icon, cấp Plaza lên đều, hình thật cho Slice, khóa người ở bàn Card, chặn khách giả từ bài thử. Chi tiết và lệnh kiểm: đầu `docs/LICH-SU-TRANG-THAI.md`.
- **Chưa kiểm**: đăng nhập trang quản trị trên điện thoại thật (trong khung trình duyệt của app Claude thì đã vào được); chưa có báo lỗi thật nào từ máy người chơi để xem trên web (mới thử trên máy); chưa thử điện thoại thật.
- **Chờ Sếp**:
  - Thêm địa chỉ trang thử vào Google Cloud để đăng nhập được ở đó, đặt `ADMIN_SUBS` nếu muốn mở quản trị thử: các bước ở `docs/TRANG-THU.md`.
  - Mở trang quản trị, báo có vào được không, số liệu có hợp lý không. Người cũ chỉ hiện khi họ mở lại game.
  - Chơi thử trên điện thoại https://luma-plaza.github.io (góc dưới sảnh ghi `lpz-v396`): Sảnh 3D có mượt không, Back có sai chỗ nào; Reef (cửa vào mới, Vua Rạn ba ngôi, Giữ Rạn), Slice (loạt cuối đợt, gai oan, trùm, tiếng chói), Swim, Card (khay tố, all-in, Tip online), Bonbon (màn 41 trở đi, chế độ mới, khay `k3-03`, `k3-06`), nhãn dán khi nhắn tin.
  - Gửi FPS và tên máy: https://luma-plaza.github.io/swim/index.html?do=1 , https://luma-plaza.github.io/sanh3d/index.html?fps , https://luma-plaza.github.io/bonbon/index.html?fps=1
  - Reef: quầng vàng vừa mắt chưa (`fish/index.html?gio=21` xem đêm). iPhone không rung: có làm app iOS không.
  - Cho xóa hay không: 4 tệp Swim cũ (`swim/audio/bgm-swim.m4a`, `swim/models/swim.glb`, `swim/img/bg-menu.webp`, `swim/img/menu-hero.webp`); bản nháp chưa commit `docs/KE-HOACH-CARD-2.nhap-22-12.md`.
- **Việc tiếp theo** (thư mục chính, nhánh `master`; `master` trên máy đi trước GitHub, chỉ `len-that.js` mới đẩy):
  1. Sếp trả lời về LUMA CARD, tên và mức tuổi: làm mục 3 của `docs/KE-HOACH-LUMA-WORLD.md`. Sếp thử phố xong: chặng 2 của `docs/KE-HOACH-PHO-2.md`. Gộp `be-canh` vào `master`, chạy đủ bài kiểm rồi lên trang thử.
  2. Sửa theo những gì Sếp thấy ở trang quản trị và khi chơi thử. Độ khó, Vàng của Slice cân lại sau khi nghe Sếp.
  3. Số "mới hôm nay" 24/12 và tỉ lệ quay lại còn lệch vì 21 khách giả cũ; không có chức năng xóa người chơi.
  4. 28/12/2026 mùa rank đầu bắt đầu; 4/1/2027 xem lần chốt bảng và trả thưởng đầu tiên.
  5. Viết bài thử xem bạn đang đấu Blocks 1-1 (nếu cần).
- **Lệnh**: `npm test`; web thử cổng 8741; máy chủ thử `cd server; npx wrangler dev --port 8787`; trang quản trị `node tools/thu-admin.js <thư-mục-ảnh>` (khoảng 1 phút, ba phần chạy cùng lúc, cổng 8787, 8797, 8807 phải trống; chạy riêng: thêm `1`, `2` hoặc `3`). Lên bản (sau là `lpz-v397`, `lp-v189`): `python tools/bump.py --build --poker <tệp…>`, `node tools/kiem-tham-chieu.js`, `node tools/len-thu.js`, Sếp thử và nói "lên thật" rồi mới `node tools/len-that.js lpz-vNNN --len`.
- **Đừng vấp**:
  1. Nhiều phiên cùng repo: chỉ `git add` phần của mình; thư mục còn việc dở thì lên web từ `git worktree` sạch. `docs/superpowers/specs/2026-12-24-reef-be-canh-design.md` chưa commit là của phiên khác. Nhánh cũ: đừng gộp lại, xem đầu `docs/LICH-SU-TRANG-THAI.md`.
  2. Bài thử trình duyệt hỏng giả khi máy bận, hoặc khi hai phiên dùng chung cổng (8787, `thu-nhan-giu`): chạy riêng lại.
  3. Máy chủ đã qua migration `v6` (`SoChung`): đừng lùi về bản trước `af5950ea`; lùi trước `acc64fd7` thì mất đường báo lỗi `/loi`.
  4. Không sửa `poker/game/skin.js`; `bonbon/core/levels.js`, `fish/game/ca-hinh.js` sinh tự động.
  5. Tệp nạp bằng `import`/chuỗi trong mã (`sanh3d/thu.js`, `phong.js`, `do-vat.js`, `bien-hieu.js`, `poker/game/chat.js`): sửa `?v=` bằng tay.
  6. `sw.js`, `poker/sw.js`: ngoài lúc cài, hỏi `caches.has` trước khi `caches.open(BAN)`.
- **Đọc thêm khi cần**: đầu `docs/LICH-SU-TRANG-THAI.md` (bản `v388`, `v389`, lệnh từng bài thử, nợ cũ).

## Quyết định còn hiệu lực (luật giao diện, nút, hộp hỏi ở `CLAUDE.md`)

- 24/12: tên thế giới là **LUMA World**; hạ mức tuổi xuống thấp nhất hợp lý, được đổi nội dung game để đạt (chi tiết chờ duyệt).
- 24/12: mọi bản mới qua trang thử, Sếp chơi thử và nói "lên thật" rồi mới đưa cho người chơi (`docs/TRANG-THU.md`).
- Quyết định 22–23/12 (Back, sảnh 2D/3D, đổi Chip, Shop, rank, trần Vàng, Swim, Bonbon, bàn Card online): vẫn hiệu lực, đọc mục "Quyết định 22–23/12" ở đầu `docs/LICH-SU-TRANG-THAI.md` trước khi sửa các phần đó.

<!-- LICH-SU -->
## Lịch sử (không nạp tự động)

Đã chuyển sang `docs/LICH-SU-TRANG-THAI.md` (22/12/2026).
