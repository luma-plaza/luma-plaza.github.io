# Lịch sử trạng thái — LUMA PLAZA

## Bản cũ của phần Hiện tại (cập nhật 24/12/2026, sau khi lên thật Card v406 và trang chuyển ở link cũ, bởi Claude)

- **Mục tiêu**: tách thành hai app. **LUMA World** (13+, chỉ Vàng) và **LUMA CARD** (18+, chỉ Chip, không phát hành ở Việt Nam). Màn dọc. Kế hoạch: `docs/KE-HOACH-TACH-APP.md`, `docs/KE-HOACH-CHIA-THU-MUC.md`.
- **Đang ở đâu**:
  - **Card thật: `lpz-v406`, `lp-v196`** ở https://playlumacard.pages.dev (Sếp cho lên thật 24/12); trang thử cùng bản: https://thu.playlumacard.pages.dev . Mã: nhánh `chia-thu-muc`, cây `.claude/worktrees/world-het-card-1c5020`.
  - **World thật: `lpz-v408`** ở https://playlumaworld.pages.dev (phiên WORLD lên 24/12, nhánh `pho-hoang-hon`, commit `cfc7bb4`, kèm máy chủ thật mới có `server/src/pho.js`). Địa chỉ cũ https://luma-plaza.github.io vẫn là `lpz-v400`. Bản kế tiếp lấy số từ `lpz-v409` / `lp-v199`.
  - **TRƯỚC lần lên thật Card kế tiếp: `git fetch` rồi gộp `origin/nguon`** (đã gồm Card v406 và v400). `tools/len-app.js` đưa máy chủ lên TRƯỚC khi đẩy `nguon`, nên chưa gộp mà chạy `--len` là đè mất phần máy chủ của World.
  - Link Card cũ https://luma-plaza.github.io/poker/index.html giờ là trang chuyển: tự mang Chip, đồ, tên sang trang mới, mỗi máy một lần (nhánh `card-chuyen`, cây `.claude/worktrees/card-chuyen`). KHÔNG đưa bản cũ hơn lên `master` kẻo mất trang này.
- **v406 có gì**: icon Cài app và Hướng dẫn ở sảnh 3D, hai nút đó trong Cài đặt, bước cài cho iPhone/Android/app nhắn tin, iPhone nhắc đăng nhập Google trước khi cài (app iPhone có ngăn lưu riêng), người chưa có ván nào được mời học 4 bài một lần (`rieng.js`, `lpPokerTut`).
- **Card v404 có gì**: Sảnh 3D (`card/sanh/{sanh,phong}.js` vẽ, `card/game/sanh.{js,css}` điều khiển; đồ vật và thư viện three dùng chung ở `chung/sanh3d`, `chung/vendor`). Ba lối vào Hold'em (bàn giữa), Sit & Go (bàn xanh có cúp), Pot (hũ vàng); Shop, Rank, Nhiệm vụ, Mini, Điểm danh, Két chip là đồ vật; Bạn bè, Luật chơi, Tình huống là icon. Chạm chế độ thì camera bay tới, danh sách phòng hiện nửa dưới. Sảnh danh sách cũ còn ở Cài đặt "Sảnh gọn" (`lpCard2d`), tự dùng khi máy không có WebGL2. Tính năng đưa lại từ World: cấp, việc tuần, rương, 25 thành tích, tủ đồ, thẻ tên, danh hiệu, nhạc, trọn bộ, thẻ bạn bè.
- **Đã kiểm**: v405 và trang chuyển: thử trọn vòng trên trang thật đạt (đủ Chip, không nhân đôi, World cũ vẫn mở). v406: `npm test`, dịch đủ, sảnh ba cỡ Việt/Anh, `thu-card-rieng`, `xem-card-moi`, nút vàng, tai thỏ, Back, Shop, ngoại tuyến, chuyển nhà đều đạt.
- **Chưa kiểm**: điện thoại thật (FPS, nóng máy, cài app, biểu tượng cũ trên iPhone), đăng nhập Google bằng tài khoản thật ở địa chỉ mới (Google Cloud đã nhận cả hai trang thật và hai trang thử `thu.` của Card, World).
- **Chờ Sếp**:
  - Card có cần nhắn tin riêng và xem bạn chơi không: đang bỏ vì danh sách bạn chung với World 13+.
- **Việc tiếp theo**: sửa theo lời Sếp sau khi chơi Card thật; gộp `chia-thu-muc` với `pho-hoang-hon` rồi mới tính `master` (hỏi Sếp trước).
- **Lệnh**: `PYTHONUTF8=1 python tools/bump.py --build --poker <tệp…>`; `node tools/len-app.js --chi card` (thử); `node tools/len-app.js lpz-vNNN --that --chi card --len` (thật, chỉ khi Sếp nói); `APP=card [THAT=1] node tools/thu-trang-thu.js`; `node tools/xem-sanh-card.js <thư-mục-ảnh> [en]`.
- **Đừng vấp**: hai phiên chạy cùng bài kiểm là trùng cổng Chrome, báo hỏng giả: đặt `LECH=3000` trước lệnh. trang thử trước, thật sau. Nhiều phiên cùng repo: chỉ `git add` phần mình. Tệp nạp bằng `import` sửa `?v=` bằng tay, `do-vat.js` phải cùng số ở mọi nơi. Chạm đồ vật 3D phải bắt ở `click`, không ở `pointerup` (cú click sau sẽ rơi vào thẻ phòng vừa hiện). Không sửa `card/game/skin.js`; không đổi khóa `lp*`; không đổi Durable Object.

## Bản cũ của phần Hiện tại (cập nhật 24/12/2026, sau khi lên thật v399, bởi Claude)

- **Mục tiêu**: tách thành hai app. **LUMA World** (13+, chỉ Vàng, không bài bạc) và **LUMA CARD** (18+, chỉ Chip, không phát hành ở Việt Nam). Sau này thêm thế giới khác theo tuổi (gồm dưới 13), mỗi thế giới một phong cách. Giữ màn dọc. Kế hoạch: `docs/KE-HOACH-TACH-APP.md`, `docs/KE-HOACH-LUMA-WORLD.md`; mục tiêu lớn: `docs/KE-HOACH-AAA.md`.
- **Đang ở đâu**:
  - Trang thật và trang thử cùng là **`lpz-v399`, Card `lp-v191`** (Sếp duyệt lên thật 24/12). World: https://luma-plaza.github.io ; Card: https://luma-plaza.github.io/poker/index.html ; trang thử: https://luma-plaza-thu.haiduy2405.workers.dev . Máy chủ thật `09f1f503`, bản ngay trước `3a1b2c87`. Đã kiểm: 161 tệp đổi đều khớp, `THAT=1 node tools/thu-trang-thu.js` đạt.
  - Mã ở nhánh `an-toan-chat`, cây `.claude/worktrees/gop-v397`, đã gồm mọi thứ trong `master` trên máy; `master` trên máy CHƯA gộp bản này, còn `origin/master` thì đã có.
  - Nhánh `chia-thu-muc` (cây `.claude/worktrees/world-het-card-1c5020`, commit `0544805`, tách từ `7275d15`): chia `world/`, `card/`, `chung/`. Chưa gộp, chưa lên mạng.
- **Bản `lpz-v399` có gì**: tên, logo, biểu tượng LUMA World; World hết bài bạc, Sảnh 3D có mô hình phố thay bàn bài; hỏi năm sinh trước khi đăng nhập hoặc kết bạn; Card đứng riêng, có cửa 18 tuổi, nhiệm vụ và điểm danh riêng; World không còn xem bạn chơi Card. **Gồm cả nhánh `be-canh`**: Reef ba đợt và Bể Cảnh Đợt 0–2, và phố mới chặng 1 (chỉ hiện với `?moi`).
- **Đã kiểm `v399`**: 36 bài node đạt; 58 kịch bản Back, tai thỏ, các bài trình duyệt chính đạt; trang thử khớp 1064 tệp. `thu-duong` có 3 báo sai nhỏ: Blocks "BẮT ĐẦU" và Tủ đồ (`master` cũng vậy), Ghi công của Card.
- **Kiểm thêm `v399` (24/12)**: `server/test-online-dev.mjs` đạt 15/15, chạy 4 lần đều đạt; không bật máy chủ cổng 8787 thì bài này ra mã 1, nhiều khả năng đó là lỗi ghi lần trước. `thu-duong`: swim, bonbon, ran, vua không sai; slice báo 2 chỗ nhưng đúng luật (trong ván, Back là tạm dừng, Back nữa là chơi tiếp).
- **Chưa kiểm `v399`**: điện thoại thật; đăng nhập Google.
- **`chia-thu-muc`, theo báo cáo của phiên phụ, chưa ai soát lại mã**: 25 bộ bài node, bài hai app, bài chuyển dữ liệu và một số bài trình duyệt đạt; `dem-nut-vang` (`card-vang`) và `thu-duong` (`plaza-ho-so`, `be`, `card-su-kien`) hỏng, phiên đó nói bản gốc cũng hỏng vậy. Chưa chạy: `thu-back`, `thu-tai-tho`, `thu-xem`, `thu-card-2`, `thu-card-3`, bài chơi online.
- **Chờ Sếp**:
  - Chơi `lpz-v399` trên trang thật, báo chỗ cần sửa: cửa 18 tuổi và ví ở Card, hỏi năm sinh, Sảnh 3D, Reef và Bể Cảnh, nút Back.
  - Đi thử phố mới `?moi`: phố rộng hay hẹp, tìm nơi có dễ không, FPS. Mở trên điện thoại cùng Wi-Fi: `node tools/thu-dien-thoai.js`. Xong mới làm chặng 2 của `docs/KE-HOACH-PHO-2.md` (sửa lại vai trò khách sạn vì Card đã tách).
  - Google Cloud: thêm địa chỉ trang thử (các bước ở `docs/TRANG-THU.md`) và hai địa chỉ mới https://playlumaworld.pages.dev, https://playlumacard.pages.dev (đã tạo dự án, chưa đưa gì lên).
  - Mở trang quản trị trên điện thoại xem có vào được không, số liệu có hợp lý không.
  - Gửi FPS và tên máy: https://luma-plaza.github.io/swim/index.html?do=1 , https://luma-plaza.github.io/sanh3d/index.html?fps , https://luma-plaza.github.io/bonbon/index.html?fps=1
  - Cho xóa hay không: 4 tệp Swim cũ (`swim/audio/bgm-swim.m4a`, `swim/models/swim.glb`, `swim/img/bg-menu.webp`, `swim/img/menu-hero.webp`); bản nháp `docs/KE-HOACH-CARD-2.nhap-22-12.md` ở thư mục chính.
  - Phụ đề tên LUMA World; iPhone không rung, có làm app iOS không.
- **Việc tiếp theo**:
  1. Sếp báo chỗ cần sửa ở `v399`: sửa trên `an-toan-chat`, tăng số bản, chạy bài kiểm, lên trang thử lại.
  2. Gộp `an-toan-chat` vào `master` trên máy: hỏi Sếp trước.
  3. Gộp bản đã duyệt vào `chia-thu-muc`, soát mã, chạy các bài còn thiếu. **Soát kỹ `len-that.js` mới**: nó đẩy bản đóng gói lên `master` và mã nguồn sang nhánh `nguon`, chưa chạy thật lần nào; hỏi Sếp trước khi dùng.
  4. Viết công cụ lên bản cho hai trang mới, rồi lên trang thử cả hai. Máy chủ thật chưa nhận hai địa chỉ mới (`server/src/cors.js` ở nhánh đó). Chi tiết: `docs/KE-HOACH-CHIA-THU-MUC.md` trong nhánh `chia-thu-muc`.
  5. Trang quản trị: một trang, thêm nút chuyển World / Card ở đầu.
  6. Hai tài liệu chưa gộp, mỗi nhánh 1 commit: `claude/nguon-do-tuoi-b35970` (nguồn độ tuổi), `claude/ra-luma-world-2f90d6`.
  7. 28/12/2026 mùa rank đầu bắt đầu; 4/1/2027 xem lần chốt bảng và trả thưởng đầu tiên. Độ khó và Vàng của Slice cân lại sau khi nghe Sếp.
- **Lệnh**: `npm test`; web thử cổng 8741; máy chủ thử `cd server; npx wrangler dev --port 8787`; quản trị `node tools/thu-admin.js <thư-mục-ảnh>` (cổng 8787, 8797, 8807 phải trống). Bản sau là `lpz-v400`, `lp-v192`: `PYTHONUTF8=1 python tools/bump.py --build --poker <tệp…>`, `node tools/kiem-tham-chieu.js`, `node tools/len-thu.js`.
- **Đừng vấp**:
  1. Luật lên bản (`docs/TRANG-THU.md`): trang thử trước, Sếp nói "lên thật" kèm đúng số bản mới lên. Không `git push origin master`, không `wrangler deploy` máy chủ thật. Sếp đang thử dở thì hỏi trước khi đè trang thử.
  2. Nhiều phiên cùng repo: chỉ `git add` phần của mình, không `git stash` trần. Ở thư mục chính, `docs/superpowers/specs/2026-12-24-reef-be-canh-design.md` chưa commit là của phiên khác. Nhánh cũ đừng gộp lại, xem đầu `docs/LICH-SU-TRANG-THAI.md`.
  3. Bài thử trình duyệt hỏng giả khi máy bận hoặc hai phiên chung cổng: chạy riêng lại, tối đa 3–4 bài cùng lúc.
  4. Máy chủ đã qua migration `v6` (`SoChung`): không tạo lại hay đổi tên Durable Object; đừng lùi về bản trước `af5950ea`; lùi trước `acc64fd7` thì mất `/loi`. Bản thật hiện là `09f1f503`.
  5. Không sửa `poker/game/skin.js`; `bonbon/core/levels.js`, `fish/game/ca-hinh.js`, `roe/core/man.js` sinh tự động.
  6. Tệp nạp bằng `import`/chuỗi (`sanh3d/thu.js`, `phong.js`, `do-vat.js`, `bien-hieu.js`, `be-canh.js`, `poker/game/chat.js`): sửa `?v=` bằng tay.
  7. `sw.js`, `poker/sw.js`: ngoài lúc cài, hỏi `caches.has` trước khi `caches.open(BAN)`.
  8. Không đổi khóa lưu `lp*`. Dữ liệu trên máy người chơi không tự sang địa chỉ mới, phải qua `kit/chuyen-nha.js` (nhánh `chia-thu-muc`).
  9. Số "mới hôm nay" 24/12 và tỉ lệ quay lại còn lệch vì 21 khách giả cũ.
- **Đọc thêm khi cần**: đầu `docs/LICH-SU-TRANG-THAI.md`; phố: `docs/THANH-PHO.md`.


## Dời từ phần Hiện tại, 24/12/2026 (lúc `lpz-v399` lên trang thử)

- **Đang ở đâu**: trang thật https://luma-plaza.github.io và trang thử https://luma-plaza-thu.haiduy2405.workers.dev cùng là `lpz-v396`, Card `lp-v188` (Sếp duyệt "lên thật lpz-v396" 24/12, commit `c632c54`, gồm Phố LUMA). Máy chủ thật `3a1b2c87`, bản ngay trước là `020e83e4`.
- **LUẬT LÊN BẢN (Sếp chốt 24/12, `docs/TRANG-THU.md`)**: lên trang thử trước (`node tools/len-thu.js`); chỉ khi Sếp nói "lên thật" kèm đúng số bản mới chạy `node tools/len-that.js lpz-vNNN --len`. Không `git push origin master`, không `wrangler deploy` máy chủ thật. Trang thử chỉ chứa một bản: Sếp đang thử dở thì hỏi trước. Worktree cũ: gộp `master` vào trước.
- **MỚI NHẤT: bản tách hai app `lpz-v399`, Card `lp-v191`, nhánh `an-toan-chat` (cây `.claude/worktrees/gop-v397`)**, đưa lên trang thử 24/12, chờ Sếp thử; trang thật chưa đổi, chưa gộp vào `master`. Gồm: LUMA World (tên, logo, biểu tượng mới, 13+, chỉ Vàng, hết bài bạc, Sảnh 3D có mô hình phố thay bàn bài), hỏi năm sinh trước khi đăng nhập hoặc kết bạn, LUMA CARD đứng riêng (chỉ Chip, nhiệm vụ và điểm danh riêng, cửa 18 tuổi). Trong World không còn xem bạn chơi Card. Kế hoạch: `docs/KE-HOACH-TACH-APP.md`, `docs/KE-HOACH-LUMA-WORLD.md`.
- **Kế tiếp, Sếp bảo làm ở phiên `world-het-card`**: chia thư mục theo tuổi và link miễn phí riêng cho từng game; phiên đó viết kế hoạch trước, đợi bản này thử xong mới dời tệp. Tiến độ lưu trên máy không tự theo sang địa chỉ mới, phải có bước chuyển.
- **Phố mới, chặng 1 xong trên máy** (commit `df683f3`, chỉ hiện với `?moi`): chờ Sếp đi thử rồi mới làm chặng 2. Mở trên điện thoại cùng Wi-Fi: `node tools/thu-dien-thoai.js` rồi vào địa chỉ in ra. Sếp cho biết: phố rộng hay hẹp, tìm nơi có dễ không, FPS. Đã kiểm: 32 bài node đạt, 60 FPS trên máy tính; chưa thử điện thoại thật. Kế hoạch: `docs/KE-HOACH-PHO-2.md`; nếu Sếp tách Card thì vai trò khách sạn trong đó phải sửa lại.
- **Reef ba đợt và Bể Cảnh Đợt 0–2 xong, CHƯA gộp, chưa lên web**: nhánh `be-canh` (cây `.claude/worktrees/be-canh`, đã gồm `reef-2`), 24 commit chưa có ở `master`; Sếp chốt 24/12 lên cùng một lần. Đọc `TRANG-THAI.md` trong cây đó. Gộp thử với `master` ngày 24/12: 17 chỗ xung đột (có `fish/game/fish.js`, `index.html`, `kit/back.js`). Số bản `v389` ghi ở nhánh đó đã cũ.
- **Mục tiêu đang theo**: Sếp đã gửi link cho bạn bè; xem họ chơi gì qua trang quản trị, nghe Sếp chơi thử rồi chỉnh. Mục tiêu lớn: `docs/KE-HOACH-AAA.md`.
- **Phố LUMA Đợt 1 đã lên trang thật**: `pho/index.html`; thiết kế và lệnh kiểm: `docs/THANH-PHO.md`.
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

## Dời từ phần Hiện tại, 24/12/2026 (bản `lpz-v396`)

- **Vừa xong**: trang thử và hai lệnh lên bản. Kiểm: 31 bài của `npm test` đạt, `node tools/thu-trang-thu.js` đạt 16 trang, 1019 tệp khớp, bàn Card online nối được. `len-that.js` đã lên thật lần đầu với `lpz-v396`: 120 tệp đổi đều khớp, bộ kiểm GitHub đạt. Kiểm trang thật sau khi lên: `THAT=1 node tools/thu-trang-thu.js` (chặn gọi máy chủ, không sinh khách giả).
- **Phố LUMA, Đợt 1 xong 24/12, đã lên trang thật `lpz-v396`**: `pho/index.html`. Tiệm thời trang, bến câu (trần 60 Vàng/ngày), nút Ra phố ở Sảnh 2D và 3D, căn hộ mua và bày đồ, khách máy có dấu máy còn người thật có tên với chấm xanh. Thiết kế, lộ trình: `docs/THANH-PHO.md`. Kiểm: `npm run test:pho`, `node tools/xem-pho.js <thư-mục-ảnh> choi`, `node tools/thu-back.js`, tai thỏ `pho,photu,phonha,phocau`, `CHI=pho node tools/dem-nut-vang.js`.
- **Đã lên trang thật 24/12**: trang quản trị ba đợt, bốn bộ icon, cấp Plaza lên đều, hình thật cho Slice, khóa người ở bàn Card, chặn khách giả từ bài thử. Chi tiết và lệnh kiểm: đầu `docs/LICH-SU-TRANG-THAI.md`.
- **LUẬT LÊN BẢN (Sếp chốt 24/12, mọi phiên theo, `docs/TRANG-THU.md`)**: lên trang thử trước (`node tools/len-thu.js`), Sếp chơi thử; chỉ khi Sếp nói "lên thật" kèm đúng số bản mới chạy `node tools/len-that.js lpz-vNNN --len`. Không `git push origin master`, không `wrangler deploy` máy chủ thật bằng tay. Trang thử chỉ chứa một bản: Sếp đang thử dở thì hỏi trước khi đưa bản khác lên. Phiên ở worktree cũ: gộp `master` vào trước khi lên thử, nhánh cũ chưa có hai lệnh này.

## Quyết định 22–23/12 (vẫn còn hiệu lực)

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

## Dời từ TRANG-THAI.md ngày 24/12/2026 (lpz-v390 đến lpz-v394)

- **Vừa xong, đã lên web 24/12** (50 tệp trên web khớp, bộ kiểm GitHub đạt):
  - **Trang quản trị** https://luma-plaza.github.io/quan-tri/index.html: ai online, từng người, từng game, góp ý; tặng Vàng, đổi tên, khóa phần online, thông báo, tạm đóng game. Thiết kế: `docs/superpowers/specs/2026-12-24-quan-tri-design.md`. Quyền nằm ở bí mật `ADMIN_SUBS` trên máy chủ, đã đặt theo mã Sếp gửi.
  - Icon chung có màu, bốn bộ icon trong Shop (mục 6b `docs/KE-HOACH-SHOP.md`); cấp Plaza lên đều từ mọi game (`docs/KINH-TE-VANG.md`).
  - Kiểm: đủ các bài của `npm test` (chạy tách song song), `thu-admin`, `thu-offline`, `thu-tai-tho` (quantri, rieng, sanh2d).
- **Trang quản trị đợt 1, đã lên web `lpz-v391`** (31 tệp trên web khớp): mục Tổng quan, tỉ lệ quay lại, tìm và lọc người chơi, biểu đồ 14 ngày, Hộp thư gộp lỗi với góp ý, icon riêng, phiên đăng nhập 30 ngày; mọi trang tự báo lỗi mã qua `kit/bao-loi.js`. Kế hoạch và phân việc: `docs/KE-HOACH-QUAN-TRI-2.md`. Kiểm: `npm test`, `thu-admin`, `thu-bao-loi`, `thu-offline`, `thu-tai-tho`, `test-khoa-dev`.
- **Máy chủ 24/12, đã lên**: khóa phần online thì người đang ngồi bàn Card bị mời ra ngay, nối lại giữa ván cũng bị chặn (trước đó họ vẫn chơi tiếp). Kiểm `node test-khoa-dev.mjs` trong `server/` (tự bật wrangler cổng 8791) 11/11, bàn thật trên web 15/15.
- **Hình thật cho Slice (Codex vẽ 24/12), đã lên web `lpz-v390`** (34 tệp trên web khớp, đã chơi thử một ván trên trang thật; chưa thử điện thoại thật): logo, nền đá, 12 biểu tượng phép, ảnh thẻ, biểu tượng tròn. Bản gốc `nguon/codex-slice-20261223/`, nén lại bằng `python tools/ghep-anh-slice.py` (đừng chạy `tools/lam-anh-slice.js`, nó ghi đè bằng hình tạm). `nen-cho.png` không dùng vì đè lên quả 3D ở màn chờ. Kiểm: `xem-slice`, `xem-slice-man` ba cỡ máy, tai thỏ, audit.
- **Trang quản trị đợt 2, đã lên web `lpz-v392` 24/12** (31 tệp trên web khớp): trả lời góp ý (người gửi thấy ở sảnh 2D và 3D, kèm 0–500 Vàng), hẹn giờ thông báo và giờ tự mở game, quà nhiều người (xem trước, mỗi đợt một phần), bảng rank Card theo tuần. Góp ý cũ không kèm mã bạn nên không trả lời được.
- **Trang quản trị đợt 3 và giao diện mới, đã lên web `lpz-v393` 24/12** (19 tệp trên web khớp, mở trang thật có số liệu): Vàng và Chip theo ngày, ai tăng nhanh, phút chơi từng chế độ (mục Game), bàn Card online (Tổng quan), tải CSV (Cài đặt). Số liệu chỉ có từ lúc lên web. Giao diện sắp lại: thanh mục có icon, số đầu trang bấm được, Tổng quan có ai đang chơi gì và việc làm nhanh, xếp danh sách theo Vàng/Chip/thời gian, chạm game ra từng chế độ, nút Back lùi từng bước.
- **Sổ người chơi lẫn khách của bài thử**: lúc 10:08 24/12 có 22 người, 21 là "Khách" cấp 1, giờ vào trùng lúc chạy bài thử. `kit/friends-live.js` gọi máy chủ thật cả khi trang ở 127.0.0.1. Đã sửa và lên web `lpz-v394` (chốt ở `kit/bao-loi.js`, kiểm `node tools/thu-chan.js`); 21 khách cũ còn trong sổ.

## Dời từ TRANG-THAI.md ngày 24/12/2026 (lpz-v388, lpz-v389, trang quản trị)

- **Lên web 24/12 cùng `lpz-v389`**: icon chung có màu (tim, sao, bánh răng ở `kit/icons.js`) và bốn bộ icon trong Shop (Ruby 0, Ngọc bích 110, Thạch anh 120, Pha lê đêm 280). Chưa thử điện thoại thật. Chi tiết: mục 6b `docs/KE-HOACH-SHOP.md`.
- **Lên web 24/12 (`cb93be9`, máy chủ `af5950ea`, Sếp duyệt "Đưa lên ngay"; 50 tệp trên web khớp): trang quản trị** `quan-tri/` (ai online, từng người, từng game, góp ý; tặng Vàng, đổi tên, khóa phần online, thông báo, tạm đóng game). Thiết kế: `docs/superpowers/specs/2026-12-24-quan-tri-design.md`.
  - Đã đặt bí mật `ADMIN_SUBS` theo mã tài khoản Sếp gửi 24/12 (thêm người: đặt lại cả danh sách, cách nhau dấu phẩy). Chờ Sếp xác nhận vào được https://luma-plaza.github.io/quan-tri/index.html. Máy chủ đã qua migration `v6` (lớp `SoChung`): đừng lùi về bản trước nó.
  - Kiểm: đủ các bài trong `npm test`, `thu-admin` (máy chủ thật chạy trên máy), `thu-offline`, `thu-tai-tho` quantri. Chưa thử đăng nhập Google thật, chưa thử khóa người đang ngồi bàn Card online, chưa thử điện thoại thật.
- **Mục tiêu đang theo**: nghe Sếp chơi thử rồi chỉnh. Mục tiêu lớn: `docs/KE-HOACH-AAA.md`.

## Quyết định vẫn hiệu lực, dời từ TRANG-THAI.md ngày 24/12/2026

- 22/12: từ ván Card 151 trong ngày, thắng thua đều không tính điểm rank. Mức chặn 1.000 Vàng/ngày giữ nguyên.
- 22/12: bàn Card online: nhắn riêng chỉ với bạn bè, người lạ thì không; chạm người khác phải thấy Chip, Vàng của họ và có nút kết bạn.

## Dời từ TRANG-THAI.md ngày 24/12/2026 (lpz-v388, v389, Reef ba đợt, Bể Cảnh Đợt 1)

- **Lên web 24/12, `lpz-v388`** (`8b8b3ed`, Card `lp-v180`; máy chủ giữ nguyên; Sếp duyệt "gộp cùng phiên kia, đưa hết lên web"; 49 tệp trên web khớp): gộp ở nhánh `vua-ran-2`. Chưa thử điện thoại thật.
  - **Vua Rạn nâng cấp bốn đợt**: cửa vào Reef thành một vùng biển liền; cá lớn dần thấy rõ, cú cắn, phim ngắn hóa Vua và hạ Chúa vực; bốn tầng biển có vách, đáy, rong trên đá; Ngôi 2, Ngôi 3 có danh hiệu và kỷ lục riêng, 2 thành tựu (30 Vàng). Thiết kế và số đo: `docs/superpowers/specs/2026-12-24-vua-ran-2-design.md`.
  - **LUMA SLICE vòng 2**: quả bay theo đội hình, loạt lớn cuối đợt, bốn trùm khác nết và tiếng riêng, nửa quả lật thật, màn chờ có logo, màn kết quả hiện bộ phép: `docs/KE-HOACH-SLICE-2.md`. Độ khó mới cân bằng máy; tay giỏi kiếm khoảng 0,8 Vàng/phút (trước 0,6), cân lại sau khi nghe Sếp.
  - Kiểm bản gộp: đủ `npm test`, `thu-offline`, `thu-back` (fish-cua, fish-vua, fish-ran, slice, slice-3d), `thu-xem` vua và slice, `thu-tai-tho` hai kiểu, `dem-nut-vang` 360, `xem-vua ngoi`, `xem-slice`, `xem-reef cua`: đạt.
- **Lên web 24/12 cùng `lpz-v389`, `lp-v181`**: cấp Plaza lên đều từ cả bảy game và mọi chế độ (trước chỉ ván Card và điểm danh), tính cả những gì đã chơi trước đây; sang tháng mới không còn tụt cấp. Bảng điểm: `docs/KINH-TE-VANG.md` mục "Cấp Plaza". Bonbon lưu thêm `choi`. Kiểm: đủ `npm test`, `thu-offline`, `thu-bonbon` (hai mục hỏng khi máy bận, chạy riêng đạt), soi sảnh 360, 390, 412. Chưa thử điện thoại thật.
- **Các bản `lpz-v383` đến `lpz-v387` (23/12)**: chi tiết ở đầu `docs/LICH-SU-TRANG-THAI.md`.
- **Đã lên web 23/12, `lpz-v372` đến `lpz-v381`** (LUMA SLICE, LUMA ROE, Card vòng 3, Bảng điểm, Đường lui, Giữ Rạn, xem bạn 2, đĩa nhạc, Shop): chi tiết ở đầu `docs/LICH-SU-TRANG-THAI.md`. Hình Slice là bản tạm, chờ Codex (`docs/YEU-CAU-CODEX-SLICE.md`).
- **Chờ Sếp**:
  - Chơi thử trên điện thoại https://luma-plaza.github.io (góc dưới sảnh phải ghi `lpz-v389`): Sảnh 3D có mượt không, chữ LUMA PLAZA vừa mắt chưa, có chỗ nào Back về sai không; rồi Reef (cửa vào mới, Vua Rạn ba ngôi, Giữ Rạn), Slice (loạt cuối đợt có đã tay, gai có oan, trùm nào chán, tiếng nào chói), Swim, Card (khay tố, all-in, Tip online), Bonbon (màn 41 trở đi, các chế độ mới, khay `k3-03`, `k3-06`), nhãn dán khi nhắn tin.
  - Gửi FPS và tên máy: https://luma-plaza.github.io/swim/index.html?do=1, https://luma-plaza.github.io/sanh3d/index.html?fps (đeo bộ nội thất mới, nuôi cả vẹt lẫn mèo), https://luma-plaza.github.io/bonbon/index.html?fps=1
  - Reef: quầng vàng vừa mắt chưa (`?gio=21` xem đêm). iPhone không rung: chờ làm app iOS hay không.
  - Cho xóa hay không: 4 tệp Swim cũ (1,5 MB) `swim/audio/bgm-swim.m4a`, `swim/models/swim.glb`, `swim/img/bg-menu.webp`, `swim/img/menu-hero.webp`; bản nháp `docs/KE-HOACH-CARD-2.nhap-22-12.md`.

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

## Dời từ TRANG-THAI.md ngày 24/12/2026 (lpz-v383 đến lpz-v387)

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

