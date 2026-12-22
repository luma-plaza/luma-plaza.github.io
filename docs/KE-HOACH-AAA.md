# LUMA PLAZA — kế hoạch nâng cấp chiều dọc "tầm AAA"

Lập 22/12/2026 trên bản `lpz-v305` / `lp-v122`. Phạm vi: làm đẹp, làm mượt, làm sang **những gì đã có**. Không thêm game, màn, món, chế độ (chiều ngang để sau). **Đây là bản kế hoạch, chưa làm mục nào.**

## 0. Kết luận

1. **Luật chơi vững, phần nhìn chưa đều tay.** 509 ca kiểm đạt hết. Mỗi game đang có cỡ chữ, kiểu nút, bảng nổi, độ bóng riêng, nên đi từ game này sang game kia như đổi app. Đây là khoảng cách lớn nhất tới cảm giác AAA.
2. **Yếu nhất là LUMA SWIM, rồi Sảnh 3D.** Hai màn 3D này đang ở mức "đồ chơi khối". Đáng đầu tư nhất.
3. **Đẹp nhất hiện nay là Bonbon, Reef và cảnh nền Blocks.** Các màn này cần thêm chuyển động và ánh sáng, không cần vẽ lại.
4. **Máy PC này không nói được gì về độ mượt trên điện thoại.** Mọi màn đều 60 FPS ở đây. Phải đo trên Android thật trước khi chất thêm hiệu ứng.

**Về đích "như Genshin":** web trên điện thoại không chạy được thế giới mở với đồ họa cỡ đó. Thứ lấy được là cách họ làm: một phong cách xuyên suốt, ánh sáng có chủ đích, mọi thứ chuyển động có trọng lượng, chuyển cảnh liền mạch, khoảnh khắc nhận thưởng đáng nhớ. Kế hoạch nhắm vào các thứ đó.

## 1. Đã kiểm thế nào

- Chạy thật ở 390×844 trong trình duyệt: Sảnh 3D, Sảnh 2D (Kho Vàng, Nhiệm vụ, Cài đặt), Card (sảnh, mua vào, bàn chơi, hết ván, Shop), Blocks (chờ, đang chơi), Reef (bể trống, bể 6 cá), Swim (chờ, bài hướng dẫn), Bonbon (bản đồ, hai màn, nổ kết hợp).
- Đọc phần dựng hình của Sảnh 3D, Swim, Reef, Bonbon; `npm test` đạt.
- **Chưa kiểm:** điện thoại thật, iPhone, bàn online hai người, nghe bằng tai, Swim đoạn xa sau hướng dẫn, 360×640 và 412×915 trong đợt này, các bảng Bạn bè/Hồ sơ/Điểm danh.

| Màn | Số đo trên PC này | Ghi chú |
|---|---|---|
| Sảnh 3D | 60 FPS khi có hướng dẫn; tải 4,6 MB | phòng 40.788 tam giác; đứng yên tự hạ còn khoảng 30 FPS (cố ý, đỡ pin) |
| Swim | 59 FPS, 56 lệnh vẽ, 24.000 tam giác | khung chậm nhất 50 ms |
| Card (bàn) | 60 FPS | 1.187 phần tử, 59 phần tử có bộ lọc CSS: rủi ro trên máy yếu |
| Blocks / Reef / Bonbon | 60 FPS | Bonbon có một khung 33 ms lúc nổ lớn |

## 2. Chấm từng nơi

Điểm là đánh giá bằng mắt của em, thang 10, để xếp thứ tự.

