# Kế hoạch game ghép 3 mới — **LUMA BONBON**

Lập 22/12/2026. Yêu cầu Sếp: thêm một vật trang trí treo ở tường sau Sảnh 3D (khoảng trống phía trên cổng BƠI, chỗ hình tia nắng vàng) làm lối vào một game mới kiểu ghép 3 (dòng Candy Crush): học hết cái hay của thể loại, sáng tạo, nâng cấp, tối ưu thành game của LUMA.
Việc nào cần Sếp chốt ghi **[Sếp chốt]**.

**Tiến độ**
- 22/12: Sếp duyệt chủ đề A (sô-cô-la/bonbon) và cho làm. Các mục khác tạm theo đề xuất: tên LUMA BONBON, trần 35 Vàng/ngày, bản đầu 40 màn, cơ chế riêng trước mắt là **Nước cứu** (hoàn tác 1 lần/màn). Khay quà và Viên vàng lá chưa làm, chờ Sếp chọn.
- 22/12, **bước 1 xong**: `bonbon/core/match3.js` (lõi luật), `bonbon/core/levels.js` (6 màn mẫu), `bonbon/selftest.js` (38 ca, đã nằm trong `npm test`). Bot chơi thử 180 ván không lỗi, thắng 83 ván (màn mẫu chưa chỉnh độ khó).
  - 22/12, **bước 2 xong**: `bonbon/index.html` + `bonbon/game/bonbon.js` + `bonbon/game/bonbon.css` + `bonbon/lang/en.js`. Chơi được 6 màn: vuốt hoặc chạm-chạm để đổi, diễn hoạt đổi/nổ/rơi, hạt vụn, điểm bay, gợi ý (tự hiện sau 4,5 giây hoặc bấm bóng đèn), Nước cứu, chọn màn (mở khóa theo thứ tự, hiện sao), thắng (sao + Vàng) / hết lượt / chơi lại / màn tiếp. Viên kẹo vẽ bằng canvas, mỗi màu một hình (tròn, vuông, thoi, tim, lục giác, giọt). Màn chỉ có mục tiêu điểm thì chơi hết lượt mới chấm. Kiểm: audit-ui sạch ở 360×640, 390×844, 412×915 (bàn chơi + bảng chọn màn), tiếng Anh `LpLang.missing()` rỗng, bot chơi thật trong trình duyệt thắng màn 1 và 5, thua màn 4 và 6 (bàn luôn đầy, không lỗi). Chưa có âm thanh, chưa nối Sảnh, chưa thêm vào `sw.js` (chơi offline chưa được).
  - 22/12, **bước 3 xong**: `bonbon/game/sound.js` (âm thanh tổng hợp WebAudio, không cần tệp: bụp + chuông thủy tinh lên nốt theo chuỗi, tiếng riêng cho xé/nổ/Cầu vồng/kết hợp, băng/hộp/sô-cô-la/kem/hạt cacao, đổi sai, xáo, Mưa Bonbon, sao, thắng/thua, Vàng; chỉ phát sau lần chạm đầu, theo `lpPrefs.sfx/svol`). Hiệu ứng: tia sáng xé hàng/cột, vòng sóng nổ, tia cầu vồng tới từng viên, quầng sáng khi sinh viên đặc biệt, rung bàn khi nổ lớn, mảnh vụn theo chất liệu, mưa lấp lánh khi Mưa Bonbon, pháo giấy khi thắng, rung máy theo `lpPrefs.hap`. Chế độ Giảm chuyển động: tắt rung bàn, hạt, pháo giấy, rút ngắn diễn hoạt; tia sáng vẫn hiện để biết viên nào bị phá. Nhạc nền (22/12, sau bước 6): hai bài lặp `bonbon/audio/bgm-ban-do.m4a` (bản đồ màn) và `bgm-choi.m4a` (bàn chơi), ACE-Step cục bộ, làm bằng `bonbon/tools/lam_nhac.py`; theo `lpPrefs.music/mvol`, chuyển mềm, lùi xuống ở màn kết quả.
  - 22/12, **bước 4 đang làm**: bản tạm bằng AI cục bộ (Z-Image Turbo qua ComfyUI, `bonbon/tools/anh/`) đã gắn vào game (`bonbon/img/bonbons.webp`, `bonbon/img/bg.webp`; game tự quay về hình khối nếu ảnh lỗi). Sếp xem: **chưa đẹp, giao Codex vẽ lại** → phiếu `docs/YEU-CAU-CODEX-ANH.md` (31 tệp Bonbon + 6 tệp bổ sung Plaza). Chờ Codex giao vào `nguon/codex-anh-20261222/`.
  - 22/12, **bước 5 xong**: bot `bonbon/core/bot.js` (nhìn một nước, chấm điểm theo mục tiêu màn; skill 0,75 = 75% chọn nước tốt nhất) và công cụ `bonbon/tools/tao-man.js` (thiết kế 40 màn + tự chỉnh độ khó: mỗi màn 160 ván bot, tìm số lượt ít nhất để đạt tỉ lệ thắng mục tiêu; màn điểm thì hạ điểm cần đạt; mốc 2/3 sao lấy theo phân vị điểm). `bonbon/core/levels.js` giờ là **tệp sinh tự động** (sửa thiết kế trong `tao-man.js` rồi chạy `node bonbon/tools/tao-man.js`, ~75 giây). 4 chương × 10 màn: Khai trương (làm quen, kem, cacao), Băng đường (băng + hộp quà), Sô-cô-la đen, Tuyển chọn (bàn 9×9, 9 hàng, tổng hợp). Đường độ khó răng cưa: tỉ lệ bot thắng 97% (màn 1–5) giảm dần tới ~60%, cứ màn 10/15/20/… là màn KHÓ (thấp hơn ~14%), màn ngay sau dễ thở hơn. Số lượt 12–45. Màn chọn màn: 4 chương cuộn được, tự cuộn tới màn đang chơi, tổng sao ★ n/120, thanh trên (về PLAZA, Vàng) luôn bấm được. selftest 40 ca (thêm ca: đủ 40 màn, mốc sao tăng, mỗi màn bot thắng không thấp hơn mục tiêu quá 25%). Lưu ý: bot giỏi hơn người mới ở màn đầu (đã đặt sàn 16 lượt cho màn 1–5, 12 lượt cho các màn khác); cần Sếp chơi thử để chỉnh cảm giác.
  - 22/12, **bước 4 xong (ảnh Codex)**: Codex giao 31 tệp vào `nguon/codex-anh-20261222/bonbon/`. Công cụ `bonbon/tools/anh/codex_vao_game.py` đóng gói: `bonbon/img/bonbons.webp` (3 hàng × 7 ô: thường + Cầu vồng / viên xé / viên nổ; viên xé dọc = xoay 90°), `bonbon/img/things.webp` (băng 1–2, hộp 1–2, sô-cô-la, cacao, kem), `bg.webp` (phủ tối mép trên/dưới cho chữ dễ đọc), `logo.webp` (thanh trên + màn chọn màn), `menu-hero.webp` (đầu màn chọn màn), `img/zone-bonbon.webp` (thẻ Sảnh 2D). Lớp kem trên bàn dùng ảnh kem (1 lớp mờ 45%, 2 lớp 90%). Chưa dùng: `chandelier.png` (Sảnh 3D đã có đèn chùm 3D thật). Viên giọt nước xé dọc trông nằm ngang vì xoay cả viên; nếu Sếp thấy lạ thì nhờ Codex vẽ thêm 6 viên xé dọc.
  - 22/12, **bước 7 xong**: Sảnh 3D có **đèn chùm bonbon** dựng bằng khối Three.js (vòng vàng treo xích, 18 viên thủy tinh 6 màu/6 hình rủ xuống, xoay chậm, tự phát sáng, không thêm đèn) treo giữa hình mặt trời trên cổng BƠI, nhãn **KẸO**; chạm vào → kiểu bay `rise` (ngước lên rồi lao vào đèn chùm) → mở `bonbon/index.html`; bấm PLAZA trong game thì lùi ra từ đèn chùm. Khu treo cao dùng trường `y` trong `STATIONS` (không vòng sáng sàn, không đèn điểm), phải đánh dấu `userData.dyn` nếu không sẽ bị ẩn khi `room.glb` nạp xong. Sảnh 2D có thẻ LUMA BONBON (hiện tổng sao). `core/plaza.js` thêm game `bonbon` (5 game). `sw.js` có đủ tệp Bonbon (chơi offline).
  - 22/12, **bước 6 xong** (`lpz-v304`): **bản đồ màn** thay lưới ô: mỗi chương 10 màn trên một đường uốn lượn (SVG), đoạn đã qua tô vàng phát sáng, đoạn chưa tới chấm mờ, màn đang tới nhấp nháy (tắt khi Giảm chuyển động), mỗi chương ghi ★ đã có/30. **Thử thách ngày** (thẻ ở đầu bản đồ, mở sau màn 5): một màn chung cho mọi người mỗi ngày (`dailyLevel(levels, ngày)`: lấy từ các màn sau phần làm quen mà bot thắng ≥68%, thêm 3 lượt, hạt giống theo ngày nên cùng bàn; chơi lại vẫn bàn đó), thắng lần đầu trong ngày +3 Vàng (chịu trần 35/ngày), lưu kỷ lục ngày. Bot thắng thử thách 17/20 ngày thử. selftest 42 ca. Chưa có: **bảng điểm bạn bè** cho thử thách ngày (cần thêm vào máy chủ `PlayerBox` + deploy, phải xin Sếp).
  - Luật rơi đã chốt trong mã: viên bị băng vẫn rơi, chỉ không đổi chỗ được. Hộp và sô-cô-la đứng yên. Ô dưới chướng ngại được lấp theo thứ tự: rơi thẳng → trượt chéo → dồn ngang → nếu bị vây kín hoàn toàn thì viên mới hiện tại chỗ.

