# LUMA SWIM: kế hoạch nâng cấp chất lượng theo chiều dọc (bản 2)

Lập 22/12/2026 trên bản `lpz-v313`. Sếp duyệt 22/12, sau đó dặn làm liền mạch các đợt, xong hết SWIM mới đẩy lên web. Thay phần Đợt 2 của `KE-HOACH-AAA.md`; bản cũ `KE-HOACH-SWIM.md` đã làm gần hết (âm thanh, sát nút, hướng dẫn, vật phẩm, thử thách ngày).

Phạm vi: làm sâu cái đang có. Không thêm vùng, loài cá, chế độ, món bán. Không đổi mốc Vàng và trần 35/ngày.

## 1. Kết luận

1. **Luật chơi dùng được, phần nhìn và cảm giác thì phải dựng lại.** Lõi có 36 ca kiểm đạt, luôn có đường thoát. Nhưng cá, chướng ngại, khúc cua, cú va và cái chết đều đang ở mức bản thử.
2. **Thứ kéo xuống nhiều nhất là con cá.** Người chơi nhìn lưng nó suốt ván, mà nó là quả trứng bọc ảnh chụp ngang, đuôi mỏng như tờ giấy.
3. **Làm một đoạn mẫu 300 m đạt chất lượng đích trước**, Sếp duyệt trên điện thoại rồi mới nhân ra cả game.

## 2. Đã kiểm thế nào

- Đọc hết lõi luật, phần vẽ, âm thanh, script dựng mô hình.
- Chạy thật bằng Chrome ẩn ở 390×844: 8 cảnh trong ván, màn chờ, tạm dừng, hết ván, tập luyện. Thêm màn chờ và lúc chơi ở 360×640, 412×915. `audit-ui` sạch ở 6 màn đã chạy.
- Quay từng khung hình: nhảy, đổi làn, va đá, chết, tới khúc cua.
- Cho 1.200 ván máy tự chơi (3 mức tay nghề, 400 ván mỗi mức) để xem đường cong độ khó. Đây là người chơi giả, chỉ dùng để so sánh trước/sau.
- **Chưa kiểm:** điện thoại thật, nghe bằng tai, vuốt bằng ngón tay thật.

| Số đo | Kết quả | Ý nghĩa |
|---|---|---|
| Khung hình trên PC | 60 FPS, kể cả khi hãm CPU 4 lần | chưa nói được gì về GPU điện thoại |
| Lệnh vẽ | 64–99 | đã sát ngân sách 100, thêm hình phải gộp lại |
| Khối hình giữ trong cảnh sau 4.000 m | 73 tăng lên 270 | có rò bộ nhớ, bơi càng xa càng nặng |
| Khoảng cách giữa hai hàng | 1,43 giây lúc đầu, 0,47 giây từ khoảng 1.900 m | sau đó không đổi nữa |
| Ván giữa của máy giả mới / vừa / giỏi | 1.411 / 2.445 / 4.441 m | người giỏi bơi hơn nửa ván trong đoạn không có gì mới |

## 3. Chấm từng phần (thang 10, em chấm bằng mắt)

| Phần | Điểm | Vì sao |
|---|---|---|
| Cá người chơi | 3 | thân hình trứng, đuôi một màu, vây là miếng phẳng; bơi chỉ là lắc đuôi, thân không uốn theo hướng rẽ |
| Chướng ngại | 3 | san hô như quân cờ, đá là khối xám, cá mập là quả cầu có gai |
| Khúc cua | 2 | bức tường xanh phẳng viền vàng; mặt đường hai hướng chồng lên nhau, lộ mảng nâu cắt ngang |
| Vùng hang / hải lưu | 3 | chỉ khác màu nước và vài vòng tròn phẳng; vòng to cắt ngang bảng số |
| Mặt cát, nước | 6 | nền tốt nhất hiện có; vạch làn trắng cháy sáng, đường chân trời là một vạch cứng |
| Cú va và cái chết | 2 | cá đi xuyên qua đá, tốc độ không đổi; chết thì cá biến mất rồi hiện bảng |
| Điều khiển | 5 | nhạy, nhưng đang nhảy không lặn được, mỗi lần chạm chỉ ra một lệnh |
| Nhịp độ khó | 5 | 1.900 m đầu ổn, sau đó phẳng |
| Âm thanh | 5 | hiệu ứng tổng hợp bằng máy; một bản nhạc cho mọi tình huống |
| Màn chờ | 5 | tên game lặp hai lần; tranh cá xanh không phải con đang chọn, cá thật bị che tối phía sau |

## 4. Lỗi thật tìm thấy

