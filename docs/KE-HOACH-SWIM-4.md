# LUMA SWIM: kế hoạch phát triển theo chiều ngang (bản 4)

Lập 22/12/2026, trên bản web `lpz-v353`. **Đợt 1 đã làm xong ở nhánh `swim4` (22/12), chờ Sếp thử rồi mới lên web; Đợt 2 và 3 chưa làm.** Ba bản trước lo hình, tiếng, độ mượt và lối chơi của một chế độ. Bản này thêm cách chơi mới.

## 1. Kết luận

Swim đi từ 1 chế độ chính lên **6 thẻ chơi** như Blocks: Bơi xa, Hành trình, Đua cá, Nước rút, Săn ngọc, Thử thách ngày.

1. **Hành trình** là phần quan trọng nhất: 30 màn ngắn có vạch đích, cho người chơi mục tiêu lâu dài.
2. **Đua cá** tạo khác biệt lớn nhất: lần đầu có đối thủ bơi cạnh mình.
3. **Không chép nguyên Sprint và Ultra của Blocks.** Swim tự bơi nên tay nào cũng về đích gần bằng nhau. Phải có luật riêng để người giỏi nhanh hơn (mục 3).
4. **Vàng:** (đã thay, xem mục 5) giữ trần 35/ngày. Người chăm chỉ thêm khoảng 6 Vàng mỗi ngày (mục 5).

## 2. Học gì, tránh gì

| Game | Điểm hay nên học | Điểm dở cần tránh |
|---|---|---|
| Subway Surfers City | Tách hai kiểu: chạy vô tận và City Tour gồm các màn có mục tiêu; xong mức thường thì mở mức khó [1] | |
| Crash: On the Run | Chia thành màn, có trùm | Quá dễ, trùm không đáng sợ, nhiều quảng cáo [2] |
| Sonic Runners | | Thanh năng lượng chặn không cho chơi tiếp [3] |
| Jelly Run 2048 | Thêm bộ sưu tập làm mục tiêu dài hạn, người chơi quay lại tăng 15% [4] | Bản đầu ván ngắn mà không có mục tiêu dài hạn, ít người quay lại |

Áp vào Swim (phần nhận xét của em, không phải trích nguồn):

| Khuyết điểm thường gặp của game chạy | Swim hiện nay | Cách sửa |
|---|---|---|
| Mọi ván đều bắt đầu lại từ đầu, chậm | Bị: mất khoảng 80 giây mới tới tốc độ 26 | Màn Hành trình vào thẳng đúng vùng, đúng tốc độ |
| Chỉ có thua, không có thắng | Bị: ván nào cũng kết thúc bằng va chạm | Vạch đích, sao, thắng cuộc đua |
| Một mình với điểm số | Có phao mốc bạn bè, chưa có đối thủ | Đua cá, bóng của chính mình |
| Thua vì không kịp thấy | Đã có báo trước ít nhất 1 giây | Giữ luật này cho mọi chế độ mới |
| Quảng cáo, năng lượng, trả tiền để sống lại | Không có | Giữ như vậy |

## 3. Đã tính thử

Máy tự chơi, 150 ván mỗi tay, trên luật hiện tại. Máy này không cố ý đuổi theo ngọc nên số ngọc của người thật sẽ chênh nhau hơn.

| | Mới | Vừa | Giỏi |
|---|---|---|---|
| Đua 1.500 m, va không chết | 72,1 giây | 71,5 giây | 71,2 giây |
| Ngọc nhặt được trong 60 giây | 72 | 74 | 74 |
| Tới 900 m còn tim | 84% | 96% | 99% |
| Tới 1.500 m còn tim | 51% | 85% | 95% |
| Tới 2.500 m còn tim | 6% | 29% | 71% |

- **Hai dòng đầu:** giỏi hay mới gần như bằng nhau, nên chép Sprint và Ultra sang sẽ không có gì để ganh đua. Hai chế độ này cần **tốc độ do tay người chơi quyết định**.
- **Ba dòng sau:** dùng để chọn độ dài màn Hành trình. Màn đầu 600–900 m, màn cuối 2.000 m.

## 4. Sáu thẻ chơi

