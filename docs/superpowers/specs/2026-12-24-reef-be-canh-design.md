# Bể Cảnh: game thứ tư của Reef, và bể kính thật ở Sảnh 3D (24/12/2026)

**Trạng thái: Sếp duyệt 24/12/2026, cả năm điểm ở mục 16. Đang làm Đợt 0.**

> **24/12/2026, Sếp chốt: người chơi mua dáng bể ở Shop Plaza** (thay việc chọn một dáng duy nhất). Trụ kính có sẵn, miễn phí; Kính cong 320 Vàng; Cầu ngọc 650 Vàng (giá do Claude đặt theo tầng Hiếm, Sử thi). Món `tank-*` ở `poker/core/economy.js`, tab Sảnh của Shop, Shop ghi `lpBeSanh`, `phong.datBe()` đổi bể tại chỗ. Bể cũ của Sảnh 3D đã bỏ. Dáng bể chỉ đổi hình, không đổi sức chứa hay sức khỏe cá. Đồ chăm bể vẫn bán ở Tiệm đồ bể trong Bể Cảnh. Lên web: đưa máy chủ lên trước, vì máy chủ kiểm giá món.

## 1. Sếp muốn gì

- Cá nuôi lớn mà không muốn bán (đẹp, hoặc có kỹ năng thích dùng) thì đem vào bể nuôi làm cảnh.
- Cá đó bơi thật trong bể kính ngoài Sảnh 3D. Bể này thiết kế lại.
- Cá cảnh vẫn giúp ở các game khác, nhưng chỉ trong đời nó: vài giờ đến tối đa một tháng, tùy cá. Cá già đi và thay đổi theo thời gian.
- Có chăm bể như ngoài đời: cho ăn, thay nước, mua đồ hỗ trợ. Hay trước, giống thật sau.

**Coi là hỏng nếu:** bể thành việc bắt buộc mỗi ngày; người chơi mất cá mà không hiểu vì sao; Sảnh 3D giật hơn bây giờ; Bể Cảnh thành chỗ cày Vàng.

## 2. Hiện nay ra sao

| Chỗ | Hiện trạng | Việc phải làm |
|---|---|---|
| Bể ở Sảnh 3D | 7 con cá giả giống nhau, nằm sau 6 thanh vàng; trên máy rộng 390 bể chỉ rộng khoảng 80 điểm | Làm bể mới, thoáng mặt kính, cá thật |
| Kỹ năng ở Swim và ROE | Có cá trong Reef là có kỹ năng, **kể cả cá vừa mua chưa lớn, và dùng mãi** | Phải đổi, nếu không giới hạn đời cá vô nghĩa (mục 5) |
| Dữ liệu cá | Chỉ nằm trên máy người chơi, đổi máy là mất | Thêm sao lưu theo tài khoản (Đợt 5) |
| Cửa vào Reef | Phiên "REEF nâng cấp chọn game" đang làm: mỗi lúc một cảnh, hàng hình tròn ở đáy, thêm game chỉ khai một mục | Dùng luôn, Bể Cảnh là hình tròn thứ hai |

## 3. Tên gọi mới

Quy tắc: **"trại" và "hồ" là chỗ nuôi để bán. "Bể" chỉ còn một nghĩa là Bể Cảnh.**

| Đang gọi | Đổi thành | Tiếng Anh |
|---|---|---|
| Nuôi cá | **Trại Cá** | Fish Farm |
| Bể Nước Ngọt, Bể Thủy Sinh, Bể Hoàng Gia | **Hồ** Nước Ngọt, Hồ Thủy Sinh, Hồ Hoàng Gia | Freshwater, Planted, Royal Pond |
| Thẻ "Bể cá" trong Nuôi cá | **Hồ nuôi** | Ponds |
| Nút "VÀO BỂ" | **VÀO TRẠI** | |
| Cấp (trong Nuôi cá) | **Cấp trại** (khác Cấp Plaza) | Farm level |
| "Hồ Cá", "Hồ Cá VIP", "LUMA Hồ Cá" ở Plaza và Swim | **LUMA Reef** | LUMA Reef |
| (mới) | **Bể Cảnh**; cá trong đó là **cá cảnh**; nơi mua đồ là **Tiệm đồ bể** | Aquarium, Tank Shop |
| Vua Rạn, Giữ Rạn | giữ nguyên | |

