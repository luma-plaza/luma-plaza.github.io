# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 22/12/2026, bởi Claude; web `lpz-v336`, Card `lp-v141`)

- **Mục tiêu đang theo**: nâng cấp **chiều dọc** toàn Plaza (`docs/KE-HOACH-AAA.md`); mở rộng nội dung để sau.
- **Đã lên web 22/12 (`lpz-v335` = v0.3.35, Card `lp-v140`; máy chủ `4159a80d`): bỏ gọi thoại, nâng cấp nhắn tin 1-1** (`docs/KE-HOACH-CHAT.md`). Màn chat `plaza/nhan-tin.js`, đường báo tin ở `kit/friends-live.js`, máy chủ `server/src/friends.js` (mỗi cuộc trò chuyện một khóa `c:<mã>`, tự chuyển `s.chat` cũ; không quay lại máy chủ bản cũ được nếu muốn giữ tin nhắn). Số phiên bản hết kẹt 0.3.0, nay tự theo build (`tools/bump.py`: build 335 = v0.3.35). Kiểm: `cd server; npx wrangler dev --port 8787` rồi `node tools/thu-chat.js <thư-mục-ảnh> [360x640|390x844|412x915] [lệch-cổng] [vi|en]`. Thử web thật: thêm `WEB=https://luma-plaza.github.io`. Đã đạt ở 3 cỡ máy và trên web thật, bàn phím mới giả lập. Chưa thử điện thoại thật.
- **Đã lên web 22/12 (`lpz-v336` = v0.3.36, Card `lp-v141`): Plaza và Card hết xóa kho lưu ngoại tuyến của nhau** (`sw.js`, `poker/sw.js`: chỉ dọn bản cũ của mình, mất mạng thì mượn kho bên kia). Kiểm: `node tools/thu-offline.js` (`OLD=1` để so với HEAD).
- **BONBON, việc bàn giao cho phiên khác**: đọc `docs/KE-HOACH-BONBON-2.md` (mục 10 là sổ tay kỹ thuật cho người làm thay). **Chưa sửa dòng mã nào.**
  - Làm trước: **Đợt 0** (vá lỗi; nặng nhất là tắt game giữa Mưa Bonbon thì mất sao và Vàng) và **Đợt 1** (kẹo vỡ bay về quầy mục tiêu, điểm chạy theo nhịp nổ). Xong Đợt 1 thì dừng cho Sếp chơi thử.
  - **Sếp chốt 22/12: hết lượt vẫn dùng được Nước cứu** để đi lại nước cuối (làm ở Đợt 2). Chưa trả lời: sau Đợt 1 có làm tiếp các đợt còn lại không.
- **SWIM 3 đã lên web, phiên làm đã xong và dọn worktree** (commit `79d502d`, `lpz-v333`): Đợt 0–4, phao mốc bạn bè, mũi tên khúc cua. Số đo và cách làm ở mục 6 `docs/KE-HOACH-SWIM-3.md`. Đã kiểm trên máy tính, web khớp commit, bơi thử web thật không lỗi. **Chưa**: điện thoại thật, nghe tiếng mới, phao với bạn bè thật. Thử thách ngày dùng đường mới từ 25/12.
- **Vừa xong, đã lên web 22/12** (chi tiết từng mục ở đầu `docs/LICH-SU-TRANG-THAI.md`): bảng mở tại chỗ và vá mất Vàng; Swim 2; Reef Đợt 0–7; xem bạn chơi; Sảnh 3D "khách sạn đêm"; chuyển cảnh hết giật; Blocks vuốt lại được (Sếp đã thử, ngon); Đợt C; chặn Chrome tự đảo màu; Máy xèng và Đoán lá mới của Card.
- **Chưa kiểm**:
  - Ngoài cú vuốt Blocks, chưa game nào đo trên điện thoại thật; iPhone, 4G, vuốt mép Back chưa thử. Tiếng và nhạc Swim, Reef, Bonbon, mini game Card chưa ai nghe bằng tai.
  - Ví sau khi vá, mua Shop: chưa thử tài khoản Google thật. Bàn Card online: chưa thử mở bảng giữa ván và rời bàn với máy chủ thật.
  - Card: chưa soi màu hồ sơ, lịch sử ván, bàn chơi. Lần đầu vào hoặc rời Card còn khựng 0,1–0,2 giây.
  - Còn nợ: "Xóa dữ liệu trên máy chủ" chưa xóa hồ sơ bạn bè (PlayerBox); tab cũ có thể ghi đè món đang trang bị ở `lpWallet`; bảng điểm bạn bè Bonbon ngày; Tip ở bàn online; gom cỡ chữ Card; cá Reef chưa chui qua lòng cầu. `server/test-room.mjs` đôi lúc hỏng ở ca ngẫu nhiên, chạy lại thì đạt.
