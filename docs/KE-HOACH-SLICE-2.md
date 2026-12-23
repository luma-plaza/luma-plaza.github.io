# LUMA SLICE vòng 2: kế hoạch nâng cấp (24/12/2026, Sếp duyệt hướng B ngày 24/12)

## 1. Mục tiêu
Ván nào cũng có lúc hồi hộp và lúc đã tay, từ phút đầu tới phút cuối; nhìn sang như Card và ROE. Giữ nguyên 3 chế độ, 12 phép, 6 cặp ghép, 10 loại quả.

Hỏng nếu: chém trễ hơn bây giờ, thua oan, màn rối hơn, hoặc Vàng mỗi phút tăng.

## 2. Đang yếu ở đâu
Số liệu là máy tự chơi (`node tools/mo-phong-slice.js`, 40 ván mỗi mức), chưa phải người thật.

| Chỗ yếu | Bằng chứng |
|---|---|
| Người giỏi chơi mãi không thua | Vô tận: 17/40 ván giỏi chạm trần 15 phút |
| Cầu gai chưa đáng sợ | Mất tim vì gai chỉ 1% (mới), 4% (vừa), 15% (giỏi); phần còn lại là rớt quả |
| Đợt nào cũng giống đợt nào | Quả luôn ném ngẫu nhiên, chỉ khác số lượng và tốc độ (`soanLoat`) |
| Bốn trùm chơi y như nhau | Cùng đứng yên giữa màn 5 giây, chỉ khác hình và máu (`vaoTrum`) |
| Nửa quả như miếng dán tròn | Mã luôn ngửa mặt cắt về phía người chơi, nên nhiều quả thành một đống đĩa |
| Màn rối khi đông | Vệt nước dừa thành mảng xám; chữ combo chìm sau quả và dạt sát mép; quả bay lẫn vào hàng phép ở đáy |
| Màn chờ và màn kết quả còn trơn | Tên game là chữ thường, chưa có ảnh Codex (`docs/YEU-CAU-CODEX-SLICE.md` chưa giao); hết ván không thấy lại bộ phép của mình |

## 3. Các hướng
| | Được | Mất |
|---|---|---|
| A. Chỉ đánh bóng hình, tiếng, màn phụ | Ít rủi ro | Ván vẫn đều đều, người giỏi vẫn chơi mãi |
| **B. Đánh bóng, cộng nhịp ván và trùm (đề xuất)** | Sửa đúng lý do chán, không thêm chế độ hay phép | Phải cân lại độ khó và mốc Vàng |
| C. Mở rộng: đấu bạn, lưỡi dao bán ở Shop | Nhiều cái mới | Phần gốc chưa chắc; động tới máy chủ và Shop |

C để vòng sau, khi Sếp đã ưng cảm giác chơi.

## 4. Làm gì (theo hướng B)
**Nhịp ván**
- Thêm 6 kiểu ném có chủ ý: hàng ngang, quạt, cột, đuổi nhau, hai bên giao nhau, chùm quanh gai. Xen với ném ngẫu nhiên.
- Mỗi đợt có hình cung: mở nhẹ, dồn dần, 3 giây cuối là loạt lớn để chém combo.
- Gai xuất hiện ở chỗ phải chọn đường chém. Vẫn giữ luật báo trước 0,6 giây và không bao giờ che quả.
- Từ đợt 10 khó lên rõ hơn.

**Trùm: mỗi con một nết**
- Dưa hấu: đứng yên, để học cách đánh.
- Xoài: lắc qua lại.
- Thanh long: xoay, có lúc xòe vảy, chém lúc đó không ăn đòn (không mất tim).
- Cam: bóc từng lớp vỏ, lớp cuối nhỏ và nhanh.

**Hình và cảm giác**
- Nửa quả lật và xoay thật, thấy cả vỏ lẫn ruột.
- Vệt nước dừa và pha lê dịu lại; vệt cũ mờ nhanh hơn khi sân đông.
- Chữ combo luôn nằm trên quả và trong khung.
- Hàng phép mờ đi khi có quả bay qua.

