# Kế hoạch nâng cấp Shop Plaza

Lập 22/12/2026. **Sếp đã duyệt 22/12/2026. Đợt 1 đã xong mã và hình (tiến độ ở `TRANG-THAI.md`); đợt 2 và 3 lên web 23/12/2026 (`lpz-v361`).** Hai bài nhạc sảnh (Vườn trăng, Dạ vũ, 280 Vàng mỗi đĩa) làm xong 23/12. Giá trong bảng là giá đề xuất. Mức Vàng mỗi ngày lấy từ `node tools/mo-phong-vang.js`.

> **23/12/2026, Sếp chốt**: khung theo rank là của Hồ sơ, không bày trong Shop. `plaza/shop.js` có hai chế độ dùng chung một bảng: Shop (chỉ món có giá Vàng) và Tủ đồ (món đã có, món mặc định, món mở bằng rank hoặc thành tựu).

## 1. Vấn đề của shop hiện tại

1. **Mua về chỉ mình thấy.** Hồ sơ gửi cho bạn bè có tên, ảnh và rank, chưa có khung (`prof()` trong `server/src/friends.js`); ghế ở bàn Card online cũng vậy (`room.js`). Khung Phượng lửa 1.800 Vàng mà không ai thấy thì khó đáng mua. Đây là việc phải sửa trước khi thêm món.
2. **Ít món.** Shop chỉ có 6 khung bán bằng Vàng, tổng 3.120. Tính cả 18 món của Card thì toàn Plaza có 14.450 Vàng để tiêu.
3. **Không có lý do quay lại.** Hàng luôn giống nhau, không món nổi bật, không mục tiêu để dành.

| Kiểu người chơi | Vàng mỗi ngày | Mua hết đồ hiện có |
|---|---|---|
| Ghé chơi, 15 phút | 9 | hơn 4 năm |
| Chơi đều, 45 phút | 37 | khoảng 13 tháng |
| Chăm, 2 giờ | 85 | khoảng 5 tháng rưỡi |

Người chăm hết đồ sớm, còn người ghé chơi cần món rẻ mà vẫn đẹp. Cần thêm cả hai đầu.

## 2. Học gì

**Từ shop LUMA CARD, giữ lại:** tủ kính món nổi bật, 5 tầng độ hiếm, trọn bộ giảm 20%, bảng chi tiết khi chạm.

**Từ Genshin:**

| Genshin làm | Vì sao hay | Shop Plaza dùng thế nào |
|---|---|---|
| Danh thiếp hồ sơ, phần lớn nhận từ thành tích, tình bạn, sự kiện | Vừa là đồ đẹp vừa kể người đó đã làm gì | **Thẻ tên**: một phần bán, một phần chỉ mở bằng thành tích |
| Trang phục mới giảm giá lúc ra mắt, sau đó về giá thường và vẫn bán | Có lý do mua sớm, lỡ cũng không mất | Món mới giảm 20% trong 14 ngày đầu, sau đó **vẫn bán mãi** |
| Ấm Trần Ca: mua đồ bày trong nhà riêng | Chỗ tiêu lâu dài, ngày nào cũng nhìn thấy | **Bộ nội thất cho sảnh 3D** |
| Thương nhân ghé cuối tuần, hàng đổi mỗi tuần | Có cớ ghé lại đều | Hai món giảm giá mỗi tuần, đổi vào thứ Hai |

**Không học:** quay ngẫu nhiên, nạp tiền, món biến mất vĩnh viễn, thêm loại tiền thứ ba. Các thứ này trái luật Plaza hoặc làm người chơi rối.

## 3. Chọn món nào làm trước

Ba câu hỏi: người khác có thấy không, mình có thấy hằng ngày không, làm có tốn không.

| Loại món | Người khác thấy | Thấy hằng ngày | Công làm | Xếp |
|---|---|---|---|---|
| Khung (đã có), cho bạn bè thấy | có | có | nhỏ, không cần hình mới | **Đợt 1** |
| Thẻ tên: nền sau ảnh và tên | có | có | nhỏ, mỗi thẻ một hình | **Đợt 1** |
| Ảnh đại diện mới | có, hồ sơ đã gửi mã ảnh | có | nhỏ, mỗi ảnh một hình | **Đợt 1** |
| Danh hiệu dưới tên | có | có | rất nhỏ, chỉ là chữ | **Đợt 1, không bán** |
| Đĩa nhạc sảnh | không | nghe hằng ngày | rất nhỏ với ba bài sẵn có | **Đợt 1** |
| Bộ nội thất sảnh 3D | không | có, thấy rõ nhất | vừa: đổi màu và chất liệu đồ đang có | Đợt 2 |
| Thú nuôi trong sảnh 3D | không | có | lớn: dựng mẫu và chuyển động | Đợt 2 |
| Nhãn dán, bong bóng nhắn tin | có, khi chat | tùy | vừa | Đợt 3 |

