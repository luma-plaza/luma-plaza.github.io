# Kế hoạch nâng cấp chất lượng LUMA BLOCKS

Lập 22/12/2026, sau khi đọc `blocks/core/tetris.js` (lõi luật, 285 dòng), `blocks/game/blocks.js` (vẽ, âm thanh, điều khiển, 545 dòng), `blocks/game/blocks.css`, `blocks/selftest.js` (16 ca). Việc nào cần Sếp chốt ghi **[Sếp chốt]**. Luật Vàng đã duyệt (mốc 1.500/4.000/8.000/15.000 → 1/2/3/4 Vàng mỗi ván, trần **35 Vàng/ngày**) được **giữ nguyên** trừ khi Sếp đổi.

## 1. Hiện trạng (đã có, giữ lại)

- **Luật:** bàn 10×20, xoay SRS có đẩy tường, túi 7 khối, giữ khối, khối bóng, khóa trễ 0,5s (tối đa 15 lần dời), hàng đợi 5 khối, combo, back-to-back (chỉ Tetris), sạch bàn +1.500.
- **Điều khiển:** nút trên màn (lặp phím 170ms/55ms, cố định), vuốt trên bàn (dời cột, kéo xuống rơi mạnh, vuốt nhanh xuống thả), tạm dừng.
- **Đồ họa:** canvas 2D 260×520, bảy viên ngọc (`img/gems.webp`, 64px), lưới mờ, viền cảnh báo đỏ khi chồng cao, vệt khi thả, lóe khi khóa, thanh trắng lan khi xóa hàng, hạt vụn, rung bàn, nền trôi khối mờ, một khung bàn mua bằng Vàng (`FRAMES`: 1 khung).
- **Âm thanh:** tiếng bíp tổng hợp bằng dao động (`beep`), hai bài nhạc lặp (`bgm-sanh`, `bgm-choi`, tổng 2MB), nhạc nhanh dần theo cấp (tối đa +12%), rung điện thoại.
- **Chế độ:** chỉ một: Marathon (chơi tới thua), có kỷ lục và Vàng theo mốc điểm.

## 2. Điểm yếu thấy khi đọc mã (làm cảm giác "chưa đã")

| # | Vấn đề | Ở đâu | Ảnh hưởng |
|---|--------|-------|-----------|
| 1 | Âm thanh chỉ là tiếng bíp một nốt, khóa khối nào cũng một tiếng | `blocks.js` `beep` | Nghe rẻ, lặp, thiếu "đã tay" |
| 2 | Xóa hàng: thanh trắng 0,3s rồi **hàng trên nhảy xuống đột ngột** (không có hoạt cảnh sụp) | `drawBoard`, `finishClear` | Cảm giác giật, mất tính "đã" của Tetris |
| 3 | Không nhận diện **T-spin** (và không có Mini) | `tetris.js` `lock` | Người chơi giỏi không có phần thưởng kỹ thuật; back-to-back chỉ cho Tetris |
| 4 | DAS/ARR cố định (170/55ms), vuốt cố định | `holdRepeat`, `swipe` | Mỗi người một tay, không chỉnh được |
| 5 | Chỉ một chế độ | cả game | Chơi vài ván là hết đa dạng |
| 6 | Gravity công thức chuẩn máy bàn: cấp 12 ≈ 35 hàng/giây, cấp 15 ≈ 145 hàng/giây | `gravity()` | Trên điện thoại cảm ứng từ cấp ~12 gần như không chơi nổi: trần kỹ năng thấp, người chơi bỏ sớm |
| 7 | Mỗi khung hình tạo lại gradient (nền bàn, hàng đang xóa, vệt rơi) | `drawBoard` | Rác bộ nhớ, dễ giật trên máy yếu (**chưa đo**) |
| 8 | Màn kết thúc ván chỉ có điểm, số dòng, cấp, Vàng hôm nay; không có tổng kết (Tetris, T-spin, thời gian, so với kỷ lục) | `endGame` | Thiếu cảm giác tiến bộ |
| 9 | Nền không đổi theo cấp; 1 bộ ngọc, 1 khung | `drawBg`, `FRAMES` | Ít cái để mong chờ, ít lý do dùng Vàng |
| 10 | `blocks.js` dồn vẽ + âm + điều khiển + luồng ván vào một tệp | cả tệp | Khó thêm chế độ/hiệu ứng mà không hỏng cái khác |

## 3. Mục tiêu chất lượng (đo được)