| # | Lỗi | Chỗ |
|---|---|---|
| 1 | **Kỹ năng ghi sai.** Cá Betta ghi "đổi làn nhanh" nhưng mất 0,13 giây, chậm hơn cá thường (0,12); bản cầu vồng còn chậm hơn nữa (0,142). Cá Đĩa ghi nhanh nhưng bằng cá thường | `PERKS` trong `swim/core/swim.js` |
| 2 | Ngã rẽ hứa "Hang: nhiều ngọc trai", thực tế 18,1 viên/100 m so với 17,4 ở rạn: gần như bằng nhau | `gen()` không xét vùng |
| 3 | Rò bộ nhớ: khúc cua đã qua chỉ bị ẩn, cầu gỡ ra nhưng không giải phóng | `tProps`, `deckProps` |
| 4 | Chết vì cá mập thì màn hết ván hiện "—", không có mẹo | `DEATH_TIP` |
| 5 | Mặt đường chồng nhau ở góc cua | vòng `roadTiles` |
| 6 | Biển tên vùng hiện đè lên mũi tên khúc cua | `showZoneBanner` |
| 7 | Dòng gợi ý rớt chữ "lặn" xuống hàng; chữ ở Tập luyện đè lên vạch trang trí | `#hint`, `showPractice` |
| 8 | Còn mã cửa hàng đã bỏ từ 21/12, cá tạm, cánh hoa văn cũ không dùng | `swim/game/swim.js` |

## 5. Các đợt

### Đợt 0: Sửa lỗi và dọn nền

1. Sửa 8 lỗi ở mục 4 (lỗi 5 chỉ vá tạm, Đợt 3 thay hẳn).
2. Tách `swim/game/swim.js` (1.588 dòng) thành thế giới, cá, hiệu ứng, giao diện, điều khiển. Không đổi hành vi.
3. Đưa bộ chụp ảnh, quay khung hình và máy tự chơi em vừa dùng vào `tools/xem-swim.js` để so trước/sau ở mọi đợt.
4. Đo trên điện thoại Android của Sếp để chốt ngân sách hình.

**Xong khi:** số khối hình đứng yên sau 4.000 m, `npm test` đạt, có số FPS điện thoại thật.

**Tiến độ (22/12/2026, `lpz-v316`):** việc 1, 2, 3 xong. Việc 4 chưa làm: chưa có số FPS trên điện thoại thật.

- Khối hình trong bộ nhớ đứng ở khoảng 95–100 khi bơi tới 4.800 m (vật trong cảnh: bản cũ tăng 108 → 353, bản mới giữ quanh 140–150).
- Ngọc: hang 24,2 viên/100 m, hải lưu 12,2, rạn 15,2; tổng một ván 2.500 m là 418 (cũ 425). Thử thách ngày dùng luật ngọc mới từ 24/12/2026.
- `swim/game/` có 9 tệp, sơ đồ ở đầu `swim.js`. Biến nhiều tệp cùng ghi nằm trong `S`. Số `?v=` từng tệp nằm ở importmap của `swim/index.html`, `tools/bump.py` tăng được.
- So trước/sau: `node tools/xem-swim.js <thư-mục-ảnh> [--cu=<swim cũ>] [menu canh phim nhip may]`.

### Đợt 1: Đoạn mẫu 300 m (cổng duyệt)

Rạn san hô, có một san hô, một lưới, một đá, một khúc cua, một cú va, cùng Cá Bảy Màu mới. Mọi thứ ở chất lượng đích.

**Xong khi:** Sếp chơi trên điện thoại và gật. Chưa gật thì chỉnh ở đây, chưa nhân rộng.

**Tiến độ (22/12/2026):** Sếp dặn làm liền mạch, nên đoạn mẫu nhập vào Đợt 2 và 3, bỏ cổng duyệt.

### Đợt 2: Con cá

| Việc | Hiện nay | Sau nâng cấp |
|---|---|---|
| Hình | trứng bọc ảnh, dùng chung một khuôn cho mọi loài | 8 loài dựng riêng bằng Blender, thiết kế để đẹp **khi nhìn từ sau lưng**: đuôi, vây lưng, hoa văn lưng |
| Vây, đuôi | miếng màu phẳng | màng mỏng có tia vây, ánh sáng xuyên qua, mép bay trễ |
| Bơi | lắc đuôi | sóng chạy dọc thân; rẽ thì đầu đi trước, đuôi theo sau; tăng tốc thì khép vây |
| Biến dị | nhuộm màu | bạc, pha lê, vàng, cầu vồng có chất liệu và ánh riêng |
| Trạng thái | không có | nhảy, lặn, giật mình, choáng, kiệt sức |

**Xong khi:** đặt 8 con cạnh nhau, nhìn từ sau vẫn nhận ra từng loài.

