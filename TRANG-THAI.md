# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 24/12/2026, bởi Claude; trên web `lpz-v394`, Card `lp-v186` từ commit `2473a36`; máy chủ `020e83e4` từ `e82eac0`)

- **Mục tiêu đang theo**: Sếp đã gửi link cho bạn bè; xem họ chơi gì qua trang quản trị, nghe Sếp chơi thử rồi chỉnh. Mục tiêu lớn: `docs/KE-HOACH-AAA.md`.
- **Trang thử, dựng xong 24/12**: https://luma-plaza-thu.haiduy2405.workers.dev, máy chủ `luma-poker-thu`, dữ liệu riêng; đang có `lpz-v396`, Card `lp-v188` (gồm Phố LUMA). Từ nay mọi bản lên thử trước, Sếp nói "lên thật" mới lên thật: `docs/TRANG-THU.md`. Chờ Sếp thêm địa chỉ trang thử vào Google Cloud (chưa đăng nhập Google được trên đó) và đặt `ADMIN_SUBS` nếu muốn mở quản trị thử. `tools/len-that.js` mới chạy ở mức kiểm, chưa lên thật lần nào.
- **Vừa xong, đã lên web 24/12** (50 tệp trên web khớp, bộ kiểm GitHub đạt):
  - **Trang quản trị** https://luma-plaza.github.io/quan-tri/index.html: ai online, từng người, từng game, góp ý; tặng Vàng, đổi tên, khóa phần online, thông báo, tạm đóng game. Thiết kế: `docs/superpowers/specs/2026-12-24-quan-tri-design.md`. Quyền nằm ở bí mật `ADMIN_SUBS` trên máy chủ, đã đặt theo mã Sếp gửi.
  - Icon chung có màu, bốn bộ icon trong Shop (mục 6b `docs/KE-HOACH-SHOP.md`); cấp Plaza lên đều từ mọi game (`docs/KINH-TE-VANG.md`).
  - Kiểm: đủ các bài của `npm test` (chạy tách song song), `thu-admin`, `thu-offline`, `thu-tai-tho` (quantri, rieng, sanh2d).
