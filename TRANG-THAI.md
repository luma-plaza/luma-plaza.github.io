# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 24/12/2026, sau khi lên thật v399, bởi Claude)

- **ĐỌC TRƯỚC, nhánh `pho-hoang-hon` (cây `.claude/worktrees/pho-hoang-hon`, tách từ `chia-thu-muc` `6f2422e`)**: Đợt 1 của `docs/KE-HOACH-WORLD-NANG-CAP.md` xong trên máy: Phố, Sảnh 3D, Sảnh 2D, bảng nổi, chuyển cảnh theo tông Hoàng hôn. CHƯA lên trang thử, chưa thử điện thoại thật. Hai nhánh phiên phụ chưa gộp: `claude/nen-man-cho-338ffa` (nền chờ Blocks, Bonbon, Slice, đã commit), `claude/chu-world-12b099` (bỏ chữ Plaza, commit `68053b1`; gộp thử không xung đột, còn nhánh nền chờ vướng một chỗ ở `world/sw.js`). Đợt 2 chưa bắt đầu, chờ Sếp. `dem-nut-vang` báo lỗi `card-vang` vì bài thử cũ bấm ô Vàng đã bỏ ở Card.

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

## Quyết định còn hiệu lực (luật giao diện, nút, hộp hỏi ở `CLAUDE.md`)

- 24/12: hai app tách hẳn ví, World chỉ Vàng, Card chỉ Chip, không đổi qua lại, Vàng cũ ở lại World, chung một máy chủ. World giữ màn dọc.
- 24/12: chia thư mục theo độ tuổi, mỗi app một địa chỉ; dùng địa chỉ miễn phí trước: `playlumaworld`, `playlumacard`.
- 24/12: tên thế giới là **LUMA World**; mức 13+, được đổi nội dung game để đạt.
- 24/12: mọi bản mới qua trang thử, Sếp chơi thử và nói "lên thật" rồi mới đưa cho người chơi (`docs/TRANG-THU.md`).
- Quyết định 22–23/12 (Back, sảnh 2D/3D, đổi Chip, Shop, rank, trần Vàng, Swim, Bonbon, bàn Card online): vẫn hiệu lực, đọc mục "Quyết định 22–23/12" ở đầu `docs/LICH-SU-TRANG-THAI.md` trước khi sửa các phần đó.

<!-- LICH-SU -->
## Lịch sử (không nạp tự động)

Đã chuyển sang `docs/LICH-SU-TRANG-THAI.md` (22/12/2026).
