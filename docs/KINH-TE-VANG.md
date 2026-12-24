# Cân đối Vàng toàn Plaza

Lập 22/12/2026 theo yêu cầu của Sếp: thiết kế lại nhiệm vụ, cân thưởng thành tựu, thưởng xứng đáng mà không làm mất giá Vàng.
Bảng số chạy bằng `node tools/mo-phong-vang.js`. Đổi thưởng, trần hoặc giá thì chạy lại rồi sửa tài liệu này.

## Vàng kiếm được mỗi ngày

Số ván mỗi ngày là giả định; mức thưởng, trần và giá đọc từ mã.

| Kiểu người chơi | Trước | Sau | Tăng | Món 300 Vàng | Món 1.800 Vàng |
|---|---|---|---|---|---|
| Ghé chơi, khoảng 15 phút | 9,6 | 9,1 | −5% | 34 ngày | 199 ngày |
| Chơi đều, khoảng 45 phút | 36 | 37 | 2% | 9 ngày | 49 ngày |
| Chăm, khoảng 2 giờ | 82 | 85 | 3% | 4 ngày | 22 ngày |
| Cày hết trần | 147 | 160 | 9% | 2 ngày | 12 ngày |

Phần lớn Vàng đến từ chơi game (trần 100 Vàng/ngày ở mỗi game Blocks, Swim, Bonbon, Slice, ROE, Sếp nâng từ 35 ngày 23/12; 40 Vàng lời ở phần nuôi cá của Reef, 60 ở Giữ Rạn, 60 ở Vua Rạn, 60 ở Bến câu của Phố LUMA). Nhiệm vụ, điểm danh và vòng quay là phần thêm.

Từ 24/12 (tách app, `KE-HOACH-TACH-APP.md`) LUMA World chỉ có Vàng: không còn Card, Chip hay thưởng rank trong World. Bảng trên chưa chạy lại sau khi tách.

## Nhiệm vụ
- **Ngày:** 5 việc, mỗi game một việc; có 6 game nên mỗi ngày lần lượt nghỉ một game. Việc nhẹ 2 Vàng, việc dài hoặc khó 3 Vàng. Từ 23/12 kho việc có thêm Thử thách ngày (Blocks, Swim, Slice, ROE), đấu bot, Đua cá, trùm quả, thắng ván ROE; tổng Vàng một ngày không đổi. Xong 3 việc mở rương +2, xong 5 việc mở rương +3.
- **Tuần:** 4 việc, thứ Hai đổi, tổng 24 Vàng: xong 12 việc ngày (8); 15 ván Blocks, 15 ván Slice hoặc 15 lượt Swim (6, thay chỗ việc Card từ 24/12); Swim, Blocks hoặc Slice (5); Bonbon, Reef, ROE hoặc Giữ Rạn (5). Ba nhóm sau giữ nguyên thứ tự để người đang làm dở không bị đổi việc.
- Thưởng đã xong mà quên nhận được giữ lại, không mất khi sang ngày.

## Hành trình tân thủ
8 việc, 9 Vàng, xong hết thêm 3, một lần (việc ghé Card bỏ ngày 24/12). Bonbon, Slice, ROE thêm ngày 23/12; ai đã nhận hết bộ cũ thì không bật lại.

## Thành tựu
92 mục, tổng 870 Vàng, nhận một lần (từ 24/12, sau khi bỏ 21 mục của LUMA CARD). 2 mục Ngôi 2 (10) và Ngôi 3 (20) của Vua Rạn thêm 24/12. 2 mục của Vua Rạn (15 Vàng) và 23 mục (177 Vàng), đều thêm 23/12, dành cho các chế độ mới: Ultra, đấu bot, đấu bạn, Đua cá, Nước rút, Đấu đầu bếp, Giờ vàng, Hầm, Tiệm, Khay câu đố, ghép đôi phép, kỹ năng cá ROE, sao Giữ Rạn, Biển đêm. Mức theo công sức: làm quen 2, quen tay 5, chăm 10, giỏi 20, rất khó 30–40.
Ai đã nhận thành tựu Card thì giữ Vàng. "Chơi thử đủ 7 game" thành 6 game.

## Vòng quay và Rương (24/12)
Bỏ ô Chip, chỉ còn Vàng. Luật đặt ra: Vàng trung bình một lượt không tăng quá 10% so với phần Vàng trước đó.

