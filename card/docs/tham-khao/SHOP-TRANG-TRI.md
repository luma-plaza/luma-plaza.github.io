# Shop trang trí + tự phối giao diện — bản thiết kế (19/12/2026, Sếp đã duyệt)

**Đã làm (v0.11.0)** gồm ví Ngân Lượng (`wallet.js`), 4 ô phối đồ, 22 món (`themes.js`: 7 mặt bàn, 6 bộ quân, 5 nền, 4 hiệu ứng), Cửa hàng có xem thử, thưởng cuối ván, quà đăng nhập 7 ngày, 3 nhiệm vụ và rương. Thành tích và cửa hàng xoay vòng còn chờ làm.

Mục tiêu: cho vui, có thứ để "cày". **Chỉ đồ trang trí, không ảnh hưởng thắng thua.** Không nạp tiền thật, không quảng cáo, mọi thứ lưu trong máy (giữ đúng chính sách riêng tư hiện tại). Game chơi ngoại tuyến, nên người chơi có thể tự sửa dữ liệu để gian lận. Chấp nhận điều đó vì không có xếp hạng online.

## 1. Tiền trong game: **Ngân Lượng** (biểu tượng nén bạc 銀)
| Cách kiếm | Ngân Lượng |
|---|---|
| Thắng máy Dễ / Vừa | 30 / 60 |
| Hòa máy | 15 |
| Thua (có đánh ≥ 10 nước) | 10, để người mới không trắng tay |
| Ván 2 người cùng máy (xong ván) | 15, tối đa 5 ván/ngày, chống bấm cày |
| Thắng bằng chiếu bí (không phải đối thủ đầu hàng) | +10 |
| Dùng chiêu Tướng trong ván thắng | +5 |
| Quà đăng nhập ngày 1→7 (liên tục) | 20, 25, 30, 35, 40, 50, 100 (ngày 7 tặng thêm 1 rương nhỏ) |
| Nhiệm vụ ngày (3 cái, đổi lúc 0 giờ). Mỗi ngày chọn một Tướng, một quân để ăn quân địch và một mục tiêu địa hình. Tính tiến độ khi kết thúc ván với máy. | 40 mỗi nhiệm vụ |
| Thành tích lần đầu (thắng ván đầu, thắng 10 ván máy Vừa, chiếu bí trong 20 nước, dùng đủ 6 Tướng…) | 50–300 |

Nhịp ước tính cho người chơi đều tay, khoảng 5 ván/ngày, thắng 50% ở mức Vừa: khoảng 150 (ván) + 120 (nhiệm vụ) + 40 (đăng nhập) ≈ **300 Ngân Lượng/ngày**.

## 2. Tự phối giao diện: 4 ô trang bị độc lập
Người chơi chọn riêng từng phần, ghép bộ nào cũng được. 2D và 3D dùng **cùng một bộ chất liệu** cho mỗi món, nên nhìn giống nhau ở cả hai chế độ.

| Ô | Mặc định (miễn phí) | Món trong shop |
|---|---|---|
| **Mặt bàn** | Hắc Thạch (cẩm thạch đen, chỉ vàng) | Giấy Dó cổ · Sơn Mài Son · Ngọc Bích · Gỗ Hoàng Đàn · Bạch Ngọc (trắng, chỉ đen) · Đồng Thau chạm |
| **Bộ quân** | Ngọc Trắng / Hắc Thạch | Gỗ khắc cổ · Sứ Thanh Hoa · Đồng đỏ / Đồng đen · Phỉ Thúy / Mã Não · Vàng ròng / Bạc |
| **Nền màn hình** | Thủy mặc đen trắng | Sơn thủy bình minh · Trăng thu · Tuyết Hoàng Sơn · Cung điện đêm (ảnh dọc do Codex vẽ) |
| **Hiệu ứng ăn quân** | Bụi đá | Hoa đào rơi · Mực loang · Lửa son · Sấm sét (âm thanh riêng) |

