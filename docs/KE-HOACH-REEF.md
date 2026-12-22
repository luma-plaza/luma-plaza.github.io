# LUMA REEF: kế hoạch nâng cấp chất lượng theo chiều dọc

Lập 22/12/2026 trên bản `lpz-v313`. **Sếp duyệt cả 5 đề xuất ở mục 8. Đợt 0 đến 7 đã làm xong phần mã; còn chờ đo và nghe trên điện thoại thật.** Thay phần Đợt 6 của `KE-HOACH-AAA.md`.

Phạm vi: làm sâu cái đang có (8 loài, 5 độ hiếm, 3 bể, 6 đồ trang trí, đơn hàng, sách cá). Không thêm loài, bể, món bán hay chế độ mới.

## 1. Kết luận

1. **Nước là phần đẹp nhất, giữ lại.** Phần kéo Reef xuống là con cá: ảnh phẳng, quay đầu thì mỏng như tờ giấy, và nuôi từ bé tới lớn không hề to lên.
2. **Vòng nuôi không có cao trào.** Cá lớn xong không có tiếng, không có hiệu ứng, chỉ hiện nhãn giá. Khoảnh khắc đáng chờ nhất của game nuôi cá đang bị bỏ trống.
3. **Càng lên cấp càng lỗ.** Trần 40 Vàng/ngày tính cả tiền vốn, nên Cá Rồng mua 120 chỉ bán được 62. Đây là việc cần Sếp quyết (mục 8), vì đẹp đến mấy mà nuôi cá xịn bị lỗ thì người chơi cũng bỏ.
4. **Làm một con Cá Koi đạt chất lượng đích trước**, từ lúc thả đến lúc bán, Sếp duyệt trên điện thoại rồi mới nhân ra 8 loài.

## 2. Đã kiểm thế nào

- Đọc hết luật (`aquarium.js`), chuyển động đàn (`shoal.js`), phần vẽ (`scene.js`, `water.js`) và giao diện (`fish.js`).
- Chạy thật bằng Chrome ẩn: 14 màn ở 390×844; bốn thẻ chính ở 360×640 và 412×915. Quay từng khung lúc bơi, ăn, lớn xong, mở hộp.
- Bấm thật để kiểm số Vàng vào ví khi bán và khi giao đơn. Mô phỏng 20.000 ngày cho mỗi loài để tính lời lỗ.
- `fish/selftest.js` đạt 15/15. `audit-ui` chỉ còn báo `.rTop` lệch tâm (có từ trước).
- **Chưa kiểm:** điện thoại thật, nghe bằng tai, tài khoản Google.

| Số đo | Kết quả | Ý nghĩa |
|---|---|---|
| Khung hình trên PC, 8 cá | 54–57 FPS khi hãm CPU 4–6 lần | chưa nói được gì về GPU điện thoại |
| Bể chiếm chiều cao màn | 36% ở 360×640, 47% ở 390×844 | nhân vật chính chưa được nửa màn |
| Ảnh cá | 216×156 điểm | hiện rộng cỡ 106px, máy nét gấp 3 cần khoảng 320 điểm nên bị nhòe |
| Dải bơi | 6 khung | đuôi giật nấc, thân không uốn |
| Cỡ cá con 2% và cá lớn 100% | cùng 106×76 | không thấy cá lớn lên |
| Dữ liệu một lần mở (đã giải nén) | 1,9 MB, 61 tệp | còn chỗ cho ảnh nét hơn |

## 3. Chấm từng phần (thang 10, em chấm bằng mắt)