- **60 FPS** ổn định ở 390×844 trên một máy Android tầm trung (ghi cấu hình máy vào `TRANG-THAI.md`), không khung hình > 33ms trong một ván 5 phút. Hiện **chưa đo**: việc đo đứng đầu Đợt A.
- **Độ trễ chạm → khối động** < 1 khung (không đợi `setInterval`).
- Mọi thay đổi lõi luật có test trong `blocks/selftest.js`; không giảm 16 ca đang đạt.
- Dung lượng thêm: âm thanh ≤ 400KB, ảnh ≤ 300KB cho cả đợt A–C.

## 4. Gameplay

**4.1 Luật "đúng chuẩn" (Đợt A–B)**
- **T-spin** (quy tắc 3 góc, có Mini): điểm T-spin theo số hàng (cộng vào bảng `LINE_POINTS`), **back-to-back áp dụng cho T-spin và Tetris**, banner "T-SPIN ĐÔI"... Test: dựng bàn cố định cho T-spin 1/2/3 hàng, Mini, và không-T-spin khi xoay thường. **[Sếp chốt]** có chấm điểm T-spin không (làm game khó hiểu hơn với người chơi nhẹ; đề nghị có, kèm hướng dẫn).
- **Hạ độ nhanh cấp cao cho cảm ứng:** giữ công thức cho cấp 1–10, từ cấp 11 làm phẳng dần (trần khoảng 20 hàng/giây) và bù bằng **khóa trễ ngắn dần** (0,5s → 0,3s) và ít lần reset hơn. Test: cấp 10/15/20 có thể chơi (mô phỏng bot), thời gian rơi đơn điệu giảm.
- **IRS/IHS** (xoay hoặc giữ trước khi khối sinh ra bằng cách giữ nút) để thao tác nhanh không bị "ăn" tín hiệu.
- **Nút xoay 180°** (tùy chọn).

**4.2 Chế độ chơi (Đợt B)**
| Chế độ | Luật | Vàng |
|--------|------|------|
| Marathon (hiện tại) | Chơi tới thua | Như cũ (trong trần 35) |
| **Sprint 40 hàng** | Xóa 40 hàng nhanh nhất; bảng kỷ lục thời gian | Không |
| **Ultra 2 phút** | Điểm cao nhất trong 2 phút | Không |
| **Thử thách ngày** | Cùng một hạt giống (túi 7 khối) cho mọi người theo ngày, một ván/ngày, so với bạn bè | **[Sếp chốt]** thưởng nhỏ (1–2 Vàng, tính **trong** trần 35) hay không |
| **Thư giãn (Zen)** | Không thua (bàn tự xóa nửa dưới khi đầy), không bảng điểm; nhạc êm, tắt cảnh báo | Không |
| **Đấu bot** (Đợt D) | Mỗi lần xóa nhiều hàng gửi hàng rác cho đối thủ; bot 3 mức | Không, hoặc thưởng thắng **[Sếp chốt]** |

Giữ nguyên nguyên tắc: Vàng là tiền quý chung cả Plaza, chỉ Marathon (và Thử thách ngày nếu Sếp chốt) cho Vàng để khỏi lách trần.

**4.3 Điều khiển (Đợt A)**
- Cài đặt: **DAS, ARR, độ nhạy vuốt, kích thước và vị trí bàn nút** (tay phải/tay trái), có nút "Mặc định".
- Đếm ngược 3-2-1 sau khi tiếp tục từ tạm dừng (tránh mất khối vì bị bất ngờ).
- Chế độ một tay: bàn nút gọn ở một bên.

**4.4 Làm quen và tiến bộ (Đợt C)**
- **Hướng dẫn tương tác** 4 bài ngắn: di chuyển/xoay, giữ khối, thả nhanh, T-spin; mỗi bài có bàn cho sẵn và mục tiêu rõ.
- **Nhiệm vụ ngày riêng cho Blocks** (xóa 20 hàng, 1 Tetris, 1 T-spin…) gắn vào hệ nhiệm vụ Plaza; **thành tựu** (đã có hệ thành tựu Plaza: thêm khóa cho Blocks).
- Bảng điểm bạn bè (kỷ lục cao nhất, qua `PlayerBox` như thẻ bạn bè).

## 5. Đồ họa