**Không bán ở đây:** mặt bàn, lưng bài, chip, AI Tool VIP (thuộc Card); đồ trong Blocks, Reef, Swim (thuộc từng game); bất cứ thứ gì giúp thắng, thêm điểm hoặc thêm lượt; thẻ điểm danh bù (đã có lượt bù miễn phí).

## 4. Đợt 1: mua về người khác thấy, và có thứ để khoe

### 4.1 Cho người khác thấy đồ đang đeo
Khung, thẻ tên và danh hiệu hiện ở: danh sách bạn, hồ sơ bạn, đầu khung chat, lời mời vào bàn, ghế ở bàn Card online. Máy chủ nhận thêm ba mã ngắn, mã lạ thì bỏ qua. Bot cũng đeo khung, thẻ theo rank của nó để không lộ là bot.

### 4.2 Hàng mới: 17 món, 4.900 Vàng

| Món | Tầng và giá | Tổng |
|---|---|---|
| 8 thẻ tên | Lụa mận 40, Đá đêm 40, Vườn trăng 110, Phố đèn 120, Vịnh san hô 280, Nhà hát 320, Đài thiên văn 700, Cung điện 1.600 | 3.210 |
| 6 ảnh đại diện, 3 nam 3 nữ | 110, 110, 120, 280, 300, 650 | 1.570 |
| 3 đĩa nhạc sảnh: bài của Card, Blocks, BONBON | 40 mỗi đĩa | 120 |

### 4.3 Hàng không bán, chỉ mở bằng công sức
- **4 thẻ tên**: đủ sách cá Reef, kỷ lục Blocks, hành trình Swim, chạm bậc Kim cương ở Card.
- **Khoảng 10 danh hiệu** gắn với thành tựu sẵn có, ví dụ "Thợ lặn", "Chủ bể", "Kẻ tố láo". Danh hiệu mua được thì hết giá trị, nên em khuyên không bán.
- Shop vẫn bày các món này kèm cách mở, để người chơi có mục tiêu.

### 4.4 Shop mới trông thế nào
1. **Trên cùng là chính hồ sơ của mình**, phóng to. Chạm món nào thì mặc thử ngay món đó.
2. **Tủ kính**: món mới và hai món giảm giá tuần, lướt ngang.
3. **Tab bằng icon**: Nổi bật, Khung, Thẻ tên, Ảnh, Nhạc, Bộ. Nhấn giữ icon ra tên. Hàng đã mua nằm đầu mỗi tab.
4. **Món muốn có**: chọn một món làm mục tiêu, shop hiện còn thiếu bao nhiêu Vàng và khoảng mấy ngày nữa đủ, tính theo mức kiếm 7 ngày gần nhất.
5. Mỗi bảng vẫn chỉ một nút vàng: Mua hoặc Đeo.
6. **Quà ghé lần đầu**: chọn miễn phí một thẻ tên tầng Thường (40 Vàng), để ai cũng biết cách đeo đồ.

### 4.5 Trọn bộ, giảm 20%
| Bộ | Gồm | Giá lẻ | Giá bộ |
|---|---|---|---|
| Vườn đêm | Khung Nguyệt quế, thẻ Vườn trăng, ảnh 120 | 530 | 424 |
| Cung điện | Khung Vương miện, thẻ Cung điện, ảnh 650 | 3.000 | 2.400 |

Chỉ tính món chưa có, như bộ của Card. **Sửa 23/12 (Sếp duyệt)**: giảm 20% trên giá mua lẻ của ngày đó, nên bộ luôn rẻ hơn mua từng món (trong thời gian giá ra mắt: Vườn đêm 339, Cung điện 2.040). Hàng mới chỉ gắn nhãn "Mới", nhãn -20% dành cho món giảm giá tuần; quà lần đầu nằm trên cùng tab Nổi bật.

## 5. Đợt 2: sảnh 3D của riêng mình

| Món | Giá |
|---|---|
| Bộ nội thất Ngọc lục | 320 |
| Bộ nội thất Đêm lam | 720 |
| Bộ nội thất Hoàng kim | 1.800 |
| Vẹt đậu cạnh quầy Shop | 320 |
| Mèo đen nằm trên sofa | 650 |

