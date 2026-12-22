# Kế hoạch: hệ Rank của LUMA CARD (22/12/2026, SẾP ĐÃ DUYỆT, đang làm)

## 1. Sếp đã chốt
- Bỏ hệ cấp độ của Card. Thay bằng 20 rank, rank 1 cao nhất, rank 20 thấp nhất.
- Mỗi rank một bảng xếp hạng riêng, chốt hằng tuần. Top 10 mỗi rank được thưởng Vàng và Chip, rank càng cao thưởng càng nhiều.
- Cuối tuần: 20% đầu bảng lên rank, 50% giữa giữ nguyên, 30% cuối tụt rank.
- Hình do Codex vẽ: `docs/YEU-CAU-CODEX-RANK.md`.

## 2. Hiện có gì
- Cấp Card tính theo **tổng số ván đã chơi** (`heroLv`, `poker/game/app.js:711`): cứ chơi là lên, không nói lên giỏi hay dở.
- Đã có xếp hạng tuần 5 hạng (Đồng đến Kim cương), nhưng 19 đối thủ là số tự sinh trên máy. Điểm là chip thắng và **không trừ chip thua**, nên ngồi bàn to là lên.
- Hệ mới thay cả hai thứ này. Cấp của Plaza và cấp của Reef giữ nguyên.

## 3. Luật rank

**Năm bậc, mỗi bậc 4 rank:** Đồng 20–17, Bạc 16–13, Vàng 12–9, Bạch kim 8–5, Kim cương 4–1.

**Tuần:** từ 00:00 thứ Hai đến hết Chủ nhật, giờ Việt Nam. Mùa đầu dự kiến từ thứ Hai 28/12/2026 nếu kịp, không kịp thì lùi trọn một tuần.

**Lên và tụt:**
- Rank 1 không lên nữa, rank 20 không tụt nữa.
- Mỗi bảng có ít nhất 50 người. Chưa đủ người thật thì người máy lấp chỗ. Với 50 người: 10 lên, 25 giữ, 15 tụt, nên top 10 nhận thưởng cũng chính là nhóm lên rank. Đủ 50 người thật thì bảng không còn người máy, tính đúng phần trăm số người thật.
- Phải chơi ít nhất 30 ván trong tuần mới được vào bảng và nhận thưởng.
- Nghỉ một tuần: giữ rank. Từ tuần nghỉ thứ hai liên tiếp: mỗi tuần tụt 1. Người nghỉ không tính vào 100%; nếu tính, họ nằm hết ở đáy và 30% tụt hạng toàn là người không chơi.
- **Đề xuất thêm:** ở rank 20–11, top 3 của bảng lên **2 rank**. Lý do ở mục 6.

**Khởi điểm:** mọi người ở rank 20. Ai đang có hạng cũ thì quy đổi: Đồng 20, Bạc 18, Vàng 16, Bạch kim 14, Kim cương 12.

## 4. Cách tính điểm
Mỗi tuần ai cũng bắt đầu với **1.000 điểm**. Sau mỗi ván:

> điểm = +1 (đã chơi ván đó) + số big blind thắng, hoặc − số big blind thua, tối đa 50 mỗi chiều

- Tính theo big blind nên thắng 10.000 chip ở bàn 50/100 có giá trị hơn hẳn ở bàn 25.000/50.000. **Nhiều chip không mua được rank.**
- Trần 50 để một ván all-in may mắn không quyết định cả tuần.
- Mỗi ngày 150 ván đầu tính đủ, từ ván 151 không tính nữa, cả thắng lẫn thua (Sếp chốt 22/12), để không phải cày. Ván hết giờ tự bỏ không được +1.
- Sit & Go và Pot: tính theo lãi trên phí vào, 1 lần phí = 10 điểm, trần +100 một giải, thua trừ 10.
- Bàn mời bạn: mỗi ngày cộng tối đa 50 điểm, chặn bạn bè cố ý thua cho nhau.
- Máy xèng, Đoán lá, nhiệm vụ, két chip, đổi Vàng: không tính điểm.

**Phòng tối thiểu theo rank** (chơi phòng thấp hơn thì điểm thắng còn một nửa, điểm thua vẫn đủ):

| Rank | Phòng |
|---|---|
| 20–13 | mọi phòng |
| 12–7 | từ Phòng Bạc |
| 6–3 | từ Phòng Vàng |
| 2–1 | từ Phòng Kim Cương |

