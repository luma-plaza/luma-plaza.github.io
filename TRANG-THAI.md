# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 22/12/2026, bởi Claude; web `lpz-v331`, Card `lp-v137`)

- **Mục tiêu đang theo**: nâng cấp **chiều dọc** toàn Plaza lên tầm AAA (`docs/KE-HOACH-AAA.md`, Đợt 0–7); mở rộng nội dung để sau.
- **Vừa xong, đã lên web 22/12** (bản trước góc mẫu: commit `b706840`, `lpz-v321`):
  - **Đợt B: bảng mở tại chỗ, về đúng sảnh** (`lpz-v321`): `kit/bang.js` mở Nhiệm vụ, Cài đặt, Bạn bè, tin nhắn ngay trên game; `sessionStorage.lpSanh` nhớ sảnh 2D/3D. Kèm vá `syncWallet` (`plaza/plaza.js`): số máy chủ từng đè mất Vàng kiếm ở game con khi đã đăng nhập Google, nay gửi phần chênh so với `lpSrvW`. `npm test` và 25 kịch bản `tools/thu-back.js` đạt; 18 tệp trên web khớp commit.
  - **LUMA SWIM 2** (Đợt 0–6 và phần máy tính của Đợt 7), **LUMA REEF Đợt 0–7**, **xem bạn chơi** ở cả 5 game. Bộ kiểm đạt, số đo ở `docs/KE-HOACH-SWIM-2.md`, `docs/KE-HOACH-REEF.md`.
- **Đã lên web 22/12 (`lpz-v323`)**: **Đợt 3 Sảnh 3D, cả phòng "khách sạn đêm"** (Sếp duyệt), nay là sảnh mặc định; phòng cũ xem bằng `?phong=cu`, mức nhẹ bằng `?nhe`. Mã: `sanh3d/phong.js` (sàn, bàn, vật liệu, nước, đèn, gương), `sanh3d/do-vat.js` (đồ vật từng khu), `sanh3d/room/env.webp` (ảnh phản chiếu tính sẵn). Lệnh vẽ 119 → 88 (nhẹ 58), tam giác 48k → 163k; bộ kiểm đạt, chưa đo điện thoại. `sanh3d.js` đã có sẵn chỗ nối cho `kit/scene.js` bản mới (`LumaScene.wait/opened/prep`), chạy được cả với bản cũ.
- **Đã lên web 22/12 (`lpz-v326`, vá thêm `lpz-v327` commit `04056a4`: rời game quanh giây thứ 9 thì mất lớp phủ): chuyển cảnh hết giật**: `kit/scene.js` viết lại (mảnh vẽ sẵn, chạy bằng `element.animate`, chỉ mở màn khi trang mới sẵn sàng: `LumaScene.wait/opened/prep`), kèm `sanh3d/sanh3d.js` (`phongSan`, `khiThay`, `ngungVe`, nạp ảnh ngoài luồng chính), `sanh3d/index.html` (thanh tải), `swim/game/swim.js`, `plaza/plaza.js`. Đo: `node tools/do-chuyen.js [đường] [hãm CPU] [thư-mục-ảnh]`. Lần đầu tiên vào hoặc rời Card trên một máy còn khựng 1 nhịp khoảng 0,1–0,2 giây (GPU biên dịch shader), các lần sau không. Chưa thử điện thoại thật.
- **Đã lên web 22/12 (`lpz-v328`, commit `eeddd16`): vá LUMA Blocks vuốt không đi**. Nguyên nhân: màn chơi thiếu `touch-action:none`, trình duyệt giành cú kéo để cuộn rồi hủy (`pointercancel`) sau ~10px. Nay `.bx` đặt `none`, vuốt được cả ngoài khung bàn, cú quệt xét theo tốc độ lúc nhả ngón (đọc cả điểm chạm bị gộp khi máy khựng). Kiểm: `node tools/thu-vuot.js [lệch-cổng] [360|390|412]`, thêm `WEB=https://luma-plaza.github.io` để thử web thật; web thật đạt cả 3 cỡ. **Sếp đã chơi thử trên điện thoại: vuốt ngon.** Vùng kéo mới ở game nào cũng phải có `touch-action:none`.
- **Đã lên web 22/12 (`lpz-v330`, Card `lp-v135`, commit `e8a5a94`)**:
  - **Vá treo khi đổi 19.000 ↔ 19,000 và đổi Việt/Anh**: bảng Cài đặt nhúng tự tải lại, Sảnh 3D không mở lại bảng nên khung trong suốt phủ kín màn. Sửa ở `kit/i18n.js`, `kit/bang.js`, `sanh3d/sanh3d.js`, `plaza/plaza.js`; đổi xong vẫn đứng ở Cài đặt. Kiểm: `thu-back.js so-3d|ngu-3d|so-2d|so-game`.
  - **Đợt C** (Sếp duyệt): cảnh bay Sảnh 3D lần đầu mỗi khu đầy đủ, các lần sau 1,2 giây, cả lúc ra (`nhipBay`, nhớ ở `localStorage.lpDaBay`); hết ván Blocks, Swim, Bonbon có dòng gợi ý sang game còn nhiều Vàng nhất hôm nay (`kit/goiy.js`), hết Vàng cả hai game kia thì không hiện. Reef và Card không chơi theo ván kiểu này nên không tính. Kiểm: `node tools/xem-goiy.js <thư-mục-ảnh> [360|390|412|bay] [lệch-cổng]`.
