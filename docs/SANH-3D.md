# Sảnh LUMA PLAZA dạng cảnh 3D — thiết kế (đề xuất, chờ Sếp chốt)

Ngày 21/12/2026. Yêu cầu của Sếp: sảnh Plaza là một căn phòng 3D, có bàn Poker; bấm vào thì camera lao đến, ngửa lên rồi vào Poker; các mode khác làm tương tự.

## 1. Chọn công nghệ

| Phương án | Hiệu ứng "lao đến" | Chất lượng hình | Nặng | Công sức | Kết luận |
|---|---|---|---|---|---|
| A. 3D thời gian thực thuần (đèn động) | Thật, bay tự do | Trung bình, nóng máy | Nặng GPU | Vừa | Không chọn |
| **B. 3D thời gian thực + ánh sáng nướng sẵn (Blender → GLB, Three.js)** | **Thật, bay theo đường cong** | **Cao (đổ bóng, phản chiếu đã nướng vào ảnh)** | **Nhẹ: giống vẽ ảnh dán lên khối** | **Lớn nhất, nhưng làm được bằng Blender trên máy này** | **Chọn** |
| C. Ảnh panorama + điểm chạm, giả zoom | Giả (phóng to + mờ + chuyển ảnh) | Rất cao nếu ảnh đẹp | Rất nhẹ | Nhỏ | Dự phòng nếu B quá nặng |
| D. CSS 3D (khối HTML) | Hạn chế, không có mô hình thật | Thấp | Nhẹ | Nhỏ | Loại |

**Chọn B.** Căn phòng dựng trong Blender (Python chạy không giao diện), nướng ánh sáng và bóng đổ vào vài tấm ảnh, xuất file GLB. Trình duyệt chỉ dựng khối đã có sẵn ánh sáng nên chạy mượt cả trên máy tầm trung.
Phong cách: **low-poly sang trọng** (đúng quy ước LUMALab cho game Low Poly), bảng màu đỏ rượu + vàng + lục nhung bàn bài, đồng bộ nút vàng 16+ hiện có.

Thư viện: **Three.js** (đã có bản trên máy ở `games\LUC-LINH\node_modules\three`). Dùng bản rút gọn chép vào `vendor/` của repo, cache offline cùng PWA. Quy ước dự án là "web thuần, không framework": Three.js là thư viện dựng hình chứ không phải framework giao diện, nhưng **cần Sếp đồng ý** (xem mục 8).

## 2. Căn phòng (nhìn từ trên xuống)

Phòng tròn (rotunda), camera đứng giữa, xoay quanh bằng vuốt ngang. Màn dọc nên mỗi lần chỉ thấy một khu, đúng kiểu điện thoại một tay.

```
                 Trần vòm + đèn chùm (ánh sáng đổ xuống bàn Poker)
        Điểm danh (bảng lịch vàng)         Kho Vàng (két sắt)
                      \                      /
   Bạn bè (sofa)  ---   [  BÀN POKER  ]   ---  Reef (bể cá trụ tròn)
                      /      (khu chính)      \
        Game bơi dưới nước (cổng xoáy nước)   Blocks (máy arcade)
```

- **Bàn Poker** ở chính diện lúc vào phòng, to nhất, có đèn chùm rọi xuống.
- **Reef**: bể cá trụ kính, cá bơi thật bên trong (dùng lại ảnh cá hiện có).
- **Blocks**: máy arcade, màn hình hiện cảnh chờ của game.
- **Game bơi vô tận dưới nước** (thay ô Đấu trường, Sếp chốt ý tưởng 21/12: kiểu Temple Run, bối cảnh dưới nước, nhân vật là con cá; tên chưa đặt): một cổng xoáy nước hoặc khung vòm đá có nước xoáy bên trong, nhãn "Sắp mở" cho đến khi game xong.
- **Kho Vàng / Điểm danh / Bạn bè**: vật thể trong phòng, bấm mở đúng màn hiện có. Thanh 5 mục dưới đáy vẫn giữ, nên không phải học lại.

## 3. Điều khiển (điện thoại một tay)