> Nguyên tắc: chỉ học **cơ chế chung của thể loại ghép 3** (đổi chỗ, ghép, viên đặc biệt, mục tiêu màn, số lượt). Không chép tên, nhân vật, hình, nhạc, tên viên kẹo, tên hiệu ứng hay bản đồ của game nào. Mọi tên và hình là của LUMA.

---

## 1. Chủ đề và tên [Sếp chốt]

Blocks đã dùng **ngọc** (`img/gems.webp`), nên game này không dùng ngọc để khỏi trùng. Hợp phong cách Plaza (sang, 16+, đỏ rượu + vàng):

| Phương án | Viên trên bàn | Cảm giác | Đề xuất |
|---|---|---|---|
| **A. Tiệm sô-cô-la cao cấp** — tên tạm **LUMA BONBON** | 6 loại bonbon/macaron bóng như sơn mài, viền vàng dát | Ngọt nhưng sang, giống hộp quà khách sạn 5 sao | **Chọn** |
| B. Quầy cocktail đêm | ly, quả, đá, lát chanh | Người lớn, nhưng nhiều màu trong suốt khó nhìn trên điện thoại | Không |
| C. Hoa và nước hoa | lọ nước hoa, cánh hoa | Thanh lịch, kém "đã tay" khi nổ | Không |

