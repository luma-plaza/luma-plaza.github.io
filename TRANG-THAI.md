# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 23/12/2026, bởi Claude; web `lpz-v370`, Card `lp-v163`; máy chủ `6302a6be`, bản liền trước `9d17fa21`)

- **Mục tiêu đang theo**: nghe Sếp chơi thử bản `lpz-v361` rồi chỉnh. Mục tiêu lớn: `docs/KE-HOACH-AAA.md`. Phiên Opus điều hành, việc model nhỏ làm tốt thì giao phiên phụ Sonnet.
- **ĐANG DỞ (23/12, Sếp cho dừng để bàn giao): mở game luôn vào Sảnh 3D.** Nhánh `sanh-3d-mac-dinh`, tách từ `61fc246` (`lpz-v370`). Mã đã viết xong và commit ở máy, mới chỉ qua `node --check`; **CHƯA chạy thử, chưa soi giao diện, chưa tăng số bản, chưa lên web**.
  - Lời Sếp: mặc định 3D; ở 3D không có nút sang 2D bên ngoài, muốn đổi phải vào Cài đặt, mục đồ họa; ở 2D giữ nút 3D như cũ; hướng dẫn không nhắc cách đổi sang 2D.
  - Đã sửa: bỏ nút `#back` ở `sanh3d/index.html`; thêm hàng `#sanhRow` (Sảnh 3D, Sảnh 2D) ngay dưới mức đồ họa trong Cài đặt, hàm `doiSanh` ở `plaza/plaza.js`; mở Cài đặt từ trong game thì ẩn hàng này. Lựa chọn 2D nhớ ở `localStorage.lpSanh2d`; dấu cũ `lpLobby` bị xóa, nên ai từng bấm nút 2D cũ cũng về 3D. Máy bật tiết kiệm dữ liệu giờ cũng vào 3D; chỉ máy không có WebGL2 hoặc 3D tải kẹt mới tạm sang 2D.
  - Hướng dẫn `TOUR_3D`, `TOUR_2D` vốn không nhắc đổi sảnh nên không phải sửa; đã bỏ mô tả nút 2D ở `kit/hold-tip.js` và bản dịch thừa.
  - Còn làm: (1) `node tools/i18n-quet.js --kiem`, `npm test`; (2) `node tools/thu-back.js ve-2d-tu-chon`, rồi `dau-cu-3d`, `ve-3d-sau-tam`, `so-3d`, `bang-3d`, `plaza` (hai bài đầu vừa sửa hoặc viết mới, chưa chạy lần nào); (3) soi Sảnh 3D và Cài đặt ở 360x640, 390x844, 412x915 (vi, en) kèm `tools/audit-ui.js`, xem góc phải trên của Sảnh 3D sau khi mất nút; (4) `python tools/bump.py --build --poker kit/aaa.css kit/hold-tip.js kit/lang/en-chung.js kit/lang/en-plaza.js plaza/plaza.css plaza/plaza.js sanh3d/sanh3d.js`, `node tools/kiem-tham-chieu.js`; (5) hỏi Sếp rồi mới đẩy web. Máy chủ không đổi.
- **Lên web 23/12, `lpz-v370`** (Card `lp-v163`; máy chủ giữ nguyên):
  - **Kho ngoại tuyến** (phiên Bonbon): lên bản mới thì kho cũ được dọn sạch, không sót kho rỗng.
  - **Cửa vào Reef**: mở game ra màn chia đôi, nửa trên Nuôi cá, nửa dưới Giữ Rạn (`#cua` trong `fish/index.html`, `moCua`/`vaoBe`/`veCua` ở `fish.js`). Back trong bể hoặc ở chọn màn Giữ Rạn thì về cửa, Back ở cửa về sảnh. `?vao=be` vào thẳng bể (bài thử dùng). Ảnh cá `fish/sprites/cua/`.
  - **Nhãn bể**: số đỏ báo cá đói, icon đơn giao được, icon Vàng khi có cá bán được.
  - Kiểm: `node tools/xem-reef.js <ảnh> cua|bao 360|390|412 [en|trong]`, `thu-back` fish, fish-cua, fish-ran, `thu-xem` fish và ran. `thu-nhan-giu` đang hỏng ở phần Bonbon (bài thử chưa theo màn chọn chế độ mới của Bonbon), không liên quan Reef.