## 23/12/2026: `lpz-v372` đến `lpz-v381` (dời từ TRANG-THAI)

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
- **Lên web và máy chủ 23/12, `lpz-v380`: LUMA ROE** (game con thứ 6, bắn trứng cá; nhánh `roe`, Card `lp-v173`; Sếp duyệt "Đưa lên luôn"). Trên trang thật: vào ván, bắn được, Sảnh 3D có tổ trứng, kho ngoại tuyến lưu đủ 325 tệp.
  - 4 chế độ: Vô tận, Giải đố 30 màn, Thử thách ngày, Đấu bot 3 mức; 8 kỹ năng theo cá Reef (chỉ Vô tận). Đường vào Sảnh 3D: tổ san hô trước bàn bài (Vòng quay, Cúp, Cài đặt lùi về phía trước). Thiết kế: `docs/superpowers/specs/2026-12-23-luma-roe-design.md`.
  - Nhiệm vụ ngày vẫn 5 việc, 6 game thay nhau nghỉ; sửa lỗi cũ việc ngày của Bonbon và Card không xoay hết.
  - Lệnh: `node roe/selftest.js`, `node roe/tools/mo-phong.js` (cân bằng), `node tools/xem-roe.js <ảnh> [cảnh] [cỡ] [vi|en]`. Đổi luật bắn thì sinh lại màn bằng `node roe/tools/tao-man.js`. Đóng gói hình: `roe/tools/dua_vao_game.py`.
  - Đã qua trên bản gộp: `npm test`, `thu-back` 50 mục, `thu-offline` từ bản web, `thu-xem roe`, `thu-nhan-giu`, `thu-bang-diem` 390 en, `dem-nut-vang` 390, `xem-roe` ba cỡ. Chưa thử điện thoại thật; nhạc do máy soạn, chưa ai nghe duyệt.
  - **Nhánh `slice` trùng 3 chỗ, phải gộp `origin/master` trước khi lên**: máy chủ chưa có phần ROE (deploy thẳng là hỏng điểm ROE), trùng số `lpz-v380`, và chỗ đứng trong Sảnh 3D đè lên tổ trứng. Đã báo phiên SLICE.
- **Đang dở**: phiên khác làm chia sẻ link (`kit/ngoai.js`, `img/chia-se.jpg`), sửa chưa commit ở thư mục chính.
- **Lên web và máy chủ 23/12, `lpz-v374`** (Card `lp-v167`): Shop Plaza: giá trọn bộ giảm 20% trên giá mua lẻ của ngày đó (`bundlePrice(s, id, day)`; Vườn đêm 339, Cung điện 2.040 trong thời gian giá ra mắt); hàng mới gắn nhãn "Mới", -20% chỉ ở món giảm giá tuần; quà chào mừng lên đầu tab Nổi bật; nhãn không đè ảnh nội thất và thú nuôi. Kiểm: đủ `npm test`, `thu-shop` hai phần, `thu-back` poker-shop, `thu-offline`, `dem-nut-vang` shopplaza, audit-ui ba cỡ: đạt; đã mở lại Shop trên trang thật, chưa mua thử bằng tài khoản thật.

## Dời từ TRANG-THAI 23/12/2026 (v361 đến v369)

- **`lpz-v370`**:
  - **Kho ngoại tuyến** (phiên Bonbon): lên bản mới thì kho cũ được dọn sạch, không sót kho rỗng.
  - **Cửa vào Reef**: mở game ra màn chia đôi, nửa trên Nuôi cá, nửa dưới Giữ Rạn (`#cua` trong `fish/index.html`, `moCua`/`vaoBe`/`veCua` ở `fish.js`). Back trong bể hoặc ở chọn màn Giữ Rạn thì về cửa, Back ở cửa về sảnh. `?vao=be` vào thẳng bể (bài thử dùng). Ảnh cá `fish/sprites/cua/`.
  - **Nhãn bể**: số đỏ báo cá đói, icon đơn giao được, icon Vàng khi có cá bán được.
  - Kiểm: `node tools/xem-reef.js <ảnh> cua|bao 360|390|412 [en|trong]`, `thu-back` fish, fish-cua, fish-ran, `thu-xem` fish và ran. `thu-nhan-giu` đang hỏng ở phần Bonbon (bài thử chưa theo màn chọn chế độ mới của Bonbon), không liên quan Reef.
- **Lệnh và ghi chú đầy đủ trước khi rút gọn**:
- **Lệnh** (từ gốc dự án): web thử cổng 8741; `cd server; npx wrangler dev --port 8787`, mở `poker/index.html?srv=dev`. `npm test`. `node tools/xem-swim.js <thư-mục-ảnh> man` (hoặc `dua`, `menu`; `CHE=xa,man` với `nhipdua` để đo khung hình). `node tools/mo-phong-man.js 60 0/6` cân màn. `node tools/thu-card-online.js <thư-mục-ảnh>`. `PHAN=1 node tools/thu-shop.js <thư-mục-ảnh>` và `PHAN=2`. `node tools/thu-chat.js <thư-mục-ảnh> 360x640` (cần wrangler dev). `node tools/xem-reef.js <thư-mục-ảnh> cau`. `node tools/thu-dau.js <thư-mục-ảnh> [390x844] [lệch-cổng] [vi|en]` (tự bật máy chủ thử). Lên bản: `python tools/bump.py --build --poker <tệp…>` rồi `node tools/kiem-tham-chieu.js`; deploy máy chủ trước, đẩy web sau, **xin Sếp từng lần**.
  7. `tools/thu-card-online.js` chạy 1 đến 3 phút: thua all-in có khi còn dư chip, phải hai ván mới hết. Đừng hạ mốc chờ rồi tưởng game hỏng.
  12. `thu-xem`: chạy riêng từng mục Bonbon, mục sau sẽ nối ván dở của mục trước.
  - Hai bài nhạc sảnh mới (dự kiến 280 Vàng mỗi bài): cần Sếp làm bằng Suno, có tệp thì gắn vào `ITEMS` ở `poker/core/economy.js`.
  - Chơi thử trên điện thoại: Reef Giữ Rạn (bắn có dễ trúng không, máy có mượt không, độ khó), Swim (Hành trình, cá mập, Săn ngọc, Đua cá), Card (khay tố, thẻ kết ván, all-in, Tip online), Bonbon (màn 41 trở đi, Giờ vàng 60 giây có gấp quá không, Hầm có cuốn không, Đấu đầu bếp, Khay câu đố; khay 3 có quá khó không: `k3-03`, `k3-06`), nhãn dán khi nhắn tin.
- **Dễ vấp**:
  3. Nút trong `.panel` bị `kit/aaa.css` tô vàng; đừng dùng `data-fr`, `data-sk` cho việc khác vì `kit/look.css` xóa nền.
  6. Giới hạn đã biết: hồ sơ bạn bè không gắn Google nên người sửa máy vẫn khoe được đồ chưa mua; đồ mua trước 22/12 không có trong sổ máy chủ.
  9. `game.css` có nhiều `@keyframes` trùng tên, cái sau đè cái trước (`tipIn` từng làm thẻ người chơi lệch trái): đặt tên riêng.
  10. Nút mang id `lSet` bị `poker/game/skin.js` xóa ruột: đừng dùng lại id đó. Nút vẽ lại đúng lúc đang chạm thì mất cú chạm: chỉ thay `innerHTML` khi nội dung đổi.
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

<!-- Mục mới nối vào ĐẦU tệp. -->

## Đợt `lpz-v361` (23/12, dời từ TRANG-THAI)

- **Đã lên web và máy chủ 23/12** (`lpz-v361`):
  - **Swim đợt 2, 3**: Hành trình 30 màn (5 vùng, 3 sao mỗi màn, cá mập rượt ở màn 6, 12, 18, 24, 30), Săn ngọc 60 giây, ba bảng bạn bè mới (`nr`, `sn`, `sh`), nhiệm vụ, xem bạn chơi. Luật `swim/core/man.js`, hình `swim/game/man.js`, số đo ở `docs/KE-HOACH-SWIM-4.md`.
  - **Card**: Tip người chia bài ở bàn online (người còn trong ván thì ván xong mới trừ), cỡ chữ về thang chung `--t1` đến `--t6`, sửa nút nhỏ, nút đè nhau, Tip bị sót khi chuyển bàn offline lên online.
  - **Shop đợt 2, 3**: nội thất Đêm lam 720, Hoàng kim 1.800, vẹt 320, mèo 650 Vàng (`sanh3d/thu.js`); nhãn dán 110 và 280, bong bóng chat 40, 110, 120 (`img/stk/`, vẽ bằng `tools/ve-nhan-dan.js`).
  - **Reef**: cá bơi vòng sau cầu, thấy qua lòng vòm (`quaCau` trong `fish/game/scene.js`). **Bạn bè**: nút xem hết ô nền, thông báo bạn online không chồng lên bảng đang mở.
  - Đã kiểm: đủ các bài trong `npm test`, `thu-card-online`, `thu-shop`, `thu-chat`, `thu-xem`, `thu-back`, `thu-offline`, `dem-nut-vang` ở 360.
  - Chưa thử: điện thoại thật, đăng nhập Google thật.

## Trạng thái lúc `lpz-v360` (23/12, sáng)

- **Card vòng 2 (đợt 0 đến 6)** đã gộp vào `master` và lên web cùng máy chủ 23/12 (`docs/KE-HOACH-CARD-2.md`). `docs/KE-HOACH-CARD-2.nhap-22-12.md` là bản nháp cũ chưa theo dõi, Sếp không cần thì xóa.
- **Mục tiêu đang theo**: nghe Sếp chơi thử bản `lpz-v360` rồi chỉnh. Mục tiêu lớn: `docs/KE-HOACH-AAA.md`. Sếp muốn phiên Opus điều hành, việc model nhỏ làm tốt thì giao phiên phụ Sonnet. 23/12 Sếp bảo "còn việc hay kế hoạch gì làm hết đi".
- **Đã lên web và máy chủ 23/12** (`lpz-v360`, `lp-v154`):
  - **Bonbon, Tiệm đông khách**: luật `bonbon/core/tiem.js`, cân bằng `tools/mo-phong-tiem.js` (ván 4–5 phút; mới, vừa, giỏi thường được khoảng 9, 12, 14 khách). Kỷ lục tuần ở bảng điểm bạn bè (khóa `ht`, `hw`).
  - **Bonbon, Khay câu đố**: luật `cau-do.js`, 60 câu sinh bằng `tools/tao-cau-do.js` (đừng sửa tay `cau-do-data.js`), giải 8 câu mở khay kế, mỗi câu 1 Vàng một lần. Cả hai mở sau màn 5, xem bạn chơi được. Kế hoạch: `docs/KE-HOACH-BONBON-3.md`.
  - **Shop đợt 2, làm thử**: nội thất Ngọc lục 320 Vàng cho Sảnh 3D.
  - **Swim đợt 1**: Đua cá, Nước rút (`docs/KE-HOACH-SWIM-4.md`).
  - Từ bản `lpz-v357`: Shop đợt 1 đủ hình thật, thẻ người chơi ở bàn Card online, sửa mất lá bài ván đầu, mốc sao Bonbon dễ hơn, người máy giữ ngôn ngữ. Ngày lên kệ `ra: '2026-12-23'` trong `poker/core/economy.js`: lên muộn hơn thì đổi.
  - Chưa thử: điện thoại thật, đăng nhập Google thật.
- **Đang dở (23/12, chưa lên web)**: trên `master` đã có Swim đợt 2, 3 (Hành trình 30 màn, Săn ngọc; cần deploy máy chủ vì khóa `nr`, `sn`, `sh`), Tip dealer ở bàn online, nội thất Đêm lam, Hoàng kim, vẹt, mèo, cá Reef bơi sau cầu. Còn chờ gộp hai nhánh phiên phụ: `claude/card-no-cu-e7b23b` (gom cỡ chữ Card) và `claude/noi-that-76b1fe` (nhãn dán, bong bóng chat, vẽ lại mèo). Gộp xong: `bump`, chạy đủ bài kiểm, rồi xin Sếp deploy và đẩy web. Món nợ khựng khi vào Card: đo lại thì chỉ còn lúc màn đang che, coi như xong. Hai bài nhạc sảnh mới cần Sếp làm bằng Suno.
- **Chờ Sếp**:
  - Chơi thử Card mới trên điện thoại: khay tố, thẻ kết ván, cảnh all-in, mặt bàn.
  - Chơi thử hai chế độ Bonbon và Swim đợt 1 trên điện thoại: có vui không, khay 3 có quá khó không (`k3-03`, `k3-06`).
  - Đo Sảnh 3D trên điện thoại (`sanh3d/index.html?fps`) với bộ Ngọc lục; đạt mới làm Đêm lam, Hoàng kim, vẹt, mèo. Shop đợt 3 chỉ làm nếu người chơi nhắn tin nhiều. Swim đợt 2, 3 quyết sau khi chơi đợt 1.
  - Reef: quầng vàng vừa mắt chưa (`?gio=21` xem đêm). iPhone không rung: chờ làm app iOS hay không.
  - Gửi FPS và tên máy: https://luma-plaza.github.io/swim/index.html?do=1, https://luma-plaza.github.io/sanh3d/index.html?fps, https://luma-plaza.github.io/bonbon/index.html?fps=1
  - Cho xóa hay không 4 tệp Swim cũ (1,5 MB): `swim/audio/bgm-swim.m4a`, `swim/models/swim.glb`, `swim/img/bg-menu.webp`, `swim/img/menu-hero.webp`.
- **Việc tiếp theo**:
  1. Sửa theo những gì Sếp thấy khi chơi thử trên điện thoại.
  2. Swim, nhìn lại khi chơi thật: chữ "VƯỢT!" có mờ quá không, chấm đối thủ trên thanh đua có dễ thấy không.
  3. 28/12/2026 mùa rank đầu bắt đầu; 4/1/2027 xem lần chốt bảng và trả thưởng đầu tiên.
- **Lệnh** (từ gốc dự án): web thử cổng 8741; `cd server; npx wrangler dev --port 8787`, mở `poker/index.html?srv=dev`. `npm test`. `LECH=300 node tools/thu-bonbon.js <thư-mục-ảnh hoặc ""> tiem,caudo,anh-tiem,anh-cd`. `node tools/thu-xem.js <thư-mục-ảnh> tiem` (hoặc `caudo`). `PHAN=1 node tools/thu-shop.js <thư-mục-ảnh>` và `PHAN=2`. `CHI=shopplaza LECH=300 node tools/dem-nut-vang.js <thư-mục-ảnh-có-sẵn> [360]`. Đẩy web và deploy phải **xin Sếp từng lần**.

## Bonbon: đường về, bản đồ, đúng sảnh (22/12, `lpz-v356`, `59cd9b7`, `996a4d6`)

- Trong ván, nút góc trái là "‹ Bản đồ" (`#btnMap`, `raBanDo` trong `bonbon/game/bonbon.js`); bản đồ có "‹ Plaza", số Vàng và một nút vàng Chơi tiếp / Chơi màn N. Chạm màn đang chơi dở là chơi tiếp. Bảng thắng báo số điểm còn thiếu tới sao kế khi đã đạt 65% mốc đó. Ngón thứ hai chạm nhầm không cướp cú vuốt.
- Về nhầm 2D: sảnh 3D kẹt thì tự sang 2D và `lpSanh=2d` bị nhớ cả phiên. Giờ `index.html` chỉ ghi khi người chơi tự chọn; tự chuyển tạm dùng `?lobby=2d&tam=1`.
- "Cài app" mở từ trong game từng rơi về sảnh, đã sửa ở `kit/back.js`.
- Bài thử thêm trong `tools/thu-back.js`: `ve-3d-sau-tam`, `ve-2d-tu-chon`, `bonbon-3d`, `cai-app`, `bonbon-hai-ngon`. Chưa thử điện thoại thật.

## Thẻ người chơi bàn online, chi tiết (22/12 23:59)

- **Thẻ người chơi ở bàn online: mã xong, CHƯA commit, CHƯA lên web, CHƯA deploy** (cần cả máy chủ và web).
  - Tên thật thay chữ "Bạn" (tên đặt, rồi tên Google, rồi "Khách 1234"); chạm ai ra Chip và Vàng của người đó; nút Kết bạn, Đồng ý kết bạn; Nhắn riêng chỉ khi đã là bạn; dòng đầu bàn gọn hai dòng.
  - Mã: `poker/game/nguoi-ban.js` (mới), `tenGui()` trong `poker/game/app.js`, `NG.wallet` trong `poker/core/nguoi.js`; máy chủ `setMe/who/xin/tenKhach` (`room.js`), `theNguoi` (`table-do.js`), `tuBan` (`friends.js`).
  - Đạt: các phần `npm test`, i18n 3028/3028, `test-rank-dev`, `thu-rank`, `thu-back poker`, `thu-offline`, `node tools/thu-nguoi-ban.js <thư-mục-ảnh>` (hai Chrome, một người máy, máy chủ riêng). `thu-xem poker` hỏng 4 mục lần đầu, chạy lại đạt, chưa rõ vì sao. `CHI=card dem-nut-vang` hỏng hai màn `card-mon` khi chạy chung, chạy riêng không báo lỗi; bản đã commit cũng hỏng ngẫu nhiên kiểu này ở màn khác.
  - Chưa thử: điện thoại thật, Google thật. Số ví do máy từng người gửi, máy chủ chưa đối chiếu. Người máy cũng có ví và nút Kết bạn, lời mời đứng ở "Đã gửi".

## Quyết định cũ VẪN CÒN HIỆU LỰC, dời từ `TRANG-THAI.md` 22/12 23:59

- 22/12: nút Back của điện thoại là Back trong game; ở sảnh bấm hai lần là thoát.
- 22/12: Swim mặc định dùng cá bậc thấp nhất (Cá Bảy Màu). Tạm bỏ gọi thoại, kể cả nút Messenger/Zalo, tới khi Sếp có hướng mới; chat bàn Poker lưu 60 tin.
- 22/12: Shop Card kiểu gacha sang, 5 tầng hiếm, chỉ bán món hiện thật ở bàn; Tip dealer 1/2/3 BB.
- 22/12: Bonbon 40 màn, trần 35 Vàng/ngày, có Nước cứu (miễn phí, một lần mỗi màn, dùng được cả khi hết lượt), lối vào là đèn chùm trên cổng BƠI; ảnh do Codex vẽ.
- 21/12: Vàng Blocks và Swim trần 35/ngày; 1 Vàng = 3000 chip một chiều. Sảnh 3D mặc định, phòng `7.8m`, 9 khu, bỏ `#dock`; Poker tên **LUMA CARD**; chỉ bật toàn màn hình thủ công; giữ kiểu thẻ phòng cũ và ảnh nền gốc ở sảnh Poker.

## Bản đầy đủ của phần Hiện tại, trước lần viết gọn 22/12 23:45: (cập nhật 22/12/2026, bởi Claude; web đang chạy `lpz-v356`, Card `lp-v151`; máy chủ `d2608539`, bản liền trước `fada6222`)

- **Mục tiêu đang theo**: `docs/KE-HOACH-AAA.md`. Hệ 20 rank của LUMA CARD (`docs/KE-HOACH-RANK.md`) đã lên web; thứ Hai 28/12/2026 (`SEASON0` trong `poker/core/rank.js`) mùa đầu bắt đầu, tuần này là chạy thử, không thưởng.
- **Vừa xong, đã lên web 22/12** (chi tiết: đầu `docs/LICH-SU-TRANG-THAI.md`):
  - Bàn Card (`dab431d`, `lpz-v355`): khung avatar nằm dưới lá bài, nhãn BET đủ nền, nhãn dài không chui dưới 5 lá chung, số "+thắng" không đè tên (`kit/aaa.css`); chữ thắng tự thu nhỏ hoặc xuống dòng (`FX.stamp`, `poker/game/fx.js`). Chơi ván thật trên Chrome ẩn ở 3 cỡ máy, `audit-ui`, mọi phần của `npm test` đạt; bản thật khớp commit.
  - Nhấn giữ 5 nút bật/tắt trong Cài đặt hiện chú thích (`kit/hold-tip.js`, bài `tools/thu-nhan-giu.js`).
  - Bonbon: đường về, bản đồ màn, về đúng sảnh 2D/3D (`59cd9b7`, `996a4d6`, `lpz-v356`).
  - Shop Plaza và khung theo rank (`cd01879`); hồ sơ, 64 thành tựu, nhiệm vụ, cân Vàng (`docs/KINH-TE-VANG.md`); hệ Rank (`4806a5c`); Reef quầng vàng.
  - Tất cả chưa thử trên điện thoại thật và tài khoản Google thật.
- **Đang dở**:
  - **Lỗi mất lá bài ở ván đầu (chưa sửa, chờ Sếp)**: vào bàn khi hình trang trí chưa tải xong thì cuối `G.init` (`poker/game/app.js`, dòng `reskin(); if (G.T) { buildTable(); paintAll(); }`) dựng lại bàn, xóa `#cards` và chip cược; tới lượt mình mà không thấy bài. Gặp 1 trong 6 lần thử trên web thật. Hướng sửa: ở đó chỉ gọi `drawTable(); buildTableBacks(); reskin()`, không `buildTable()`. Kiểm: làm chậm tải hình, vào bàn ngay, tới lượt mình phải có 2 lá `#cards .card[data-seat="0"]`.
  - **Shop Plaza đợt 1 (`docs/KE-HOACH-SHOP.md`, Sếp duyệt): viết xong, CHƯA commit, CHƯA lên web**, là phần lớn các tệp đang sửa trong `git status` (`plaza/`, `kit/deo.js`, `kit/sound.js`, `poker/`, `server/`). Chờ hình 12 thẻ tên, 6 ảnh theo `docs/YEU-CAU-CODEX-SHOP.md`: món chờ mang cờ `cho:1` trong `poker/core/economy.js`; có hình thì đổi ra `img/card-*.webp`, `img/av-s*.webp`, bỏ cờ, đặt `ra`. Kiểm: `node tools/thu-shop.js` (PHAN=1|2), `CHI=shopplaza node tools/dem-nut-vang.js`. Khi lên: tăng phiên bản, máy chủ trước, web sau. Giới hạn: người biết sửa máy vẫn gửi được mã đồ chưa mua; đồ mua trước 22/12 không có trong sổ `w.own`.
  - **Phiên khác đang làm chung cây**: thẻ người chơi ở bàn (`poker/game/nguoi-ban.js`, `tools/thu-nguoi-ban.js`), tên "Khách 1234", dòng "mã bàn / Blind" của bàn online xếp lại hai hàng (`poker/game/online.js`). Chưa commit; tách phần khi commit.
  - `server/src/index.js` bỏ mất `ng` khi chuyển bàn lên online, nên người máy có thể đổi ngôn ngữ và độ nói.
- **Chờ Sếp**:
  - Sửa lỗi mất lá bài rồi lên web luôn, hay chỉ sửa trên máy.
  - Duyệt `docs/KE-HOACH-SWIM-4.md` (Swim thêm 4 chế độ).
  - Reef: quầng vàng vừa mắt chưa (`?gio=21` xem đêm). iPhone không rung vì Safari không có lệnh rung; em khuyên chờ app iOS.
  - Thử điện thoại, gửi FPS và tên máy: https://luma-plaza.github.io/swim/index.html?do=1, https://luma-plaza.github.io/sanh3d/index.html?fps, https://luma-plaza.github.io/fish/index.html, https://luma-plaza.github.io/bonbon/index.html?fps=1; bàn Card, rank, nhạc, nhắn tin bạn thật, chế độ máy bay.
  - Cho xóa hay không 4 tệp Swim cũ (1,5 MB): `swim/audio/bgm-swim.m4a`, `swim/models/swim.glb`, `swim/img/bg-menu.webp`, `swim/img/menu-hero.webp`.
- **Việc tiếp theo**: 1. Lỗi mất lá bài. 2. Xong và đưa Shop Plaza đợt 1 lên. 3. Thứ Hai 4/1/2027 xem lần chốt bảng rank và trả thưởng đầu tiên có đúng không. 4. Sửa theo số đo điện thoại, rồi đợt kế trong `docs/KE-HOACH-AAA.md`.
- **Nợ cũ**: máy chủ thật còn tài khoản thử "Thu A", "Thu B"; Tip ở bàn online; gom cỡ chữ Card; cá Reef chưa chui qua lòng cầu; vào hoặc rời Card lần đầu khựng 0,1–0,2 giây.
- **Lệnh** (từ gốc dự án): web thử cổng 8741; `cd server; npx wrangler dev --port 8787` rồi mở `poker/index.html?srv=dev`; `npm test`; `node tools/thu-rank.js <thư-mục-ảnh>`; `CHI=card-rank node tools/dem-nut-vang.js <thư-mục-ảnh> [360]`; `node tools/{thu-back,thu-offline}.js`; `python tools/bump.py <tệp…> --build --poker` rồi `node tools/kiem-tham-chieu.js`. Đẩy web và `npx wrangler deploy` phải **xin Sếp từng lần**.
- **Đừng vấp**:
  1. Nhiều phiên chung cây: chỉ `git add` tệp của mình, `git fetch` trước khi đẩy. Lên web riêng một việc: `git worktree add` từ `master`, áp phần của mình, `bump.py`, kiểm, đẩy; rồi `bump.py` lại ở cây chính. `bump.py` có thể hỏng giữa chừng khi tệp đang bị khóa: chạy `kiem-tham-chieu.js` và sửa trang còn số cũ, đừng chạy lại (sẽ tăng thêm một số).
  2. Bài thử trình duyệt chạy lần lượt (trùng cổng thì hỏng giả); `thu-chat` chạy riêng; `test-room.mjs` đôi lúc hỏng ngẫu nhiên. `dem-nut-vang` báo "ĐÈ NHAU" giữa bảng nổi và thẻ phòng phía sau là bình thường.
  3. Nút trong `.panel` dùng `data-a` bị mất nền vàng. Nhãn hành động ở ghế mang lớp theo tên lệnh (`.bub.bet`), dễ trùng lớp khác.
  4. Quay lại máy chủ cũ: bản trước `4159a80d` làm mất tin nhắn, bản trước `18541225` làm hỏng nút xóa hồ sơ.
  5. Trang mới cần `<meta name="color-scheme" content="dark">`; vùng kéo cần `touch-action:none`; chuyển trang gọi `LumaScene.go`; lớp mới khai với `kit/back.js`. Đổi dữ liệu lưu thì sửa `privacy.html`. Không sửa `poker/game/skin.js`.
  6. Đừng sửa tay `bonbon/core/levels.js`, `fish/game/ca-hinh.js`. Tệp Swim mới phải vào importmap và `CORE` của `sw.js`. Câu ghép số cần mẫu dịch `{0}`.
  7. GitHub Pages báo 503: `gh run rerun <mã> --failed`.
- **Đọc thêm khi cần**: `docs/KE-HOACH-RANK.md`, `docs/LICH-SU-TRANG-THAI.md`.

## Phần Hiện tại trước bàn giao cuối ngày 22/12 (cập nhật 22/12/2026, bởi Claude; web đang chạy `lpz-v353`, Card `lp-v148`: hệ Rank (`4806a5c`) ĐÃ LÊN WEB, kèm sửa nút Chip/Vàng sảnh 3D cao 44 và danh sách phòng Card dừng trên thanh nút dưới; máy chủ bản `fada6222`, bản liền trước `d9259a50`)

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
- **Bàn Card, đã lên web 22/12** (`dab431d`, `lpz-v355`, `lp-v150`): khung avatar nằm dưới lá bài, nhãn BET đủ nền, nhãn dài không chui dưới 5 lá chung, số "+thắng" không đè tên (`kit/aaa.css`); dòng chữ thắng tự thu nhỏ hoặc xuống dòng (`FX.stamp` trong `poker/game/fx.js`). Đạt ở 3 cỡ máy, chưa thử điện thoại thật. 11 tệp trên web khớp commit.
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
- **Shop Plaza đợt 1 (`docs/KE-HOACH-SHOP.md`, Sếp duyệt 22/12): viết xong, CHƯA commit, CHƯA lên web.**
  - Có: hồ sơ mặc thử ở đầu bảng, 7 mục (nổi bật, khung, thẻ tên, ảnh, danh hiệu, nhạc sảnh, trọn bộ), giảm 20% hai món mỗi tuần, món muốn có, quà đầu, danh hiệu và thẻ mở bằng thành tựu, khung/thẻ/danh hiệu hiện cho người khác (bạn bè, chat, bàn Card). Máy chủ có sổ đồ đã mua (`w.own`) nên không trừ Vàng hai lần.
  - **Chờ hình**: 12 thẻ tên, 6 ảnh theo `docs/YEU-CAU-CODEX-SHOP.md`. Các món này mang cờ `cho:1` trong `poker/core/economy.js` nên đang ẩn. Có hình thì đổi ra `img/card-*.webp`, `img/av-s*.webp`, bỏ cờ, đặt `ra`.
  - Kiểm: `node tools/thu-shop.js` (PHAN=1|2 chạy song song), `CHI=shopplaza node tools/dem-nut-vang.js`, từng phần của `npm test`, `thu-back`, `thu-nhan-giu` đạt. `i18n` còn thiếu câu "Khách {0}{1}" ở `server/src/room.js`, thuộc việc của phiên khác.
  - Khi đưa lên: chưa tăng phiên bản (`python tools/bump.py … --build --poker`, `kit/sound.js`, `kit/deo.js`, `plaza/*` , `poker/*`); máy chủ trước, web sau. Phiên khác đang sửa chung `poker/game/{app,nem,online,fx}.js`, `server/src/room.js`, `kit/back.js`, `bonbon/`: tách phần khi commit.
  - Giới hạn: hồ sơ bạn bè không gắn tài khoản Google, người biết sửa máy vẫn gửi được mã đồ chưa mua. Đồ mua trước 22/12 không có trong sổ.
- **BONBON: đường về và bản đồ màn, đã lên web** (22/12, `lpz-v356`, `lp-v151`). Trong ván, nút góc trái là "‹ Bản đồ" (`#btnMap`), bản đồ mới có "‹ Plaza"; bản đồ có số Vàng và một nút vàng Chơi tiếp / Chơi màn N; chạm màn đang chơi dở là chơi tiếp; bảng thắng báo còn bao nhiêu điểm tới sao kế khi đã gần; ngón thứ hai chạm nhầm không cướp cú vuốt.
  - Về đúng sảnh: `lpSanh=2d` chỉ ghi khi người chơi tự chọn 2D. Sảnh 3D kẹt thì sang `?lobby=2d&tam=1`, lần về sau vẫn vào 3D. "Cài app" mở từ trong game giờ tới đúng trang hướng dẫn (`kit/back.js`).
  - Kiểm: `thu-bonbon`, `dem-nut-vang` (bonbon) ở 3 cỡ máy, `thu-back` (thêm `ve-3d-sau-tam`, `ve-2d-tu-chon`, `bonbon-3d`, `cai-app`, `bonbon-hai-ngon`) đạt; chưa thử điện thoại thật.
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

## Bản đầy đủ của phần Hiện tại, trước việc Rank: (cập nhật 22/12/2026, bởi Claude; web `lpz-v343`, Card `lp-v142`)

- **Mục tiêu đang theo**: nâng cấp **chiều dọc** toàn Plaza (`docs/KE-HOACH-AAA.md`); mở rộng nội dung để sau.
- **Vừa xong, đã lên web 22/12 (`lpz-v336` = v0.3.36, Card `lp-v141`, commit `fd1294d`; máy chủ bản `4159a80d`)**:
  - **Bỏ gọi thoại, nhắn tin 1-1 bản mới** (`docs/KE-HOACH-CHAT.md`, có cả phần chưa làm như thông báo khi đóng web): `plaza/nhan-tin.js`, `kit/friends-live.js`, `server/src/friends.js`. Quay lại máy chủ bản cũ là mất tin nhắn.
  - **Số phiên bản tự theo build** (`tools/bump.py`). **Plaza và Card hết xóa kho ngoại tuyến của nhau** (`sw.js`, `poker/sw.js`).
  - Đã kiểm: `npm test`, `thu-chat.js` (3 cỡ máy, và web thật), `thu-offline.js` đều đạt. Dấu "đã xem" hỏng 1 lần ngay sau khi đổi máy chủ, 12 lần chạy lại đều đạt, chưa rõ nguyên nhân.
