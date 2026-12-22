# Bot LUMA CARD giống người thật — thiết kế (Sếp duyệt 22/12/2026)

## Vì sao
Sếp gửi link cho bạn bè, nói phần lớn người trong bàn là người thật. Bot phải cư xử như người: đa số im lặng, vài người
hay nói; có đến có đi, có lúc treo máy; có "người quen" gặp lại; và tạo những pha đáng nhớ để bạn bè muốn kể.

## Mục tiêu / không làm / phản mục tiêu
- Mục tiêu: không còn dấu hiệu "máy" (chữ cử chỉ, ngồi xuống tức thì, phản ứng đều tăm tắp, không ai rời bàn).
- Không làm (để sau): bot gửi lời mời kết bạn, bot trong danh sách Bạn bè Plaza.
- Phản mục tiêu: chỉnh bộ bài để tạo kịch tính (KHÔNG làm, bot vẫn chỉ thấy `Table.view`); bot nói nhiều/spam; câu chat
  máy móc lặp lại; làm chậm ván.

## Phương án đã cân nhắc
1. **Lớp "người" riêng trong lõi dùng chung (`poker/core/nguoi.js`)** — thuần logic, test bằng Node, bàn offline và máy chủ
   cùng dùng. **Chọn** vì bàn online cũng có bot và luật lõi phải chạy được trong Worker.
2. Viết thẳng vào `game/app.js` — nhanh nhưng máy chủ không dùng được, khó test.
3. Kịch bản sự kiện cố định (cứ N ván có một pha) — dễ đoán, lộ máy.

## Thiết kế (con số là mặc định ban đầu)
- **Danh tính**: 75% tên Việt (`names.js`), 25% tên quốc tế (Anh/Mỹ, Nhật, Hàn, Thái, Philippines, Indonesia, châu Âu;
  kiểu `mike_88`, `Kenji`, `Anna.K`, `lucky_dragon`). Người nước ngoài chat tiếng Anh ngắn.
- **Độ nói**: 60% im lặng (gần như không nói), 30% thỉnh thoảng, 10% nói nhiều; tối đa 1 người nói nhiều mỗi bàn.
  Chat kiểu gõ thật: không dấu, viết tắt, lỗi gõ, chữ thường; gõ xong mới hiện (1,5 s + ~0,15 s/ký tự). Có khi gọi tên người chơi.
- **Đến / đi**: mỗi người có thời gian ngồi riêng (trung vị ~25 phút, log-normal); thắng đậm có thể "ăn rồi chạy";
  hết chip thì có người mua lại (theo tính nóng), có người đi. Mời người chơi: chờ 3–20 s, ~10% không ai nhận.
  Ghế trống ở bàn thường thỉnh thoảng có người tự vào.
- **Treo máy**: ~0,1–0,6% lượt mỗi người (một bàn vài chục ván mới có một lần), để hết giờ (tự xem/bỏ); quay lại có khi nói "sr co dt".
- **Người quen**: mỗi máy giữ tối đa 15 người quen (tên, ảnh, cấp lên dần theo ngày, số lần gặp, "thù" pot lớn).
  ~35% lần mời gặp lại người quen; gặp lại thì có thể chào; người từng thua Sếp pot to thì nhắm đánh Sếp.
- **Pha đáng nhớ**: thắng nhờ tố láo rồi lật bài khoe; nghĩ rất lâu rồi theo đúng; thua đau đòi phục thù/mua lại;
  khen/tặng hoa sau ván đẹp; cay cú tất tay.
- **Cử chỉ lộ bài → dấu hiệu online**: bỏ chữ "(vuốt cằm)". Mỗi lối chơi có dấu hiệu thật: nghĩ lâu khi mạnh, bấm ngay,
  gửi emoji (😏, 😇, 😅…). Thầy chỉ bài vẫn học qua tên dấu hiệu. Máy chủ bỏ cử chỉ ngẫu nhiên của người thật.

## Để người làm tự quyết
Câu chat cụ thể, xác suất từng loại câu, cách hiện "lật bài khoe" ở ghế, khóa lưu người quen (`lpRegs`).

## Bổ sung 22/12 (Sếp yêu cầu trong lúc làm)
- **Vào bàn có người sẵn** (thay luật 21/12 "vào bàn chỉ có mình"): bàn thường xếp sẵn 3–7 người theo giờ máy
  (19–23h: 5–7; 12–19h: 4–6; 7–12h: 3–5; khuya: 2–4), chip mỗi người khác nhau, họ đã ngồi được một lúc;
  người quen (nếu có) chào. Sit & Go: người vào dần mỗi 0,8–3,5 s tới 6–9 người. Hũ Tham Lam vẫn đủ bàn ngay.
- **Úp bài / khoe bài**: thua lúc so bài có thể úp (mặc định bật, Cài đặt "Tự úp bài thua"); hết ván bấm KHOE BÀI
  để cả bàn thấy; bot thỉnh thoảng lật bài khoe sau khi thắng nhờ tố láo. Có cả trên máy chủ bàn online.