- **Hoạt cảnh xóa hàng mới (Đợt A, ưu tiên cao nhất cho cảm giác):** ngọc ở hàng bị xóa **vỡ thành mảnh có màu viên ngọc** bay theo vật lý; hàng phía trên **sụp mượt** trong ~0,15s thay vì nhảy; sóng sáng quét ngang. Tetris: lóe cả bàn + tia sáng dọc; sạch bàn: pháo hoa.
- **Hiệu ứng khóa khối:** gợn sóng lan từ chỗ chạm, bụi sáng nhỏ; khối bóng có viền phát sáng nhẹ; khi đang khóa (đếm khóa trễ) khối "thở" thay vì mờ dần.
- **Nền theo cấp (Đợt C):** 5 chủ đề đổi mềm mỗi 5 cấp (hang pha lê, đáy biển như Reef, sảnh vàng, vũ trụ, cực quang); lớp thị sai nhẹ; tôn trọng chế độ êm (`calm`) và giảm chuyển động.
- **Bộ ngọc/skin (Đợt C):** thêm 2–3 bộ (ngọc hiện tại, kim loại, neon) mua bằng Vàng cùng với khung bàn, **giá [Sếp chốt]**; thêm chế độ **họa tiết cho người khó phân biệt màu** (mỗi loại khối một ký hiệu nhỏ).
- **HUD:** số điểm đếm lên mượt, bộ đếm combo thành thanh nhiệt, hàng đợi khối kế tiếp trượt vào, ô giữ khối sáng khi dùng được.
- **Màn kết thúc ván:** thẻ tổng kết (điểm, hàng, Tetris, T-spin, thời gian, so với kỷ lục, Vàng nhận) có hoạt cảnh đếm, nút "Chơi lại" ngay.
- **Hiệu năng (Đợt A):** vẽ lưới và nền một lần vào canvas ẩn, **không tạo gradient mỗi khung**, gom hạt vụn vào bể đối tượng; hỗ trợ `devicePixelRatio` để nét trên màn cao cấp.

## 6. Âm thanh

- **Bộ SFX thật (Đợt A):** thay tiếng bíp bằng bộ ngắn nhiều lớp, đóng thành **một tệp ghép** (audio sprite) ≤ 150KB: dời, xoay, giữ, khóa (3 biến thể ngẫu nhiên), thả mạnh (tiếng "thịch" trầm), xóa 1/2/3/4 hàng (leo thang), **thang âm combo** (mỗi combo lên một nốt trong thang âm), T-spin, sạch bàn, lên cấp, nhịp tim khi nguy hiểm, thua, thắng. Tạo bằng script Python giống `blocks/tools/lam_nhac.py` (đã có sẵn cách làm nhạc) để không phụ thuộc kho âm thanh ngoài.
- **Nhạc (Đợt E):** nhạc thích ứng: một bài tách lớp (nền, bass, giai điệu, trống) bật thêm lớp theo cấp và theo độ nguy hiểm; nhạc **hạ nhỏ (ducking)** khi có hiệu ứng lớn; **lọc trầm** khi tạm dừng/menu. Thêm bài ngắn cho Sprint và nhạc chiến thắng. Dung lượng mỗi bài ≤ 800KB.
- **Rung:** mẫu rung khác nhau (khóa nhẹ, 4 hàng mạnh, T-spin hai nhịp); vẫn theo `lpPrefs` (`hap`, `calm`).
- **Trộn âm:** tôn trọng thanh âm lượng nhạc/hiệu ứng đã có (`mvol`, `svol`); không phát âm khi tab ẩn.

## 7. Hiệu ứng "đã tay" (juice)

- Rung bàn **tỉ lệ theo sự kiện** (khóa nhẹ, thả mạnh, 4 hàng rất mạnh), **chậm thời gian ~120ms** lúc Tetris/T-spin, nhịp phóng to bàn (zoom pulse).
- Chữ thưởng lớn bay lên (đã có `pop`): đổi sang font hiển thị, màu theo loại, có viền sáng; T-spin/Tetris/sạch bàn khác nhau rõ.
- Mọi hiệu ứng nặng **tắt khi `calm`** hoặc `prefers-reduced-motion`.

## 8. Kỹ thuật và chất lượng

- **Tách `blocks.js`** thành mô-đun: `render.js` (vẽ), `fx.js` (hạt, rung, chữ), `sound.js` (âm + nhạc), `input.js` (nút, vuốt, DAS/ARR), `modes.js` (luật chế độ); giữ `core/tetris.js` thuần logic. Làm **trước** khi thêm chế độ (Đợt A cuối).
- **Test thêm:** T-spin, các chế độ (Sprint kết thúc đúng ở 40 hàng, Ultra hết giờ, Zen không thua), hạt giống ngày cho kết quả giống nhau giữa hai máy, đường cong gravity mới, hàng rác (Đợt D).
- **Công cụ:** chạy `audit-ui.js` ba cỡ màn cho mỗi màn mới; thêm lệnh đo FPS (`window.LUMA_BLOCKS.perf()`) để ghi số thật vào `TRANG-THAI.md`.
- **Lưu dữ liệu:** nâng `save.v` có chuyển đổi từ bản cũ (kỷ lục, khung đã mua không mất).

