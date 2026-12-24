# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 24/12/2026, bởi Claude; trên web `lpz-v388`, Card `lp-v180`; máy chủ `89f9b6e6`, bản liền trước `752b7444`)

- **Mục tiêu đang theo**: nghe Sếp chơi thử rồi chỉnh. Mục tiêu lớn: `docs/KE-HOACH-AAA.md`.
- **Lên web 24/12, `lpz-v388`** (`8b8b3ed`, Card `lp-v180`; máy chủ giữ nguyên; Sếp duyệt "gộp cùng phiên kia, đưa hết lên web"; 49 tệp trên web khớp): gộp ở nhánh `vua-ran-2`. Chưa thử điện thoại thật.
  - **Vua Rạn nâng cấp bốn đợt**: cửa vào Reef thành một vùng biển liền; cá lớn dần thấy rõ, cú cắn, phim ngắn hóa Vua và hạ Chúa vực; bốn tầng biển có vách, đáy, rong trên đá; Ngôi 2, Ngôi 3 có danh hiệu và kỷ lục riêng, 2 thành tựu (30 Vàng). Thiết kế và số đo: `docs/superpowers/specs/2026-12-24-vua-ran-2-design.md`.
  - **LUMA SLICE vòng 2**: quả bay theo đội hình, loạt lớn cuối đợt, bốn trùm khác nết và tiếng riêng, nửa quả lật thật, màn chờ có logo, màn kết quả hiện bộ phép: `docs/KE-HOACH-SLICE-2.md`. Độ khó mới cân bằng máy; tay giỏi kiếm khoảng 0,8 Vàng/phút (trước 0,6), cân lại sau khi nghe Sếp.
  - Kiểm bản gộp: đủ `npm test`, `thu-offline`, `thu-back` (fish-cua, fish-vua, fish-ran, slice, slice-3d), `thu-xem` vua và slice, `thu-tai-tho` hai kiểu, `dem-nut-vang` 360, `xem-vua ngoi`, `xem-slice`, `xem-reef cua`: đạt.
- **Vừa xong 24/12, CHƯA lên web: `lpz-v389`, `lp-v181`; Sếp chốt 24/12 để phiên khác gộp và đưa lên cùng** (nhánh `master`, không đổi máy chủ): cấp Plaza lên đều từ cả bảy game và mọi chế độ (trước chỉ ván Card và điểm danh), tính cả những gì đã chơi trước đây; sang tháng mới không còn tụt cấp. Bảng điểm: `docs/KINH-TE-VANG.md` mục "Cấp Plaza". Bonbon lưu thêm `choi`. Kiểm: đủ `npm test`, `thu-offline`, `thu-bonbon` (hai mục hỏng khi máy bận, chạy riêng đạt), soi sảnh 360, 390, 412. Chưa thử điện thoại thật.
- **Reef Đợt 1, 2, 3 xong 24/12, CHƯA lên web** (đã gộp vào nhánh `be-canh`; làm tiếp ở `be-canh`, đừng làm ở `reef-2`). **Sếp chốt 24/12: chờ Bể Cảnh (nhánh `be-canh`), lên web cùng một lần.**
  - Cửa chọn game mới (`fish/game/cua.js`, thêm game là thêm một mục trong `GAMES`); giao diện Nuôi cá dọn lại (`fish/game/bang.css`); cá lớn có máy quay tiến lại, cảnh chào khi vắng từ 10 phút, phản hồi khi cho ăn, bán, giao đơn (`fish/game/cam-xuc.js`, `scene.js`). Thiết kế: `docs/superpowers/specs/2026-12-24-reef-nuoi-ca-2-design.md`.
  - Đợt 4: bỏ Cá cưng (Bể Cảnh làm ý đó), ghép đôi tính lại sau Bể Cảnh; số liệu phải mô phỏng và báo Sếp trước khi viết giao diện.
  - Chưa thử điện thoại thật; chưa đo khung hình riêng lúc máy quay tiến lại. Tranh cửa cũ `fish/cua/bien.webp`, `dan.webp`, `vua-ca.webp` (khoảng 450 KB) không còn dùng, chờ Sếp cho xóa.
- **Bể Cảnh Đợt 0, 1 và Shop dáng bể xong 24/12, CHƯA lên web** (nhánh `be-canh`, cây làm việc `.claude/worktrees/be-canh`). Đợt 1 và 2 lên web cùng một lần, xin Sếp trước.
  - `fish/canh.html`: cá đã lớn đem về sống theo giờ thật, cho ăn, lau rêu, thay nước, đặt tên, chia tay, Sổ kỷ niệm; lưu `lpCanhState`. Vào từ cửa Reef hoặc nút "Đem về Bể Cảnh" ở thẻ cá. Thử nhanh: `fish/canh.html?mau=1` (có nút tua giờ, không lưu).
  - Tên gọi mới: "Nuôi cá" là **Trại Cá**, ba bể cũ là **Hồ**; "Bể" chỉ còn là Bể Cảnh và bể kính ở sảnh. Mã trong dữ liệu giữ nguyên.
  - Thiết kế và việc còn lại: `docs/superpowers/specs/2026-12-24-reef-be-canh-design.md`. Kế tiếp là Đợt 2: cá thật bơi ở bể sảnh 3D, kỹ năng chỉ tính cá trong Bể Cảnh (14 ngày chuyển tiếp).
  - Kiểm: `node fish/selftest-canh.js`; `node tools/xem-canh.js <thư-mục-ảnh> man|tay|luu|trai|nhip [rộngxcao] [vi|en]`. Lúc lên web: đưa máy chủ lên trước (giá dáng bể), rồi `bump.py` cho mọi tệp đã sửa.