- Vuốt ngang: xoay phòng, có quán tính và hít về khu gần nhất.
- **Chạm nhanh** vào vật thể: chọn. Kéo quá 10px rồi nhả thì không tính là chạm (đúng quy tắc Sếp vừa chốt).
- Nhãn nổi bằng HTML phía trên mỗi khu: tên, "ĐANG MỞ/SẮP MỞ", chip Vàng kiếm được. Chạm nhãn cũng vào được, nút chạm ≥44px.
- Có danh sách nút ẩn cho trình đọc màn hình, và bàn phím mũi tên khi dùng trên PC.

## 4. Chuyển cảnh "lao vào game" (1,3–1,8 giây mỗi lần)

Camera chạy theo đường cong Catmull-Rom, độ ra vào ease-in-out, góc nhìn (FOV) hẹp dần để cảm giác lao tới.

| Game | Chuyển cảnh |
|---|---|
| **Poker** | Lao thẳng tới bàn, hạ xuống ngang mặt bài, **ngửa lên** nhìn đèn chùm, chùm sáng vàng tràn màn hình rồi hòa vào cảnh Poker (Poker mở bằng ánh sáng giảm dần). |
| **Reef** | Tiến sát kính, chạm mặt kính thì màn chuyển xanh nước, bọt khí bay lên, vào Reef. |
| **Blocks** | Phóng vào màn hình arcade đến khi màn hình phủ kín, khớp liền với màn chờ Blocks. |
| **Game bơi dưới nước** (sau này) | Camera lao xuống xoáy nước, màn chuyển xanh, vào đường chạy. Khác Poker: lao **xuống** thay vì ngửa lên. |

Khớp hai chiều: mỗi game là một trang HTML riêng, nên trước khi chuyển trang Plaza ghi `sessionStorage.lpEnter = 'poker'`. Game đọc cờ này để chạy nửa sau của hiệu ứng (ánh sáng giảm dần). Khi về sảnh, Plaza đọc cờ `lpExit` và chạy ngược: camera lùi ra khỏi chính khu vừa chơi.

Giảm chuyển động (`prefers-reduced-motion` hoặc cài đặt "Giảm chuyển động" của Plaza): bỏ bay, chỉ mờ chuyển.

## 4b. Game bơi vô tận dưới nước (ghi nhận ý tưởng, chưa thiết kế riêng)

Thay ô Đấu trường hiện tại (`zone-arena.webp`, trạng thái "Sắp mở" trong `core/plaza.js`). Mới ở mức ý tưởng của Sếp: bơi vô tận kiểu Temple Run, dưới nước, nhân vật là con cá. Trang thiết kế riêng đã có: docs/LUMA-SWIM.md (chờ Sếp duyệt). Cần một trang thiết kế riêng trước khi làm (vòng chơi, điều khiển vuốt trái/phải/lên/xuống, chướng ngại, cách kiếm Vàng với trần ngày, dùng lại cá Reef làm nhân vật?). Khi làm, game này chọn công nghệ riêng (3D nhẹ hoặc 2.5D) và dùng cùng cơ chế vào/ra từ sảnh. Hiện chưa đổi tên hay sửa mã ô Đấu trường.

## 5. Ngân sách hiệu năng (đo trên máy thật trước khi chốt)

| Mục | Giới hạn |
|---|---|
| Số tam giác cả phòng | ≤ 120.000 |
| Số lệnh vẽ (draw call) | ≤ 80 |
| Ảnh nướng ánh sáng + ảnh vật liệu | tổng ≤ 6 MB (WebP/KTX2), mỗi ảnh ≤ 2048px |
| File GLB | ≤ 3 MB (nén meshopt) |
| Bộ nhớ GPU | ≤ 150 MB (giới hạn của iPhone cũ) |
| Độ phân giải vẽ | tự co giãn 1,0–1,5× theo thời gian khung hình, trần 2× |
| Khung hình | 60 khi bay, **hạ còn 30 khi đứng yên** (đỡ pin, đỡ nóng) |
| Tải lần đầu | ~7 MB, lần sau lấy từ cache. Hiện logo + thanh tải, màn 2D cũ hiện sẵn cho tới khi 3D sẵn sàng |