- **Chờ Sếp** (thử trên điện thoại, gửi số FPS và tên máy):
  1. Swim https://luma-plaza.github.io/swim/index.html?do=1 (bơi vài ván, hết ván chụp bảng số đo; máy có nóng không; ngọc trên bảng điểm đã trắng chưa; phao tên bạn bè) và Sảnh 3D https://luma-plaza.github.io/sanh3d/index.html?fps
  2. Reef https://luma-plaza.github.io/fish/index.html (`?mau=1` xem cá lớn, `?gio=21` xem đêm); nghe tiếng và nhạc Swim, Reef, Bonbon.
  3. Vào Card từ Sảnh 3D, mở Nhiệm vụ, đóng, về Plaza phải đúng khu Card; đã đăng nhập Google thì kiếm Vàng ở Blocks rồi về, Vàng phải còn.
  4. Máy xèng, Đoán lá, Đợt C, đổi kiểu số; chuyển cảnh vào ra từng game, chỗ nào khựng thì báo.
  5. Cho xóa hay không 4 tệp Swim cũ (1,5 MB): `swim/audio/bgm-swim.m4a`, `swim/models/swim.glb`, `swim/img/bg-menu.webp`, `swim/img/menu-hero.webp`.
- **Việc tiếp theo**: 1. Bonbon Đợt 0 và 1. 2. Sửa Sảnh 3D, Swim, Reef, mini game Card theo số đo và góp ý của Sếp. 3. Đợt kế trong `docs/KE-HOACH-AAA.md`.
- **Lệnh** (từ gốc dự án): chạy thử `python -m http.server 8741 --bind 127.0.0.1`; kiểm `npm test`; xem và đo `node tools/xem-{swim,reef,bonbon,look,sanh,mini,goiy}.js <thư-mục-ảnh>`; `node tools/{thu-back,thu-vuot,do-chuyen}.js`; tăng phiên bản `python tools/bump.py <tệp…> --build` (Poker: `--poker`) rồi `node tools/kiem-tham-chieu.js`. Đẩy web và `cd server; npx wrangler deploy` phải **xin Sếp từng lần**; `git fetch` trước khi đẩy.
- **Đừng vấp**:
  1. Nhiều phiên cùng repo: chỉ `git add` tệp của mình; web mới hơn thì gộp ở `git worktree` riêng.
  2. Trang mới cần `<meta name="color-scheme" content="dark">`; vùng kéo cần `touch-action:none`; chuyển trang gọi `LumaScene.go`; lớp hoặc bảng mới khai với `kit/back.js`.
  3. Sinh tự động, đừng sửa tay: `bonbon/core/levels.js` (`bonbon/tools/tao-man.js`), `fish/game/ca-hinh.js` (`tools/lam_ca3d.py`). Bonbon không đặt biến CSS `--sh`.
  4. `fish/index.html` cũng nạp `swim/core/swim.js`. Tệp Swim mới phải vào importmap và `CORE` của `sw.js`; vật liệu chỉ dùng `them()` phải tự khai báo `uNT`.
  5. Sảnh 3D: khối mới cần `userData.dyn`; đổi `moiTruong()` thì chạy lại `xem-sanh.js … nuong`. Vị trí trong `poker/game/mini.js` phải khớp `tools/blender/build_mini.py`.
  6. Đổi dữ liệu lưu thì sửa `privacy.html`. Không sửa `poker/game/skin.js`. Windows của Sếp tắt hiệu ứng động: xem bằng `tools/xem-*.js`.

## Quyết định còn hiệu lực (luật giao diện, nút, hộp hỏi ở `CLAUDE.md`)

- 22/12: nút Back của điện thoại là Back trong game; ở sảnh bấm hai lần là thoát.
- 22/12: Swim mặc định dùng cá bậc thấp nhất (Cá Bảy Màu). Voice chat không tự làm, dùng nút mở Messenger/Zalo; chat bàn Poker lưu 60 tin.
- 22/12: Shop Card kiểu gacha sang, 5 tầng hiếm, chỉ bán món hiện thật ở bàn; Tip dealer 1/2/3 BB.
- 22/12: Bonbon 40 màn, trần 35 Vàng/ngày, có Nước cứu (miễn phí, một lần mỗi màn, dùng được cả khi hết lượt), lối vào là đèn chùm trên cổng BƠI; ảnh do Codex vẽ.
- 21/12: Vàng Blocks và Swim trần 35/ngày; 1 Vàng = 3000 chip một chiều. Sảnh 3D mặc định, phòng `7.8m`, 9 khu, bỏ `#dock`; Poker tên **LUMA CARD**; chỉ bật toàn màn hình thủ công; giữ kiểu thẻ phòng cũ và ảnh nền gốc ở sảnh Poker.

<!-- LICH-SU -->
## Lịch sử (không nạp tự động)

Đã chuyển sang `docs/LICH-SU-TRANG-THAI.md` (22/12/2026).