## 9. Lộ trình

| Đợt | Nội dung | Xong khi |
|-----|----------|----------|
| **A. "Đã tay"** (1–2 phiên) | Đo FPS + tối ưu vẽ; hoạt cảnh xóa hàng + sụp mượt; hiệu ứng khóa; bộ SFX mới + thang âm combo; DAS/ARR/độ nhạy; đếm ngược tiếp tục; tổng kết cuối ván; tách mô-đun | FPS ≥ 55 đo thật; nghe/nhìn thấy khác rõ ở Tetris; test đạt; ba cỡ màn không lỗi |
| **B. Luật và chế độ** | T-spin + back-to-back mới; gravity cảm ứng; Sprint, Ultra, Zen, Thử thách ngày | Test T-spin/chế độ đạt; chơi thử đủ 4 chế độ |
| **C. Nội dung và tiến bộ** | Hướng dẫn tương tác; nhiệm vụ + thành tựu Blocks; nền theo cấp; skin ngọc; họa tiết cho người khó phân biệt màu; bảng điểm bạn bè | Người mới qua hướng dẫn chơi được T-spin cơ bản |
| **D. Đấu bot** | Hàng rác, ba mức bot, màn đấu | Thắng/thua đúng luật, bot không "ăn gian" (chỉ nhìn bàn của mình) |
| **E. Nhạc thích ứng và online** | Nhạc tách lớp; (tùy chọn) đấu 1v1 qua máy chủ | Nhạc đổi lớp mượt; 1v1 chạy trên hai máy |

## 10. Việc cần Sếp chốt
1. **T-spin có tính điểm không?** (đề nghị: có, có hướng dẫn).
2. **Thử thách ngày** có thưởng Vàng riêng trong trần 35 không?
3. **Giá** các skin ngọc/khung (hiện một khung giá 25 Vàng).
4. **Đấu bot** làm sớm (đợt D) hay để sau chế độ khác?
5. Bắt đầu từ **Đợt A** ngay (đề nghị: có, vì thay đổi cảm giác nhiều nhất, rủi ro luật thấp nhất)?

## 11. Tiến độ (22/12/2026)
- **Đợt A xong** (`lpz-v201`–`v203`): FPS đo được 60, âm synth, hoạt cảnh xóa hàng, cài đặt DAS/ARR/vuốt, đếm ngược, tổng kết, rung, chế độ vuốt.
- **Đợt B xong** (`lpz-v204`): T-spin 3 góc (có Mini) + back-to-back cho T-spin và Tetris; gravity phẳng ở 20 hàng/giây từ cấp 11, khóa trễ 0,5→0,3s và số lần dời 15→10; bốn chế độ Sprint 40 hàng, Ultra 2 phút, Zen, Thử thách ngày (hạt giống theo ngày, một lượt/ngày). `save.v` = 2 (có `records`).
- **Quyết định tạm khi làm** (chờ Sếp xác nhận hoặc đổi): T-spin **có** tính điểm; Thử thách ngày **không** thưởng Vàng (chỉ Marathon cho Vàng); chưa làm bảng điểm bạn bè (Đợt C).
- **Đợt C (phần làm được không cần Sếp chốt giá) xong** (`lpz-v206`): hướng dẫn tương tác 4 bài (dời/xoay, giữ, thả nhanh, T-spin; bàn dựng sẵn, làm sai thì tự làm lại); 4 thành tích Blocks mới trong bảng Thành tích Plaza (học xong hướng dẫn +2 Vàng, 10 Tetris +4, 5 T-spin +5, Sprint dưới 2 phút +6; tổng +17 Vàng một lần); nền đổi 5 chủ đề theo cấp; công tắc "Ký hiệu trên khối" cho người khó phân biệt màu.
- **Còn lại của Đợt C, chờ Sếp**: skin ngọc mới (kim loại, neon) cần **chốt giá**; bảng điểm bạn bè (qua `PlayerBox`, cần sửa máy chủ + deploy).
- **Đợt D xong** (`lpz-v208`): chế độ **Đấu bot** — hàng rác (Tetris gửi 4, T-spin đôi 4, +1 liên tiếp, +combo, sạch bàn 10; xóa hàng thì trừ rác đang chờ trước; trồi lên khi khối khóa không ăn hàng, tối đa 8 hàng/lần, một lỗ hổng); bot 3 mức (`blocks/core/bot.js`, chỉ nhìn bàn của chính nó); bàn bot thu nhỏ ở cột phải, thanh rác đỏ bên trái bàn. Đo trên 20 ván mô phỏng mỗi cặp: Khó thắng Dễ 19/20, Vừa thắng Dễ 17/20, Khó thắng Vừa 15/20. **Không có Vàng** (đề nghị tạm, chờ Sếp chốt); có 2 thành tích: thắng bot Vừa/Khó +3, thắng bot Khó +6.
- **Quyết định của Sếp 22/12**: Thử thách ngày và Đấu bot CÓ Vàng (đã sửa). Thử thách ngày theo mốc điểm như Marathon; Đấu bot thắng Dễ/Vừa/Khó +1/+2/+3, tối đa 3 trận thưởng/ngày; tất cả nằm trong trần chung 35 Vàng/ngày. Giá bộ ngọc: Neon 30, Kim loại 40 (em chốt).
- **Đợt C còn lại xong** (`lpz-v209`): bộ ngọc Neon/Kim loại vẽ bằng canvas, mua ở Trang trí bàn.
- **Quyết định của Sếp 23/12** (thay mức Vàng 22/12): mọi chế độ đều có Vàng, trần Blocks 100/ngày. Bảng thưởng ở `docs/KINH-TE-VANG.md`.
- **Bảng điểm bạn bè xong** (`lpz-v210`): tab Bạn bè của Plaza có bảng Marathon / Hôm nay / Sprint / Ultra gồm cả mình; server lọc thêm khóa `bs bu bd by` (đã deploy, Worker `a85ef12e`). Không cần cột server riêng, dùng thống kê công khai sẵn có.
- **Đợt E (một phần)** (`lpz-v211`): nhạc thích ứng — bàn sắp đầy thì nhạc nền nhỏ đi 40% và nhanh thêm 5%, cấp cao nhạc nhanh dần. Chưa làm: đấu 1v1 online (cần phòng mới ở server, để sau nếu Sếp muốn).

