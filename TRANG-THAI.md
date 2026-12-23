# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 23/12/2026, bởi Claude; trên web `lpz-v387`, Card `lp-v179`; máy chủ `89f9b6e6`, bản liền trước `752b7444`)

- **Mục tiêu đang theo**: nghe Sếp chơi thử rồi chỉnh. Mục tiêu lớn: `docs/KE-HOACH-AAA.md`.
- **Lên web 23/12, `lpz-v387`** (Sếp duyệt "xong thì commit rồi push"; máy chủ giữ nguyên): sửa LUMA SLICE treo khi bấm Về Plaza hoặc Chơi lại giữa ván. Slice thiếu kiểu `.cfm` nên hộp hỏi nằm dưới màn Tạm dừng; nay chép mục 24 của `kit/aaa.css` vào `slice/game/slice.css`. Trang mới nạp `kit/confirm.js` phải có kiểu này (`thu-back` slice-van nay kiểm cả bấm trúng nút).
- **Lên web 23/12, `lpz-v386`** (Card `lp-v179`; máy chủ giữ nguyên; Sếp duyệt "còn gì gộp đưa lên cả"): gộp ba việc dưới đây ở nhánh `vua-ran`. Kiểm bản gộp: `npm test`, `thu-offline` từ bản web, `thu-back` đủ, `thu-tai-tho` hai kiểu, `xem-slice dung`, `xem-vua man`, `dem-nut-vang` slice, sảnh 2D, nhiệm vụ: đạt. Chưa thử điện thoại thật.
  - **Tai thỏ iPhone**: sửa tai thỏ iPhone toàn Plaza (Sếp gửi ảnh sảnh Card bị đồng hồ đè). Sảnh Card, bảng con của Card, bàn Card, Sảnh 2D, nút × lúc ngắm bể Reef nay nằm dưới đồng hồ, nền phủ kín. Dải đen ở đáy: `kit/cao.js` (`LumaCao()`) bù khi iPhone báo chiều cao thiếu đúng bằng thanh giờ. Kiểm: `node tools/thu-tai-tho.js <thư-mục-ảnh> [tên] [thieu]` 45 màn hai kiểu, `npm test`, `thu-card-2` 360 và 412, `thu-offline` từ bản web, `thu-back` hai phần: đạt. Chưa thử iPhone thật.
  - **Nhiệm vụ, thành tựu**: nhiệm vụ, thành tựu và các phần chung theo kịp chế độ mới. Thêm 8 việc ngày, 2 việc tuần, 23 thành tựu (cùng 2 mục Vua Rạn, nay 111 mục, 1.140 Vàng), 3 việc tân thủ (Bonbon, Slice, ROE), Bonbon và các chế độ mới trong thẻ bạn bè, chính sách bảy game; số liệu ở `docs/KINH-TE-VANG.md`. Slice lưu thêm `ghep`. Kiểm: `npm test`, `thu-offline`, `thu-back`, `dem-nut-vang`, soi 360, 390, 412: đạt. Chưa thử điện thoại thật.
  - **LUMA SLICE, màn tạm dừng hiện phép đang có**: đòn ghép, từng phép kèm bậc, tác dụng ở bậc đang có, phép ghép được; dài thì vuốt cuộn. Mã `boPhep()` ở `slice/game/slice.js`; kiểm: `node tools/xem-slice.js <ảnh> dung`. Đã qua `npm test`, `xem-slice` man, dung, vuot, `thu-back` slice, slice-van, slice-3d, `thu-offline`. Chưa thử điện thoại thật.