| Thẻ | Luật | Một ván | Vàng |
|---|---|---|---|
| **Bơi xa** | Như hiện nay | 70–160 giây | Theo mốc, như hiện nay |
| **Hành trình** (mới) | 30 màn, có vạch đích, 3 sao | 40–100 giây | Về đích 1/2/3 theo độ dài màn, thêm 1 mỗi sao mới |
| **Đua cá** (mới) | Đua 1.200 m với 3 con cá máy | khoảng 60 giây | Theo hạng và mức đối thủ, 1 đến 5 |
| **Nước rút 1.000 m** (mới) | Đua với bóng của chính mình | khoảng 50 giây | Theo giây, 1 đến 3 |
| **Săn ngọc 60 giây** (mới) | Nhặt nhiều ngọc nhất | 60 giây | Theo điểm, 1 đến 4 |
| **Thử thách ngày** | Như hiện nay | | Theo mốc, như hiện nay |

Tập luyện và Hướng dẫn thành hai nút chữ nhỏ bên dưới.

### Hành trình
- 5 chặng theo 5 vùng đã có: Rạn nắng, Hang phát sáng, Hải lưu, Xác tàu đắm, Vực đêm. Mỗi chặng 6 màn.
- Mỗi màn dạy hoặc xoáy vào **một điều**: chỉ cua, chỉ cầu tầng 2, toàn mỏ neo, đêm tối.
- 3 sao: về đích; đạt mục tiêu riêng của màn; về đích không mất tim.
- **Màn cuối mỗi chặng là cuộc rượt đuổi**: cá mập lớn bám phía sau, va là nó áp sát, va ba lần là bị bắt. Không phải bấm thêm nút nào.
- Màn mở dần khi về đích, không khóa bằng sao, để người chơi yếu vẫn đi tiếp được.
- Mỗi màn dùng hạt giống cố định nên học được đường. Máy tự chơi phải thắng được mọi màn trước khi đưa lên.

### Đua cá và Nước rút (chung một luật tốc độ)
- Không có tim. Va thì mất đà và chậm hẳn trong khoảng 1 giây.
- Nhanh hơn nhờ tay: cua sát góc, né sát nút, bơi sát sau đuôi cá khác để lấy đà, lấy vòng tăng tốc.
- Đích cần đạt: người giỏi nhanh hơn người mới **ít nhất 12%** (hiện chỉ khoảng 1%). Chưa đạt thì chưa làm phần hình.
- Cá đối thủ dùng 8 loài sẵn có, bơi cùng luật với người chơi, không được kéo lại gần một cách giả tạo.
- Nước rút hiện **bóng mờ** của lần bơi nhanh nhất.

### Săn ngọc 60 giây
- Ngọc xếp thành đường ngoằn ngoèo, đoạn nhiều ngọc nằm cạnh chướng ngại.
- Nhặt liền không sót thì nhân ×2, ×3, ×4. Va là mất chuỗi, không chết.

## 5. Tính Vàng

**Luật hiện hành (Sếp yêu cầu 23/12/2026: chế độ nào cũng có Vàng xứng với công sức và thời gian).** Trần chung mọi chế độ Swim là 100/ngày (Sếp nâng từ 35 cùng ngày). Mức cân quanh 2 Vàng/phút, bằng Bơi xa.

| Chế độ | Vàng |
|---|---|
| Bơi xa, Thử thách ngày | Mốc cũ giữ nguyên; quá 4.500 m thì cứ thêm 2.000 m được thêm 1 |
| Hành trình | Về đích lần nào cũng có: màn dưới 700 m 1, dưới 1.500 m 2, còn lại 3. Thêm 1 mỗi sao mới. Hết tim khi đã qua nửa đường: 1 (trừ màn 1–3) |
| Đua cá, hạng 1/2/3/4 | Dễ 2/1/1/1, Vừa 3/2/1/1, Khó 5/3/2/1; bỏ giới hạn 3 trận/ngày; quá 90 giây thì không có |
| Nước rút | 75 giây 1, 50 giây 2, 38 giây 3 |
| Săn ngọc | 400/700/1.000/1.300 điểm: 1/2/3/4 |
| Tập luyện | Không, vì không thể thua |

Đo bằng `node tools/mo-phong-van.js 24 che` (24 ván mỗi dòng, tính cả 15 giây nghỉ, không tính sao mới), Vàng/phút của tay mới / vừa / giỏi: Bơi xa 2,0 / 2,3 / 2,3; Đua cá Vừa 1,2 / 2,3 / 2,5; Nước rút 1,9 / 2,2 / 3,1; Săn ngọc 1,3 / 1,9 / 2,4; Hành trình màn 25–30 1,7 / 2,1 / 2,1. Buông tay không có Vàng ở Đua cá, Nước rút, Săn ngọc.

**Dự tính ban đầu, đã thay:**

