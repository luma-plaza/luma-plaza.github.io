# LUMA PLAZA — luật cho mọi phiên

Siêu game **LUMA Plaza** màn hình dọc, phong cách người lớn 16+ sang trọng, web PWA + Android/iOS (Capacitor). Đọc `docs/THIET-KE.md` (đã chốt gì), `TRANG-THAI.md` (đang ở đâu).

## Cấu trúc 1 repo duy nhất

- **Gốc (`/`)**: sảnh trung tâm **LUMA Plaza** (`index.html`, `core/plaza.js`, `plaza/`, `kit/`, `img/`, `fonts/`, `privacy.html`). Tập trung tài khoản Google, điểm danh 7 ngày, Kho Vàng, Bạn bè, Cài đặt chung, Góp ý, Ghi công.
- **`poker/`**: game con #1 **LUMA POKER** (`poker/index.html`, `poker/core/`, `poker/game/`). Nối về Plaza qua `../index.html`; Plaza mở Poker qua `poker/index.html`.
- **`blocks/`**: game con **LUMA BLOCKS** (xếp hình kiểu Tetris, thay ô Nông trại). Lõi `blocks/core/tetris.js`, mọi chế độ đều có Vàng (bảng ở `docs/KINH-TE-VANG.md`, trần 100 Vàng/ngày), nhạc `blocks/audio/*.m4a` làm bằng `blocks/tools/lam_nhac.py`.
- **`fish/`**: game con **LUMA REEF** (nuôi cá). Trong đó **Giữ Rạn** (`fish/ran.html`, chế độ chơi nhanh, ngang hàng với Nuôi cá ở màn cửa vào `#cua` của `fish/index.html`; `?vao=be` vào thẳng bể): luật thuần `fish/core/ran.js`, màn `fish/game/ran.js`, vẽ `ran-ve.js`, lưu `lpRanState`, trần 60 Vàng/ngày; thiết kế `docs/KE-HOACH-GIU-RAN.md`. Đổi số liệu thì chạy `node tools/mo-phong-ran.js 10` (máy tự chơi 3 mức tay) và `node tools/xem-ran.js <thư-mục-ảnh> man|canh|tay|phim|nhip`.
  **Vua Rạn** (`fish/vua.html`, cá lớn nuốt cá bé, dải giữa ở cửa Reef): luật thuần `fish/core/vua.js` (4 tầng, 6 bậc, khả năng cộng dồn theo `g.qua`, Chúa vực, chế độ `ngoi`/`cuong`/`ngay`), màn `fish/game/vua.js`, vẽ `vua-ve.js`, lưu `lpVuaState`, trần riêng 60 Vàng/ngày; thiết kế `docs/superpowers/specs/2026-12-23-vua-ran-design.md`. Đổi số liệu thì chạy `node fish/selftest-vua.js`, `node tools/mo-phong-vua.js 40 [ngoi|cuong|ngay]` và `node tools/xem-vua.js <thư-mục-ảnh> man|phim|tay|nhip`.
- **`roe/`**: game con **LUMA ROE** (bắn trứng cá, canvas 2D). Luật thuần `roe/core/roe.js` (hạt giống cố định, bước 1/120 giây), bot `core/bot.js`, 30 màn `core/man.js` sinh bằng `roe/tools/tao-man.js` (không sửa tay), vẽ `game/ve.js`, điều khiển `game/roe.js`, lưu `lpRoeState`, trần 100 Vàng/ngày. Kỹ năng theo cá nuôi ở Reef: `PERKS`. Đổi số liệu thì chạy `node roe/tools/mo-phong.js`; xem hình bằng `node tools/xem-roe.js`.
- **`quan-tri/`**: trang quản trị của Sếp (chỉ tiếng Việt, không nằm trong `sw.js`). Máy chủ `server/src/admin.js` kiểm quyền bằng bí mật `ADMIN_SUBS`; sổ chung `server/src/so.js` nhận báo từ hộp mỗi người; tin và game tạm đóng tới người chơi qua `kit/cau.js` (`GET /cau`). Không bao giờ thêm đường đọc tin nhắn, bài úp hay trừ Vàng. Game mới: thêm tên vào `TEN` ở `quan-tri/quan-tri.js` và `kit/cau.js`. Mỗi mục một tệp trong `quan-tri/man/`; nhảy giữa các mục bằng `data-v="den"`, phần gập bằng `Q.gap`, nút Back của máy lùi từng bước (`sau()` trong `quan-tri.js`: lớp mới phải khai vào đó); xem với dữ liệu mẫu: `quan-tri/index.html?mau=200`. Lỗi mã ở mọi trang tự báo về qua `kit/bao-loi.js` (`POST /loi`): trang mới phải nạp tệp này đầu tiên trong `<head>`. Tệp này cũng chặn trang ở `http://localhost`/`127.0.0.1` gọi máy chủ thật (khỏi sinh "Khách" giả): cần máy chủ thì `?srv=dev`, thử đăng nhập Google trên máy thì `?srv=live`; kiểm bằng `node tools/thu-chan.js`. Kiểm: `node server/test-admin.mjs`, `node tools/thu-admin.js <thư-mục-ảnh>` (cần cổng 8787 trống), `node tools/thu-bao-loi.js`.
- **`server/`**: **1 máy chủ Cloudflare Worker duy nhất** (`https://luma-poker.haiduy2405.workers.dev`) giữ ví `VAULT`, bàn online `TableRoom`, bạn bè `PlayerBox`, góp ý `Inbox`. Dùng chung lõi luật từ `../poker/core/`.