| Nơi | Điểm | Mạnh | Kéo xuống |
|---|---|---|---|
| Bonbon | 7 | viên kẹo, nền tiệm rất sang | nổ kết hợp chỉ là hai vệt sáng mờ; bàn nhỏ, trống phía trên; bản đồ màn là đường chấm trên nền tối |
| Reef | 7 | bể nước, tia nắng, cá vẽ đẹp | cá là ảnh phẳng 6 khung; nhãn giá che cá; nửa dưới dày chữ, bị cắt ở mép |
| Blocks | 6,5 | khung cảnh cột vàng đẹp | bàn chơi phẳng, cột phụ nhỏ xíu; màn chờ là hộp chữ, logo lặp hai lần và bị cắt |
| Card, bàn | 6,5 | dealer, chia bài, hiệu ứng Tip | mặt bàn phẳng, giữa bàn trống; bài chung nhỏ; ghế, chip thiếu bóng đổ |
| Card, sảnh | 5 | nền thành phố đêm | thẻ đỏ và tím gắt, chữ nghiêng nhiều viền, lệch hẳn tông sang của Shop |
| Sảnh 2D | 6 | ảnh thẻ game đẹp | thẻ cạnh vuông cứng, thanh trống, bảng nổi che đen cả sảnh |
| Sảnh 3D | 5 | ý tưởng rất hay, bay vào game | đồ vật như nhựa, vàng không phản chiếu, nhãn che đồ, sàn rối |
| Swim | 3,5 | nước, tia nắng, mặt cát | cá mặc định thô, mắt rời thân; vòm, đá, san hô là khối cơ bản; làn trắng gắt |

## 3. Lỗi thật tìm thấy (Đợt 0)

| # | Lỗi | Ở đâu |
|---|---|---|
| 1 | **Web đang chạy (`lpz-v302`, `lp-v113`) hiện giá Shop cũ, máy chủ mới deploy trừ giá mới.** Ví dụ Bàn Ngọc lục bảo hiện 120, trừ 280 Vàng. Hết khi đẩy web | GitHub Pages |
| 2 | Cá mặc định của Swim có hai mắt nằm ngoài thân (chưa truy nguyên nhân) | `swim/game/swim.js` |
| 3 | Dấu tiếng Việt bị cắt: tên "Bạn" thành "Ban" (ô cao 20px, chữ cần 21px); "Cá trong bể" cũng mất dấu | `#lName` Card; Reef |
| 4 | Dòng phiên bản đè góc trái trên, dính vào ảnh đại diện | Sảnh 2D `#lpVer` |
| 5 | Thanh tiêu đề trống, chỉ còn một lá bích | Sảnh 2D `.sec` |
| 6 | Mép ngăn kéo lộ ra nửa biểu tượng trên đỉnh bàn | Card `#miniDrop` |
| 7 | Dòng chữ dưới nút Mở Cửa hàng / Bán bị thanh dưới cắt ngang | Reef |
| 8 | Nút hướng dẫn gọi rung trước lần chạm đầu, trình duyệt chặn và báo lỗi | Bonbon, Card (chưa rõ nơi gọi) |

Xong khi: từng lỗi có ảnh trước/sau, `audit-ui` sạch ba cỡ, web thật báo đúng số bản mới và giá Shop khớp máy chủ.

## 4. Các đợt nâng cấp

### Đợt 1 — LUMA Look: một ngôn ngữ cho cả Plaza (nền cho mọi đợt sau)

**Xong 22/12/2026** (`lpz-v308`). Còn lại: cỡ chữ của Card, làm cùng Đợt 4.

Hiện có 44 cỡ chữ khác nhau và 545 chỗ `!important` trong CSS: sửa một nơi dễ vỡ nơi khác.

| Việc | Hiện nay | Sau nâng cấp |
|---|---|---|
| Chữ | 44 cỡ, có chỗ dùng chữ chân, chữ nghiêng viền dày | thang 6 cỡ, một kiểu tiêu đề, một kiểu chữ đọc |
| Nút chính | Card viên thuốc vàng; Blocks/Swim vệt vàng mờ; Reef nâu nhòe | một nút vàng dát: có khối, vệt sáng lướt, lún khi nhấn, rung nhẹ |
| Bảng nổi | che gần như đen, mất cảnh phía sau | cảnh sau lùi lại, tối vừa và mờ; bảng trồi lên có lò xo |
| Chuyển động | mỗi nơi một kiểu, nhiều chỗ hiện tức thì | 4 nhịp dùng chung: chạm, mở, thưởng, chuyển cảnh |
| Vào/ra game | tải trang, màu phủ rồi hiện | màn chuyển theo chất liệu từng game (nước, lá bài, khối, kẹo) nối liền hai trang |
| Nhận thưởng | mỗi game một kiểu | nghi thức chung: vật phẩm hiện, ánh sáng theo độ hiếm, Vàng bay về ví, số chạy |
| Mức đồ họa | mỗi game tự lo | `kit/gfx.js`: Đẹp / Vừa / Nhẹ, tự chọn theo FPS đo được |

