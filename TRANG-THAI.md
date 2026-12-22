# Trạng thái — LUMA PLAZA

<!-- Phiên nào bàn giao thì VIẾT ĐÈ phần Hiện tại, không chồng thêm mục mới. -->

## Hiện tại (cập nhật 22/12/2026, bởi Claude — Plaza `lpz-v310`, Poker `lp-v127`)

- **Mục tiêu đang theo**: nâng cấp **chiều dọc** toàn Plaza lên tầm AAA (Sếp giao 22/12; mở rộng nội dung để sau). Kế hoạch: `docs/KE-HOACH-AAA.md` (Đợt 0–7).
- **Vừa xong: Đợt 1 LUMA Look** (Sếp duyệt làm và duyệt đẩy web 22/12). Bốn tệp chung, nạp ở cả 7 trang:
  - `kit/look.css` (nạp sau cùng): nút chính vàng dát, bảng nổi trên cảnh lùi mờ, nghi thức nhận thưởng, thang chữ `--t1…--t6`, nhịp `--m-*`. Đè `aaa.css` bằng `:not(#_#_…)`.
  - `kit/scene.js`: `LumaScene.go(url,{replace,wait})` chuyển trang bằng nước (Swim, Reef), lá bài (Card), khối (Blocks), sô-cô-la (Bonbon), cửa vàng (hai sảnh). Tự bắt mọi liên kết qua `kit/confirm.js`. Màn `#portal` cũ đã bỏ.
  - `kit/look.js`: `LumaReward.show({title,name,gold,chips,art,tier})` cho điểm danh, mốc tháng, vòng quay, rương, nhận tất cả nhiệm vụ, mua đồ Shop, Reef đủ 3 đơn và xong sách cá. Nhiệm vụ lẻ vẫn chỉ cho Vàng bay về ví.
  - `kit/gfx.js`: mức Đẹp/Vừa/Nhẹ (`lpPrefs.gfx` 0 tự động, 1 nhẹ, 2 đẹp, 3 vừa), chọn ở Cài đặt Plaza và Swim, tự hạ khi dưới 45 FPS ba giây liền.
  - Cỡ chữ: 253 chỗ lệch không quá 1px đã về thang 6 cỡ. **Card chưa gom cỡ chữ** (để Đợt 4 vì sẽ dựng lại sảnh và bàn); số lớn và nhãn dưới 10px còn ngoài thang.
  - Kiểm: `npm test` đạt; xem ở 360×640, 390×844, 412×915; CPU chậm 4 lần vẫn quanh 45–60 khung/giây (đo trên máy tính, không phải điện thoại).