- **Trả nợ 22/12, đã lên web** (`lpz-v343`, Card `lp-v142`) **và máy chủ** (bản `18541225`). Quay lại máy chủ bản cũ thì nút xóa hồ sơ báo "Chưa xóa được".
  - Xóa hồ sơ bạn bè: lệnh `bye` ở `server/src/friends.js`, `LumaFriendsLive.forget()` ở `kit/friends-live.js`. Có ở cuối bảng Bạn bè (không cần đăng nhập) và trong nút "Xóa dữ liệu trên máy chủ" của Plaza, Card. Xóa xong đặt `lpFrOff`, không tự tạo mã mới tới khi bấm "Tạo hồ sơ mới".
  - Vào Card không còn làm mất kỷ lục trên bảng điểm bạn bè (máy chủ giữ thống kê khi hồ sơ gửi lên không kèm).
  - Tab cũ của Card không ghi đè món vừa mua hay vừa đổi: `eqAt` trong ví, `keepOwned()` gọi cả trong `pullSW()`.
  - Bảng điểm bạn bè có thêm "Bonbon hôm nay" (`hd`, `hy`).
  - Đã kiểm: selftest gốc, Bonbon, Poker `--nhanh`, máy chủ; `thu-chat` 3 cỡ máy (có tiếng Anh ở 360×640) với máy chủ thử; `thu-offline`, `thu-back` (xem, plaza-xoa); hai tab Card trong trình duyệt. Chưa kiểm: nút xóa với tài khoản Google thật. `thu-chat` chạy chung với nhiều bài khác thì hỏng nhầm, chạy riêng thì đạt.
- **BONBON: kế hoạch bản 2 đã làm hết phần mã** (`docs/KE-HOACH-BONBON-2.md` mục 11–13).
  - Cả Đợt 0–5 **đã lên web 22/12** (`lpz-v339`, commit `6805561`). Đợt 3, 4, 5 gồm: vật cản sống, dạy bằng tay chỉ, bản đồ bốn gian, cảnh xong chương, bánh theo ngày, nhạc theo nhịp chơi.
  - Đã kiểm trên bản tách riêng của commit đó: selftest gốc, Bonbon, Reef, Blocks, Swim, Poker `--nhanh`; `kiem-tham-chieu`, i18n, `thu-offline`, `thu-bonbon` (có audit-ui 3 cỡ máy), `thu-xem bonbon`, `xem-bonbon`, `thu-back` (xem, bonbon, bonbon-van), `thu-vuot`. Selftest máy chủ không chạy lại (không sửa máy chủ).
  - Chưa kiểm: điện thoại thật (FPS, nóng máy), nghe tiếng và nhạc bằng tai.
- **Màn chờ vào Plaza bản mới đã lên web 22/12 (`lpz-v337`, commit `a03c9b3`)**: mặt tiền Plaza ban đêm, bóng đèn quanh cửa bật theo phần trăm, tải xong thì cửa mở vào phòng 3D thật. `docs/KE-HOACH-MAN-CHO.md` có kết quả đo, lệnh và chỗ dễ vấp. Chưa thử điện thoại thật.
- **Cá SWIM dựng lại, đã lên web 22/12** (`lpz-v340`; `docs/KE-HOACH-CA-SWIM.md`): 8 loài dựng từ tranh nét cao của Reef, đuôi hai dáng (`uXoe`) nên hết lỗi đuôi rời ở màn chờ. Tệp: `swim/game/{ca-loai,ca,swim}.js`, `swim/index.html`, `sw.js`, `tools/xem-swim.js`. Chưa thử điện thoại thật.
- **SWIM 3 đã lên web** (`79d502d`, xem mục 6 `docs/KE-HOACH-SWIM-3.md`). Thử thách ngày dùng đường mới từ 25/12.
- Các việc trước đó: đầu `docs/LICH-SU-TRANG-THAI.md`.
- **Chưa kiểm**:
  - Điện thoại thật: mới thử cú vuốt Blocks; nhắn tin, bàn phím, ngoại tuyến, các game khác, iPhone, 4G, vuốt mép Back chưa thử. Tiếng và nhạc mới chưa ai nghe bằng tai.
  - Mở chat từ Sảnh 3D (mới thử nhúng trong Blocks).
  - Ví sau khi vá, mua Shop: chưa thử tài khoản Google thật. Bàn Card online: chưa thử mở bảng giữa ván và rời bàn với máy chủ thật.
  - Card: chưa soi màu hồ sơ, lịch sử ván, bàn chơi. Lần đầu vào hoặc rời Card còn khựng 0,1–0,2 giây.
  - Còn nợ: máy chủ thật còn các tài khoản thử của bài thử nhắn tin (tên kiểu "Thu A", "Thu B"; mất khóa nên không xóa được bằng `bye`, từ nay `thu-chat` tự xóa tài khoản thử); Tip ở bàn online; gom cỡ chữ Card; cá Reef chưa chui qua lòng cầu. `server/test-room.mjs` đôi lúc hỏng ở ca ngẫu nhiên, chạy lại thì đạt.
- **Chờ Sếp** (thử trên điện thoại, gửi số FPS và tên máy):
  1. Swim https://luma-plaza.github.io/swim/index.html?do=1 (bơi vài ván, hết ván chụp bảng số đo; máy có nóng không; ngọc trên bảng điểm đã trắng chưa; phao tên bạn bè) và Sảnh 3D https://luma-plaza.github.io/sanh3d/index.html?fps
  2. Reef https://luma-plaza.github.io/fish/index.html (`?mau=1` xem cá lớn, `?gio=21` xem đêm); nghe tiếng và nhạc Swim, Reef, Bonbon.
  3. Vào Card từ Sảnh 3D, mở Nhiệm vụ, đóng, về Plaza phải đúng khu Card; đã đăng nhập Google thì kiếm Vàng ở Blocks rồi về, Vàng phải còn.
  4. Máy xèng, Đoán lá, Đợt C, đổi kiểu số; chuyển cảnh vào ra từng game, chỗ nào khựng thì báo.
  5. Nhắn tin với một người bạn: ô gõ có nằm ngay trên bàn phím không, tin tới có nhanh không, "Đã xem" có hiện không. Ngoại tuyến: mở Plaza, vào Card, chờ nửa phút, bật chế độ máy bay, mở lại cả hai.
  6. Cho xóa hay không 4 tệp Swim cũ (1,5 MB): `swim/audio/bgm-swim.m4a`, `swim/models/swim.glb`, `swim/img/bg-menu.webp`, `swim/img/menu-hero.webp`.
- **Việc tiếp theo**: 1. Sếp thử Bonbon trên điện thoại (`bonbon/index.html?fps=1`). 2. Sửa Sảnh 3D, Swim, Reef, mini game Card theo số đo và góp ý của Sếp. 3. Đợt kế trong `docs/KE-HOACH-AAA.md`.
- **Lệnh** (từ gốc dự án): chạy thử `python -m http.server 8741 --bind 127.0.0.1`; kiểm `npm test`; xem và đo `node tools/xem-{swim,reef,bonbon,look,sanh,mini,goiy}.js <thư-mục-ảnh>`; `node tools/{thu-back,thu-vuot,do-chuyen,thu-offline}.js`; nhắn tin: `cd server; npx wrangler dev --port 8787` rồi từ gốc `node tools/thu-chat.js <thư-mục-ảnh> [360x640|390x844|412x915] [lệch-cổng] [vi|en]` (thêm biến `WEB=https://luma-plaza.github.io` là thử web thật, có tạo tài khoản thử); tăng phiên bản `python tools/bump.py <tệp…> --build` (Poker: `--poker`) rồi `node tools/kiem-tham-chieu.js`. Đẩy web và `cd server; npx wrangler deploy` phải **xin Sếp từng lần**; `git fetch` trước khi đẩy.
- **Đừng vấp**:
  1. Nhiều phiên cùng repo: chỉ `git add` tệp của mình; web mới hơn thì gộp ở `git worktree` riêng.
  2. Trang mới cần `<meta name="color-scheme" content="dark">`; vùng kéo cần `touch-action:none`; chuyển trang gọi `LumaScene.go`; lớp hoặc bảng mới khai với `kit/back.js`.
  3. Sinh tự động, đừng sửa tay: `bonbon/core/levels.js` (`bonbon/tools/tao-man.js`), `fish/game/ca-hinh.js` (`tools/lam_ca3d.py`). Bonbon không đặt biến CSS `--sh`.
  4. `fish/index.html` cũng nạp `swim/core/swim.js`. Tệp Swim mới phải vào importmap và `CORE` của `sw.js`; vật liệu chỉ dùng `them()` phải tự khai báo `uNT`.
  5. Sảnh 3D: khối mới cần `userData.dyn`; đổi `moiTruong()` thì chạy lại `xem-sanh.js … nuong`. Vị trí trong `poker/game/mini.js` phải khớp `tools/blender/build_mini.py`.
  6. Đổi dữ liệu lưu thì sửa `privacy.html`. Không sửa `poker/game/skin.js`. Windows của Sếp tắt hiệu ứng động: xem bằng `tools/xem-*.js`.
  7. `sw.js` và `poker/sw.js` chung chỗ lưu: chỉ dọn kho có tiền tố của mình (`lpz-v`, `lp-v`). Tệp mã mới của Card phải vào `CORE` của `poker/sw.js`; chạy `thu-offline.js` để thấy tệp thiếu.
  8. `.gitignore` đang có một dòng trống thừa chưa commit, có từ trước, chưa rõ của phiên nào.

## Bản đầy đủ của phần Hiện tại, bàn giao nhắn tin: (cập nhật 22/12/2026, bởi Claude; web `lpz-v336`, Card `lp-v141`)

- **Mục tiêu đang theo**: nâng cấp **chiều dọc** toàn Plaza (`docs/KE-HOACH-AAA.md`); mở rộng nội dung để sau.
- **Vừa xong, đã lên web 22/12 (`lpz-v336` = v0.3.36, Card `lp-v141`, commit `fd1294d`; máy chủ bản `4159a80d`)**:
  - **Bỏ gọi thoại, nhắn tin 1-1 bản mới** (`docs/KE-HOACH-CHAT.md`): màn chat `plaza/nhan-tin.js`, đường báo tin `kit/friends-live.js`, máy chủ `server/src/friends.js`. Mỗi cuộc trò chuyện một khóa `c:<mã>`, tự chuyển `s.chat` cũ: quay lại máy chủ bản cũ là mất tin nhắn. Nút × hủy kết bạn dời vào thẻ bạn, mục Tài khoản.
  - **Số phiên bản tự theo build** (`tools/bump.py`: build 336 = v0.3.36), hết kẹt 0.3.0; `kiem-tham-chieu.js` báo nếu ba nơi hiện số lệch nhau.
  - **Plaza và Card hết xóa kho lưu ngoại tuyến của nhau** (`sw.js`, `poker/sw.js`).
  - Đã kiểm: `npm test` đạt; `test-friends.mjs` 71/71; `thu-chat.js` đạt ở 3 cỡ máy, và trên web thật ở 390x844 và 360x640; `thu-offline.js` đạt; web khớp commit. Dấu "đã xem" hỏng 1 lần ngay sau khi đổi máy chủ, 12 lần chạy lại đều đạt, chưa rõ nguyên nhân.
  - Chưa làm: thông báo khi đã đóng web (cần Web Push), gửi ảnh, nhóm, chặn/báo cáo.
- **BONBON, việc bàn giao cho phiên khác**: đọc `docs/KE-HOACH-BONBON-2.md` (mục 10 là sổ tay kỹ thuật cho người làm thay). **Chưa sửa dòng mã nào.**
  - Làm trước: **Đợt 0** (vá lỗi; nặng nhất là tắt game giữa Mưa Bonbon thì mất sao và Vàng) và **Đợt 1** (kẹo vỡ bay về quầy mục tiêu, điểm chạy theo nhịp nổ). Xong Đợt 1 thì dừng cho Sếp chơi thử.
  - **Sếp chốt 22/12: hết lượt vẫn dùng được Nước cứu** để đi lại nước cuối (làm ở Đợt 2). Chưa trả lời: sau Đợt 1 có làm tiếp các đợt còn lại không.
- **SWIM 3 đã lên web, phiên làm đã xong và dọn worktree** (commit `79d502d`, `lpz-v333`): Đợt 0–4, phao mốc bạn bè, mũi tên khúc cua. Số đo và cách làm ở mục 6 `docs/KE-HOACH-SWIM-3.md`. Đã kiểm trên máy tính, web khớp commit, bơi thử web thật không lỗi. **Chưa**: điện thoại thật, nghe tiếng mới, phao với bạn bè thật. Thử thách ngày dùng đường mới từ 25/12.
- **Trước đó, đã lên web 22/12** (chi tiết từng mục ở đầu `docs/LICH-SU-TRANG-THAI.md`): bảng mở tại chỗ và vá mất Vàng; Swim 2; Reef Đợt 0–7; xem bạn chơi; Sảnh 3D "khách sạn đêm"; chuyển cảnh hết giật; Blocks vuốt lại được (Sếp đã thử, ngon); Đợt C; chặn Chrome tự đảo màu; Máy xèng và Đoán lá mới của Card.
- **Chưa kiểm**:
  - Nhắn tin: điện thoại thật và bàn phím thật (mới giả lập), mở chat từ Sảnh 3D (mới thử nhúng trong Blocks), tài khoản Google thật. Ngoại tuyến: chưa thử trên điện thoại.
  - Ngoài cú vuốt Blocks, chưa game nào đo trên điện thoại thật; iPhone, 4G, vuốt mép Back chưa thử. Tiếng và nhạc Swim, Reef, Bonbon, mini game Card chưa ai nghe bằng tai.
  - Ví sau khi vá, mua Shop: chưa thử tài khoản Google thật. Bàn Card online: chưa thử mở bảng giữa ván và rời bàn với máy chủ thật.
  - Card: chưa soi màu hồ sơ, lịch sử ván, bàn chơi. Lần đầu vào hoặc rời Card còn khựng 0,1–0,2 giây.
  - Còn nợ: máy chủ thật còn các tài khoản thử của bài thử nhắn tin (tên kiểu "Thu A", "Thu B", đã hủy kết bạn với nhau), chưa có lệnh dọn; "Xóa dữ liệu trên máy chủ" chưa xóa hồ sơ bạn bè (PlayerBox); tab cũ có thể ghi đè món đang trang bị ở `lpWallet`; bảng điểm bạn bè Bonbon ngày; Tip ở bàn online; gom cỡ chữ Card; cá Reef chưa chui qua lòng cầu. `server/test-room.mjs` đôi lúc hỏng ở ca ngẫu nhiên, chạy lại thì đạt.
- **Chờ Sếp** (thử trên điện thoại, gửi số FPS và tên máy):
  1. Swim https://luma-plaza.github.io/swim/index.html?do=1 (bơi vài ván, hết ván chụp bảng số đo; máy có nóng không; ngọc trên bảng điểm đã trắng chưa; phao tên bạn bè) và Sảnh 3D https://luma-plaza.github.io/sanh3d/index.html?fps
  2. Reef https://luma-plaza.github.io/fish/index.html (`?mau=1` xem cá lớn, `?gio=21` xem đêm); nghe tiếng và nhạc Swim, Reef, Bonbon.
  3. Vào Card từ Sảnh 3D, mở Nhiệm vụ, đóng, về Plaza phải đúng khu Card; đã đăng nhập Google thì kiếm Vàng ở Blocks rồi về, Vàng phải còn.
  4. Máy xèng, Đoán lá, Đợt C, đổi kiểu số; chuyển cảnh vào ra từng game, chỗ nào khựng thì báo.
  5. Nhắn tin với một người bạn: ô gõ có nằm ngay trên bàn phím không, tin tới có nhanh không, "Đã xem" có hiện không. Ngoại tuyến: mở Plaza, vào Card, chờ nửa phút, bật chế độ máy bay, mở lại cả hai.
  6. Cho xóa hay không 4 tệp Swim cũ (1,5 MB): `swim/audio/bgm-swim.m4a`, `swim/models/swim.glb`, `swim/img/bg-menu.webp`, `swim/img/menu-hero.webp`.
- **Việc tiếp theo**: 1. Bonbon Đợt 0 và 1. 2. Sửa Sảnh 3D, Swim, Reef, mini game Card theo số đo và góp ý của Sếp. 3. Đợt kế trong `docs/KE-HOACH-AAA.md`.
- **Lệnh** (từ gốc dự án): chạy thử `python -m http.server 8741 --bind 127.0.0.1`; kiểm `npm test`; xem và đo `node tools/xem-{swim,reef,bonbon,look,sanh,mini,goiy}.js <thư-mục-ảnh>`; `node tools/{thu-back,thu-vuot,do-chuyen,thu-offline}.js`; nhắn tin: `cd server; npx wrangler dev --port 8787` rồi từ gốc `node tools/thu-chat.js <thư-mục-ảnh> [360x640|390x844|412x915] [lệch-cổng] [vi|en]` (thêm biến `WEB=https://luma-plaza.github.io` là thử web thật, có tạo tài khoản thử); tăng phiên bản `python tools/bump.py <tệp…> --build` (Poker: `--poker`) rồi `node tools/kiem-tham-chieu.js`. Đẩy web và `cd server; npx wrangler deploy` phải **xin Sếp từng lần**; `git fetch` trước khi đẩy.
- **Đừng vấp**:
  1. Nhiều phiên cùng repo: chỉ `git add` tệp của mình; web mới hơn thì gộp ở `git worktree` riêng.
  2. Trang mới cần `<meta name="color-scheme" content="dark">`; vùng kéo cần `touch-action:none`; chuyển trang gọi `LumaScene.go`; lớp hoặc bảng mới khai với `kit/back.js`.
  3. Sinh tự động, đừng sửa tay: `bonbon/core/levels.js` (`bonbon/tools/tao-man.js`), `fish/game/ca-hinh.js` (`tools/lam_ca3d.py`). Bonbon không đặt biến CSS `--sh`.
  4. `fish/index.html` cũng nạp `swim/core/swim.js`. Tệp Swim mới phải vào importmap và `CORE` của `sw.js`; vật liệu chỉ dùng `them()` phải tự khai báo `uNT`.
  5. Sảnh 3D: khối mới cần `userData.dyn`; đổi `moiTruong()` thì chạy lại `xem-sanh.js … nuong`. Vị trí trong `poker/game/mini.js` phải khớp `tools/blender/build_mini.py`.
  6. Đổi dữ liệu lưu thì sửa `privacy.html`. Không sửa `poker/game/skin.js`. Windows của Sếp tắt hiệu ứng động: xem bằng `tools/xem-*.js`.
  7. `sw.js` và `poker/sw.js` chung chỗ lưu: chỉ dọn kho có tiền tố của mình (`lpz-v`, `lp-v`). Tệp mã mới của Card phải vào `CORE` của `poker/sw.js`; chạy `thu-offline.js` để thấy tệp thiếu.
  8. `.gitignore` đang có một dòng trống thừa chưa commit, có từ trước, chưa rõ của phiên nào.

## Bản đầy đủ của phần Hiện tại, trước bàn giao Bonbon: (cập nhật 22/12/2026, bởi Claude; web `lpz-v331`, Card `lp-v137`)

- **Mục tiêu đang theo**: nâng cấp **chiều dọc** toàn Plaza lên tầm AAA (`docs/KE-HOACH-AAA.md`, Đợt 0–7); mở rộng nội dung để sau.
- **Vừa xong, đã lên web 22/12** (bản trước góc mẫu: commit `b706840`, `lpz-v321`):
  - **Đợt B: bảng mở tại chỗ, về đúng sảnh** (`lpz-v321`): `kit/bang.js` mở Nhiệm vụ, Cài đặt, Bạn bè, tin nhắn ngay trên game; `sessionStorage.lpSanh` nhớ sảnh 2D/3D. Kèm vá `syncWallet` (`plaza/plaza.js`): số máy chủ từng đè mất Vàng kiếm ở game con khi đã đăng nhập Google, nay gửi phần chênh so với `lpSrvW`. `npm test` và 25 kịch bản `tools/thu-back.js` đạt; 18 tệp trên web khớp commit.
  - **LUMA SWIM 2** (Đợt 0–6 và phần máy tính của Đợt 7), **LUMA REEF Đợt 0–7**, **xem bạn chơi** ở cả 5 game. Bộ kiểm đạt, số đo ở `docs/KE-HOACH-SWIM-2.md`, `docs/KE-HOACH-REEF.md`.
- **Đã lên web 22/12 (`lpz-v323`)**: **Đợt 3 Sảnh 3D, cả phòng "khách sạn đêm"** (Sếp duyệt), nay là sảnh mặc định; phòng cũ xem bằng `?phong=cu`, mức nhẹ bằng `?nhe`. Mã: `sanh3d/phong.js` (sàn, bàn, vật liệu, nước, đèn, gương), `sanh3d/do-vat.js` (đồ vật từng khu), `sanh3d/room/env.webp` (ảnh phản chiếu tính sẵn). Lệnh vẽ 119 → 88 (nhẹ 58), tam giác 48k → 163k; bộ kiểm đạt, chưa đo điện thoại. `sanh3d.js` đã có sẵn chỗ nối cho `kit/scene.js` bản mới (`LumaScene.wait/opened/prep`), chạy được cả với bản cũ.
- **Đã lên web 22/12 (`lpz-v326`, vá thêm `lpz-v327` commit `04056a4`: rời game quanh giây thứ 9 thì mất lớp phủ): chuyển cảnh hết giật**: `kit/scene.js` viết lại (mảnh vẽ sẵn, chạy bằng `element.animate`, chỉ mở màn khi trang mới sẵn sàng: `LumaScene.wait/opened/prep`), kèm `sanh3d/sanh3d.js` (`phongSan`, `khiThay`, `ngungVe`, nạp ảnh ngoài luồng chính), `sanh3d/index.html` (thanh tải), `swim/game/swim.js`, `plaza/plaza.js`. Đo: `node tools/do-chuyen.js [đường] [hãm CPU] [thư-mục-ảnh]`. Lần đầu tiên vào hoặc rời Card trên một máy còn khựng 1 nhịp khoảng 0,1–0,2 giây (GPU biên dịch shader), các lần sau không. Chưa thử điện thoại thật.
- **Đã lên web 22/12 (`lpz-v328`, commit `eeddd16`): vá LUMA Blocks vuốt không đi**. Nguyên nhân: màn chơi thiếu `touch-action:none`, trình duyệt giành cú kéo để cuộn rồi hủy (`pointercancel`) sau ~10px. Nay `.bx` đặt `none`, vuốt được cả ngoài khung bàn, cú quệt xét theo tốc độ lúc nhả ngón (đọc cả điểm chạm bị gộp khi máy khựng). Kiểm: `node tools/thu-vuot.js [lệch-cổng] [360|390|412]`, thêm `WEB=https://luma-plaza.github.io` để thử web thật; web thật đạt cả 3 cỡ. **Sếp đã chơi thử trên điện thoại: vuốt ngon.** Vùng kéo mới ở game nào cũng phải có `touch-action:none`.
- **Đã lên web 22/12 (`lpz-v330`, Card `lp-v135`, commit `e8a5a94`)**:
  - **Vá treo khi đổi 19.000 ↔ 19,000 và đổi Việt/Anh**: bảng Cài đặt nhúng tự tải lại, Sảnh 3D không mở lại bảng nên khung trong suốt phủ kín màn. Sửa ở `kit/i18n.js`, `kit/bang.js`, `sanh3d/sanh3d.js`, `plaza/plaza.js`; đổi xong vẫn đứng ở Cài đặt. Kiểm: `thu-back.js so-3d|ngu-3d|so-2d|so-game`.
  - **Đợt C** (Sếp duyệt): cảnh bay Sảnh 3D lần đầu mỗi khu đầy đủ, các lần sau 1,2 giây, cả lúc ra (`nhipBay`, nhớ ở `localStorage.lpDaBay`); hết ván Blocks, Swim, Bonbon có dòng gợi ý sang game còn nhiều Vàng nhất hôm nay (`kit/goiy.js`), hết Vàng cả hai game kia thì không hiện. Reef và Card không chơi theo ván kiểu này nên không tính. Kiểm: `node tools/xem-goiy.js <thư-mục-ảnh> [360|390|412|bay] [lệch-cổng]`.
- **Đã lên web 22/12 (`lpz-v331`, commit `679f15d`)**: (1) mọi trang có `<meta name="color-scheme" content="dark">`, chặn Chrome Android tự đảo màu (viền chữ thành trắng, nút vàng thành đen); (2) Card: màn Hạng, thẻ phòng, Sit & Go, Hũ, Mini theo nền sơn mài tối + ánh kim `--g` (cuối `poker/game/game.css`), huân chương SVG `huanChuong()` ở `poker/game/extra.js`; (3) Blocks: mốc thưởng hết đẩy bảng rộng quá khung. Chưa soi màu hồ sơ, lịch sử ván, bàn chơi Card; chưa thử điện thoại thật.
- **Đã lên web 22/12 (Card `lp-v137`): làm mới hai mini game của Card** (Sếp yêu cầu "chưa đẹp, chưa phê"):
  - `poker/game/mini.js` + `mini.css`: bản toàn màn hình ở sảnh. Máy xèng 3D (trống cuộn canvas, kéo cần gạt, chạm lần nữa để dừng nhanh, cuộn cuối quay lâu khi hai ô quý đã trùng, màn Thắng lớn). Đoán lá có người chia bài, rút lá, nặn rồi lật. Trang Mini là hai tấm hình nổi. Trong bàn vẫn là bản thu gọn cũ (`extra.js`, `extra2.js`), dùng biểu tượng mới.
  - Tỉ lệ thưởng, mức cược, lượt miễn phí KHÔNG đổi (`core/economy.js` không sửa).
  - Hình: `tools/blender/build_mini.py` → `tools/mini_webp.py` → `poker/img/{xeng-may,xeng-nam,doan-ban,sy3-*}.webp`. Vị trí đèn, cửa cuộn, cần gạt trong `mini.js` phải khớp `build_mini.py`. Ảnh `sy-*.webp` cũ hết dùng.
  - Kiểm: `node tools/xem-mini.js <thư-mục-ảnh> [360|390|412|kiem] [lệch-cổng]`. Chưa thử điện thoại thật, chưa nghe tiếng bằng tai.
  - Lúc commit: đừng kèm phần Swim đang dở của phiên khác (`swim/`, `tools/xem-swim.js`, `docs/KE-HOACH-SWIM-3.md`).
- **Git**: `master` trên máy đã nhập đủ bản web, chỉ hơn web commit bàn giao. Web đang `lpz-v331`, Card `lp-v137`; `git fetch` trước khi đẩy.
- **Chưa kiểm**:
  - Chưa game nào đo trên điện thoại thật; iPhone, mạng 4G, vuốt mép Back cũng chưa thử. Swim chưa bơi liên tục 10 phút.
  - Tiếng và nhạc của Swim, Reef, Bonbon chưa ai nghe bằng tai.
  - Reef: cá chưa chui qua lòng cầu.
  - Đợt B: ví sau khi vá mới thử với máy chủ giả lập, chưa thử tài khoản Google thật; chưa mở bảng giữa bàn Card online (ván online không dừng khi bảng mở).
  - Rời bàn online theo cửa ra mới chưa thử với máy chủ thật; chưa thử mua Shop bằng tài khoản Google.
  - Nút "Xóa dữ liệu đã lưu trên máy chủ" chỉ xóa ví và bản lưu, chưa xóa hồ sơ bạn bè (PlayerBox).
  - `server/test-room.mjs` hỏng chập chờn ở ca kiểm hành vi ngẫu nhiên của bot, chạy lại thì đạt.
  - Chưa làm: tab cũ có thể ghi đè món đang trang bị ở `lpWallet`; bảng điểm bạn bè Bonbon ngày; Tip ở bàn online; gom cỡ chữ Card.
- **Chờ Sếp**:
  1. Mở https://luma-plaza.github.io/swim/index.html?fps=1 trên điện thoại, bơi vài phút, gửi số FPS góc dưới bên trái, tên máy, máy có nóng không.
  2. Nghe tiếng và nhạc Swim, Reef, Bonbon bằng loa ngoài và tai nghe; chơi thử cảm giác bơi.
  3. Cho phép xóa hay không 4 tệp Swim cũ hết dùng (khoảng 1,5 MB): `swim/audio/bgm-swim.m4a`, `swim/models/swim.glb`, `swim/img/bg-menu.webp`, `swim/img/menu-hero.webp`.
  4. Chơi Reef trên điện thoại: https://luma-plaza.github.io/fish/index.html ; xem nhanh cá lớn thêm `?mau=1` (bể thử, không đụng Vàng thật), xem ban đêm thêm `?gio=21`.
  5. Thử Đợt B trên điện thoại: vào Card từ sảnh 3D, mở Nhiệm vụ, đóng, bấm về Plaza (phải về đúng khu Card). Đã đăng nhập Google thì kiếm vài Vàng ở Blocks rồi về Plaza, Vàng phải còn.
  6. Chơi thử Máy xèng và Đoán lá mới của Card trên điện thoại (độ mượt, rung, tiếng); thử Đợt C và đổi kiểu số trên điện thoại.
  7. Xem cả phòng Sảnh 3D mới trên điện thoại , https://luma-plaza.github.io/sanh3d/index.html?fps :, rê ngón tay, gửi số FPS và tên máy.
  8. Thử chuyển cảnh trên điện thoại: ra vào từng game từ Sảnh 3D, để ý lần đầu vào Card và Reef; chỗ nào còn khựng thì báo tên game và tên máy.
- **Việc tiếp theo**: 0. Đo Sảnh 3D trên điện thoại, chỉnh theo góp ý, đóng Đợt 3. 1. Sửa Swim và Reef theo số đo và góp ý của Sếp, đóng Đợt 7 của cả hai. 2. Sửa hai mini game theo góp ý của Sếp. 3. Đợt kế trong `docs/KE-HOACH-AAA.md`; cao trào Bonbon sau khi Sếp chơi thử.
- **Lệnh** (từ `C:\LUMALab\games\LUMA-PLAZA`):
  - Chạy thử: `python -m http.server 8741 --bind 127.0.0.1`. Kiểm: `npm test`.
  - Xem và đo: `node tools/xem-swim.js|xem-reef.js|xem-bonbon.js|xem-look.js <thư-mục-ảnh>`; Sảnh 3D: `node tools/xem-sanh.js <thư-mục-ảnh> [phong=cu|nhe] [lệch-cổng]` (~20 giây; `nuong` = tính lại ảnh phản chiếu); nút Back và bảng: `node tools/thu-back.js [kịch-bản] [lệch-cổng]`.
  - Làm lại hình và tiếng Swim: xem `docs/KE-HOACH-SWIM-2.md`, công cụ ở `tools/blender/build_swim2.py`, `swim/tools/`.
  - Tăng phiên bản: `python tools/bump.py <tệp…> --build` (Poker: `--poker`), rồi `node tools/kiem-tham-chieu.js`.
  - Máy chủ: `cd server; npx wrangler deploy` (**xin Sếp từng lần**).
- **Đừng vấp**:
  0. Trang HTML mới phải có `<meta name="color-scheme" content="dark">`; iframe trong suốt cũng đặt `color-scheme:dark`, lệch nhau thì nền iframe thành đục.
  1. Nhiều phiên cùng repo: chỉ `git add` tệp của mình; web có bản mới hơn thì gộp ở `git worktree` riêng, không gộp trên thư mục đang có tệp dở.
  2. `fish/index.html` cũng nạp `swim/core/swim.js`: tăng phiên bản lõi Swim thì commit cả hai trang.
  3. Swim: tệp mới phải thêm vào importmap và `CORE` của `sw.js`; vật liệu chỉ dùng `them()` mà không qua `nuoc()` phải tự khai báo `uNT`.
  4. `bonbon/core/levels.js` sinh tự động, sửa ở `bonbon/tools/tao-man.js`; Bonbon không đặt biến CSS `--sh` (dùng `--tsh`). `fish/game/ca-hinh.js` cũng sinh tự động, sửa ở `tools/lam_ca3d.py`.
  5. Sảnh 3D: đồ vật sửa ở `sanh3d/do-vat.js`; nhãn phòng mới ở `TAGS_DEM`; đổi `moiTruong()` thì chạy lại `nuong`; khối mới phải có `userData.dyn`. Chuyển trang gọi `LumaScene.go`, đừng `location.href`. Lớp/bảng mới phải khai với `kit/back.js` hoặc `LumaBack.add`.
  6. Đổi dữ liệu lưu hoặc gửi đi thì sửa `privacy.html`. Không sửa `poker/game/skin.js`; sửa Poker thì tăng `BAN` ở `poker/sw.js`. Không commit `server/BI-MAT.local.txt`, `.env`.
  7. Windows của Sếp tắt hiệu ứng động: xem chuyển động bằng điện thoại hoặc các công cụ `tools/xem-*.js`.
