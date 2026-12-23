# LUMA ROE: thiết kế (23/12/2026, Sếp chốt "Option 1, trứng cá, nối Reef như Swim, làm cả đi")

## 1. Vì sao, và thế nào là đạt
Mượn ý bắn trứng của Dynomite Deluxe làm game con mới, hợp thế giới cá của Plaza.
Đạt: bắn sướng tay từ phát đầu; ván 2–4 phút; cá nuôi ở Reef đem vào ROE thấy khác nhau thật.
Hỏng: thua vì xui màu; nhìn lẫn với Reef hoặc Swim; giống bản sao game cũ.

## 2. Phương án đã xét
| | Được | Mất |
|---|---|---|
| **1. Bắn trứng cổ điển nâng chất (Sếp chọn)** | Hiểu ngay, một ngón tay | Thể loại quen |
| 2. Bắn trứng phiêu lưu nhiều chặng | Lạ hơn | Ván dài, khó cân |

Cách dựng: canvas 2D, ảnh Codex vẽ, luật thuần có hạt giống. Bỏ 3D: bàn trứng là mặt phẳng, 3D chỉ thêm nặng máy.

## 3. Luật
- Bàn 10 cột so le. Bắn dính vào đàn, từ **3 quả cùng màu** thì nở; quả mất chỗ bám rụng theo cả chùm, điểm gấp đôi.
- **Ngắm hai cách:** chạm lên bàn thì ngắm tới ngón tay; chạm vào ná kéo lùi thì bắn ngược hướng kéo. Nhả là bắn, kéo về dưới ná là hủy. Có vệt ngắm nảy một lần vào vách.
- **Không thua vì xui:** quả trên ná luôn là màu đang có ở phần thấy được; chạm quả chờ để đổi.
- Bắn nở liên tiếp nhân điểm ×1 đến ×5, trượt thì về ×1.
- 6 màu, mỗi màu một dáng cá con bên trong để người khó phân biệt màu vẫn chơi được. Có **trứng đá**: không khớp màu, chỉ rụng hoặc bị nổ.
- **Cá mẹ:** trứng chạm vạch đỏ thì cá mẹ trồi lên, còn 2 giây để gỡ; không kịp thì cá mẹ quẫy đuôi quét bàn, hết ván.
- **Mực con** bơi ngang: bắn trúng được quà (trứng bảy màu, nhum nổ, hoặc dòng nước đứng); để thoát thì nó nhuộm lại 3 quả thấp nhất.

## 4. Chế độ và Vàng (trần chung 100 mỗi ngày)
| Chế độ | Luật | Vàng |
|---|---|---|
| Vô tận | Đàn trứng hạ dần, nhanh dần | theo mốc điểm |
| Giải đố, 30 màn | Số trứng có hạn, dọn sạch bàn, 3 sao | 1 mỗi sao mới |
| Thử thách ngày | Cả Plaza chung một bàn, mỗi ngày một lượt, không kỹ năng cá | gấp đôi Vô tận |
| Đấu bot, 3 mức | Hai bàn song song; nở nhiều thì đẩy đàn trứng bên kia xuống | thắng 2 / 3 / 5, thua 1, tối đa 5 trận mỗi ngày |

Mức chốt bằng máy tự chơi, nhắm 1–2 Vàng mỗi phút.

## 5. Nối Reef: cá nuôi có kỹ năng riêng cho ROE
Như Swim: chỉ cá đang nuôi mới dùng được, đổi cá ở màn chờ, màu biến dị mạnh hơn (cùng hệ số `VARIANT_POWER`). Khác Swim: ở ROE là **kỹ năng bấm**. Cá bơi cạnh ná, trứng nở thì nạp, đầy thì chạm cá để dùng. Thẻ chi tiết cá ở Reef ghi thêm kỹ năng này.

| Cá | Kỹ năng |
|---|---|
| Bảy Màu | Viên kế tiếp hợp mọi màu |
| Cá Vàng | 12 giây điểm gấp đôi |
| Neon | Viên kế tiếp nhuộm các quả quanh nó cùng màu |
| Betta | Viên kế tiếp nổ vùng rộng |
| Thiên Thần | Đẩy cả đàn trứng lên |
| Koi | Đàn trứng đứng yên một lúc |
| Đĩa | Viên kế tiếp xuyên qua, nở mọi quả trên đường |
| Cá Rồng | Quét nở các hàng thấp nhất |

Màu biến dị nạp nhanh hơn. Không dùng ở Giải đố, Thử thách ngày, Đấu bot để công bằng.

## 6. Hình, tiếng
Biển sâu ban đêm, trứng tự phát sáng, khác hẳn Reef và Swim. Hình do Codex vẽ (`docs/YEU-CAU-CODEX-ROE.md`), chưa có hình thì mã tự vẽ thay. `lpPrefs.calm` bỏ rung và chớp. Tiếng tổng hợp bằng WebAudio như Blocks.

## 7. Vào Plaza
Sảnh 3D: bình pha lê đựng ổ trứng phát sáng. Sảnh 2D: một thẻ game. Vàng chung, nhiệm vụ, thành tựu, bảng điểm, hoạt động bạn bè, xem bạn chơi, đường lui, gợi ý, ngoại tuyến, bản tiếng Anh. Nhiệm vụ ngày vẫn 5 việc: tổng Vàng nhiệm vụ không tăng.
LUMA SLICE đang làm song song ở nhánh `slice` và cũng sửa các tệp chung này: khi gộp phải xem lại từng tệp chung.

## 8. Không làm lần này
Đấu bạn trực tiếp (cần thêm phòng đấu ở máy chủ), bán ná trong Shop, tặng cá con về bể.

## 9. Kiểm
Bài thử lõi trong `npm test`; máy tự chơi; audit-ui 360x640, 390x844, 412x915; `thu-back`, `thu-xem`, `thu-offline`, `dem-nut-vang`. Lên web và máy chủ: xin Sếp từng lần.