| Phần | Điểm | Vì sao |
|---|---|---|
| Nước, tia nắng | 8 | khúc xạ, mặt nước, hạt lơ lửng đều thật; chỉ không chiếu lên cá và đồ trang trí |
| Hình vẽ cá | 7 | tranh đẹp, nhưng nhòe trên máy nét cao |
| Chuyển động cá | 4 | quay đầu thành lát mỏng; 8 cá hay dồn một cụm giữa bể; loài nào cũng bơi như nhau |
| Cảm giác nuôi lớn | 2 | cá không to lên, lớn xong im lặng |
| Cho ăn | 3 | mỗi con một lần kéo; chạm vào thức ăn chỉ hiện lời nhắc |
| Mở hộp | 6 | có nhịp hồi hộp; nhưng trứng đè lên dải tỉ lệ, cửa hàng lộ phía sau |
| Ba bể | 3 | cùng một ảnh nền nhuộm ba màu; Hoàng Gia 250 Vàng gần như giống bể miễn phí |
| Trang trí | 5 | xếp được, chạm có phản ứng; đồ như dán lên, không bóng đổ, cá không né |
| Nửa dưới màn Bể | 3 | ba hàng thức ăn và nút, rồi danh sách cá lặp lại thứ đang bơi ngay phía trên |
| Đơn hàng, Sách cá | 4 | đơn hàng trống hơn nửa màn, không biết giao cho ai; sách là bảng ô nhỏ |
| Âm thanh | 4 | một bản nhạc 92 giây lặp lại, tiếng tổng hợp; ăn, bán, lớn xong không có tiếng riêng |

## 4. Lỗi thật tìm thấy

| # | Lỗi | Chỗ |
|---|---|---|
| 1 | **Giao đơn mất cá hiếm.** Đơn cần Koi thường, game lấy con Koi đứng đầu danh sách: đã giao mất Koi cầu vồng ghi giá 304 để nhận 38 Vàng, không hỏi | `fish.js`, thẻ `orders` |
| 2 | **Bán không hỏi.** Một chạm là mất cả cá cầu vồng | `handleSell` |
| 3 | **Cá săn mồi ăn cả cá quý.** Betta đói ăn mất Neon cầu vồng đã lớn, kể cả lúc người chơi không mở game | `tick()` |
| 4 | **Nút Bán ghi sai số nhận.** Ghi +150 mà ví tăng 62; ghi +2.5 mà ví tăng 2 | `sellPrice`, `reefPay` |
| 5 | Thưởng đủ 3 đơn ghi +5 Vàng, luật chỉ trả 3 | `fish.js:368` |
| 6 | Mở game qua nửa đêm thì đơn hàng không đổi sang ngày mới | `ensureOrders` chỉ gọi lúc tải trang |
| 7 | Đơn đòi cá của bể chưa mua: cấp 5 có 79% số ngày dính ít nhất một đơn như vậy | `ensureOrders` |
| 8 | Nút vàng "Thả xuống bể" hiện ngay khi trứng chưa nở | `kit/look.css:22` ép `opacity:1` đè `.rvGo` |
| 9 | Koi pha lê màu xanh lá trong bể, màu hồng ở bảng chi tiết | bộ lọc màu chồng hai lần |
| 10 | Dòng giờ ở "Cá trong bể" bị cắt chân chữ | `fish.css` |
| 11 | Bảng chi tiết và bảng liệt kê: chữ nằm đè lên cá và nhãn giá phía sau, khó đọc | `#fishDetail` |
| 12 | Reef không theo mức đồ họa chung Đẹp/Vừa/Nhẹ | `water.js`, `scene.js` chưa gọi `LumaGfx` |

Thêm một chỗ **lệch thiết kế đã duyệt**: `THIET-KE-HO-CA.md` nói cá dài giờ để thả qua đêm. Thực tế thả sẵn 2 mồi rồi đi ngủ 10 giờ, Cá Đĩa vẫn dừng ở 33%, vì cá chỉ ăn khi màn hình đang mở.

## 5. Các đợt

### Đợt 0: Sửa lỗi, không đụng hình

**Đã làm 22/12/2026.** Kiểm lại: `node fish/selftest.js`, `node tools/xem-reef.js <thư-mục-ảnh> kiem`. Mục 4 còn chờ máy của Sếp. Pha lê thống nhất theo màu đang thấy trong bể; bán cá Ánh bạc không hỏi lại vì gặp thường xuyên.

1. Sửa lỗi 1, 2, 4, 5, 6, 8, 9, 10, 11 và 12. Đơn hàng tự chọn con rẻ nhất hợp lệ; cá hiếm luôn hỏi trước khi bán hoặc giao; nút Bán ghi đúng số sẽ nhận.
2. Lỗi 3, 7 và chuyện thả qua đêm sửa theo ý Sếp ở mục 8.
3. Đưa bộ chụp ảnh, quay khung và mô phỏng Vàng em vừa dùng vào `tools/xem-reef.js`.
4. Đo trên điện thoại Android của Sếp để chốt ngân sách hình.

