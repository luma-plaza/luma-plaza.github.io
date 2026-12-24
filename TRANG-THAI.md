# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 24/12/2026, sau khi lên thật Card v406 và trang chuyển ở link cũ, bởi Claude)

- **Mục tiêu**: tách thành hai app. **LUMA World** (13+, chỉ Vàng) và **LUMA CARD** (18+, chỉ Chip, không phát hành ở Việt Nam). Màn dọc. Kế hoạch: `docs/KE-HOACH-TACH-APP.md`, `docs/KE-HOACH-CHIA-THU-MUC.md`.
- **Đang ở đâu**:
  - **Card thật: `lpz-v406`, `lp-v196`** ở https://playlumacard.pages.dev (Sếp cho lên thật 24/12); trang thử cùng bản: https://thu.playlumacard.pages.dev . Mã: nhánh `chia-thu-muc`, cây `.claude/worktrees/world-het-card-1c5020`.
  - **World thật: `lpz-v408`** ở https://playlumaworld.pages.dev (phiên WORLD lên 24/12, nhánh `pho-hoang-hon`, commit `cfc7bb4`, kèm máy chủ thật mới có `server/src/pho.js`). Địa chỉ cũ https://luma-plaza.github.io vẫn là `lpz-v400`. Bản kế tiếp lấy số từ `lpz-v409` / `lp-v199`.
  - **TRƯỚC lần lên thật Card kế tiếp: `git fetch` rồi gộp `origin/nguon`** (đã gồm Card v406 và v400). `tools/len-app.js` đưa máy chủ lên TRƯỚC khi đẩy `nguon`, nên chưa gộp mà chạy `--len` là đè mất phần máy chủ của World.
  - Link Card cũ https://luma-plaza.github.io/poker/index.html giờ là trang chuyển: tự mang Chip, đồ, tên sang trang mới, mỗi máy một lần (nhánh `card-chuyen`, cây `.claude/worktrees/card-chuyen`). KHÔNG đưa bản cũ hơn lên `master` kẻo mất trang này.
- **v406 có gì**: icon Cài app và Hướng dẫn ở sảnh 3D, hai nút đó trong Cài đặt, bước cài cho iPhone/Android/app nhắn tin, iPhone nhắc đăng nhập Google trước khi cài (app iPhone có ngăn lưu riêng), người chưa có ván nào được mời học 4 bài một lần (`rieng.js`, `lpPokerTut`).
- **Card v404 có gì**: Sảnh 3D (`card/sanh/{sanh,phong}.js` vẽ, `card/game/sanh.{js,css}` điều khiển; đồ vật và thư viện three dùng chung ở `chung/sanh3d`, `chung/vendor`). Ba lối vào Hold'em (bàn giữa), Sit & Go (bàn xanh có cúp), Pot (hũ vàng); Shop, Rank, Nhiệm vụ, Mini, Điểm danh, Két chip là đồ vật; Bạn bè, Luật chơi, Tình huống là icon. Chạm chế độ thì camera bay tới, danh sách phòng hiện nửa dưới. Sảnh danh sách cũ còn ở Cài đặt "Sảnh gọn" (`lpCard2d`), tự dùng khi máy không có WebGL2. Tính năng đưa lại từ World: cấp, việc tuần, rương, 25 thành tích, tủ đồ, thẻ tên, danh hiệu, nhạc, trọn bộ, thẻ bạn bè.
- **Đã kiểm**: v405 và trang chuyển: thử trọn vòng trên trang thật đạt (đủ Chip, không nhân đôi, World cũ vẫn mở). v406: `npm test`, dịch đủ, sảnh ba cỡ Việt/Anh, `thu-card-rieng`, `xem-card-moi`, nút vàng, tai thỏ, Back, Shop, ngoại tuyến, chuyển nhà đều đạt.
- **Chưa kiểm**: điện thoại thật (FPS, nóng máy, cài app, biểu tượng cũ trên iPhone), đăng nhập Google bằng tài khoản thật ở địa chỉ mới (Google Cloud đã nhận `https://playlumacard.pages.dev` và `https://playlumaworld.pages.dev`).
- **Chờ Sếp**:
  - Google Cloud: thêm `https://thu.playlumacard.pages.dev`, `https://thu.playlumaworld.pages.dev` vào Authorized JavaScript origins, chưa có thì không đăng nhập được ở đó.
  - Card có cần nhắn tin riêng và xem bạn chơi không: đang bỏ vì danh sách bạn chung với World 13+.
- **Việc tiếp theo**: sửa theo lời Sếp sau khi chơi Card thật; gộp `chia-thu-muc` với `pho-hoang-hon` rồi mới tính `master` (hỏi Sếp trước).
- **Lệnh**: `PYTHONUTF8=1 python tools/bump.py --build --poker <tệp…>`; `node tools/len-app.js --chi card` (thử); `node tools/len-app.js lpz-vNNN --that --chi card --len` (thật, chỉ khi Sếp nói); `APP=card [THAT=1] node tools/thu-trang-thu.js`; `node tools/xem-sanh-card.js <thư-mục-ảnh> [en]`.
- **Đừng vấp**: hai phiên chạy cùng bài kiểm là trùng cổng Chrome, báo hỏng giả: đặt `LECH=3000` trước lệnh. trang thử trước, thật sau. Nhiều phiên cùng repo: chỉ `git add` phần mình. Tệp nạp bằng `import` sửa `?v=` bằng tay, `do-vat.js` phải cùng số ở mọi nơi. Chạm đồ vật 3D phải bắt ở `click`, không ở `pointerup` (cú click sau sẽ rơi vào thẻ phòng vừa hiện). Không sửa `card/game/skin.js`; không đổi khóa `lp*`; không đổi Durable Object.

## Quyết định còn hiệu lực (luật giao diện, nút, hộp hỏi ở `CLAUDE.md`)

- 24/12: hai app tách hẳn ví, World chỉ Vàng, Card chỉ Chip, không đổi qua lại, Vàng cũ ở lại World, chung một máy chủ. World giữ màn dọc.
- 24/12: chia thư mục theo độ tuổi, mỗi app một địa chỉ; dùng địa chỉ miễn phí trước: `playlumaworld`, `playlumacard`.
- 24/12: tên thế giới là **LUMA World**; mức 13+, được đổi nội dung game để đạt.
- 24/12: mọi bản mới qua trang thử, Sếp chơi thử và nói "lên thật" rồi mới đưa cho người chơi (`docs/TRANG-THU.md`).
- Quyết định 22–23/12 (Back, sảnh 2D/3D, đổi Chip, Shop, rank, trần Vàng, Swim, Bonbon, bàn Card online): vẫn hiệu lực, đọc mục "Quyết định 22–23/12" ở đầu `docs/LICH-SU-TRANG-THAI.md` trước khi sửa các phần đó.

<!-- LICH-SU -->
## Lịch sử (không nạp tự động)

Đã chuyển sang `docs/LICH-SU-TRANG-THAI.md` (22/12/2026).