- **Đã lên web 22/12 (`lpz-v331`, commit `679f15d`)**: (1) mọi trang có `<meta name="color-scheme" content="dark">`, chặn Chrome Android tự đảo màu (viền chữ thành trắng, nút vàng thành đen); (2) Card: màn Hạng, thẻ phòng, Sit & Go, Hũ, Mini theo nền sơn mài tối + ánh kim `--g` (cuối `poker/game/game.css`), huân chương SVG `huanChuong()` ở `poker/game/extra.js`; (3) Blocks: mốc thưởng hết đẩy bảng rộng quá khung. Chưa soi màu hồ sơ, lịch sử ván, bàn chơi Card; chưa thử điện thoại thật.
- **Đã lên web 22/12 (Card `lp-v137`): làm mới hai mini game của Card** (Sếp yêu cầu "chưa đẹp, chưa phê"):
  - `poker/game/mini.js` + `mini.css`: bản toàn màn hình ở sảnh. Máy xèng 3D (trống cuộn canvas, kéo cần gạt, chạm lần nữa để dừng nhanh, cuộn cuối quay lâu khi hai ô quý đã trùng, màn Thắng lớn). Đoán lá có người chia bài, rút lá, nặn rồi lật. Trang Mini là hai tấm hình nổi. Trong bàn vẫn là bản thu gọn cũ (`extra.js`, `extra2.js`), dùng biểu tượng mới.
  - Tỉ lệ thưởng, mức cược, lượt miễn phí KHÔNG đổi (`core/economy.js` không sửa).
  - Hình: `tools/blender/build_mini.py` → `tools/mini_webp.py` → `poker/img/{xeng-may,xeng-nam,doan-ban,sy3-*}.webp`. Vị trí đèn, cửa cuộn, cần gạt trong `mini.js` phải khớp `build_mini.py`. Ảnh `sy-*.webp` cũ hết dùng.
  - Kiểm: `node tools/xem-mini.js <thư-mục-ảnh> [360|390|412|kiem] [lệch-cổng]`. Chưa thử điện thoại thật, chưa nghe tiếng bằng tai.
  - Lúc commit: đừng kèm phần Swim đang dở của phiên khác (`swim/`, `tools/xem-swim.js`, `docs/KE-HOACH-SWIM-3.md`).
- **Git**: `master` trên máy đã nhập đủ bản web, chỉ hơn web commit bàn giao. Web đang `lpz-v331`, Card `lp-v137`; `git fetch` trước khi đẩy.
- **Chưa kiểm**:
  - Chưa game nào đo trên điện thoại thật; iPhone, mạng 4G, vuốt mép Back cũng chưa thử. Swim chưa bơi liên tục 10 phút.
  - Tiếng và nhạc của Swim, Reef, Bonbon chưa ai nghe bằng tai.
  - Reef: cá chưa chui qua lòng cầu.
  - Đợt B: ví sau khi vá mới thử với máy chủ giả lập, chưa thử tài khoản Google thật; chưa mở bảng giữa bàn Card online (ván online không dừng khi bảng mở).
  - Rời bàn online theo cửa ra mới chưa thử với máy chủ thật; chưa thử mua Shop bằng tài khoản Google.
  - Nút "Xóa dữ liệu đã lưu trên máy chủ" chỉ xóa ví và bản lưu, chưa xóa hồ sơ bạn bè (PlayerBox).
  - `server/test-room.mjs` hỏng chập chờn ở ca kiểm hành vi ngẫu nhiên của bot, chạy lại thì đạt.
  - Chưa làm: tab cũ có thể ghi đè món đang trang bị ở `lpWallet`; bảng điểm bạn bè Bonbon ngày; Tip ở bàn online; gom cỡ chữ Card.