**Xong khi:** mỗi lỗi có một ca kiểm trong `fish/selftest.js` hoặc `xem-reef.js`; có số FPS điện thoại thật.

### Đợt 1: Một con Koi mẫu (cổng duyệt)

**Xong 22/12/2026.** Sếp cho làm tiếp cả các đợt sau. Xem thử: `fish/index.html?mau=1` (Koi lớn trong 36 giây, bể và ví trong bộ nhớ, mua lần lượt ra đủ năm màu). Bộ vẽ `fish/game/ca3d.js`; tranh và lưới dựng bằng `tools/lam_ca3d.py` từ tranh gốc ở `nguon/reef-ca-goc/` (đủ tám loài, không nằm trong git). Kiểm trọn đời: `node tools/xem-reef.js <thư-mục-ảnh> doi`.

Một con Koi ở chất lượng đích, đi trọn đời: mở hộp, thả xuống, còn bé, đói, ăn, lớn dần, trưởng thành, bán. Kèm bản cầu vồng của nó.

**Xong khi:** Sếp xem trên điện thoại và gật. Chưa gật thì chỉnh ở đây, chưa nhân rộng.

### Đợt 2: Con cá

**Xong 22/12/2026.** Tám loài đều là 3D. Dáng bơi từng loài: bảng `TINH` trong `fish/game/ca3d.js`; tầng nước, đi đàn, giữ khoảng cách: bảng `NET` trong `fish/core/shoal.js`; cỡ trưởng thành: `LON` trong `fish/game/scene.js`. Thêm loài: khai viền thân trong `tools/lam_ca3d.py` rồi chạy lại.

| Việc | Hiện nay | Sau nâng cấp |
|---|---|---|
| Cách vẽ | ảnh phẳng trong thẻ HTML, 6 khung | lưới WebGL có độ phồng dựng từ tranh, vẽ chung một canvas với nước |
| Bơi | đuôi giật nấc | sóng chạy liền từ đầu tới đuôi, vây trễ theo |
| Quay đầu | xoay ảnh, thành lát mỏng | uốn thân quay thật, lúc nào cũng thấy thân dày |
| Độ nét | 216 điểm | ảnh gốc 1.024 điểm, xuất bản dùng 512 |
| Lớn lên | cùng một cỡ | cá con nhỏ, mắt to, màu nhạt; lớn dần theo phần trăm; Neon nhỏ, Koi và Cá Rồng to |
| Độ hiếm | bộ lọc màu | chất liệu riêng: bạc ánh kim, pha lê trong, vàng có vảy bắt sáng, cầu vồng đổi sắc theo góc bơi. Cùng một màu ở mọi màn |
| Ánh sáng | không ăn với nước | gợn nắng chạy trên lưng, càng xa càng tan vào nước |

**Tính nết từng loài:** Neon đi đàn, Betta xòe vây lượn một mình, Koi thong thả sát đáy, Thiên Thần đứng dáng, Cá Rồng tuần gần mặt nước. Đàn dàn ra khắp bể thay vì dồn một cụm.

**Xong khi:** che màu đi vẫn nhận ra 8 loài qua dáng bơi; quay chậm lúc quay đầu không có khung nào mỏng.

### Đợt 3: Chăm cá có cảm xúc

**Xong 22/12/2026.** Chạm mặt nước hoặc nút bát ăn thì rắc đúng loại, đúng số con đói. Cá đã diễn cảnh trưởng thành được nhớ bằng trường `shown`; vắng lâu chỉ diễn tối đa bốn con.

1. **Cho ăn bằng một chạm**: chạm vào mặt nước là rắc thức ăn, game tự chọn đúng loại cá đang đói cần. Vẫn kéo được như cũ.
2. **Cá phản ứng**: chạm kính thì cá lại gần nhìn; rắc mồi thì cả đàn đua tới, đớp, nhả bọt; đói thì lờ đờ sát kính.
3. **Lớn xong là một khoảnh khắc**: ánh sáng dồn vào con cá, nó lượn một vòng khoe vây, có tiếng riêng. Lúc vắng mặt có cá lớn thì mở game thấy lần lượt từng con.
4. **Bán là lời chào**: cá bơi lên mặt nước rồi rời bể, Vàng bay về ví, thay vì biến mất.
5. **Mở hộp** dọn lại: nền nước tối thay cho cửa hàng lộ phía sau, trứng ở giữa màn, nút chỉ hiện khi cá đã lộ.