- **Trần 35 Vàng/ngày giữ nguyên**, dùng chung cho mọi chế độ của Swim.
- **Đua cá** nhiều nhất 6 Vàng một ngày ở mức Vừa, 9 ở mức Khó.
- **Hành trình** cả đời 90 Vàng, bằng khoảng 0,6% giá trị Shop Card.

| Người chơi | Vàng Swim mỗi ngày hiện nay | Sau khi thêm | Ghi chú |
|---|---|---|---|
| Chơi đều, 2 ván Bơi xa | 8 | khoảng 11 | thêm 2 trận đua, 1 sao |
| Chăm, 4 ván Bơi xa | 17 | khoảng 23 | thêm 3 trận đua mức Vừa |
| Cày hết trần | 35 | 35 | không đổi |

Nước rút và Săn ngọc không trả Vàng, giống Sprint và Ultra bên Blocks: chơi vì kỷ lục và bạn bè. Con số "sau khi thêm" là ước tính, sẽ đo lại bằng `tools/mo-phong-van.js` sau mỗi đợt.

## 6. Màn chờ

Lưới 3×2 như Blocks, mỗi thẻ một cảnh nhỏ dựng từ mô hình có sẵn; đồng Vàng nhỏ ở thẻ có thưởng. Vẫn một nút vàng BẮT ĐẦU. Hành trình mở ra bản đồ đường bơi xuống sâu, vuốt dọc. Cỡ 360×640 phải thấy đủ 6 thẻ và nút BẮT ĐẦU, không phải cuộn.

## 7. Các đợt

| Đợt | Làm gì | Xong khi |
|---|---|---|
| **1** | Khung nhiều chế độ, màn chờ 6 thẻ, Đua cá, Nước rút | Người giỏi nhanh hơn người mới ít nhất 12%; Bơi xa và Thử thách ngày ra đúng kết quả như trước; 60 khung/giây khi có 3 cá đối thủ |
| **2** | Hành trình 30 màn, 5 màn rượt đuổi, bản đồ | Máy tự chơi tay vừa về đích được mọi màn; tay mới qua 6 màn đầu ít nhất 80% |
| **3** | Săn ngọc, bảng bạn bè, nhiệm vụ, thành tựu, xem bạn chơi | Tay giỏi hơn tay mới ít nhất 30% số ngọc; Vàng mỗi ngày lệch không quá 10% so với mục 5 |

Thẻ của chế độ chưa làm thì chưa hiện ra. Mỗi đợt lên web riêng để Sếp thử tay. Nếu chỉ làm một đợt thì làm Đợt 1; muốn giữ chân lâu dài thì Đợt 2 quan trọng nhất.

### Đợt 1: đã làm gì, đo được gì

Luật: `DUA` trong `swim/core/swim.js`; đường đua, cá máy, bóng mờ, thưởng ở `swim/core/dua.js`; hình và bảng ở `swim/game/dua.js`; thẻ chế độ ở `swim/game/giao-dien.js`.

- **Luật đã tính lại so với mục 4:** tốc độ gốc chỉ 14–17 m/giây, đà đầy thêm tới 60%. Bơi sạch thì đà tự dâng, va là về không. Đường dày hơn Bơi xa. Cá mập, đá lăn, cá đèn lồng không có trong đường đua, vì mỗi con cá sẽ thấy chúng ở một chỗ khác nhau; mỏ neo vẫn có. Nước rút luôn cùng một đường và không tính kỹ năng cá.
- **Giỏi so với mới** (máy tự chơi, 120 ván mỗi tay): Nước rút 39,6 so với 46,2 giây, nhanh hơn 14,3%. Đua cá, đường đổi mỗi trận, 60 trận mỗi tay mỗi mức: nhanh hơn 12–16%.
- **Tỉ lệ về nhất:**

| | Dễ | Vừa | Khó |
|---|---|---|---|
| Tay mới | 45% | 12% | 0% |
| Tay vừa | 92% | 38% | 13% |
| Tay giỏi | 100% | 73% | 37% |

- **Bơi xa và Thử thách ngày không đổi:** 240 ván mẫu trùng từng số với bản đang trên web; `swim/selftest.js` giữ dấu vân tay của các ván mẫu.
- **Khung hình (máy tính, Chrome ẩn):** khung giữa 16,7 ms (60 khung/giây) ở cả Bơi xa và Đua cá, thời gian tính mỗi khung 1,4 so với 1,6 ms. Có vài lần khựng ở cả hai chế độ vì lúc đo máy đang chạy việc khác; soi thì mã game chỉ tốn vài ms ở những lần đó. Chưa đo trên điện thoại thật.
- Một trận đua dài khoảng 46–56 giây, ngắn hơn mức 60 giây dự tính.
- Xem lại: `node tools/xem-swim.js <thư-mục> dua`; chụp lại ảnh thẻ: `… cd`; đo khung hình khi đua: `… nhipdua`.
### Đợt 2 và 3: đã làm gì, đo được gì (23/12/2026)