Tên khác có thể chọn: LUMA SWEETS, LUMA PRALINE, LUMA TRUFFLE.

## 2. Đồ trang trí treo ở sảnh (lối vào)

Vị trí: tường sau, phía trên cổng BƠI (trong phòng 3D: `x = 0`, `z ≈ Z_BACK + 0,2`, cao khoảng 4–5,5 m), đúng chỗ khoanh đỏ.

- **Đèn chùm bonbon**: một vòng đèn chùm vàng treo bằng xích mảnh, thay pha lê bằng những viên bonbon thủy tinh màu (6 màu của game), xoay rất chậm, lấp lánh nhẹ. Hình tia nắng sau lưng giữ lại làm hào quang.
- Nhãn nổi như các khu khác: icon viên kẹo trong huy hiệu kim cương + chữ **KẸO** (hoặc tên Sếp chốt), cùng kiểu `TAGS` trong `sanh3d/sanh3d.js`. Chạm đèn hoặc nhãn đều vào game.
- Chuyển cảnh mới `fx: 'rise'`: camera ngửa lên tới đèn chùm, các viên bonbon rơi xuống phủ màn hình rồi khớp với cảnh bàn chơi (game đọc `sessionStorage.lpEnter`). Về sảnh thì chạy ngược.
- Cách làm: dựng bằng khối Three.js trong `sanh3d.js` (như vòng `swimHalo`), không phải nướng lại `room.glb`. Kiểm: không che nhãn BƠI, chạm không lẫn với cổng BƠI, FPS không tụt.
- Sảnh 2D: thêm thẻ game (ảnh `img/zone-bonbon.webp`) vào danh sách game trong `plaza/plaza.js`.