**Xong khi:** tắt hết chữ vẫn hiểu con nào đói, con nào vừa lớn xong.

### Đợt 4: Ba bể là ba thế giới

**Xong 22/12/2026, trừ một ý:** cá ghé chơi quanh cầu chứ chưa chui qua lòng cầu (đồ trang trí vẫn là ảnh phẳng). Cảnh: `fish/img/be-*.webp` (một tranh có chiều sâu, cộng lớp cỏ mờ sát kính vẽ bằng mã), bảng `BE` và giờ thật `ReefGio` trong `fish/game/water.js`; thử giờ bằng `?gio=21`.

1. **Ba cảnh riêng**, mỗi cảnh có lớp xa, lớp giữa, lớp gần mờ: suối đá rêu nắng sớm (Nước Ngọt), rừng thủy sinh rậm (Thủy Sinh), cung điện chìm dát vàng (Hoàng Gia).
2. **Ánh sáng theo giờ thật**: sáng, chiều vàng, đêm có đèn đá và san hô phát sáng.
3. **Đồ trang trí thuộc về bể**: bóng đổ trên cát, gợn nắng, cá bơi vòng và chui qua cầu; đèn bật thì soi sáng cá quanh nó.
4. Đổi bể là máy quay lướt ngang qua vách kính, không nháy hình.

**Xong khi:** nhìn ảnh không chữ, đoán đúng đang ở bể nào.

### Đợt 5: Giao diện nhường chỗ cho bể

**Xong 22/12/2026.** Bể chiếm 72% ở 390×844 và 65% ở 360×640; `audit-ui` sạch ở cả ba cỡ. Danh sách cá, bán từng con và mở thêm ô nằm ở nút góc phải dưới bể.

1. **Màn Bể**: bể chiếm ít nhất 65% chiều cao ở 390×844 và 55% ở 360×640. Thức ăn còn một hàng ba biểu tượng có số; hết thì chạm để mua. Bỏ danh sách cá lặp ở dưới.
2. **Nhãn trên cá**: bình thường không có gì. Cá đói có dấu nhỏ, cá lớn xong có ánh vàng; giá và giờ chỉ hiện khi chạm.
3. **Chi tiết cá**: con cá thật bơi to giữa màn, chữ trên nền nước tối, đọc được ngay.
4. **Đơn hàng**: mỗi đơn có người đặt, thấy ngay mình đang có con nào hợp.
5. **Sách cá**: mỗi loài một trang, cá đã có thì bơi, chưa có thì là bóng.
6. **Cửa hàng**: nhìn là biết mua được, khóa cấp hay sai bể; bỏ ô dấu chấm vô nghĩa.

**Xong khi:** `audit-ui` sạch cả 3 cỡ; mỗi màn tối đa một nút vàng; biểu tượng nhấn giữ đều ra thông tin.

### Đợt 6: Âm thanh

**Dựng xong 22/12/2026, CHƯA ai nghe bằng tai.** `fish/game/sound.js`, ghép bằng `fish/tools/lam_tieng.py` (tự chọn bản gọn nhất, danh sách `fish/tools/tieng.json`).

1. Tiếng thật theo chất liệu bằng cách làm của Bonbon (`bonbon/tools/lam_tieng.py`): giọt nước, rắc mồi, đớp mồi, vây quẫy, trứng nứt, cá lớn, cá rời bể.
2. Nền nước êm riêng cho từng bể; nhạc có bản ngày và bản đêm, dài hơn 92 giây.
3. Chế độ ngắm: nhạc lùi xuống, nghe tiếng nước.

**Xong khi:** Sếp nghe bằng tai nghe và loa điện thoại.

### Đợt 7: Mượt trên máy thật

**Phần máy tính xong 22/12/2026:** 60 khung/giây khi hãm CPU 6 lần (RTX 3060 Ti, không đại diện cho điện thoại); lúc mở tải khoảng 2,5 MB, bật nhạc thêm khoảng 2,6 MB. **Chưa đo Android, iPhone, nóng máy, hao pin.**

Đo Android và một iPhone ở ba mức đồ họa, để bể chạy 10 phút xem nóng máy và hao pin. Mức Nhẹ bớt gợn nắng trên cá và lớp gần.