- **Lên web 23/12, `lpz-v383`** (Card `lp-v176`; máy chủ giữ nguyên; Sếp duyệt "đưa lên web cả"): gộp bốn việc đã xong ở nhánh `ran-ngoc` (`soat-toan-bo`, `roe`, `slice`, Giữ Rạn). Kiểm bản gộp: `npm test`, `thu-offline`, `thu-back`, `thu-nhac` thường và `ios`, `thu-ngoai`, `thu-card-2`, `thu-xem` ran, slice, roe, `xem-ran`, `xem-roe`, `xem-slice`: đạt. Chưa thử điện thoại thật, chưa ai nghe tiếng mới.
  - **Giữ Rạn**: ngọc vẽ lại, hiệu ứng, chuông từng loại ngọc; mục 7 `docs/KE-HOACH-GIU-RAN.md`.
  - **LUMA ROE nâng chất**: cá đồng hành và thẻ cá, 4 vùng biển, cú bắn, tiếng tim đập, màn kết thúc, cân kỹ năng cá; `docs/superpowers/specs/2026-12-23-roe-nang-chat-design.md`. Nhạc ROE đi qua `LumaVol` và nhỏ lại khi tim đập (ghép tay lúc gộp).
  - **LUMA SLICE**: chém mảnh, ghép đôi 6 cặp phép, lưỡi dao mạnh dần theo phép, thẻ chọn và HUD mới; `docs/superpowers/specs/2026-12-23-luma-slice-design.md`. Người chơi giỏi sống lâu hơn (khoảng 1/3 ván giả lập chạm trần 15 phút): nghe Sếp chơi rồi siết đợt cuối.
- **Lên web 23/12, `lpz-v384`** (`da58eef`, Sếp duyệt; Card giữ `lp-v176`, máy chủ không đổi; 49 tệp trên web khớp, đã mở thử một ván trên trang thật): **Vua Rạn**, chế độ thứ ba của Reef. 4 tầng, 6 bậc, khả năng cộng dồn, Chúa vực, ba chế độ, 60 Vàng/ngày; cửa Reef thành ba dải; đường Back, nhiệm vụ, chơi khi mất mạng, xem bạn chơi đã nối. Thiết kế và số liệu: `docs/superpowers/specs/2026-12-23-vua-ran-design.md` mục 7. Máy tự chơi (80 ván mỗi mức): thắng 11% / 73% / 100%, ván thắng khoảng 3 phút. Chưa thử điện thoại thật, chưa ai nghe tiếng. Kiểm: `node fish/selftest-vua.js`, `node tools/mo-phong-vua.js 40 [ngoi|cuong|ngay]`, `node tools/xem-vua.js <ảnh> man|phim|tay|nhip [cỡ] [vi|en]`, `thu-back fish-vua`, `thu-xem vua`, `xem-reef cua`.
- **Soát toàn bộ Plaza** (nhánh `soat-toan-bo`, cũng nằm trong `lpz-v383`):
  - Gửi link có ảnh bảy game, nhắc mở bằng Chrome/Safari khi vào từ Zalo, Facebook (làm nốt việc của phiên chia sẻ link).
  - Nhạc trên iPhone: trước đây không nhỏ dần được và tắt nhạc rồi vẫn kêu ở sảnh, Card, Blocks, ROE. Nay qua `kit/vol.js` (`LumaVol`). Có cuộc gọi xong thì lần chạm sau mở lại tiếng ở mọi game.
  - Tiếng giao diện chung (`kit/sound.js`) có vang nhẹ, chuông nhiều bội âm, mỗi lần chạm lệch cao độ một chút. Nhạc Slice nhỏ lại, nhạc sảnh to lên một chút cho đều nhau.
  - Phông Sảnh 3D và trang cài app: `font:… inherit` là cú pháp sai nên trình duyệt bỏ cả dòng; đã thay bằng tên phông.
  - Card: Luật chơi, Hồ sơ, bảng Vàng, Mua vào bỏ khung; phần trăm all-in của mình không đè tên người ngồi trên; lời dealer không đè thông báo; tên "Cài đặt Card".
  - Thẻ bạn bè: hàng Mời dùng biểu tượng game. Thanh âm lượng dài hết hàng. Chữ nút vàng ở Card to hơn.
  - Kiểm: `npm test`; `thu-nhac` thường và `ios`; `thu-back`, `thu-xem` sáu game, `thu-offline`, `thu-card-2` 360, `thu-card-3` 360 en, `thu-ban-card` 412, `thu-card-online`, `thu-rank`, `thu-shop`, `thu-chat`, `thu-hoat-dong`, `thu-bang-diem` 360 en, `thu-bonbon`, `thu-dau`, `thu-nhan-giu`, `thu-dung-sanh`, `dem-nut-vang`: đạt (vài mục hỏng khi chạy chung vì máy bận hoặc trùng cổng, chạy riêng đạt). Soi mắt các bảng đã sửa ở 360 và 390, vi và en. Sửa ba bài thử cũ: `thu-xem` (Reef, Card), `thu-bonbon` anh-bang
  - Chưa kiểm: iPhone thật (mới giả lập bằng `node tools/thu-nhac.js ios`), chưa ai nghe tiếng mới.
