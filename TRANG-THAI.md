# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 22/12/2026, bởi Claude; web `lpz-v339`, Card `lp-v141`)

- **Mục tiêu đang theo**: nâng cấp **chiều dọc** toàn Plaza (`docs/KE-HOACH-AAA.md`); mở rộng nội dung để sau.
- **Vừa xong, đã lên web 22/12 (`lpz-v336` = v0.3.36, Card `lp-v141`, commit `fd1294d`; máy chủ bản `4159a80d`)**:
  - **Bỏ gọi thoại, nhắn tin 1-1 bản mới** (`docs/KE-HOACH-CHAT.md`, có cả phần chưa làm như thông báo khi đóng web): `plaza/nhan-tin.js`, `kit/friends-live.js`, `server/src/friends.js`. Quay lại máy chủ bản cũ là mất tin nhắn.
  - **Số phiên bản tự theo build** (`tools/bump.py`). **Plaza và Card hết xóa kho ngoại tuyến của nhau** (`sw.js`, `poker/sw.js`).
  - Đã kiểm: `npm test`, `thu-chat.js` (3 cỡ máy, và web thật), `thu-offline.js` đều đạt. Dấu "đã xem" hỏng 1 lần ngay sau khi đổi máy chủ, 12 lần chạy lại đều đạt, chưa rõ nguyên nhân.
- **Trả nợ 22/12, đã commit, CHƯA đẩy web, CHƯA đẩy máy chủ** (`lpz-v341`, Card `lp-v142`). **Phải đẩy máy chủ trước, web sau** (web mới gọi lệnh `bye`; máy chủ cũ không hiểu thì nút xóa báo "Chưa xóa được").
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
- **Việc tiếp theo**: 0. Sếp duyệt đẩy máy chủ rồi đẩy web `lpz-v341`. 1. Sếp thử Bonbon trên điện thoại (`bonbon/index.html?fps=1`). 2. Sửa Sảnh 3D, Swim, Reef, mini game Card theo số đo và góp ý của Sếp. 3. Đợt kế trong `docs/KE-HOACH-AAA.md`.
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