## Luật chung

- **Điện thoại là nền tảng chính** (Sếp chốt 21/12/2026): mọi màn hình thiết kế cho điện thoại dọc, một tay, cảm ứng. Không thiết kế cho PC. PC chỉ hiện một cột điện thoại ở giữa.
  - Khung chung `kit/phone.js`: rộng 450, cao theo màn (800–1060, biến `--k`, `--sh`). Stage đặt `height:var(--sh)` và `transform:scale(var(--k))`. Tai thỏ và thanh hệ thống: `env(safe-area-inset-*)` chia `var(--k)`. Reef, Blocks, Plaza đã dùng; Poker dùng cùng ý (hàm `fit()` riêng trong `poker/game/app.js`, cao 900–1060): sảnh giãn theo màn, cảnh bàn và lớp hiệu ứng `#fx` vẫn là vùng 450×900 đặt giữa khung.
  - Nút chạm tối thiểu ~44px, không phụ thuộc hover, không bắt buộc bàn phím; gợi ý phím chỉ hiện khi `(hover:hover) and (pointer:fine)`. Thử ở 360×640, 390×844, 412×915 trước khi báo xong.
  - Nhạc/âm thanh theo `lpPrefs` (music, sfx, hap, calm); nhạc chỉ bắt đầu sau lần chạm đầu tiên.