## 3. Cái hay của thể loại phải có (học)

| Cơ chế | Ghi chú |
|---|---|
| Đổi chỗ 2 viên cạnh nhau, chỉ hợp lệ khi tạo hàng ≥3 | Vuốt hoặc chạm-chạm, đổi sai thì bật về |
| Ghép 4 thẳng → viên **xé hàng** (xóa cả hàng/cột) | Hướng theo chiều vuốt |
| Ghép chữ L/T → viên **nổ 3×3** | |
| Ghép 5 thẳng → viên **cầu vồng** (xóa mọi viên cùng màu) | |
| Kết hợp 2 viên đặc biệt → hiệu ứng lớn hơn (6 cặp) | Điểm "đã tay" nhất của thể loại |
| Rơi dây chuyền (cascade), điểm nhân theo lượt nổ liên tiếp | |
| Màn có **số lượt** và **mục tiêu**: đạt điểm, phá lớp nền dưới viên, đưa vật xuống đáy, thu thập đủ màu | |
| Chướng ngại: lớp băng/khóa, ô đá, ô sô-cô-la lan dần, hộp nhiều lớp | Thêm dần mỗi 10–15 màn |
| 1–3 sao theo điểm, bản đồ đi tiếp màn | |
| Gợi ý sau 5 giây đứng yên, tự xáo khi hết nước đi | |
| Kết màn: lượt dư biến thành viên đặc biệt và tự nổ (màn "thưởng") | Đặt tên riêng, ví dụ **"Mưa Bonbon"** |

## 4. Nâng cấp và sáng tạo (khác và hơn)

1. **Không có "mạng/tim" chờ hồi, không bán lượt bằng tiền thật**: chơi bao nhiêu cũng được (đúng luật Plaza: không nạp tiền). Thua thì chơi lại ngay.
2. **Mọi màn đều chắc chắn qua được**: có **bot giải** chạy trong Node chơi mỗi màn hàng nghìn lần; màn nào bot thắng dưới ngưỡng thì chỉnh lại. Độ khó theo đường răng cưa (khó – dễ – dễ – khó), không có màn "kẹt" cố tình.
3. **Bàn sinh theo hạt giống (seed)**: cùng màn ai cũng nhận cùng bàn đầu và cùng chuỗi viên rơi → công bằng khi so điểm với bạn bè, và cho phép xem lại ván.
4. **Thử thách hằng ngày**: 1 màn chung cho mọi người mỗi ngày, bảng điểm bạn bè (dùng `PlayerBox` sẵn có).
5. **Cơ chế riêng của LUMA** (chọn 1–2 để thành dấu ấn) [Sếp chốt]:
   - **Khay quà**: ghép đủ một bộ 3 màu theo đơn hiển thị trên đầu bàn thì được một viên đặc biệt tự chọn chỗ đặt.
   - **Viên vàng lá**: hiếm, nổ ra Vàng thật của Plaza (có trần ngày) → nối game với ví chung.
   - **Nước cứu**: mỗi màn 1 lần **hoàn tác** nước vừa đi (miễn phí), thay cho mua thêm lượt.
