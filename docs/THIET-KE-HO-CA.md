# LUMA Hồ Cá — thiết kế game con #2 (thay ô "Phiêu lưu")

> [!NOTE]
> Game phụ: mỗi lần mở chơi 1–3 phút, ngày quay lại 3–5 lần. Chỗ **kiếm Vàng ổn định** cho người hết vàng ở Poker. Làm cái vừa hay vừa đơn giản trước, phần sâu để Giai đoạn 2.

## 1. Cảm giác & phong cách
- Một **bể cá kính viền vàng** đặt trong phòng chờ VIP của Sapphire Plaza: nền xanh sapphire đậm, ánh đèn hắt, bong bóng, cá bơi lững lờ. Sang trọng, thư giãn, hợp 16+ (không trẻ con).
- Tên đề xuất: **LUMA Hồ Cá** (tên tiếng Anh nhỏ dưới: *LUMA Reef*). Sếp đổi tùy ý.

## 2. Vòng chơi lõi (cuốn mà đơn giản)

```mermaid
flowchart LR
  A["Mua cá giống (Vàng)"] --> B["Thả vào bể"]
  B --> C["Cho ăn (chạm 1 nút)"]
  C --> D["Cá lớn theo giờ thật"]
  D --> E{"Lúc trưởng thành"}
  E -->|"thường"| F["Bán lấy Vàng + XP"]
  E -->|"may mắn"| G["Cá biến dị hiếm: giá x3/x10"]
  G --> F
  F --> H["Lên cấp: mở cá mới, thêm ô bể"]
  H --> A
```

**Vì sao cuốn:**
1. **Hẹn giờ quay lại**: cá 3 phút để chơi ngay, cá 8–12 giờ để thả qua đêm, nên lúc nào cũng có lý do mở lại.
2. **Hồi hộp lúc cá lớn**: mỗi con trưởng thành có cơ hội ra **biến dị** (Hoàng kim 5%, Cầu vồng 1%). Hồi hộp như mở quà mà không cần tiền thật.
3. **Bộ sưu tập**: sách cá có ô xám cho mỗi loài × 3 màu, ai cũng muốn lấp đầy.
4. **Đơn hàng mỗi ngày**: 3 đơn kiểu "Nhà hàng cần 2 Cá Koi" sẽ thưởng thêm Vàng và cho người chơi mục tiêu rõ ràng mỗi ngày.

## 3. Nội dung bản đầu (MVP)

### 3.1 Loài cá (8 loài, mở dần theo cấp)
| Cá | Mở ở cấp | Giá giống | Lớn trong | Bán | Lời |
|---|---|---|---|---|---|
| Cá Bảy Màu | 1 | 2 | 3 phút | 4 | +2 |
| Cá Vàng | 1 | 5 | 15 phút | 10 | +5 |
| Cá Neon | 2 | 10 | 30 phút | 19 | +9 |
| Cá Betta | 3 | 20 | 1 giờ | 38 | +18 |
| Cá Thiên Thần | 5 | 40 | 2 giờ | 75 | +35 |
| Cá Koi | 7 | 80 | 4 giờ | 150 | +70 |
| Cá Đĩa | 9 | 150 | 8 giờ | 290 | +140 |
| Cá Rồng | 12 | 300 | 12 giờ | 600 | +300 |

- Cá ngắn giờ cho lời mỗi giờ cao nhưng phải bấm nhiều. Cá dài giờ hợp thả lúc ngủ hoặc đi làm.
- **Biến dị** lúc trưởng thành: Hoàng kim 5% (giá ×3), Cầu vồng 1% (giá ×10). Có **thông báo nổi + hiệu ứng lấp lánh** khi ra biến dị.

### 3.2 Cho ăn (lý do quay lại, nhưng không phạt nặng)
- Mỗi con cần **ăn 2 lần** trong đời (ở 1/3 và 2/3 thời gian lớn). Đói thì **chỉ dừng lớn**, **không chết**: game phụ không được làm người chơi bực.
- Một nút **"Cho ăn cả bể"**. Thức ăn miễn phí, chỉ tốn một lần chạm.

