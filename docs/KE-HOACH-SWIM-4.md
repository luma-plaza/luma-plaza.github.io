# LUMA SWIM: kế hoạch phát triển theo chiều ngang (bản 4)

Lập 22/12/2026, trên bản web `lpz-v353`. **Đợt 1 đã làm xong ở nhánh `swim4` (22/12), chờ Sếp thử rồi mới lên web; Đợt 2 và 3 chưa làm.** Ba bản trước lo hình, tiếng, độ mượt và lối chơi của một chế độ. Bản này thêm cách chơi mới.

## 1. Kết luận

Swim đi từ 1 chế độ chính lên **6 thẻ chơi** như Blocks: Bơi xa, Hành trình, Đua cá, Nước rút, Săn ngọc, Thử thách ngày.

1. **Hành trình** là phần quan trọng nhất: 30 màn ngắn có vạch đích, cho người chơi mục tiêu lâu dài.
2. **Đua cá** tạo khác biệt lớn nhất: lần đầu có đối thủ bơi cạnh mình.
3. **Không chép nguyên Sprint và Ultra của Blocks.** Swim tự bơi nên tay nào cũng về đích gần bằng nhau. Phải có luật riêng để người giỏi nhanh hơn (mục 3).
4. **Vàng:** giữ trần 35/ngày. Người chăm chỉ thêm khoảng 6 Vàng mỗi ngày (mục 5).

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
| **Hành trình** (mới) | 30 màn, có vạch đích, 3 sao | 40–100 giây | 1 Vàng mỗi sao mới, một lần |
| **Đua cá** (mới) | Đua 1.200 m với 3 con cá máy | khoảng 60 giây | Thắng Dễ/Vừa/Khó: 1/2/3, tối đa 3 trận mỗi ngày |
| **Nước rút 1.000 m** (mới) | Đua với bóng của chính mình | khoảng 50 giây | Không, có bảng bạn bè |
| **Săn ngọc 60 giây** (mới) | Nhặt nhiều ngọc nhất | 60 giây | Không, có bảng bạn bè |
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
- **Chưa làm:** bạn bè xem ván đua thì chưa thấy cá đối thủ (Đợt 3).

### Đưa đợt 1 lên web (viết 22/12, chưa làm, phải xin Sếp)

**Đã đạt trên nhánh:** mọi bài trong `npm test` (swim 60 bài; phần máy chủ chạy ở thư mục chính), 240 ván mẫu trùng bản cũ, soi giao diện, `thu-back` (swim, swim-van, swim-ngay), `dem-nut-vang` các màn swim.

**Chưa thử:** điện thoại thật, `thu-xem.js swim`, và toàn bộ sau khi gộp với bản `lpz-v356`. Vài lần khựng 100–1.500 ms khi đo khung hình có ở cả Bơi xa lẫn Đua cá, nghi do máy bận, chưa chứng minh được. Đo lại khi CPU dưới 20% và không chạy việc khác.

1. Chờ phần Shop commit xong, vì `sw.js` ở thư mục chính đang có sửa dở của Shop.
2. `git merge swim4`. Đã thử gộp khô: chỉ xung đột `sw.js` (giữ số bản mới, thêm `swim/core/dua.js`, `swim/game/dua.js` và 4 ảnh `swim/img/cd-*.webp` vào `CORE`) và `TRANG-THAI.md` (giữ bản master).
3. `python tools/bump.py <tệp swim đã sửa…> --build --poker`, `node tools/kiem-tham-chieu.js`, chạy lại đủ bài thử và `node tools/thu-xem.js <thư-mục-ảnh> swim`.
4. Xin Sếp rồi mới đẩy web. Swim không cần deploy máy chủ.

Lệnh soi: `node tools/xem-swim.js <thư-mục-ảnh> dua` (thêm `cd` để chụp lại ảnh thẻ, `nhipdua` để đo khung hình). Nếu thư mục làm việc của nhánh mất: `git worktree prune`, `git worktree add <thư-mục> swim4`, đặt `NODE_PATH` tới `node_modules` của dự án.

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
