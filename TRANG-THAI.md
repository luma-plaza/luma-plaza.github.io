# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 22/12/2026, bởi Claude; web đang chạy `lpz-v353`, Card `lp-v148`: hệ Rank (`4806a5c`) ĐÃ LÊN WEB, kèm sửa nút Chip/Vàng sảnh 3D cao 44 và danh sách phòng Card dừng trên thanh nút dưới; máy chủ bản `fada6222`, bản liền trước `d9259a50`)

- **Mục tiêu đang theo**: thay hệ cấp độ của LUMA CARD bằng **20 rank** (1 cao nhất), mỗi rank một bảng tuần, top 10 có thưởng, 20% đầu lên, 30% cuối tụt. Sếp đã duyệt `docs/KE-HOACH-RANK.md` ("Duyệt, làm đi", gồm cả top 3 của rank 20–11 lên hai rank). Mục tiêu lớn vẫn là `docs/KE-HOACH-AAA.md`.
- **Đã viết xong, đã lên web**:
  - Luật: `poker/core/rank.js`. Máy chủ: `server/src/rank.js` (`POST /rank`, Durable Object `RankBook`, migration v4 trong `server/wrangler.toml`), nối vào `index, room, table-do, vault, wallet, friends`.
  - Máy người chơi: `poker/game/rank.js`, `rank.css` (trang Rank, tổng kết tuần, khung thưởng). Đã thay cấp bằng rank ở `app, extra, extra2, nem, friends, online`, `poker/index.html`; bỏ league cũ trong `poker/core/economy.js` (giữ `s.league` để quy đổi hạng cũ).
  - Kèm theo: bản dịch, `kit/hold-tip.js`, `privacy.html`, `poker/sw.js` CORE, `plaza/plaza.js` (rank ở chi tiết bạn bè), `tools/thu-rank.js` (mới), `tools/dem-nut-vang.js` (thêm màn rank, biến `CHI=`, `TIENG=en`).