**Mục tiêu:** 60 FPS, không dưới 45 ở mức Nhẹ; dữ liệu một lần mở không quá 5 MB; để máy trên bàn 5 phút nhìn vẫn thích.

## 6. Thứ tự

**0 → 1 → (Sếp duyệt) → 2 → 3 → 4 → 5 → 6 → 7.** Mỗi đợt một commit, có ảnh trước/sau cùng góc, quay lui được.

Muốn thấy khác biệt sớm: cho ăn một chạm (Đợt 3 mục 1) và phần dọn màn Bể (Đợt 5 mục 1, 2) không phụ thuộc hình mới, làm được ngay sau Đợt 0.

## 7. Rủi ro

| Rủi ro | Cách giữ |
|---|---|
| Cá phồng từ tranh vẫn trông giả khi quay | thử ngay ở con Koi mẫu; không đạt thì dùng mô hình Blender của kế hoạch Swim |
| Đẹp trên PC, giật trên điện thoại | đo máy thật ở Đợt 0 và ở con mẫu |
| Mất cá hoặc Vàng của người đang chơi | giữ nguyên khóa `lpFishState`, chỉ thêm trường mới; kiểm bằng bản lưu cũ |
| Swim, Sảnh và thẻ game đang dùng chung ảnh cá | giữ tên tệp cũ, xuất lại từ tranh mới |
| Nhiều phiên cùng sửa | `fish.css`, `fish/index.html`, `kit/look.css` đang có thay đổi chưa commit của phiên khác; chốt xong mới bắt đầu |

## 8. Cần Sếp quyết

**1. Trần 40 Vàng/ngày tính thế nào?** Lời trung bình một ngày, đã tính độ hiếm và thức ăn:

| Nuôi trong ngày | Hiện nay | Em đề xuất |
|---|---|---|
| 8 Cá Vàng | +12 | +16 |
| 4 Thiên Thần | −12 | +27 |
| 2 Koi | −10 | +27 |
| 1 Cá Đĩa | −5 | +24 |
| 1 Cá Rồng | −51 | +40 |
| 8 Cá Rồng (vốn 973) | −629 | +139 |

Em đề xuất: luôn trả lại đủ tiền giống, trần 40 chỉ tính trên phần lời, phần vượt vẫn nhận 20%. Reef sẽ phát ra nhiều Vàng hơn hiện nay, nhưng người nuôi cá xịn không còn bị lỗ.

**2. Cá săn mồi:** em đề xuất chỉ ăn cá mồi thường còn bé, không bao giờ đụng cá đã lớn hoặc cá hiếm.

**3. Thả qua đêm:** em đề xuất mồi thả sẵn được cá ăn cả khi tắt máy, đúng thiết kế đã duyệt.

**4. Đơn hàng:** em đề xuất chỉ ra đơn cho cá nuôi được ở bể đang có.

**5. Tranh mới:** 8 cá nét cao và 3 cảnh bể, em viết phiếu cho Codex vẽ như trước. Độ hiếm do máy tô chất liệu nên không cần vẽ thêm 16 con.

## Sau Đợt 7 (22/12/2026, theo góp ý của Sếp): cho ăn và mở cá

Trạng thái: lên web 22/12 cùng `lpz-v325`. Chưa thử trên điện thoại thật.

- **Mồi chìm chậm**: tảo 12 giây, trùn 10, tép 8,5 (trước đây đều 4 giây), mỗi loại một dáng rơi (`CHIM`, `CHAO` ở `fish/game/scene.js`).
- **Ăn**: cá chọn một bên, khựng lại ngắm, lao tới, đớp ba miếng (`chew`), hiện hai chấm no, lượn mừng. Hướng mặt khi ăn do `target.face` trong `fish/core/shoal.js` giữ.
- **Cá đói** hiện đúng món nó ăn; nút trên mặt nước ghi từng món và số con; chạm con đói là rắc riêng cho nó.
- **Mua và mở cá** viết lại: nằm trong `#stage`, một cột; chỉ nút THẢ XUỐNG BỂ mới thả. Lỗi cũ: `kit/look.css` ép nút vàng `position:relative` nên nút đè chữ, và hẹn giờ 2,4 giây tự đóng.
- **Kiểm**: `node tools/xem-reef.js <ảnh> an` và `mohop 360|390|390b|412` (chạy song song được).