## 12. Màn chờ rộng, thẻ chế độ có tranh, bàn chơi to theo máy (Sếp yêu cầu 22/12/2026)
**Vấn đề**: màn chờ nằm lọt trong lòng bàn xếp (260 trên khung rộng 450); sáu chế độ chỉ là sáu chữ; bàn chơi cứng 260×520 nên máy cao thừa nhiều chỗ.
1. **Bảng dùng cả màn**: mở bảng nào (chờ, tạm dừng, cài đặt, trang trí, kết ván) thì ẩn bàn, cột bên, hàng nút; nền tối dần, không đóng hộp. Lớp `ovOn`/`menuOn`, kiểu ở `blocks/game/menu.css`.
2. **Thẻ chế độ**: mỗi chế độ một tranh xếp bằng ngọc của game (`blocks/game/mode-art.js`), đổi bộ ngọc thì tranh đổi theo. Lưới 3×2, thẻ chọn sáng và có thoi vàng; đồng Vàng nhỏ ở chế độ có thưởng, dấu ✓ khi hết lượt Ngày. Tranh lớn, tên và luật của chế độ đang chọn ở trên.
3. **Mốc Vàng hiện sẵn** (bốn mốc), bỏ nút "Xem mốc thưởng".
4. **Bàn chơi to theo máy**: `vuaBan()` đặt `--bs` từ 1 tới 1,18 theo chiều cao trống (có khung mua: 0,9 tới 1, vì khung chiếm chỗ cột bên).
5. Không đổi luật chơi, luật Vàng, cách vuốt.

- **Đấu bạn 1-1 online (23/12/2026)**: ô Đấu bot → **Bạn bè** → Mở phòng đấu; mời bạn đang online hoặc gửi link `?dau=MÃ`. Luật chơi ở máy từng người, máy chủ (`server/src/duel.js`, DO `DuelRoom`) giữ phòng, dãy khối chung, tổng rác và kết quả. Phía máy chơi: `blocks/game/dau.js`.
  - Hai người cùng dãy khối, cứ 20 giây lên một cấp, không tạm dừng, **không có Vàng** (máy chủ không kiểm được từng nước đi). Rớt mạng được chờ tổng 20 giây mỗi ván, quá thì xử thua.
  - Rác gửi theo tổng nên nối lại không mất, không cộng trùng. Máy chơi hỏi máy chủ 5 giây một lần, 11 giây không trả lời thì tự nối lại; 12 giây không thấy bàn đối thủ thì nhờ máy chủ xem họ còn nối không (`im`).
  - Kiểm: `node server/test-duel.mjs`; `node tools/thu-dau.js <thư-mục-ảnh> [rộngxcao] [lệch-cổng] [vi|en]` (hai Chrome, máy chủ thử riêng).
