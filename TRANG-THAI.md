# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 22/12/2026, bởi Claude — Plaza `lpz-v304`, Poker `lp-v122`)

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

## Quyết định còn hiệu lực

- 22/12: Shop LUMA CARD kiểu gacha sang (không chép tên/hình game khác), 5 tầng độ hiếm, ảnh Codex vẽ, chỉ bán món hiện thật ở bàn; Tip dealer có 3 mức 1/2/3 BB, hiệu ứng theo mức, báo cả bàn.
- 22/12: game mới **LUMA BONBON** (ghép 3 chủ đề sô-cô-la sang): Sếp duyệt chủ đề, tên tạm LUMA BONBON, 40 màn bản đầu, trần 35 Vàng/ngày, cơ chế riêng Nước cứu; không chép tên/hình/bản đồ của Candy Crush. Lối vào = đèn chùm treo trên cổng BƠI ở Sảnh 3D. Ảnh do Codex vẽ.

- 22/12: voice chat **không tự làm** (tốn TURN); dùng nút mở Messenger/Zalo của bạn bè. Chat bàn Poker **có lưu lịch sử** (60 tin).
- 22/12: luật giao diện — icon có sẵn của Plaza, ít chữ nhất có thể, chi tiết phụ chạm mới hiện, phone-first (bộ nhớ `icon-thay-chu`, `icon-co-san`).

- 21/12: điện thoại dọc là nền tảng chính; Vàng Blocks/Swim trần 35/ngày; 1 Vàng = 3000 chip một chiều; Swim thay ô Đấu trường.
- 21/12: Sảnh 3D là mặc định, chốt phòng `7.8m`, bỏ `#dock`, đủ 9 khu tương tác trực tiếp; mục Poker đổi thành **LUMA CARD**.
- 21/12: tắt tự động fullscreen (chỉ bật thủ công trong Cài đặt); giữ nguyên kiểu thẻ phòng cũ và ảnh nền gốc ở sảnh Poker.

<!-- LICH-SU -->
## Lịch sử (không nạp tự động)

Đã chuyển sang `docs/LICH-SU-TRANG-THAI.md` (22/12/2026).
