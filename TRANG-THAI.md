# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 24/12/2026, đang dở bản Card kế tiếp: xem bạn chơi, tai thỏ, sảnh mới, bởi Claude)

- **ĐỌC TRƯỚC**: từ 24/12 làm Card ở `C:\LUMALab\games\LUMA-CARD`, nhánh `card` (tách từ `chia-thu-muc`, đủ mọi commit tới `8ebe5e2`). Chỗ nào dưới đây ghi nhánh `chia-thu-muc` hoặc cây `world-het-card-1c5020` thì hiểu là thư mục này. World ở `C:\LUMALab\games\LUMA-WORLD`. Thư mục cũ `LUMA-PLAZA` không làm nữa, chưa xóa.
- **Mục tiêu**: LUMA CARD (18+, chỉ Chip) đủ tính năng như bản cũ, sảnh 3D không còn icon 2D, đẹp trên iPhone. World (13+, chỉ Vàng) là app riêng, phiên khác làm. Kế hoạch tách: `docs/KE-HOACH-TACH-APP.md`, `docs/KE-HOACH-CHIA-THU-MUC.md`.
- **Đang ở đâu**:
  - Mã đang dở ở nhánh `chia-thu-muc`, cây `.claude/worktrees/world-het-card-1c5020`, đã commit, **chưa tăng số bản, chưa lên trang thử, chưa lên thật**. Số kế tiếp: `lpz-v409` / `lp-v199`.
  - Card thật vẫn là `lpz-v406` ở https://playlumacard.pages.dev ; World thật `lpz-v408` ở https://playlumaworld.pages.dev (nhánh `pho-hoang-hon`). `origin/nguon` (World v408) đã gộp vào nhánh này ở `13014bb`.
  - Trang cũ https://luma-plaza.github.io đã gỡ hết game, chỉ còn trang báo chuyển nhà có link sang World và Card (phiên WORLD làm 24/12, `origin/master` `4576183`; không còn tự mang Chip). Đừng đưa bản cũ lên lại bằng `len-that.js` hay nhánh `card-chuyen`. Trước lần lên thật Card kế tiếp: `git merge -s ours origin/master` (`len-app.js` đòi `origin/master` nằm trong lịch sử); KHÔNG gộp thường hay `git pull`, sẽ xóa tệp.
- **Đã viết trong bản dở này**:
  1. Xem bạn chơi: `card/xem.html` dùng chung `chung/kit/xem.js` (dời từ `world/kit/`, cấu hình qua `LumaXemCfg`). Máy chủ `server/src/live.js`, `friends.js` tách người xem theo app: ván Card chỉ xem từ Card, World chỉ thấy bạn rời game. Trong Card chỉ có trò chuyện chung ở phòng xem, không nhắn riêng.
  2. Hồ sơ bạn (`card/game/friends.js`): bảng so thành tích với mình (trường `cs` ở máy chủ, tách khỏi thống kê World `s`), nút Xem chơi, bật/tắt cho xem.
  3. Tai thỏ iPhone: cảnh 3D và trang chi tiết Shop từng hở một dải dưới thanh giờ, nay phủ kín; `chung/kit/cao.js` nhận cả máy Dynamic Island và kéo bảng `.modal` tới đáy; lời mời học không còn đè lên màn hỏi tuổi.
  4. Sảnh 3D (`card/sanh/{sanh,phong}.js`, `card/game/sanh.{js,css}`): bỏ cột icon phải và hàng tab dưới; trang con có nút ‹. 13 lối vào đều là đồ vật: sofa Bạn bè to ở giữa phía trước, Hướng dẫn và Tình huống là khung treo tường, Cài đặt là bánh răng ở góc. Cài app chỉ còn trong Cài đặt.