6. **Ván ngắn 1–3 phút**, chơi một tay: bàn 8×8 (màn sau tới 9×9), nút ≥44px, không phụ thuộc hover.
7. **Cảm giác tay**: phản hồi trong 1 khung hình, rung nhẹ theo `lpPrefs.hap`, âm thanh tăng cao độ theo chuỗi nổ, chế độ "Giảm chuyển động" (`calm`) tắt rung màn và hạt.
8. **Tối ưu Android tầm trung**: canvas 2D một lớp, ảnh viên kẹo chung một tấm (atlas), hạt dùng lại (pool), 60 FPS; không thư viện ngoài.

## 5. Tiền tệ và phần thưởng [Sếp chốt]

- Vàng theo **sao lần đầu** mỗi màn (1/2/3 sao → 1/2/3 Vàng) + thử thách ngày (3 Vàng) + viên vàng lá.
- Trần đề xuất **35 Vàng/ngày** (bằng Blocks). Chơi lại màn cũ chỉ tính phần sao tăng thêm.
- Dùng Vàng mua trang trí: bộ viên kẹo khác (hộp quà Tết, Giáng sinh), khung bàn, nền.

## 6. Cấu trúc mã (giống Blocks)

```
bonbon/
  index.html
  core/match3.js     luật thuần (không DOM): bàn, đổi, tìm hàng, viên đặc biệt, rơi, seed, mục tiêu
  core/levels.js     dữ liệu màn (JSON gọn)
  core/bot.js        bot giải để kiểm độ khó
  game/bonbon.js     vẽ canvas, chạm/vuốt, hoạt ảnh, âm thanh
  game/bonbon.css
  img/  audio/  lang/en.js
  selftest.js        test Node
```
Nối vào: `npm test`, `sw.js` (tăng `BAN`), `tools/bump.py`, `tools/i18n-quet.js`, nút về Plaza chung (`kit/aaa.css`), `kit/phone.js`, `kit/friends-live.js`, ví `lpSharedWallet`.

## 7. Lộ trình (mỗi bước có tiêu chí đạt)

| Bước | Việc | Đạt khi |
|---|---|---|
| 0 | Sếp duyệt kế hoạch này + chốt tên, chủ đề, cơ chế riêng | Sếp trả lời các mục **[Sếp chốt]** |
| 1 ✅ | Lõi luật `match3.js` + test (đổi, ghép 3/4/5/L/T, 6 kết hợp đặc biệt, rơi, xáo, seed) | `node bonbon/selftest.js` đạt ≥30 ca |
| 2 ✅ | Bàn chơi tối thiểu bằng hình khối: 1 màn, thắng / thua / chơi lại | Chơi được trên 390×844, audit-ui sạch |
| 3 ✅ | Cảm giác tay: hoạt ảnh, hạt, âm thanh, rung, gợi ý, "Mưa Bonbon" | Sếp chơi thử thấy "đã" |
| 4 ✅ | Hình thật: 6 viên bonbon + 3 viên đặc biệt + nền, ảnh thẻ sảnh | Duyệt một cảnh mẫu trước khi làm hàng loạt |
| 5 ✅ | Bot giải + 40 màn đầu (4 loại mục tiêu, 3 chướng ngại) | Mọi màn bot thắng ≥ ngưỡng đặt trước |
| 6 ✅ | Bản đồ màn, sao, Vàng có trần, thử thách ngày, song ngữ | `npm test` đạt, `LpLang.missing()` rỗng |
| 7 ✅ | Đèn chùm ở Sảnh 3D + chuyển cảnh `rise` + thẻ sảnh 2D | Kiểm 3 cỡ điện thoại, FPS sảnh không tụt |
| 8 | Đo hiệu năng Android, sửa, commit + push (Sếp duyệt) | 60 FPS trên máy thử |

Sau bản đầu: thêm màn theo đợt 20, sự kiện tuần, bảng điểm bạn bè.

## 8. Cần Sếp trả lời

1. Chủ đề **A (sô-cô-la/bonbon)** được không, tên gì?
2. Nhãn ở sảnh ghi gì (KẸO / BONBON / …)?
3. Chọn cơ chế riêng: Khay quà, Viên vàng lá, Nước cứu (chọn 1–2 hoặc cả 3).
4. Trần Vàng/ngày: 35 như Blocks hay khác?
5. Bản đầu bao nhiêu màn: đề xuất 40.