Thứ tự ở cửa: Trại Cá, Bể Cảnh, Vua Rạn, Giữ Rạn. Danh hiệu "Chủ bể" (mở đủ ba bể cũ) đổi thành "Chủ trại". Mã trong dữ liệu giữ nguyên, chỉ đổi chữ hiển thị.

## 4. Một vòng chơi

1. Ở Trại Cá, cá lớn xong có hai lối: **Bán** hoặc **Đem về Bể Cảnh**.
2. Trước khi đem về, bảng hỏi ghi rõ: sống khoảng bao lâu, kỹ năng gì, và **không bán lại được**.
3. Cá vào bể, bơi ngay ngoài Sảnh 3D, kỹ năng bắt đầu có hiệu lực.
4. Mỗi ngày ghé một hai lần, mỗi lần khoảng một phút: cho ăn, lau kính, xem cá đổi khác.
5. Cá già, có báo trước, rồi chia tay. Kỷ niệm ở lại trong sổ.

Người mới có sẵn một bể nhỏ miễn phí, chứa 3 cá.

```
┌──────────────────────────┐
│ ‹      Bể Cảnh       500 │
│                          │
│      (bể phủ kín màn)    │
│   cá bơi, chạm vào cá    │
│   là ra tên, tuổi, nét   │
│                          │
│  vệt rêu trên kính: vuốt │
│  ngón tay là lau sạch    │
│                          │
│  no ●●●○  trong ●●○○     │
│ [ăn] [nước] [đồ] [sổ]    │
└──────────────────────────┘
```
Bốn nút là biểu tượng, nhấn giữ ra giải thích. Không hộp, không nền mờ.

## 5. Kỹ năng: cần Sếp chốt

**Em đề xuất: chỉ cá trong Bể Cảnh mới cho kỹ năng ở Swim và ROE.** Cá ở Trại chỉ để bán và giao đơn. Màu hiếm vẫn làm kỹ năng mạnh hơn như cũ, và sức kỹ năng không giảm khi cá già.

- Người đang chơi có **14 ngày chuyển tiếp**: cá ở Trại vẫn cho kỹ năng, kèm một lời nhắc đem cá về Bể Cảnh.
- Hết cá thì game chạy bằng cá mặc định, không khóa chế độ nào.
- Cá hết đời giữa ván: ván đó vẫn dùng trọn kỹ năng.
- Vua Rạn chỉ mượn màu cá cho đẹp, giữ như cũ và nhận thêm màu cá cảnh.

Nếu giữ luật cũ, cứ để cá ở Trại là có kỹ năng vĩnh viễn, không ai cần Bể Cảnh.

## 6. Đời cá

Đời cá chạy theo giờ thật, kể cả khi tắt máy. Chăm tốt thì già chậm hơn 20%, bỏ bê thì già nhanh hơn, tối đa gấp rưỡi. **Bỏ bê không bao giờ làm cá chết ngay**, chỉ rút ngắn đời.

| Loài | Bỏ bê | Bình thường | Chăm tốt | Cầu vồng, chăm tốt | Giá bán bỏ qua, chia theo ngày |
|---|---|---|---|---|---|
| Bảy Màu | 8 giờ | 12 giờ | 15 giờ | 30 giờ | 4 Vàng |
| Neon | 16 giờ | 1 ngày | 30 giờ | 2,5 ngày | 5 |
| Cá Vàng | 32 giờ | 2 ngày | 2,5 ngày | 5 ngày | 2 |
| Betta | 2 ngày | 3 ngày | 3,8 ngày | 7,5 ngày | 3,3 |
| Thiên Thần | 3,3 ngày | 5 ngày | 6,3 ngày | 12,5 ngày | 3,8 |
| Koi | 6,7 ngày | 10 ngày | 12,5 ngày | 25 ngày | 3,8 |
| Cá Đĩa | 8 ngày | 12 ngày | 15 ngày | 30 ngày | 5,8 |
| Cá Rồng | 10,7 ngày | 16 ngày | 20 ngày | 30 ngày | 9,4 |