Luật: `swim/core/man.js` (30 màn, đường dựng sẵn từ hạt giống, sao, Vàng, Săn ngọc, máy tự chơi), móc `g.man` trong `swim/core/swim.js`. Hình, bản đồ, kết quả: `swim/game/man.js`. Xem trực tiếp: `swim/game/xem.js`.

- **Cân 30 màn** (`node tools/mo-phong-man.js 60 0/6`, 60 ván mỗi tay mỗi màn). Tay mới qua 6 màn đầu 93–100%. Tay vừa về đích mọi màn, màn khó nhất 78–93%. Tay giỏi cố né sát đạt mọi mục tiêu riêng.
- **Chỗ khó dồn vào** màn 27, 29, 30 với tay mới (32–50%): đúng ý, vì màn mở bằng cách về đích và chơi lại không mất gì.
- **Cá mập rượt** (màn 6, 12, 18, 24, 30): còn 3 tim thì khuất, mỗi lần va lại áp sát hơn, hết tim là bị bắt.
- **Sao** cộng dồn qua các lần chơi. Mỗi sao mới 1 Vàng; hôm nào chạm trần thì phần thiếu trả ở lần về đích sau.
- **Săn ngọc:** nhặt liền 12, 30, 60 viên thì nhân 2, 3, 4. Sót một viên tụt một bậc, va thì về không. Điểm giữa của tay mới, vừa, giỏi: 736, 1.024, 1.226; giỏi hơn mới 67%.
- **Bạn bè:** thêm bảng Nước rút, Săn ngọc, Sao Hành trình (khóa `nr`, `sn`, `sh`, cần deploy máy chủ). Xem bạn chơi thấy cả cá đối thủ, đường màn và chuỗi ngọc.
- **Nhiệm vụ:** một việc ngày (về đích 2 lần) và bốn thành tích (10 màn, 30 màn, 60 sao, 800 điểm Săn ngọc), tổng 30 Vàng một lần.
- **Bơi xa và Thử thách ngày không đổi:** dấu vân tay trong `swim/selftest.js` vẫn khớp.
- **Lệnh soi:** `node tools/xem-swim.js <thư-mục> man` (3 cỡ máy và tiếng Anh); `node tools/thu-xem.js <thư-mục> swman,swsan,swdua`.
- **Chưa thử:** điện thoại thật; màn nào vui, màn nào chán thì phải người chơi thử.

## 8. Cố ý không làm

- Không năng lượng, quảng cáo, hồi sinh bằng Vàng.
- Chưa đua với người thật theo thời gian thực: cần thêm phần máy chủ. Bảng bạn bè và bóng mờ đi trước.
- Chưa thêm vùng biển hay loài cá mới: 5 vùng hiện có đủ cho 30 màn.

## 9. Rủi ro

- **Đợt 1** đụng luật tốc độ. Luật mới chỉ chạy trong chế độ đua, Bơi xa không đổi.
- **Đợt 2** nhiều màn, dễ có màn dở. Máy tự chơi lọc màn quá khó, còn vui hay không thì Sếp phải thử tay.
- Swim **chưa được đo trên điện thoại thật**. Thêm 3 cá đối thủ sẽ nặng hơn, nên cần Sếp gửi số đo `?do=1` trước khi lên Đợt 1.

## 10. Nguồn

1. [SYBO: Classic Endless Run và City Tour](https://sybo.helpshift.com/hc/en/9-subway-surfers-city/faq/292-classic-endless-run-vs-city-tour-new-game-styles)
2. [Gfinity: đánh giá Crash Bandicoot On the Run](https://www.gfinityesports.com/reviews/crash-bandicoot-on-the-run-review-an-endless-cash-grab/)
3. [Gamezebo: đánh giá Sonic Runners](https://www.gamezebo.com/reviews/sonic-runners-review-quickest-hedgehog-around/)
4. [PocketGamer.biz: Jelly Run 2048](https://www.pocketgamer.biz/game-analysis-deconstructing-jelly-run-2048-boosting-rewarded-ads-and-retention-with-a-new-meta)

Em đọc các nguồn này qua phần tóm tắt của công cụ tìm kiếm, chưa mở từng bài.