Thêm ô phụ (sau này): khung ảnh đại diện, ấn thắng (勝 kiểu khác), nhạc nền.

## 3. Bảng giá (Ngân Lượng)
| Bậc | Giá | Ví dụ | Số ngày cày ≈ |
|---|---|---|---|
| Thường | 300 | Hiệu ứng Mực loang, nền Trăng thu | 1 ngày |
| Quý | 800 | Mặt bàn Giấy Dó, bộ quân Gỗ khắc | 2–3 ngày |
| Hiếm | 1.800 | Sơn Mài Son, Sứ Thanh Hoa, Sấm sét | 6 ngày |
| Huyền thoại | 4.000 | Vàng ròng / Bạc, Đồng Thau chạm | khoảng 2 tuần |

Tổng giá cả shop đợt đầu (khoảng 20 món) ≈ 30.000. Người chơi đều tay mất khoảng 3 tháng để mua hết, đủ để có mục tiêu lâu dài.

- **Shop xoay vòng:** mỗi ngày 4 món giảm 20%. Món Huyền thoại chỉ xuất hiện trong ô "Hôm nay" vài ngày một lần, tạo cảm giác chờ đợi.
- **Rương** giá 500 lượng hoặc dùng lượt miễn phí từ quà ngày 7. Mỗi lượt mở nhận một món còn thiếu. Trọng số gốc là Thường 70, Quý 22, Hiếm 7, Huyền thoại 1. Bậc hết món được loại khỏi lượt quay. Sau chín rương không ra Hiếm trở lên, rương kế tiếp bảo đảm Hiếm trở lên nếu còn món. Đã đủ bộ thì nhận 300 lượng.

## 4. Màn hình (dọc, gọn, chạm giữ để xem)
- **Màn chính** thêm 2 nút: **Shop** (biểu tượng 寶) và **Tủ đồ** (衣). Góc trên hiện số Ngân Lượng.
- **Shop:** lưới thẻ 2 cột. Mỗi thẻ là ảnh xem trước thật (chụp bàn/quân bằng chính bộ vẽ của game) và giá. Chạm thẻ thì mở xem lớn: bàn cờ mẫu xoay nhẹ trong 3D, nút **Mua**.
- **Tủ đồ:** 4 tab theo 4 ô trang bị. Chạm món là thấy ngay bàn mẫu đổi theo, bấm **Dùng**.
- **Cuối ván:** màn kết quả hiện "+60 銀" bay vào ví, kèm tiến độ nhiệm vụ ngày.

## 5. Cách làm trong mã
- Tách màu và chất liệu thành **bộ chủ đề** (`themes.js`). Mỗi mặt bàn hoặc bộ quân là một bảng thông số: màu nền, vân, màu lưới, gradient quân, màu chữ, độ bóng 3D. Cả 2D (SVG) lẫn 3D (three.js) cùng đọc bảng này, nên đổi một chỗ là ra cả hai.
- `wallet.js`: Ngân Lượng, đồ đã mua, đồ đang dùng, nhiệm vụ, chuỗi đăng nhập (lưu localStorage, có kiểm tổng để phát hiện sửa tay đơn giản).
- Luật cờ và AI không đổi, 163 test giữ nguyên. Thêm test cho ví: cộng/trừ, không mua khi thiếu tiền, rương có bảo hiểm.
- Ảnh cần Codex: 4 nền dọc 1080×2400, biểu tượng Ngân Lượng, biểu tượng rương (bổ sung vào `docs/YEU-CAU-CODEX.md`).

## 6. Thứ tự làm đề xuất
1. Hệ chủ đề + Tủ đồ với 3 bộ có sẵn để thử phối (Hắc Thạch, Sơn Mài vàng lá, Giấy Dó cổ). Làm trước, vì đây cũng là nền cho shop.
2. Ví + thưởng cuối ván + Shop mua thẳng.
3. Nhiệm vụ ngày, đăng nhập, thành tích.
4. Rương, shop xoay vòng, thêm món.
