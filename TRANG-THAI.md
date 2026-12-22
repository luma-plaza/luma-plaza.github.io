# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 22/12/2026 23:59, bởi Claude; web đang chạy `lpz-v356`, Card `lp-v151`; máy chủ `d2608539`, bản liền trước `fada6222`)

- **Mục tiêu đang theo**: Shop Plaza đợt 1 theo `docs/KE-HOACH-SHOP.md` (Sếp duyệt 22/12, gồm giá, danh hiệu không bán, giảm 20% hai món mỗi tuần). Song song: thẻ người chơi ở bàn Card online (Sếp báo lỗi 22/12). Mục tiêu lớn: `docs/KE-HOACH-AAA.md`.
- **Vừa xong, CHƯA commit, CHƯA lên web, CHƯA deploy máy chủ**: mã Shop đợt 1.
  - Tệp mã của Shop và các tệp chung với thẻ người chơi: cuối `docs/KE-HOACH-SHOP.md`.
  - Đã chạy và đạt: từng phần `npm test` (trừ i18n), `thu-shop`, `dem-nut-vang` các màn `shopplaza*` ở 3 cỡ máy, `thu-back`, `thu-nhan-giu`. Lúc đó phiên khác chưa sửa xong, nên phải chạy lại trước khi lên.
  - Chưa thử: điện thoại thật, tài khoản Google thật, bàn online thật có đồ đeo.
- **Thẻ người chơi ở bàn online: mã xong, CHƯA commit, CHƯA lên web, CHƯA deploy** (cần cả máy chủ và web; chi tiết: đầu `docs/LICH-SU-TRANG-THAI.md`).
  - Hiện tên thật thay chữ "Bạn", Chip và Vàng của đúng người, nút Kết bạn; Nhắn riêng chỉ khi đã là bạn. Mã chính: `poker/game/nguoi-ban.js`, `theNguoi` trong `server/src/table-do.js`.
  - Đạt: các phần `npm test`, i18n, `thu-back poker`, `thu-offline`, `node tools/thu-nguoi-ban.js <thư-mục-ảnh>`. `thu-xem poker` hỏng 4 mục lần đầu, chạy lại đạt. Chưa thử điện thoại và Google thật.
- **Bonbon, hạ mốc sao: mã xong, đã commit, CHƯA lên web** (Sếp yêu cầu 22/12: gom đủ 120 sao không quá khó). Chỉ đổi mốc sao trong `bonbon/core/levels.js`.
  - Máy tự chơi: 3 sao từ 16% lên 51% số ván thắng, tỉ lệ thắng vẫn 77%. `bonbon/selftest.js`, `thu-bonbon` đạt. Chưa có số đo người thật.
  - Nút về bản đồ và về đúng sảnh 2D/3D đã lên web ở `lpz-v356` (chi tiết: đầu `docs/LICH-SU-TRANG-THAI.md`).
- **Đang dở**:
  - `thu-nhan-giu` hỏng ở cả 3 cỡ máy: giữ thẻ Kho Vàng ở sảnh 2D không ra chú thích. Bản đã commit `996a4d6` cũng hỏng y vậy, nên có từ trước; chưa tìm nguyên nhân (`kit/hold-tip.js` dòng 42, `tools/thu-nhan-giu.js` dòng 34).
  - Codex đang giao hình vào `nguon/codex-shop-20261222/` (không nằm trong git): lúc 23:40 có 5/18, là `the-lua-man, the-vinh-san-ho, the-cung-dien, nguoi-1, nguoi-6`; đã xem, đạt. Đơn: `docs/YEU-CAU-CODEX-SHOP.md`.
  - 12 thẻ, 6 ảnh, 2 bộ và quà đầu đang ẩn bằng cờ `cho:1` trong `economy.js`.
  - **Swim đợt 1 (Đua cá, Nước rút) xong mã ở nhánh `swim4`, CHƯA gộp, CHƯA lên web.** Kết quả kiểm, phần chưa thử, cách gộp: `git show swim4:docs/KE-HOACH-SWIM-4.md`, mục "Đưa đợt 1 lên web".
  - Lỗi nhỏ cũ: `server/src/index.js` bỏ mất `ng` khi chuyển bàn lên online, người máy có thể đổi ngôn ngữ.