## 6. Dự phòng (bắt buộc)

Giữ nguyên sảnh 2D. **Từ 24/12: mở app vào Phố, khách sạn trên phố mới là Sảnh 3D.** Luật cũ 23/12: mở game luôn vào Sảnh 3D, kể cả khi máy bật tiết kiệm dữ liệu. Ở 2D khi: người chơi tự chọn trong Cài đặt, mục đồ họa (nhớ ở `localStorage.lpSanh2d`), hoặc máy không có WebGL2; 3D tải kẹt thì tạm sang 2D, lần sau vẫn thử lại 3D. Sảnh 3D không đặt nút sang 2D ở ngoài; Sảnh 2D giữ nút 3D. Không xóa mã 2D.

## 7. Cách làm (4 mốc, mỗi mốc chạy được và xem được)

| Mốc | Làm gì | Kết quả Sếp thấy |
|---|---|---|
| **S0 — Bản thử** | Phòng dựng bằng khối trắng trong Three.js, vuốt xoay, bay vào bàn Poker, ngửa lên, vào Poker. Đo khung hình. | Cảm giác chuyển động đúng ý chưa; sai thì sửa sớm, chưa tốn công vẽ. |
| **S1 — Phòng thật** | Blender dựng phòng low-poly, nướng ánh sáng, xuất GLB. Codex vẽ ảnh vải nhung, sàn đá, tranh tường. | Căn phòng sang trọng thật. |
| **S2 — Các khu + chuyển cảnh** | Bể cá có cá bơi, máy arcade, két, bảng lịch; chuyển cảnh riêng từng game, hai chiều vào/ra. | Đủ các mode, vào ra liền mạch. |
| **S3 — Hoàn thiện** | Dự phòng 2D, tự co độ phân giải, kiểm hiệu năng ở 360×640 / 390×844 / 412×915, chạy `tools/audit-ui.js`, cập nhật tài liệu. | Bản dùng được. |

Rủi ro chính:
1. **Công việc tạo hình (S1) là phần tốn nhất.** Em dựng phòng bằng mã Blender nên đường nét đơn giản, ít chi tiết cầu kỳ; nếu cần đẹp hơn thì mua/tải gói asset low-poly có giấy phép rõ (kiểm danh mục `LUMA-LowPoly/Docs/Catalog.md` trước).
2. **Nóng máy, hao pin** trên máy yếu: xử lý bằng trần 30 khung khi đứng yên và tự hạ độ phân giải.
3. **Em chưa thể thử trên điện thoại thật.** Trình duyệt thử của em chỉ giả lập; Sếp cần mở bản thử trên máy mình để đo cảm giác và độ nóng.
4. **Cảm giác "lao vào Poker rồi mở trang mới"** có thể giật vì phải tải trang. Cách giảm: nạp sẵn trang Poker trong lúc bay (`<link rel="prefetch">`), và trang Poker mở ngay bằng ánh sáng giảm dần che chỗ tải.

## 7b. Tiến độ

**S0 đã làm xong (21/12)**: xem `sanh3d/` và mục SẢNH 3D trong `TRANG-THAI.md`. Mở thử: `python -m http.server 18743 --bind 127.0.0.1` rồi vào `/sanh3d/index.html`.

## 7d. Giữa sảnh là Phố LUMA thu nhỏ (24/12, tách LUMA CARD khỏi World)

