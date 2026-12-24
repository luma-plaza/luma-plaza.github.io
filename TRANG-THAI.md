# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 24/12/2026, Card lpz-v415 đã lên thật, bởi Claude)

- **Mục tiêu**: LUMA CARD (18+, chỉ Chip) đẹp và mượt trên iPhone, sảnh 3D không icon 2D. World (13+) là app riêng ở `C:\LUMALab\games\LUMA-WORLD`, phiên khác làm.
- **Đang ở đâu**: `lpz-v415` / `lp-v205` (commit `d83b444`) chạy ở cả https://playlumacard.pages.dev và trang thử https://thu.playlumacard.pages.dev , máy chủ thật cùng bản.
- **Mới ở v413 đến v415**: bài bốn màu bật sẵn; màn chờ mới (nỉ, đèn đồng, đáp án là phỉnh); cảm giác chơi (`card/game/fx.js`, `card/kit/kit.js`); bỏ bài thì tối, KHOE BÀI thì sáng; nặn bài (`card/game/nan.js`, tắt bằng `lpNan`='0'); hướng dẫn bằng khoanh sáng và tay chỉ (`card/game/chi.js`, ván đầu `VAN` ở `card/core/hd.js`, mẹo một lần lưu `lpMeo`); Shop thử món trên góc bàn, vuốt sang món kế (`canh()` ở `card/game/shop.js`); cửa 18+ hiện trước câu đố ở màn chờ.
- **Repo**: từ 24/12 mã ở https://github.com/duynh2405/luma-card (riêng tư, remote `origin`, nhánh `main` = `card` ở máy). Repo cũ là remote `plaza`, chỉ để đồng bộ máy chủ và `chung/` với World qua `plaza/nguon`.
- **Có gì mới so với v406**:
  - Xem bạn chơi, hồ sơ bạn so thành tích; bạn bè thấy ngay bàn mình đang ngồi (`pubOf` ở `server/src/friends.js` lấy chỗ đang chơi từ phòng xem).
  - Sảnh 3D: mọi lối vào là đồ vật. Chọn chế độ thì phòng bày hết ở nửa dưới, không vuốt ngang.
  - 5 mặt bàn vẽ mới (tinh vân, cẩm thạch, mã não, nhung đêm, nhung tím), nền trang Mini (`img/bg-mini.webp`). Hình gốc: `nguon/card-20261224/` (không vào git).
  - Điểm danh, Hồ sơ, Bạn bè, Cài đặt, Thứ hạng bài: bỏ khung, chừa tai thỏ.
  - Mở app nhanh hơn: ảnh chờ `img/sanh-cho.webp`, phòng 3D rút gọn `sanh/vo.glb` (1058 → 205 KB), tiếng và ảnh trang trí tải sau khi sảnh hiện (`LP.ranh`, sự kiện `lpranh`). Giả máy chậm 4 lần, mạng 900 KB/giây: sảnh hiện 21,6 → 8,4 giây.
- **Đã kiểm (v415)**: 27/27 bài của `npm test`; `thu-ban-card`, `thu-card-2`, `thu-card-3`, `thu-card-online`, `thu-card-rieng`, `thu-tai-tho 'card*'`, `dem-nut-vang` (CHI=card), bảy bài Back của Card. `thu-back` chạy đủ thì vài bài của World lúc hỏng lúc đạt khi máy bận, chạy riêng đều đạt.
- **Đã kiểm ở trang thử v415**: nặn bài, flop, mua hàng và thiếu chip trên Chrome giả cỡ 390x844; 495 tệp khớp.
- **Chưa kiểm / còn yếu**: chưa thử iPhone thật (nặn bài bằng ngón tay, tiếng, rung); lần đầu bay tới bàn và vào bàn còn khựng khoảng 0,4 giây khi giả máy yếu, mở Shop khoảng 0,2 giây; `bgm-card.m4a` 1,3 MB là tệp nặng nhất.
- **Chờ Sếp**: chơi v415 trên iPhone thật rồi cho ý kiến.
- **Việc tiếp theo** (Sếp duyệt bản tính sự kiện 24/12, giao phiên sau làm; chưa có dòng mã nào): theo `docs/KE-HOACH-SU-KIEN-CARD.md`.
  1. 31/12 đến 3/1: chỉ treo pháo hoa ở sảnh, không nhiệm vụ.
  2. Dựng khung sự kiện dùng chung (bảng lịch ở máy chủ theo giờ Việt Nam, trang sự kiện, dấu, đường quà 7 mốc, nút tắt nhanh ở quản trị).
  3. Làm Tết trước, mở 30/1/2027 đến 12/2, quà trọn bộ Tết; hình nhờ Codex vẽ. Sau đó Valentine, 8/3 dùng lại khung.
  4. Đối chiếu ngày Trung Thu 15/9/2027 với một nguồn nữa trước khi dựng.
- **Trước khi lên thật**: lên thử, Sếp nói "lên thật" cho đúng số bản (lời cho v415 không tính cho bản sau). `git fetch plaza`, gộp `plaza/nguon`, rồi `git merge -s ours plaza/master` (KHÔNG gộp thường, sẽ xóa tệp); commit đổi thì lên thử lại rồi mới `--that`.
- **Lệnh**: `node tools/len-app.js --chi card` (thử); `node tools/len-app.js lpz-vNNN --that --chi card --len` (thật, chỉ khi Sếp nói); `node tools/do-muot-card.js [hãm CPU] [KB/giây]` đo độ mượt; `python tools/gon_phong_card.py` khi đổi phòng 3D hoặc chỗ cây, bàn Hold'em; `thu-xem` cần `cd server; npx wrangler dev --port 8787` chạy trước.
- **Đừng vấp**: tệp mới phải `git add` trước khi chạy `npm test` (bộ đóng gói đọc `git ls-files`). `G.startTut()` trả lời hứa chỉ xong khi hết bài, bài thử đừng `await`. Đổi tệp nặng của Sảnh 3D thì sửa bảng `CAN` trong `man-cho.js`. trong `card/index.html`, không đặt thẻ `modulepreload` (Cloudflare chép lên `Link:` và chạy trước importmap, Sảnh 3D không mở được dù ở máy vẫn chạy). Địa chỉ gọi sớm phải trùng từng chữ (cả `?v=`) với `sanh/sanh.js`. Đổi bố cục sảnh thì chụp lại `sanh-cho.webp`. Bài trình duyệt chạy tối đa 2 bài một lúc. `do-vat.js` cùng `?v=` ở mọi nơi. Không sửa `card/game/skin.js`; không đổi khóa `lp*`; không đổi Durable Object.

## Quyết định còn hiệu lực (luật giao diện, nút, hộp hỏi ở `CLAUDE.md`)

- 24/12: duyệt lịch 12 sự kiện năm 2027 và mức quà của Card như `docs/KE-HOACH-SU-KIEN-CARD.md`; dồn sức cho Tết; không làm sự kiện ngày 27/7, Giỗ Tổ và 20/11 chỉ trang trí.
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