**Tiến độ (22/12/2026):** xong ở máy. Khác kế hoạch: cá dựng bằng mã (`swim/game/ca-loai.js`), không phải Blender, vì thân và đuôi phải uốn theo từng cử động; đổi hình chỉ cần sửa bảng số của loài. Cá màn chờ và cá lúc bơi là cùng một mô hình. Xem cả 8: `node tools/xem-swim.js <thư-mục-ảnh> ca`.

### Đợt 3: Thế giới

1. **Một lớp nước chung cho mọi vật**: càng xa càng tan vào xanh, gợn nắng chạy trên cả cá, đá và san hô, viền sáng tách vật khỏi nền.
2. **Đường cong nhẹ xuống phía xa**: che chân trời cứng và chỗ vật hiện ra đột ngột.
3. **Ba vùng khác hẳn nhau**: rạn nắng ấm; hang tối có san hô tự phát sáng; hải lưu có dòng nước cuốn và rong rạp theo chiều chảy. Mỗi vùng 4 mẫu đoạn nướng sáng trong Blender, thêm một cảnh mốc để nhớ.
4. **Khúc cua dựng riêng**: vách đá san hô thật, dòng nước uốn theo hướng rẽ thay tường và mũi tên.
5. **Làn bơi**: dòng hải lưu sáng dịu thay vạch trắng.
6. **Chướng ngại đọc được trong nháy mắt**: vật nhảy qua thì thấp và ấm; vật lặn qua thì treo từ trên; vật phải tránh thì tối, chắn kín. Sứa và cá mập có chuyển động sống.
7. Cầu tầng 2 thành sống lưng san hô và kính nước, thay khối hộp.

**Xong khi:** che bảng số vẫn đoán đúng đang ở vùng nào; không quá 100 lệnh vẽ ở mức Đẹp, 70 ở mức Nhẹ.

**Tiến độ (22/12/2026):** xong ở máy. Đo được 29–55 lệnh vẽ ở mức Đẹp, 34–47 ở mức Nhẹ, 115–220 nghìn tam giác.

- 21 món nướng sáng trong `swim/models/the-gioi.glb`, dựng bằng `tools/blender/build_swim2.py` rồi nén bằng `python swim/tools/nen_glb.py` (2.921 → 2.114 KB).
- Mỗi vùng 2 mẫu đoạn và 1 cổng mốc. Rạn và hang xoay 180° thành 4 kiểu bờ như kế hoạch; hải lưu chỉ có 2 vì rong phải rạp theo chiều chảy.

### Đợt 4: Cảm giác chơi

1. **Nối lệnh**: đang nhảy vuốt xuống thì lao xuống lặn ngay, và ngược lại; giữ tay vuốt liên tiếp được; đổi làn giữa chừng giữ đà.
2. **Va có trọng lượng**: khựng, cá văng ngược, vật vỡ hoặc rung, tốc độ tụt rồi hồi trong khoảng nửa giây.
3. **Cái chết thành một cảnh**: chậm lại, cá xoay chìm, bọt khí, ánh sáng thu về rồi mới hiện kết quả.
4. **Camera**: trễ mềm, nghiêng vào cua, hạ thấp khi lặn, lùi ra khi tăng tốc.
5. **Tốc độ nhìn thấy được**: bọt xé hai bên, hạt lướt qua, vệt nước ở đuôi.
6. **Nhịp căng và thở**: sau 1.900 m xen cụm khó, đoạn nghỉ nhiều ngọc và màn dồn dập (cá mập đuổi, hành lang sứa) từ vật đã có. Tốc độ trần giữ 26 m/giây.
7. Kỹ năng từng loài đủ khác để cảm nhận được, chênh lệch vẫn nhỏ.

**Xong khi:** máy tự chơi cho thấy khoảng cách mới/giỏi không giãn thêm, số Vàng trung bình mỗi ván lệch không quá 10%; mọi hàng vẫn có đường thoát.

**Tiến độ (22/12/2026):** việc 1–6 xong ở máy. Việc 7 giữ nguyên số kỹ năng đã sửa ở Đợt 0.

- Máy tự chơi, quãng đường giữa của người mới/vừa/giỏi: 1.412 / 2.433 / 3.771 m (cũ 1.438 / 2.387 / 4.379). Vàng trung bình 5,1 / 6,8 / 7,5 (cũ 5,4 / 6,9 / 7,7), lệch nhiều nhất 6%.
- Thử thách ngày dùng nhịp mới từ 24/12/2026; ngày trước đó giữ đường cũ.

### Đợt 5: Âm thanh

1. Tiếng thật theo chất liệu thay tiếng tổng hợp, dùng lại cách làm của Bonbon (`bonbon/tools/lam_tieng.py`): nước, vây, ngọc, đá, lưới, san hô.
2. Nhạc ba lớp: nền, nhịp, cao trào; thêm lớp khi nhanh, rút lớp khi còn 1 tim.
3. Mỗi vùng một không gian vang; lặn hoặc va thì tiếng đục lại.