**Đã thử:** 26.840 ván do bot thật của game đánh với nhau, 10 kiểu chơi. Đo xem 3 người chơi giỏi nhất có đứng trên 3 người kém nhất sau 300 ván không:

| Công thức | Đúng người giỏi | Ghi chú |
|---|---|---|
| Cách cũ, chỉ cộng thắng | 52% | gần như tung đồng xu |
| Thua chỉ trừ một nửa | 72% | người chơi liều được lợi |
| **+1 mỗi ván, trừ đủ, trần 50** | **83%** | chọn |

Số trên chưa có luật 150 ván một ngày và phòng tối thiểu.

**Đo lại bằng đúng `core/rank.js`** (22/12, `node tools/mo-phong-rank.js`, 250.394 lượt chơi của 10 kiểu bot; "đúng người giỏi" là tỉ lệ cặp giỏi/kém xếp đúng sau 300 ván):

| Cách chơi 300 ván | Đúng người giỏi | Điểm tuần của người giỏi nhất so với 1.000 |
|---|---|---|
| 60 ván một ngày | 80% | +346 |
| Dồn cả 300 ván vào một ngày (chỉ 150 ván được tính) | 73% | +174 |
| Phòng thấp hơn rank | 90% | −107 |

- 150 ván × 7 ngày: người giỏi nhất +1.212. 300 ván × 7 ngày: +1.206, tức chơi thêm không lợi cũng không hại.
- Luật cũ (từ ván 151 vẫn trừ khi thua) làm người chơi 300 ván × 7 ngày xuống −695, nên Sếp bỏ ngày 22/12.

## 5. Thưởng cuối tuần
Mức của **hạng 1** (hạng 1 của rank 1 gấp 100 lần Chip và 8 lần Vàng so với rank 20). Vàng của rank 20–9 được nâng ngày 22/12/2026 theo ý Sếp, Chip giữ nguyên:

| Rank | Chip | Vàng | Rank | Chip | Vàng |
|---|---|---|---|---|---|
| 20 | 30.000 | 15 | 10 | 340.000 | 33 |
| 19 | 38.000 | 16 | 9 | 430.000 | 35 |
| 18 | 49.000 | 17 | 8 | 550.000 | 37 |
| 17 | 62.000 | 19 | 7 | 700.000 | 44 |
| 16 | 79.000 | 21 | 6 | 890.000 | 52 |
| 15 | 100.000 | 23 | 5 | 1.150.000 | 62 |
| 14 | 130.000 | 25 | 4 | 1.450.000 | 73 |
| 13 | 165.000 | 27 | 3 | 1.850.000 | 86 |
| 12 | 210.000 | 29 | 2 | 2.350.000 | 102 |
| 11 | 265.000 | 31 | 1 | 3.000.000 | 120 |

Hạng 2 đến 10 nhận theo phần trăm của hạng 1: 70, 50, 35, 30, 25, 20, 16, 13, 10. Vàng ít nhất là 3. Phần của người máy không phát cho ai.

So với giá đang có: đồ trang trí 40–1.900 Vàng, vào Phòng Hoàng Gia 2–5 triệu chip. Đứng đầu rank 1 cần khoảng 16 tuần mới đủ món đắt nhất, nên không làm hỏng cửa hàng.

**Thưởng một lần:** lần đầu tới bậc mới (rank 16, 12, 8, 4) nhận khung ảnh của bậc đó; khung Đồng nhận sau tuần đầu đủ 30 ván. Nhất rank 1 đeo khung **Quán quân** trong một tuần, tuần sau trả lại cho người mới.

## 6. Hai điều phép tính cho thấy
1. **Tỉ lệ 20% lên, 30% tụt làm số người dồn về đáy.** Về lâu dài khoảng 33% ở rank 20, 22% ở rank 19, và chỉ 0,015% ở rank 1, tức khoảng 1 trên 6.600 người. Rank 1 như vậy rất hiếm, đúng nghĩa đỉnh cao, nhưng các rank trên sẽ chủ yếu là người máy trong thời gian dài. Em giữ đúng tỉ lệ của Sếp.
2. **Leo rất lâu.** Người chơi rất giỏi (90% số tuần được lên) mất khoảng 22 tuần từ rank 20 tới rank 1; người giỏi (65%) mất 34 tuần. Cho top 3 nhảy 2 rank ở nửa dưới thì còn 18 và 28 tuần, đỡ nản lúc đầu mà nửa trên vẫn khó.