- **Phố LUMA, Đợt 1 xong trên máy 24/12, chưa lên web, chưa thử điện thoại thật**: `pho/index.html`. Tiệm thời trang, bến câu (trần 60 Vàng/ngày), nút Ra phố ở Sảnh 2D và 3D, căn hộ mua và bày đồ, khách máy có dấu máy còn người thật có tên với chấm xanh. Thiết kế, lộ trình: `docs/THANH-PHO.md`. Kiểm: `npm run test:pho`, `node tools/xem-pho.js <thư-mục-ảnh> choi`, `node tools/thu-back.js`, tai thỏ `pho,photu,phonha,phocau`, `CHI=pho node tools/dem-nut-vang.js`. Chờ Sếp đi thử rồi mới lên web và sang Đợt 2.
- **Trang quản trị đợt 1, đã lên web `lpz-v391`** (31 tệp trên web khớp): mục Tổng quan, tỉ lệ quay lại, tìm và lọc người chơi, biểu đồ 14 ngày, Hộp thư gộp lỗi với góp ý, icon riêng, phiên đăng nhập 30 ngày; mọi trang tự báo lỗi mã qua `kit/bao-loi.js`. Kế hoạch và phân việc: `docs/KE-HOACH-QUAN-TRI-2.md`. Kiểm: `npm test`, `thu-admin`, `thu-bao-loi`, `thu-offline`, `thu-tai-tho`, `test-khoa-dev`.
- **Máy chủ 24/12, đã lên**: khóa phần online thì người đang ngồi bàn Card bị mời ra ngay, nối lại giữa ván cũng bị chặn (trước đó họ vẫn chơi tiếp). Kiểm `node test-khoa-dev.mjs` trong `server/` (tự bật wrangler cổng 8791) 11/11, bàn thật trên web 15/15.
- **Hình thật cho Slice (Codex vẽ 24/12), đã lên web `lpz-v390`** (34 tệp trên web khớp, đã chơi thử một ván trên trang thật; chưa thử điện thoại thật): logo, nền đá, 12 biểu tượng phép, ảnh thẻ, biểu tượng tròn. Bản gốc `nguon/codex-slice-20261223/`, nén lại bằng `python tools/ghep-anh-slice.py` (đừng chạy `tools/lam-anh-slice.js`, nó ghi đè bằng hình tạm). `nen-cho.png` không dùng vì đè lên quả 3D ở màn chờ. Kiểm: `xem-slice`, `xem-slice-man` ba cỡ máy, tai thỏ, audit.
- **Trang quản trị đợt 2, đã lên web `lpz-v392` 24/12** (31 tệp trên web khớp): trả lời góp ý (người gửi thấy ở sảnh 2D và 3D, kèm 0–500 Vàng), hẹn giờ thông báo và giờ tự mở game, quà nhiều người (xem trước, mỗi đợt một phần), bảng rank Card theo tuần. Góp ý cũ không kèm mã bạn nên không trả lời được.
- **Trang quản trị đợt 3 và giao diện mới, đã lên web `lpz-v393` 24/12** (19 tệp trên web khớp, mở trang thật có số liệu): Vàng và Chip theo ngày, ai tăng nhanh, phút chơi từng chế độ (mục Game), bàn Card online (Tổng quan), tải CSV (Cài đặt). Số liệu chỉ có từ lúc lên web. Giao diện sắp lại: thanh mục có icon, số đầu trang bấm được, Tổng quan có ai đang chơi gì và việc làm nhanh, xếp danh sách theo Vàng/Chip/thời gian, chạm game ra từng chế độ, nút Back lùi từng bước.
- **Sảnh trên `master` đã có nút Ra phố**: đẩy thẳng `master` lên web là Phố ra công khai; bỏ riêng `pho/` thì nút hỏng. Chưa được Sếp duyệt Phố thì lên web phần khác từ nhánh không chứa Phố (mã Phố có từ `4d7a755`, nút ở sảnh từ `03f5eb6`).
- **Sổ người chơi lẫn khách của bài thử**: lúc 10:08 24/12 có 22 người, 21 là "Khách" cấp 1, giờ vào trùng lúc chạy bài thử. `kit/friends-live.js` gọi máy chủ thật cả khi trang ở 127.0.0.1. Đã sửa và lên web `lpz-v394` (chốt ở `kit/bao-loi.js`, kiểm `node tools/thu-chan.js`); 21 khách cũ còn trong sổ.
- **Chưa kiểm**: đăng nhập trang quản trị trên điện thoại thật (trong khung trình duyệt của app Claude thì đã vào được); chưa có báo lỗi thật nào từ máy người chơi để xem trên web (mới thử trên máy); chưa thử điện thoại thật.
- **Chờ Sếp**:
  - Mở trang quản trị, báo có vào được không, số liệu có hợp lý không. Người cũ chỉ hiện khi họ mở lại game.
  - Chơi thử trên điện thoại https://luma-plaza.github.io (góc dưới sảnh ghi `lpz-v394`): Sảnh 3D có mượt không, Back có sai chỗ nào; Reef (cửa vào mới, Vua Rạn ba ngôi, Giữ Rạn), Slice (loạt cuối đợt, gai oan, trùm, tiếng chói), Swim, Card (khay tố, all-in, Tip online), Bonbon (màn 41 trở đi, chế độ mới, khay `k3-03`, `k3-06`), nhãn dán khi nhắn tin.
  - Gửi FPS và tên máy: https://luma-plaza.github.io/swim/index.html?do=1 , https://luma-plaza.github.io/sanh3d/index.html?fps , https://luma-plaza.github.io/bonbon/index.html?fps=1
  - Reef: quầng vàng vừa mắt chưa (`fish/index.html?gio=21` xem đêm). iPhone không rung: có làm app iOS không.
  - Cho xóa hay không: 4 tệp Swim cũ (`swim/audio/bgm-swim.m4a`, `swim/models/swim.glb`, `swim/img/bg-menu.webp`, `swim/img/menu-hero.webp`); bản nháp chưa commit `docs/KE-HOACH-CARD-2.nhap-22-12.md`.
- **Việc tiếp theo** (thư mục chính, nhánh `master`; các commit trạng thái sau `81dafb4` chưa push, đi cùng lần lên web sau):
  1. Sửa theo những gì Sếp thấy ở trang quản trị và khi chơi thử. Độ khó, Vàng của Slice cân lại sau khi nghe Sếp.
  2. Số "mới hôm nay" 24/12 và tỉ lệ quay lại còn lệch vì 21 khách giả cũ; không có chức năng xóa người chơi.
  3. 28/12/2026 mùa rank đầu bắt đầu; 4/1/2027 xem lần chốt bảng và trả thưởng đầu tiên.
  4. Viết bài thử xem bạn đang đấu Blocks 1-1 (nếu cần).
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

- 23/12: Bảng điểm chỉ so với bạn bè, không làm bảng toàn Plaza.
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