- **Thư mục chính** (`master`) đã dọn và kéo về bản web `lpz-v383` ngày 23/12. Bản sửa dở cũ lưu ở nhánh `luu-truoc-don-23-12`, không cần gộp lại.
- **Đã lên web 23/12, `lpz-v372` đến `lpz-v381`** (LUMA SLICE, LUMA ROE, Card vòng 3, Bảng điểm, Đường lui, Giữ Rạn, xem bạn 2, đĩa nhạc, Shop): chi tiết ở đầu `docs/LICH-SU-TRANG-THAI.md`. Hình Slice là bản tạm, chờ Codex (`docs/YEU-CAU-CODEX-SLICE.md`).
- **Chờ Sếp**:
  - Chơi thử trên điện thoại https://luma-plaza.github.io (góc dưới sảnh phải ghi `lpz-v386`): Sảnh 3D có mượt không, chữ LUMA PLAZA vừa mắt chưa, có chỗ nào Back về sai không; rồi Reef Giữ Rạn, Swim, Card (khay tố, all-in, Tip online), Bonbon (màn 41 trở đi, các chế độ mới, khay `k3-03`, `k3-06`), nhãn dán khi nhắn tin.
  - Gửi FPS và tên máy: https://luma-plaza.github.io/swim/index.html?do=1, https://luma-plaza.github.io/sanh3d/index.html?fps (đeo bộ nội thất mới, nuôi cả vẹt lẫn mèo), https://luma-plaza.github.io/bonbon/index.html?fps=1
  - Reef: quầng vàng vừa mắt chưa (`?gio=21` xem đêm). iPhone không rung: chờ làm app iOS hay không.
  - Cho xóa hay không: 4 tệp Swim cũ (1,5 MB) `swim/audio/bgm-swim.m4a`, `swim/models/swim.glb`, `swim/img/bg-menu.webp`, `swim/img/menu-hero.webp`; bản nháp `docs/KE-HOACH-CARD-2.nhap-22-12.md`.
- **Việc tiếp theo** (làm ở thư mục chính, nhánh `master`):
  1. Sửa theo những gì Sếp thấy khi chơi thử.
  2. Viết bài thử xem bạn đang đấu Blocks 1-1 (nếu cần).
  3. 28/12/2026 mùa rank đầu bắt đầu; 4/1/2027 xem lần chốt bảng và trả thưởng đầu tiên.
  4. Bản nháp `docs/KE-HOACH-CARD-2.nhap-22-12.md` chưa commit, chờ Sếp cho xóa hay giữ. Bản sau từ `lpz-v387`, `lp-v180`. `master` trên máy cũ hơn web: `git pull --ff-only` trước khi làm tiếp; nhánh `vua-ran`, `slice` đã gộp hết. Các nhánh `bonbon-4`, `chu-sanh-3d`, `sanh-3d-mac-dinh`, `claude/sanh-3d-kiem-27a8a3`, `claude/card-no-cu-e7b23b`, `len-vang` là nhánh cũ, phần cần dùng đã lên web: đừng gộp lại.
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
