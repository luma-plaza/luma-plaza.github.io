# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 24/12/2026, sau khi lên thật Card v404, bởi Claude)

- **Mục tiêu**: tách thành hai app. **LUMA World** (13+, chỉ Vàng) và **LUMA CARD** (18+, chỉ Chip, không phát hành ở Việt Nam). Màn dọc. Kế hoạch: `docs/KE-HOACH-TACH-APP.md`, `docs/KE-HOACH-CHIA-THU-MUC.md`.
- **Đang ở đâu**:
  - **Card thật: `lpz-v404`, `lp-v194`** ở https://playlumacard.pages.dev (Sếp cho lên thật 24/12); trang thử cùng bản: https://thu.playlumacard.pages.dev . Mã: nhánh `chia-thu-muc`, cây `.claude/worktrees/world-het-card-1c5020`, commit lên thật `b9c319d`; đã đẩy mã nguồn sang nhánh `nguon` trên GitHub. Máy chủ thật đã lên theo commit này.
  - **World thật vẫn `lpz-v399`** ở https://luma-plaza.github.io ; https://playlumaworld.pages.dev CHƯA có bản nào. Phiên WORLD (nhánh `pho-hoang-hon`) giữ trang thử https://thu.playlumaworld.pages.dev với bản Hoàng hôn, chờ Sếp thử. Bản kế tiếp lấy số từ `lpz-v405`.
  - Card cũ ở https://luma-plaza.github.io/poker/index.html vẫn mở được, là bản v399.
- **Chuyển Chip từ link Card cũ (24/12, CHỜ Sếp nói lên thật)**: Card `lpz-v405`/`lp-v195` (nhánh này) và trang cũ `lpz-v400`/`lp-v192` (nhánh `card-chuyen`, cây `.claude/worktrees/card-chuyen`, tách từ `an-toan-chat`, chỉ đổi `poker/index.html`, `poker/sw.js`, thêm `kit/chuyen-nha.js`) đều đang ở trang thử, thử trọn vòng đạt. Lên thật theo thứ tự: `node tools/len-app.js lpz-v405 --that --chi card --len` ở đây, rồi `node tools/len-that.js lpz-v400 --len` ở cây `card-chuyen`. Google Cloud đã thêm `https://playlumacard.pages.dev` (24/12).
- **Card v404 có gì**: Sảnh 3D (`card/sanh/{sanh,phong}.js` vẽ, `card/game/sanh.{js,css}` điều khiển; đồ vật và thư viện three dùng chung ở `chung/sanh3d`, `chung/vendor`). Ba lối vào Hold'em (bàn giữa), Sit & Go (bàn xanh có cúp), Pot (hũ vàng); Shop, Rank, Nhiệm vụ, Mini, Điểm danh, Két chip là đồ vật; Bạn bè, Luật chơi, Tình huống là icon. Chạm chế độ thì camera bay tới, danh sách phòng hiện nửa dưới. Sảnh danh sách cũ còn ở Cài đặt "Sảnh gọn" (`lpCard2d`), tự dùng khi máy không có WebGL2. Tính năng đưa lại từ World: cấp, việc tuần, rương, 25 thành tích, tủ đồ, thẻ tên, danh hiệu, nhạc, trọn bộ, thẻ bạn bè.
- **Đã kiểm**: `npm test`, dịch 4494/4494, `xem-sanh-card` ba cỡ, `xem-card-moi`, `thu-card-rieng`, 51 màn nút vàng, tai thỏ, 6 kịch bản Back Card và 3 của sảnh World, ngoại tuyến, bàn Card, chơi online, báo xấu, hai app; trang thật khớp 478 tệp và mở được sảnh, ba chế độ.
- **Chưa kiểm**: điện thoại thật (FPS, nóng máy), đăng nhập Google ở địa chỉ mới.
- **Chờ Sếp**:
  - Google Cloud: thêm `https://thu.playlumacard.pages.dev`, `https://playlumaworld.pages.dev`, `https://thu.playlumaworld.pages.dev` vào Authorized JavaScript origins, chưa có thì không đăng nhập được ở đó.
  - World lên địa chỉ mới bằng bản nào (Hoàng hôn ở phiên WORLD, sau khi thử).
  - Card có cần nhắn tin riêng và xem bạn chơi không: đang bỏ vì danh sách bạn chung với World 13+.
- **Việc tiếp theo**: sửa theo lời Sếp sau khi chơi Card thật; gộp `chia-thu-muc` với `pho-hoang-hon` rồi mới tính `master` (hỏi Sếp trước).
- **Lệnh**: `PYTHONUTF8=1 python tools/bump.py --build --poker <tệp…>`; `node tools/len-app.js --chi card` (thử); `node tools/len-app.js lpz-vNNN --that --chi card --len` (thật, chỉ khi Sếp nói); `APP=card [THAT=1] node tools/thu-trang-thu.js`; `node tools/xem-sanh-card.js <thư-mục-ảnh> [en]`.
- **Đừng vấp**: trang thử trước, thật sau. Nhiều phiên cùng repo: chỉ `git add` phần mình. Tệp nạp bằng `import` sửa `?v=` bằng tay, `do-vat.js` phải cùng số ở mọi nơi. Chạm đồ vật 3D phải bắt ở `click`, không ở `pointerup` (cú click sau sẽ rơi vào thẻ phòng vừa hiện). Không sửa `card/game/skin.js`; không đổi khóa `lp*`; không đổi Durable Object.

## Quyết định còn hiệu lực (luật giao diện, nút, hộp hỏi ở `CLAUDE.md`)

- 24/12: hai app tách hẳn ví, World chỉ Vàng, Card chỉ Chip, không đổi qua lại, Vàng cũ ở lại World, chung một máy chủ. World giữ màn dọc.
- 24/12: chia thư mục theo độ tuổi, mỗi app một địa chỉ; dùng địa chỉ miễn phí trước: `playlumaworld`, `playlumacard`.
- 24/12: tên thế giới là **LUMA World**; mức 13+, được đổi nội dung game để đạt.
- 24/12: mọi bản mới qua trang thử, Sếp chơi thử và nói "lên thật" rồi mới đưa cho người chơi (`docs/TRANG-THU.md`).
- Quyết định 22–23/12 (Back, sảnh 2D/3D, đổi Chip, Shop, rank, trần Vàng, Swim, Bonbon, bàn Card online): vẫn hiệu lực, đọc mục "Quyết định 22–23/12" ở đầu `docs/LICH-SU-TRANG-THAI.md` trước khi sửa các phần đó.

<!-- LICH-SU -->
## Lịch sử (không nạp tự động)

Đã chuyển sang `docs/LICH-SU-TRANG-THAI.md` (22/12/2026).
