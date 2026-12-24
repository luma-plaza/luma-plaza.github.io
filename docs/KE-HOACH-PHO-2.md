# Kế hoạch: dời lối vào game từ sảnh ra phố

Trạng thái: **Sếp duyệt 24/12/2026** (gồm việc sau này mở app là ra phố). **Chặng 1 xong trên máy**, chờ Sếp đi thử trên điện thoại rồi mới sang chặng 2. Mặt bằng: `docs/ban-do-pho-2.svg`.

## Vì sao
Sảnh 3D đang có 14 điểm chạm trên một màn dọc: 7 game (Card, Reef, Blocks, Swim, Bonbon, Slice, Roe) và 7 bảng (Shop, Điểm danh, Nhiệm vụ, Bạn bè, Vòng quay, Bảng điểm, Cài đặt).

## Mặt bằng mới
Bỏ con phố thẳng 62 m, thay bằng ba khu nối nhau.

| Khu | Có gì | Ý |
|---|---|---|
| Quảng trường bầu dục 28 × 44 m, đài phun nước ở giữa | Bắc: **khách sạn**. Bên phải: **Blocks** (nhà game điện tử), **Slice** (quầy trái cây chợ đêm), **Bonbon** (tiệm kẹo sô-cô-la). Bên trái: **Shop Plaza**, **Tiệm thời trang**, **Nhà của bạn** | Phải là chơi, trái là đồ của mình |
| Ngõ đèn dài 14 m | Hai bên là đất trống cho game sau | Thêm game không phải xếp lại phố |
| Bờ sông rộng 36 m | **Reef** (thủy cung), **Swim** (nhà bơi lặn), **Roe** (tàu lặn neo cạnh cầu), **Bến câu** | Mọi game nước ở một chỗ |

Chỗ xuất hiện: đầu ngõ, giữa quảng trường và bờ sông, mặt nhìn về khách sạn.
Thời gian chạy ước tính theo đường thẳng, 5,4 m/giây: Bonbon và Nhà 2,4 giây; Slice, Thời trang 4,5; Roe 5,4; Reef, Swim 5,9; Blocks, Shop 6,2; Bến câu 6,3; khách sạn 8,1. Xa nhất là khách sạn tới Bến câu, khoảng 14 giây.

### Hợp với màn dọc
Màn dọc nhìn ngang rất hẹp: camera hiện tại cách 18 m chỉ thấy khoảng 5 m mỗi bên. Vì vậy:
- Mặt tiền quanh quảng trường quay vào giữa, đứng ở đài phun nước xoay một vòng là thấy thẳng mặt từng nhà. Riêng Bonbon và Nhà nằm ngay cạnh chỗ xuất hiện nên phải nhờ biển chìa ra.
- Mỗi nhà một hình khối lớn nhận ra từ xa (con cá, viên kẹo, quả dưa, khối xếp), biển chìa ra phía đường. Không cần đọc chữ.
- **Tối đa 3 nhãn tên cùng lúc**, ưu tiên nơi gần nhất, để không bê sự chật chội từ sảnh ra phố.

### Không bắt đi bộ
Nút cửa ở góc phải đổi thành nút **bản đồ**. Bản đồ có mọi nơi: chạm một cái là vào thẳng. Dưới bản đồ có Điểm danh, Nhiệm vụ, Bạn bè, Cài đặt kèm chấm báo. Số nút ngoài phố không tăng. Muốn dạo thì chạm biển hiệu, nhân vật tự chạy tới.

## Khách sạn: từ 14 còn 5 điểm chạm
| Giữ | Ghi chú |
|---|---|
| **Bàn bài LUMA CARD** | Ở giữa, to hơn, là lý do vào khách sạn |
| Vòng quay và rương | Hợp không khí sòng bài |
| Quầy lễ tân | Gộp Điểm danh và Nhiệm vụ làm một chỗ |
| Sofa bạn bè | |
| Cúp bảng điểm | |

Cài đặt thành icon ở góc. Shop và 6 game còn lại ra phố. Chỗ trống để thoáng, không lấp thêm.
**Sảnh 2D vẫn liệt kê đủ mọi game**, làm lối dự phòng cho máy yếu hoặc máy không chạy được 3D.

## Mở app vào đâu
Đề xuất: **mở app ra phố**, đứng trước nơi chơi lần trước. Nếu vẫn mở vào khách sạn thì muốn chơi Blocks phải qua thêm một màn tải. Đo trên máy này: phố tải 1,9 MB (phố hiện tại, chưa có các mặt tiền mới), Sảnh 3D 5 MB.
Việc này thay quy định "mở game luôn vào Sảnh 3D" ngày 23/12. Ai đã chọn 2D trong Cài đặt vẫn vào 2D.

Đường lùi: thoát game thì về đúng cửa của game đó ngoài phố; vào từ khách sạn hay Sảnh 2D thì về lại nơi ấy.

## Chặng 1: cách thử và mã
- Mở `pho/index.html?moi` (thêm `&fps` để xem tốc độ). Không có `?moi` thì phố cũ giữ nguyên. Tới cửa chỉ báo tên, chưa vào game; khách sạn thì vào được.
- Điện thoại cùng Wi-Fi: `node tools/thu-dien-thoai.js`, mở địa chỉ nó in ra. Lệnh này chỉ đưa ra tệp game, không gọi máy chủ thật.
- Mã: `pho/core/ban-2.js` (mặt bằng; `tuong` là mặt nhà chéo), `pho/game/khoi-2.js` (khối thô, hình lớn), cờ `M` trong `pho/game/canh.js`. Kiểm: `node pho/selftest-ban-2.js`.
- Số đo thật: 1.386 m² đi lại; từ chỗ xuất hiện 2,7 đến 8,3 giây; xa nhất 14,4 giây; 26–46 lệnh vẽ, 60 FPS trên máy này.

## Làm theo 4 chặng
1. **Khối thô**: mặt bằng mới bằng khối đơn giản, đi lại được, chưa trang trí. Sếp đi thử trên điện thoại, chốt độ rộng. *Đạt khi*: đi thấy thoáng, tìm được nơi muốn tới, điện thoại từ 30 FPS.
2. **Mặt tiền và lối vào**: 6 nhà game, Shop, bản đồ, Back về đúng cửa. Lúc này sảnh vẫn giữ lối cũ để không ai mất đường vào.
3. **Dọn khách sạn**: còn 5 điểm chạm, sắp lại đồ và ánh sáng quanh bàn bài, sửa hướng dẫn người mới.
4. **Đổi cửa chính**: mở app ra phố, phố được lưu sẵn để mở khi mất mạng. Lên web khi Sếp cho phép.

Phân việc: em giữ mặt bằng, camera, đường lùi, hình khối các nhà. Bản dịch và khai báo bài kiểm giao phiên phụ; hình biển hiệu cần vẽ thì dùng Codex.

## Rủi ro
- **Quảng trường rộng dễ vắng**: thêm quầy, cây, đèn, khách máy (vẫn mang dấu máy). Độ rộng chốt ở chặng 1.
- **Máy yếu**: phố hiện khoảng 36–55 lệnh vẽ, thêm nhà sẽ tăng. Đích dưới 100, khu ở xa giảm chi tiết.
- **Người cũ lạc đường**: lần đầu mở bản mới, bản đồ tự bật một lần.
- **Phần phải sửa theo**: `kit/back.js`, hướng dẫn, xem bạn chơi, tủ đồ và bến câu đang có, các bài thử.

Không đổi luật chơi, Vàng, máy chủ hay dữ liệu đã lưu của người chơi.