| | Trước | Sau | Tăng |
|---|---|---|---|
| Vòng quay | +1 30%, 5.000 Chip 28%, +2 20%, +3 12%, +5 7%, +10 3%: **1,71 Vàng** | +1 63% (hai ô 35% và 28%), +2 20%, +3 10%, +5 4%, +10 3%: **1,83 Vàng** | 7% |
| Ba rương | +1, +2, 8.000 Chip, chọn một: **1,00 Vàng** | một phần tư số ngày (25%) bộ là +1, +1, +2; còn lại +1, +1, +1: **1,083 Vàng** | 8,3% |

Phép tính vòng quay: trước 1×0,30 + 2×0,20 + 3×0,12 + 5×0,07 + 10×0,03 = 1,71; sau 1×0,63 + 2×0,20 + 3×0,10 + 5×0,04 + 10×0,03 = 1,83. Rương: trước (1 + 2 + 0) / 3 = 1; sau 0,75×1 + 0,25×(4/3) = 1,083. Người chơi mất phần Chip, vì Chip thuộc LUMA CARD.

## Blocks: mọi chế độ đều có Vàng (Sếp duyệt 23/12)
Nằm chung trong trần 100/ngày của Blocks. Hằng số ở đầu `blocks/core/tetris.js`.

| Chế độ | Vàng cả ván |
|---|---|
| Marathon | 1.500 / 4.000 / 8.000 / 15.000 / 30.000 / 60.000 điểm: 1 / 2 / 3 / 4 / 5 / 6 |
| Thử thách ngày | gấp đôi Marathon, tối đa 12, một lượt mỗi ngày |
| Sprint | 20 hàng: 1; xong 40 hàng: 2, dưới 2:30 là 3, dưới 1:30 là 4 |
| Ultra | 3.000 / 8.000 / 20.000 / 40.000 điểm: 1 / 2 / 3 / 4 |
| Thư giãn | mỗi 25 hàng 1, tối đa 10 mỗi ngày |
| Đấu bot | thắng Dễ / Vừa / Khó 2 / 3 / 5, thua 1, tối đa 5 trận mỗi ngày |
| Đấu bạn | thắng 3, thua 1, tối đa 3 trận mỗi ngày |

Trận đấu chỉ có Vàng khi tự xóa ít nhất 10 hàng. Máy tự chơi (24 ván mỗi chế độ) cho khoảng 0,4–0,9 Vàng mỗi phút với tay yếu, 0,9–1,7 với tay vừa; chưa đo với người thật. Kiểm trên trang: `node tools/thu-vang-blocks.js <thư-mục-ảnh> 390x844`.

## Swim (cân lại 22/12)
Mốc ngọc trai cũ 15/35/60/100 quá dễ, người mới nhặt hơn 90 viên một ván, nên Swim trả 2,6–3,6 Vàng mỗi phút trong khi Blocks trả 0,7–0,9. Mốc mới 80/200/400 ngọc, mỗi mốc thêm 1 Vàng; mốc quãng đường và trần 35 giữ nguyên. Đo bằng máy tự chơi (`node tools/mo-phong-van.js`): 2,9 / 4,2 / 5,5 Vàng một ván cho tay mới / vừa / giỏi, khoảng 2 Vàng mỗi phút.
Cùng ngày, tốc độ bơi được cho tăng tiếp sau 1.680 m: cứ 700 m thêm 1 m/giây, trần 32 (trước đứng ở 26). Ván của tay giỏi ngắn lại khoảng 12%.
Bảng ở trên đã tính cả mốc mới này; cột Trước là mức trước mọi thay đổi ngày 22/12.

**Mọi chế độ đều trả Vàng (Sếp yêu cầu 23/12), trần ngày của Swim từ 35 lên 100.** Mức cân quanh 2 Vàng mỗi phút, bằng Bơi xa; bảng mức và số đo ở mục 5 `KE-HOACH-SWIM-4.md`, chạy lại bằng `node tools/mo-phong-van.js 24 che`. Tóm tắt: Đua cá 1 đến 5 theo hạng, bỏ giới hạn 3 trận; Nước rút 1 đến 3; Săn ngọc 1 đến 4; Hành trình 1 đến 3 mỗi lần về đích, thêm 1 mỗi sao mới (cả đời 90); Bơi xa quá 4.500 m thì cứ 2.000 m thêm 1. Chơi liên tục khoảng 45 phút mới chạm trần (trước khoảng 17 phút).

