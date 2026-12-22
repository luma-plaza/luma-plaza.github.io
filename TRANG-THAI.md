# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 22/12/2026, bởi Claude; web `lpz-v320`)

- **Mục tiêu đang theo**: nâng cấp **chiều dọc** toàn Plaza lên tầm AAA (`docs/KE-HOACH-AAA.md`, Đợt 0–7); mở rộng nội dung để sau.
- **Vừa xong, đã lên web 22/12** (`origin/master` = `d340493`, `lpz-v320`):
  - **LUMA SWIM 2, Đợt 0–6 và phần máy tính của Đợt 7**: 8 loài cá dựng bằng mã, ba vùng dựng bằng Blender, cảm giác bơi/va/kiệt sức, 14 tiếng thật, nhạc ba lớp, màn chờ và kết quả mới. `npm test` chạy từng phần trên bản gộp và nút Back đều đạt. Web thật đã mở, vào ván vài giây, không báo lỗi. Số đo: `docs/KE-HOACH-SWIM-2.md`.
  - **LUMA REEF Đợt 0–7** (`lpz-v319`): tám loài cá 3D có tính nết, chạm mặt nước để cho ăn, cảnh trưởng thành, ba bể ba cảnh theo giờ thật, bể chiếm 65–72% màn, sách cá và đơn hàng mới, tiếng và nhạc ngày/đêm. Bộ kiểm Reef đạt, `audit-ui` sạch 3 cỡ, trang web mở không lỗi mã. Mã Reef đã commit hết. Số đo, cách thêm loài: `docs/KE-HOACH-REEF.md`.
  - **Xem bạn chơi** ở cả 5 game (`lpz-v317`), máy chủ đã cập nhật. LUMA Look, nút Back, hộp hỏi theo mức mất mát (Đợt A), hiệu ứng Bonbon cũng đã lên web.
- **Đang dở, của phiên FIX BUGs: Đợt B** (bảng Plaza mở tại chỗ trên game, `kit/bang.js`), CHƯA commit. Các tệp đang đổi trong `git status` (kể cả hai dòng ở `swim/game/swim.js`, `swim/index.html`) là của phiên đó, đừng add hay hoàn lại.
- **Git**: `master` trên máy đã nhập đủ bản web (`647f1f7`). Bản kế tiếp là `lpz-v321`; `git fetch` trước khi đẩy.
- **Chưa kiểm**:
  - Chưa game nào đo trên điện thoại thật; iPhone, mạng 4G, vuốt mép Back cũng chưa thử. Swim chưa bơi liên tục 10 phút.
  - Tiếng và nhạc của Swim, Reef, Bonbon chưa ai nghe bằng tai; của Swim chọn bằng số đo.
  - Reef còn thiếu một ý của kế hoạch: cá bơi quanh cầu, chưa chui qua lòng cầu (đồ trang trí là ảnh phẳng).
  - Rời bàn online theo cửa ra mới chưa thử với máy chủ thật; chưa thử mua Shop bằng tài khoản Google.
  - Nút "Xóa dữ liệu đã lưu trên máy chủ" chỉ xóa ví và bản lưu, chưa xóa hồ sơ bạn bè (PlayerBox).
  - `server/test-room.mjs` hỏng chập chờn ở ca kiểm hành vi ngẫu nhiên của bot, chạy lại thì đạt.
  - Từ trước: ví `lpWallet` có thể bị tab cũ ghi đè món đang trang bị; bảng điểm bạn bè cho thử thách ngày Bonbon và Tip ở bàn online chưa làm; Card chưa gom cỡ chữ.
- **Chờ Sếp**:
  1. Mở https://luma-plaza.github.io/swim/index.html?fps=1 trên điện thoại, bơi vài phút, gửi số FPS góc dưới bên trái, tên máy, máy có nóng không.
  2. Nghe tiếng và nhạc Swim, Reef, Bonbon bằng loa ngoài và tai nghe; chơi thử cảm giác bơi.
  3. Cho phép xóa hay không 4 tệp Swim cũ hết dùng (khoảng 1,5 MB): `swim/audio/bgm-swim.m4a`, `swim/models/swim.glb`, `swim/img/bg-menu.webp`, `swim/img/menu-hero.webp`.
  4. Chơi Reef trên điện thoại: https://luma-plaza.github.io/fish/index.html ; xem nhanh cá lớn thêm `?mau=1` (bể thử, không đụng Vàng thật), xem ban đêm thêm `?gio=21`.