- **Chờ Sếp**:
  1. Mở https://luma-plaza.github.io/swim/index.html?fps=1 trên điện thoại, bơi vài phút, gửi số FPS góc dưới bên trái, tên máy, máy có nóng không.
  2. Nghe tiếng và nhạc Swim, Reef, Bonbon bằng loa ngoài và tai nghe; chơi thử cảm giác bơi.
  3. Cho phép xóa hay không 4 tệp Swim cũ hết dùng (khoảng 1,5 MB): `swim/audio/bgm-swim.m4a`, `swim/models/swim.glb`, `swim/img/bg-menu.webp`, `swim/img/menu-hero.webp`.
  4. Chơi Reef trên điện thoại: https://luma-plaza.github.io/fish/index.html ; xem nhanh cá lớn thêm `?mau=1` (bể thử, không đụng Vàng thật), xem ban đêm thêm `?gio=21`.
  5. Thử Đợt B trên điện thoại: vào Card từ sảnh 3D, mở Nhiệm vụ, đóng, bấm về Plaza (phải về đúng khu Card). Đã đăng nhập Google thì kiếm vài Vàng ở Blocks rồi về Plaza, Vàng phải còn.
  6. Chơi thử Máy xèng và Đoán lá mới của Card trên điện thoại (độ mượt, rung, tiếng); thử Đợt C và đổi kiểu số trên điện thoại.
  7. Xem cả phòng Sảnh 3D mới trên điện thoại , https://luma-plaza.github.io/sanh3d/index.html?fps :, rê ngón tay, gửi số FPS và tên máy.
  8. Thử chuyển cảnh trên điện thoại: ra vào từng game từ Sảnh 3D, để ý lần đầu vào Card và Reef; chỗ nào còn khựng thì báo tên game và tên máy.
- **Việc tiếp theo**: 0. Đo Sảnh 3D trên điện thoại, chỉnh theo góp ý, đóng Đợt 3. 1. Sửa Swim và Reef theo số đo và góp ý của Sếp, đóng Đợt 7 của cả hai. 2. Sửa hai mini game theo góp ý của Sếp. 3. Đợt kế trong `docs/KE-HOACH-AAA.md`; cao trào Bonbon sau khi Sếp chơi thử.
- **Lệnh** (từ `C:\LUMALab\games\LUMA-PLAZA`):
  - Chạy thử: `python -m http.server 8741 --bind 127.0.0.1`. Kiểm: `npm test`.
  - Xem và đo: `node tools/xem-swim.js|xem-reef.js|xem-bonbon.js|xem-look.js <thư-mục-ảnh>`; Sảnh 3D: `node tools/xem-sanh.js <thư-mục-ảnh> [phong=cu|nhe] [lệch-cổng]` (~20 giây; `nuong` = tính lại ảnh phản chiếu); nút Back và bảng: `node tools/thu-back.js [kịch-bản] [lệch-cổng]`.
  - Làm lại hình và tiếng Swim: xem `docs/KE-HOACH-SWIM-2.md`, công cụ ở `tools/blender/build_swim2.py`, `swim/tools/`.
  - Tăng phiên bản: `python tools/bump.py <tệp…> --build` (Poker: `--poker`), rồi `node tools/kiem-tham-chieu.js`.
  - Máy chủ: `cd server; npx wrangler deploy` (**xin Sếp từng lần**).
- **Đừng vấp**:
  0. Trang HTML mới phải có `<meta name="color-scheme" content="dark">`; iframe trong suốt cũng đặt `color-scheme:dark`, lệch nhau thì nền iframe thành đục.
  1. Nhiều phiên cùng repo: chỉ `git add` tệp của mình; web có bản mới hơn thì gộp ở `git worktree` riêng, không gộp trên thư mục đang có tệp dở.
  2. `fish/index.html` cũng nạp `swim/core/swim.js`: tăng phiên bản lõi Swim thì commit cả hai trang.
  3. Swim: tệp mới phải thêm vào importmap và `CORE` của `sw.js`; vật liệu chỉ dùng `them()` mà không qua `nuoc()` phải tự khai báo `uNT`.
  4. `bonbon/core/levels.js` sinh tự động, sửa ở `bonbon/tools/tao-man.js`; Bonbon không đặt biến CSS `--sh` (dùng `--tsh`). `fish/game/ca-hinh.js` cũng sinh tự động, sửa ở `tools/lam_ca3d.py`.
  5. Sảnh 3D: đồ vật sửa ở `sanh3d/do-vat.js`; nhãn phòng mới ở `TAGS_DEM`; đổi `moiTruong()` thì chạy lại `nuong`; khối mới phải có `userData.dyn`. Chuyển trang gọi `LumaScene.go`, đừng `location.href`. Lớp/bảng mới phải khai với `kit/back.js` hoặc `LumaBack.add`.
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