- **Đọc thêm khi cần**: `docs/KE-HOACH-REEF.md`, `docs/KE-HOACH-SWIM-2.md`, `docs/KE-HOACH-BONBON.md`, `docs/THIET-KE-UI.md`; trạng thái cũ ở `docs/LICH-SU-TRANG-THAI.md`.

### Quyết định (bản đầy đủ lúc đó)

- 22/12: hỏi theo mức mất mát, không mất gì thì đi thẳng (thay luật "rời game luôn hỏi lại"). Chi tiết ở `CLAUDE.md`.
- 22/12: nút Back của điện thoại là Back trong game, không phải Back trình duyệt; không nhốt người chơi (ở sảnh bấm hai lần là thoát).
- 22/12 (Sếp chốt lại): mỗi màn tối đa **một** nút vàng khối cho việc chính; mọi nút khác là chữ vàng nổi, không nền, không viền; hộp làm mất ván thì nút vàng là Ở lại. Kiểm: `node tools/dem-nut-vang.js`.
- 22/12: Swim không vẽ cá mặc định riêng; mặc định dùng cá bậc thấp nhất (Cá Bảy Màu).
- 22/12: Shop LUMA CARD kiểu gacha sang (không chép tên/hình game khác), 5 tầng độ hiếm, ảnh Codex vẽ, chỉ bán món hiện thật ở bàn; Tip dealer có 3 mức 1/2/3 BB, hiệu ứng theo mức, báo cả bàn.
- 22/12: game mới **LUMA BONBON** (ghép 3 chủ đề sô-cô-la sang): Sếp duyệt chủ đề, tên tạm LUMA BONBON, 40 màn bản đầu, trần 35 Vàng/ngày, cơ chế riêng Nước cứu; không chép tên/hình/bản đồ của Candy Crush. Lối vào = đèn chùm treo trên cổng BƠI ở Sảnh 3D. Ảnh do Codex vẽ.

- 22/12: voice chat **không tự làm** (tốn TURN); dùng nút mở Messenger/Zalo của bạn bè. Chat bàn Poker **có lưu lịch sử** (60 tin).
- 22/12: luật giao diện — icon có sẵn của Plaza, ít chữ nhất có thể, chi tiết phụ chạm mới hiện, phone-first (bộ nhớ `icon-thay-chu`, `icon-co-san`).

- 21/12: điện thoại dọc là nền tảng chính; Vàng Blocks/Swim trần 35/ngày; 1 Vàng = 3000 chip một chiều; Swim thay ô Đấu trường.
- 21/12: Sảnh 3D là mặc định, chốt phòng `7.8m`, bỏ `#dock`, đủ 9 khu tương tác trực tiếp; mục Poker đổi thành **LUMA CARD**.
- 21/12: tắt tự động fullscreen (chỉ bật thủ công trong Cài đặt); giữ nguyên kiểu thẻ phòng cũ và ảnh nền gốc ở sảnh Poker.

## Bản chi tiết của phần Hiện tại, 22/12/2026 (`lpz-v321`)

- **Vừa xong, đã lên web 22/12** (bản web hiện tại: commit `b706840`, `lpz-v321`):
  - **Đợt B: bảng mở tại chỗ, về đúng sảnh** (`lpz-v321`): `kit/bang.js` mở Nhiệm vụ, Cài đặt, Bạn bè, tin nhắn ngay trên game; `sessionStorage.lpSanh` nhớ sảnh 2D/3D. Kèm vá `syncWallet` (`plaza/plaza.js`): số máy chủ từng đè mất Vàng kiếm ở game con khi đã đăng nhập Google, nay gửi phần chênh so với `lpSrvW`. `npm test` và 25 kịch bản `tools/thu-back.js` đạt; 18 tệp trên web khớp commit.
  - **LUMA SWIM 2, Đợt 0–6 và phần máy tính của Đợt 7**: 8 loài cá dựng bằng mã, ba vùng dựng bằng Blender, cảm giác bơi/va/kiệt sức, 14 tiếng thật, nhạc ba lớp, màn chờ và kết quả mới. `npm test` chạy từng phần trên bản gộp và nút Back đều đạt. Web thật đã mở, vào ván vài giây, không báo lỗi. Số đo: `docs/KE-HOACH-SWIM-2.md`.
  - **LUMA REEF Đợt 0–7** (`lpz-v319`): tám loài cá 3D có tính nết, chạm mặt nước để cho ăn, cảnh trưởng thành, ba bể ba cảnh theo giờ thật, bể chiếm 65–72% màn, sách cá và đơn hàng mới, tiếng và nhạc ngày/đêm. Bộ kiểm Reef đạt, `audit-ui` sạch 3 cỡ, trang web mở không lỗi mã. Mã Reef đã commit hết. Số đo, cách thêm loài: `docs/KE-HOACH-REEF.md`.
  - **Xem bạn chơi** ở cả 5 game (`lpz-v317`), máy chủ đã cập nhật. LUMA Look, nút Back, hộp hỏi theo mức mất mát (Đợt A), hiệu ứng Bonbon cũng đã lên web.
- **Đang dở**: không có mã dở. `.gitignore` còn một dòng trống thừa chưa commit, vô hại.
- **Git**: `master` trên máy đã nhập đủ bản web, chỉ hơn web commit bàn giao. Bản kế tiếp là `lpz-v322`; `git fetch` trước khi đẩy.
- **Chưa kiểm**:
  - Chưa game nào đo trên điện thoại thật; iPhone, mạng 4G, vuốt mép Back cũng chưa thử. Swim chưa bơi liên tục 10 phút.
  - Tiếng và nhạc của Swim, Reef, Bonbon chưa ai nghe bằng tai; của Swim chọn bằng số đo.
  - Reef còn thiếu một ý của kế hoạch: cá bơi quanh cầu, chưa chui qua lòng cầu (đồ trang trí là ảnh phẳng).
  - Đợt B: ví sau khi vá mới thử với máy chủ giả lập, chưa thử tài khoản Google thật; chưa mở bảng giữa bàn Card online (ván online không dừng khi bảng mở).
  - Rời bàn online theo cửa ra mới chưa thử với máy chủ thật; chưa thử mua Shop bằng tài khoản Google.
  - Nút "Xóa dữ liệu đã lưu trên máy chủ" chỉ xóa ví và bản lưu, chưa xóa hồ sơ bạn bè (PlayerBox).
  - `server/test-room.mjs` hỏng chập chờn ở ca kiểm hành vi ngẫu nhiên của bot, chạy lại thì đạt.
  - Từ trước: ví `lpWallet` có thể bị tab cũ ghi đè món đang trang bị; bảng điểm bạn bè cho thử thách ngày Bonbon và Tip ở bàn online chưa làm; Card chưa gom cỡ chữ.
- **Chờ Sếp**:
  1. Mở https://luma-plaza.github.io/swim/index.html?fps=1 trên điện thoại, bơi vài phút, gửi số FPS góc dưới bên trái, tên máy, máy có nóng không.
  2. Nghe tiếng và nhạc Swim, Reef, Bonbon bằng loa ngoài và tai nghe; chơi thử cảm giác bơi.
  3. Cho phép xóa hay không 4 tệp Swim cũ hết dùng (khoảng 1,5 MB): `swim/audio/bgm-swim.m4a`, `swim/models/swim.glb`, `swim/img/bg-menu.webp`, `swim/img/menu-hero.webp`.
  4. Chơi Reef trên điện thoại: https://luma-plaza.github.io/fish/index.html ; xem nhanh cá lớn thêm `?mau=1` (bể thử, không đụng Vàng thật), xem ban đêm thêm `?gio=21`.
  5. Thử Đợt B trên điện thoại: vào Card từ sảnh 3D, mở Nhiệm vụ, đóng, bấm về Plaza (phải về đúng khu Card). Đã đăng nhập Google thì kiếm vài Vàng ở Blocks rồi về Plaza, Vàng phải còn.
  6. Duyệt hay không Đợt C: lần đầu vào mỗi khu giữ cảnh bay đầy đủ, các lần sau khoảng 1,2 giây; hết ván có gợi ý sang game còn Vàng hôm nay.
- **Việc tiếp theo**: 1. Sửa Swim và Reef theo số đo và góp ý của Sếp, đóng Đợt 7 của cả hai. 2. Đợt C khi Sếp duyệt. 3. Đợt kế trong `docs/KE-HOACH-AAA.md`; cao trào Bonbon sau khi Sếp chơi thử.
- **Lệnh** (từ `C:\LUMALab\games\LUMA-PLAZA`):
  - Chạy thử: `python -m http.server 8741 --bind 127.0.0.1`. Kiểm: `npm test`.
  - Swim: `node tools/xem-swim.js <thư-mục-ảnh> [menu doi tieng canh phim ca may nhip]` (chạy `nhip` khi card hình rảnh). Reef: `node tools/xem-reef.js <thư-mục-ảnh> kiem|co|man|doi|phim|nhip`. Tương tự `xem-bonbon.js`, `xem-look.js`; nút Back `tools/thu-back.js`.
  - Làm lại hình Swim: `blender -b --factory-startup -P tools/blender/build_swim2.py` rồi `python swim/tools/nen_glb.py`. Làm lại tiếng: `python swim/tools/lam_tieng.py` (nguồn `swim/tools/goc/` không nằm trong git).
  - Tăng phiên bản: `python tools/bump.py <tệp…> --build` (Poker: `--poker`), rồi `node tools/kiem-tham-chieu.js`.
  - Máy chủ: `cd server; npx wrangler deploy` (**xin Sếp từng lần**).
- **Đừng vấp**:
  1. Nhiều phiên cùng repo: chỉ `git add` tệp của mình; web có bản mới hơn thì gộp ở `git worktree` riêng, không gộp trên thư mục đang có tệp dở.
  2. `fish/index.html` cũng nạp `swim/core/swim.js`: tăng phiên bản lõi Swim thì commit cả hai trang.
  3. Swim: tệp mới phải thêm vào importmap và `CORE` của `sw.js`; vật liệu chỉ dùng `them()` mà không qua `nuoc()` phải tự khai báo `uNT`.
  4. `bonbon/core/levels.js` sinh tự động, sửa ở `bonbon/tools/tao-man.js`; Bonbon không đặt biến CSS `--sh` (dùng `--tsh`). `fish/game/ca-hinh.js` cũng sinh tự động, sửa ở `tools/lam_ca3d.py`.
  5. Sảnh 3D: khối mới phải có `userData.dyn`. Chuyển trang gọi `LumaScene.go`, đừng `location.href`. Lớp/bảng mới phải khai với `kit/back.js` hoặc `LumaBack.add`.
  6. Đổi dữ liệu lưu hoặc gửi đi thì sửa `privacy.html`. Không sửa `poker/game/skin.js`; sửa Poker thì tăng `BAN` ở `poker/sw.js`. Không commit `server/BI-MAT.local.txt`, `.env`.
  7. Windows của Sếp tắt hiệu ứng động: xem chuyển động bằng điện thoại hoặc các công cụ `tools/xem-*.js`.

## Phần Hiện tại cũ, dời sang 22/12/2026 (cập nhật 22/12/2026, bởi Claude — Plaza `lpz-v310`, Poker `lp-v127`)

- **Mục tiêu đang theo**: nâng cấp **chiều dọc** toàn Plaza lên tầm AAA (Sếp giao 22/12; mở rộng nội dung để sau). Kế hoạch: `docs/KE-HOACH-AAA.md` (Đợt 0–7).
- **Vừa xong: Đợt 1 LUMA Look** (Sếp duyệt làm và duyệt đẩy web 22/12). Bốn tệp chung, nạp ở cả 7 trang:
  - `kit/look.css` (nạp sau cùng): nút chính vàng dát, bảng nổi trên cảnh lùi mờ, nghi thức nhận thưởng, thang chữ `--t1…--t6`, nhịp `--m-*`. Đè `aaa.css` bằng `:not(#_#_…)`.
  - `kit/scene.js`: `LumaScene.go(url,{replace,wait})` chuyển trang bằng nước (Swim, Reef), lá bài (Card), khối (Blocks), sô-cô-la (Bonbon), cửa vàng (hai sảnh). Tự bắt mọi liên kết qua `kit/confirm.js`. Màn `#portal` cũ đã bỏ.
  - `kit/look.js`: `LumaReward.show({title,name,gold,chips,art,tier})` cho điểm danh, mốc tháng, vòng quay, rương, nhận tất cả nhiệm vụ, mua đồ Shop, Reef đủ 3 đơn và xong sách cá. Nhiệm vụ lẻ vẫn chỉ cho Vàng bay về ví.
  - `kit/gfx.js`: mức Đẹp/Vừa/Nhẹ (`lpPrefs.gfx` 0 tự động, 1 nhẹ, 2 đẹp, 3 vừa), chọn ở Cài đặt Plaza và Swim, tự hạ khi dưới 45 FPS ba giây liền.
  - Cỡ chữ: 253 chỗ lệch không quá 1px đã về thang 6 cỡ. **Card chưa gom cỡ chữ** (để Đợt 4 vì sẽ dựng lại sảnh và bàn); số lớn và nhãn dưới 10px còn ngoài thang.
  - Kiểm: `npm test` đạt; xem ở 360×640, 390×844, 412×915; CPU chậm 4 lần vẫn quanh 45–60 khung/giây (đo trên máy tính, không phải điện thoại).
- Commit `0f70786` của phiên kia (nhấn giữ biểu tượng hiện thông tin, `kit/hold-tip.js`) lên web cùng đợt này.
- `privacy.html` viết lại theo đúng dữ liệu mã đang lưu (`lpz-v309`). Đổi cách lưu dữ liệu ở `server/src/` hay thêm dữ liệu gửi đi thì sửa trang này theo.
- **Nút Back của điện thoại = Back trong game** (`kit/back.js`, nạp ở 7 trang): mỗi lần lùi đúng một lớp (hộp hỏi, bảng, trang con, tạm dừng, màn chính), rồi hỏi về sảnh; ở sảnh báo "lần nữa để thoát". Thêm bảng/lớp mới thì thêm một dòng vào `PAGE` trong tệp đó, hoặc `LumaBack.add(fn)` ở game. Kiểm: `node tools/thu-back.js` (Chrome ẩn, 61 bước). Chrome chỉ nhận mục lịch sử đệm sau khi người chơi đã chạm trang, nên đệm (12 mục) nạp lại ở mỗi lần chạm.
- **Mẫu hiệu ứng Bonbon** (Sếp duyệt đẩy web 22/12, `lpz-v313`): `bonbon/game/juice.js` lo rơi nảy, vỡ mảnh, nhịp nổ và 6 kết hợp; tiếng chất liệu `bonbon/audio/tieng.*` làm bằng `bonbon/tools/lam_tieng.py` (nguồn Stable Audio 3 Small SFX chạy trên máy, danh sách `bonbon/tools/tieng.json`). Bàn thử: `bonbon/index.html?mau=1&fx=1` (`fx=1` ép bật chuyển động). Xem từng khung hình và đo: `node tools/xem-bonbon.js <thư-mục-ảnh> [bản-cũ]`. Chờ Sếp chơi và nghe trên điện thoại; sau đó mới làm tiếp cao trào (mục tiêu bay về ô đếm, lượt cuối, Mưa Bonbon, màn thắng, bản đồ).
- **Bản `lpz-v314` / `lp-v129`, đã lên web 22/12 (commit `92e206a`)**: (a) bỏ `background-clip:text` ở mọi trang (Android vẽ chữ đen), `selftest.js` chặn quay lại; (b) **Đợt A hộp hỏi và cửa ra chung** (`LumaConfirm.risk/leave/lose`, luật ở `CLAUDE.md`); (c) vá chip Card: rời bàn không còn cộng chip hai lần vào ví chung, tắt trang giữa ván mất đúng phần đã cược. Còn Đợt B (về đúng sảnh 3D/2D, bảng mở tại chỗ) và Đợt C (rút ngắn cảnh bay, lối đi thẳng giữa game) chờ Sếp.
- **Xem bạn chơi và báo bạn online (`lpz-v317` / `lp-v130`), đã lên web 22/12 (commit `7f20714`), chưa kèm SWIM**: mở game thì báo bạn nào đang online, đang chơi gì; vào xem trực tiếp cả 5 game, trò chuyện cả phòng, tin riêng, thả tim; người chơi mời ra hoặc tắt cho xem được. Máy chủ đã cập nhật 22/12. Hai người trên hai Chrome ẩn với máy chủ thử: đạt ở cả 5 game (`tools/thu-xem.js`). Chưa thử hai điện thoại thật và mạng 4G. Trong `swim/` chỉ thêm `game/xem.js` và vài dòng ở `swim.js`, `index.html`; phần này CHƯA commit, commit cùng SWIM 2; đẩy master là lên cả SWIM.
- **LUMA SWIM 2, Đợt 0–6 và phần máy tính của Đợt 7 đã lên web 22/12 (`lpz-v320`, commit `d340493`, gộp cùng Reef `lpz-v319`)**: kế hoạch và số đo ở `docs/KE-HOACH-SWIM-2.md`. Mới: 8 loài cá dựng bằng mã, ba vùng dựng lại bằng Blender, cảm giác bơi/va/kiệt sức, 14 tiếng thật và nhạc ba lớp, màn chờ cá thật vuốt đổi, kết quả có thanh quãng đường. `npm test` từng phần đạt, trừ i18n còn 27 câu của Reef. Chưa làm: đo trên điện thoại thật, chưa ai nghe tiếng bằng tai. Tệp cũ không dùng nữa nhưng chưa xóa: `swim/audio/bgm-swim.m4a`, `swim/models/swim.glb`, `swim/img/bg-menu.webp`, `swim/img/menu-hero.webp`. Chờ Sếp chơi thử trên điện thoại. `swim/game/xem.js` (xem bạn chơi) commit kèm đợt này.
- **LUMA REEF, Đợt 0–7 đã lên web 22/12 (`lpz-v319`, KHÔNG kèm Swim)**: tám loài cá 3D có tính nết, chạm mặt nước để cho ăn, cảnh trưởng thành, ba bể ba cảnh theo giờ thật, bể chiếm 65–72% màn, sách cá và đơn hàng mới, tiếng thật và nhạc ngày/đêm. Kiểm: `node tools/xem-reef.js <thư-mục-ảnh>`. Chờ Sếp nghe tiếng và đo trên điện thoại thật; cá chưa chui qua lòng cầu. Kế hoạch và số đo: `docs/KE-HOACH-REEF.md`.
- **Đợt B (về đúng sảnh, bảng mở tại chỗ) xong ở máy, CHƯA commit, chưa lên web (`lpz-v321` / `lp-v131`)**: `kit/bang.js` mới; kèm vá mất Vàng kiếm ở game con khi đã đăng nhập Google (`syncWallet` ở `plaza/plaza.js`). `npm test` và 25 kịch bản `tools/thu-back.js` đạt. Chưa thử điện thoại thật và ví với máy chủ thật. Web đang là `lpz-v320` (`d340493`, có cả Swim và Reef): nhập `origin/master` trước khi commit và đẩy. Đợt C chờ Sếp duyệt.
- **Đang dở / chưa kiểm**:
  - Rời bàn online theo cửa ra mới chưa thử với máy chủ thật.
  - Nút Back mới thử trên Chrome máy tính, chưa thử trên Android thật và iPhone (vuốt mép).
  - Nút "Xóa dữ liệu đã lưu trên máy chủ" chỉ xóa ví và bản lưu (VAULT), chưa xóa hồ sơ bạn bè (PlayerBox); máy chủ chưa có lệnh xóa hộp này. Chưa đặt tên thì tên Google thành tên hiển thị (`heroName` ở `plaza/plaza.js`).
  - Chưa thử điện thoại thật, iPhone, bàn online hai người; nhạc Bonbon chưa ai nghe bằng tai; chưa thử mua Shop bằng tài khoản Google.
  - `server/test-room.mjs` hỏng chập chờn ở các ca kiểm hành vi ngẫu nhiên của bot; chạy lại thì đạt.
  - `audit-ui.js` còn báo chỗ có từ trước: Reef `.rTop`, Blocks `.bxPad`, sảnh Card thẻ cuộn dưới thanh đáy.
  - Từ trước: ví `lpWallet` có thể bị tab cũ ghi đè món đang trang bị; bảng điểm bạn bè cho thử thách ngày Bonbon chưa làm; Tip chưa có ở bàn online.
- **Chờ Sếp**: xem Đợt 1 trên điện thoại (nút, chuyển cảnh, nhận thưởng); nghe thử nhạc Bonbon.
- **Việc tiếp theo (theo thứ tự)**: 1. Đo trên điện thoại Android của Sếp (Đợt 7, phần đo đầu). 2. Đợt 2 LUMA SWIM (giữ Cá Bảy Màu làm mặc định).
- **Lệnh chạy và kiểm** (từ `C:\LUMALab\games\LUMA-PLAZA`): chạy thử `python -m http.server 8741 --bind 127.0.0.1`. Test (~15 giây): `PYTHONIOENCODING=utf-8 python C:\LUMALab\KHO-TRI-THUC\cong-cu\gon.py -- npm test`. Tăng phiên bản: `python tools/bump.py <tệp…>` và `--build` / `--poker`, rồi `node tools/kiem-tham-chieu.js`. Sinh nhạc: bật `poker/tools/am-thanh/chay_comfy.py` bằng python nhúng của ComfyUI, chạy `sinh.py`, xong nhớ tắt. Deploy máy chủ `cd server; npx wrangler deploy` (**xin Sếp từng lần**). Xem hiệu ứng có chuyển động và đo độ mượt: `node tools/xem-look.js <thư-mục-ảnh>` (Chrome ẩn).
- **Đừng vấp**: (1) `bonbon/core/levels.js` sinh tự động: sửa thiết kế trong `bonbon/tools/tao-man.js`. (2) Sảnh 3D ẩn mọi khối không có `userData.dyn` khi `room.glb` nạp xong: khối mới phải đánh dấu dyn; khu treo cao dùng trường `y` trong `STATIONS`. (3) Trong Bonbon không đặt biến CSS tên `--sh` (đụng khung `kit/phone.js`); dùng `--tsh`. (4) Khung trình duyệt bị ẩn thì RAF/animation chạy chậm: ảnh chụp lúc lớp phủ đang mờ dần trông như lỗi, chờ thêm rồi chụp lại. (5) Cache: xóa service worker + `fetch(url,{cache:'reload'})` đúng URL có `?v=`. (6) Luật Plaza: icon có sẵn, ít chữ, UI không đóng khung, phone-first; `kit/aaa.css` luật nút rất mạnh. (7) Nhiều phiên cùng repo: chỉ `git add` tệp của mình; không commit `server/BI-MAT.local.txt`, `.env`; không tiền thật. (8) `poker/game/skin.js` không sửa; sửa Poker nhớ tăng `BAN` ở `poker/sw.js`. (9) Windows trên máy Sếp đang tắt hiệu ứng động: mở Plaza trên máy tính này chỉ thấy bản mờ dần đơn giản; muốn xem chuyển động thì dùng điện thoại hoặc `tools/xem-look.js`. (10) Thêm liên kết sang trang khác thì gọi `LumaScene.go`, đừng `location.href`.
- **Đọc thêm khi cần**: `poker/docs/YEU-CAU-CODEX-SHOP.md` (phiếu ảnh Shop), `docs/KE-HOACH-BONBON.md` (kế hoạch + tiến độ Bonbon), `docs/YEU-CAU-CODEX-ANH.md` (phiếu ảnh + kết quả), `CLAUDE.md`, `docs/THIET-KE-UI.md`; lịch sử cũ ở `docs/LICH-SU-TRANG-THAI.md`.

## Hiện tại cũ (cập nhật 22/12/2026, bởi Claude — Plaza `lpz-v306`, Poker `lp-v124`)

- **Mục tiêu đang theo**: nâng cấp **chiều dọc** toàn Plaza lên tầm AAA (Sếp giao 22/12; mở rộng nội dung để sau). Kế hoạch: `docs/KE-HOACH-AAA.md` (Đợt 0–7).
- **Vừa xong**:
  - **Đợt 0 xong, commit `edbba95`, đã đẩy GitHub Pages**: web thật là `lpz-v306`, giá Shop khớp máy chủ (Bàn Ngọc lục bảo 280). Sửa: Swim cá mặc định = Cá Bảy Màu từ màn chờ (Sếp chốt, không có cá mặc định riêng; ai nuôi Bảy Màu thật thì được luôn kỹ năng); Sảnh 2D bỏ thanh trống và số phiên bản đè góc; tên ở sảnh Card đủ dấu; ngăn mini-game ẩn hẳn; Reef không cắt chữ dưới nút; tiêu đề vàng đủ dấu; không rung trước lần chạm đầu. `npm test` đạt trên đúng bản đã commit; xem ở 360×640, 390×844, 412×915.
  - Commit `aac6bb1` (Tip dealer 1/2/3 BB) và `0eafa64` (Bonbon bước 6). Tip trừ chip sau ván: đã xem thật, đúng.
  - Deploy máy chủ bản Shop mới: version `55f67eca-630b-4d8f-889e-246c14137cd9`, trang gốc trả 200. Bản trước để quay lui: `43821550-3a51-4308-b378-e4cdabe7800c`. Chưa thử mua thật bằng tài khoản Google.
  - Nhạc nền Bonbon: `bonbon/audio/bgm-ban-do.m4a` (62,5 giây), `bgm-choi.m4a` (86,5 giây), sinh bằng ACE-Step (`bonbon/tools/nhac.json`, `lam_nhac.py`). Kiểm trên trình duyệt: chuyển bài, tắt, bật lại đúng. `npm test` đạt.
  - Rà chạy thật toàn Plaza ở 390×844, viết `docs/KE-HOACH-AAA.md`.
- **Đang dở / chưa kiểm**:
  - **Nhấn giữ biểu tượng hiện thông tin (CHƯA COMMIT, đã kiểm, `lpz-v307` / `lp-v125`)**: `kit/hold-tip.js` nạp ở cả 7 trang; tên lấy từ `aria-label`/`title`, lời giải thích ở bảng `MO_TA` trong tệp đó. Kiểm: `node tools/thu-nhan-giu.js` (cảm ứng thật của Chrome, 33 bước, ~15 giây), tìm biểu tượng thiếu tên bằng `tools/audit-tip.js`. Kèm: `kit/lang/en-chung.js`, `poker/game/nem.js`, `fish/game/fish.js` (lớp `ic-bowl`/`ic-clock`), thẻ script và `?v=` ở các trang HTML, `sw.js`, `poker/sw.js`. Chưa thử trên điện thoại thật.
  - `server/test-room.mjs` hỏng chập chờn ở các ca kiểm hành vi ngẫu nhiên của bot (treo máy, thời gian nghĩ, số câu chat): mỗi lần chạy hỏng một ca khác nhau.
  - `audit-ui.js` còn báo ở chỗ đã có từ trước: Reef `.rTop` (lưới hai hàng), Blocks `.bxPad` (cụm phím), sảnh Card thẻ cuộn dưới thanh đáy.
  - Nhạc Bonbon chưa ai nghe bằng tai. Chưa thử điện thoại thật, iPhone, bàn online hai người.
  - Từ trước: ví `lpWallet` có thể bị tab cũ ghi đè món đang trang bị; bảng điểm bạn bè cho thử thách ngày Bonbon chưa làm; Tip chưa có ở bàn online.
- **Chờ Sếp**: duyệt Đợt 1 LUMA Look; nghe thử nhạc Bonbon trên web thật.
- **Việc tiếp theo (theo thứ tự)**: 1. Đợt 1 LUMA Look (`docs/KE-HOACH-AAA.md`). 2. Đợt 2 LUMA SWIM (giữ Cá Bảy Màu làm mặc định).
- **Lệnh chạy và kiểm** (từ `C:\LUMALab\games\LUMA-PLAZA`): chạy thử `python -m http.server 8741 --bind 127.0.0.1`. Test (~15 giây): `PYTHONIOENCODING=utf-8 python C:\LUMALab\KHO-TRI-THUC\cong-cu\gon.py -- npm test`. Tăng phiên bản: `python tools/bump.py <tệp…>` và `--build` / `--poker`, rồi `node tools/kiem-tham-chieu.js`. Sinh nhạc: bật `poker/tools/am-thanh/chay_comfy.py` bằng python nhúng của ComfyUI, chạy `sinh.py`, xong nhớ tắt. Deploy máy chủ `cd server; npx wrangler deploy` (**xin Sếp từng lần**).
- **Đừng vấp**: (1) `bonbon/core/levels.js` sinh tự động: sửa thiết kế trong `bonbon/tools/tao-man.js`. (2) Sảnh 3D ẩn mọi khối không có `userData.dyn` khi `room.glb` nạp xong: khối mới phải đánh dấu dyn; khu treo cao dùng trường `y` trong `STATIONS`. (3) Trong Bonbon không đặt biến CSS tên `--sh` (đụng khung `kit/phone.js`); dùng `--tsh`. (4) Khung trình duyệt bị ẩn thì RAF/animation chạy chậm: ảnh chụp lúc lớp phủ đang mờ dần trông như lỗi, chờ thêm rồi chụp lại. (5) Cache: xóa service worker + `fetch(url,{cache:'reload'})` đúng URL có `?v=`. (6) Luật Plaza: icon có sẵn, ít chữ, UI không đóng khung, phone-first; `kit/aaa.css` luật nút rất mạnh. (7) Nhiều phiên cùng repo: chỉ `git add` tệp của mình; không commit `server/BI-MAT.local.txt`, `.env`; không tiền thật. (8) `poker/game/skin.js` không sửa; sửa Poker nhớ tăng `BAN` ở `poker/sw.js`.
- **Đọc thêm khi cần**: `poker/docs/YEU-CAU-CODEX-SHOP.md` (phiếu ảnh Shop), `docs/KE-HOACH-BONBON.md` (kế hoạch + tiến độ Bonbon), `docs/YEU-CAU-CODEX-ANH.md` (phiếu ảnh + kết quả), `CLAUDE.md`, `docs/THIET-KE-UI.md`; lịch sử cũ ở `docs/LICH-SU-TRANG-THAI.md`.

## Hiện tại cũ (cập nhật 22/12/2026, bởi Claude — Plaza `lpz-v304`, Poker `lp-v122`)

- **Mục tiêu đang theo**: hoàn thiện game mới **LUMA BONBON** (`bonbon/`, kế hoạch + tiến độ từng bước ở `docs/KE-HOACH-BONBON.md`); song song làm đẹp **LUMA CARD** (Poker): Shop mới, bàn chơi gọn, Tip dealer. Sếp duyệt commit theo từng mốc.
- **Vừa xong (Bonbon bước 1–7, đã kiểm)**:
  - Lõi `bonbon/core/match3.js` (ghép 3, viên xé/nổ/Cầu vồng, 6 kết hợp, băng/hộp/sô-cô-la/hạt cacao/kem, Nước cứu, Mưa Bonbon, Vàng theo sao mới, **thử thách ngày** `dailyLevel/claimDaily`), bot `bonbon/core/bot.js`, 40 màn `bonbon/core/levels.js` (**tệp sinh tự động** bởi `node bonbon/tools/tao-man.js`, ~75 giây).
  - Trang chơi `bonbon/index.html` + `bonbon/game/bonbon.js|bonbon.css|sound.js`: vuốt/chạm, diễn hoạt, âm thanh WebAudio, rung, **bản đồ màn uốn lượn 4 chương**, thẻ **Thử thách ngày** (mở sau màn 5, thắng lần đầu +3 Vàng, chơi lại cùng bàn), song ngữ `bonbon/lang/en.js`.
  - Ảnh Codex (`nguon/codex-anh-20261222/`, thư mục bị gitignore) đóng gói bằng `python -I bonbon/tools/anh/codex_vao_game.py` → `bonbon/img/{bonbons,things,bg,logo,menu-hero}.webp`, `img/zone-bonbon.webp`.
  - Sảnh 3D: đèn chùm bonbon + nhãn KẸO (`sanh3d/sanh3d.js`, khu `bonbon`, kiểu bay `rise`), vào game và lùi ra được. Sảnh 2D: thẻ LUMA BONBON (`plaza/plaza.js`, `core/plaza.js` có 5 game). `sw.js` có tệp Bonbon. Thanh dưới Plaza: biểu tượng Kho Vàng/Bạn bè mới; LUMA SWIM có logo ảnh.
  - Kiểm thật trong phiên: `npm test` ĐẠT (i18n 2416/2416, Plaza 10, Reef 15, Blocks 38, **Bonbon 42**, Swim 36, Poker 234, Server); audit-ui "KHÔNG THẤY LỖI CƠ BẢN" ở 360×640/390×844/412×915 cho Bonbon (bản đồ đầu/giữa/cuối, bàn chơi, màn thắng), Sảnh 2D, Swim; tiếng Anh `LpLang.missing()` rỗng; bot chơi thử thách ngày trên trình duyệt: thắng +3 Vàng vào ví chung, thua lưu kỷ lục, chơi lại ra đúng bàn.