Tổng 3.810 Vàng. Bộ nội thất đổi màu và chất liệu sofa, ghế, bàn, thảm, mái quầy; tường và sàn giữ nguyên vì ánh sáng đã nướng sẵn vào ảnh. Làm thử một bộ trước, đạt tốc độ trên điện thoại thật rồi mới làm tiếp.

Đã làm đủ 5 món (23/12; Sếp bảo làm hết, không chờ đo điện thoại nữa):
- Nội thất: `sanh3d/do-vat.js` (`doi(gốc, ngọc, lam, kim)` ở từng khối) và `sanh3d/phong.js` (bảng `BO`: vân mặt bàn, ảnh thảm, độ bóng). Không thêm khối, không thêm lượt vẽ.
- Thú nuôi: `sanh3d/thu.js`, chỉ nạp khi đang dùng. Cách chọn: mỗi con một ô riêng (`parrot`, `cat`), nằm chung tab **Nội thất** của Shop; mua là nuôi ngay, chạm món đang nuôi thì nút là chữ nổi **Cất đi**. Nuôi một hay cả hai tùy ý, không thêm tab, không có hộp chọn tổ hợp.
- Sảnh 3D đọc `lpPhongSanh` và `lpThuSanh` (Shop ghi). Chạm thú thì nó phản ứng, không mở khu nằm dưới; "Chế độ dịu" hoặc giảm chuyển động thì đứng yên, chạm chỉ chớp mắt.
- Chưa đo trên điện thoại thật.

## 6. Đợt 3: nhắn tin
Hai gói nhãn dán (110, 280), ba kiểu bong bóng (40, 110, 120), hai bài nhạc sảnh mới (280 mỗi bài). Tổng 1.220 Vàng. Chỉ làm nếu người chơi thật sự nhắn tin nhiều.

**Đã làm 23/12** (nhãn dán và bong bóng):
- Hai gói nhãn dán: Mèo đen 110 (6 hình), Vẹt và Mèo 280 (8 hình). Hình chụp từ đúng hai mô hình thú nuôi của Sảnh 3D (`node tools/ve-nhan-dan.js` → `img/stk/`). Mua là có, không phải đeo; nút nhãn dán trong khung chat chỉ hiện khi có ít nhất một gói.
- Ba bong bóng: Đêm 40, Nhung đỏ 110, Ngọc trai 120. Đeo một kiểu, người nhận thấy kiểu của người gửi; "Chữ nổi" là kiểu gốc.
- Shop: để khỏi thành 9 tab, "Nhạc sảnh" và "Nội thất" gộp thành tab **Sảnh**, thêm tab **Nhắn tin**.
- Máy chủ chỉ nhận mã có trong danh mục. Tin nhãn dán mang chữ "Nhãn dán: …" để máy khách cũ đọc được.
- Giới hạn: máy chủ bạn bè không biết ví, người sửa máy vẫn gửi được nhãn chưa mua.
- Hai bài nhạc sảnh mới: xong 23/12 (`nhac-trang`, `nhac-davu`).

## 6b. Bộ icon chung (24/12)
Tim, sao, bánh răng vẽ một chỗ ở `kit/icons.js`, màu lấy theo bộ đang dùng (`lpBoIcon`, Shop ghi). Có ở Swim, Reef (Giữ Rạn, Vua Rạn, cửa vào), Slice, ROE, Blocks. Chỉ để đẹp, chỉ mình thấy, không đổi hình Vàng và Chip.

| Bộ | Giá |
|---|---|
| Ruby (mặc định) | 0 |
| Ngọc bích | 110 |
| Thạch anh | 120 |
| Pha lê đêm | 280 |

Tổng 510 Vàng, tab riêng **Bộ icon**; Tủ đồ hiện tab này khi đã mua ít nhất một bộ. Thêm bộ mới: một dòng màu ở `BO` trong `kit/icons.js`, một món `icon-…` trong `poker/core/economy.js`, bản dịch ở `kit/lang/en-plaza.js` và `poker/lang/en-ui.js`. Máy chủ phải deploy trước web thì người đã đăng nhập mới mua được.

## 7. Kinh tế sau khi thêm

| | Tổng đồ để mua | Chơi đều mua hết | Chăm mua hết |
|---|---|---|---|
| Hiện tại | 14.450 | 13 tháng | 5,6 tháng |
| Sau đợt 1 | 19.350 | 17 tháng | 7,5 tháng |
| Sau đợt 3 | 24.380 | 22 tháng | 9,4 tháng |