**Xong khi:** Sếp nghe thử bằng tai nghe và loa điện thoại.

**Tiến độ (22/12/2026):** xong phần làm, chờ Sếp nghe. 14 loại tiếng (`swim/audio/tieng.m4a`, 302 KB, làm bằng `swim/tools/lam_tieng.py`), nhạc cũ tách ba lớp (`swim/tools/lam_nhac.py`). Đã đo bằng máy là mọi tiếng có âm và lớp nhạc đổi đúng (`node tools/xem-swim.js <thư-mục-ảnh> tieng`), nhưng chưa ai nghe bằng tai.

### Đợt 6: Màn chờ, bảng số, kết quả

1. **Màn chờ**: con cá đang chọn bơi thật giữa cảnh sáng; vuốt ngang đổi cá. Bỏ tranh tĩnh và tên lặp.
2. **Bắt đầu**: cá lao từ màn chờ vào đường bơi, không cắt cảnh.
3. **Lúc chơi**: chỉ còn tim, số mét, ngọc, nút dừng. Mục tiêu và mốc Vàng chỉ hiện khi vừa thay đổi.
4. **Kết quả**: số mét chạy lên, kỷ lục có nghi thức `LumaReward`, chỉ rõ chỗ chết trên thanh quãng đường.

**Xong khi:** `audit-ui` sạch ở cả 3 cỡ máy, mỗi màn tối đa một nút vàng.

**Tiến độ (22/12/2026):** xong ở máy. `audit-ui` sạch ở 360×640, 390×844, 412×915; đếm nút vàng và nút Back đạt. Ảnh kiểm: `node tools/xem-swim.js <thư-mục-ảnh> menu doi`.

### Đợt 7: Mượt trên máy thật

Đo lại Android và một iPhone ở ba mức đồ họa, bơi liên tục 10 phút xem nóng máy và bộ nhớ; nén ảnh và mô hình.

**Mục tiêu:** 60 FPS, không dưới 45 ở mức Nhẹ; phần tải của Swim không quá 6 MB.

**Tiến độ (22/12/2026):** phần làm trên máy tính xong, phần đo điện thoại chưa làm (cần máy của Sếp, mở `swim/index.html?fps=1`).

- Phần tải của Swim khoảng 4,3 MB.
- Trên máy tính RTX 3060 Ti: 59 FPS, hãm CPU 4 lần vẫn 59 FPS. Số này không thay cho điện thoại thật.
- Bơi 4.800 m, khối hình trong bộ nhớ đứng quanh 55–65. Chưa thử bơi liên tục 10 phút.

## 6. Thứ tự

**0 → 1 → (Sếp duyệt) → 2 → 3 → 4 → 5 → 6 → 7.** Mỗi đợt một commit, có ảnh trước/sau cùng góc, quay lui được.

Nếu Sếp muốn thấy khác biệt sớm nhất: phần nối lệnh, cú va và cái chết của Đợt 4 không phụ thuộc hình mới, có thể đẩy lên ngay sau Đợt 0.

## 7. Rủi ro

| Rủi ro | Cách giữ |
|---|---|
| Đẹp trên PC, giật trên điện thoại | đo máy thật ở Đợt 0 và ở đoạn mẫu, trước khi dựng hàng loạt |
| Cá dựng bằng script Blender không đủ mềm mại | thử với một con ở đoạn mẫu; không đạt thì đổi sang mô hình có sẵn giấy phép rõ ràng, có ghi nguồn |
| Đổi nhịp chơi làm lệch Vàng | so bằng máy tự chơi trước/sau, giữ nguyên mốc và trần |
| Thử thách ngày đổi đường giữa ngày | đổi bộ sinh đường từ 0 giờ hôm sau |
| Nhiều phiên cùng sửa | hiện có 18 tệp chưa commit của việc khác, gồm `swim.css`; phải chốt xong mới bắt đầu |

## 8. Cần Sếp quyết

1. **Phong cách**: em đề xuất **cách điệu sang** (hình gọn, chất liệu và ánh sáng đẹp, cùng nhà với tranh ở thẻ game). Tả thực hoàn toàn nặng máy và dễ lộ chỗ giả.
2. **Ngọc ở hang**: em đề xuất hang nhiều ngọc hơn thật và bớt ở nơi khác, giữ nguyên tổng ngọc mỗi ván. Cách kia là bỏ lời hứa.
3. **Kỹ năng Betta và Cá Đĩa**: em đề xuất sửa số cho đúng lời ghi (0,105 và 0,10 giây).
4. **Máy đo**: Sếp dùng điện thoại Android nào?