- **Vừa xong (LUMA CARD / Poker, đã kiểm)**:
  - Commit `0534f18`: **Shop mới** 5 tầng độ hiếm (Thường→Thần thoại), 34 món + 3 bộ trọn gói, 3 món nổi bật đổi theo ngày UTC giảm 20%, xem chi tiết, ảnh Codex (`poker/img/`, nguồn `poker/nguon/shop-20261222/` bị gitignore). Dữ liệu thuần ở `poker/core/economy.js` (`TIERS`, `COSMETIC`, `BUNDLES`, `featured/price/buy/buyBundle`), giao diện `poker/game/shop.js`, máy chủ `server/src/wallet.js` (`buyBundle`, op `bundle`). Huy hiệu cấp ở ghế dời xuống giữa dưới ảnh. Commit `4bfcb35`: nhãn CALL/ĐẾN LƯỢT/FOLD cân giữa trên đầu ảnh (`kit/aaa.css`).
  - **Tip dealer 1/2/3 BB (CHƯA COMMIT)**: chạm Tip → 3 đồng xu vàng 1BB/2BB/3BB xổ dưới nút (`#tipPick`, `poker/game/extra.js` cuối tệp + cuối `poker/game/game.css`); mức càng cao càng nhiều chip bay, mưa xu, mức 3 có pháo giấy + dealer sáng; dealer báo cả bàn trong bong bóng ("…/ Tip 3BB · 300"), 0–2 người trong bàn phản ứng. Chip trừ sau ván (`G.tipQ`, logic cũ). Chỉ bàn thường offline (`G.mode==='cash'`); bàn online chưa có (cần máy chủ).
  - Kiểm thật: `npm test` ĐẠT (i18n 2422/2422, Poker 234, Server 79 + 55); audit-ui "KHÔNG THẤY LỖI CƠ BẢN" ở 3 cỡ cho Shop (6 tab + bảng chi tiết), bàn chơi, bảng Tip mở; đo nhãn hành động lệch 0px; bấm thử Tip 2BB/3BB: `G.tipQ` đúng, dealer nói, có phản ứng.
- **Đang dở / chưa kiểm**:
  - **Tip chưa commit**: `poker/game/extra.js`, `poker/game/game.css`, `poker/lang/en-ui.js`, `poker/index.html`, `poker/sw.js` (BAN `lp-v122`). Chưa xem trừ chip sau ván bằng mắt. Máy chủ chưa deploy bản Shop mới (mua bằng Chip/giảm giá/bộ trọn gói lên VAULT; chưa deploy thì mua cục bộ rồi đồng bộ). Giá Shop là giá tạm. Ví `lpWallet` có thể bị tab cũ ghi đè món đang trang bị (đã giữ `owned` bằng `keepOwned()`, `eq`/thống kê chưa).
  - **Bước 6 CHƯA COMMIT** (chờ Sếp): `bonbon/core/match3.js`, `bonbon/game/bonbon.js`, `bonbon/game/bonbon.css`, `bonbon/index.html`, `bonbon/lang/en.js`, `bonbon/selftest.js`, `docs/KE-HOACH-BONBON.md`, `index.html`, `sanh3d/index.html`, `sw.js` (bump `lpz-v304`). Các tệp `poker/` là của phiên LUMA CARD: phiên Bonbon **đừng git add** chúng (và ngược lại).
  - Chưa thử trên **điện thoại thật** (âm thanh, rung, FPS Sảnh 3D có đèn chùm, Android). Chưa có nhạc nền Bonbon. Bảng điểm bạn bè cho thử thách ngày chưa làm (cần thêm vào `server/` PlayerBox + deploy).
  - Viên xé dọc = ảnh viên xé ngang xoay 90° (viên giọt nước trông nằm ngang). Chưa dùng ảnh Codex: `chandelier.png`, `zone-reef.png`, `i6-wheel.png`, `i6-bonbon.png`.
  - Sảnh 3D: `#btnChip`/`#btnGold` chỉ cao 34px (audit-ui báo, có từ trước, chưa sửa).
  - Từ trước (chưa đổi): chat bàn/nhắn tin/banner bạn bè chưa thử với 2 tài khoản thật; nền bảng Chat Poker 50% + blur chờ Sếp xem trên máy thật.
- **Chờ Sếp**: duyệt commit Tip dealer (thử ở `http://localhost:8741/poker/index.html` → vào phòng → chạm Tip); cho phép deploy máy chủ Shop; duyệt commit bước 6; chơi thử `http://localhost:8741/bonbon/index.html` (hoặc chạm đèn chùm KẸO ở Sảnh 3D) để chỉnh cảm giác độ khó (bot giỏi hơn người mới); chọn Khay quà / Viên vàng lá (cơ chế riêng thứ 2, `docs/KE-HOACH-BONBON.md` mục 4–5).
- **Việc tiếp theo (theo thứ tự)**: 1. Commit Tip dealer và bước 6 Bonbon (nếu Sếp duyệt, mỗi phiên tệp của mình). 1b. Deploy máy chủ Shop khi Sếp cho phép; Tip cho bàn online (máy chủ trừ chip + phát sự kiện cả phòng). 2. Nhạc nền Bonbon (WebAudio hoặc `.m4a` giống `blocks/tools/lam_nhac.py`, theo `lpPrefs.music`, chỉ chạy sau lần chạm đầu). 3. Bảng điểm bạn bè thử thách ngày (máy chủ, xin Sếp trước khi deploy). 4. Bước 8: đo FPS Android (Sảnh 3D `?fps`, Bonbon). 5. Việc cũ của Plaza: thử 2 tài khoản bạn bè, `docs/KE-HOACH-NANG-CAP.md`, `docs/KE-HOACH-CARD.md`.
- **Lệnh chạy và kiểm** (từ `C:\LUMALab\games\LUMA-PLAZA`): chạy thử `python -m http.server 8741 --bind 127.0.0.1` (Plaza 2D `/index.html?lobby=2d`, Sảnh 3D `/sanh3d/index.html`, Bonbon `/bonbon/index.html`, Poker `/poker/index.html`). Test tất cả (~15 giây): `PYTHONIOENCODING=utf-8 python C:\LUMALab\KHO-TRI-THUC\cong-cu\gon.py -- npm test`; riêng Bonbon `node bonbon/selftest.js` (~4 giây). Sinh lại 40 màn: `node bonbon/tools/tao-man.js` (`--xem` để chỉ in). Tăng phiên bản: `PYTHONIOENCODING=utf-8 python tools/bump.py <tệp…>` và `--build`, rồi `node tools/kiem-tham-chieu.js`. Kiểm UI: `eval(await (await fetch('/tools/audit-ui.js',{cache:'reload'})).text())` ở 3 cỡ. Deploy máy chủ `cd server; npx wrangler deploy` (**xin Sếp từng lần**).
- **Đừng vấp**: (1) `bonbon/core/levels.js` sinh tự động: sửa thiết kế trong `bonbon/tools/tao-man.js`. (2) Sảnh 3D ẩn mọi khối không có `userData.dyn` khi `room.glb` nạp xong: khối mới phải đánh dấu dyn; khu treo cao dùng trường `y` trong `STATIONS`. (3) Trong Bonbon không đặt biến CSS tên `--sh` (đụng khung `kit/phone.js`); dùng `--tsh`. (4) Khung trình duyệt bị ẩn thì RAF/animation chạy chậm: ảnh chụp lúc lớp phủ đang mờ dần trông như lỗi, chờ thêm rồi chụp lại. (5) Cache: xóa service worker + `fetch(url,{cache:'reload'})` đúng URL có `?v=`. (6) Luật Plaza: icon có sẵn, ít chữ, UI không đóng khung, phone-first; `kit/aaa.css` luật nút rất mạnh. (7) Nhiều phiên cùng repo: chỉ `git add` tệp của mình; không commit `server/BI-MAT.local.txt`, `.env`; không tiền thật. (8) `poker/game/skin.js` không sửa; sửa Poker nhớ tăng `BAN` ở `poker/sw.js`.
- **Đọc thêm khi cần**: `poker/docs/YEU-CAU-CODEX-SHOP.md` (phiếu ảnh Shop), `docs/KE-HOACH-BONBON.md` (kế hoạch + tiến độ Bonbon), `docs/YEU-CAU-CODEX-ANH.md` (phiếu ảnh + kết quả), `CLAUDE.md`, `docs/THIET-KE-UI.md`; lịch sử cũ ở `docs/LICH-SU-TRANG-THAI.md`.

## Hiện tại cũ (đến `lpz-v304`, dời xuống 22/12/2026 khi bàn giao)

- **Game mới LUMA BONBON (ghép 3, chủ đề sô-cô-la, Sếp duyệt 22/12)**: kế hoạch `docs/KE-HOACH-BONBON.md`. Bước 1–3 xong (bước 3: âm thanh WebAudio + hiệu ứng nổ, rung): lõi `bonbon/core/match3.js` + 6 màn mẫu + `bonbon/selftest.js` 39 ca (trong `npm test`); trang chơi được `/bonbon/index.html` (vuốt, diễn hoạt, gợi ý, Nước cứu, chọn màn, thắng/thua/chơi lại, song ngữ), audit-ui sạch 3 cỡ. Chưa: nhạc nền, hình thật, đèn chùm Sảnh 3D, thêm vào `sw.js`; chưa thử trên điện thoại thật. Bước 4: ảnh tạm AI cục bộ đã gắn, Sếp chê chưa đẹp → phiếu cho Codex `docs/YEU-CAU-CODEX-ANH.md` (Bonbon 31 tệp + Plaza 6 tệp: thẻ Reef đúng chủ đề, logo Swim, 4 biểu tượng i6). **Bước 5 xong**: bot `bonbon/core/bot.js` + công cụ tự chỉnh độ khó `bonbon/tools/tao-man.js` sinh 40 màn (4 chương, đường khó răng cưa 97% → ~60% bot thắng), màn chọn màn cuộn 4 chương. `tools/audit-ui.js` giờ bỏ qua nút bị lớp phủ che hoặc cuộn khuất (vẫn bắt nút đè nút). **Bước 4 (ảnh Codex) + bước 7 xong** (`lpz-v303`): ảnh Codex đã gắn vào Bonbon (viên thường/xé/nổ, chướng ngại, kem, nền, logo); đèn chùm bonbon + nhãn KẸO ở Sảnh 3D bay vào/ra được; thẻ Sảnh 2D; `sw.js` có Bonbon; thanh dưới Plaza dùng biểu tượng Kho Vàng/Bạn bè mới; LUMA SWIM có logo ảnh. **Bước 6 xong** (`lpz-v304`): bản đồ màn uốn lượn 4 chương + Thử thách ngày (màn chung theo ngày, +3 Vàng khi thắng lần đầu, lưu kỷ lục). Tiếp: nhạc nền, bảng điểm bạn bè cho thử thách ngày (cần máy chủ + Sếp cho deploy), bước 8 (đo trên Android). Chưa thử trên điện thoại thật.
- **Mới nhất (v296 → v301, chưa commit lúc viết)**: **song ngữ Việt/Anh** toàn Plaza + mọi game con (Cài đặt → Tiếng Việt / English), **chọn cách viết số** 19.000 / 19,000 (mặc định dấu chấm). Lõi `kit/i18n.js`, từ điển ở `kit/lang/`, `poker/lang/`, `<game>/lang/`; công cụ `tools/i18n-quet.js` quét 2.286 câu (100%), đã nằm trong `npm test`. Đã thử bằng trình duyệt tiếng Anh: Sảnh 2D + 6 bảng nổi, Poker (sảnh, 4 tab, Hồ sơ, bàn chơi, AI Tool), Blocks, Swim, Reef → `LpLang.missing()` rỗng sau khi bổ sung. Nút Google đổi ngôn ngữ theo game. **Số Chip/Vàng ở thanh trên** (Sảnh 3D, 2D, Poker) đổi sang màu đặc sáng (trước dùng dải màu cắt theo chữ → một số Android vẽ tối, Sếp báo). **Nút về Plaza** một kiểu chung cho Blocks/Swim/Reef/Poker (mũi tên vẽ + PLAZA, 44px, luật ở cuối `kit/aaa.css`). Blocks: "Hướng dẫn 0/4" → icon bóng đèn + 0/4 (trước bị cắt chữ).
  - Chưa kiểm: tiếng Anh ở Sảnh 3D (nhãn khu), trang `cai-dat.html`/`privacy.html`, các kịch bản Luyện tập + luật chơi Poker từng trang, chữ dài tràn ở vài bảng hiếm mở; số rút gọn "19.8K" vẫn dùng dấu chấm thập phân ở mọi chế độ (chưa hỏi Sếp). `server/test-room.mjs` "bot có lúc treo máy" thỉnh thoảng lỗi (test ngẫu nhiên của phần bot giống người, phiên khác).

- **Mục tiêu đang theo**: làm mọi màn của Plaza và các game con **tinh tế, ít chữ, thay chữ bằng icon, phone-first**, rồi thêm tính năng xã hội cho bạn bè (online, nhắn tin, chat bàn, gọi thoại qua Messenger/Zalo). Sếp (gọi "Sếp", trả lời tiếng Việt dễ hiểu) duyệt commit + push sau mỗi mốc xong.
- **Vừa xong (v248 → v292, đã kiểm)**: chi tiết từng bước nằm trong mục "Hiện tại cũ" dưới LICH-SU (các dòng v248…v292). Tóm tắt:
  - Phân cấp thị giác + icon thay chữ: sảnh 2D, thẻ game, màn chờ/kết thúc Swim + Blocks, Reef (bể, Cửa hàng, Đơn hàng, Sách cá), mọi bảng nổi Plaza (Kho Vàng, Bạn bè, Cài đặt, Hồ sơ, Nhiệm vụ, Điểm danh, Vòng quay + Rương, hộp thông tin game, hướng dẫn lần đầu), HUD Blocks, sảnh LUMA CARD. Bộ icon chung `kit/icons.js` (`LpIc(tên)`), CSS chung `kit/ready.css`.
  - Thanh trên to hơn ở sảnh 2D, Sảnh 3D và sảnh Poker (cao 78, tên 18, ví 17–19).
  - **Bạn bè**: thẻ bạn gọn (online lần cuối, Chip/Vàng, mode đã chơi, hoạt động gần đây; mục bấm để mở), banner thả từ trên xuống khi bạn lên/xuống mạng hoặc có tin (`plaza/plaza.js` `frBanner`, và `kit/friends-live.js` cho Blocks/Swim/Reef/Poker), **nhắn tin 1-1** (tab Bạn bè, 300 ký tự, giữ 80 tin), **chat trong bàn Poker** (lưu 60 tin, nối vào khung chat có sẵn `#chatP`, bong bóng cạnh ghế), **gọi thoại = mở Messenger/Zalo của bạn** (Hồ sơ nhập `m.me/…`/số Zalo, khóa `ct`, chỉ bạn bè thấy; Sếp quyết **không tự làm voice/TURN**).
  - Kiểm: `npm test` ĐẠT (Plaza 10, Reef 15, Blocks 38, Swim 36, Poker 182, Server 68 + 55), `audit-ui` sạch ở 360×640 / 390×844 / 412×915 cho các màn đã sửa. Máy chủ **đã deploy 22/12** (Worker version `722aca6d-222d-448b-9e81-b3e4e44d7502`).