Người chơi đều, để dành toàn bộ Vàng: món Thường một đến hai ngày, Hiếm khoảng 3 ngày, Sử thi khoảng 8 ngày, Huyền thoại khoảng 3 tuần, Thần thoại khoảng 6 tuần. Chưa trừ Vàng đổi ra Chip và mua trong từng game, nên thực tế lâu hơn. Không cần tăng thưởng Vàng.

## 8. Phần kỹ thuật
- Danh mục mới tách ra `core/shop-plaza.js`, nối vào `LP_ECO` để dùng chung luật mua và máy chủ hiện có. Slot mới: `card`, `avatar`, `title`, `music`.
- Giảm giá tuần và giá ra mắt do máy chủ tính theo ngày, máy người chơi chỉ hiển thị.
- 14 ảnh đại diện đang có vẫn miễn phí. Ảnh người chơi tự tải vẫn chỉ ở trên máy, không gửi đi.
- **Giới hạn đã biết:** máy chủ trừ Vàng nhưng chưa giữ sổ đồ đã mua, nên người biết sửa máy có thể tự đeo đồ. Trước đây chỉ mình họ thấy; khi đồ hiện cho người khác thì nên ghi sổ này trên máy chủ. Em đưa luôn vào đợt 1.
- Hình đặt Codex vẽ: 12 thẻ tên, 6 ảnh đại diện. Tác phẩm gốc, không chữ, ảnh người là người lớn và không giống người thật.

## 9. Thứ tự làm đợt 1
1. Máy chủ: sổ đồ đã mua, ba mã khung, thẻ, danh hiệu trong hồ sơ. Khung cũ hiện được cho bạn bè ngay sau bước này.
2. Bố cục shop mới với 6 khung sẵn có và ba đĩa nhạc.
3. Thẻ tên và ảnh đại diện khi có hình; danh hiệu và thẻ mở bằng thành tích.
4. Món muốn có, trọn bộ, giảm giá tuần, quà lần đầu.

**Xong khi:** bạn bè ở máy khác thấy đúng đồ đang đeo; mua, thử, đeo, đổi máy đều đúng (mở rộng `tools/thu-shop.js`); không mua trùng, không trừ hai lần; `audit-ui` sạch ở ba cỡ máy; `npm test` đạt.

## 10. Sếp cần chốt
1. Danh sách và giá đợt 1. Em khuyên duyệt như bảng.
2. Danh hiệu không bán, chỉ kiếm bằng thành tích. Em khuyên giữ vậy.
3. Giảm giá 20% cho hai món mỗi tuần. Em khuyên có, vì đây là lý do ghé lại mà không tạo cảm giác bị ép.

## Nguồn
Số liệu trong dự án: `docs/KINH-TE-VANG.md`, `poker/core/economy.js`. Genshin (đọc qua kết quả tìm kiếm, chưa kiểm trong game): [danh thiếp](https://progameguides.com/genshin-impact/how-to-get-and-change-namecards-in-genshin-impact), [giá trang phục](https://www.sportskeeda.com/esports/genshin-impact-yelan-outfit-price-availability-discount), [Ấm Trần Ca và thương nhân](https://primagames.com/gaming/genshin-impact-serenitea-pot-traveling-salesman-items-furnishings-guide).

## Mã đợt 1 nằm ở đâu (22/12)

- Shop: `plaza/shop.js`, `#shopOvl` trong `index.html`, cuối `plaza/plaza.css`. Danh mục, giá, luật mua: `poker/core/economy.js`. Vẽ khung, thẻ, danh hiệu: `kit/deo.js`. Nhạc sảnh và nghe thử: `kit/sound.js` (`lpNhacSanh`).
- Máy chủ: sổ đồ đã mua `w.own` và quà đầu (`server/src/{wallet,vault}.js`); khung, thẻ, danh hiệu cho bạn bè và bàn Card (`friends, room, table-do`); ảnh `s1..s6` (`rank, room`).
- Thẻ người chơi và Shop sửa chung tệp: `poker/game/{app,online,nem,friends,rank}.js`, `game.css`, `poker/index.html`, `poker/sw.js`, `poker/lang/en-ui.js`, `kit/lang/en-chung.js`, `plaza/plaza.js`, `server/src/{room,table-do,friends}.js`, `server/test-{room,friends}.mjs`, `tools/i18n-quet.js`.