Xong khi: đặt ảnh năm game cạnh nhau, nút, chữ, bảng nổi cùng một nhà.

### Đợt 2 — LUMA SWIM: lột xác phần hình

1. **Cá**: dựng lại cá mặc định và 8 loài bằng Blender, thân liền, vây mềm trong mờ, vảy ánh nhẹ, bơi uốn cả thân; nghiêng theo làn, giật mình khi va.
2. **Thế giới**: rặng san hô, cổ thạch, tàu đắm, rong thật thay khối cơ bản. Ánh sáng nướng sẵn trong Blender để nhẹ máy.
3. **Nước**: gợn sáng chạy trên cát và trên lưng cá, tia nắng có bụi, xa thì tan vào xanh thẳm; đổi sắc theo độ sâu.
4. **Làn bơi**: thay vạch trắng gắt bằng dòng hải lưu phát sáng dịu.
5. **Cảm giác tốc độ**: ống kính mở rộng khi tăng tốc, bọt xé hai bên, khựng một nhịp khi va, camera trễ mềm.
6. **Màn chờ**: con cá đang chọn bơi thật giữa màn, thay hình tĩnh.

Xong khi: ảnh chụp ván chơi đặt cạnh ảnh thẻ game ở Sảnh 2D không bị lép vế; giữ dưới 100 lệnh vẽ.

### Đợt 3 — Sảnh 3D: từ phòng đồ chơi thành sảnh khách sạn 5 sao

**22/12/2026: Sếp duyệt góc mẫu, đã dựng cả phòng** (`sanh3d/phong.js`, `sanh3d/do-vat.js`), theo hướng "sang đêm". Còn: đo trên điện thoại, tường và cửa sổ vẫn dùng khối nướng sáng cũ, camera chưa hạ thấp (mục 6).

1. **Vật liệu**: vàng, kính, đá cẩm thạch, nhung thật. Hiện cả phòng dùng ảnh ánh sáng nướng phẳng nên kim loại không phản chiếu; thêm lớp phản chiếu môi trường cho vàng, kính, sàn.
2. **Dựng lại món chính**: bàn bài, bể cá, máy xếp hình, cổng bơi, đèn chùm kẹo, két vàng: bo cạnh, chi tiết, tỉ lệ đúng.
3. **Ánh sáng**: đêm ấm, mỗi khu một quầng đèn, sàn tối bóng soi ngược; bỏ hoa văn sàn đang rối mắt.
4. **Nhãn**: chỉ khu đang chạm hiện chữ, còn lại là biểu tượng nhỏ, không che đồ vật.
5. **Sống động**: cá bơi thật, bài lật trên bàn, khối rơi trên màn máy, đèn chùm rung khi có quà.
6. **Camera**: hạ thấp góc nhìn, nghiêng theo tay, bay vào game nối với màn chuyển của Đợt 1.

Xong khi: Sếp duyệt **một góc mẫu** (bàn bài và sàn) trước, rồi em mới làm cả phòng.

### Đợt 4 — LUMA CARD: bàn VIP

1. **Sảnh Card** đổi thẻ đỏ/tím sang đen, mận, vàng cùng tông với Shop; mỗi phòng một ánh đèn.
2. **Mặt bàn** có sợi nỉ, viền da và gỗ bắt sáng, bóng đổ dưới bài, chip, ghế; dải đèn rọi giữa bàn.
3. **Bài**: chia theo đường cong, lật có độ dày, lá sông hé chậm khi pot lớn; bài chung to hơn.
4. **Chip**: chồng chip cao thật theo số tiền, gom pot như bị tay gạt, có quán tính.
5. **Khoảnh khắc lớn**: all-in thì đèn phòng hạ, nhịp tim, camera tiến; thắng lớn có nghi thức riêng.
6. **Dealer** chớp mắt, thở, liếc về người đang tới lượt.

Xong khi: một ván all-in xem không cần chữ vẫn thấy căng; `audit-ui` sạch ba cỡ.

### Đợt 5 — Bonbon và Blocks: đã tay

Dùng chung một lớp hạt vẽ bằng WebGL (`kit/fxgl.js`) phủ trên bàn canvas.

