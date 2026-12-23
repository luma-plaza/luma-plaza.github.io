# Làm lại đường vào ra: Back luôn về đúng chỗ trước đó

Sếp giao 23/12/2026: "Check toàn bộ plaza, các game, làm lại phần ra vào. Mọi chỗ cần có thể back ra chỗ trước đó. Tính toán ra vào thật logic ở mọi chỗ."
Trạng thái: **đã làm xong trong `lpz-v372`, `lp-v165`** (nhánh `reef-cuu-ho`). Hai mục "Gốc của lỗi" và "Chỗ lùi sai" bên dưới là hiện trạng TRƯỚC khi sửa.

## Luật đang chạy

- Đường đã đi: `sessionStorage.lpDuong` = `[{k,u,m,n}]` (chỗ, đường dẫn, các bảng Plaza đang mở, chỗ đứng trong game). Lõi ở `kit/back.js` (`cho`, `dayNay`, `truoc`, `home`). Đi tới thì thêm, tới chỗ đã có thì cắt, về sảnh thì xóa hết.
- Back của máy, nút ‹, nút X của bảng Plaza: cùng lùi MỘT bước. Thẻ ở thanh dưới bắt đầu lại từ sảnh. "Về Plaza" trong bảng tạm dừng về thẳng sảnh.
- Nút ‹ ở màn đầu của game ghi tên nơi sắp về (Plaza, Blocks…); trong ván chỉ còn mũi tên và bấm là tạm dừng.
- Rời trang khi bảng đang mở thì lúc quay lại bảng tự mở lại (sảnh 2D, Sảnh 3D, trong game qua `kit/bang.js`).
- Game mới: khai `LumaBack.add(fn)` cho lớp trong game (trả `true` nếu đã lùi); cần nhớ chỗ đứng thì đặt `LumaBack.dung` (hàm trả chuỗi) và đọc `LumaBack.dungLai` lúc mở.
- "Ra sảnh LUMA Plaza" trong bảng Vàng của Card là về sảnh, `thu-duong` báo SAI ở đó là đúng ý.
- Kiểm: `node tools/thu-back.js <mục> [lệch-cổng]` (49 mục, chạy 3 đến 5 mục cùng lúc), `HAN=100 node tools/thu-duong.js <mục> <lệch-cổng>` để dò thêm (hết giờ nghĩa là chưa đi hết).

## Gốc của lỗi (đọc mã)

`kit/back.js` lùi về một "cha cố định" (đa số là sảnh), không nhớ người chơi từ đâu tới. `openOvl` ở `plaza/plaza.js` đóng hết bảng cũ rồi mới mở bảng mới.

## Chỗ lùi sai tìm được

Đã thấy khi bấm thử (`tools/thu-duong.js`):
- Card: đang học chơi trên bàn (mở từ Luật chơi) mà Back thì ra thẳng sảnh Plaza; đóng Luật chơi bằng "Đã hiểu" rồi Back cũng ra Plaza (chỗ này đúng luật hiện tại, cần xem có phải báo nhầm).
- Bonbon: từ bàn chơi mở Chọn màn, Back ra màn chọn chế độ, không về bàn.
- Swim: Tập luyện rồi chọn một bài tập, Back ra màn chờ, không về bảng Tập luyện.
- Reef, bể nuôi: Cửa hàng mở Trang trí, hoặc Đơn hàng mở Cửa hàng, Back về thẳng bể, không về bảng trước. (Các báo sai khi đổi thẻ dưới đáy như Bể cá, Sách cá thì chưa chắc là lỗi: cần chốt đổi thẻ có tính là một bước hay không.)
- Blocks (lượt quét đầu, chưa bấm lại): vào ván hoặc bài hướng dẫn, Back là tạm dừng. Đúng luật mục 5 dưới đây, không tính là lỗi.

Thấy khi đọc mã, chưa bấm thử:
- Plaza: Hồ sơ mở Thành tựu hoặc Tài khoản, Bảng điểm mở Bạn bè, thẻ bạn mở chat và ngược lại: Back không về bảng trước. Nút X ở Góp ý, Ghi công đóng hết, còn Back thì về Cài đặt.
- Nhiệm vụ bấm "Chơi" sang game: Back về sảnh trơn, mất bảng Nhiệm vụ. Xem bạn chơi (`xem.html`) và trang Cài app cũng vậy.
- Game sang game khác (gợi ý hết ván, Nhiệm vụ, lời mời): Back về sảnh, không về game trước.
- Card: Cài đặt mở Ghi công thì đóng Cài đặt trước, Back về sảnh Card.
- Bonbon: chơi từ Khay câu đố hoặc Đấu đầu bếp, Back về màn chọn chế độ, không về danh sách đã đi ra.
- Blocks, Swim: nút ‹ góc trái đi thẳng về Plaza, còn Back của máy thì tạm dừng. Hai nút khác nhau.

## Hướng đề xuất

1. Một chồng "đường đã đi" ở `sessionStorage`: mỗi mục là trang và bảng đang mở. Đi tới thì thêm, tới chỗ đã có trong chồng thì cắt về đó. Bấm "Về Plaza" thì xóa chồng.
2. Bảng Plaza có chồng riêng trong `openOvl`; Back và X cùng lùi một bước. Bấm thẻ ở thanh dưới thì bắt đầu lại từ sảnh.
3. Khi rời trang, bảng đang mở được ghi lại; quay về thì mở lại (sảnh 2D, Sảnh 3D sau khi bay xong, game qua `kit/bang.js`).
4. Nút ‹ góc trái làm y hệt Back của máy. Ở màn đầu của game, nhãn ghi tên chỗ sắp về (Plaza, Blocks…); ở trong thì chỉ có mũi tên.
5. Giữ như cũ: đang chơi, Back là tạm dừng, Back nữa là hỏi rồi ra (`LumaConfirm.lose`/`leave`).

## Bài thử `tools/thu-duong.js`

Bấm từng nút, vào trong, bấm Back, so chữ ký màn hình. Chạy: `HAN=80 node tools/thu-duong.js <mục> <lệch-cổng>` (mục: plaza-ho-so, plaza-bang, plaza-the, plaza-game, blocks, swim, bonbon, reef, be, ran, card, sanh3d, xem). Còn thô:
- Chọn ảnh đại diện rồi bảng tự đóng bị báo sai: báo nhầm. Mục `reef` báo cửa vào lùi sai, nhưng `thu-back fish-cua` đạt: cần xem lại.
- plaza-ho-so, plaza-bang, plaza-the, card hết 80 giây mà chưa đi hết; sanh3d chưa bấm được nút nào; `be` chạy rất lâu mới xong, kết quả: be: 5 màn, 13 lượt vào, 2 lùi đúng, 8 sai (hết giờ, chưa đi hết); `xem` chưa chạy.
- Sửa game xong thì sửa luôn `tools/thu-back.js` theo luật mới.