- **Đã kiểm**: `node poker/selftest-rank.js` 33 đạt; `server/test-rank.mjs` 30 đạt; `test-room` 83/83; `test-friends` 79/79; `poker/selftest.js --nhanh` 234 đạt; i18n 2830/2830; `dem-nut-vang` các màn rank đạt ở 3 cỡ máy (tiếng Anh ở 360). Trang Rank đã chạy với máy chủ thử trên máy này.
- **Hình Codex đã lắp (22/12)**: `python tools/lam_rank.py` đổi `nguon/codex-rank-20261222/` thành `poker/img/rk-*`, `frame-rk0..4`, `frame-champ`, `bg-rank*` (1,3 MB). Có huy hiệu, bục, rương đóng/mở, hai nền, mũi tên, tổng kết tuần phủ cả màn. `huy-16` Codex vẽ thành đồng xu tròn nên dùng khiên `nho-bac`.
- **Khung thưởng**: `R.frames(st)` + `khung()` trong `poker/game/rank.js`. Khung bậc giữ mãi, trao sau tuần đầu đủ 30 ván; khung Quán quân `week:1` trong `economy.js`, `owned` ghi giờ hết hạn, hết tuần tự đeo lại khung cũ. Shop hiện cách mở.
- **Avatar hiện số rank (22/12, Sếp yêu cầu)**: `kit/huy.js` (`LumaHuy.html(r, 'nho')`, `LumaHuy.cua()`) vẽ huy hiệu và số đẹp dần, dùng ở Card, sảnh 2D, 3D và Bạn bè; Cấp Plaza chỉ còn là dòng chữ dưới tên. Huy hiệu ở ghế nằm mép trái avatar.
- **Luật ván 151 (Sếp chốt 22/12)**: từ ván 151 trong ngày, thắng thua đều không tính điểm rank.
- **Sửa kèm**: thẻ kết ván không còn hiện AI CHẤM hai lần, câu kết quả không đè ghế bên.
- **Đã kiểm trên bản thật**: 99 tệp web khớp commit, sảnh 2D, 3D, Card và bàn chơi mở không lỗi; máy chủ trả sổ rank và bảng 50 người, hồ sơ thử đã xóa. **Trước khi lên**: mọi phần của `npm test`, `thu-rank`, `thu-offline`, `thu-xem … poker`, `test-rank-dev`, `dem-nut-vang` (card, sảnh, bạn bè; 3 cỡ máy) đạt; `thu-back` đạt sau khi chạy riêng ba bài hỏng do máy quá tải. Danh sách bạn có rank mới xem bằng dữ liệu mẫu. Chưa thử điện thoại thật, chưa thử tài khoản Google thật.
- **Lên web cùng Rank (Sếp chốt 22/12)**: sửa nhấn giữ 5 nút bật/tắt trong Cài đặt không hiện chú thích (`kit/hold-tip.js`, bài thử trong `tools/thu-nhan-giu.js`, đạt 3 cỡ máy; chưa thử điện thoại thật).
- **Đang dở**: lỗi nhỏ có sẵn, `server/src/index.js` bỏ mất `ng` khi chuyển bàn lên online, nên người máy có thể đổi ngôn ngữ và độ nói.
- **Công cụ mới**: `tools/mo-phong-rank.js` (mô phỏng luật điểm), `tools/cua-so.js` (đặt `HIEN=1` thì bài thử mở Chrome thật; chỉ dùng cho bài đáng xem).
- **Hồ sơ và thành tựu, đã lên web 22/12** (`994612f`, `096bc3c`): hồ sơ Plaza có mục rank LUMA CARD (`LumaHuy.tin()` trong `kit/huy.js`) và dòng BONBON; `kit/quests.js` có 64 thành tựu (thêm BONBON, rank, sách cá Reef, sổ Swim, bạn bè), bảng Thành tựu lọc theo game (`#achLoc`). Test và `dem-nut-vang` (hoso, thanhtuu; 3 cỡ máy) đạt; chưa thử điện thoại thật. **Nhiệm vụ mới và cân Vàng đã lên web 22/12** (`a344a99`, `lpz-v352`): 5 việc ngày có rương, 4 việc tuần, thành tựu 711 Vàng; số liệu và điều cần để ý ở `docs/KINH-TE-VANG.md`, chạy lại bằng `node tools/mo-phong-vang.js`. **Tiếp đó (`14f5fa2`, `lpz-v353`, `lp-v148`, máy chủ `fada6222`)**: thưởng Vàng rank 20–9 nâng, Swim đổi mốc ngọc 80/200/400 và tốc độ tăng tiếp tới 32 m/giây. **Chờ Sếp duyệt `docs/KE-HOACH-SWIM-4.md`** (Swim thêm 4 chế độ). Mức chặn 1.000 Vàng/ngày Sếp chốt giữ nguyên. Chưa thử điện thoại thật. Phần Shop Plaza của phiên khác còn trong thư mục làm việc, chưa commit.
- **REEF, việc khác, đã lên web 22/12** (`lpz-v344`, `lpz-v345`): quầng vàng cho cá bán được, chạm hình cá trong shop để mua, nút "‹ Danh sách cá", tiếng Anh hết chữ Việt. Selftest, `xem-reef.js` (kiem, anhngu), `thu-back fish` đạt; chưa thử điện thoại.
- **Shop Plaza và khung theo rank: đã lên web 22/12** (`cd01879`, `lpz-v354`, `lp-v149`; máy chủ `d2608539`, bản liền trước `fada6222`). Đã mở bản thật: 29 tệp web khớp commit, Shop mở được ở sảnh 2D và từ sảnh 3D.
  - Khung avatar mặc định đổi theo bậc rank (`frame-rank`, `ECO.frameOf` trong `poker/core/economy.js`), hiện ở sảnh 2D, 3D, hồ sơ, Card. Khung mua vẫn đeo thay được. Ví cũ chưa đeo khung mua tự chuyển sang khung theo rank một lần.
  - Khung bán ở Shop Plaza (`plaza/shop.js`, `#shopOvl`), không còn trong shop Card, bộ trọn gói hay món nổi bật. Khung Bạc đổi từ 50.000 Chip sang 40 Vàng.
  - Sảnh 3D: két Kho Vàng thành quầy Shop. Đổi Vàng ra Chip ở Card (chạm số Vàng); sảnh 2D giữ Kho Vàng.
  - Kèm sửa lỗi đứng ở sảnh 3D 25 giây sau khi từ game về thì nhảy sang 2D (`sanh3d/sanh3d.js`, bài `tools/thu-dung-sanh.js`).
  - Kiểm bằng `node tools/thu-shop.js` (mua chưa/đã đăng nhập, máy thứ hai; máy chủ giả dùng luật ví thật). Chưa thử điện thoại thật và tài khoản Google thật.