Hệ số độ hiếm: Ánh bạc 1,15; Pha lê 1,3; Hoàng kim 1,6; Cầu vồng 2. Trần cứng 30 ngày.

**Bốn tuổi, nhìn là biết:**

| Tuổi | Phần đời | Hình và nết |
|---|---|---|
| Trẻ | 0–20% | Vừa về bể, bơi nhanh, tò mò, hay rượt nhau |
| Sung sức | 20–65% | Màu rực nhất, vây dài dần, nhận một **nét riêng** |
| Chín | 65–88% | To hơn khoảng 25%, màu trầm và sâu, bơi đường bệ, cá nhỏ bơi theo |
| Già | 88–100% | Ánh bạc lan từ mép vây, bơi chậm, hay nghỉ cạnh cây; ghé sát kính khi mình mở bể |

**Nét riêng do cách chăm tạo ra.** Hai con Koi giống nhau, chăm khác nhau thì lớn lên khác nhau. Khi tới tuổi sung sức, cá nhận nét theo điều mình làm tốt nhất:

| Chăm giỏi việc gì | Nét | Thấy thế nào |
|---|---|---|
| Nước luôn trong | Vây lụa | Vây dài và mềm hơn |
| Ăn đều bữa | Màu đậm | Màu rực, vảy sáng |
| Hay chạm, hay chơi | Quấn chủ | Theo ngón tay, ăn trên tay |
| Bể nhiều cây, đèn đẹp | Ánh đêm | Viền sáng nhẹ vào buổi tối |

Nét chỉ để đẹp và tạo tình cảm, không làm kỹ năng mạnh hơn.

**Chia tay.** Còn 10% đời thì cá có dấu hiệu "sắp về biển". Hết đời thì kỹ năng dừng. Lần tới mở bể, mình thấy cá bơi quanh một vòng rồi lên vùng sáng, để lại một **viên ngọc kỷ niệm**. Không có cảnh xác cá. Sổ kỷ niệm giữ hình, tên mình đặt, nét, số ngày sống, số ván đã giúp. Viên ngọc bày được trong bể, không phải tiền, không bán được. "Giảm chuyển động" thì rút gọn cảnh này.

## 7. Chăm bể

| Chỉ số | Giảm thế nào | Làm gì |
|---|---|---|
| **No** | Khoảng 12 giờ từ no tới đói | Rắc đúng thức ăn; dùng chung kho Cám, Trùn, Tép của Trại |
| **Nước trong** | Khoảng 3 ngày với lọc nhỏ; nhiều cá thì nhanh hơn | Vuốt lau rêu trên kính; giữ và kéo ống để thay một phần nước |
| **Vui** | Theo bạn cùng bể, chỗ ẩn, được chơi | Xếp cá hợp nhau, thêm đồ, chạm chơi |

- **Hợp nhau:** Neon thích có từ 3 con, hai Betta thì gầm ghè, Cá Rồng làm cá nhỏ sợ nếu bể thiếu chỗ ẩn. Cá cảnh không ăn thịt nhau, chỉ vui hoặc không vui.
- Cả ba chỉ số từ mức khá trở lên là được tính "chăm tốt". Ghé hai lần mỗi ngày là đủ, có máy móc thì thưa hơn.
- Đi vắng về không có lời trách, chỉ thấy nước đục và cá mừng.

## 8. Tiệm đồ bể

Nằm trong Bể Cảnh, trả bằng Vàng. Không đặt ở Shop Plaza vì luật đã chốt: Shop Plaza chỉ bán đồ dùng chung. Đồ trang trí đã mua ở Trại dùng được luôn, không phải mua lại.

