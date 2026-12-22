# Yêu cầu gửi Codex: hình cho hệ Rank của LUMA CARD (22/12/2026)

Giao vào `nguon/codex-rank-20261222/` (tạo nếu chưa có). **Không sửa tệp nào ngoài thư mục đó.** Mỗi nhóm viết sau cùng `GIAO-<nhóm>.md`: danh sách tệp, cỡ thật, alpha thật hay không, lời nhắc đã dùng, điều chưa đạt.

**Bối cảnh:** LUMA CARD là game Poker trên điện thoại dọc, người lớn 16+, sang trọng: đỏ rượu vang, vàng 18K, men đen bóng, ánh đèn ấm. Hệ mới có 20 rank, rank 20 thấp nhất, rank 1 cao nhất, chia thành 5 bậc, mỗi bậc 4 rank. Xem để khớp chất liệu và ánh sáng: `poker/img/frame-crown.webp`, `poker/img/frame-phoenix.webp`, `poker/img/chip.webp`, `poker/img/gold.webp`, `poker/img/bg-lobby.webp`.

**Luật chung:**
- Tác phẩm gốc. Không bắt chước huy hiệu của game khác. **Không chữ, không số, không logo, không watermark, không người.** Số rank do game tự viết đè lên.
- Ảnh có alpha: nền trong suốt thật, không viền trắng hoặc xanh sót, không bóng đổ ra nền. Ánh sáng từ trên trái.
- Vẽ `huy-20`, `huy-12`, `huy-1` trước, thu còn 96 px và 40 px để tự xem. Ba cái phải khác nhau rõ rồi mới vẽ tiếp.

## Nhóm A: huy hiệu rank (ưu tiên nhất, 20 tệp, 1024×1024, alpha)

Tên `huy-20.png` … `huy-1.png`. Huy hiệu kim loại chạm nổi, nhìn chính diện, đối xứng, chiếm 90% khung.
- **Giữa huy hiệu là mặt men tròn, trơn, tối, đường kính khoảng 45% khung, đúng tâm ảnh ở cả 20 tệp**: game viết số rank vào đây. Không đặt hoa văn hay đá quý trong vùng này.
- Cùng một bậc thì cùng kim loại, cùng màu men, cùng dáng gốc. Trong bậc, rank càng cao càng thêm chi tiết theo cột "Tăng dần".
- Khác bậc thì khác cả **dáng viền ngoài**, không chỉ khác màu, để người mù màu vẫn phân biệt.

| Bậc | Rank | Kim loại và men | Dáng gốc | Tăng dần từ rank thấp lên cao trong bậc |
|---|---|---|---|---|
| Đồng | 20, 19, 18, 17 | Đồng đỏ xước nhẹ, men nâu đỏ | Đồng xu tròn dày | viền trơn → viền khía → thêm hai lá → vòng lá đủ |
| Bạc | 16, 15, 14, 13 | Bạc sáng, men xanh đêm | Khiên | khiên trơn → viền kép → cánh nhỏ → cánh xòe |
| Vàng | 12, 11, 10, 9 | Vàng 18K, men đỏ rượu | Mặt trời nhiều tia | tia ngắn → tia dài → thêm ruby → nguyệt quế và ruby |
| Bạch kim | 8, 7, 6, 5 | Bạch kim lạnh, men xanh ngọc đậm | Sao tám cánh | sao trơn → sao kép → thêm ngọc lục bảo → cánh và ngọc |
| Kim cương | 4, 3, 2, 1 | Vàng trắng nạm kim cương, men tím than | Lục giác giác cắt như đá quý | nạm viền → thêm cánh pha lê → thêm vương miện nhỏ → **rank 1: vương miện lớn, cánh xòe, ánh lửa vàng, lộng lẫy hơn hẳn 19 cái kia** |

## Nhóm B: huy hiệu nhỏ ở ghế ngồi (5 tệp, 512×512, alpha)

`nho-dong.png`, `nho-bac.png`, `nho-vang.png`, `nho-bachkim.png`, `nho-kimcuong.png`. Bản rút gọn của năm bậc trên, hiện chỉ **24 đến 28 px** cạnh ảnh người chơi. Hình khối thật gọn, viền dày, đúng dáng gốc của bậc, mặt men trơn chiếm khoảng 65% đường kính để viết số. Không cánh, không lá, không đá nhỏ.

## Nhóm C: khung ảnh đại diện (6 tệp, 1024×1024, alpha)

Cùng tỉ lệ với `poker/img/frame-crown.webp`: vòng tròn rỗng hoàn toàn ở giữa, **mở tệp đó và khớp đúng cỡ, đúng tâm lỗ tròn**, ngoài vòng cũng trong suốt.
- `khung-dong.png`, `khung-bac.png`, `khung-vang.png`, `khung-bachkim.png`, `khung-kimcuong.png`: thưởng khi lần đầu lên tới bậc đó, theo kim loại và họa tiết của nhóm A.
- `khung-quanquan.png`: khung của người đứng nhất Rank 1 trong tuần, đẹp nhất bộ: vương miện kim cương, nguyệt quế vàng trắng, ánh lửa vàng.

## Nhóm D: rương thưởng tuần (6 tệp, 1024×1024, alpha)

`ruong-1-dong.png`, `ruong-1-mo.png` (hạng 4 đến 10: gỗ gụ, đai đồng), `ruong-2-dong.png`, `ruong-2-mo.png` (hạng 2, 3: men đen, đai vàng), `ruong-3-dong.png`, `ruong-3-mo.png` (hạng 1: vàng 18K nạm ruby). Góc nhìn ba phần tư từ trên. Cặp đóng và mở phải **cùng vị trí, cùng cỡ thân rương** để game đổi ảnh không bị giật. Rương mở có ánh vàng hắt lên, bên trong là đồng vàng và chip, không tràn ra ngoài.

## Nhóm E: cảnh và bục (4 tệp)

1. `nen-rank.png`, dọc 9:16, ít nhất 1024×1792, không alpha: đại sảnh danh vọng ban đêm, cột men đen, rèm nhung đỏ rượu, đèn chùm ở phần trên. **Từ 35% chiều cao trở xuống phải tối, trống, ít chi tiết** vì danh sách nằm đè lên. Không viền, không hoa văn mạnh ở hai mép.
2. `nen-tong-ket.png`, dọc 9:16, không alpha: cùng đại sảnh, luồng đèn rọi từ trên xuống giữa màn, chỗ rọi trống để đặt huy hiệu.
3. `buc.png`, 1536×768, alpha: bục ba bậc men đen viền vàng cho hạng 2, 1, 3 (giữa cao nhất), nhìn chính diện, mặt trước trơn để viết chữ.
4. `hao-quang.png`, 1024×1024, alpha: vầng hào quang vàng tỏa tròn đều quanh tâm, mềm, để xoay phía sau huy hiệu lúc lên rank.

## Nhóm F: biểu tượng (3 tệp, 512×512, alpha)

Hiện khoảng 24 px, hình khối đặc, đọc được ngay.
- `len.png`: mũi tên lên, cánh kép, vàng 18K.
- `giu.png`: dấu ngang bo tròn, bạc.
- `tut.png`: mũi tên xuống, đồng xỉn sắc đỏ rượu.

Tổng cộng 44 tệp. Thứ tự làm: A, B, C, E, D, F.