### 3.3 Bể & cấp độ
- Bể bắt đầu **4 ô**, mua thêm tới **10 ô** (giá 50 → 100 → 200 → 400 → 800 → 1.500 Vàng).
- Bán cá được **XP** (bằng tiền lời), lên cấp thì mở loài mới. Cấp 1–12 trong bản đầu.

### 3.4 Đơn hàng mỗi ngày
- Sinh **3 đơn/ngày** theo ngày (cùng ngày thì cố định, không đổi được để lấy đơn ngon).
- Mỗi đơn gồm 1–3 con của loài đã mở, có thể đòi 1 con biến dị. Thưởng = giá bán × 1,5 + 10–30 Vàng.
- Xong cả 3 đơn thì thưởng thêm **+20 Vàng**.

### 3.5 Sách cá (bộ sưu tập)
- 8 loài × 3 màu (thường / Hoàng kim / Cầu vồng) = **24 ô**. Lấp đủ 3 màu một loài thì thưởng Vàng một lần.

### 3.6 Nối với Plaza
- Dùng **Vàng chung** (`lpSharedWallet`). Thêm "Chơi mỗi 5 lần bán cá được +1 lượt điểm danh bù", giống Poker đang làm.
- Đi qua ô **"Phiêu lưu" hiện tại** (đổi thành Hồ Cá, ghi **VÀO CHƠI**).

## 4. Kinh tế (giữ cho không vỡ)
- Người chơi chăm khoảng **150–300 Vàng/ngày**, người chơi lướt khoảng 50–100. Điểm danh hiện cho 5–20 Vàng/ngày, nên Hồ Cá sẽ là nguồn Vàng chính, đúng mục tiêu M1.
- Trần cứng giữ nguyên ở máy chủ VAULT: **1.000 Vàng/ngày**.
- Chỉnh đồng hồ máy để ăn gian: bản đầu chấp nhận (trần VAULT chặn). Giai đoạn 2 thì máy chủ ghi giờ thả cá.

## 5. Cấu trúc mã (mở đường cho game sau)
```
fish/
  index.html          giao diện, nối ../kit/kit.css + ví chung
  core/aquarium.js    luật thuần (không chạm DOM): mua, cho ăn, lớn(now), bán, biến dị (rng truyền vào), đơn hàng theo ngày, cấp
  game/fish.js        vẽ bể, cá bơi (CSS/canvas), nút bấm
  game/fish.css
  selftest.js         test lõi, gắn vào npm test
img/fish/             ảnh cá (8 loài × 3 màu)
```
- Lõi nhận `now` và `rng` từ ngoài nên test được chính xác và sau này dời lên máy chủ dễ.
- Cùng lúc làm **bộ khung game con dùng chung** (ví, hồ sơ, nút về Plaza, sw cache). Nông trại / Đấu trường sau này chỉ cần cắm vào.

## 6. Giai đoạn 2 (khi bản đầu ổn)
- **Ghép đôi** 2 cá trưởng thành ra trứng, tỉ lệ biến dị cao hơn.
- **Đồ trang trí bể** (mua bằng Vàng; vài món tăng tốc lớn 5–10%).
- **Máy cho ăn tự động** (cho ăn khi offline).
- **Mồi đặc biệt từ Poker**: mỗi ván Poker được 1 mồi tăng tốc. Hai game kéo nhau.
- **Khách ghé thăm**: thỉnh thoảng một con cá vàng may mắn bơi ngang, chạm vào được quà.
- Máy chủ xác thực giờ thả và bán cá.

## 7. Chia việc khi Sếp duyệt
| Việc | Ai làm |
|---|---|
| Lõi `aquarium.js` + test, khung game con dùng chung, cân bằng kinh tế | Opus (em) |
| Giao diện bể, hoạt ảnh cá bơi, CSS theo kit | Model nhỏ hơn, em duyệt |
| Ảnh 8 loài cá × 3 màu | Image generator |
| Nối ô Plaza, sw cache, test trình duyệt | Model nhỏ hơn |