| Món | Giá | Để làm gì |
|---|---|---|
| Bể vừa, bể lớn | 120, 450 | Từ 3 lên 5, rồi 8 cá |
| Lọc thác, lọc thùng | 60, 220 | Nước trong 5 ngày, 9 ngày |
| Máy cho ăn nhỏ, lớn | 90, 280 | Tự cho ăn 3 ngày, 7 ngày, dùng thức ăn mình nạp |
| Máy sưởi | 80 | Cá nhiệt đới vui hơn |
| Sủi khí | 45 | Bọt đẹp, cá vui hơn |
| Đèn thường, đèn hẹn giờ | 50, 160 | Đổi màu nước; tự sáng tối theo giờ |
| Ốc dọn kính | 40 | Rêu mọc chậm một nửa, bò thật trên kính |
| 12 cây, đá, đồ trang trí | 15 đến 280, tổng 855 | Chỗ ẩn và đẹp |
| 3 phông nền | 60, 120, 280 | Đổi cảnh trong bể |
| 3 kiểu vỏ bể ở Sảnh 3D | 120, 320, 720 | Đồng cổ, san hô, pha lê |

Tổng **4.070 Vàng**. Nếu để dành hết cho bể, người chơi đều cần khoảng 110 ngày, người chăm khoảng 48 ngày. Đồ hỗ trợ giúp bớt việc tay, không cho lợi thế ở game khác.

## 9. Vàng: cần Sếp chốt

Luật Plaza là chế độ nào cũng có Vàng. Em đề xuất **Khách ngắm bể**: khách trong Plaza dừng xem, để lại Vàng theo độ đẹp (loài, độ hiếm, tuổi, đồ, nước trong).

- Từ 2 đến **tối đa 12 Vàng mỗi ngày**, trần riêng, cộng dồn nhiều nhất 2 ngày.
- Bể trống hoặc nước đục thì không có khách.
- Giữ cá quý vẫn tốn hơn thu: tám Cá Rồng thường bỏ qua khoảng 75 Vàng tiền bán mỗi ngày. Bể Cảnh là chỗ tiêu Vàng, không phải chỗ cày.
- Cấp Plaza tính điểm theo ngày có chăm bể, không theo thời gian mở màn hình. Số cuối cùng chốt bằng mô phỏng.

## 10. Bể kính ở Sảnh 3D

- **Đúng cá của mình**: đúng loài, màu, tuổi, nét, số con. Bơi uốn thân như trong Reef.
- **Bể mới**: giữ chỗ đứng cũ, bỏ 6 thanh vàng trước mặt, kính cao và rộng hơn, bệ thấp lại, nền sau tối để cá nổi màu. Em dựng 3 dáng ngay trong Sảnh 3D, gửi ảnh cho Sếp chọn.
- **Phản ánh thật**: phông, đèn, vài món đồ chính, nước đục hay trong. Chấm đỏ chỉ hiện khi có việc cần làm.
- **Chạm vào bể**: máy quay tiến sát, cá quay lại nhìn, rồi vào cửa Reef đứng sẵn ở Bể Cảnh nếu bể đang cần chăm.
- **Chưa có cá**: vài con cá bạc nhỏ không tên, để bể không trống và không nhầm với cá thật.
- **Giới hạn**: bể nhỏ trên màn điện thoại, nên cá ngoài sảnh được vẽ to hơn tỉ lệ thật. Ngắm kỹ thì vào Bể Cảnh.
- **Tốc độ**: sảnh đang 96 lệnh vẽ, mục tiêu cũ là 80. Cả đàn cá gộp thành một lệnh vẽ, tổng không được vượt 96. Mức đồ họa Nhẹ thì giảm chi tiết, vẫn đủ số cá.

## 11. Cách dựng

| Cách | Được | Mất |
|---|---|---|
| **A. Trang riêng, dùng lại cá và nước của Reef; ngoài sảnh dựng bể 3D (chọn)** | Cá đẹp như hiện nay, không đụng luật Trại Cá, làm từng phần được | Phải dựng thêm một bản cá cho sảnh |
| B. Bể thứ tư bên trong Trại Cá | Ít việc nhất | Lẫn nuôi bán với nuôi cảnh, đúng điều Sếp muốn tránh; trùng tệp phiên kia đang sửa |
| C. Bể Cảnh 3D hoàn toàn | Xoay quanh bể được | Nặng máy, phải làm lại cá, nước, đồ; lâu hơn nhiều |