- **Đã kiểm**: `npm test` trong `server/` đạt; `card/selftest.js --nhanh` 303 đạt; `kiem-tham-chieu` đạt; `xem-sanh-card.js` tiếng Việt ba cỡ máy đạt với bố cục cuối. Tai thỏ (iPhone 16 Pro giả lập): chạy trước lần xếp phòng cuối, 25/26 màn Card đạt.
- **Dở hoặc hỏng**:
  - `node tools/thu-xem.js <thư-mục-ảnh> poker` **HỎNG 11**. Thấy rõ: lúc B mở bảng Bạn bè, A vẫn ghi "Đang ở sảnh" nên chưa có nút Xem, rồi các bước sau hỏng theo. Chưa rõ do trạng thái tới chậm hay lỗi thật; chưa lần nào thấy B vào được bàn của A. Hàm `doi` trong bài thử trả cả chuỗi "LỖI…" khi hết giờ nên `ok` tính nhầm là đạt: các dòng "đạt" sau chỗ hỏng không đáng tin, sửa `doi` trước.
  - Dịch: thiếu 8 câu poker-ui (hồ sơ bạn, `card/privacy.html`), danh sách ở `tools/i18n-out/thieu-poker-ui.json` sau khi chạy `node tools/i18n-quet.js --kiem`.
  - Tai thỏ: chữ "Cài đặt" ở đầu bảng Cài đặt còn sát thanh giờ (màn `cardset`). Trên màn 402x874 nút Chơi ngay từng che nhãn hàng trước; đã sửa cách dồn cảnh (`cheTren`, `datBien`) nhưng chưa xem lại. Nút ‹ ở trang Mini gần như không thấy.
  - Nút "Hồ sơ" ở hàng bạn có nền mờ, phải là chữ nổi.
  - Chưa chạy: `npm test` toàn bộ, bản tiếng Anh, `audit-ui` cho trang xem và hồ sơ, `thu-back`, `dem-nut-vang`, `thu-card-rieng`, `xem-card-moi`; chưa thử điện thoại thật.
- **Chờ Sếp**: chưa có gì. Lên trang thử rồi Sếp chơi, Sếp nói "lên thật" kèm số bản mới lên.
- **Việc tiếp theo**: (1) sửa `doi`, tìm nguyên nhân `thu-xem poker`; (2) sửa các mục dở ở trên, thêm 8 câu dịch vào `card/lang/en-ui.js`; (3) soi cả LUMA CARD, sửa lỗi và nâng chỗ yếu (Sếp yêu cầu, chưa làm riêng); (4) chạy đủ bài kiểm, tăng số bản kèm `?v=` của mọi tệp đã sửa (`sanh.js`, `phong.js` nạp bằng `import` sửa tay), thêm `xem.html`, `kit/xem.js`, `kit/live.css` vào `card/sw.js`; (5) lên trang thử.
- **Lệnh**: `PYTHONUTF8=1 python tools/bump.py --build --poker <tệp…>`; `node tools/len-app.js --chi card` (thử, https://thu.playlumacard.pages.dev); `node tools/len-app.js lpz-vNNN --that --chi card --len` (thật, chỉ khi Sếp nói; `git fetch` và gộp `origin/nguon` trước, vì lệnh đưa máy chủ lên trước); `LECH=3000 node tools/xem-sanh-card.js <thư-mục-ảnh> [en]`; `MAY=402,874,62,34 node tools/thu-tai-tho.js <thư-mục-ảnh> 'card*' [thieu]`; `thu-xem` cần `cd server; npx wrangler dev --port 8787` chạy trước.
- **Đừng vấp**: hai phiên chạy cùng bài kiểm là trùng cổng Chrome, đặt `LECH=3000`. Đừng sửa mã khi bài thử trình duyệt đang chạy. Chỉ `git add` phần mình. `do-vat.js` phải cùng `?v=` ở mọi nơi. Chạm đồ vật 3D bắt ở `click`. Không sửa `card/game/skin.js`; không đổi khóa `lp*`; không đổi Durable Object. `kit/{xem,live,friends-live,cao}.js` và máy chủ dùng chung với World: đổi thì thử lại xem bạn chơi ở World (`thu-xem.js` mục `ds,blocks`, chưa chạy ở bản này).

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
