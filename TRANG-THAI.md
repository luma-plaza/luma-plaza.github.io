# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 23/12/2026, bởi Claude; web `lpz-v381`, Card `lp-v174`; máy chủ `89f9b6e6`, bản liền trước `752b7444`)

- **Mục tiêu đang theo**: nghe Sếp chơi thử rồi chỉnh. Mục tiêu lớn: `docs/KE-HOACH-AAA.md`. Phiên Opus điều hành, việc model nhỏ làm tốt thì giao phiên phụ Sonnet.
- **Lên web 23/12, `lpz-v378`** (Card `lp-v171`, nhánh `ran-chat`, không đổi máy chủ; Sếp duyệt "Đưa lên web"): **Reef Giữ Rạn nâng chất**, luật giữ nguyên: nhạc hai trạng thái, 17 loại tiếng riêng, mở tiếng lại ở mọi lần chạm, hiệu ứng và cảm giác chạm. Chi tiết, lệnh đổi bài nhạc: mục 6 `docs/KE-HOACH-GIU-RAN.md`. Kiểm: `npm test`, `xem-ran` man, tay, tieng, fx, `thu-back` fish-ran, `thu-xem` ran, `thu-offline`: đạt. Chưa thử điện thoại thật; tiếng và nhạc chờ Sếp nghe (mẫu gốc ở `fish/tools/goc/ran` thư mục chính).
- **Lên web 23/12, `lpz-v373`** (Card `lp-v166`; máy chủ giữ nguyên): **Bảng điểm mới**, chỉ so với bạn bè: đủ 5 game, bục top 3, khung và huy hiệu rank, chạm bạn mở thẻ, hàng của mình ghim ở đáy kèm hơn kém và nút vào game. Mã `paintBoard` ở `plaza/plaza.js`, thiết kế `docs/superpowers/specs/2026-12-23-bang-diem-design.md`. Kiểm: `node tools/thu-bang-diem.js <ảnh> [390x844] [vi|en] [lệch-cổng]` ba cỡ, `npm test`, `thu-back` plaza và bang-3d, `thu-chat` 360, `thu-nhan-giu`, `thu-offline`, `dem-nut-vang` bangdiem: đạt. Chưa thử điện thoại thật.
- **Lên web và máy chủ 23/12, `lpz-v372`** (Card `lp-v165`; Sếp duyệt "đưa hết lên"):
  - **Đường vào ra**: Back, ‹, X lùi đúng một bước về chỗ vừa đứng, kể cả game trước và bảng đang mở. Luật: `docs/KE-HOACH-DUONG-LUI.md`.
  - **Mở game vào Sảnh 3D**, đổi 2D trong Cài đặt. Phiên Sonnet đã thử, soi 360, 390, 412 (vi, en).
  - **Chữ LUMA PLAZA trong Sảnh 3D** (`sanh3d/bien-hieu.js`, gộp từ `chu-sanh-3d`): vàng khối trên tường cuối, tắt dần khi mở bảng; `datBien()` ở `sanh3d.js` đẩy cảnh xuống khi thanh trên che chữ.
  - **Hoạt động của bạn bè** ghi mọi lượt chơi (`playAct`, `stats()`).
  - Sửa kèm: Đấu đầu bếp có nút Chơi tiếp khi trận còn dở; hộp Nhập mã mời ở Card đóng khi chạm ra ngoài; thiếu Vàng khi mua ở Shop Card thì Back về đúng món đang xem.
  - Đã kiểm: `npm test`, `thu-back` (49 mục), `thu-shop`, `thu-offline`, `thu-chat` 360, `thu-hoat-dong` 390, `thu-nhan-giu`, `thu-xem` fish và bonbon, audit-ui ba cỡ. Sau khi gộp chữ 3D chạy lại `npm test`, 9 mục `thu-back` của sảnh, `thu-offline` từ bản v370, soi Sảnh 3D ba cỡ: đạt. Trên web thật: vào Sảnh 3D, sang Blocks, Back về sảnh, không lỗi.
  - `thu-xem doi` hỏng 4 dòng là lỗi giả: bài thử chưa từng có mục `doi`, đã sửa cho dừng khi gõ tên lạ (nhánh `xem-doi`). `thu-xem` ds và blocks,bonbon đạt. Còn hở: chưa có bài thử nào cho xem bạn đang **đấu** Blocks 1-1; `thu-duong` chưa đi hết mọi ngả ở Plaza và Card; chưa thử điện thoại thật.
