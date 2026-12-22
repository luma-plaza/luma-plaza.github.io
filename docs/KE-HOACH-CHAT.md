# Kế hoạch: thông báo bạn bè, nhắn tin, chat trong phòng, voice

## Đã làm (lpz-v289)
- **Thông báo thả từ trên xuống** khi bạn lên/xuống mạng hoặc có tin mới (`frBanner` ở `plaza/plaza.js`): nút nhắn tin, mời chơi nhanh. Tắt khi bật chế độ Yên tĩnh (`calm`) trừ tin nhắn. Hiện ở Plaza (thăm dò mỗi 30 giây).
- **Nhắn tin 1-1 giữa bạn bè** (`server/src/friends.js`: `msg`, `chat`, `in_msg`): tối đa 300 ký tự/tin, giữ 80 tin gần nhất, 1 tin/giây/bạn, lọc thẻ HTML, chưa đọc + xem nhanh ở danh sách bạn. Thư dài = cùng luồng này (không đính kèm tiền: luật Plaza cấm tặng/chuyển tiền).

## Chưa làm (theo thứ tự)
1. **Thông báo ở ngoài Plaza**: game con (Poker/Blocks/Swim/Reef) hiện chưa thăm dò bạn bè nên không có banner. Cách làm: tách `frPoll` + `frBanner` sang `kit/friends-live.js`, game nào cũng nạp.
2. **Chat trong phòng Poker**: kênh văn bản qua `TableRoom` (WebSocket đã có), tin hiển thị bong bóng cạnh ghế, câu nhanh (emoji/biểu cảm) để chạm một lần. Chặn spam, nút tắt tiếng người khác, báo cáo. Cần chốt: có lưu lịch sử bàn không.
3. **Voice trong phòng**: WebRTC mesh (≤ 6 người) báo hiệu qua `TableRoom`. Cần máy chủ TURN (Cloudflare Calls/TURN, có phí theo lưu lượng) vì nhiều mạng di động chặn kết nối trực tiếp. Có nút micro, nhấn-để-nói, tắt tiếng từng người, xin quyền micro. Phải chốt chi phí TURN và chính sách (16+, báo cáo) trước khi làm.