- **BONBON: đường về và bản đồ màn, đã commit, CHƯA lên web** (22/12). Trong ván, nút góc trái là "‹ Bản đồ" (`#btnMap`), bản đồ mới có "‹ Plaza"; bản đồ có số Vàng và một nút vàng Chơi tiếp / Chơi màn N; chạm màn đang chơi dở là chơi tiếp; bảng thắng báo còn bao nhiêu điểm tới sao kế khi đã gần; ngón thứ hai chạm nhầm không cướp cú vuốt.
  - Về đúng sảnh: `lpSanh=2d` chỉ ghi khi người chơi tự chọn 2D. Sảnh 3D kẹt thì sang `?lobby=2d&tam=1`, lần về sau vẫn vào 3D. "Cài app" mở từ trong game giờ tới đúng trang hướng dẫn (`kit/back.js`).
  - Kiểm: `thu-bonbon`, `dem-nut-vang` (bonbon) ở 3 cỡ máy, `thu-back` (thêm `ve-3d-sau-tam`, `ve-2d-tu-chon`, `bonbon-3d`, `cai-app`, `bonbon-hai-ngon`) đạt; chưa thử điện thoại thật. Lên web nhớ `bump.py --build`; cây làm việc còn phần Shop/đồ đeo của phiên khác.
- **Chờ Sếp**:
  - Reef: quầng vàng vừa mắt chưa (`?gio=21` xem đêm). iPhone không rung vì Safari không có lệnh rung; em khuyên chờ làm app iOS, Sếp chưa quyết.
  - Thử hệ Rank trên điện thoại thật và với tài khoản Google thật; xem huy hiệu rank của một người bạn thật.
  - Thử trên điện thoại, gửi FPS và tên máy: Swim https://luma-plaza.github.io/swim/index.html?do=1, Sảnh 3D https://luma-plaza.github.io/sanh3d/index.html?fps, Reef https://luma-plaza.github.io/fish/index.html, Bonbon https://luma-plaza.github.io/bonbon/index.html?fps=1; nghe tiếng và nhạc; nhắn tin với một người bạn; mở Plaza và Card khi bật chế độ máy bay; vào Card từ Sảnh 3D rồi về.
  - Cho xóa hay không 4 tệp Swim cũ (1,5 MB): `swim/audio/bgm-swim.m4a`, `swim/models/swim.glb`, `swim/img/bg-menu.webp`, `swim/img/menu-hero.webp`.