- Commit `0f70786` của phiên kia (nhấn giữ biểu tượng hiện thông tin, `kit/hold-tip.js`) lên web cùng đợt này.
- `privacy.html` viết lại theo đúng dữ liệu mã đang lưu (`lpz-v309`). Đổi cách lưu dữ liệu ở `server/src/` hay thêm dữ liệu gửi đi thì sửa trang này theo.
- **Nút Back của điện thoại = Back trong game** (`kit/back.js`, nạp ở 7 trang): mỗi lần lùi đúng một lớp (hộp hỏi, bảng, trang con, tạm dừng, màn chính), rồi hỏi về sảnh; ở sảnh báo "lần nữa để thoát". Thêm bảng/lớp mới thì thêm một dòng vào `PAGE` trong tệp đó, hoặc `LumaBack.add(fn)` ở game. Kiểm: `node tools/thu-back.js` (Chrome ẩn, 61 bước). Chrome chỉ nhận mục lịch sử đệm sau khi người chơi đã chạm trang, nên đệm (12 mục) nạp lại ở mỗi lần chạm.
- **Mẫu hiệu ứng Bonbon** (Sếp duyệt đẩy web 22/12, `lpz-v313`): `bonbon/game/juice.js` lo rơi nảy, vỡ mảnh, nhịp nổ và 6 kết hợp; tiếng chất liệu `bonbon/audio/tieng.*` làm bằng `bonbon/tools/lam_tieng.py` (nguồn Stable Audio 3 Small SFX chạy trên máy, danh sách `bonbon/tools/tieng.json`). Bàn thử: `bonbon/index.html?mau=1&fx=1` (`fx=1` ép bật chuyển động). Xem từng khung hình và đo: `node tools/xem-bonbon.js <thư-mục-ảnh> [bản-cũ]`. Chờ Sếp chơi và nghe trên điện thoại; sau đó mới làm tiếp cao trào (mục tiêu bay về ô đếm, lượt cuối, Mưa Bonbon, màn thắng, bản đồ).
- **Bản `lpz-v314` / `lp-v129`, đã lên web 22/12 (commit `92e206a`)**: (a) bỏ `background-clip:text` ở mọi trang (Android vẽ chữ đen), `selftest.js` chặn quay lại; (b) **Đợt A hộp hỏi và cửa ra chung** (`LumaConfirm.risk/leave/lose`, luật ở `CLAUDE.md`); (c) vá chip Card: rời bàn không còn cộng chip hai lần vào ví chung, tắt trang giữa ván mất đúng phần đã cược. Còn Đợt B (về đúng sảnh 3D/2D, bảng mở tại chỗ) và Đợt C (rút ngắn cảnh bay, lối đi thẳng giữa game) chờ Sếp.
- **LUMA SWIM 2, Đợt 0–6 và phần máy tính của Đợt 7 xong ở máy, đã commit, CHƯA đẩy lên web (`lpz-v318`)**: kế hoạch và số đo ở `docs/KE-HOACH-SWIM-2.md`. Mới: 8 loài cá dựng bằng mã, ba vùng dựng lại bằng Blender, cảm giác bơi/va/kiệt sức, 14 tiếng thật và nhạc ba lớp, màn chờ cá thật vuốt đổi, kết quả có thanh quãng đường. `npm test` từng phần đạt, trừ i18n còn 27 câu của Reef. Chưa làm: đo trên điện thoại thật, chưa ai nghe tiếng bằng tai. Tệp cũ không dùng nữa nhưng chưa xóa: `swim/audio/bgm-swim.m4a`, `swim/models/swim.glb`, `swim/img/bg-menu.webp`, `swim/img/menu-hero.webp`. Chờ Sếp cho đẩy. `swim/game/xem.js` (xem bạn chơi) commit kèm đợt này.
- **Xem bạn chơi và báo bạn online (`lpz-v317` / `lp-v130`), đẩy lên web 22/12 (chưa kèm SWIM)**: mở game thì báo bạn nào đang online, đang chơi gì; vào xem trực tiếp cả 5 game, trò chuyện cả phòng, tin riêng, thả tim; người chơi mời ra hoặc tắt cho xem được. Máy chủ đã cập nhật. Hai người trên hai Chrome ẩn với máy chủ thử: đạt ở cả 5 game (`tools/thu-xem.js`). Chưa thử hai điện thoại thật và mạng 4G. Trong `swim/` chỉ thêm `game/xem.js` và vài dòng ở `swim.js`, `index.html`; phần này lên web cùng SWIM 2.
- **LUMA REEF, Đợt 0–7 đã lên web 22/12 (`lpz-v319`, KHÔNG kèm Swim)**: tám loài cá 3D có tính nết, chạm mặt nước để cho ăn, cảnh trưởng thành, ba bể ba cảnh theo giờ thật, bể chiếm 65–72% màn, sách cá và đơn hàng mới, tiếng thật và nhạc ngày/đêm. Kiểm: `node tools/xem-reef.js <thư-mục-ảnh>`. Chờ Sếp nghe tiếng và đo trên điện thoại thật; cá chưa chui qua lòng cầu. Kế hoạch và số đo: `docs/KE-HOACH-REEF.md`.
- **Đang dở / chưa kiểm**:
  - Rời bàn online theo cửa ra mới chưa thử với máy chủ thật.
  - Nút Back mới thử trên Chrome máy tính, chưa thử trên Android thật và iPhone (vuốt mép).
  - Nút "Xóa dữ liệu đã lưu trên máy chủ" chỉ xóa ví và bản lưu (VAULT), chưa xóa hồ sơ bạn bè (PlayerBox); máy chủ chưa có lệnh xóa hộp này. Chưa đặt tên thì tên Google thành tên hiển thị (`heroName` ở `plaza/plaza.js`).
  - Chưa thử điện thoại thật, iPhone, bàn online hai người; nhạc Bonbon chưa ai nghe bằng tai; chưa thử mua Shop bằng tài khoản Google.
  - `server/test-room.mjs` hỏng chập chờn ở các ca kiểm hành vi ngẫu nhiên của bot; chạy lại thì đạt.
  - `audit-ui.js` còn báo chỗ có từ trước: Reef `.rTop`, Blocks `.bxPad`, sảnh Card thẻ cuộn dưới thanh đáy.
  - Từ trước: ví `lpWallet` có thể bị tab cũ ghi đè món đang trang bị; bảng điểm bạn bè cho thử thách ngày Bonbon chưa làm; Tip chưa có ở bàn online.