Cho thợ:
- Luật thuần `fish/core/canh.js`; trang `fish/canh.html`; màn `fish/game/canh.js`, `canh-ve.js`, `canh.css`; cá sảnh `sanh3d/ca-canh.js`.
- Lưu ở khóa riêng `lpCanhState`. Chuyển cá: ghi bên Bể Cảnh trước, xóa bên Trại sau, mỗi cá một mã gốc để đứt giữa chừng cũng không mất hoặc nhân đôi.
- Đồng hồ máy bị vặn lùi thì cá không trẻ lại.
- Swim và ROE hỏi kỹ năng qua một hàm chung thay vì mỗi game tự đọc `lpFishState`.
- Trong khung xem bạn chơi: không lưu, không già đi, không trả Vàng.

## 12. Tránh giẫm chân phiên Reef đang chạy

Hai phiên phụ của [REEF nâng cấp chọn game] đang sửa `fish.js`, `fish.css`, `fish/index.html`, `fish/lang/en.js` và các bài thử.

1. Bể Cảnh làm ở nhánh riêng, bắt đầu bằng tệp mới, không sửa các tệp trên.
2. Đổi tên, nút "Đem về Bể Cảnh" và mục thứ tư ở cửa: chỉ làm **sau khi Đợt 2 của phiên kia gộp xong**.
3. Đợt 4 của phiên kia có "Cá cưng" (giữ một con yêu thích). Bể Cảnh làm trọn ý đó, nên em đề nghị **bỏ Cá cưng**. Ghép đôi để sau Bể Cảnh rồi tính lại.
4. Sếp duyệt xong em mới nhắn phiên kia ba điều này.

## 13. Các đợt

| Đợt | Làm gì | Sếp xem gì |
|---|---|---|
| **0. Mẫu** | 3 dáng bể trong Sảnh 3D; một Koi đi qua bốn tuổi | Chọn dáng, gật hình cá già |
| **1. Bể sống** | Luật đời cá, ăn, nước, vui; đem cá về; chia tay và sổ; tên gọi mới; mục ở cửa | Chơi thử, có nút tua nhanh cho bản thử |
| **2. Sảnh 3D** | Bể mới với cá thật; kỹ năng chuyển sang cá cảnh | Mở sảnh trên điện thoại, xem mượt không |
| **3. Tiệm đồ** | Đồ hỗ trợ, trang trí, phông, vỏ bể | Mua, xếp, thấy ngoài sảnh |
| **4. Có hồn** | Nét riêng, hợp nhau, Khách ngắm bể, bạn bè ghé xem, thành tựu | Chơi vài ngày |
| **5. Giữ cá** | Sao lưu Trại và Bể theo tài khoản Google (sửa máy chủ) | Đổi máy vẫn còn cá |

Đợt 1 và 2 lên web cùng lúc, để không ai mất kỹ năng khi chưa có bể. Mỗi lần lên web đều xin Sếp. Em khuyên làm Đợt 5 sớm: cá sống cả tháng mà mất vì đổi máy thì rất tiếc.

## 14. Chia việc

| Ai | Việc | Vì sao |
|---|---|---|
| **Opus 5.6 (phiên này)** | Luật đời cá, màn Bể Cảnh, cá và bể ở Sảnh 3D, cảnh chia tay, mẫu giao diện đầu tiên, duyệt và gộp | Khó, nhiều phần dính nhau, cần mắt thẩm mỹ |
| **Sonnet, phiên phụ 1** | Bài thử luật, công cụ mô phỏng đời cá và Vàng, bài chụp màn | Có luật rõ là viết được |
| **Sonnet, phiên phụ 2** | Tiệm đồ bể và Sổ kỷ niệm theo mẫu đã duyệt; đổi tên toàn Plaza, bản Anh | Nhân từ mẫu có sẵn |
| **Haiku, phiên phụ 3** | Chụp ba cỡ máy, hai ngôn ngữ, chạy bộ kiểm, báo lỗi, không sửa | Việc lặp |
| **Codex** | 3 phông bể, 12 đồ trang trí, hình đồ hỗ trợ, tranh cửa và hình tròn Bể Cảnh | Vẽ tranh; em viết phiếu yêu cầu |