- **Việc tiếp theo**: 1. Làm hết mục "Đang dở". 2. Thứ Hai 28/12/2026 (`SEASON0`) mùa rank đầu bắt đầu, tuần này là chạy thử, không chốt, không thưởng; thứ Hai 4/1/2027 xem lần chốt bảng và trả thưởng đầu tiên có đúng không. 3. Sửa theo số đo điện thoại của Sếp, rồi đợt kế trong `docs/KE-HOACH-AAA.md`.
- **Nợ cũ còn lại**: ví và mua Shop chưa thử với tài khoản Google thật; máy chủ thật còn tài khoản thử "Thu A", "Thu B"; Tip ở bàn online; gom cỡ chữ Card; cá Reef chưa chui qua lòng cầu; vào hoặc rời Card lần đầu khựng 0,1–0,2 giây. `test-room.mjs` đôi lúc hỏng ngẫu nhiên, chạy lại thì đạt. `thu-chat` phải chạy riêng.
- **Lệnh** (từ gốc dự án): web thử cổng 8741, `cd server; npx wrangler dev --port 8787`, mở `poker/index.html?srv=dev` (hoặc `?srv=<cổng>`, riêng rank); `npm test`; `node tools/thu-rank.js <thư-mục-ảnh>`; `CHI=card-rank node tools/dem-nut-vang.js <thư-mục-ảnh> [360]`; `node tools/{thu-back,thu-offline}.js`; `node tools/i18n-quet.js --kiem`; `python tools/bump.py <tệp…> --build --poker` rồi `node tools/kiem-tham-chieu.js`. Đẩy web và `npx wrangler deploy` phải **xin Sếp từng lần**; `git fetch` trước khi đẩy.
- **Bài thử trình duyệt chạy lần lượt**: chạy nhiều bộ cùng lúc thì trùng cổng và báo hỏng giả. `test-rank-dev` đã dùng cổng ngẫu nhiên nên chạy song song được.
- **Pages dựng hỏng vì GitHub báo 503**: `gh run rerun <mã> --failed`, không cần đẩy lại.
- **Đừng vấp**:
  1. Nhiều phiên cùng repo: chỉ `git add` tệp của mình. `.gitignore` đang có một dòng trống sửa sẵn, không thuộc việc Rank.
  2. Khung trình duyệt ẩn làm bàn chơi chạy rất chậm: thử ván bằng `tools/thu-rank.js`. `dem-nut-vang` báo "ĐÈ NHAU" giữa bảng nổi và thẻ phòng phía sau, màn cũ cũng báo vậy.
  3. Nút trong `.panel` dùng `data-a` bị mất nền vàng; nút nhận thưởng dùng `id="rkOk"`.
  4. Quay lại máy chủ bản cũ: bản trước `4159a80d` làm mất tin nhắn, bản trước `18541225` làm hỏng nút xóa hồ sơ.
  5. Trang mới cần `<meta name="color-scheme" content="dark">`; vùng kéo cần `touch-action:none`; chuyển trang gọi `LumaScene.go`; lớp mới khai với `kit/back.js`. Đổi dữ liệu lưu thì sửa `privacy.html`. Không sửa `poker/game/skin.js`.
  6. Sinh tự động, đừng sửa tay: `bonbon/core/levels.js`, `fish/game/ca-hinh.js`. Tệp Swim mới phải vào importmap và `CORE` của `sw.js`.
  7. Câu ghép với số lúc chạy thì `i18n-quet.js` không thấy: thêm mẫu `{0}`; Reef quét bằng `node tools/xem-reef.js <thư-mục-ảnh> anhngu`.
- **Đọc thêm khi cần**: `docs/KE-HOACH-RANK.md`; các việc trước đó và ghi chú Sảnh 3D, Swim: đầu `docs/LICH-SU-TRANG-THAI.md`.

## Quyết định còn hiệu lực (luật giao diện, nút, hộp hỏi ở `CLAUDE.md`)

- 22/12: nút Back của điện thoại là Back trong game; ở sảnh bấm hai lần là thoát.
- 22/12: Swim mặc định dùng cá bậc thấp nhất (Cá Bảy Màu). Tạm bỏ gọi thoại, kể cả nút Messenger/Zalo, tới khi Sếp có hướng mới; chat bàn Poker lưu 60 tin.
- 22/12: Shop Card kiểu gacha sang, 5 tầng hiếm, chỉ bán món hiện thật ở bàn; Tip dealer 1/2/3 BB.
- 22/12: Bonbon 40 màn, trần 35 Vàng/ngày, có Nước cứu (miễn phí, một lần mỗi màn, dùng được cả khi hết lượt), lối vào là đèn chùm trên cổng BƠI; ảnh do Codex vẽ.
- 21/12: Vàng Blocks và Swim trần 35/ngày; 1 Vàng = 3000 chip một chiều. Sảnh 3D mặc định, phòng `7.8m`, 9 khu, bỏ `#dock`; Poker tên **LUMA CARD**; chỉ bật toàn màn hình thủ công; giữ kiểu thẻ phòng cũ và ảnh nền gốc ở sảnh Poker.

<!-- LICH-SU -->
## Lịch sử (không nạp tự động)

Đã chuyển sang `docs/LICH-SU-TRANG-THAI.md` (22/12/2026).
