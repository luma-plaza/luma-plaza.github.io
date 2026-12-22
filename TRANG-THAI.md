# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 22/12/2026, bởi Claude; web `lpz-v345`, Card `lp-v142`; hệ Rank CHƯA commit, CHƯA lên web)

- **Mục tiêu đang theo**: thay hệ cấp độ của LUMA CARD bằng **20 rank** (1 cao nhất), mỗi rank một bảng tuần, top 10 có thưởng, 20% đầu lên, 30% cuối tụt. Sếp đã duyệt `docs/KE-HOACH-RANK.md` ("Duyệt, làm đi", gồm cả top 3 của rank 20–11 lên hai rank). Mục tiêu lớn vẫn là `docs/KE-HOACH-AAA.md`.
- **Đã viết xong, nằm trong thư mục làm việc (`git status`)**:
  - Luật: `poker/core/rank.js`. Máy chủ: `server/src/rank.js` (`POST /rank`, Durable Object `RankBook`, migration v4 trong `server/wrangler.toml`), nối vào `index, room, table-do, vault, wallet, friends`.
  - Máy người chơi: `poker/game/rank.js`, `rank.css` (trang Rank, tổng kết tuần, huy hiệu SVG tạm). Đã thay cấp bằng rank ở `app, extra, extra2, nem, friends, online`, `poker/index.html`; bỏ league cũ trong `poker/core/economy.js` (giữ `s.league` để quy đổi hạng cũ).
  - Kèm theo: bản dịch, `kit/hold-tip.js`, `privacy.html`, `poker/sw.js` CORE, `plaza/plaza.js` (rank ở chi tiết bạn bè), `tools/thu-rank.js` (mới), `tools/dem-nut-vang.js` (thêm màn rank, biến `CHI=`, `TIENG=en`).
- **Đã kiểm**: `node poker/selftest-rank.js` 33 đạt; `server/test-rank.mjs` 30 đạt; `test-room` 83/83; `test-friends` 79/79; `poker/selftest.js --nhanh` 234 đạt; i18n 2830/2830; `dem-nut-vang` các màn rank đạt ở 3 cỡ máy (tiếng Anh ở 360). Trang Rank đã chạy với máy chủ thử trên máy này.
- **Đang dở, chưa kiểm**:
  1. `tools/thu-rank.js`: lần chạy duy nhất hỏng một bài vì bài thử chờ rank 14, luật đúng là 13. Đã sửa bài thử, chưa chạy lại.
  2. Sau lần chạy đó mới dời dòng điểm rank vào cùng hàng Pot ở thẻ kết ván (trước đó nó đẩy chữ THẮNG/THUA lên sau bài chung), sửa ô Rank/Vàng ở Hồ sơ và chấm dưới huy hiệu. Chưa nhìn lại bằng ảnh.
  3. Chưa chạy: `npm test` trọn bộ, `thu-offline`, `thu-back`, `thu-xem.js … poker`, bàn online và Google với rank, `kiem-tham-chieu` sau các sửa cuối.
  4. Chưa tăng phiên bản: `?v=` các tệp đã sửa, `--build`, `--poker`. `poker/core/rank.js`, `poker/game/rank.js`, `rank.css` chưa có `?v=`.
  5. Kế hoạch còn hứa mô phỏng lại với trần ngày và luật phòng rồi ghi số; đầu tệp kế hoạch còn ghi "CHỜ SẾP DUYỆT".
  6. Hình Codex chưa có (thư mục `nguon/codex-rank-20261222/` chưa tồn tại). Có hình thì đổi hàm `huy()` trong `poker/game/rank.js`, nền `body.onRank`, và làm khung thưởng theo `best`/`champ`.
- **REEF, việc khác, đã lên web 22/12** (`lpz-v344`, `lpz-v345`): quầng vàng cho cá bán được, chạm hình cá trong shop để mua, nút "‹ Danh sách cá", tiếng Anh hết chữ Việt. Selftest, `xem-reef.js` (kiem, anhngu), `thu-back fish` đạt; chưa thử điện thoại.
- **Chờ Sếp**:
  - Reef: quầng vàng vừa mắt chưa (`?gio=21` xem đêm). iPhone không rung vì Safari không có lệnh rung; em khuyên chờ làm app iOS, Sếp chưa quyết.
  - Chuyển `docs/YEU-CAU-CODEX-RANK.md` (44 hình) cho Codex vẽ.
  - Thử trên điện thoại, gửi FPS và tên máy: Swim https://luma-plaza.github.io/swim/index.html?do=1, Sảnh 3D https://luma-plaza.github.io/sanh3d/index.html?fps, Reef https://luma-plaza.github.io/fish/index.html, Bonbon https://luma-plaza.github.io/bonbon/index.html?fps=1; nghe tiếng và nhạc; nhắn tin với một người bạn; mở Plaza và Card khi bật chế độ máy bay; vào Card từ Sảnh 3D rồi về.
  - Cho xóa hay không 4 tệp Swim cũ (1,5 MB): `swim/audio/bgm-swim.m4a`, `swim/models/swim.glb`, `swim/img/bg-menu.webp`, `swim/img/menu-hero.webp`.
- **Việc tiếp theo**: 1. Làm hết mục "Đang dở" 1–5. 2. Báo Sếp duyệt đưa lên: máy chủ trước, web sau. `SEASON0` là 28/12/2026 (tuần trước đó là chạy thử, không chốt, không thưởng); lên trễ hơn thì dời ngày trong `poker/core/rank.js`. 3. Gắn hình Codex khi có. 4. Sửa theo số đo điện thoại của Sếp, rồi đợt kế trong `docs/KE-HOACH-AAA.md`.
- **Nợ cũ còn lại**: ví và mua Shop chưa thử với tài khoản Google thật; máy chủ thật còn tài khoản thử "Thu A", "Thu B"; Tip ở bàn online; gom cỡ chữ Card; cá Reef chưa chui qua lòng cầu; vào hoặc rời Card lần đầu khựng 0,1–0,2 giây. `test-room.mjs` đôi lúc hỏng ngẫu nhiên, chạy lại thì đạt. `thu-chat` phải chạy riêng.
- **Lệnh** (từ gốc dự án): web thử cổng 8741, `cd server; npx wrangler dev --port 8787`, mở `poker/index.html?srv=dev` (hoặc `?srv=<cổng>`, riêng rank); `npm test`; `node tools/thu-rank.js <thư-mục-ảnh>`; `CHI=card-rank node tools/dem-nut-vang.js <thư-mục-ảnh> [360]`; `node tools/{thu-back,thu-offline}.js`; `node tools/i18n-quet.js --kiem`; `python tools/bump.py <tệp…> --build --poker` rồi `node tools/kiem-tham-chieu.js`. Đẩy web và `npx wrangler deploy` phải **xin Sếp từng lần**; `git fetch` trước khi đẩy.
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