- **Chờ Sếp**:
  - Bonbon: cho đưa mốc sao mới lên web không? Lên riêng được, không dính Shop.
  - Thẻ người chơi: cho đưa máy chủ và web lên không? Lên trước Shop thì phải tách phần Shop ra, vì chung tệp.
  - Shop mới: chờ đủ 18 hình rồi lên (em khuyên), hay lên trước với khung, danh hiệu, nhạc?
  - Swim đợt 1: cho gộp và lên web không? Đợt 2, 3 quyết sau khi chơi thử.
  - Reef: quầng vàng vừa mắt chưa (`?gio=21` xem đêm). iPhone không rung: chờ làm app iOS hay không.
  - Thử điện thoại thật và Google thật: Rank, Shop, bàn Card, Bonbon. Gửi FPS và tên máy: https://luma-plaza.github.io/swim/index.html?do=1, https://luma-plaza.github.io/sanh3d/index.html?fps, https://luma-plaza.github.io/bonbon/index.html?fps=1
  - Cho xóa hay không 4 tệp Swim cũ (1,5 MB): `swim/audio/bgm-swim.m4a`, `swim/models/swim.glb`, `swim/img/bg-menu.webp`, `swim/img/menu-hero.webp`.
- **Việc tiếp theo**:
  1. Đủ hình: đổi thẻ ra `img/card-*.webp`, ảnh ra `img/av-s1..s6.webp` (tên theo `id` trong `economy.js`), bỏ `cho`, đặt `ra` là ngày lên. Bài thử trong `poker/selftest.js`, `server/test-vault.mjs`, `tools/thu-shop.js` có đoạn dựa vào `cho`: sửa theo. Xem hình thật ở shop, danh sách bạn, chat.
  2. Tăng phiên bản: `python tools/bump.py <tệp đã sửa…> --build --poker`, rồi `node tools/kiem-tham-chieu.js`. Chạy lại đủ bài thử.
  3. Commit riêng phần Shop (`git add -p` ở tệp chung), rồi commit phần thẻ người chơi. Xin Sếp rồi đưa lên: **máy chủ trước, web sau**. `wrangler deploy` lấy cả phần dở của phiên khác trong thư mục, nên báo họ trước.
  4. 28/12/2026 mùa rank đầu bắt đầu; 4/1/2027 xem lần chốt bảng và trả thưởng đầu tiên.
  5. Swim: khi Sếp đồng ý và phần Shop đã commit thì gộp `swim4` theo tài liệu trên.
  6. Shop đợt 2, 3 trong kế hoạch chưa làm, chưa được giao.
  7. Bonbon: Sếp muốn mở rộng thêm chế độ chơi. Viết `docs/KE-HOACH-BONBON-3.md` cho Sếp chọn trước (kèm Vàng, trần 35/ngày).
- **Lệnh** (từ gốc dự án): web thử cổng 8741; `cd server; npx wrangler dev --port 8787`, mở `poker/index.html?srv=dev`. `npm test`. `PHAN=1 node tools/thu-shop.js <thư-mục-ảnh>` và `PHAN=2` chạy cùng lúc được (khoảng 1 phút). `CHI=shopplaza LECH=300 node tools/dem-nut-vang.js <thư-mục-ảnh>`. Đẩy web và deploy phải **xin Sếp từng lần**; `git fetch` trước khi đẩy.
- **Đừng vấp**:
  1. Nhiều phiên cùng repo: chỉ `git add` phần của mình. Dòng sửa trong `.gitignore` không thuộc Shop. Lên web khi thư mục còn việc dở: đẩy từ `git worktree` sạch.
  2. Máy bận thì `thu-back` hỏng giả: chạy riêng `node tools/thu-back.js <tên-phần> <số>`.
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