- **Lên web và máy chủ 23/12, `lpz-v369`** (Card `lp-v162`): Bonbon ba đợt, chi tiết và số đo ở `docs/KE-HOACH-BONBON-4.md`.
  - **Hành trình 80 màn** (thêm hũ mứt, bánh quy), là chế độ dễ. **Ba chế độ mới**: Đấu đầu bếp, Giờ vàng, Hầm sô-cô-la. Màn chọn chế độ mới, Vàng các chế độ cũ cân lại, trần 100/ngày.
  - Bảng điểm bạn bè có Giờ vàng, Hầm, Đấu bếp (máy chủ thêm khóa `gv`, `hs`, `dt`). Thành tựu thêm 80 màn (20 Vàng), 240 sao (40 Vàng).
  - Đã kiểm: đủ phần của `npm test`, `thu-bonbon` mọi mục, `thu-back` plaza, bonbon*, fish-ran, `thu-xem` vat, ham, gio, bep, `dem-nut-vang` 360, soi 360, 390, 412 (vi), 360 (en). Chưa thử điện thoại thật.
- **Lên web 23/12, `lpz-v368`** (Card `lp-v161`; máy chủ giữ nguyên):
  - **Reef: chế độ Giữ Rạn** (`fish/ran.html`): rắc mồi, vuốt nhặt ngọc, bắn thú dữ, mua đủ 3 mảnh Ngọc Triều là thắng. 15 màn, 8 loài cá, 5 thú dữ, 6 bảo vật, Biển đêm chơi mãi sau màn 5; trần 60 Vàng/ngày; nhiệm vụ ngày và 2 thành tựu; bạn bè xem được. Thiết kế: `docs/KE-HOACH-GIU-RAN.md`.
  - **Reef: bể nuôi**: icon món cá thèm nhỏ lại, vuốt ngang để đổi bể.
  - Đã kiểm: đủ phần của `npm test`, `xem-ran` man (360, 390 vi, 412 en), canh, tay, phim, nhip, `thu-back fish-ran`, `thu-xem ran` hai máy, `dem-nut-vang` 390, `xem-reef` kiem, an, vuot. Chưa thử điện thoại thật.
- **Lên web 23/12, `lpz-v367`** (Card `lp-v161`; máy chủ giữ nguyên): 35 ảnh Codex vẽ cho Plaza: vòng quay, rương, huy hiệu game trong Nhiệm vụ, danh hiệu, quà mốc điểm danh, nhãn đĩa nhạc, tranh Kho Vàng, thẻ Reef, bảng Bạn bè trống. Đề bài `docs/YEU-CAU-CODEX-PLAZA.md`, ảnh gốc `nguon/codex-plaza-20261223/`, chuyển vào game bằng `tools/lam_anh_plaza.py`.
- **Lên web 23/12, `lpz-v366`** (Card `lp-v160`; máy chủ giữ nguyên):
  - **Shop Plaza làm lại**: hết màn, tủ kính đèn rọi (`img/shop-san.webp`), kệ hàng, chỉ bày món bán. **Tủ đồ** mở từ Hồ sơ (`LumaShop.tuDo()`): khung theo rank, danh hiệu, thẻ thành tựu, đồ đã có. Hàng khung rank nằm ngay trong Hồ sơ. Kiểm: `thu-shop` hai phần, soi 360, 390, 412.
- **Lên web và máy chủ 23/12, `lpz-v365`** (Card `lp-v159`):
  - **Vàng**: mọi chế độ của Blocks và Swim đều có Vàng, trần Blocks, Swim, Bonbon 100/ngày mỗi game (`docs/KINH-TE-VANG.md`). Đấu bạn thắng 3, thua 1, tối đa 3 trận/ngày. Thử: `node tools/thu-vang-blocks.js <thư-mục-ảnh> [390x844] [vi|en]`.
  - **Blocks đấu bạn 1-1 online**: ô Đấu bot, chọn Bạn bè, Mở phòng đấu; mời bạn đang online hoặc gửi link `?dau=MÃ`; tự nối lại, đấu lại. Mã `blocks/game/dau.js`, `server/src/duel.js` (Durable Object `DuelRoom`, migration `v5`), luật ở cuối `docs/KE-HOACH-BLOCKS.md`.
  - **Bảng điểm** có lối vào riêng: nút ở sảnh 2D, cúp vàng ở Sảnh 3D (`#boardOvl`). **Bảng Bạn bè** cao hết khung. Bảng Bạn bè đang mở thì thông báo bạn bè không hiện đè lên (`bang()` trong `kit/friends-live.js`).
  - **Card**: Cài đặt nằm ở thanh dưới (`#tabSet`), Mini game lên hàng sự kiện (`#evMini`), icon Chip thật cạnh mức cược.
  - Đã kiểm: đủ các phần của `npm test`, `test-rank-dev`, `thu-dau` 360, 390 (vi), 412 (en), `thu-back` plaza, poker, blocks, `thu-chat` 360, `thu-xem blocks`, `thu-offline`, `thu-nhan-giu`, `xem-mini`, `dem-nut-vang` 360. Chưa thử: điện thoại thật, hai máy ở hai mạng khác nhau.