- **Các bản `lpz-v383` đến `lpz-v387` (23/12)**: chi tiết ở đầu `docs/LICH-SU-TRANG-THAI.md`.
- **Đã lên web 23/12, `lpz-v372` đến `lpz-v381`** (LUMA SLICE, LUMA ROE, Card vòng 3, Bảng điểm, Đường lui, Giữ Rạn, xem bạn 2, đĩa nhạc, Shop): chi tiết ở đầu `docs/LICH-SU-TRANG-THAI.md`. Hình Slice là bản tạm, chờ Codex (`docs/YEU-CAU-CODEX-SLICE.md`).
- **Chờ Sếp**:
  - Chơi thử trên điện thoại https://luma-plaza.github.io (góc dưới sảnh phải ghi `lpz-v388`): Sảnh 3D có mượt không, chữ LUMA PLAZA vừa mắt chưa, có chỗ nào Back về sai không; rồi Reef (cửa vào mới, Vua Rạn ba ngôi, Giữ Rạn), Slice (loạt cuối đợt có đã tay, gai có oan, trùm nào chán, tiếng nào chói), Swim, Card (khay tố, all-in, Tip online), Bonbon (màn 41 trở đi, các chế độ mới, khay `k3-03`, `k3-06`), nhãn dán khi nhắn tin.
  - Gửi FPS và tên máy: https://luma-plaza.github.io/swim/index.html?do=1, https://luma-plaza.github.io/sanh3d/index.html?fps (đeo bộ nội thất mới, nuôi cả vẹt lẫn mèo), https://luma-plaza.github.io/bonbon/index.html?fps=1
  - Reef: quầng vàng vừa mắt chưa (`?gio=21` xem đêm). iPhone không rung: chờ làm app iOS hay không.
  - Cho xóa hay không: 4 tệp Swim cũ (1,5 MB) `swim/audio/bgm-swim.m4a`, `swim/models/swim.glb`, `swim/img/bg-menu.webp`, `swim/img/menu-hero.webp`; bản nháp `docs/KE-HOACH-CARD-2.nhap-22-12.md`.
- **Việc tiếp theo** (làm ở thư mục chính, nhánh `master`):
  1. Sửa theo những gì Sếp thấy khi chơi thử.
  2. Viết bài thử xem bạn đang đấu Blocks 1-1 (nếu cần).
  3. 28/12/2026 mùa rank đầu bắt đầu; 4/1/2027 xem lần chốt bảng và trả thưởng đầu tiên.
  4. Bản nháp `docs/KE-HOACH-CARD-2.nhap-22-12.md` chưa commit, chờ Sếp cho xóa hay giữ. Bản sau từ `lpz-v390`, `lp-v182`. `master` trên máy cũ hơn web: `git pull --ff-only` trước khi làm tiếp; nhánh `vua-ran`, `vua-ran-2`, `slice`, `slice-2` đã gộp hết. Các nhánh `bonbon-4`, `chu-sanh-3d`, `sanh-3d-mac-dinh`, `claude/sanh-3d-kiem-27a8a3`, `claude/card-no-cu-e7b23b`, `len-vang` là nhánh cũ, phần cần dùng đã lên web: đừng gộp lại.
- **Lệnh**: `npm test`; web thử cổng 8741; máy chủ thử `cd server; npx wrangler dev --port 8787`. Lên bản: `python tools/bump.py --build --poker <tệp…>` rồi `node tools/kiem-tham-chieu.js`; deploy máy chủ trước, đẩy web sau, **xin Sếp từng lần**. Lệnh từng bài thử: đầu `docs/LICH-SU-TRANG-THAI.md`.
- **Đừng vấp**:
  1. Nhiều phiên cùng repo: chỉ `git add` phần của mình. Dòng trống thêm trong `.gitignore` không rõ của ai, để nguyên. Lên web khi thư mục còn việc dở: đẩy từ `git worktree` sạch.
  2. Máy bận thì bài thử trình duyệt hỏng giả (`webSocketDebuggerUrl`, `reading 'click'`): chạy riêng lại, ví dụ `node tools/thu-back.js <tên-phần> <số>`. `thu-nhan-giu` dùng cổng cố định, hai phiên chạy cùng lúc là hỏng giả.
  3. Đừng quay lại máy chủ trước `18541225` (hỏng nút xóa hồ sơ, bản cũ hơn nữa mất tin nhắn).
  4. Không sửa `poker/game/skin.js`; `bonbon/core/levels.js`, `fish/game/ca-hinh.js` sinh tự động.
  5. Tệp nạp bằng `import`/chuỗi trong mã (`sanh3d/thu.js`, `phong.js`, `do-vat.js`, `bien-hieu.js`, `poker/game/chat.js`) thì `bump.py` không tăng hộ, sửa `?v=` bằng tay.
  6. `sw.js`, `poker/sw.js`: ngoài lúc cài, đừng gọi `caches.open(BAN)` khi chưa hỏi `caches.has`, vì nó tự tạo lại kho đã dọn. Đã sửa từ bản `lpz-v370`, `lp-v163`. Thử từ bản cũ lên bản mới: `TU=origin/master node tools/thu-offline.js`.
- **Đọc thêm khi cần**: thêm bốn điều dễ vấp (nút `.panel` bị tô vàng, `@keyframes` trùng tên, id `lSet`, hồ sơ bạn bè) và chi tiết `v361` đến `v370` ở đầu `docs/LICH-SU-TRANG-THAI.md`; `docs/KE-HOACH-SHOP.md`; Rank, Bonbon, Reef, nợ cũ: đầu `docs/LICH-SU-TRANG-THAI.md`.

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
