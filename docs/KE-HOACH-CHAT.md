# Nhắn tin bạn bè: kế hoạch và trạng thái

## Sếp chốt 22/12/2026
- **Tạm bỏ gọi thoại** (ô Messenger/Zalo ở Hồ sơ, nút gọi ở thẻ bạn, nút gọi trong chat bàn Card). Máy chủ thôi giữ liên hệ này. Chưa làm voice cho tới khi Sếp có hướng mới.
- **Dồn sức nâng cấp nhắn tin 1-1.**

## Bản cũ yếu ở đâu
| Vấn đề | Nguyên nhân | Cách làm mới |
|---|---|---|
| Tin tới chậm | Hỏi máy chủ mỗi 4 giây (đang mở chat) hoặc 30 giây (ngoài chat) | Đường báo tin WebSocket ngủ đông trên hộp `PlayerBox`; mất nối thì tự quay về hỏi định kỳ |
| Gửi nhanh là mất tin | Chặn 1 tin/giây, lỗi thì xóa luôn tin vừa gõ | Hàng chờ ở máy, tự gửi lại, mỗi tin có mã nên không bị trùng; cho 5 tin / 5 giây |
| Không biết bạn đọc chưa | Không có | Đang gửi, Đã gửi, Đã xem, đang soạn tin |
| Khung chat chật, bàn phím che ô gõ | Nằm trong bảng Bạn bè 84% màn | Màn chat riêng kín khung, bám theo bàn phím (kể cả khi nhúng trong Sảnh 3D và game) |
| Danh sách không ra dáng hộp thư | Chỉ hiện tin khi chưa đọc | Tin cuối + giờ ở từng bạn, chưa đọc lên đầu, nút nhắn tin ngay trên dòng |
| Mọi cuộc trò chuyện nằm chung một bản ghi | `s.chat` | Mỗi cuộc một khóa `c:<mã bạn>`, giữ 200 tin (trước 80); tự chuyển dữ liệu cũ |

## Tính năng
Trả lời trích dẫn · thả 6 cảm xúc · thu hồi (trong 24 giờ) · sao chép · câu nhanh · rủ chơi game ngay trong chat (tin có nút Chơi) · ngày, nhóm tin, vạch "Tin mới" · nháp giữ theo từng bạn.

## Giao thức
- `/p`: `msg {to, text|game, i, q}` · `chat {with}` · `read {with}` · `react {with, i, e}` (e 0–5, -1 gỡ) · `unsend {with, i}` · `inbox` → `{tk}`.
- `/live/<mã mình>?tk=` với vé `role:'i'`. Nhận `dm · re · un · rd · ty`; gửi `{t:'ty', c}` và `ping`.
- Tin: `{o: 1 mình | 0 bạn, i, t, x, g?, q?: {o, x}, rm?, rt?, d?}` (`rm` cảm xúc của mình, `rt` của bạn, `d` đã thu hồi).
- Máy khách: `kit/friends-live.js` giữ đường nối (một đường mỗi tab), `plaza/nhan-tin.js` là màn chat.

## Chưa làm
- Thông báo đẩy khi đã đóng web (cần Web Push, khóa VAPID).
- Gửi ảnh, nhóm chat, chặn/báo cáo riêng (hiện dùng Hủy kết bạn).
- Voice: chờ Sếp.
