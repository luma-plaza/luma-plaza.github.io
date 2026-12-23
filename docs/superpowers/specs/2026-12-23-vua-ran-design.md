# Vua Rạn: thiết kế (23/12/2026, SẾP DUYỆT 23/12)

## 1. Vì sao, thế nào là đạt
Sếp muốn Reef có thêm lối chơi lấy ý từ game cá lớn nuốt cá bé: giữ cái hay, nâng cấp, bỏ cái dở. Đứng cạnh Nuôi cá và Giữ Rạn.
Đạt: hiểu ngay không cần đọc; lớn lên thấy rõ thế giới nhỏ lại; mỗi ván một kiểu; bị đớp thì biết vì sao.
Hỏng: chết oan vì chạm nhẹ; không biết con nào ăn được; ngón tay che cá; giật hình.

## 2. Phương án
| | Được | Mất |
|---|---|---|
| **A. Ván 3–4 phút, chọn loài tiến hóa (Sếp duyệt)** | Ván nào cũng khác, dùng lại hình Reef | Phải cân nhiều loài |
| B. Nhiều màn cổ điển | Dễ làm | Nhanh chán, giống bản gốc |
| C. Đấu trường nhiều cá như thật | Đông vui | Tốn nhất, khó công bằng |

## 3. Luật
- **Bơi:** kéo ngón tay ở bất cứ đâu, cá bơi theo hướng kéo. Vuốt nhanh rồi nhả, hoặc chạm nhanh, là **lướt** (hồi khoảng 1 giây).
- **Ăn được** con ngắn hơn 0,86 lần mình. Con dài hơn 1,25 lần mà thuộc loài dữ thì săn mình: viền đỏ. Ở giữa: vô hại hai chiều.
- **Chỉ miệng mới cắn.** Cá dữ áp sát, há miệng báo trước ít nhất 0,45 giây, rồi lao thẳng một nhát. Chạm thân hay đuôi nó không sao.
- **3 tim.** Bị đớp: mất 1 tim, mất một phần sức lớn, văng 5 mảnh mồi nhặt lại được. Lên bậc hồi 1 tim.
- **Chuỗi:** ăn liền trong 1,6 giây thì điểm nhân dần. **Cuồng ăn:** đầy thanh thì 6 giây nuốt được con lớn hơn mình một cỡ (trừ cá mập).
- **Lên bậc:** dừng ván, chọn 1 trong 2 loài; camera lùi ra.

| Bậc | Loài | Khả năng |
|---|---|---|
| 1 | Bảy Màu | |
| 2 | Neon / Cá Vàng | Ba cá con ăn cùng / hút mồi nhỏ trước mặt |
| 3 | Betta / Thiên Thần | Lướt cắn được cá bằng cỡ / nấp trong rong thì không bị thấy |
| 4 | Koi / Cá Đĩa | Giữ chuỗi lâu / chuỗi dài hồi tim |
| 5 | Cá Rồng / Cá Nhồng | Lướt xa / phóng xuyên đàn |
| 6 | Cá Mập | Đánh Chúa vực: né đèn mồi, cắn đuôi ba lần |

Bốn tầng: rạn san hô, rừng tảo, xác tàu, vực sâu (vẫn nhìn rõ). Cá nuôi có màu vàng, cầu vồng thì mang màu đó vào, chỉ để đẹp.

## 4. Chế độ và Vàng
Lên ngôi (chính), Cuồng ăn 90 giây, Thử thách ngày. Trần riêng 60 Vàng/ngày.

## 5. Ba đợt
1. **Bản chơi thử:** 2 tầng, 3 bậc, chọn loài, Cuồng ăn, cá mập. Đầy bậc 3 thì hóa **Vua Rạn**, quay lại nuốt chính con cá mập (cắn ba lần) là thắng. Chưa có Vàng, chưa có ở cửa Reef. Dừng để Sếp bơi thử.
2. Đủ 4 tầng, 6 bậc, Chúa vực, 3 chế độ, Vàng, hình Codex, tiếng.
3. Nối cửa Reef và Plaza, xin Sếp rồi mới lên web.

## 6. Kỹ thuật
`fish/vua.html`; luật thuần `fish/core/vua.js` (Node, có hạt giống, trạng thái chỉ gồm số/chuỗi/mảng để gửi cho người xem); `fish/game/vua-ve.js` vẽ; `fish/game/vua.js` màn và tay; `fish/game/vua.css`. Tiếng dùng `ran-tieng.js`. Lưu `lpVuaState`. Cá người chơi vẽ 3D (`ca3d.js`), cá khác là tranh nướng sẵn thành khung vẫy đuôi để nhẹ máy.

## 7. Bản đã làm (Đợt 2, 3), khác thiết kế ở đâu
- **Khả năng cộng dồn:** lên bậc vẫn giữ khả năng loài cũ, nên 16 đường tiến hóa ra 16 con cá khác nhau.
- **Càng sâu càng đáng:** mỗi tầng sâu thêm 15% điểm và sức lớn; ở tầng quá nông so với bậc thì mồi thưa một nửa, sâu quá thì thêm cá dữ.
- **Chúa vực** (dùng hình của Giữ Rạn): đèn mồi hút lại, há miệng 1 giây, lao một nhát (sau lần cắn đầu là hai nhát), mệt khoảng 3 giây thì đuôi sáng. Cắn đuôi ba lần là thắng, mỗi lần cắn hồi một tim.
- **Cuồng ăn 90 giây:** vào thẳng bậc 2, bị đớp mất 5 giây thay cho tim. Kỷ lục riêng.
- **Thử thách ngày:** cả ngày một biển, một trong bốn luật: một tim điểm gấp đôi, biển đói, lướt nhanh lớn chậm, Cuồng ăn 10 giây. Ba mốc: bậc 3, bậc 5, hạ Chúa vực.
- **Vàng:** Lên ngôi 1, 2, 3, 4 theo bậc 3–6, thắng 7. Cuồng ăn 1, 2, 3 ở 60.000, 140.000, 240.000 điểm. Thử thách ngày 3, 4, 5 cho ba mốc, mỗi mốc một lần trong ngày. Trần 60/ngày.