- **Song ngữ Việt/Anh** (Sếp chốt 22/12): mặc định tiếng Việt, đổi trong Cài đặt (`lpPrefs.lang`). Viết chữ tiếng Việt như cũ; `kit/i18n.js` dịch lúc chạy theo từ điển `kit/lang/en-chung.js`, `kit/lang/en-plaza.js`, `poker/lang/en-ui.js`, `poker/lang/en-dai.js`, `<game>/lang/en.js` (thuật ngữ: `kit/lang/TU-VUNG.md`). **Thêm chữ giao diện mới thì thêm bản dịch**: `npm test` chạy `node tools/i18n-quet.js --kiem` và báo câu thiếu. Câu ghép số dùng mẫu `{0}`; chữ người chơi gõ (chat, tin nhắn) đặt `data-noi18n`; từ đa nghĩa dùng `data-en="..."`. Kiểm lúc chạy: `?lang=en&i18n=debug` rồi `LpLang.missing()`. Tên bot giữ tiếng Việt.
- **Cách viết số** do người chơi chọn trong Cài đặt (`lpPrefs.num`: `dot` mặc định 19.000, hoặc `comma` 19,000), độc lập với ngôn ngữ. Dùng `toLocaleString()` (đã được `kit/i18n.js` chỉnh) hoặc `LpLang.sep`/`LpLang.dec`, không viết cứng dấu.
- **Xem bạn chơi** (`kit/live.js`, `xem.html` + `kit/xem.js`, máy chủ `server/src/live.js`): gửi trạng thái ván, không quay màn hình; máy người xem vẽ lại bằng chính game đó ở khung `?xem=1` (`window.LumaXem`). Game mới phải khai `LumaLive.game({id, rate, label, snap, apply})` và thêm vào `PLACES` ở máy chủ, `DIR/NAME/CAT` ở `kit/xem.js`. Trong khung xem không được trả thưởng, lưu hay gọi máy chủ. Card không bao giờ gửi bài úp, kể cả bài của chính chủ. Kiểm: `cd server; npx wrangler dev --port 8787` rồi `node tools/thu-xem.js <thư-mục-ảnh> blocks|bonbon|fish|swim|poker|ds`.
- Web thuần, không framework. Lõi `core/` và `poker/core/` là thuần logic (chạy được trong Node/Worker): không chạm DOM.
- Đồng bộ hệ thống màu OKLCH (`kit/kit.css`) trên toàn Plaza và các game con.
- **Nút (Sếp chốt 22/12, thay kiểu "sơn mài viền vàng" cũ)**: mỗi màn hoặc bảng **tối đa MỘT nút vàng khối**, chỉ cho việc chính (Bắt đầu, Nhận tất cả, Điểm danh, Mua). Mọi nút còn lại (nút theo dòng, trên thẻ game/thẻ phòng, Đóng, nút phụ) là chữ vàng nổi: không nền, không viền. Hộp hỏi làm mất ván hoặc khó lấy lại thì nút vàng là **Ở lại**, việc kia là chữ nổi: gọi `LumaConfirm.ask({..., giu:true})`. **Hỏi theo mức mất mát (Sếp duyệt 22/12, thay luật "về Plaza luôn hỏi lại")**: không mất gì thì đi thẳng; mất ván/lượt thì `LumaConfirm.leave()` (rời game) hoặc `lose()` (chơi lại, đổi màn); tốn Vàng/Chip thì hộp giá `ask({cost,gold})`; không lấy lại được thì `ask({giu:true})`, xóa dữ liệu thêm `hold:true` (nhấn giữ). Mỗi game khai "đang có gì để mất" bằng `LumaConfirm.risk(fn)`; mọi đường rời game phải đi qua `leave()`. Kiểm: `node tools/thu-back.js`. Danh sách nút ở `kit/look.css` mục 1 và 1b; kiểm bằng `node tools/dem-nut-vang.js`.
- **Icon chung có màu** (24/12): tim, sao, bánh răng chỉ vẽ ở `kit/icons.js`; game gọi `LpTim()`, `LpSao()`, `LpRang()` hoặc `<use href="#lpRang"/>`, không vẽ riêng, để bộ icon mua ở Shop đổi được mọi nơi. Trạng thái tắt (tim mất, sao chưa đạt) làm bằng `filter` trong CSS, không đổi `fill`. Icon riêng của từng game (phép, cá, kẹo, sao kẹo Bonbon) giữ nguyên.
- **Đường vào ra** (23/12, `docs/KE-HOACH-DUONG-LUI.md`): Back của máy, nút ‹ và nút X của bảng Plaza đều lùi đúng MỘT bước về chỗ vừa đứng, kể cả game trước và bảng đang mở (`sessionStorage.lpDuong`, lõi `kit/back.js`). Đang trong ván thì ‹ và Back là tạm dừng. Đừng viết đường về cố định: gọi `LumaBack.back()`, lớp mới trong game khai bằng `LumaBack.add(fn)`. Kiểm: `node tools/thu-back.js`.
- **Sảnh mặc định là 3D** (23/12): ở 3D chỉ đổi sang 2D trong Cài đặt, ngay dưới mức đồ họa; ở 2D có nút 3D; hướng dẫn không nhắc cách đổi sang 2D.
- **Bảng Plaza mở tại chỗ, về đúng sảnh** (Đợt B, 22/12): trong game, Nhiệm vụ/Cài đặt/Bạn bè/tin nhắn mở bằng `LumaBang.open('events'|'settings'|'friends'|'chat:MÃ'…)` (`kit/bang.js`), không chuyển trang; game thời gian thực nghe sự kiện `lumabang` để tự tạm dừng. Sảnh đang dùng nhớ ở `sessionStorage.lpSanh` (2d/3d), `index.html` đọc để về đúng sảnh; mở game luôn vào 3D, chỉ ai chọn 2D trong Cài đặt (`lpSanh2d`) mới ở 2D, Sảnh 3D không đặt nút 2D bên ngoài (Sếp chốt 23/12); liên kết `?open=`/`?chat=` chạy ở cả hai sảnh. Ví khi đăng nhập: gửi phần chênh so với `lpSrvW`, không lấy số máy chủ đè lên ví máy.
- **Cấp Plaza lên đều từ mọi game, mọi chế độ** (Sếp chốt 24/12): khoảng 2 điểm mỗi phút chơi, công thức `expCua` ở `kit/quests.js`. Game hoặc chế độ mới phải thêm vào đó và vào bài kiểm "Cấp Plaza" ở `selftest.js`.
- **Tiền tệ chung**:
  - **Vàng**: chung toàn Plaza (kiếm từ điểm danh và mọi game con kể cả Poker; mua trang trí, AI Tool VIP, hoặc đổi ra Chip).
  - **Chip**: chỉ dùng trong Poker. Đổi ngược về Vàng được, **phí 10% (3.300 Chip = 1 Vàng; mua vào 1 Vàng = 3.000 Chip, mọi gói một giá), trần 100 Vàng/ngày** (Sếp chốt 23/12, thay luật cũ "không đổi ngược"): `SELL`, `SELL_DAY` ở `poker/core/economy.js` và `core/plaza.js`, máy chủ `op:'sell'`.
  - Không nạp tiền thật, không đổi thưởng, không chuyển/tặng tiền giữa người chơi.
  - Ví cục bộ đồng bộ 2 chiều qua khóa chung `lpSharedWallet`; khi đăng nhập Google thì đồng bộ qua `VAULT` (trần offline tạm: **100M chip/ngày**, **1.000 vàng/ngày**).