- **Chưa kiểm / dở (nói thẳng)**: chưa thử trên **điện thoại thật** (âm thanh, rung, FPS Android); chat bàn / nhắn tin / banner / Vàng trên thẻ bạn / liên hệ gọi thoại **chưa thử với 2 tài khoản thật** (chỉ thử bằng máy chủ giả trong trình duyệt + test Node); bàn Poker + Shop/Hạng/Mini **đã gọn (v293)**: rời bàn = mũi tên, thông tin bàn = icon Chip + `50/100 #ván`, bỏ chữ "Mời" ở ghế trống, Tip có icon Chip, nhãn AI TOOL = icon, thanh dưới bỏ chữ "Poker", menu "…" tự đóng và ẩn khi bảng mở, tab/nút đóng trong bàn 44px; **cố ý giữ** FOLD/CALL/RAISE (thuật ngữ Poker), tên mục trong menu "…", tab danh mục Shop, chữ phụ Mini; **v295** gọn nốt Hồ sơ Poker (Vàng = icon, nhãn thống kê ngắn, Xem lại bài `#ván` + icon AI), Mua vào (icon Chip thay Blind/Số dư, công tắc không còn dòng phụ), Máy xèng (Ví = icon Chip), Đoán lá; nền bảng Chat trong bàn mờ 50% + blur 6px (Sếp yêu cầu 50%, em thêm blur vì không có thì ghế/chip phía sau chen vào icon — chờ Sếp duyệt trên máy thật); Sảnh 3D còn nhãn tên khu bằng chữ (cố ý giữ); thông báo bạn bè mới thăm dò mỗi 30 giây (chưa có đẩy thật); tab Thành tựu dùng chung dòng Nhiệm vụ nên chưa chỉnh riêng.
- **Chờ Sếp**: chơi thử trên điện thoại thật; thử nhắn tin/chat bàn với một người bạn thật; chốt có muốn bỏ chữ tên khu ở Sảnh 3D không.
- **Việc tiếp theo (theo thứ tự)**: 1. Sếp xem nền bảng Chat (50% + blur) trên điện thoại; khi sửa mã Poker nhớ: `poker/game/skin.js` **không sửa**, tăng `BAN` ở `poker/sw.js` + `?v=`. 2. Thử hai tài khoản: nhắn tin, banner online/offline, chat bàn, nút Messenger/Zalo, thẻ bạn có Vàng. 3. Đo hiệu năng Android (Swim `?fps`, Sảnh 3D). 4. Phần còn lại của `docs/KE-HOACH-NANG-CAP.md` và `docs/KE-HOACH-CARD.md`; `docs/KE-HOACH-CHAT.md` (thông báo ngoài Plaza đã làm; chat bàn đã làm; voice đã đổi thành link Messenger/Zalo).
- **Lệnh chạy và kiểm**: chạy thử `python -m http.server 8741 --bind 127.0.0.1` ở thư mục dự án (Plaza 2D: `/index.html?lobby=2d`, Poker `/poker/index.html`). Test tất cả (~8 giây): `PYTHONIOENCODING=utf-8 python D:\DUY.LUMA\LUMALab\KHO-TRI-THUC\cong-cu\gon.py -- npm test`. Tăng phiên bản sau mỗi sửa: `PYTHONIOENCODING=utf-8 python tools/bump.py --build [--poker] <tệp…>` rồi `node tools/kiem-tham-chieu.js` (kiểm tham chiếu, `?v=`, `#lpVer` == `BAN` trong `sw.js`). Kiểm giao diện: nạp `tools/audit-ui.js` bằng `eval(await (await fetch('/tools/audit-ui.js',{cache:'reload'})).text())` trong trang, ở 3 cỡ điện thoại. Deploy máy chủ: `cd server; npx wrangler deploy` (**cần Sếp cho phép từng lần** — hệ thống chặn lệnh deploy nếu chưa được cho phép rõ).
- **Đừng vấp**: (1) Luật Sếp: dùng **icon có sẵn** của Plaza (Vàng `img/gold.webp`/`.goldI`, Chip `img/chip.webp`/`.chipI`), không tự vẽ icon cho cùng thứ; chỉ giữ chữ khi không thể rút gọn/thay bằng icon; chi tiết phụ giấu sau nút ⓘ hoặc chú thích khi chạm giữ; UI không đóng khung (chữ nổi, gạch chân). (2) `kit/aaa.css` có luật nút rất mạnh → dùng `html body …` chuỗi id hoặc `!important`. (3) Trình duyệt giữ cache sau sửa: xóa service worker + cache rồi `fetch(url,{cache:'reload'})` đúng URL có `?v=`; thử trong iframe cỡ điện thoại. (4) Không commit `server/BI-MAT.local.txt`, `.env`; không dùng tiền thật/chuyển tiền giữa người chơi (vì vậy tin nhắn **không đính kèm quà/tiền**). (5) `audit-ui` (v293 đã bỏ qua bảng đóng mờ 0/trượt ra ngoài màn) còn báo giả đã biết: "TRÀN RA NGOÀI MÀN" ở FOLD/CALL/RAISE khi đo lúc hàng nút đang trượt lên (đo lại sau 1 giây), "ĐÈ NHAU" giữa bảng nổi và thứ nằm dưới nó, emoji lệch tâm ~1px ở tab Chat, `.bxPad`, "ĐÈ NHAU/TRÀN RA NGOÀI MÀN" ở thẻ game dưới thanh nav, "XONG", `.rTop`, `.fBar.hungry`, `.vrow`. (6) Khi nhiều phiên cùng sửa một repo, chỉ `git add` tệp của mình. (7) Cuối mỗi mốc: cập nhật phần này, commit + push (Sếp luôn duyệt).
- **Đọc thêm khi cần**: `CLAUDE.md` (luật dự án), `docs/THIET-KE-UI.md` (6 luật phân cấp thị giác + kiểm kê màn), `docs/KE-HOACH-CHAT.md`, `docs/KE-HOACH-CARD.md`, `docs/KE-HOACH-NANG-CAP.md`, `server/src/friends.js` (bạn bè, tin nhắn, `ct`, hoạt động `diffAct`), `server/src/room.js` (`chat`), `kit/friends-live.js`, `poker/game/chat.js`.
- **Bộ nhớ Claude của dự án** (`C:\Users\Admin\.claude\projects\C--LUMALab-games-LUMA-PLAZA\memory\`) đã có: phone-first, luật Vàng Blocks, kiểm UI trước khi báo, UI không đóng khung, icon thay chữ, icon có sẵn.

## Hiện tại cũ (đến `lpz-v292`, dời xuống lịch sử 22/12/2026 khi bàn giao)

- **Git & deploy**: `master` đã push đến `lpz-v210`; commit `lpz-v211` (nhạc thích ứng + tài liệu) push cùng bản bàn giao này. Web live https://luma-plaza.github.io. Server deploy lại 22/12 (Worker version `a85ef12e-2e02-4a91-847e-8c550befdc9d`, chỉ thêm khóa thống kê `bs bu bd by`). Cache: `sw.js` `BAN='lpz-v211'`, `poker/sw.js` `lp-v70`; Blocks: `blocks.js?v=114`, `tetris.js?v=7`, `bot.js?v=1`, `blocks.css?v=108`.
- **Vừa xong** (`npm test` ĐẠT hết: Plaza 10, Reef 15, Blocks 38, Swim 28, Poker 151, Server 61 + 35; kế hoạch ở `docs/KE-HOACH-BLOCKS.md` §11):
  - v204 Đợt B: T-spin + back-to-back, gravity theo cấp, chế độ Sprint / Ultra / Zen / Thử thách ngày.
  - v206 Đợt C: hướng dẫn tương tác 4 bài, thành tích Blocks, nền theo cấp, ký hiệu khối cho người khó phân biệt màu.
  - v208 Đợt D: **Đấu bot** (hàng rác, bot Dễ/Vừa/Khó ở `blocks/core/bot.js`, bàn bot nhỏ, thanh rác đỏ).
  - v209: Vàng cho Thử thách ngày (theo mốc điểm) và Đấu bot (thắng Dễ/Vừa/Khó +1/+2/+3, tối đa 3 trận thưởng/ngày, trong trần 35/ngày, `B.claimVersus`); bộ ngọc **Neon 30 Vàng / Kim loại 40 Vàng** ở Trang trí bàn (`B.SKINS`, vẽ bằng canvas).
  - v210: **bảng điểm bạn bè** trong tab Bạn bè của Plaza (Marathon / Hôm nay / Sprint / Ultra, có cả mình), dữ liệu qua thống kê công khai `bs bu bd by`.
  - v211: nhạc thích ứng (bàn sắp đầy: nhạc nhỏ 40%, nhanh +5%).
  - v212: nút Back của điện thoại trong Reef/Blocks/Swim/Poker hỏi "Về sảnh Plaza?" (`kit/confirm.js`, mục lịch sử đệm `lpGuard`); đã bỏ `bake_*.png`, `room.blend` khỏi Git (còn trên máy, vào `.gitignore`); commit lớp `aaa.css` "ĐỘ ĐỌC" (`?v=159`).
  - v284: **Bạn bè: thời gian online + mode + hoạt động**. Máy chủ (`server/src/friends.js`): `pubOf`/`view` trả thêm `seen` (lần cuối thấy) và `act` (tối đa 6 hoạt động, máy chủ tự so thống kê cũ/mới khi `hello`: kỷ lục Blocks/Sprint/Ultra/Swim, lên cấp Reef, thành tựu, ván Poker; cùng loại trong 30 phút gộp), thêm khóa thống kê `bm` (mode Blocks đã chơi, bit) và `sm` (Swim). Máy khách: hàng bạn hiển thị "Online 25 phút trước"; thẻ chi tiết có mục Hoạt động (mode đã chơi theo game + danh sách hoạt động có thời gian). Đã deploy 22/12 (Worker version `8ab65a91-f967-4986-b4ec-781ea497d0dc`).
  - v283: Hộp thông tin game = icon đồng hồ + "+Vàng"; hướng dẫn lần đầu (TOUR_2D) rút còn 1 câu mỗi bước; index.html nạp `kit/icons.js`.
  - v282: **Blocks HUD bằng icon**: Điểm (sao) / Dòng / Kỷ lục (cúp, đồng hồ…) / Giữ / Kế tiếp / Cấp / Vàng ngày là icon, mốc thưởng `1.500 ›+1●`, nhãn nút điều khiển bỏ chữ (còn aria-label). `kit/icons.js` thêm star, trophy, hold, next.
  - v281: **Quét chữ Plaza + Reef + chữ to hơn**: bỏ khối giới thiệu cuối sảnh, nhãn "Kiếm Vàng" thành icon, "Nhận tất cả" / thành tựu / hạn mức đồng bộ dùng icon Vàng-Chip, thanh đáy chỉ hiện chữ ở thẻ đang chọn, nút Sảnh 3D/2D là icon + "3D"/"2D", bỏ câu "Chạm vào một khu" ở Sảnh 3D. **Thanh trên (sảnh 2D và 3D) to hơn**: cao 78px, avatar 56, tên 18, cấp 13 ("Cấp 3", bỏ "Plaza · Khách"), ví 34px số 19; nhãn khu 3D 13,5, ô Vàng/Chip có vùng chạm mở rộng. Reef: Cửa hàng (thẻ cá = ảnh + tên + ảnh thức ăn · đồng hồ · giá bán + nút giá/khóa; ⓘ hướng dẫn; tab Cá giống/Trang trí là icon), Đơn hàng (×số · tiến độ · thưởng · nút giao icon, 3 chấm thưởng), Sách cá bỏ nhãn chữ.
  - v275: **Hàng "việc hôm nay"** ở sảnh thay 3 biểu ngữ chữ (Điểm danh / Vòng quay / Hành trình tân thủ) bằng 3 ô icon + số (lịch `0/31 +1●`, vòng quay + chấm số lượt, sao `n/6` khi còn hành trình); chi tiết nằm ở `title`/`aria-label`. Vòng quay vẽ ảnh Vàng/Chip có sẵn (`img/gold.webp`, `img/chip.webp`) thay cho chữ — luật Sếp: **dùng đúng icon có sẵn của Plaza, không tự vẽ icon riêng cho cùng thứ**; và chỉ giữ chữ khi không thể rút gọn/thay bằng icon.
  - v271: **Vòng quay & Rương dùng biểu tượng**: gợi ý "Kéo vòng để quay" kèm icon tay; nút quay dự phòng là icon ↻ (ẩn khi đã quay); kết quả = dấu tích + "+1 Vàng"; tiêu đề Rương là icon rương; rương chỉ còn hình (tên và "Chạm để mở" bỏ, mở xong hiện phần thưởng); bỏ 2 dòng phụ đề; dòng biểu ngữ ngoài sảnh "Còn N lượt hôm nay". audit-ui sạch 3 cỡ ở cả hai trạng thái (đã quay / chưa quay). Vòng quay vẽ icon đồng Vàng / chip / sao thay chữ VÀNG, CHIP, JACKPOT (`lkIcon`).
  - v266: **Nhiệm vụ + Điểm danh dùng biểu tượng**. Nhiệm vụ: mỗi dòng = ảnh tròn của game (không còn chữ tên game) + tên việc 1 dòng + thanh tiến độ mảnh + 1 nút gộp thưởng và hành động (`+2● ›` đi làm, `+1●` vàng = nhận, dấu tích = đã nhận); bỏ đoạn giới thiệu, "Hôm nay 0/4", nút Hướng dẫn thành icon ?. Điểm danh: pill icon (✓ 0/31, ↺ 6/6), ô bỏ lỡ chỉ có ↺ (không còn chữ "BÙ +1" lặp), ô tương lai chỉ có số (trừ ô thưởng lớn), ghi chú điểm danh bù giấu sau ⓘ, nút "Điểm danh +1●". Nút Đóng `.ox` 44px. Chưa làm: tab Thành tựu (dùng chung qRow nên đã đổi một phần), Vòng quay, Sảnh 3D.
  - v260: **Chọn cá bằng hình** ở màn chờ Swim (vòng tròn cuộn ngang, ảnh cá từ `fish/sprites`, cá chọn có vòng vàng + tên và kỹ năng 1 dòng; dòng giới thiệu đổi thành "Chọn cá để nhận kỹ năng thưởng"). **Bảng nổi Plaza dùng biểu tượng**: Kho Vàng (số dư to không nhãn, giải thích giấu sau nút ⓘ, hàng đổi chỉ icon+số), Bạn bè (mã to + icon chép/chia sẻ/kết bạn), Cài đặt (5 công tắc là icon sáng vàng khi bật, 2 thanh âm lượng có icon, 3 lối Toàn màn hình/Góp ý/Ghi công icon + nhãn nhỏ), Hồ sơ (nút lưu tên = dấu tích, thành tựu = icon cúp, bỏ vài dòng chú thích); nút Đóng .px nâng 44px. Chưa làm: Nhiệm vụ, Thành tựu, bảng Điểm danh, Vòng quay.
  - v256: **Màn kết thúc ván Swim + Blocks** theo phân cấp (nhãn nhỏ / KỶ LỤC MỚI vàng → số lớn → hàng biểu tượng có số → nguyên nhân + mẹo (Swim) → Vàng hôm nay → 1 nút CHƠI LẠI → chữ nhạt Đổi chế độ / Về Plaza). Bộ biểu tượng chung `kit/icons.js` (`LpIc(tên)`), CSS chung `kit/ready.css` (Swim cũng nạp). Reef: thẻ cá "Đói — cần 1 Cám Tảo" → biểu tượng bát + ảnh thức ăn; "Còn 3p · ăn Tảo (0/2)" → đồng hồ + giờ + ảnh thức ăn + 0/2. `LUMA_SWIM.over()` để thử màn kết thúc. Còn chữ nhiều: bảng nổi hồ sơ/Kho Vàng/Nhiệm vụ/Bạn bè/Cài đặt, Cửa hàng + Đơn hàng Reef, Sảnh 3D, Poker.
  - v254: **Màn Bể cá (Reef) dùng biểu tượng thay chữ**: nhãn cá đói = biểu tượng bát (không còn chữ "Đói"), cá sẵn sàng bán chỉ còn "+giá"; hàng "Cho ăn" hiện biểu tượng bát + số cá đói (dấu tích khi no); Trang trí bể = biểu tượng cọ, Mở ô = biểu tượng lưới + giá, hai nút chữ nhạt ngăn bằng vạch (hết nút vàng đặc); "6/6 ›" kèm biểu tượng cá thay "6/6 cá · Xem tất cả". Bộ `IC` trong `fish/game/fish.js`. Luật mới của Sếp: chỗ nào thay chữ bằng icon gọn được thì thay (bộ nhớ `icon-thay-chu`). Còn chữ: thanh đáy, thẻ Cá trong bể, Cửa hàng, Đơn hàng.
  - v253: **Màn chờ Blocks theo phân cấp thị giác**: chế độ là chữ + gạch chân, 1 dòng mô tả + 1 dòng kỷ lục/lượt; Marathon hiện "Vàng hôm nay x/35" + thanh, mốc thưởng giấu sau "Xem mốc thưởng"; BẮT ĐẦU là nút đặc duy nhất; Hướng dẫn / Trang trí / Cài đặt thành 3 chữ nhạt; cột Giữ/Tiếp/Cấp ẩn khi ở menu. CSS dùng chung ở `kit/ready.css` (Swim vẫn giữ bản riêng trong swim.css). **Reef chưa có màn chờ** — vào thẳng bể; cần Sếp chốt có sửa màn Bể cá không.
  - v248: **Sảnh Plaza 2D theo phân cấp thị giác**: mỗi thẻ game còn 3 bậc (tên to · 1 dòng trạng thái · nút VÀO CHƠI); bỏ nhãn ĐANG MỞ, Kiếm Vàng, phụ đề in hoa và đoạn mô tả. Dòng trạng thái: Poker "Poker · Sit & Go", Reef = việc gấp nhất (cá đói / sẵn sàng bán / còn bao lâu), Blocks/Swim = kỷ lục của mình (chưa chơi thì câu giới thiệu ngắn). Thẻ cao 168px. audit-ui chỉ còn báo nút nằm dưới thanh điều hướng khi cuộn (đã biết). Chưa làm: gộp banner Điểm danh + Vòng quay, Sảnh 3D, màn chờ Blocks/Reef.
  - v247: **Thiết kế lại phân cấp thị giác — thử ở màn chờ Swim** (`docs/THIET-KE-UI.md`: 6 luật + kiểm kê các màn + thứ tự làm). Màn chờ Swim còn 6 bậc: tiêu đề, chọn cá, Vàng hôm nay (số vàng to + thanh), BẮT ĐẦU, 3 lối phụ chữ nhạt, 1 dòng thống kê; mốc thưởng giấu sau "Xem mốc thưởng"; ẩn HUD phía sau menu. Chờ Sếp duyệt hướng này rồi áp cho sảnh Plaza 2D → Blocks/Reef → màn kết thúc → các bảng nổi.
  - v245: Swim: **normal map giả** cho mặt đường (`road_normal.webp` 33 KB, sinh từ lớp hạt cát; shader tính ánh sáng từ hướng nắng cố định, chỉ mức hd, 1 lần lấy mẫu thêm, không thêm lệnh vẽ) và **bóng mềm** dưới san hô/đá/cọc lưới/sứa/cá mập bằng một InstancedMesh (+1 lệnh vẽ, tối đa 40 bóng, mờ dần ở xa). Máy dev hd: 60 FPS, ~77 lệnh vẽ.
  - v244: **Swim đồ họa đẹp hơn không tăng lệnh vẽ**: nướng lại ảnh đường bằng Blender 5.3 ở 2048×1536 (`build_road.py`, thêm `-- sd` để nướng 1024), 34 KB; ảnh cũ giữ làm `road_bake_sd.webp`; lớp hạt cát lặp `road_detail.webp` nhân lên mặt đường (shader `onBeforeCompile`), lọc dị hướng 8. Hai mức `hd`/`sd`: tự chọn theo máy (RAM ≥4 GB và ≥6 nhân → hd), tự hạ xuống sd và nhớ (`lpSwimGfxAuto`) khi độ nét tụt ≤0,72; thanh "Đồ họa" Tự động/Nhẹ/Đẹp trong Cài đặt Swim (`lpPrefs.gfx`). Máy dev: hd 60 FPS, 70 lệnh vẽ. Chưa làm normal map, bóng mềm. Chưa thử Android yếu — cần Sếp gõ `?fps` đọc FPS.
  - v243: Swim: 8 đoạn lát đường (mặt đường, sỏi, dải lụa, dải trang trí hai bên) gộp InstancedMesh, 32→5 lệnh vẽ; dải trang trí còn 2 kiểu xen kẽ (trước 8). Lệnh vẽ máy dev 54–92 (trước 70–115), 60 FPS; qua khúc cua đường vẫn liền.
  - v242: Swim: **ngọc trai gộp InstancedMesh** (lõi + vòng + ánh sao = 3 lệnh vẽ cho mọi viên, tối đa 160). Lệnh vẽ máy dev còn ~70–115 (trước 65–152). Còn lại chủ yếu trang trí hai bên đường (8 cụm × 4 mesh) và chướng ngại; chưa gộp.
  - v239: **Swim B3 + E**: chướng ngại động (sau 450 m, chỉ ở hàng thưa, +0,5 giây giãn cách): **cá mập lao ngang** sang làn trống trong 0,6 giây, **đá lăn** nhanh thêm 7 m/s; cả hai báo trước ≥1,15 giây (vệt đỏ nhấp nháy trên sàn, tiếng); luôn còn làn thứ ba. Giảm lệnh vẽ Swim: gộp đàn cá nền (28→4), ngọc trai xa chỉ vẽ lõi, cắt vật thể xa hơn 52 m (sương đã che); đo máy dev 65–152 lệnh (trước 128–186), 60 FPS, ~14–32k tam giác — vẫn chưa đạt 80 ở đoạn nhiều cua/cầu. Hồ sơ: nút **+** đầu tiên trong hộp chọn avatar để thêm ảnh từ máy (cắt vuông 192px, lưu `lpPhoto`, chỉ ở máy này; Poker đọc chung). Swim selftest 36.
  - v233: Hồ sơ người chơi: bấm vào ảnh đại diện (có biểu tượng bút) hiện hộp nổi chọn avatar, chọn là đổi luôn; bỏ mục "Chọn ảnh đại diện chung" ở cuối bảng. Worker deploy lại cho khóa `sd sy` (version `dbee5ac5`).
  - v232: **Swim Đợt D (D1–D3)**: **Thử thách ngày** (`R.dailyGame(day)`: hạt giống theo ngày, 2 bộ ngẫu nhiên riêng cho hàng và cấu trúc cua/cầu để không lệch theo khung hình; cá mặc định; một lượt/ngày `save.daily`; Vàng theo mốc thường trong trần 35), **Tập luyện** (tự do / khúc cua dày / cầu tầng 2 dày; không tim, không Vàng, không kỷ lục), hàng nút Thử thách ngày / Tập luyện / Hướng dẫn ở màn chờ; **bảng điểm bạn bè** thêm tab Swim và Swim hôm nay (khóa công khai `sd sy`, `sb` có sẵn; Worker deploy lại). D4 (nhạc dòng xiết) chưa làm. Swim selftest 34, server friends 42.
  - v231: **Swim Đợt B (B1, B2, B4, B5; B3 chưa làm)**: vật phẩm nhặt trong ván (khiên bong bóng chặn 1 lần va, nam châm hút ngọc cả 3 làn 6 giây, sao biển +10 ngọc; xuất hiện ~13%/hàng sau 100 m, không mua); thư viện mẫu hàng (`nextRow` trong `swim/core/swim.js`: giữ làn, bậc thang, zig-zag, nhịp nhảy–lặn có giãn cách ≥1 giây, luôn có hàng thở; 200 m đầu chỉ giữ/bậc thang nhẹ); `TURN_GRACE` 1,5→2. Test mới: mẫu hàng 40 hạt giống × 700 hàng, vật phẩm. Swim selftest 33.
  - v229: **Swim C1 hướng dẫn nhanh**: 4 bài trong cảnh thật (đổi làn 2 lần, nhảy san hô 2 lần, lặn lưới 2 lần, 1 khúc cua), chạy chậm (`g.speedK=.55`), không mất tim, sai thì thử lại, có nút "Bỏ qua hướng dẫn"; tự bật lần đầu khi bấm BẮT ĐẦU (chưa có ván nào), nút "Hướng dẫn nhanh" ở màn chờ; xong ghi `save.tutor=1` + thành tích `a-stut` (+1 Vàng). Chưa có bài cầu tầng 2. Đã chạy bot đủ 4 bài trong trình duyệt; chưa thử vuốt tay thật.
  - v226: **Swim Đợt C (trừ C1 hướng dẫn tương tác)**: màn tổng kết (kỷ lục còn thiếu, ngọc, combo cao nhất, sát nút, mục tiêu, thua vì gì + mẹo theo cách thua), 3 mục tiêu nhỏ mỗi ván hiện ở đáy màn (không Vàng), thống kê cá nhân ở màn chờ, 4 thành tích mới (`a-snear/scombo/sclean/sdist`) nối `kit/quests.js`; save Swim thêm `dist near combo clean fishUse tutor`. C1 (hướng dẫn tương tác 4 bài) chưa làm. Swim selftest 30, Plaza 10 đạt; audit-ui sạch 3 cỡ.
  - v223: **Swim Đợt A** (`docs/KE-HOACH-SWIM.md`): bộ âm synth nhiều tầng `swim/game/sound.js` (ngọc trai theo thang âm tăng theo combo, nhảy/lặn/đổi làn, va chạm, vòng, rương, khúc cua, tim đập khi còn 1 tim); **"SÁT NÚT!"** (lõi `near` trong `swim/core/swim.js`: né san hô/lưới sát hoặc đổi làn sát chướng ngại ≤0,3 giây); đường tốc độ khi >19 m/giây; rung có tầng; **đệm lệnh** nhảy/lặn 0,14 giây (`BUF_T`); thanh Âm lượng và Độ nhạy vuốt trong Cài đặt Swim; `LUMA_SWIM.perf()`. Máy dev: 60 FPS, vẽ ~1ms, 128–186 lệnh vẽ (vượt ngân sách 80 trong thiết kế gốc — cần giảm ở Đợt E), 26–52k tam giác. Chưa nghe/chơi trên điện thoại thật. Swim selftest 30 đạt (thêm 2 test).
  - v220: sửa Reef bị cắt mất hàng nút "Trang trí bể / +1 ô" ở máy màn thấp/rộng (412×720, 430×740): bể cá giờ co theo chỗ còn lại (`min-height:190px`, trước là cứng 330px) nên nút +10 cao 44px không đẩy tràn. Kế hoạch Swim: `docs/KE-HOACH-SWIM.md` (Sếp duyệt làm Đợt A).
  - v219: Reef nút "+10" mua thức ăn và "Xem tất cả" nâng lên 44px thật (trước chỉ 29–36px, vùng chạm phụ bị che). `audit-ui` Reef còn cảnh báo "HÀNG LỆCH TÂM DỌC" ở `.rTop` (logo cao hơn hai nút bên, theo thiết kế) và `.fBar.hungry` (thanh đói nhấp nháy) — chưa coi là lỗi.
  - v218: Blocks menu Tạm dừng có nút **Đổi chế độ** (hỏi xác nhận; Thử thách ngày cảnh báo mất lượt); v217: ẩn thanh cuộn kiểu PC ở mọi game (`kit/kit.css`, Sảnh 3D).
  - v216: Blocks bỏ thanh cuộn kiểu máy tính trong bảng nổi (cuộn bằng ngón tay), đổi nhãn "Chờ lặp/Tốc độ lặp" thành "Giữ nút: chờ rồi lặp / tốc độ lặp".
  - v215: nút **Nhận tất cả** ở tab Nhiệm vụ (nhiệm vụ ngày + quà đủ 4 việc + hành trình tân thủ) và tab Thành tựu (hiện khi có ≥2 phần thưởng chờ, một toast tổng); **mời chơi nhanh** cho bạn bè: thẻ bạn có 4 nút Blocks/Reef/Swim/Card, server action `ping` (cooldown 30s, lọc game lạ; Worker deploy lại, version `e509c8b3`), bạn nhận thấy ở mục "Lời mời chơi" với nút Chơi.
  - v214: hướng dẫn lần đầu gọn hơn: Sảnh 3D 8→5 bước, Plaza 2D 8→6 bước (gộp Vàng+Chip, gộp thanh dưới vào bước chọn game); nút "Bỏ qua" thành "Bỏ qua tất cả", có ngay từ bước 1.
  - v213: Sảnh 3D có thêm chế độ nhẹ tự bật (độ nét đã xuống đáy mà vẫn >26ms/khung: vẽ 30 khung/giây, tắt màn hình động); máy dev đo 73 lệnh vẽ, 45k tam giác, đứng yên 30 FPS (chưa đo Android thật); nút Chép/Chia sẻ/Kết bạn/× và tab bảng điểm ở Plaza đủ 44px.
  - Đã chạy `audit-ui` sạch ở 360×640, 390×844, 412×915 cho Blocks (màn chờ, chơi, tạm dừng, kết quả); bảng điểm bạn bè thử bằng dữ liệu bạn giả trong trình duyệt.
- **Chưa kiểm**: điện thoại thật cho v185…v211 (âm thanh synth chưa nghe, rung, vuốt, độ khó bot Khó, tốc độ vẽ); bảng điểm bạn bè chưa thử với bạn thật (cần 2 tài khoản, bạn phải mở Plaza bản mới một lần để có `bs bu bd by`); CI GitHub chưa xem; audit-ui ở Plaza hiện vài cảnh báo cũ ("NÚT NHỎ" Chép/Chia sẻ/×, "ĐÈ NHAU" do lớp nổi phủ sảnh) — không do đợt này.
- **Chờ Sếp**: (1) thử điện thoại thật; (2) Sếp tạm chưa cần đấu 1v1 online.
- **Việc tiếp theo**: Đợt 1–2 còn lại của `docs/KE-HOACH-NANG-CAP.md` (nút Back hỏi xác nhận, FPS Sảnh 3D); nếu Sếp duyệt thì Blocks 1v1 online. Cảnh báo hệ thống còn mở: tác vụ `LUMALab sao luu SSD ve o D`.
- **Lệnh**: chạy thử `python -m http.server 8741 --bind 127.0.0.1` (Plaza 2D: `/index.html?lobby=2d`); test `python D:\DUY.LUMA\LUMALab\KHO-TRI-THUC\cong-cu\gon.py -- npm test`; tăng phiên bản `python tools/bump.py --build [--poker] <tệp…>` rồi `node tools/kiem-tham-chieu.js`; deploy server `cd server; npx wrangler deploy`.
- **Đừng vấp**: `aaa.css` có luật nút rất mạnh (dùng nhiều id hoặc `!important`); trình duyệt giữ cache cũ sau sửa (xóa service worker + `fetch(url,{cache:'reload'})`); trình duyệt kiểm thử bật "giảm chuyển động" nên game tắt hiệu ứng/nguy hiểm (ghi đè `matchMedia`); mô phỏng vuốt cần stub `Element.prototype.setPointerCapture`. Không sửa `poker/game/skin.js`; không commit bí mật.



## Hiện tại cũ (đến `lpz-v196`, dời xuống lịch sử 22/12/2026)

- **Git & deploy**: `master` = `origin/master` = `11b22c5` (`lpz-v196`); web live https://luma-plaza.github.io. Worker https://luma-poker.haiduy2405.workers.dev đã deploy (version `b349297a-f67a-4511-b20a-165d216ba33e`, có tin `throw` và thống kê bạn bè). Cache: `sw.js` `BAN='lpz-v196'`, `poker/sw.js` `BAN='lp-v68'`, `#lpVer` ở `index.html` & `sanh3d/index.html`, `kit/aaa.css?v=149`, `plaza.js?v=114`, `plaza.css?v=98`, `fish.js?v=106`, `fish.css?v=113`, `scene.js?v=7`, `blocks.js?v=98`, `swim.js?v=121`, `confirm.js?v=2`, `poker extra.js?v=2`, `sanh3d.js?v=109`, `blocks.js?v=97`, `swim.js?v=120`, `scene.js?v=6`, `poker/index.html` (`online.js?v=3`, `nem.js?v=2`).
- **Vừa xong (v190–v192)**; `python D:\DUY.LUMA\LUMALab\KHO-TRI-THUC\cong-cu\gon.py -- npm test` ĐẠT hết (Plaza 10, Reef 15, Blocks 16, Swim 28, Poker 151, Server 60 + 32):
  - **Ném đồ online đồng bộ qua server** (v190): client gửi `{t:'throw',seat,item}` (`G.sendThrow` trong `poker/game/online.js`); `Room.throwAt` (`server/src/room.js`) kiểm ghế/món/tự ném, chặn spam 700ms, phát `room` kind `throw`; máy nhận gọi `G.heckle(from,to,'',item)`. Món của mình không bay 2 lần. Offline vẫn có "bị ném lại" giả, online tắt. Test mới ở `server/test-room.mjs`.
  - **Sửa avatar** (v191): luật nút chung trong `kit/aaa.css` (`html body button:not(...)` và khối "Toàn Plaza... feather") đè nền ảnh thành gradient/none và bo 0. Đã thêm luật 2 id cho `#pfAvGrid .avPick` và `#btnMe` (sảnh 3D), `sanh3d.js` đặt ảnh bằng `setProperty(...,'important')`. Đã xem bằng trình duyệt ở 412×915.
  - **Tạm dừng khi hiện hướng dẫn gợi ý** (v192): `LumaGuide.running()` làm Blocks (`blocks.js` `guideOn()`), Swim và Reef (`scene.js`) đứng yên. Đã đo thật trên Blocks (đứng yên khi hiện, chạy lại khi tắt).
  - **Thẻ chi tiết bạn bè** (v193): chạm hàng bạn trong Bạn bè Plaza mở thẻ (ảnh lớn, cấp, trạng thái, mã, ngày kết bạn, thống kê 4 game + thành tựu, nút Vào cùng / Hủy kết bạn). Server `friends.js` lưu `s` (11 khóa số nguyên `STAT_KEYS`, đã lọc), `plaza.js` `myStats()` gửi kèm hồ sơ; `frPoll` gửi lại `hello` khi hồ sơ đổi (trước đây đổi tên không tới bạn). Bạn chưa mở bản mới thì thẻ ghi chưa có thống kê. Test `server/test-friends.mjs` 34/34.
  - **Màu độ hiếm ở bảng chi tiết cá Reef** (v193): luật `#fishDetail .fdHero img` từng đè mất bộ lọc Ánh bạc/Pha lê/Hoàng kim/Cầu vồng; nay `.fdHero.v-*` mang bộ lọc giống `.swimFish.v-* .body`. Mới xem bằng bản dựng thử ở 5 độ hiếm.
  - **Reef: danh sách cá trong bể** (v194): `.rPanel` có `touch-action:pan-y` chặn vuốt ngang nên cá thứ 3–4 không với tới; màn Bể cá nay `pan-x pan-y`, `dragScroll` trục động, nút "N/N cá · Xem tất cả ›" mở bảng liệt kê (`showTankList`, `#fishDetail`).
  - **Hỏi xác nhận khi về Plaza** (v195): `LumaConfirm.leave()` + chặn liên kết về Plaza trong Reef/Blocks/Swim (`kit/confirm.js`, liên kết `data-noconfirm` ở màn Hết ván đi thẳng); Poker `goPlaza`/`openQuests` hỏi trước. Blocks/Swim/Reef đứng yên khi hộp mở (`LumaConfirm.isOpen()`). Nút Back của trình duyệt/điện thoại chưa chặn được.
  - **Nút Nhiệm vụ** (v195): luật chung "feather vàng" trong `aaa.css` thắng luật riêng; đã nâng ưu tiên (`#guideOvl#guideOvl#guideOvl`): Đi = xanh lam, Nhận = vàng.
  - **Chấm đỏ lượt quay miễn phí** (v196): `poker/game/extra.js` `paintFreeDot` gắn `.dot` lên `#tSlot` khi còn lượt máy xèng/Đoán lá, CSS `aaa.css` hiện chấm trên `#tMore`.
- **Chưa kiểm**:
  - Điện thoại thật cho `lpz-v185`..`v196`; riêng thẻ bạn bè cần thử 2 tài khoản thật, màu độ hiếm cần thử cá thật (nút `#tSide`, CALL/RAISE online, bàn phím đổi tên, showdown, 5 lá chung, bấm ghế FOLD, ném đồ giữa 2 máy, avatar).
  - Gợi ý tạm dừng ở Swim và Reef chỉ mới kiểm cú pháp + test, chưa chơi thử; Sảnh 3D, Plaza 2D, Poker không gắn (gợi ý chỉ hiện ở sảnh/menu). Poker tại bàn đang chơi (đồng hồ lượt, bot) chưa tạm dừng.
  - `audit-ui.js` chưa chạy cho thay đổi avatar ở 360×640 và 390×844.
  - Người xem (chưa có ghế) ném đồ: server từ chối nhưng chip ví máy đã bị trừ. Nên chặn nút ném với người xem.
- **Chờ Sếp**: thử bản `lpz-v192` trên điện thoại (tải lại 1–2 lần để bỏ cache cũ), nhất là ném đồ 2 máy và hộp gợi ý khi đang chơi Swim/Reef.
- **Việc tiếp theo**: (1) chặn ném đồ khi đang xem; (2) chạy `audit-ui.js` ba cỡ màn cho hồ sơ; (3) sửa lỗi Sếp báo sau khi thử điện thoại.
- **Cảnh báo hệ thống còn mở**: `dau-phien.py` từng báo không đọc được nhật ký sao lưu SSD về ổ D (tác vụ `LUMALab sao luu SSD ve o D`).
- **Lệnh**: chạy thử `python -m http.server 8741 --bind 127.0.0.1`; test `python D:\DUY.LUMA\LUMALab\KHO-TRI-THUC\cong-cu\gon.py -- npm test`; deploy `cd server; npx wrangler deploy`.
- **Đừng vấp**: nâng `?v=` ở mọi HTML nạp tệp + `BAN` + `#lpVer` mỗi lần sửa. Luật nút chung `aaa.css` rất mạnh (nhiều `:not()`); nút cần ảnh nền phải dùng luật 2 id (`#a#a`) hoặc `!important` inline. Không sửa `poker/game/skin.js`; không bật lại tự động fullscreen; không commit bí mật.


## Hiện tại (cập nhật 21/12/2026 — `lpz-v189`, commit `5a0f6ba`)

- **Trạng thái git & deploy**:
  - `master` = `origin/master` = **`5a0f6ba`** (`lpz-v189`), web live tại **https://luma-plaza.github.io** (GitHub Pages tự build sau push).
  - Cloudflare Worker server **https://luma-poker.haiduy2405.workers.dev** đã deploy (`ff11ca49-29c1-4ba8-80eb-99e0483ee29c`).
  - Cache hiện tại: `sw.js` `BAN = 'lpz-v189'`, `#lpVer` ở `index.html` & `sanh3d/index.html` = `v0.3.0 · build lpz-v189`, `poker/index.html` (`aaa.css?v=148`, `app.js?v=7`, `online.js?v=2`).
- **Đã xong & đã kiểm** (`python D:\DUY.LUMA\LUMALab\KHO-TRI-THUC\cong-cu\gon.py -- npm test` ĐẠT 100%: Plaza 10, Reef 15, Blocks 16, Swim 28, Poker 151, Server 55 + 32):
  - **LUMA CARD / Poker (`poker/`, `kit/aaa.css`)**:
    - Thêm chế độ #3 **`HŨ THAM LAM`** (`Pot 20/30` Top 3, `Pot 50` Top 5, `Pot 100` Top 10); khôi phục thẻ phòng + ảnh nền gốc; sửa kéo ngang `#roomsG`.
    - **Sửa lỗi `CALL 1`/`RAISE 8` bàn online** (`lpz-v186`, `a32fc46`): `rotEv()` chỉ xoay `c.to` khi `c.t !== 'act'`.
    - **POT tổng trực tiếp + mốc đặt cược** (`1BB`/`2BB`/`3BB`/`4BB`/`1/2`/`POT`/`ALL IN`); thu gọn 5 lá bài chung **`48×68px`** (`x = 97..353`) hết đè tên/avatar 2 bên (`lpz-v188`, `358ba78`).
    - Phóng to cụm nút menu bên hông **`#tSide/#tFan/#tMore`** (`≥46px`, nền tối feather, `lpz-v185`, `b2ae877`).
    - Dời nhãn `CALL`/`RAISE`/`ĐẾN LƯỢT` xuống dưới ghế + rung báo 5s cuối (tôn trọng cài đặt Rung).
    - **Tăng cao trào Showdown / Win** (`FX.stamp` tên người thắng + bộ bài + chip, thêm xu bay & pháo giấy, nhịp lật bài chậm hơn `380ms`) + **bật lại bảng Ném đồ ở bàn online** (`lpz-v187`, `7b0a2f0`).
    - **Mở rộng vùng bấm toàn bộ `.seat`** (`s.onclick`, `pointer-events: auto` cho `.av/.stk/.nm/.bub/.lv`, bấm được cả khi đã `FOLD` xám) + **căn giữa bong bóng chat trên đầu player** (`lpz-v189`, `5a0f6ba`).
  - **LUMA PLAZA (`index.html`, `sanh3d/`, `plaza/`, `kit/phone.js`, `kit/aaa.css`)**:
    - Chống co giãn màn hình khi mở bàn phím ảo (`kit/phone.js`) + thêm nút **`Lưu`** tên ngay cạnh `#pfNameIn` và hỗ trợ phím Enter (`lpz-v186`).
    - Thêm nhãn phiên bản `#lpVer` ở Sảnh 2D & 3D; thêm bước #1 hướng dẫn đăng nhập Google (trỏ vào Cài đặt); gỡ nút tài khoản Google trùng ở Hồ sơ; thêm nút bật/tắt Fullscreen thủ công trong Cài đặt (đã tắt tự động fullscreen).
    - Đồng bộ nền mờ loang mềm 2 đầu (feather), không viền cho toàn bộ nút hành động (nút `Đi ›` xanh lam, nút `Nhận` vàng gold).
  - **LUMA REEF (`fish/`)**: bảng `#fishDetail` hiển thị kỹ năng SWIM; phân biệt hiệu ứng CSS 5 độ hiếm cá trong bể; thêm hướng dẫn độ hiếm 2 trang trong cửa hàng.
  - **LUMA SWIM (`swim/`)**: cá 3D loft + bọt khí `bubbleTex` + dốc riêng 1 làn Tầng 2 + ngã ba chọn hướng + môi trường hữu cơ `stripGeo` + tăng khoảng trống sau cua `26 m` + sửa thứ tự lớp đường/nước + đổi cá mặc định khi chưa nuôi sang `guppy-normal.webp`.
- **Chưa kiểm trên điện thoại thật**:
  - Chuỗi fix `lpz-v185`..`lpz-v189` (nút `#tSide`, `CALL`/`RAISE` bàn online, đổi tên với bàn phím ảo, showdown/ném đồ online, 5 lá bài chung `48×68`, bấm ghế đã `FOLD`, bong bóng chat căn giữa).
  - Lưu ý: ném đồ ở bàn online hiện mới chạy hiệu ứng phía máy người ném, **chưa đồng bộ qua server**.
- **Cảnh báo hệ thống còn mở**: `dau-phien.py` báo `[!] Không đọc được nhật ký sao lưu SSD về ổ D: kiểm tác vụ 'LUMALab sao luu SSD ve o D'`.
- **Lệnh**: chạy thử `python -m http.server 18743 --bind 127.0.0.1`; test `python D:\DUY.LUMA\LUMALab\KHO-TRI-THUC\cong-cu\gon.py -- npm test`; deploy server `cd server; npx wrangler deploy`.
- **Đừng vấp**:
  - Luôn nâng `?v=` trên **tất cả HTML nạp tệp** + `BAN` trong `sw.js` + `#lpVer` ở `index.html` & `sanh3d/index.html` (quên nâng cache đã gây lỗi hiển thị cũ trên điện thoại Sếp).
  - Không sửa `poker/game/skin.js`; không đè màu nền lên ảnh nền gốc của Sếp; không bật lại tự động fullscreen; không commit `.env`/bí mật.


### Hiện tại cũ (21/12 — `lpz-v169`)

- **Đã xong & đã kiểm** (`npm test` ĐẠT 100%: Plaza 10, Reef 15, Blocks 16, Swim 28, Poker 151, Server 55+32):
  - **LUMA SWIM (`swim/`)**:
    - Sửa dứt điểm **cá 3D** (`makeFish3D`): thân tròn kín loft 28×24 chiếu màu từ ảnh cá đang nuôi, mắt 3D, đuôi quạt cong liền mạch + vây lưng/ngực màu bão hòa có `emissive`, vẫy shader thống nhất.
    - **Bọt khí**: chung `bubbleTex` tròn trong viền sáng mảnh cho cả bọt quanh cá (`fishBub`) lẫn bọt nền (`bubbles` — hết ô vuông trắng).
    - **UI kiểu Genshin/AAA**: chữ serif vàng ngà chuyển sắc (`--serif`), gạch mảnh + hạt kim cương dưới tiêu đề, vẽ lại 3 icon SVG (`#i-heart`, `#i-pearl`, `#i-gear`), bỏ vòng tròn loang khi ăn ngọc, sửa lỗi chữ "Hết ván" tối đen, feather 4 cạnh `.menuHero` bằng `mask-composite: intersect`.
    - **Ngọc trai pha lê đa sắc** có vòng vàng mảnh + chấm sao nhỏ (bỏ quầng sáng to).
    - **Map nhiều tầng nâng cấp**: **dốc riêng 1 làn** → cầu kính xanh ngọc **Tầng 2** (`g.decks`, `ELEV_H = 3.8 m`, Tầng 1 giữ phẳng phía dưới, va chạm tách tầng); tự ẩn vòm đá ở Tầng 2 và phóng to vòm hang/hải lưu.
    - **Sự kiện & cảnh quan**: Vòng Tăng Tốc Hoàng Kim (`ring`), Rương Ngọc Trai Kho Báu (`chest` trên cầu Tầng 2), cá đuối manta phát sáng, vệt nước tốc độ, **ngã ba chọn hướng đi** (Trái → Hang San Hô Phát Sáng, Phải → Dòng Hải Lưu +18%).
    - **Môi trường hữu cơ vẽ bằng code** (`stripGeo` 1 lệnh vẽ/đoạn: thềm đá, san hô nhánh, rong cong chữ S, nụ hải quỳ, rặng núi xa; giảm từ 157 → **110 lệnh vẽ, 61 fps**).
    - **Va chạm tinh tế**: bỏ nhấp nháy gắt khi bất tử (thay bằng `invulAura`), thêm hit-stop nhẹ + giật lùi + lắc nghiêng + âm trầm dưới nước; ẩn hẳn cá khi hết ván.
  - **LUMA REEF (`fish/`)**: bảng **Thông tin chi tiết cá (`#fishDetail`)** khi bấm dòng cá trong bể hoặc bấm giữ cá đang bơi (~420 ms), hiển thị đủ **Kỹ năng SWIM** theo loài + màu biến dị.
  - **LUMA BLOCKS (`blocks/`)**: bánh răng vàng-ngà mới, chữ serif kiểu Genshin/AAA, vệt sáng rơi thẳng (`dropTrails`) + nảy bàn (`dropBounce`), `ghostCell` sắc nét, cảnh báo đỏ êm mép trên.
  - **LUMA CARD (`poker/`)**: thêm chế độ thứ 3 **`HŨ THAM LAM`** (`Pot 20` Top 3, `Pot 30` Top 3, `Pot 50` Top 5, `Pot 100` Top 10, tự mô phỏng loại người các bàn khác & ghép bàn). Khôi phục kiểu thẻ phòng cũ (`HOLD'EM` đỏ/cam, `SIT & GO` + `HŨ THAM LAM` tím có cúp vàng, nút `CHƠI ›` vàng bo góc) và giữ nguyên ảnh nền gốc.
  - **Toàn hệ thống (`kit/aaa.css`, `plaza/webbar.js`, `kit/fullscreen.js`)**: nút chính dải sáng vàng loang mềm hai đầu (feather), gỡ viền/bo tròn ở nút thường (Nhiệm vụ, Thành tựu, webbar...), sửa toàn bộ tiêu đề đen do `text-shadow` đè `background-clip: text`, **tắt tự động fullscreen** (`kit/fullscreen.js` no-op). `sw.js` = `lpz-v169`.
- **Chưa kiểm trực quan**: đoạn dốc riêng 1 làn (96 m+), ngã ba 2 mũi tên, rương kho báu Tầng 2, bảng `#fishDetail` trên Reef, `dropTrails` khi đang chơi Blocks, và 1 ván Pot 20/50/100 đến lúc chia giải.
- **Lệnh**: chạy thử `python -m http.server 18743 --bind 127.0.0.1`; test `python D:\DUY.LUMA\LUMALab\KHO-TRI-THUC\cong-cu\gon.py -- npm test`; deploy server `cd server; npx wrangler deploy`.
- **Đừng vấp**: không sửa `poker/game/skin.js`; không đè màu nền lên ảnh nền gốc của Sếp; không commit `.env`/bí mật.

### Hiện tại cũ (21/12 bàn giao cho Antigravity, trước khi sửa cá 3D)

- Mục tiêu: LUMA SWIM (`swim/`) lên chất lượng AAA (cá 3D `makeFish3D` lúc đó bị xẻ giữa, đuôi/vây nham nhở, bọt khí xấu — đã sửa xong).

### Hiện tại cũ (trước 21/12 bàn giao Antigravity)

- Mục tiêu đang theo: đồng bộ thiết kế AAA (`DESIGN.md` trên Stitch, `projects/6785866997314650757`) toàn Plaza. Đã xong Sảnh 3D, SWIM, BLOCKS, REEF, CARD.
- Vừa xong và đã kiểm:
  - Commit `c71a3ff` (`lpz-v97`): **REEF** (`fish/game/fish.css`) chữ nổi `--aaa-sh`, bảng dưới/Cài đặt/toast dùng kính `--aaa-glass`, nút 14px, nút chạm 44px. **CARD** (`poker/game/plaza-bridge.css`) thêm token AAA tông tím, nút Plaza/Bạn bè/Nhập mã/Rời bàn 14px & 44px, Mẹo poker bỏ hộp, `.panel` kính mờ. `poker/sw.js` = `lp-v60`, `sw.js` = `lpz-v97`.
  - **Đã push**: `master` = `origin/master` = `c71a3ff` (70 commit lên; dùng tài khoản `duynh2405`, đã được cấp quyền ghi). Chưa deploy server/web.
  - Bốn tệp Blender trung gian (`bake_props.png`, `bake_shell.png`, `room.blend`, `room.blend1`) đã hoàn tác về bản commit theo lệnh Sếp (bản nướng mới bị bỏ).
  - Test: `npm test` qua `gon.py` ĐẠT hết (Plaza 8, Reef 14, Blocks 16, Swim 21, Poker 151, Server 55 + 32). `audit-ui.js` chạy ở 360×640, 390×844, 412×915 cho Reef và sảnh Poker: chỉ còn cảnh báo cũ (`.rTop` lệch tâm do dòng XP, dải phòng cuộn ngang, `#ltabs` lệch 6px).
- Chưa kiểm / dở:
  - Cảnh bàn Poker lúc đang chia bài (thanh FOLD/CHECK/RAISE) chưa nhìn ở cỡ nhỏ. Audit trong bàn còn nhiều nút <44px (Tip dealer, tab chat/nhiệm vụ/AI Tool, nút Đóng các bảng, OK) thuộc lõi giao diện bàn, chưa sửa.
  - Chưa test tay Vòng Quay May Mắn & Rương Kho Báu (`SỰ KIỆN`), cảm giác tốc độ SWIM (14→26 m/s), kéo tay REEF, BLOCKS không đóng hộp.
  - Chưa chụp màn live lên canvas Stitch để phê bình.
- **Địa chỉ mới (21/12)**: web **https://luma-plaza.github.io** (kho `luma-plaza/luma-plaza.github.io`, tổ chức GitHub `luma-plaza` do tài khoản haiduy2405 sở hữu; `origin` đã trỏ kho mới; máy chủ Worker cho phép origin mới, `luma-poker.haiduy2405.workers.dev` không đổi). Link cũ `haiduy2405.github.io/luma-plaza/` đã 404, không tự chuyển hướng. **Việc Sếp phải làm**: thêm `https://luma-plaza.github.io` vào Authorized JavaScript origins của Client ID Web (Google Cloud, dự án `luma-plaza`) thì đăng nhập Google mới chạy ở địa chỉ mới.
- **Chuẩn UI không đóng khung (21/12, Sếp chốt)**: `kit/aaa.css` (nạp cuối mọi trang, đang `?v=112`, `sw.js` = `lpz-v100`) bỏ hộp/viền/nền mờ/backdrop-filter ở Plaza 2D, Sảnh 3D (nhãn huy hiệu thoi + biểu tượng), Reef, Blocks, Swim, Card, bảng nổi (Sự kiện, Cài đặt, Kho Vàng, Bạn bè). Quét sót bằng `tools/scan-khung.js`. Chưa kiểm: bàn Poker đang chơi, bảng Điểm danh/Cài đặt chi tiết, Reef tab Cửa hàng/Sách cá, Blocks/Swim lúc đang chơi. Bảng fps Sảnh 3D chỉ hiện với `?fps`. Chưa push các commit này.
- **Xác nhận mua (21/12)**: `kit/confirm.js` (`LumaConfirm.ask`) = hộp xác nhận chung, mọi chỗ trừ Vàng/Chip phải qua đây: Reef (thức ăn, cá, mở bể, +ô, khung, trang trí), Kho Vàng đổi Chip, Blocks khung, Swim cửa hàng, Poker phí giải SNG + mua thêm chip. Mua cá → về tab Bể, cá rơi từ đỉnh bể + tiếng tõm (`scene.dropIn`, `sfxSplash` trong `fish/game/fish.js`). Hero Reef ở Plaza hiện cá sắp lớn + thời gian (`paintReefLine`). `kit/fullscreen.js` tự toàn màn hình sau lần chạm đầu (iPhone Safari không hỗ trợ; manifest đã `fullscreen`). Nút Sảnh 3D → `✦ Sảnh 2D` bên phải. Chưa kiểm: Blocks/Swim/Poker hộp xác nhận bằng tay, mua thêm tại bàn Poker. `sw.js` = `lpz-v103`, `poker/sw.js` = `lp-v63`. Đã push + web lên (21/12). Chạm cá trong bể → thanh thời gian trên đầu cá tự mờ (`.fBar`). Két chip Poker: chip bay về ô Chip (`chestFly` trong `poker/game/extra.js`). Sảnh 3D: bỏ dòng hướng dẫn trên, phối màu bằng CSS (`#grade`); muốn ngang Sảnh 2D cần nướng lại ánh sáng phòng trong Blender.
- **Cân đối Vàng (21/12, Sếp duyệt)**: Blocks/Swim mốc 1/2/3/4 Vàng, trần 35/ngày mỗi game; Reef trần 40 Vàng/ngày (bán cá + đơn, vượt chỉ nhận 20%, `reefPay` trong `fish/core/aquarium.js`), giá bán cá giảm lãi còn ~20–30%, thưởng đơn ×1.15 + 1–3, bonus sách cá/2; Poker đăng nhập 2/2/3/3/4/5/8, nhiệm vụ & thành tích ~1/3–1/2; rương Plaza +1/+2 Vàng; đổi Chip 1 Vàng = 3.000 (gói 5 = 16.000, gói 20 = 70.000); AI Tool VIP 40/100/220. Test cập nhật, `npm test` ĐẠT hết. Máy chủ Worker CHƯA deploy nên `/wallet` trên mạng còn giá cũ (đổi Chip, VIP) cho tới khi `cd server; npx wrangler deploy`.
- **Sảnh 3D (21/12)**: ánh sáng phòng nướng lại bằng Blender (`tools/blender/build_room.py`, 3072/192 mẫu, grade bpy+numpy), nhãn khu sát vùng bấm (`.tag::before` mở rộng vùng chạm, độ cao nhãn `TAGS`). Vàng hiển thị bằng icon `.gI` thay chữ V.
- **Hướng dẫn người mới (21/12)**: `kit/guide.js` (`LumaGuide`): tour từng bước làm tối nền + sáng chỗ chỉ (Sảnh 3D 8 bước, Plaza 2D 7 bước, tự chạy lần đầu), mẹo 1 bước khi vào Reef/Blocks/Swim/Card lần đầu, **Hành trình tân thủ** 6 việc (điểm danh, Kho Vàng, Blocks, Reef, Swim, Card; 7 Vàng + 3 khi xong hết) nhận ở bảng `guideOvl` (banner ở 2D, nút NHIỆM VỤ ở 3D), công tắc "Hướng dẫn gợi ý" trong Cài đặt (`lpGuide.off`). Trạng thái ở localStorage `lpGuide`. Chưa kiểm trên điện thoại thật, chưa kiểm Swim/Card/Reef tip bằng tay.
- **Nhiệm vụ chung (21/12, Sếp chốt)**: tab/khu "Sự kiện" đổi thành **Nhiệm vụ** (Plaza 2D, Sảnh 3D). `kit/quests.js` (`LumaQuests`): 4 việc ngày (mỗi game 1 việc, đủ 4 thưởng thêm 2 Vàng) + 22 thành tích, tiến độ đọc thẳng từ bộ lưu từng game (ngày = hiện tại − ảnh chụp đầu ngày, mọi trang chụp qua `kit/guide.js`), nhận thưởng ở bảng `guideOvl` (gồm cả Hành trình tân thủ; Vòng quay & Rương nằm ở nút dưới bảng). Nhiệm vụ riêng trong LUMA CARD đã gỡ (tab/nút Nhiệm vụ trong Poker chỉ chuyển sang Plaza `?open=quests`; Poker vẫn ghi `ECO.record` để đếm; khung Tứ quý tự mở khi thắng Tứ quý; thành tích Poker đã nhận bên cũ coi như đã nhận). Reef đếm thêm `ordersDone`.
- **Âm thanh (21/12)**: nhạc sảnh Plaza (`audio/bgm-plaza.m4a`, 2D+3D) và nhạc Reef (`fish/audio/bgm-reef.m4a`) làm bằng ACE-Step qua `tools/nhac-plaza/` (bản gốc `goc/` không commit); `kit/sound.js` (`LumaSound`) = tiếng bấm/mở bảng/nhận thưởng + nhạc sảnh. Ghi công + Quyền riêng tư đã cập nhật. Nhạc chọn theo độ đều âm lượng, CHƯA nghe tai — nhờ Sếp nghe thử.
- **Chấm đỏ + Thành tựu + Hồ sơ (21/12)**: chấm đỏ chỉ bật cho việc mới xong mà chưa xem; mở bảng/tab là tắt (`LumaQuests.unseen/markSeen`, lưu `lpQuests.seen`); điểm danh tắt khi mở bảng (`lpCiSeen`). Bảng Nhiệm vụ có 2 tab Nhiệm vụ | Thành tựu (31 thành tựu, thưởng Vàng); Hồ sơ có tổng tiến trình % + từng game (`LumaQuests.profile`).
- **Cộng Vàng thỏa mãn (21/12)**: `kit/goldfx.js` (`LumaGold.gain(n,{from,to,big})`): xu bay cong về ô Vàng, số chạy dần, ô nảy sáng, gam nốt cao dần, 3 mức (1–2 / 3–9 / ≥10 có tia sáng + chữ lớn + rung), tôn trọng `lpPrefs` (sfx, hap, calm). Đã gắn: Plaza (điểm danh/bù/mốc, nhiệm vụ, hành trình, rương/vòng quay), Reef (bán cá, đơn, sách), Blocks, Swim, Poker (tự bắt khi Vàng tăng ở sảnh). Chưa thử cảm giác trên điện thoại thật; `sw.js` = `lpz-v125`, `poker/sw.js` = `lp-v66`.
- Ý Sếp chờ duyệt: Reef mở hộp khi mua cá (trứng/ốc phát sáng, độ hiếm ngẫu nhiên, hiệu ứng + sfx) — em sẽ đưa bản phác trước vì đụng kinh tế Reef.
- Chờ Sếp:  (hướng dẫn từng bước + nhiệm vụ thưởng nhẹ + nút ẩn/hiện trong Cài đặt) rồi em làm; xem thử trên điện thoại thật; quyết định deploy (`cd server; npx wrangler deploy` chỉ khi Sếp bảo).
- Việc tiếp theo: (1) test tay các mục trên, (2) sửa nút <44px trong bàn Poker, (3) deploy khi Sếp duyệt.
- Lệnh: chạy thử `python -m http.server 8741 --bind 127.0.0.1` (hoặc `http://localhost:18743/`); kiểm `python D:\DUY.LUMA\LUMALab\KHO-TRI-THUC\cong-cu\gon.py -- npm test`; audit UI `eval(await (await fetch('/tools/audit-ui.js',{cache:'reload'})).text())`.
- Đừng vấp: điện thoại dọc là chính; không sửa `poker/game/skin.js`; ví chung `lpSharedWallet`; không deploy khi chưa hỏi; sau khi sửa CSS phải xóa cache SW trong trình duyệt thử (`caches.keys()` + `getRegistrations()`) mới thấy bản mới; Poker giữ tông tím riêng.
- Đọc thêm khi cần: `docs/THIET-KE.md`, `CLAUDE.md`.


### (cũ) Hiện tại (cập nhật 21/12/2026, bởi Antigravity)

- Mục tiêu đang theo: làm **2 sự kiện hoạt động mỗi ngày** trong **SỰ KIỆN PLAZA** và khởi tạo hệ thống **`DESIGN.md`** đồng nhất toàn Plaza trên **Stitch Design**.
- Vừa xong trong phiên này (tiếp nối `d53e4a9`):
  - **2 Sự kiện trực tiếp có thưởng thật (`plaza/plaza.js`, `plaza/plaza.css`)**:
    - **🎡 Vòng Quay May Mắn**: 1 lượt quay miễn phí/ngày, 6 ô có trọng số (`+1V`, `+5K Chip`, `+2V`, `+3V`, `+5V`, **`JACKPOT +10V`**), hiệu ứng đèn chạy chậm dần rồi cộng thẳng vào `lpSharedWallet`.
    - **🗝️ Rương Kho Báu Bí Ẩn**: chọn 1 trong 3 rương (`Sapphire`, `Hồng Ngọc`, `Hoàng Kim`) mỗi ngày để nhận ngẫu nhiên `+2V`, `+4V` hoặc `+8K Chip`, mở xong lật xem cả 2 rương còn lại.
    - Tự động hiện lại `#gmDesc` khi mở các khu sắp mở sau khi vừa mở bảng Sự kiện.
  - **Hệ thống `DESIGN.md` trên Stitch Design**:
    - Tạo project **`LUMA PLAZA — AAA Design System`** (`projects/6785866997314650757`) và lưu `DESIGN.md` chuẩn hóa toàn bộ bảng màu Sapphire–Vàng, `Baloo 2`, quy tắc **HUD không đóng hộp (`--aaa-sh`)**, kính mờ (`--aaa-glass`), nút sơn mài `14px`, bố cục từng game và 2 sự kiện ngày.
  - **Cache**: gắn `?v=96` cho `plaza.css` & `plaza.js` trong `index.html`; nâng `BAN` trong `sw.js` lên `lpz-v96`.
- Kiểm tra đã chạy:
  - `node --check plaza/plaza.js`: đạt.
  - `npm test` (qua `gon.py`): Plaza 8, Reef 14, Blocks 16, Swim 21, Poker 151 đạt (lần 1 vướng 1 test random `blind tăng theo phút 6 phút` bên `server`); chạy lại `npm --prefix server test`: **ĐẠT 55/55 + 32/32**, 0 lỗi.
- Chưa làm / Chờ Sếp:
  - Chưa chụp/đẩy toàn bộ màn hình live của 4 game lên canvas Stitch để phê bình/tối ưu chi tiết từng màn (có thể làm bước tiếp theo trên project `6785866997314650757`).
  - Chưa mở lại trình duyệt test tay Vòng Quay & Rương Kho Báu (`http://localhost:18743/sanh3d/index.html` → bấm `SỰ KIỆN`).
  - Chưa push/deploy (tệp trung gian Blender vẫn để unstaged).
- Đừng vấp: điện thoại dọc là chính; không push/deploy khi chưa hỏi Sếp; không sửa `poker/game/skin.js`; ví chung `lpSharedWallet`.


### Trước đó (21/12/2026, Antigravity — `d53e4a9`)

- LUMA BLOCKS: thêm `--aaa-sh` & `--aaa-glass` vào `kit/kit.css`, bỏ đóng hộp HUD (chỉ số nổi halo `--aaa-sh`), đồng bộ menu kính mờ + lưới mốc 2×2 với LUMA SWIM; `lpz-v95`.

### Trước đó (21/12/2026, Antigravity — `416158f`)

- LUMA SWIM: bỏ nút cửa hàng trang trí khỏi menu, thêm thưởng Vàng theo mốc ngọc trai (`15/35/60/100 → +1/+2/+3/+5V`), menu kính mờ `backdrop-filter: blur(10px)` + 2 lưới pill 2×2; `lpz-v94`.

### Trước đó (21/12/2026, Antigravity — `2377336`)

- LUMA BLOCKS: tạo banner VIP `blocks/img/menu-hero.webp` (`720×260`), ghép `logo.webp`, icon vàng từng mốc điểm, nền kính mờ cho HUD (`ĐIỂM/DÒNG/KỶ LỤC`, `GIỮ/CẤP/VÀNG NGÀY/TIẾP`), `lpz-v93`.

### Trước đó (21/12/2026, Antigravity — `492bbb4`)

- LUMA Reef: đổi thứ tự thanh đáy (`Đơn hàng · Cửa hàng · Bể cá · Sách cá · Cài đặt`), ẩn scrollbar máy tính, thêm `dragScroll` bấm giữ kéo cho `#panelBody`, `lpz-v92`.

### Trước đó (21/12/2026, Antigravity — `0ebb135`)

- LUMA SWIM: tăng tốc độ bơi (`V0`: `8 → 14 m/s`, `V_MAX`: `18 → 26 m/s`, `V_RAMP`: `250 → 140`), đổi làn `0.16 → 0.12s`, nhảy `0.75 → 0.60s`, lặn `0.65 → 0.52s`, `rowGap` `Math.max(12.2, 20 - dist/240)`, đồng bộ `playbackRate` & `FOV`, `lpz-v91`.

### Trước đó (21/12/2026, Antigravity — `a91fc91`)

- LUMA SWIM cảnh 3D dưới nước: caustic đáy cát, mặt nước `y=13.5`, 6 god rays, 3 cổng vòm đá–vàng, rong biển, 2 đàn cá nhỏ, 3 tầng độ sâu (biome), camera nghiêng + FOV, nổ 18 hạt ngọc; `61 fps / 16.7 ms` ở `390×844`; `lpz-v89`.

### Trước đó (21/12/2026, Antigravity — `03fe87e`)

- Sảnh 3D `v88`: thêm hoa văn/trang trí (thảm tròn viền vàng, tia nắng Art-Deco, biển nhung, chậu hoa, bình cổ), bỏ dầm trần & thoi vàng, Việt hóa 9 nhãn nổi (`ĐÁNH BÀI`, `NUÔI CÁ`, `XẾP HÌNH`, `BƠI`), `lpz-v88`.

### Trước đó (21/12/2026, Antigravity — `1ff95cd`)

- Nâng cấp texture 3K AgX (`Medium High Contrast`), clearcoat sàn đá cẩm thạch, vàng champagne chải xước, phào khung tranh vàng tường, `lpz-v85`.

### Trước đó (21/12/2026, Antigravity — `3633b3f`)

- Màn tải VIP Sảnh 3D tối ưu (`0–100%` thật, chờ đủ texture, `renderer.compile`, prefetch ảnh Sảnh 2D lúc rảnh, mẹo xoay vòng, tự bỏ qua khi `?from=...`), `lpz-v84`.

### Trước đó (21/12/2026, Antigravity — `c21254f`)

- Chốt phòng 3D `7.8m` nướng `192 samples`, đưa `SỰ KIỆN` & `CÀI ĐẶT` vào rõ khung hình, phá cache GLB `?v=83`, `lpz-v83`.

### Trước đó (21/12/2026, Antigravity — `7dccc89`)

- Sửa vòng tròn nút `×` bị đè viền, bỏ nút `Vào sảnh 3D` / `Chuyển sang sảnh 2D` trong bảng Cài đặt, khôi phục phòng `7.8m`, `lpz-v82`.

### Trước đó (21/12/2026, Antigravity — `52a4c90`)

- Bỏ `#dock` trùng, mở rộng phòng `RW=7.8m`, thêm 2 khối `SỰ KIỆN` & `CÀI ĐẶT`, bật bấm nhãn `#tags`, `lpz-v81`.

### Trước đó (21/12/2026, Antigravity — `8fb88e2`)

- Bỏ số Chip/Vàng trùng lặp (`.phChip`) trên 4 thẻ hero Sảnh 2D, căn phải nút `VÀO CHƠI`, `lpz-v80`.

### Trước đó (21/12/2026, Antigravity — `ad5b939`)

- Nâng cấp đồ họa bảng Điểm danh tháng chuẩn VIP Sapphire–Vàng; đổi Poker → `LUMA CARD` trên Sảnh 2D & Sảnh 3D; `lpz-v79`.

### Trước đó (21/12/2026, Antigravity — `23dae62`)

- LUMA BLOCKS nền VIP Art Deco mới + điều khiển 1 tay lưới 3×2; `#webBar` tự gắn lên mọi game trên web PC căn chuẩn `y=58px`; `lpz-v78`.

### Trước đó (21/12/2026, Antigravity — `c6461ee`)

- Thêm thanh web máy tính `#webBar` (`webbar.js`) vào Sảnh 3D (`lpz-v77`).

### Trước đó (21/12/2026, Antigravity — `d7c8052`)

- Đồng bộ nút sơn mài viền vàng `14px`, phông `Baloo 2`, bánh răng 3D `i6-gear.webp` trên Plaza, Sảnh 3D, Swim, Blocks, Reef qua `kit/kit.css`; luôn hiện `‹ Plaza` trên menu Swim; `lpz-v76`.

### Trước đó (21/12/2026, Antigravity — `0654e06`)

- LUMA SWIM: vẽ nền cung điện đại dương (`swim/img/bg-menu.webp`) và banner menu đầu (`swim/img/menu-hero.webp`), `lpz-v74`.

### Trước đó (21/12/2026, Antigravity — `a0d5d41`)

- LUMA SWIM: nâng cấp UI, HUD, icon (`Baloo 2`, bánh răng 3D `i6-gear.webp`, tim ruby bóng, ngọc trai SVG viền vàng, modal VIP khung vàng, `.btnGold` 3D), `lpz-v73`.

### Trước đó (21/12/2026, Antigravity — `e91d7ba`)

- Dọn Sảnh 2D: bỏ 3 nút trùng `.levents`, kéo `.lpage` sát dưới `.ltop`, thay tab `Điểm danh` ở `#ltabs` bằng `Sự kiện`, `?v=72`, `lpz-v72`.

### Trước đó (21/12/2026, Antigravity — `1813ab7`)

- Vẽ mới và thay 2 ảnh hero VIP thật `840×360` WebP cho **LUMA BLOCKS** (41 KB) và **LUMA SWIM** (48 KB), `?v=2`, `lpz-v71`.

### Trước đó (21/12/2026, Antigravity — `6e5daf1`)

- Chuyển cảnh camera 3D Bezier bậc 3 liên tục khi vào, Bezier bậc 2 khi lùi ra, `idleMix`, ẩn `#loader` khi quay từ game về, zoom nhẹ FOV khi mở bảng; `lpz-v70`.

### Trước đó (21/12/2026, Antigravity — `16a8d2d`)

- Xác nhận mặc định Sảnh 3D; nướng `192 samples` (gạch đá cẩm thạch kẻ mạch vàng, damask, thảm viền đôi vàng, đèn cây art-deco, gối tựa vàng); thêm hoạt ảnh Blocks/Swim/Kho Vàng/Điểm danh; `lpz-v69`.

### Trước đó (21/12/2026, Antigravity — `c82b09b`)

- Đồng bộ thanh trên Sảnh 3D giống Sảnh 2D, dời Cài đặt xuống dock 5 nút, treo bảng Điểm danh lên tường phải, thêm texture procedural bản `--quick`, kẹp biên nhãn nổi `#tags`, `lpz-v68`.

### Trước đó (21/12/2026, Antigravity — `ab68445`)

- Sửa iframe nhúng trong suốt, thêm thẻ hero Blocks/Swim và nút `✦ Sảnh 3D` ở sảnh 2D, thêm camera thở nhẹ/nghiêng, bụi vàng, màn tải `#loader`, `lpz-v67`.

### Trước đó (21/12/2026, Claude — bàn giao 3252b3a)

- Đã mở rộng phòng 3D (`25b72e9`, nướng `--quick`) và dựng bộ khung chế độ nhúng `?embed=1`, HUD, 4 lối tắt, nhãn nổi `#tags` trong `sanh3d/` (`3252b3a`).

### Trước đó (21/12/2026, Codex)

- Mục tiêu trên master là toàn Plaza chơi dọc. Reef 450×900 ở mọi chiều rộng, dùng ảnh nền sảnh riêng ngang/dọc, cache lpz-v26. Bỏ bố cục hai cột.
- Đã sửa trai ngọc giật khi nhấn, thêm Cài đặt Reef (lpReefOptions, calm chung lpPrefs), fish/game/water.js vẽ sóng, nắng, lá, hạt. Chuyển động 2D trên nền tĩnh.
- Thả mồi trừ ngay một phần, lưu pellets ở từng bể, trôi đáy tới khi cá đúng loại đói ăn. Thay quy tắc cũ. Đồ trang trí mua một lần, chỉnh riêng từng bể.
- gon.py -- npm.cmd test đạt mã 0. Plaza 8, Reef 12, Poker 151, server đạt. Kiểm trình duyệt 360×720, 390×844, 990×700, tọa độ vỏ trai không đổi khi nhấn. Bể thử riêng thả 2 phần, reload rồi cá tự ăn 1, kho giữ 8, còn 1 phần. Cài đặt lưu sau reload.
- Chưa đo FPS và cảm ứng máy thật. Chưa commit mã/ảnh, push hoặc deploy. Chờ Sếp duyệt phát hành.
- Thử [Reef](http://localhost:18743/fish/index.html). Nếu cần chạy lại python -m http.server 18743 --bind 127.0.0.1. Python ở C:\LUMALab\AI\ComfyUI_windows_portable\python_embeded\python.exe.
- Tiếp theo kiểm trên máy thật, phát hành đồng bộ Worker và web khi được phép, nhớ cả tệp mới chưa theo dõi. Đừng thêm nút trùng hoặc chuyển game ngang.
- Đọc lịch sử về Google, bàn thật, tỉ giá và hero. Cảnh báo nhật ký sao lưu SSD còn tồn tại.



### Trước đó (21/12/2026, Codex)

- Mục tiêu trên master là Reef có cá bơi, cho ăn kéo thả và mua đồ trang trí tương tác.
- Đã thêm fish/core/shoal.js, fish/game/scene.js, img/reef-garden.webp, fish/decor/ và cập nhật giao diện, lõi, cache lpz-v23. Mỗi lần thả một phần đúng loại, chỉ trừ khi cá ăn. Chạm nước trống không có hiệu ứng.
- Cửa hàng → Trang trí có 6 món 2–9 Vàng (giá tạm), mua một lần dùng ở mọi bể, mỗi bể một bản mỗi món. Kéo, đổi cỡ, lật, trước/sau, cất. Lưu cục bộ lpFishState. Bán cá ở danh sách.
- gon.py -- npm.cmd test đạt mã 0, Plaza 8/8, Reef 11/11, Poker 151/151, server đạt. Trình duyệt 320×640 và 390×844 đã thử mua và kéo trai ngọc, cất đặt lại, lưu vị trí/lớp sau reload, ngắm toàn bể, hai cá ăn 10→9→8, thả ngoài không trừ.
- Chưa thử cảm ứng trên máy thật hoặc từng hiệu ứng của cả 6 món. Chưa push, deploy hoặc commit mã và ảnh. Chờ Sếp duyệt phát hành.
- Xem [bể thử hai cá](http://localhost:18743/fish/) khác ví [bản Sếp](http://127.0.0.1:18743/fish/). Nếu tắt thì python -m http.server 18743 --bind 127.0.0.1. Python ở C:\LUMALab\AI\ComfyUI_windows_portable\python_embeded\python.exe.
- Tiếp theo khi Sếp cho phép thì phát hành đồng bộ web và Worker, kiểm cache, ví và Reef. Nhớ đưa cả ảnh và JS chưa theo dõi vào commit mã.
- Đọc lịch sử gần nhất về Google đã đăng nhập, bàn online 2/2, tỉ giá và hero. Đầu phiên còn báo thiếu nhật ký sao lưu SSD.



### Trước đó (21/12/2026, Codex)

- Mục tiêu trên master là hoàn thiện giao diện Reef, thống nhất hero và bỏ nút trùng trong Plaza.
- Đã làm lại fish/index.html, fish/game/fish.css và fish.js, 24 sprite WebP, 2 cột desktop và 4 thẻ mobile. Hai hero trong plaza/plaza.js dùng chung phTitle, bỏ btnSetTop và CSS thừa. sw.js lpz-v21.
- gon.py -- npm.cmd test đạt mã 0. Kiểm trình duyệt 390×844, 320×640 và 1050×750. Cài đặt dưới mở được, ví không còn bánh răng. Bản mới [Plaza](http://127.0.0.1:18743/index.html) và [Reef](http://127.0.0.1:18743/fish/).
- Google đã đăng nhập và đồng bộ VAULT thành công trên trang thật sau khi thêm origin. Thử Node qua gon.py với POST /room và WebSocket của Worker thật đạt 2/2 khách khác ghế, đã rời, chưa chơi ván thật. Wrangler cục bộ đạt 15/15.
- Chưa commit mã, ảnh, chưa push hay deploy. Tỉ giá và giao diện mới chỉ có ở máy. Chờ Sếp duyệt phát hành.
- Tiếp theo khi được phép phát hành đồng bộ Worker và web rồi kiểm cache, ví và Reef trên [trang thật](https://haiduy2405.github.io/luma-plaza/).
- Chạy python -m http.server 18743 --bind 127.0.0.1 nếu máy chủ đã tắt. Python dùng C:\LUMALab\AI\ComfyUI_windows_portable\python_embeded\python.exe.
- Tránh nút và thông tin trùng. Đọc lịch sử gần nhất khi cần. Còn cảnh báo nhật ký sao lưu SSD.



### Trước đó (21/12/2026, Codex)

- Mục tiêu master là xác nhận Google và bàn thật trên [Plaza](https://haiduy2405.github.io/luma-plaza/).
- Đã thêm https://haiduy2405.github.io vào Authorized JavaScript origins của Web trong dự án luma-plaza, mở lại xác minh đủ 4 origin. Google báo cần 5 phút tới vài giờ.
- Đã chạy trong server với wrangler dev --local --port 8787 và gon.py -- node test-online-dev.mjs đạt 15/15. Đã dừng Wrangler.
- Đang mở bản mới [Reef](http://127.0.0.1:18743/fish/) cho Sếp xem bằng python -m http.server 18743 --bind 127.0.0.1. Bản công khai chưa có sprite và tỉ giá Poker mới.
- Chờ Sếp thao tác nếu Google yêu cầu xác thực. Chưa xác nhận đăng nhập hay bàn production.
- Tiếp theo kiểm tra Cài đặt → Google rồi thử bàn. Chỉ phát hành web và Worker khi Sếp yêu cầu.
- Kiểm bằng npm test qua gon.py. Mã và 24 WebP còn ở working tree. Cổng 8741 có dịch vụ khác.
- Đọc lịch sử ngay dưới để xem kiểm tra sprite và tỉ giá. Đầu phiên còn cảnh báo nhật ký sao lưu.



### Trước đó (21/12/2026, Codex)

- Mục tiêu trên master là hoàn thiện Reef và thử Google cùng bàn online thật.
- Đã thay SVG bằng 24 WebP trong fish/sprites cho bể, cửa hàng, Sách cá. sw.js lpz-v19 lưu cả 24 ảnh. Giữ thay đổi tỉ giá ở mốc trước (1/5/20 Vàng đổi 5.000/28.000/125.000 Chip).
- gon.py -- npm.cmd test đạt mã 0, Plaza 8/8, Reef 8/8, Poker 151/151 và server đạt. node --check fish/game/fish.js đạt. Trình duyệt cục bộ tải 24 ảnh sách, 8 ảnh shop và thả guppy thành công.
- Chưa commit mã và ảnh, chưa push hoặc deploy Worker. Chưa thử đăng nhập thành công và bàn thật.
- Chờ Sếp thêm https://haiduy2405.github.io vào Authorized JavaScript origins của client 965413648749-pacces0… ở [Google Cloud](https://console.cloud.google.com/apis/credentials). GSI báo origin không được phép trên [Plaza](https://haiduy2405.github.io/luma-plaza/).
- Tiếp theo thử lại đăng nhập và bàn online. Khi Sếp cho phép thì phát hành đồng bộ web và Worker.
- Kiểm bằng npm test qua gon.py. Python ở C:\LUMALab\AI\ComfyUI_windows_portable\python_embeded\python.exe. Dùng -m http.server 18743 --bind 127.0.0.1 cho Reef vì 8741 đang có dịch vụ khác.
- Lưu ý nhật ký sao lưu SSD chưa đọc được. Đọc docs/THIET-KE.md và lịch sử khi cần.



### Trước đó (21/12/2026, Codex)

- Mục tiêu trên master là đồng bộ đổi Vàng một chiều giữa Plaza, Poker và VAULT.
- Đã sửa poker/core/economy.js theo core/plaza.js, giữ thưởng gói lớn (1/5/20 Vàng nhận 5.000/28.000/125.000 Chip), bỏ x50. server/src/wallet.js dùng ECO.EXCHANGE. Tăng cache hai sw.js.
- Đã chạy gon.py -- npm.cmd test, mã 0. Plaza 8/8, Reef 7/7, Poker 151/151, server đạt. selftest.js kiểm hai bảng giống nhau, server/test-vault.mjs kiểm x5.
- Mã còn ở working tree, chưa push hay deploy Worker. Reef v2 vẫn dùng SVG. Chưa thử Google và bàn thật.
- Chờ Sếp chọn có làm 24 sprite và xác nhận đã thêm https://haiduy2405.github.io ở [Google Cloud](https://console.cloud.google.com/apis/credentials).
- Tiếp theo khi được phép, triển khai Worker cùng bản web rồi kiểm đăng nhập và bàn trên https://haiduy2405.github.io/luma-plaza/.
- Kiểm lại bằng npm test. Python trên máy dùng C:\LUMALab\AI\ComfyUI_windows_portable\python_embeded\python.exe để chạy gon.py và dau-phien.py.
- Lưu ý bản Worker cũ có thể trả sai gói. Đầu phiên báo thiếu nhật ký sao lưu SSD. Đọc docs/THIET-KE.md và lịch sử Reef v2 khi cần.



### Trước đó (cập nhật 21/12/2026, bởi Antigravity)

- **Mục tiêu**: **1 repo duy nhất** cho toàn bộ siêu game **LUMA Plaza** (`games\LUMA-PLAZA`) gồm sảnh Plaza (`/`), game con #1 **LUMA POKER** (`poker/`), game con #2 **LUMA Reef** (`fish/`) và **1 máy chủ Cloudflare Worker** (`server/`).
- **Vừa xong, đã commit & push lên GitHub Pages**:
  - **LUMA Reef v2 (`fish/` + Plaza Hero Card)**: nâng cấp toàn diện đồ họa 16+ & chiều sâu gameplay:
    - **2 ảnh nghệ thuật riêng**: `img/hero-reef.jpg` (banner Hero ngang dài cho thẻ **LUMA REEF** trên Plaza, ngang tầm **LUMA POKER**) và `img/bg-reef-tank.jpg` (nền bể thủy cung sâu có ánh sáng caustics).
    - **3 loại bể riêng**: Bể Nước Ngọt (mở sẵn), Bể Thủy Sinh (`80V`), Bể Hoàng Gia (`250V`); mỗi bể mở rộng `4 → 8` ô riêng, filter màu riêng.
    - **3 loại thức ăn mua bằng Vàng (không miễn phí)**: Cám Tảo (`1V/10 phần`), Trùn Huyết (`3V/10 phần`), Tép Thịt (`8V/10 phần`).
    - **Cơ chế sinh thái cá ăn cá**: cá săn mồi (`Betta`, `Thiên Thần`, `Cá Rồng`) khi đói sẽ tự ăn cá mồi nhỏ (`Bảy Màu`, `Neon`) chung bể và hiện cảnh báo.
    - **Cân bằng giá trị Vàng toàn Plaza**: Vàng quý hiếm như tiền nạp (`1V = 5.000 Chip`; điểm danh `+1V/ngày`, bội số 7 `+3V`, cuối tháng `+5V`, mốc tháng `+5/+10/+15/+30V`; đơn hàng ngày Hồ Cá giảm thưởng gọn gàng +5V khi xong cả 3).
    - Tăng `sw.js` lên `lpz-v17`.
- **Đã kiểm thật**:
  - `npm test` (tại gốc `LUMA-PLAZA`): Plaza **7/7**, LUMA Reef **7/7**, Poker `--nhanh` **151/151**, Server **55/55** + **32/32** — **0 lỗi**.
  - Trình duyệt dọc 450×900 (`http://127.0.0.1:8752/index.html` → `fish/index.html`): 2 Hero Card bằng nhau, ảnh `hero-reef.jpg` & `bg-reef-tank.jpg` HTTP 200 sắc nét, điểm danh `+3V` → mua Cám Tảo (`-1V`, kho `10`) → mua Cá Bảy Màu (`-1V`, bơi trong bể `1/4 ô`), **0 lỗi JS / 0 lỗi 404**.
- **Chưa làm / chưa kiểm**:
  - Đăng nhập Google thật trên trang online `https://haiduy2405.github.io/luma-plaza/` (cần Sếp thêm `https://haiduy2405.github.io` vào *Authorized JavaScript origins* trên Google Cloud Console).
  - Chưa đồng bộ tỉ giá Vàng mới (`1V = 5.000 Chip`) vào `poker/core/economy.js` nếu Sếp muốn Poker dùng cùng tỉ giá mới.
  - Chưa thử bàn online trên máy chủ live và chưa thử điện thoại thật.
- **Chờ Sếp**:
  - Thêm `https://haiduy2405.github.io` vào Google Cloud Console để thử đăng nhập Google thật trên web online.
  - Chốt có muốn đồng bộ tỉ giá Vàng mới sang `poker/core/economy.js` và vẽ sprite ảnh riêng cho từng loài cá không.
- **Việc tiếp theo**:
  1. Đồng bộ tỉ giá Vàng mới sang `poker/core/economy.js` & máy chủ nếu Sếp duyệt.
  2. Thử thật đăng nhập Google chung Plaza ↔ Poker ↔ LUMA Reef trên web online.
- **Lệnh & Đừng vấp**:
  - Kiểm toàn bộ: `npm test`. Xem trên trình duyệt: `python -m http.server 8752 --bind 127.0.0.1` trong `D:\DUY.LUMA\LUMALab\games\LUMA-PLAZA`. Deploy máy chủ: `cd server; npx wrangler deploy`.
  - Nhớ tăng `BAN` trong `sw.js` (`lpz-v17`) / `poker/sw.js` khi sửa mã; không sửa đè `poker/game/skin.js`; ảnh trong `plaza/plaza.css` dùng đường dẫn `../img/...`; cấm đổi Chip ngược về Vàng.

### (cũ) Hiện tại (21/12/2026, Claude)

- LUMA SWIM nướng bóng vật cản (21/12): build_swim.py nướng Cycles vào MÀU ĐỈNH (không ảnh, glb vẫn 179 KB) cho san hô, cọc lưới, đá chắn, tháp san hô/cụm đá/hải quỳ hai bờ (decor_a, b, d) với cùng nắng xiên + nước xanh như đường (build_road.py); mặt cát nhận bóng và hắt sáng; đỉnh bị đen (lọt trong hình khác) được nâng sàn 42% màu gốc, đá tối hơn 28% cho dễ nhận là vật cản. swim.js dùng MeshBasicMaterial màu đỉnh (không đèn, vẫn có sương); bỏ xoay ngẫu nhiên đá/trang trí vì ánh sáng đã nướng cố định. Tảo bẹ (decor_c), sứa, ngọc trai, cá giữ vật liệu cũ (tảo nướng ra bạc nhợt; sứa/ngọc có phát sáng). Đo: 49–57 lệnh vẽ, ~15–17k tam giác, ~60 FPS; audit-ui sạch 3 cỡ; sw.js lpz-v66. Chưa đo máy thật; nướng lại: `blender -b --factory-startup -P tools/blender/build_swim.py` (-- quick để nhanh).

- LUMA SWIM đường nướng sáng (21/12): tools/blender/build_road.py nướng Cycles (nắng xiên ấm + nước xanh, bóng sỏi, hai bờ dốc, vạch phân làn tính bằng nút vật liệu, có 2 bản sao ±12 m để mép nối liền) ra swim/models/road.glb (mặt đường UV + sỏi màu đỉnh, 112 KB) và swim/img/road_bake.png → `python tools/road_texture.py` đổi sang road_bake.webp (13 KB, PNG đã xóa, nướng lại thì chạy 2 lệnh này; thêm `-- quick` để nướng nhanh). swim.js lát 8 đoạn bằng MeshBasicMaterial (sáng cố định + sương), sỏi vẫn là vật liệu chuẩn; lỗi nạp thì giữ sàn canvas. build_swim.py không còn road_tile. Đo: 41–46 lệnh vẽ, ~15k tam giác; audit-ui sạch 3 cỡ; không thấy vệt nối giữa các đoạn khi cuộn. sw.js lpz-v65. Chưa: sỏi và mặt đường lệch nhẹ sáng/tối (sỏi dùng đèn game), chưa nướng bóng cho san hô/đá chắn, chưa đo máy thật.

- LUMA SWIM đường + đuôi cá (21/12): tools/blender/build_swim.py (nay xuất đúng swim/models/swim.glb, 190 KB) thêm `road_tile` (đoạn cát 12 m × 16 m, gợn sóng tuần hoàn để nối liền, hai bờ dốc nhẹ, nét đứt phân làn, ~34 viên sỏi/vỏ sò, tô màu đỉnh, tạo mặt phẳng low-poly) và đuôi cá mới (xòe hai thùy, nằm ngang, quẫy quanh gốc). swim.js lát 8 đoạn trôi theo quãng đường (tái dùng vòng, ẩn sàn canvas cũ khi nạp xong; GLB lỗi thì dùng sàn cũ). Đo: 34–48 lệnh vẽ, ~16–17k tam giác, ~60 FPS trên trình duyệt thử; audit-ui sạch 360x640/390x844/412x915. sw.js lpz-v64. Chưa: đo máy thật (17k tam giác + 48 lệnh vẽ nên nhẹ), đoạn đường chưa nướng sáng Cycles (vẫn tô màu đỉnh), chưa đổi màu nền theo độ sâu cho đường.

- LUMA SWIM cửa hàng trang trí (21/12): nút "Cửa hàng trang trí" ở màn chờ. 3 nhóm, 15 món, chỉ đổi vẻ ngoài: Vệt nước sau cá (Xanh ngọc 3, Hồng san hô 6, Ánh vàng 10, Cầu vồng 20 Vàng), Khung số mét (Viền vàng 5, Viền san hô 5, Viền ngọc trai 10, Hoàng kim 20), Màu ngọc trai (hồng 4, tím 4, vàng 8, đen 12); món mặc định miễn phí. Mua bấm hai lần ("Chắc chắn?") rồi trừ Vàng khỏi lpSharedWallet (source 'swim'), tự gắn món mới mua. Lõi: R.SHOP/buy/equip/equipped trong swim/core/swim.js, lưu trong lpSwimState (owned, equip, v2; id lạ bị bỏ). 20 test Swim đạt, npm test đạt, audit-ui sạch 360x640/390x844/412x915 (màn chờ, cửa hàng, đang chơi, hết ván), thử mua thật trên trình duyệt ví 60→16 Vàng đúng. sw.js lpz-v63. Giá Sếp chỉnh trong mảng SHOP. Chưa: đo máy thật; chưa đồng bộ món đã mua qua tài khoản Google (chỉ lưu máy này).

- LUMA SWIM R3 (21/12): Sếp đổi tên RUN → SWIM; thư mục `swim/` (core/swim.js, game/swim.{js,css}, models/swim.glb, audio/bgm-swim.m4a, tools/), tài liệu docs/LUMA-SWIM.md, test `npm run test:swim` (18 test), khóa lưu lpSwimState/lpSwimFish, ví source 'swim'. Đã nối Plaza: ô "Đấu trường" thành LUMA Swim (id 'swim', status live, ảnh thẻ img/zone-swim.webp — PIL vẽ tạm, nên thay bằng bản Codex), cổng xoáy trong phòng 3D mở thật (sanh3d STATIONS id 'runner' → ../swim/index.html), sw.js lpz-v62 precache swim (không precache nhạc). Chọn cá trước khi bơi: đọc lpFishState (Hồ Cá), mỗi loài một kỹ năng nhỏ (guppy đổi làn nhanh, goldfish/koi/arowana ngọc nhân điểm, neon/betta/discus bất tử lâu hơn, angel/koi nhảy cao; không đổi số tim), màu thân theo loài. Kiểm 360x640, 390x844, 412x915 audit-ui sạch (màn chờ + đang chơi + hết ván), npm test đạt, luồng thật 2D thẻ Swim và 3D cổng → game. Chưa: đo máy thật, cửa hàng trang trí, nghe nhạc.

- LUMA SWIM R2 (21/12): hình và nhạc. Mô hình low-poly dựng bằng Blender (`python tools/blender/build_swim.py` → swim/models/swim.glb, 82 KB, màu đỉnh có tô tối dần xuống đáy, không ảnh): cá (thân + đuôi riêng để quẫy), san hô, cọc lưới + phao, đá, sứa, ngọc trai, 4 kiểu trang trí hai bờ (tháp san hô, cụm đá, tảo bẹ, hải quỳ). run.js nạp bằng GLTFLoader, lỗi thì dùng hình khối cũ. Nhạc nền `swim/audio/bgm-swim.m4a` (92,6 giây, 1,1 MB, vòng lặp, sinh bằng ACE-Step qua ComfyUI từ swim/tools/nhac.json, chọn bản đều nhất bằng swim/tools/lam_nhac.py; Claude chưa nghe được, Sếp nghe thử), nhanh dần theo tốc độ, có công tắc Nhạc nền trong Tạm dừng, theo lpPrefs.music. Đo: 28–47 lệnh vẽ, ~5–8k tam giác, ~60 FPS. Kiểm audit-ui sạch ở 360x640, 390x844, 412x915. Còn xấu/chưa làm: đuôi cá nhìn từ sau hơi to (chỉnh trong build_swim.py), chưa có đoạn đường nướng sáng riêng (sàn vẫn là vân cát vẽ bằng canvas), chưa nối Plaza/precache, chưa kỹ năng cá, chưa thử máy thật. ComfyUI em đã bật để sinh nhạc rồi đã tắt lại.

- LUMA SWIM bản thử R0+R1 (Sếp chốt camera 3D, còn lại theo docs/LUMA-SWIM.md): swim/core/swim.js (lõi thuần, 17 test trong swim/selftest.js, npm test đã gọi), swim/index.html + swim/game/run.{js,css} (Three.js, 3 làn, vuốt/chạm nửa màn/bàn phím, 3 tim, Vàng theo mốc 500/1.200/2.500/4.500 m trần 100/ngày ghi lpSharedWallet source 'run', lưu lpSwimState). Chạy thử: /swim/index.html (?fps hiện FPS, ?motion bỏ giảm chuyển động). Đã thử trên trình duyệt thử ở 360x640, 390x844, 412x915: audit-ui sạch, vuốt/chạm/nhảy/lặn đúng, chết ra bảng Hết ván, Vàng cộng đúng 1 lần. 54–86 lệnh vẽ, ~60 FPS. CHƯA: nhạc, hình đẹp (đoạn đường Blender, cá thấp tam giác), nối Plaza (ô Đấu trường, cổng 3D mở thật), sw.js precache, thử máy thật, kỹ năng cá, trang trí.

- Đã viết đề xuất thiết kế game bơi vô tận dưới nước thay Đấu trường: docs/LUMA-SWIM.md (LUMA SWIM tên tạm; 3 làn vuốt, camera sau lưng bằng Three.js, mốc Vàng theo quãng đường trần 100/ngày, cá Reef làm áo, mốc R0–R3). Chưa có mã. Chờ Sếp chốt 4 việc ở mục 11 (tên, luật Vàng, 3D hay 2D cuộn, cá Reef làm áo).

- SẢNH 3D ĐÃ LÀ SẢNH MẶC ĐỊNH (21/12): index.html (gốc) tự chuyển sang sanh3d/ trừ khi có ?lobby=2d, ?open=, ?srv=, localStorage lpLobby='2d' (bấm "Chế độ nhẹ" trong 3D), saveData hoặc không có WebGL. Từ game bấm Về Plaza: 3D chạy hiệu ứng lùi ra đúng khu (sessionStorage lpEnter→lpExit, không cần sửa game). Kho Vàng/Điểm danh/Bạn bè trong 3D mở sảnh 2D (?lobby=2d, Bạn bè mở bảng bạn bè). Cài đặt Plaza có nút "Vào sảnh 3D". sw.js lpz-v61 precache sanh3d, vendor, room. Đã thử luồng thật trên trình duyệt thử: gốc→3D, Reef→về→lùi ra, Chế độ nhẹ nhớ lựa chọn. Chưa thử máy thật; nút Đóng (.px) bảng cài đặt 34px là lỗi cũ, chưa sửa.

- SẢNH 3D ĐỔI HƯỚNG (21/12, Sếp chốt): một phòng cố định nhìn từ cửa, không xoay; chỉ/đặt tay thì món sáng, bấm thì zoom vào rồi vào game (xem docs/SANH-3D.md §7c). sanh3d/sanh3d.js đã viết lại; kiểm 360x640, 390x844, 412x915 sạch lỗi cơ bản, bay thử ?stay chạy được. Đã nướng sáng bằng Blender (tools/blender/build_room.py → sanh3d/room/*), 35 lệnh vẽ; kiểm lại 360x640/412x915 sạch, bay thử Poker chạy. Chưa nối vào Plaza (sảnh 2D vẫn là mặc định), sanh3d chưa vào precache sw.js, chưa thử máy thật.

- Nền bể Reef đã đổi sang img/reef-depth.webp (sw.js lpz-v27, bỏ reef-garden khỏi cache; tệp reef-garden.webp còn trong thư mục, không dùng nữa).
- fish/game/water.js viết lại bằng WebGL (fragment shader): ảnh nền khúc xạ theo sóng, cây hai bên đung đưa, mặt nước nhìn từ dưới lên có vân hội tụ, tia nắng quét, vân nắng trên cát và đá, hạt trôi. Canvas #water nay nằm trong .tankBg. Tùy chọn "Ánh sáng chuyển động" tắt thì mất nắng/vân sáng, "Giảm chuyển động" làm chậm. Máy không có WebGL thì thấy ảnh nền tĩnh. Canvas không dùng thuộc tính hidden (hidden làm ResizeObserver đo 0).
- Đã kiểm trên trình duyệt ở 450x900: không lỗi console, hai khung cách vài giây thấy tia nắng và vân dịch chuyển. npm.cmd test đạt (Plaza 8, Reef 12, Poker 151, server 55+32). Bể chưa có cá khi thử nên chưa nhìn cá chồng lên nước; chưa đo điện thoại thật (hiệu năng GPU, nhiệt).
- Cá bơi (commit sau, sw.js lpz-v28): fish/core/shoal.js thêm depth, tilt, swim, bubble; scene.js cho cá gần/dưới to hơn, cá xa tối và nằm sau (CSS --tone), thân uốn theo nhịp đuôi, nghiêng mượt, nhấp nhô nhẹ, thỉnh thoảng nhả bong bóng ở miệng (tắt khi Giảm chuyển động hoặc tắt Bong bóng). Đã xem 4 cá trong bể ở 450x900, không lỗi, npm test đạt. Vùng chạm và logic ăn mồi giữ nguyên.
- Đuôi cá quẫy bằng khung hình (sw.js lpz-v29): tools/fish_swim.py uốn chính ảnh cá gốc theo sóng đầu→đuôi (cv2.remap, không dùng AI) ra 24 dải 6 khung trong fish/sprites/swim/ (1,3 MB, không precache, cache khi dùng). scene.js đổi khung theo p.phase, ảnh tĩnh hiện tới khi dải tải xong và khi bật Giảm chuyển động. Sửa ảnh cá hoặc thêm loài thì chạy lại python tools/fish_swim.py; selftest kiểm đủ 24 dải. Đã xem trên trình duyệt (phải giả matchMedia vì trình duyệt thử đang bật giảm chuyển động): 6 khung đổi đúng, không cắt đuôi. Biên độ chỉnh bằng AMP trong tool.
- Lá tảo hai bên đã trở lại (lớp canvas 2D phủ trên nước trong water.js); đuôi cá quẫy nhanh hơn (cycle phase*4.6) và biên độ AMP gần gấp đôi, chạy lại tools/fish_swim.py. Trình duyệt thử của Claude luôn bật prefers-reduced-motion, không tắt được từ pane (là cài đặt hệ điều hành) nên khi thử phải giả matchMedia; máy Sếp bật Giảm chuyển động (Plaza hoặc Windows) thì cá chỉ hiện ảnh tĩnh.
- GAME MỚI thay ô Nông trại: LUMA BLOCKS (xếp hình kiểu Tetris) ở blocks/ (core/tetris.js lõi thuần, game/blocks.js + blocks.css, selftest.js 15 test, npm test đã gọi). Đã đăng ký id 'blocks' trong core/plaza.js (status live), thẻ Plaza dùng img/zone-blocks.webp (vẽ bằng PIL, thay zone-farm.webp, tệp cũ còn đó chưa dùng), sw.js lpz-v31 có blocks/*. Luật Vàng (đề xuất của Claude, Sếp chưa duyệt, sửa hằng REWARD_TIERS và DAILY_GOLD_CAP trong blocks/core/tetris.js): mốc điểm trong một ván 1.500/4.000/8.000/15.000 cho tổng 1/2/3/5 Vàng, trả ngay khi đạt mốc, trần 10 Vàng/ngày (Vàng quý: 1 Vàng = 5.000 chip). Hồ sơ lưu ở lpBlocksState, ví ghi vào lpSharedWallet với source 'blocks'. Điều khiển: nút trên màn hình, vuốt/chạm bàn, bàn phím. Đã thử trên trình duyệt: chơi được, Vàng cộng đúng vào ví một lần. Chưa thử cảm ứng thật, chưa đo điện thoại, chưa có nhạc nền (chỉ tiếng bíp WebAudio theo cài đặt Âm thanh Plaza).
- Sếp duyệt luật Vàng Blocks, nâng trần lên 100 Vàng/ngày (DAILY_GOLD_CAP). Nhạc nền Blocks: blocks/audio/bgm-choi.m4a (92 giây, chơi, nhanh dần theo cấp) và bgm-sanh.m4a (68 giây, sảnh/tạm dừng), sinh bằng ACE-Step qua ComfyUI (blocks/tools/nhac.json, lam_nhac.py ghép vòng lặp; flac gốc ở blocks/tools/goc, đã .gitignore). Dùng .m4a vì ffmpeg máy này không có mp3lame (MediaFoundation ghi sai độ dài). Chọn bản theo độ đều âm lượng, Claude chưa nghe được: Sếp nghe thử, không ưng thì sinh lại (xóa goc/*.flac của bản đó rồi chạy sinh.py). sw.js bỏ qua yêu cầu Range để nhạc chạy được trên iPhone, nhạc không precache.
- Giao diện Blocks làm lại: nền động, viền vàng sáng lên khi xóa dòng, khối ngọc, khối vừa khóa lóe, thanh cấp, thanh mốc Vàng, huy hiệu combo, icon SVG, nút nhạc, bảng cài đặt trong màn tạm dừng, điểm chạy số.
- Phone-first (Sếp chốt 21/12): kit/phone.js (--k, --sh, rộng 450 cao 800–1060) áp cho Plaza, Reef, Blocks; tai thỏ qua env(safe-area-inset-*); gợi ý phím chỉ hiện khi có chuột. Đã xem ở 360x640, 390x844, 450x900. Poker đã chuyển (poker/game/app.js fit(): --sh 900–1060; #table và #fx là vùng 450x900 đặt giữa khung cao, nền bgLayer và sảnh giãn; poker/sw.js lp-v56). Đã vào bàn chơi thử ở 390x844, xem sảnh ở 360x640 và 412x915. Chưa thử trên điện thoại thật.
- Ảnh vẽ bằng Codex CLI (codex exec, mô hình sinh ảnh có sẵn; nền xanh #00FF00 rồi tách bằng tools/chroma.py): mồi cá fish/food/{algae,worm,meat}.webp (thay chấm tròn CSS), dải 7 viên ngọc blocks/img/gems.webp (canvas vẽ ô bằng ảnh, còn mã vẽ cũ làm dự phòng), nền blocks/img/bg.webp, thẻ img/zone-blocks.webp. Vẫn còn chỗ dùng hình tạm có thể thay tiếp: biểu tượng game "Đấu trường" sắp mở, icon SVG của Blocks, ảnh nền Plaza/Poker nếu Sếp muốn. Lưu ý chroma.py: ảnh có vật màu xanh lá phải dùng key(..., flood=True).
- Giao diện Reef và Blocks nâng cấp lần 2 (21/12, ảnh Codex vẽ + CSS chất liệu sơn mài viền vàng, không bo phẳng/xanh mặc định): Reef có logo fish/img/logo.webp, khung bể vàng san hô fish/img/frame.webp (border-image trên .tankWrap::before), 5 biểu tượng 3D ở thanh dưới, cửa hàng cá dạng thẻ sưu tầm 2 cột với 3 khung độ hiếm (card-common/rare/legend); Blocks có logo, khung bàn vàng nạm thạch anh tím blocks/img/frame.webp (bàn nay ô 26px, 260x520, khung 308x568), nút điều khiển sơn mài. Các khối CSS mới nằm cuối fish.css và blocks.css. Chưa làm: tab Đơn hàng/Sách cá/Cài đặt của Reef chỉ được hưởng nút và khung chung, chưa có tranh riêng.
- Giao diện lần 3 (21/12, Sếp chê nút "quê" và quá nhiều khung vuông/chữ nhật): bỏ khung vàng kép, nút nổi khối, thẻ đóng khung; thay bằng kính tối, nút chính vàng phẳng bo tròn, nút phụ kính, thanh dưới chỉ biểu tượng + gạch vàng, thẻ cá không viền (dải màu độ hiếm + quầng sáng). Khung bể Reef (fish/img/frame.webp, 30 Vàng, `st.frames/frame`, `A.buyFrame/setFrame`, mua ở Cửa hàng > Trang trí) và khung bàn Blocks (blocks/img/frame.webp, 25 Vàng, `save.frames/frame`, `B.buyFrame/setFrame`, mua ở "Trang trí bàn" trong màn bắt đầu/tạm dừng) là đồ mua tùy chọn, mặc định không khung. Giá 30/25 là giá Claude đặt tạm, Sếp chỉnh trong FRAMES. Các tệp fish/img/card-*.webp không còn dùng. sw.js lpz-v51, test: Reef 14, Blocks 16. Đã xem 390x844 và 360x640; chưa thử máy thật.
- Blocks HUD làm lại (21/12): bàn không khung gọn 260x520 giữa hai cột rộng (Giữ/Cấp/Vàng ngày | Tiếp); nút nhạc và nút tạm dừng riêng đã bỏ, thay bằng một bánh răng ở đầu trang (cạnh số Vàng) mở bảng Tạm dừng + Cài đặt (Nhạc nền, Âm thanh, Rung, Tiếp tục, Trang trí bàn, Chơi lại, Về Plaza). sw.js lpz-v55.
- SẢNH 3D bản thử S0 (21/12, chưa thay sảnh thật): trang riêng `sanh3d/index.html` + `sanh3d/sanh3d.js`, Three.js 0.180 bản rút gọn chép vào `vendor/` (kèm giấy phép; Sếp chưa chốt chính thức việc đưa Three.js vào, xem docs/SANH-3D.md mục 8). Phòng tròn bằng khối đơn sắc, 7 khu (Poker, Reef, Blocks, cổng xoáy "Cá chạy" sắp mở, Kho Vàng, Điểm danh, Bạn bè), vuốt ngang xoay (có quán tính, hít về khu gần nhất, kéo >10px không tính chạm), chạm vật thể hoặc nút VÀO CHƠI để bay vào. Poker: lao tới bàn rồi ngửa lên đèn chùm, ánh sáng vàng tràn màn hình rồi chuyển sang `poker/index.html`; Reef: tiến sát kính, chuyển xanh nước; Blocks: phóng vào màn hình arcade; Cá chạy: lao xuống xoáy nước (chưa có game); 3 khu còn lại chỉ bay sát rồi lùi ra. Ghi `sessionStorage.lpEnter`; mở trang với `?from=poker` (hoặc cờ `lpExit`) thì chạy chiều ngược, camera lùi ra khỏi khu đó. Tham số thử: `?stay` (không chuyển trang, bay xong lùi ra), `?slow=6` (chậm 6 lần để chụp), `?motion` (bỏ qua Giảm chuyển động của máy), `?nofps`. Đo trong trình duyệt thử: ~64 lệnh vẽ, ~8,6k tam giác, đứng yên hạ còn 30 khung/giây, tự co độ nét; không lỗi console, `tools/audit-ui.js` sạch ở 360x640. Chưa đo trên điện thoại thật (khung hình, nóng máy), chưa nướng ánh sáng (S1), game về chưa tự ghi `lpExit`, chưa có sảnh 2D dự phòng tự chuyển, chưa vào precache sw.js.
- Việc tiếp: Sếp xem bằng mắt rồi chỉnh độ mạnh (hằng số trong shader: .0032 khúc xạ, vân cát 3.4/3.0/2.0, tia nắng .72). Nếu muốn có bộ chọn nền cũ/mới thì chưa làm. Chưa commit mã, chưa push, chưa deploy.
- Chạy thử: python -m http.server 18743 --bind 127.0.0.1 (cổng 8741 đã bận). Python dùng C:\LUMALab\AI\ComfyUI_windows_portable\python_embeded\python.exe. Vẫn có cảnh báo thiếu nhật ký sao lưu SSD.

## Quyết định còn hiệu lực

- 21/12 (Sếp): Gộp toàn bộ siêu game **LUMA Plaza** (sảnh Plaza + `poker/` + `server/` + các game con sau) vào **1 repo duy nhất** `games\LUMA-PLAZA`.
- 21/12 (Sếp): Chuyển mọi phần trùng (điểm danh, đăng nhập Google, xóa dữ liệu máy chủ) ra tập trung tại LUMA Plaza, tránh 2 nơi trùng nội dung.
- 21/12 (Sếp): Chỉ có một **SẢNH GAME** duy nhất cho mọi game con; nút vào Poker ghi **VÀO CHƠI**; game nào (kể cả Poker) cũng có cách kiếm Vàng chỉ cần chơi.
- 21/12 (Sếp): Trần thu nhập offline tạm trên máy chủ `VAULT` là **100M chip / ngày** và **1.000 vàng / ngày**.