Bàn bài, chip, đèn chùm trên bàn và số Chip trên thanh đầu đã bỏ. Trạm giữa `pho` (`STATIONS[0]`) mở `../pho/index.html`, camera hạ xuống đầu đại lộ (`fx: 'town'`); `?from=poker` cũ thì vào sảnh bình thường.
- Bố trí nhà, đèn đường, cây: bảng `PHO` và `DUNG.pho` trong `sanh3d/do-vat.js` (gộp theo vật liệu, không thêm lượt vẽ). `phong.js` dựng mặt đường vẽ sẵn, cửa sổ (`InstancedMesh`), vòng nước quanh bệ. Sửa bố cục chỉ cần sửa bảng `PHO`.
- Vòng quay đổi thành vòng quà (hộp quà và ngôi sao), chức năng như cũ.
- `room.glb` còn khối bàn cũ tên `poker`; `sanh3d.js` bỏ nó lúc nạp. Lần sau nướng lại phòng thì bỏ khỏi `tools/blender/build_room.py`.
- Đo ở 390×844 (bản cũ → mới): 91 → 88 lệnh vẽ, 227,3k → 215,8k tam giác.

Các mục phía trên nói về bàn Poker là lịch sử thiết kế.

## 8. Cần Sếp chốt

1. Đồng ý đưa **Three.js** vào repo (thư viện dựng hình, vài trăm KB nén)?
2. Phong cách: **low-poly sang trọng** (nhẹ, hợp bộ LUMALab) hay **thực tế hơn** (đẹp hơn nhưng nặng và tốn công)?
3. Giữ sảnh 2D làm "Chế độ nhẹ" (em khuyên giữ)?
4. Game bơi dưới nước: đồng ý để làm trang thiết kế riêng sau khi xong S0?
5. Bắt đầu bằng **S0** để thử cảm giác trước khi vẽ phòng thật?


## 7c. Đổi hướng (21/12, Sếp chốt): MỘT CĂN PHÒNG CỐ ĐỊNH, KHÔNG XOAY

Bỏ kiểu rotunda vuốt xoay. Nay là **một phòng nhìn từ cửa**, camera đứng yên, thấy đủ 7 khu cùng lúc: bàn Poker giữa phòng, hồ cá Reef (trái sau), máy Blocks (phải sau), cổng xoáy Cá chạy + bảng Điểm danh ở tường cuối, sofa Bạn bè (trái trước), két Kho Vàng (phải trước).
- Chỉ chuột / đặt tay vào món nào thì món đó SÁNG (phát sáng vàng + vòng sáng dưới sàn + tên và mô tả ở thanh dưới). Chạm nhanh rồi nhấc = vào; kéo >10px rồi nhả = không vào.
- Bấm thì camera lao tới theo kiểu từng khu (Poker: ngửa lên đèn chùm; Reef: sát kính; Blocks: vào màn hình; Cá chạy: lao xuống xoáy, đang "Sắp mở"; còn lại: tiến gần rồi lùi ra), chuyển màu rồi vào game. Chiều về chạy ngược (?from=id hoặc sessionStorage.lpExit).
- Nút ẩn cho bàn phím và trình đọc màn hình trong #sr.
- ĐÃ NƯỚNG SÁNG (21/12): `python tools/blender/build_room.py` (Blender 5.3, Cycles OptiX, ~3 phút) dựng phòng khớp bố cục trong sanh3d.js, nướng 2 ảnh (vỏ phòng, đồ vật) và xuất sanh3d/room/room.glb (không vật liệu); `python tools/room_textures.py` đổi PNG sang WebP (~0,5 MB). Trang nạp bằng GLTFLoader (vendor/addons) + MeshBasicMaterial; phần động (cá, kính hồ, màn hình arcade, bảng điểm danh, cổng xoáy, vòng sáng) vẫn do JS vẽ. Đo: 35 lệnh vẽ, ~10,7k tam giác (trước 151 lệnh). Lỗi nạp GLB thì tự dùng bản khối; `?whitebox` ép dùng bản khối. Sáng khi chỉ vào món baked = nhân màu của vật liệu. Sửa bố cục thì phải sửa CẢ build_room.py và sanh3d.js. Script rotunda cũ ở tools/blender/_cu (bỏ).
- Chữ LUMA PLAZA (23/12): `sanh3d/bien-hieu.js`, dáng chữ vẽ tay theo `img/logo-plaza.webp`, hai lệnh vẽ. Khoảng hở giữa (`HO`) phải rộng hơn đèn chùm kẹo; phóng to đèn thì chỉnh lại.
