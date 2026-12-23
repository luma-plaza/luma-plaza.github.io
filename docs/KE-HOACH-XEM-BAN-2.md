# Xem bạn chơi, bản 2: "Xem đã mắt" (Sếp duyệt 23/12/2026)

**Vì sao:** để bạn bè xem lâu hơn và thấy vui như ngồi cạnh nhau. Không đổi máy chủ, không tặng Vàng hay Chip khi xem.

**Hướng đã cân nhắc:** (a) Xem đã mắt, Sếp chọn; (b) thêm trò đoán kết quả: vui hơn nhưng cần câu hỏi riêng từng game và sửa máy chủ, để sau.

## Làm gì
1. **Game gần kín màn** (`xem.html`, `kit/xem.js`, `kit/live.css`): khung game chiếm hết phần dưới thanh tên. Đáy có một hàng: 6 cảm xúc và nút chat. Tin mới là chữ nổi, tự mờ sau vài giây; chạm vào game để mở hoặc ẩn chat. Ở Card, tin nằm giữa bàn, không che ghế của bạn mình.
2. **Kết ván đúng** : `snap()` gửi thêm `d.kq` khi `st:'over'`, là MÃ chứ không phải chữ (hai máy có thể khác ngôn ngữ): `{k, w, n, u, rec, sao}`.
   - `k`: `thang` `thua` `man` (qua màn) `dich` `hang` (`h` = thứ mấy) `luot` (hết lượt) hoặc bỏ trống (Hết ván). `w`: 1 là thắng.
   - `n` + `u`: số và đơn vị `d` điểm, `m`, `s` giây, `k` khách. `rec`: kỷ lục mới. `sao`: 0 đến 3.
3. **Lỗi**: Card lật cả bài của ghế 0 cho người xem; Giữ Rạn thắng phải báo thắng.
4. **Cổ vũ có tên**: tim bay kèm tên người thả ở cả hai phía. Game gọi `LumaLive.hay(k)` khi có pha hay (`k` = cảm xúc gợi ý); chỉ có tác dụng ở khung xem.
5. **Bạn rời game**: liệt kê bạn khác đang chơi, chạm là xem tiếp.
6. **Blocks 1-1**: bài thử `doi` trong `tools/thu-xem.js`.

7. **Vào chơi cùng** (Sếp hỏi thêm 23/12): nút ở đầu trang xem. Card: `Vào bàn` khi bạn đang ở bàn online, `Xin vào bàn` (nhắn trong phòng xem) khi bàn chưa mở online. Blocks: `Đấu 1-1` mở phòng và gửi lời mời; ẩn khi bạn đang đấu người khác. Game chơi một mình không có nút.

## Không làm
Quay màn hình, xem lại, người lạ xem, gửi bài úp (Card), thêm việc cho người đang chơi.

## Phải kiểm
`node tools/thu-xem.js <ảnh> <mục> [cỡ]` cho mọi mục, ba cỡ 360x640, 390x844, 412x915; `npm test`; soi `audit-ui.js`.
