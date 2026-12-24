# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 24/12/2026, Card lpz-v410 đang chạy thật, lpz-v411 chờ Sếp thử, bởi Claude)

- **Mục tiêu**: LUMA CARD (18+, chỉ Chip) đẹp và mượt trên iPhone, sảnh 3D không icon 2D. World (13+) là app riêng ở `C:\LUMALab\games\LUMA-WORLD`, phiên khác làm.
- **Đang ở đâu**: thật https://playlumacard.pages.dev là `lpz-v410` (commit `83995b4`). Trang thử https://thu.playlumacard.pages.dev là `lpz-v411` / `lp-v201`: hồ sơ bạn đầy đủ như hồi ở Plaza (Chip, thành tích, điểm tuần, bài đẹp nhất, hoạt động, so với mình, phong cách chơi, Sit & Go, tài khoản). Máy chủ có đổi: `CARD_KEYS`, `diffCard` (mốc mới `ca`, tách khỏi `act` của World) ở `server/src/friends.js`.
- **Repo**: từ 24/12 mã ở https://github.com/duynh2405/luma-card (riêng tư, remote `origin`, nhánh `main` = `card` ở máy). Repo cũ là remote `plaza`, chỉ để đồng bộ máy chủ và `chung/` với World qua `plaza/nguon`.
- **Có gì mới so với v406**:
  - Xem bạn chơi, hồ sơ bạn so thành tích; bạn bè thấy ngay bàn mình đang ngồi (`pubOf` ở `server/src/friends.js` lấy chỗ đang chơi từ phòng xem).
  - Sảnh 3D: mọi lối vào là đồ vật. Chọn chế độ thì phòng bày hết ở nửa dưới, không vuốt ngang.
  - 5 mặt bàn vẽ mới (tinh vân, cẩm thạch, mã não, nhung đêm, nhung tím), nền trang Mini (`img/bg-mini.webp`). Hình gốc: `nguon/card-20261224/` (không vào git).
  - Điểm danh, Hồ sơ, Bạn bè, Cài đặt, Thứ hạng bài: bỏ khung, chừa tai thỏ.
  - Mở app nhanh hơn: ảnh chờ `img/sanh-cho.webp`, phòng 3D rút gọn `sanh/vo.glb` (1058 → 205 KB), tiếng và ảnh trang trí tải sau khi sảnh hiện (`LP.ranh`, sự kiện `lpranh`). Giả máy chậm 4 lần, mạng 900 KB/giây: sảnh hiện 21,6 → 8,4 giây.
- **Đã kiểm**: 27/27 bài của `npm test`; `thu-xem` poker, ds, blocks; `xem-sanh-card` Việt và Anh ba cỡ máy; `thu-tai-tho 'card*'`; `thu-card-rieng`; `xem-card-moi`; `dem-nut-vang` (CHI=card); `thu-back`. Vài bài hỏng khi chạy chung ba bài một lúc, chạy riêng đều đạt.
- **Đã kiểm ở trang thật**: mở mới 3 lượt trên Chrome máy tính, Sảnh 3D hiện đủ cả 3; 483 tệp khớp.
- **Chưa kiểm / còn yếu**: chưa thử iPhone thật; vào bàn lần đầu còn khựng khoảng 0,4 giây khi giả máy yếu; `thu-tai-tho` thêm `thieu` chưa chạy ở bản này; nhạc `bgm-card.m4a` 1,3 MB là tệp nặng nhất.
- **Chờ Sếp**: xem hồ sơ bạn ở trang thử, nói "lên thật lpz-v411" thì mới lên. Bạn bè phải mở bản mới một lần thì hồ sơ của họ mới đủ số.
- **Việc tiếp theo**: sửa theo ý Sếp sau khi thử. Trước khi lên thật: `git fetch plaza`, gộp `plaza/nguon`, rồi `git merge -s ours plaza/master` (KHÔNG gộp thường, sẽ xóa tệp); commit đổi thì lên thử lại rồi mới `--that`.
- **Lệnh**: `node tools/len-app.js --chi card` (thử); `node tools/len-app.js lpz-vNNN --that --chi card --len` (thật, chỉ khi Sếp nói); `node tools/do-muot-card.js [hãm CPU] [KB/giây]` đo độ mượt; `python tools/gon_phong_card.py` khi đổi phòng 3D hoặc chỗ cây, bàn Hold'em; `thu-xem` cần `cd server; npx wrangler dev --port 8787` chạy trước.
- **Đừng vấp**: trong `card/index.html`, không đặt thẻ `modulepreload` (Cloudflare chép lên `Link:` và chạy trước importmap, Sảnh 3D không mở được dù ở máy vẫn chạy). Địa chỉ gọi sớm phải trùng từng chữ (cả `?v=`) với `sanh/sanh.js`. Đổi bố cục sảnh thì chụp lại `sanh-cho.webp`. Bài trình duyệt chạy tối đa 2 bài một lúc. `do-vat.js` cùng `?v=` ở mọi nơi. Không sửa `card/game/skin.js`; không đổi khóa `lp*`; không đổi Durable Object.

## Quyết định còn hiệu lực (luật giao diện, nút, hộp hỏi ở `CLAUDE.md`)

- 24/12: hai app tách hẳn ví, World chỉ Vàng, Card chỉ Chip, không đổi qua lại, Vàng cũ ở lại World, chung một máy chủ. World giữ màn dọc.
- 24/12: chia thư mục theo độ tuổi, mỗi app một địa chỉ; dùng địa chỉ miễn phí trước: `playlumaworld`, `playlumacard`.
- 24/12: tên thế giới là **LUMA World**; mức 13+, được đổi nội dung game để đạt.
- 24/12: mọi bản mới qua trang thử, Sếp chơi thử và nói "lên thật" rồi mới đưa cho người chơi (`docs/TRANG-THU.md`).
- 24/12: sảnh 3D của Card không có icon 2D: mọi lối vào là đồ vật, vào nhiều thì to, ít vào thì nhỏ hoặc treo tường, không xếp hàng ngang. Cài app chỉ để trong Cài đặt.
- 24/12: Card có xem bạn chơi và hồ sơ bạn; nhắn tin riêng vẫn không có trong Card.
- Quyết định 22–23/12 (Back, sảnh 2D/3D, đổi Chip, Shop, rank, trần Vàng, Swim, Bonbon, bàn Card online): vẫn hiệu lực, đọc mục "Quyết định 22–23/12" ở đầu `docs/LICH-SU-TRANG-THAI.md` trước khi sửa các phần đó.

<!-- LICH-SU -->
## Lịch sử (không nạp tự động)

Đã chuyển sang `docs/LICH-SU-TRANG-THAI.md` (22/12/2026).
