# Bảng điểm mới (Sếp duyệt 23/12/2026)

**Vì sao:** bảng cũ thiếu Card và Reef, nhìn nhạt, không có gì để bấm, đông bạn thì không thấy hàng của mình.

**Hướng đã chọn:** chỉ so với bạn bè, dùng số liệu máy chủ đã có (`STAT_KEYS`), không sửa máy chủ.
Hướng bỏ lại: bảng top tuần toàn Plaza. Đông vui hơn nhưng phải làm thêm ở máy chủ, và điểm do máy người chơi gửi nên dễ bị gian lận.

**Thiết kế:**
- Hàng trên chọn 5 game bằng biểu tượng (nhấn giữ ra tên). Card: Rank, Chip, Pot thắng, Số ván. Reef: Cấp bể, Cá đã bán. Blocks, Swim, Bonbon giữ các mục cũ.
- Ba người đầu đứng trên bục (`poker/img/rk-buc.webp`), hạng 1 đội vương miện. Khung, huy hiệu rank hiện ở mọi ảnh, bạn online có chấm xanh.
- Chạm vào bạn mở thẻ của bạn đó; Back về đúng mục đang xem.
- Hàng của mình ghim ở đáy, không lặp lại trong danh sách: hạng, còn kém người trên bao nhiêu (hạng 1 thì hơn người thứ hai bao nhiêu), nút ▶ vào game.
- Mục chưa ai có kết quả: bục trống và một nút Chơi.
- Nhớ mục xem lần trước (`localStorage.lpBangDiem`).

**Không làm:** thưởng Vàng theo hạng, bảng toàn Plaza, sửa máy chủ.