- **Lên web và máy chủ 23/12, `lpz-v381`: LUMA SLICE** (Card `lp-v174`, máy chủ `89f9b6e6`, bản liền trước `752b7444`; Sếp duyệt "Đưa lên luôn"; nhánh `slice`, worktree `.claude/worktrees/slice`, đã gộp bản web `lpz-v380` có LUMA ROE; thiết kế `docs/superpowers/specs/2026-12-23-luma-slice-design.md`). Đủ game (10 quả, 12 phép, 3 chế độ, trùm) và đã nối Plaza: thẻ sảnh 2D, quả dưa bổ đôi trong Sảnh 3D (thay bàn nước cạnh sofa), chuyển cảnh nhát chém, nhiệm vụ ngày (5 trong 7 game mỗi ngày, tổng Vàng không tăng), 8 thành tựu, Bảng điểm, bạn bè, xem bạn chơi, chơi khi mất mạng, tiếng Anh. Trên web thật đã thử: Sảnh 3D, bay vào Slice, chơi, Back tạm dừng, về sảnh. Đã kiểm: đủ `npm test`; `xem-sanh` ba cỡ, `thu-xem` slice và roe, `thu-bang-diem` 360 vi, en, `thu-offline`, `xem-goiy` 360, `thu-back` (hai mục hỏng khi chạy chung, chạy riêng đạt), `dem-nut-vang` slice, thanhtuu. Hình thẻ, biểu tượng, logo là bản tạm vẽ từ quả 3D của game (`tools/lam-anh-slice.js`), chờ hình Codex (`docs/YEU-CAU-CODEX-SLICE.md`). Chưa thử điện thoại thật, chưa ai nghe tiếng và nhạc.
- **Lên web và máy chủ 23/12, `lpz-v377`** (Card `lp-v170`; Sếp duyệt "Đưa lên luôn"):
  - Card vòng 3, thiết kế và số đo ở `docs/KE-HOACH-CARD-3.md`: giải Hũ tham lam và Sit & Go đánh thật, có bàn chung kết và mốc sắp thưởng; mỗi phòng một trình độ; bot nhớ ai cược to là thật hay hù; Tình huống hỏi lại lỗi của mình, báo cáo tuần ở Hồ sơ.
  - Shop Card có tab AI Tool (giá ở `poker/core/aitool.js`, máy chủ đang chạy đã có lệnh `vip`). Logo và chữ LUMA POKER đổi thành LUMA CARD ở mọi nơi người chơi thấy.
  - Kiểm: `npm test`, `thu-card-3` 360, 390, 412 và bản Anh, `thu-card-2`, `thu-ban-card`, `thu-card-online`, `thu-shop`, `thu-offline`, `thu-back` poker-shop, `dem-nut-vang`, `xem-vao-card`: đạt. Chưa thử điện thoại thật.