## Đổi Chip ra Vàng (23/12)
Sếp chốt: phí 10%, trần 100 Vàng/ngày. 33.000 Chip = 10 Vàng, 165.000 = 50, 330.000 = 100. Cùng lúc bỏ ưu đãi gói lớn: mọi gói 1 Vàng = 3.000 Chip (gói 5 từ 16.000 còn 15.000, gói 20 từ 70.000 còn 60.000). Bảng ở trên và `mo-phong-vang.js` chưa tính phần này.

## Bonbon: các chế độ (23/12)
Trần chung 100 Vàng/ngày. Chi tiết và số đo: `docs/KE-HOACH-BONBON-4.md`.

| Chế độ | Vàng |
|---|---|
| Hành trình | 1 mỗi sao mới (80 màn, cả đời 240); thắng lại không thêm sao 1, tối đa 10 lần/ngày |
| Thử thách ngày | 6, một lần/ngày |
| Đấu đầu bếp | thắng 2/3/5, thua 1, 5 trận/ngày |
| Giờ vàng | 1–4 mỗi ván theo điểm |
| Hầm sô-cô-la | 1–6 mỗi ván theo mét |
| Tiệm đông khách | mốc ngày 2/3/5; ván sau 1–3 theo số khách |
| Khay câu đố | 1 mỗi câu, một lần |

Giờ vàng và Hầm trả khoảng 1 Vàng/phút với người chơi vừa, nên chơi nhiều vẫn tới được trần. `mo-phong-vang.js` chưa tính các chế độ này.

## LUMA SLICE (23/12, bản thử)
Trần 100 Vàng/ngày chung ba chế độ. Mỗi mốc điểm thêm 1 Vàng (`MOC` ở `slice/core/slice.js`):
| Chế độ | Mốc điểm | Máy tự chơi, Vàng mỗi phút (mới / vừa / giỏi) |
|---|---|---|
| Vô tận | 150, 1.800, 6.500, 16.000, 45.000, 110.000 | 1,0 / 1,3 / 0,8 |
| 60 giây | 500, 2.000, 6.500, 12.000 | 1,0 / 1,8 / 3,3 (đo sau khi có chém mảnh) |
| Thử thách ngày | như Vô tận, trả gấp đôi, tối đa 6, một lượt mỗi ngày | không tính theo phút |
Đo bằng `node tools/mo-phong-slice.js`: giả lập, chưa phải người thật.

## LUMA ROE (23/12)
Trần chung 100 Vàng/ngày. Mốc và thưởng đọc từ `roe/core/roe.js`.

| Chế độ | Vàng |
|---|---|
| Vô tận | 4.000 / 10.000 / 18.000 / 28.000 / 40.000 / 60.000 điểm: 1 / 2 / 3 / 4 / 5 / 6 mỗi ván |
| Thử thách ngày | gấp đôi Vô tận, tối đa 12, một lượt mỗi ngày |
| Giải đố | 1 mỗi sao mới (30 màn, cả đời 90) |
| Đấu bot | thắng Dễ / Vừa / Khó 2 / 3 / 5, thua 1, tối đa 5 trận mỗi ngày (phải tự làm nở từ 20 trứng) |

Máy tự chơi Vô tận (`node roe/tools/mo-phong.js`, chưa đo với người thật): tay yếu khoảng 14.000 điểm, 2,1 Vàng một ván, 0,9 Vàng mỗi phút; tay vừa 38.700 điểm, 4,3 Vàng, 1,4 mỗi phút; tay giỏi 50.800 điểm, 5,1 Vàng, 1,5 mỗi phút. Có kỹ năng cá thì tay vừa được 0,9–1,8 Vàng mỗi phút (cao nhất Cá Vàng). Đấu bot tay vừa: thắng Dễ 21/24, Vừa 10/24, Khó 5/24 ván, mỗi ván khoảng 1–2 phút.
Thành tựu 9 mục, 97 Vàng. `mo-phong-vang.js` mới cộng ROE vào trần lý thuyết, chưa tính vào bốn kiểu người chơi.