- **Đã lên trước đó** (`lpz-v361` đến `v364`, 23/12): đổi Chip ra Vàng phí 10%, trần 100 Vàng/ngày; Swim Hành trình 30 màn và Săn ngọc, Card Tip online, Shop nội thất, thú, nhãn dán, Reef cá sau cầu. Chi tiết: đầu `docs/LICH-SU-TRANG-THAI.md`.
- **Đang dở, của phiên khác**: không có.
- **Chờ Sếp**:
  - Chơi thử trên điện thoại: Reef Giữ Rạn (bắn có dễ trúng không, máy có mượt không, độ khó), Swim (Hành trình, cá mập, Săn ngọc, Đua cá), Card (khay tố, thẻ kết ván, all-in, Tip online), Bonbon (màn 41 trở đi, Giờ vàng 60 giây có gấp quá không, Hầm có cuốn không, Đấu đầu bếp, Khay câu đố; khay 3 có quá khó không: `k3-03`, `k3-06`), nhãn dán khi nhắn tin.
  - Gửi FPS và tên máy: https://luma-plaza.github.io/swim/index.html?do=1, https://luma-plaza.github.io/sanh3d/index.html?fps (đeo bộ nội thất mới, nuôi cả vẹt lẫn mèo), https://luma-plaza.github.io/bonbon/index.html?fps=1
  - Hai bài nhạc sảnh mới (dự kiến 280 Vàng mỗi bài): cần Sếp làm bằng Suno, có tệp thì gắn vào `ITEMS` ở `poker/core/economy.js`.
  - Reef: quầng vàng vừa mắt chưa (`?gio=21` xem đêm). iPhone không rung: chờ làm app iOS hay không.
  - Cho xóa hay không: 4 tệp Swim cũ (1,5 MB) `swim/audio/bgm-swim.m4a`, `swim/models/swim.glb`, `swim/img/bg-menu.webp`, `swim/img/menu-hero.webp`; bản nháp `docs/KE-HOACH-CARD-2.nhap-22-12.md`.
- **Việc tiếp theo**:
  1. Sửa theo những gì Sếp thấy khi chơi thử trên điện thoại.
  2. 28/12/2026 mùa rank đầu bắt đầu; 4/1/2027 xem lần chốt bảng và trả thưởng đầu tiên.
  3. Gộp phần của các phiên ở mục Đang dở khi họ xong; nhánh `master` ở máy Sếp còn ở `d98fad9`, thư mục gốc còn bản sửa chưa commit của các phiên: phần nào đã có trên `origin/master` thì bỏ, đừng commit lại. Bản sau từ `lpz-v370`, `lp-v163`.
- **Lệnh** (từ gốc dự án): web thử cổng 8741; `cd server; npx wrangler dev --port 8787`, mở `poker/index.html?srv=dev`. `npm test`. `node tools/xem-swim.js <thư-mục-ảnh> man` (hoặc `dua`, `menu`; `CHE=xa,man` với `nhipdua` để đo khung hình). `node tools/mo-phong-man.js 60 0/6` cân màn. `node tools/thu-card-online.js <thư-mục-ảnh>`. `PHAN=1 node tools/thu-shop.js <thư-mục-ảnh>` và `PHAN=2`. `node tools/thu-chat.js <thư-mục-ảnh> 360x640` (cần wrangler dev). `node tools/xem-reef.js <thư-mục-ảnh> cau`. `node tools/thu-dau.js <thư-mục-ảnh> [390x844] [lệch-cổng] [vi|en]` (tự bật máy chủ thử). Lên bản: `python tools/bump.py --build --poker <tệp…>` rồi `node tools/kiem-tham-chieu.js`; deploy máy chủ trước, đẩy web sau, **xin Sếp từng lần**.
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
  10. Nút mang id `lSet` bị `poker/game/skin.js` xóa ruột: đừng dùng lại id đó. Nút vẽ lại đúng lúc đang chạm thì mất cú chạm: chỉ thay `innerHTML` khi nội dung đổi.
  11. `sw.js`, `poker/sw.js`: ngoài lúc cài, đừng gọi `caches.open(BAN)` khi chưa hỏi `caches.has`, vì nó tự tạo lại kho đã dọn. Đã sửa từ bản `lpz-v370`, `lp-v163`. Thử từ bản cũ lên bản mới: `TU=origin/master node tools/thu-offline.js`.
  12. `thu-xem`: chạy riêng từng mục Bonbon, mục sau sẽ nối ván dở của mục trước.
- **Đọc thêm khi cần**: `docs/KE-HOACH-SHOP.md`; Rank, Bonbon, Reef, nợ cũ: đầu `docs/LICH-SU-TRANG-THAI.md`.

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