- **Bonbon**: viên kẹo rơi có nảy và bẹp; vỡ thành mảnh sô-cô-la và bụi vàng; mỗi viên đặc biệt và 6 kết hợp có diễn xuất riêng (tụ, bùng, tan); bàn to hơn; bản đồ màn thành phố kẹo nhìn từ trên.
- **Blocks**: khối đá quý có ánh trong, bàn kính phản chiếu; thả nhanh có vệt và chấn động; ăn 4 hàng là khoảnh khắc lớn; ô kế tiếp to rõ; màn chờ bỏ hộp chữ, dùng cảnh.
- **Âm nhạc theo nhịp chơi**: combo cao thêm lớp nhạc, sắp thua rút lớp.

Xong khi: quay chậm từng loại nổ đều có ba pha rõ, vẫn 60 FPS trên máy Android thử.

### Đợt 6 — LUMA REEF: bể cá sống

1. Cá uốn liền mạch bằng lưới biến dạng WebGL từ ảnh gốc, thay dải 6 khung; ảnh cá hiện rộng 216px, cần bản nét gấp đôi.
2. Nước có gợn sáng chạy trên cá và đá, bọt, hạt lơ lửng, lớp gần mờ.
3. Cá phản ứng: quay lại khi chạm kính, đua nhau tới thức ăn, đi đàn.
4. Nhãn giá chỉ hiện khi chạm cá; nửa dưới gọn lại, bể chiếm nhiều màn hơn.
5. Cá biến dị (vàng, cầu vồng) có ánh vảy thật và nghi thức khi nở.

Xong khi: để máy trên bàn 5 phút nhìn vẫn thích.

### Đợt 7 — Mượt và nhẹ trên điện thoại thật

1. Đo Android tầm trung và một iPhone: FPS, nóng máy, dung lượng tải, thời gian tới lúc chơi được.
2. Card: thay các bộ lọc CSS bằng ảnh đã nướng bóng sẵn.
3. Nén ảnh ánh sáng Sảnh 3D sang KTX2 (hai ảnh 3072px và 2048px chiếm nhiều bộ nhớ GPU).
4. Tải trước game sắp vào khi người chơi chạm giữ hoặc lướt tới.

Mục tiêu: 60 FPS khi chơi, không dưới 45 ở mức Nhẹ; vào game dưới 2 giây ở lần thứ hai.

## 5. Thứ tự và lý do

**0 → 1 → 2 → 3 → 4 → 5 → 6**, còn Đợt 7 đo ngay sau Đợt 1 rồi đo lại sau mỗi đợt.

- Đợt 1 trước vì sáu đợt sau đều dùng nút, chuyển động, mức đồ họa của nó. Làm sau là phải sửa lại hai lần.
- Swim trước Sảnh 3D vì đang yếu nhất, và quy trình Blender làm ra ở đó dùng lại cho Sảnh.
- Mỗi đợt làm **một mẫu nhỏ cho Sếp duyệt**, rồi mới nhân rộng. Mỗi đợt một commit, quay lui được.

## 6. Cần Sếp quyết khi tới đợt đó

| Khi nào | Câu hỏi | Em đề xuất |
|---|---|---|
| Đợt 1 | Nút chính có được là khối vàng đặc không (luật hiện nay: UI không đóng khung)? | Có, **chỉ** nút chính; mọi thứ khác vẫn chữ nổi |
| Đợt 3 | Sảnh theo hướng sang đêm hay giữ tươi vui nhiều màu? | Sang đêm, hợp 16+ |
| Đợt 2, 3, 6 | Ảnh mới (cá nét, vật liệu) dùng Codex như trước? | Có, em viết phiếu |
| Đợt 7 | Sếp có máy Android nào để đo? | Máy Sếp hay dùng nhất |

## 7. Luật giữ chất lượng

- Không đổi luật chơi, giá, Vàng, Chip khi làm đẹp.
- Ảnh trước/sau cùng góc cho mỗi mục; `npm test`, `audit-ui` ở 360×640, 390×844, 412×915.
- Chế độ Giảm chuyển động luôn có bản tĩnh tử tế.
- Hiệu ứng nào làm máy thử tụt dưới 45 FPS thì bỏ hoặc chuyển sang mức Đẹp.