- **Luật riêng trong `poker/`**:
  - Bot chỉ nhận `Table.view(T, ghế)`, không bao giờ thấy bài úp người khác; bot giả người (không gắn nhãn bot).
  - Vào bàn là được xếp vào một bàn đang chơi (3–7 người, đông vắng theo giờ; Sit & Go người vào dần) — Sếp thay luật cũ "vào bàn chỉ có mình" ngày 22/12; ghế trống vẫn chạm để mời người chơi hoặc bạn; bỏ tính năng Chơi nhanh 2X.
  - Bot có danh tính người thật (`poker/core/nguoi.js`): tên Việt + quốc tế, đa số ít nói, treo máy hiếm, tự rời/vào bàn, khoe bài sau khi tố láo thắng; người chơi có thể úp bài thua (Cài đặt) và KHOE BÀI sau ván. Không bao giờ xếp bài.
  - Không chép hình/logo/tên game khác; không sửa đè `poker/game/skin.js`; nhớ tăng `BAN` trong `sw.js` / `poker/sw.js` khi sửa mã.
- **Không commit bí mật**: `server/BI-MAT.local.txt`, `.env`, `server/.wrangler/`, `node_modules/` nằm trong `.gitignore`.

## Kiểm giao diện trước khi báo xong (bắt buộc với việc sửa UI)

Sếp đã nhiều lần bắt lỗi cơ bản (nút méo, biểu tượng lệch tâm, hoa văn nền chạy xuyên sau nút). Mỗi lần sửa giao diện:
1. Mở trang ở 360x640, 390x844, 412x915; ở mỗi cỡ chạy `tools/audit-ui.js` (`eval(await (await fetch('/tools/audit-ui.js',{cache:'reload'})).text())` trong javascript_tool), ở cả màn chờ lẫn lúc đang chơi/mở bảng. Phải ra "KHÔNG THẤY LỖI CƠ BẢN".
2. Zoom từng cụm (đầu trang, cột bên, hàng nút, bảng nổi) bằng ảnh chụp phóng to, không chỉ nhìn cả màn hình.
3. Nền mới: nhìn kỹ có viền/hoa văn nào sẽ nằm sau nút không.
4. Tai thỏ iPhone: chạy `node tools/thu-tai-tho.js <thư-mục-ảnh> [tên,tên]`, rồi thêm `thieu`; màn hoặc trang mới thì khai vào `TRANG` trong tệp đó, trang mới phải nạp `kit/cao.js`.

## Lệnh kiểm tra & chạy

- Kiểm toàn bộ (Plaza + Poker + Server): `npm test` (hoặc chạy riêng `node selftest.js`, `node poker/selftest.js --nhanh`, `cd server; npm test`).
- Chạy thử trên trình duyệt: `python -m http.server 8741 --bind 127.0.0.1` trong thư mục `LUMA-PLAZA` (Google OAuth nhận origin `localhost:8741`, mở kèm `?srv=live`).
- Deploy máy chủ: `cd server; npx wrangler deploy`.