Đợt 0 em làm một mình. Hai phiên không bao giờ sửa cùng một tệp.

## 15. Đạt khi

- Tua 30 ngày trong bài thử: không cá nào sống quá 30 ngày, không mất hoặc nhân đôi cá, kể cả tắt máy giữa lúc chuyển và vặn đồng hồ.
- Mô phỏng ghé 1, 2, 4 lần mỗi ngày: ghé 2 lần với đồ miễn phí đạt mức "chăm tốt".
- Cá ngoài sảnh khớp cá trong bể; số lệnh vẽ không vượt 96; không chậm hơn `lpz-v389`.
- Ba cỡ máy, Việt và Anh sạch `audit-ui`; mỗi màn tối đa một nút vàng; Back lùi đúng một bước; `npm test` đạt.
- Chạy được trên điện thoại thật của Sếp.

## 16. Sếp chốt

1. Chỉ cá trong Bể Cảnh mới cho kỹ năng, 14 ngày chuyển tiếp (mục 5). **Em khuyên đồng ý.**
2. Khách ngắm bể, tối đa 12 Vàng mỗi ngày (mục 9). **Em khuyên đồng ý.**
3. Tên Trại Cá, Hồ, Bể Cảnh (mục 3).
4. Cá đã vào Bể Cảnh thì không bán lại được (mục 4). **Em khuyên đồng ý**, để việc giữ cá là một lựa chọn thật.
5. Bỏ "Cá cưng" ở kế hoạch phiên kia (mục 12).

Giá đồ, tuổi thọ và mức giảm các chỉ số là số đề xuất, sẽ chỉnh sau mô phỏng ở Đợt 1.

## Phụ lục: Đợt 1 đã làm tới đâu (24/12/2026, nhánh `be-canh`, chưa lên web)

- Xong: màn `fish/canh.html` (`core/canh.js`, `game/canh.js`, `game/canh-ve.js`, `game/canh.css`, `lang/en-canh.js`): cho ăn, lau rêu, thay nước, đặt tên, đem cá về từ chính Bể Cảnh, thả sớm, chia tay, Sổ kỷ niệm. Lưu ở `lpCanhState`. Bể mẫu có nút tua giờ, không lưu gì: `fish/canh.html?mau=1`.
- Kiểm: `node fish/selftest-canh.js`; `node tools/xem-canh.js <thư-mục-ảnh> man|tay|luu|nhip [rộngxcao] [vi|en]`.
- Đã gộp `reef-2`: mục Bể Cảnh ở cửa Reef, nút "Đem về Bể Cảnh" ở thẻ cá, tên Trại Cá và Hồ, danh sách `sw.js`, các bài thử. Lúc lên web còn phải tăng `?v=` bằng `bump.py`.
- Chưa làm: xem bạn chơi (`LumaLive`) cho Bể Cảnh.

## Phụ lục: Đợt 2 đã làm tới đâu (24/12/2026, nhánh `be-canh`, chưa lên web)

- Kỹ năng: `kyNang(may, giờ)` ở `fish/core/canh.js`, Swim và Roe cùng gọi. Mốc 14 ngày bắt đầu ở máy từng người, lần đầu mở bản mới khi Trại đang có cá (`lpCanhChuyen.t`; `0` là người mới, không có chuyển tiếp). Trong ván giữ nguyên cá lúc vào.
- Swim: chưa chọn cá thì lấy cá đang có trong bể (trước đây luôn là Cá Bảy Màu mặc định).
- Vua Rạn: nhận thêm màu hiếm của cá cảnh.
- Sảnh 3D: `docBeCa()` ở `sanh3d/sanh3d.js` chỉ đọc `lpCanhState`; `datCa()` ở `phong.js` đổi đàn tại chỗ. Bể cần chăm thì chấm đỏ và cửa Reef đứng sẵn ở Bể Cảnh.
- Chưa làm: phông, đèn, đồ trang trí mua ở tiệm hiện ngoài sảnh (cùng Đợt 3); nét riêng (Đợt 4).