- **Lên web 23/12, `lpz-v375`** (Card `lp-v168`, nhánh `xem-da-mat`, không đổi máy chủ): xem bạn chơi bản 2: game gần kín màn, chat chữ nổi, kết ván theo từng game, cổ vũ có tên, chuyển sang bạn khác, nút vào chơi cùng (Vào bàn, Xin vào bàn, Đấu 1-1). Thiết kế: `docs/KE-HOACH-XEM-BAN-2.md`. Đã qua `npm test`, `thu-offline`, `thu-xem` (mục mới `doi`, `cung`); chưa thử điện thoại thật. **Phiên đang sửa dở ở thư mục chính: `origin/master` đã có `lpz-v375`, gộp nó trước rồi mới tăng số bản (nay từ `lpz-v377`, `lp-v170`).**
- **Lên web và máy chủ 23/12, `lpz-v376`** (Card `lp-v169`): hai đĩa nhạc sảnh Suno ở Shop Plaza, Vườn trăng (`nhac-trang`), Dạ vũ (`nhac-davu`), 280 Vàng mỗi đĩa; nguồn và cách làm lại ở `poker/docs/TAI-NGUYEN.md`. Đã qua `npm test`, `thu-nhac`, `thu-shop`, `thu-offline`, audit-ui ba cỡ, nghe thử chạy trên trang thật. Chưa mua thử bằng tài khoản thật.
- **Lên web 23/12, `lpz-v379`** (Card `lp-v172`, gộp cả Reef Giữ Rạn `lpz-v378` của phiên khác; không đổi máy chủ): vạch vàng ở tab Shop Card nằm dưới chữ; bản Anh "Backs". Đã kiểm ba cỡ máy.
- **CHƯA LÊN WEB, chờ Sếp duyệt, `lpz-v382`: LUMA ROE nâng chất** (Card `lp-v175`, nhánh `roe`, không đổi máy chủ; thiết kế `docs/superpowers/specs/2026-12-23-roe-nang-chat-design.md`):
  - Cá Reef bơi cạnh ná trong mọi chế độ; chạm để xem thẻ cá, vòng đầy thì chạm là dùng kỹ năng, nhấn giữ luôn ra thẻ. 8 loài có màn diễn và tiếng riêng.
  - 4 vùng biển (cấp 1, 4, 8, 13), sáng cụm trứng sắp nở, tiếng tim đập khi nguy, màn kết thúc có số liệu.
  - Cân lại kỹ năng cá (cá thường hơn không cá 20 đến 43% điểm, đo bằng `node roe/tools/do-ca.js`), bot Dễ dễ hơn.
  - Đã qua: `npm test`, `xem-roe` ba cỡ (thêm cảnh `the`, `dien`, `vung`), `thu-back roe`, `thu-offline`, `thu-xem roe`, `dem-nut-vang` roe, `thu-nhan-giu`. Nhịp hình khi CPU chậm 6 lần: ngang bản cũ. Chưa thử điện thoại thật, chưa ai nghe tiếng mới.
- **Lên web và máy chủ 23/12, `lpz-v380`: LUMA ROE** (game con thứ 6, bắn trứng cá; nhánh `roe`, Card `lp-v173`; Sếp duyệt "Đưa lên luôn"). Trên trang thật: vào ván, bắn được, Sảnh 3D có tổ trứng, kho ngoại tuyến lưu đủ 325 tệp.
  - 4 chế độ: Vô tận, Giải đố 30 màn, Thử thách ngày, Đấu bot 3 mức; 8 kỹ năng theo cá Reef (chỉ Vô tận). Đường vào Sảnh 3D: tổ san hô trước bàn bài (Vòng quay, Cúp, Cài đặt lùi về phía trước). Thiết kế: `docs/superpowers/specs/2026-12-23-luma-roe-design.md`.
  - Nhiệm vụ ngày vẫn 5 việc, 6 game thay nhau nghỉ; sửa lỗi cũ việc ngày của Bonbon và Card không xoay hết.
  - Lệnh: `node roe/selftest.js`, `node roe/tools/mo-phong.js` (cân bằng), `node tools/xem-roe.js <ảnh> [cảnh] [cỡ] [vi|en]`. Đổi luật bắn thì sinh lại màn bằng `node roe/tools/tao-man.js`. Đóng gói hình: `roe/tools/dua_vao_game.py`.
  - Đã qua trên bản gộp: `npm test`, `thu-back` 50 mục, `thu-offline` từ bản web, `thu-xem roe`, `thu-nhan-giu`, `thu-bang-diem` 390 en, `dem-nut-vang` 390, `xem-roe` ba cỡ. Chưa thử điện thoại thật; nhạc do máy soạn, chưa ai nghe duyệt.
  - **Nhánh `slice` trùng 3 chỗ, phải gộp `origin/master` trước khi lên**: máy chủ chưa có phần ROE (deploy thẳng là hỏng điểm ROE), trùng số `lpz-v380`, và chỗ đứng trong Sảnh 3D đè lên tổ trứng. Đã báo phiên SLICE.