## Phố LUMA (24/12, chưa lên web)
**Bến câu**, trần riêng 60 Vàng/ngày. Mỗi con được 2 đến 10 điểm tùy loài, Vàng Kim nhân 3, Cầu Vồng nhân 8; đủ 10 điểm đổi 1 Vàng, điểm lẻ để dành. Máy tự câu 400 phút mỗi mức tay (`node pho/tools/mo-phong-cau.js`):

| Tay | Vàng mỗi phút | Cá mỗi phút | Sổng | Hết trần sau |
|---|---|---|---|---|
| Mới | 1,0 | 2,6 | 20% | 58 phút |
| Quen | 1,2 | 2,9 | 12% | 51 phút |
| Giỏi | 1,5 | 2,2 | 21% (nhắm cá to) | 41 phút |

Hết trần vẫn câu và ghi Sổ cá, không có Vàng. Chưa đo với người thật. **Chỗ tiêu:** Tiệm thời trang đủ bộ 1.740 Vàng, nội thất căn hộ đủ bộ 2.775 Vàng, đều chỉ để ngắm. Bảng thu nhập ở đầu tài liệu chưa tính Bến câu.

## Cấp Plaza (24/12)
Sếp chốt: cấp lên đều từ mọi game, mọi chế độ. Trước đó chỉ ván Card và điểm danh có điểm. Từ khi tách app, điểm Card đã có được chốt ở `lpQuests.pk` và không tăng nữa, nên không ai bị tụt cấp. Công thức ở `expCua` trong `kit/quests.js`, đọc từ bản lưu của game nên những gì đã chơi trước đây cũng được tính. Mốc cân: khoảng 2 điểm mỗi phút chơi; cấp L cần 5 × (L − 1)² điểm.

| Game | Điểm |
|---|---|
| Card (đã tách) | số ván đã chơi lúc tách, không tăng nữa |
| Blocks (mọi chế độ) | 1 mỗi ván + 1 mỗi 10 hàng |
| Swim (mọi chế độ) | 1 mỗi lượt + 1 mỗi 1.000 m |
| Reef | bán cá 1, đơn hàng 2; Giữ Rạn 2 mỗi ván + 0,8 mỗi con thú hạ; Vua Rạn 4 mỗi ván, thắng thêm 2; Bể Cảnh 3 mỗi ngày có chăm (cho ăn, thay nước hoặc lau sạch kính) |
| Bonbon | Hành trình và Thử thách ngày 4 mỗi ván (thắng hay thua), Giờ vàng 5, Hầm 8, Tiệm 8, Đấu đầu bếp 5, câu đố 2 |
| Slice (mọi chế độ) | 1 mỗi ván + 1 mỗi 80 quả |
| ROE (mọi chế độ) | 1 mỗi ván + 1 mỗi 150 trứng |
| Phố LUMA, Bến câu | 0,75 mỗi con cá |
| Điểm danh | 5 mỗi ngày, cộng dồn qua các tháng |

Thời gian ván lấy từ máy tự chơi, tay vừa ra khoảng 1,4 đến 3 điểm mỗi phút; tay giỏi ở Blocks nhanh hơn. Nhịp Card (khoảng 30 giây một ván) và Đấu đầu bếp là ước lượng, chưa đo.

## Giữ nguyên
Trần từng game, giá Shop, điểm danh. Điểm danh bù: mỗi 5 nhiệm vụ ngày xong trong tháng thêm 1 lượt (trước tính theo 5 ván Card), tối đa như cũ.

## Thưởng Rank
Rank 20–9 được nâng Vàng ngày 22/12/2026: hạng 1 của rank 20 từ 5 lên 15, rank 16 từ 10 lên 21, rank 12 từ 19 lên 29. Ai vào top 10 cũng được ít nhất 3 Vàng. Rank 8–1 và phần Chip giữ nguyên. Bảng đủ ở `KE-HOACH-RANK.md` mục 5.

## Cần để ý
1. **Người chơi lâu sẽ hết đồ để mua**: Shop Card khoảng 14.450 Vàng, người chăm mua hết trong khoảng 5 tháng.
2. **Vàng tính ở máy người chơi**, máy chủ chỉ chặn 1.000 Vàng một ngày, trong khi trần lý thuyết khoảng 200. Sếp chốt 22/12: tạm giữ 1.000 vì còn thêm nội dung mới.
