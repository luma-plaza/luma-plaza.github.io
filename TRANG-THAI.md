# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 22/12/2026, bởi Claude; web `lpz-v336`, Card `lp-v141`)

- **Mục tiêu đang theo**: nâng cấp **chiều dọc** toàn Plaza (`docs/KE-HOACH-AAA.md`); mở rộng nội dung để sau.
- **Vừa xong, đã lên web 22/12 (`lpz-v336` = v0.3.36, Card `lp-v141`, commit `fd1294d`; máy chủ bản `4159a80d`)**:
  - **Bỏ gọi thoại, nhắn tin 1-1 bản mới** (`docs/KE-HOACH-CHAT.md`, có cả phần chưa làm như thông báo khi đóng web): `plaza/nhan-tin.js`, `kit/friends-live.js`, `server/src/friends.js`. Quay lại máy chủ bản cũ là mất tin nhắn.
  - **Số phiên bản tự theo build** (`tools/bump.py`). **Plaza và Card hết xóa kho ngoại tuyến của nhau** (`sw.js`, `poker/sw.js`).
  - Đã kiểm: `npm test`, `thu-chat.js` (3 cỡ máy, và web thật), `thu-offline.js` đều đạt. Dấu "đã xem" hỏng 1 lần ngay sau khi đổi máy chủ, 12 lần chạy lại đều đạt, chưa rõ nguyên nhân.
- **BONBON Đợt 0 và Đợt 1 xong ở máy, đã commit, CHƯA đẩy web** (4 commit `Bonbon…`/`Xem bạn chơi…` sau `b6997ed`; kế hoạch và ghi chú: `docs/KE-HOACH-BONBON-2.md`, mục 11). **Dừng ở đây chờ Sếp chơi thử rồi mới làm Đợt 2.**
  - Đợt 0: thắng là lưu sao và Vàng ngay, tắt giữa chừng thì mở lại chơi tiếp (`lpBonbonVan`). Đợt 1: quầy mục tiêu, kẹo vỡ bay về quầy, điểm chạy theo nhịp nổ, hộp quà, lời khen ba bậc; khung xem bạn chơi (`kit/xem.js`) thấy đủ bàn.
  - Đã kiểm ở bản sạch: selftest gốc và 5 game, `kiem-tham-chieu`, i18n, `thu-back`, `thu-vuot`, `thu-offline`, `thu-xem bonbon`, `node tools/thu-bonbon.js`, `xem-bonbon.js` (3 cỡ máy, bàn chơi). Chưa kiểm: điện thoại thật, nghe tiếng bằng tai, audit-ui ở bản đồ màn và bảng kết quả.
  - Khi đẩy web: tăng `?v=` của `kit/confirm.js`, `kit/lang/en-plaza.js` và số bản bằng `tools/bump.py … --build` (chưa làm vì phiên màn chờ đang sửa cùng tệp).
  - Sếp đã chốt: hết lượt vẫn dùng được Nước cứu để đi lại nước cuối (làm ở Đợt 2).
- **Màn chờ vào Plaza bản mới đã lên web 22/12 (`lpz-v337`, commit `a03c9b3`)**: mặt tiền Plaza ban đêm, bóng đèn quanh cửa bật theo phần trăm, tải xong thì cửa mở vào phòng 3D thật. `docs/KE-HOACH-MAN-CHO.md` có kết quả đo, lệnh và chỗ dễ vấp. Chưa thử điện thoại thật. **Chỉ màn chờ lên web; Bonbon Đợt 0 và 1 vẫn chỉ ở máy.** Lần đẩy sau phải tăng `--build` lên quá 337.
- **SWIM 3 đã lên web** (`79d502d`, xem mục 6 `docs/KE-HOACH-SWIM-3.md`). Thử thách ngày dùng đường mới từ 25/12.
- Các việc trước đó: đầu `docs/LICH-SU-TRANG-THAI.md`.
- **Chưa kiểm**:
  - Điện thoại thật: mới thử cú vuốt Blocks; nhắn tin, bàn phím, ngoại tuyến, các game khác, iPhone, 4G, vuốt mép Back chưa thử. Tiếng và nhạc mới chưa ai nghe bằng tai.
  - Mở chat từ Sảnh 3D (mới thử nhúng trong Blocks).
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
- **Việc tiếp theo**: 1. Sếp thử Bonbon, rồi Đợt 2. 2. Sửa Sảnh 3D, Swim, Reef, mini game Card theo số đo và góp ý của Sếp. 3. Đợt kế trong `docs/KE-HOACH-AAA.md`.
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

## Quyết định còn hiệu lực (luật giao diện, nút, hộp hỏi ở `CLAUDE.md`)

- 22/12: nút Back của điện thoại là Back trong game; ở sảnh bấm hai lần là thoát.
- 22/12: Swim mặc định dùng cá bậc thấp nhất (Cá Bảy Màu). Tạm bỏ gọi thoại, kể cả nút Messenger/Zalo, tới khi Sếp có hướng mới; chat bàn Poker lưu 60 tin.
- 22/12: Shop Card kiểu gacha sang, 5 tầng hiếm, chỉ bán món hiện thật ở bàn; Tip dealer 1/2/3 BB.
- 22/12: Bonbon 40 màn, trần 35 Vàng/ngày, có Nước cứu (miễn phí, một lần mỗi màn, dùng được cả khi hết lượt), lối vào là đèn chùm trên cổng BƠI; ảnh do Codex vẽ.
- 21/12: Vàng Blocks và Swim trần 35/ngày; 1 Vàng = 3000 chip một chiều. Sảnh 3D mặc định, phòng `7.8m`, 9 khu, bỏ `#dock`; Poker tên **LUMA CARD**; chỉ bật toàn màn hình thủ công; giữ kiểu thẻ phòng cũ và ảnh nền gốc ở sảnh Poker.

<!-- LICH-SU -->
## Lịch sử (không nạp tự động)

Đã chuyển sang `docs/LICH-SU-TRANG-THAI.md` (22/12/2026).