- **Đang dở**: phiên khác làm chia sẻ link (`kit/ngoai.js`, `img/chia-se.jpg`), sửa chưa commit ở thư mục chính.
- **Lên web và máy chủ 23/12, `lpz-v374`** (Card `lp-v167`): Shop Plaza: giá trọn bộ giảm 20% trên giá mua lẻ của ngày đó (`bundlePrice(s, id, day)`; Vườn đêm 339, Cung điện 2.040 trong thời gian giá ra mắt); hàng mới gắn nhãn "Mới", -20% chỉ ở món giảm giá tuần; quà chào mừng lên đầu tab Nổi bật; nhãn không đè ảnh nội thất và thú nuôi. Kiểm: đủ `npm test`, `thu-shop` hai phần, `thu-back` poker-shop, `thu-offline`, `dem-nut-vang` shopplaza, audit-ui ba cỡ: đạt; đã mở lại Shop trên trang thật, chưa mua thử bằng tài khoản thật.
- **Chờ Sếp**:
  - Chơi thử trên điện thoại https://luma-plaza.github.io (góc dưới sảnh phải ghi `lpz-v381`): Sảnh 3D có mượt không, chữ LUMA PLAZA vừa mắt chưa, có chỗ nào Back về sai không; rồi Reef Giữ Rạn, Swim, Card (khay tố, all-in, Tip online), Bonbon (màn 41 trở đi, các chế độ mới, khay `k3-03`, `k3-06`), nhãn dán khi nhắn tin.
  - Gửi FPS và tên máy: https://luma-plaza.github.io/swim/index.html?do=1, https://luma-plaza.github.io/sanh3d/index.html?fps (đeo bộ nội thất mới, nuôi cả vẹt lẫn mèo), https://luma-plaza.github.io/bonbon/index.html?fps=1
  - Reef: quầng vàng vừa mắt chưa (`?gio=21` xem đêm). iPhone không rung: chờ làm app iOS hay không.
  - Cho xóa hay không: 4 tệp Swim cũ (1,5 MB) `swim/audio/bgm-swim.m4a`, `swim/models/swim.glb`, `swim/img/bg-menu.webp`, `swim/img/menu-hero.webp`; bản nháp `docs/KE-HOACH-CARD-2.nhap-22-12.md`.
- **Việc tiếp theo** (làm ở thư mục chính, nhánh `master`):
  1. Sửa theo những gì Sếp thấy khi chơi thử.
  2. Viết bài thử xem bạn đang đấu Blocks 1-1 (nếu cần).
  3. 28/12/2026 mùa rank đầu bắt đầu; 4/1/2027 xem lần chốt bảng và trả thưởng đầu tiên.
  4. Thư mục chính đã sạch và lên bản mới nhất (23/12). Bản nháp `docs/KE-HOACH-CARD-2.nhap-22-12.md` chưa commit, chờ Sếp cho xóa hay giữ. Bản sau từ `lpz-v380`, `lp-v173`. Các nhánh `bonbon-4`, `chu-sanh-3d`, `sanh-3d-mac-dinh`, `claude/sanh-3d-kiem-27a8a3`, `claude/card-no-cu-e7b23b`, `len-vang` là nhánh cũ, phần cần dùng đã lên web: đừng gộp lại.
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