- **Chờ Sếp**: xem Đợt 1 trên điện thoại (nút, chuyển cảnh, nhận thưởng); nghe thử nhạc Bonbon.
- **Việc tiếp theo (theo thứ tự)**: 1. Đo trên điện thoại Android của Sếp (Đợt 7, phần đo đầu). 2. Đợt 2 LUMA SWIM (giữ Cá Bảy Màu làm mặc định).
- **Lệnh chạy và kiểm** (từ `C:\LUMALab\games\LUMA-PLAZA`): chạy thử `python -m http.server 8741 --bind 127.0.0.1`. Test (~15 giây): `PYTHONIOENCODING=utf-8 python C:\LUMALab\KHO-TRI-THUC\cong-cu\gon.py -- npm test`. Tăng phiên bản: `python tools/bump.py <tệp…>` và `--build` / `--poker`, rồi `node tools/kiem-tham-chieu.js`. Sinh nhạc: bật `poker/tools/am-thanh/chay_comfy.py` bằng python nhúng của ComfyUI, chạy `sinh.py`, xong nhớ tắt. Deploy máy chủ `cd server; npx wrangler deploy` (**xin Sếp từng lần**). Xem hiệu ứng có chuyển động và đo độ mượt: `node tools/xem-look.js <thư-mục-ảnh>` (Chrome ẩn).
- **Đừng vấp**: (1) `bonbon/core/levels.js` sinh tự động: sửa thiết kế trong `bonbon/tools/tao-man.js`. (2) Sảnh 3D ẩn mọi khối không có `userData.dyn` khi `room.glb` nạp xong: khối mới phải đánh dấu dyn; khu treo cao dùng trường `y` trong `STATIONS`. (3) Trong Bonbon không đặt biến CSS tên `--sh` (đụng khung `kit/phone.js`); dùng `--tsh`. (4) Khung trình duyệt bị ẩn thì RAF/animation chạy chậm: ảnh chụp lúc lớp phủ đang mờ dần trông như lỗi, chờ thêm rồi chụp lại. (5) Cache: xóa service worker + `fetch(url,{cache:'reload'})` đúng URL có `?v=`. (6) Luật Plaza: icon có sẵn, ít chữ, UI không đóng khung, phone-first; `kit/aaa.css` luật nút rất mạnh. (7) Nhiều phiên cùng repo: chỉ `git add` tệp của mình; không commit `server/BI-MAT.local.txt`, `.env`; không tiền thật. (8) `poker/game/skin.js` không sửa; sửa Poker nhớ tăng `BAN` ở `poker/sw.js`. (9) Windows trên máy Sếp đang tắt hiệu ứng động: mở Plaza trên máy tính này chỉ thấy bản mờ dần đơn giản; muốn xem chuyển động thì dùng điện thoại hoặc `tools/xem-look.js`. (10) Thêm liên kết sang trang khác thì gọi `LumaScene.go`, đừng `location.href`.
- **Đọc thêm khi cần**: `poker/docs/YEU-CAU-CODEX-SHOP.md` (phiếu ảnh Shop), `docs/KE-HOACH-BONBON.md` (kế hoạch + tiến độ Bonbon), `docs/YEU-CAU-CODEX-ANH.md` (phiếu ảnh + kết quả), `CLAUDE.md`, `docs/THIET-KE-UI.md`; lịch sử cũ ở `docs/LICH-SU-TRANG-THAI.md`.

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