## 7. Màn hình
Theo luật nút, chữ nổi không khung, icon thay chữ, nhấn giữ ra thông tin.
- **Sảnh Card:** số cấp và thanh kinh nghiệm thay bằng huy hiệu rank, hạng trong bảng và mũi tên đang lên, giữ hay tụt.
- **Trang Hạng:** huy hiệu lớn, đồng hồ còn lại, bục 3 người, danh sách có hai vạch chia lên và tụt, dòng của mình ghim ở đáy. Vuốt ngang xem bảng của 19 rank kia. Chạm rương xem mức thưởng.
- **Tổng kết tuần:** mở game lần đầu trong tuần mới thì hiện hạng tuần trước, rương mở, huy hiệu đổi. Một nút vàng "Nhận thưởng".
- **Ghế ngồi, hồ sơ, bạn bè, bảng ném đồ:** số cấp thay bằng huy hiệu nhỏ kèm số rank. Người máy có rank quanh rank của người chơi, cộng trừ 2.
- Chữ dùng: **Rank** cho 1–20, **Hạng** cho vị trí trong bảng. "Cấp" của Sit & Go đổi thành "Mức blind" cho khỏi lẫn. Có bản tiếng Anh.

## 8. Kỹ thuật
- `poker/core/rank.js` (mới, thuần logic): điểm, tuần, phần trăm, thưởng, người máy trong bảng. Máy khách và máy chủ dùng chung.
- `server/src/rank.js` (mới): mỗi rank mỗi tuần một bảng (Durable Object mới `RankBoard`, migration v4). Hết tuần tự chốt. Phần thưởng có mã riêng nên không nhận được hai lần.
- Người chơi nhận diện bằng mã bạn bè đang có, không bắt đăng nhập. Đã đăng nhập Google thì rank gắn với tài khoản và thưởng vào ví máy chủ, không tính vào trần ngày; chưa đăng nhập thì thưởng vào ví trên máy.
- Mất mạng vẫn chơi, điểm gửi sau, nhưng phải trước lúc chốt tuần. Bàn online do máy chủ tự tính điểm.
- `lv` trong hồ sơ bạn bè đang bị Plaza và Card ghi đè lẫn nhau. Card sẽ gửi `rk` riêng, `lv` chỉ còn của Plaza.
- Nút xóa hồ sơ và xóa dữ liệu xóa luôn rank. Sửa `privacy.html`.

**Giới hạn cần biết:** ván chơi với người máy chạy trên máy người chơi, nên máy chủ không chứng minh được điểm là thật. Máy chủ chỉ chặn được điểm phi lý: quá 150 ván một ngày, quá trần mỗi ván, chơi nhanh bất thường. Người biết kỹ thuật vẫn gian lận được trong khoảng đó. Muốn kín hẳn phải chuyển mọi ván lên máy chủ, là việc lớn riêng và mất chế độ ngoại tuyến. Vàng, Chip không đổi ra tiền nên em đề nghị chấp nhận.

## 9. Thứ tự làm
| Đợt | Việc | Đạt khi |
|---|---|---|
| R1 | `core/rank.js`, kiểm 20/50/30, thưởng, sang tuần, nghỉ tuần, chuyển hạng cũ; mô phỏng lại cả luật ngày và phòng | selftest đạt, số mô phỏng ghi vào đây |
| R2 | Máy chủ: bảng, gửi điểm, chốt tuần, trả thưởng, xóa dữ liệu | bài thử giả lập 3 tuần, gửi trùng, gửi muộn, điểm phi lý |
| R3 | Bỏ cấp Card, sảnh, ghế, hồ sơ, bạn bè, trang Hạng | audit-ui sạch ở 3 cỡ máy, Việt và Anh |
| R4 | Tổng kết tuần, rương, lắp hình Codex, tiếng | xem ảnh từng bước, thử ngoại tuyến |
| R5 | `npm test`, `thu-offline`, `thu-back`; xin Sếp rồi mới đưa máy chủ và web lên | kiểm lại trên web thật |

R1 đến R3 dùng huy hiệu SVG hiện có nên không phải chờ Codex.