- **Việc tiếp theo**: 1. Sửa Swim và Reef theo số đo và góp ý của Sếp, đóng Đợt 7 của cả hai. 2. Phiên FIX BUGs xong Đợt B; Đợt C (rút ngắn cảnh bay, lối đi thẳng giữa game) chờ Sếp. 3. Đợt kế trong `docs/KE-HOACH-AAA.md`; cao trào Bonbon sau khi Sếp chơi thử.
- **Lệnh** (từ `C:\LUMALab\games\LUMA-PLAZA`):
  - Chạy thử: `python -m http.server 8741 --bind 127.0.0.1`. Kiểm: `npm test`.
  - Swim: `node tools/xem-swim.js <thư-mục-ảnh> [menu doi tieng canh phim ca may nhip]` (chạy `nhip` khi card hình rảnh). Reef: `node tools/xem-reef.js <thư-mục-ảnh> kiem|co|man|doi|phim|nhip`. Tương tự `xem-bonbon.js`, `xem-look.js`; nút Back `tools/thu-back.js`.
  - Làm lại hình Swim: `blender -b --factory-startup -P tools/blender/build_swim2.py` rồi `python swim/tools/nen_glb.py`. Làm lại tiếng: `python swim/tools/lam_tieng.py` (nguồn `swim/tools/goc/` không nằm trong git).
  - Tăng phiên bản: `python tools/bump.py <tệp…> --build` (Poker: `--poker`), rồi `node tools/kiem-tham-chieu.js`.
  - Máy chủ: `cd server; npx wrangler deploy` (**xin Sếp từng lần**).
- **Đừng vấp**:
  1. Nhiều phiên cùng repo: chỉ `git add` tệp của mình; web có bản mới hơn thì gộp ở `git worktree` riêng, không gộp trên thư mục đang có tệp dở.
  2. `fish/index.html` cũng nạp `swim/core/swim.js`: tăng phiên bản lõi Swim thì commit cả hai trang.
  3. Swim: tệp mới phải thêm vào importmap và `CORE` của `sw.js`; vật liệu chỉ dùng `them()` mà không qua `nuoc()` phải tự khai báo `uNT`.
  4. `bonbon/core/levels.js` sinh tự động, sửa ở `bonbon/tools/tao-man.js`; Bonbon không đặt biến CSS `--sh` (dùng `--tsh`). `fish/game/ca-hinh.js` cũng sinh tự động, sửa ở `tools/lam_ca3d.py`.
  5. Sảnh 3D: khối mới phải có `userData.dyn`. Chuyển trang gọi `LumaScene.go`, đừng `location.href`. Lớp/bảng mới phải khai với `kit/back.js` hoặc `LumaBack.add`.
  6. Đổi dữ liệu lưu hoặc gửi đi thì sửa `privacy.html`. Không sửa `poker/game/skin.js`; sửa Poker thì tăng `BAN` ở `poker/sw.js`. Không commit `server/BI-MAT.local.txt`, `.env`.
  7. Windows của Sếp tắt hiệu ứng động: xem chuyển động bằng điện thoại hoặc các công cụ `tools/xem-*.js`.
- **Đọc thêm khi cần**: `docs/KE-HOACH-REEF.md`, `docs/KE-HOACH-SWIM-2.md`, `docs/KE-HOACH-BONBON.md`, `docs/THIET-KE-UI.md`; trạng thái cũ ở `docs/LICH-SU-TRANG-THAI.md`.

## Quyết định còn hiệu lực

- 22/12: hỏi theo mức mất mát, không mất gì thì đi thẳng (thay luật "rời game luôn hỏi lại"). Chi tiết ở `CLAUDE.md`.
- 22/12: nút Back của điện thoại là Back trong game, không phải Back trình duyệt; không nhốt người chơi (ở sảnh bấm hai lần là thoát).
- 22/12 (Sếp chốt lại): mỗi màn tối đa **một** nút vàng khối cho việc chính; mọi nút khác là chữ vàng nổi, không nền, không viền; hộp làm mất ván thì nút vàng là Ở lại. Kiểm: `node tools/dem-nut-vang.js`.
- 22/12: Swim không vẽ cá mặc định riêng; mặc định dùng cá bậc thấp nhất (Cá Bảy Màu).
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