**Màn phụ**
- Màn chờ: logo và nền thật.
- Màn kết quả: hiện bộ phép và cặp ghép của ván vừa rồi, cạnh kỷ lục.

**Tiếng**
- Mỗi trùm một tiếng riêng, thêm tiếng dồn ở loạt cuối đợt, cân lại độ to giữa các tiếng.

## 5. Chia việc
Opus 5.6 (phiên này) điều hành, giao việc, xem lại mọi phần trước khi gộp. Phiên phụ chỉ sửa đúng tệp của mình.

| Việc | Ai | Tệp | Vì sao |
|---|---|---|---|
| Nhịp ván, trùm, cân độ khó và Vàng | **Opus** | `slice/core/slice.js` | Quyết định game hay hay dở, sai là hỏng cả Thử thách ngày |
| Nửa quả, vệt nước, chữ combo, trùm trên màn | **Opus** | `slice/game/slice.js`, `canh.js`, `qua.js` | Cần mắt và cảm giác tay |
| P1. Màn chờ, màn kết quả, bản dịch Anh | Sonnet 5.6 | `slice/game/giao-dien.js`, `giao-dien.css`, `slice/lang/en.js` | Có mẫu và luật giao diện sẵn |
| P2. Tiếng | Sonnet 5.6 | `slice/game/tieng.js`, `slice/audio/`, `slice/tools/lam_tieng.py` | Có công cụ sẵn, đo được |
| P3. Bài thử lõi, máy tự chơi, bài chụp ảnh | Sonnet 5.6 | `slice/selftest.js`, `tools/mo-phong-slice.js`, `tools/xem-slice.js` | Làm theo luật Opus đã chốt |
| P4. Chụp ba cỡ hai ngôn ngữ, chạy các bài kiểm, cập nhật bảng Vàng | Haiku 5.5 | `docs/KINH-TE-VANG.md` | Việc lặp, có đáp án đúng sai |
| Ảnh nền, logo, biểu tượng phép | Codex | `nguon/codex-slice-20261223/` | Yêu cầu đã viết sẵn; chưa có ảnh thì vẫn làm tiếp với hình hiện tại |

## 6. Thứ tự
1. **Đợt 1, chơi thử:** Opus làm nhịp ván, trùm, nửa quả. Cùng lúc P1 và P2 chạy ở hai phiên phụ.
2. **Dừng cho Sếp chém thử** trên điện thoại. Chỉnh theo lời Sếp.
3. **Đợt 2, chắc tay:** P3 viết bài thử theo luật đã chốt; Opus cân độ khó và mốc Vàng.
4. **Đợt 3, gộp:** P4 chạy kiểm, Opus soi ảnh và sửa lần cuối, rồi xin Sếp cho lên web.

Nhánh `slice-2`, thư mục riêng, tách từ `master`. Phiên Vua Rạn đang sửa `kit/quests.js` và `selftest.js` gốc nên vòng này không động vào hai tệp đó. Máy chủ không đổi.

## 7. Đạt khi
- Vô tận, máy tự chơi mức giỏi: trung vị 5 đến 7 phút, không quá 2/40 ván chạm trần 15 phút. Mức mới không ngắn hơn bây giờ (0:55).
- Mất tim vì gai: mức vừa 15 đến 25%, mức giỏi 25 đến 40%.
- Vàng mỗi phút không cao hơn bây giờ (Vô tận 1,0 / 1,2 / 0,6).
- Thử thách ngày: cùng ngày thì ai cũng gặp đúng một loạt quả. Kỷ lục cũ của người chơi còn nguyên.
- Khung hình không tệ hơn số đo trước khi sửa (`node tools/xem-slice.js <thư-mục> nhip`).
- `npm test`, `thu-back`, `thu-xem` slice, `thu-offline`, `dem-nut-vang`, audit ba cỡ: đạt.
- Cảm giác tay, tiếng và độ mượt trên máy thật: chỉ Sếp thử được.

## 8. Không làm vòng này
Đấu bạn, bán lưỡi dao, thêm phép, thêm chế độ, đổi máy chủ.
