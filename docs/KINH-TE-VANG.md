# Cân đối Vàng toàn Plaza

Lập 22/12/2026 theo yêu cầu của Sếp: thiết kế lại nhiệm vụ, cân thưởng thành tựu, thưởng xứng đáng mà không làm mất giá Vàng.
Bảng số chạy bằng `node tools/mo-phong-vang.js`. Đổi thưởng, trần hoặc giá thì chạy lại rồi sửa tài liệu này.

## Vàng kiếm được mỗi ngày

Số ván mỗi ngày là giả định; mức thưởng, trần và giá đọc từ mã.

| Kiểu người chơi | Trước | Sau | Tăng | Món 300 Vàng | Món 1.800 Vàng |
|---|---|---|---|---|---|
| Ghé chơi, khoảng 15 phút | 9,6 | 10,4 | 8% | 29 ngày | 174 ngày |
| Chơi đều, khoảng 45 phút | 36 | 41 | 14% | 8 ngày | 44 ngày |
| Chăm, khoảng 2 giờ | 82 | 95 | 15% | 4 ngày | 19 ngày |
| Cày hết trần | 147 | 160 | 9% | 2 ngày | 12 ngày |

Phần lớn Vàng đến từ chơi game (trần 35 Vàng/ngày ở Blocks, Swim, Bonbon; 40 Vàng lời ở Reef). Nhiệm vụ, điểm danh, vòng quay và rank là phần thêm.

## Nhiệm vụ
- **Ngày:** 5 việc, mỗi game một việc. Việc nhẹ 2 Vàng, việc dài hoặc khó 3 Vàng; việc Card có thêm Chip. Xong 3 việc mở rương +2, xong 5 việc mở rương +3.
- **Tuần:** 4 việc, thứ Hai đổi, tổng 24 Vàng: xong 12 việc ngày (8), Card (6 và 30.000 Chip), Blocks hoặc Swim (5), Reef hoặc Bonbon (5).
- Thưởng đã xong mà quên nhận được giữ lại, không mất khi sang ngày.

## Thành tựu
64 mục, tổng 711 Vàng (trước 406), nhận một lần. Bằng khoảng 5% giá trị Shop Card. Mức theo công sức: làm quen 2, quen tay 5, chăm 10, giỏi 20, rất khó 30–40, rank 1 là 60.
Trang Thành tích trong Card chỉ trả Chip, Vàng nhận ở Plaza. Trước đó 7 mục trả Vàng hai lần nếu nhận ở Plaza trước.

## Giữ nguyên
Trần từng game, giá Shop, đổi Vàng ra Chip, điểm danh, vòng quay.

## Thưởng Rank
Rank 20–9 được nâng Vàng ngày 22/12/2026: hạng 1 của rank 20 từ 5 lên 15, rank 16 từ 10 lên 21, rank 12 từ 19 lên 29. Ai vào top 10 cũng được ít nhất 3 Vàng. Rank 8–1 và phần Chip giữ nguyên. Bảng đủ ở `KE-HOACH-RANK.md` mục 5.

## Cần để ý
1. **Swim trả Vàng nhanh nhất**: khoảng 7 Vàng một ván, Blocks 1–4 Vàng một ván. Trần ngày bằng nhau nên chỉ lệch về tốc độ.
2. **Người chơi lâu sẽ hết đồ để mua**: Shop Card khoảng 14.450 Vàng, người chăm mua hết trong khoảng 5 tháng.
3. **Vàng tính ở máy người chơi**, máy chủ chỉ chặn 1.000 Vàng một ngày, trong khi trần lý thuyết khoảng 200.
