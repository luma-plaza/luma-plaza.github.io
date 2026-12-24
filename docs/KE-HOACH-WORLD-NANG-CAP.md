# LUMA World: kế hoạch nâng cấp

Lập 24/12/2026 trên bản `lpz-v399`. **Trạng thái: Sếp duyệt 24/12 với hướng A Hoàng hôn và phố uốn cong. Đợt 1 đã nhân rộng ra cả phố, Sảnh và bảng nổi ở nhánh `pho-hoang-hon`, chưa lên trang thử.** Opus điều hành. Kế hoạch này xếp thứ tự và phân việc; chi tiết phố ở `KE-HOACH-PHO-2.md`, chia thư mục ở `KE-HOACH-CHIA-THU-MUC.md` (nhánh `chia-thu-muc`).

## Đích

Mở app là đứng giữa một thành phố sáng đẹp, thấy ngay chỗ muốn vào, chơi được sau một chạm. Chơi game nào thì khu phố của game đó sáng đèn. Bạn bè đi lại cùng phố.

## Em thấy gì ở v399

Đã chụp 16 màn ở 390×844 trên máy tính. Chưa chơi sâu từng game trong đợt này, chưa thử điện thoại thật.

| Chỗ | Nhận xét |
|---|---|
| Màn chờ Reef, Vua Rạn, Swim, Roe | Đẹp, có cảnh riêng. Giữ |
| Màn chờ Blocks, Bonbon, Slice | Nền gần như đen, thiếu cảnh |
| Phố | **Yếu nhất.** Tím đen, mặt đường như gương tối, khó thấy đường đi |
| Phố mới `?moi` | Từ chỗ xuất hiện chỉ thấy khách sạn. Mọi nhà game nằm ngoài hai mép màn dọc |
| Sảnh 3D | 14 món chen một màn. Tông mận, đỏ, vàng còn giống sòng bài dù đã bỏ bàn bài |
| Tên gọi | Nút lùi, Sảnh và các bảng vẫn ghi "Plaza" |
| Lượng tải lần đầu | Phố 2,0 MB, Sảnh 3D 8,8 MB: mở app ra phố nhẹ hơn |

## Các đợt

Mỗi đợt lên trang thử, Sếp chơi, nói "lên thật" rồi mới sang đợt sau.

### Đợt 0. Khóa nền
Nhánh chia thư mục dời hơn một nghìn tệp. Mở việc mới trước khi gộp nó thì sẽ phải gộp tay rất nhiều.
- Soát và chạy các bài còn thiếu ở `chia-thu-muc` (phiên "Đọc bàn giao làm tiếp" đang làm).
- Lấy nhánh đó làm nền duy nhất cho mọi việc sau; `master` trên máy theo cùng.
- Chuyển sang địa chỉ mới càng sớm càng tốt, khi mới có ít người chơi.

**Đạt khi**: một nhánh nền, `npm test` đạt, hai trang chạy ở trang thử, dữ liệu cũ mang sang đủ.

### Đợt 1. Diện mạo LUMA World
- Sếp chọn một trong ba hướng tranh (mục Quyết định).
- Làm **một góc mẫu chạy được**: một khúc phố, hai nhà game, trời, đường, nhân vật. Sếp duyệt rồi mới nhân rộng.
- Rút thành bảng màu và ánh sáng chung cho Phố, Sảnh, bảng nổi. Game giữ thế giới riêng, chỉ Blocks, Bonbon, Slice có cảnh nền mới.
- Chữ "Plaza" chỉ còn là tên khách sạn. Nút lùi chỉ còn mũi tên.

**Đạt khi**: đặt ảnh phố cạnh màn chờ Reef không bị lép vế; giữ dưới 100 lệnh vẽ.

### Đợt 2. Phố là nhà
- **Sửa mặt bằng**: đổi quảng trường rộng thành phố uốn cong, mỗi khúc cua có một nhà quay mặt về người chơi. Từ chỗ xuất hiện phải thấy ít nhất ba nơi chơi.
- Mặt tiền 6 nhà game, Shop, bản đồ chạm là vào thẳng, Back về đúng cửa.
- Khách sạn còn 4 điểm chạm: lễ tân (điểm danh, nhiệm vụ), sofa bạn bè, vòng quà ngày, cúp.
- Mở app ra phố. Người mới vào ván đầu tiên trong 30 giây. Chạy được khi mất mạng.

**Đạt khi**: Sếp đưa máy cho một người chưa chơi, họ tự vào được game mà không hỏi.

### Đợt 3. Thắp đèn thành phố
Điểm riêng của LUMA World, đúng nghĩa chữ "luma".
- Mỗi khu có 5 mức sáng, lên theo lượt chơi game đó. Dùng số liệu cấp Plaza đã đếm sẵn, nên người cũ vào là phố đã sáng đúng công sức.
- Lên mức nào cũng thấy: đèn bật dọc phố, biển hiệu chạy, thêm khách, thêm cây. Mức 5 có cảnh riêng.
- Không thêm loại tiền, không tăng trần Vàng.

**Đạt khi**: chơi xong một ván, ra phố thấy có thay đổi và muốn thắp khu kế.

### Đợt 4. Đi phố cùng bạn
- Chỉ bạn bè thấy nhau, không có người lạ. Cử chỉ và câu chào có sẵn; rủ vào Blocks 1-1, thăm căn hộ và bể cảnh.
- Gói miễn phí của Cloudflare cho khoảng **28 giờ phòng mở mỗi ngày**, chung với bàn Card (13.000 GB-giây/ngày, xem trang giá 24/12/2026). Gửi vị trí 5 lần/giây thì được tối đa chừng 110 giờ-người/ngày. Đủ để thử với bạn bè; mở rộng thì phải lên gói trả tiền. Phải có mức tự tắt để không kéo sập Card.

**Đạt khi**: hai điện thoại thật cùng phố 10 phút, mất mạng rồi vào lại không lỗi.

### Đợt 5. Nâng đều 7 game
Chỉ nâng chất: hình, tiếng, cảm giác tay, độ mượt. Không thêm luật hay chế độ. Mỗi lần một game, thứ tự theo số liệu trang quản trị và lời Sếp. Trước khi sửa, em chơi thật và chấm từng game.

### Đợt 6. Sẵn sàng lên cửa hàng
Đóng gói Android trước (có rung, thông báo), rồi iPhone. Điền bảng hỏi độ tuổi, đọc lại luật từ nguồn gốc. Cần tài khoản nhà phát triển của Sếp, có phí.

## Ai làm gì

| Việc | Ai |
|---|---|
| Hướng hình, góc mẫu 3D, mặt bằng, camera, hiệu ứng thắp đèn | **Opus**, phiên chính |
| Đường lùi, dữ liệu người chơi, máy chủ đi phố chung, gộp nhánh, duyệt mọi thứ | **Opus**, phiên chính |
| Bản đồ, màn trong khách sạn, thay chữ "Plaza", nền ba màn chờ | **Sonnet 5.6**, phiên phụ |
| Bài thử trình duyệt, thêm phố vào bộ nhớ ngoại tuyến | **Sonnet 5.6**, phiên phụ |
| Bản dịch Anh, dọn tệp cũ, chạy bộ kiểm và chụp ảnh ba cỡ | **Haiku 5.5**, phiên phụ |
| Tranh hướng, biển hiệu, nền màn chờ, ảnh giới thiệu | **Codex**, em viết đề và duyệt |
| Nhân vật và nhà 3D | **Opus** với Blender trên máy, không Tripo |

Luật phiên phụ: tối đa **2 phiên cùng lúc**, không hai phiên sửa chung tệp, mỗi phiên một nhánh. Em tự soát mã và chạy lại bài kiểm trước khi gộp. Phiên phụ không được đưa gì lên mạng.

## Đợt 1 đã nhân rộng (24/12, nhánh `pho-hoang-hon`)

- **Phố**: bản Hoàng hôn là mặc định; `?cu` xem phố đêm cũ, `?moi` xem khối thô. Đủ 11 nơi, có thêm Nhà, Shop, Tiệm thời trang, SWIM, ROE, bến câu. Tiệm, tủ đồ, bến câu, nhà chạy như cũ. Mở game từ cửa nhà là Đợt 2.
- **Sảnh 3D**: không nướng sáng lại; đổi gam trong `phong.js` (tường, cửa sổ, sàn, thảm) và bảng `HOANG` ở `do-vat.js`. **Sảnh 2D** dùng nền `world/img/bg-world.webp`.
- **Màn chờ, bước qua cửa khách sạn**: tranh `world/sanh3d/img/mat-tien-2.webp`. Đổi tranh thì chạy `tools/lam_man_cho.py`.
- **Bảng nổi, hộp hỏi, nhận thưởng**: `world/kit/hoang-hon.css`, chỉ World nạp nên Card không đổi. Trang mới của World phải nạp tệp này sau cùng.
- **Còn ở nhánh phiên phụ**: nền chờ Blocks, Bonbon, Slice (`claude/nen-man-cho-338ffa`, đã commit) và chữ "Plaza", nút lùi (`claude/chu-world-12b099`, chưa xong).
- **Chưa đổi**: tranh sáu thẻ game ở Sảnh 2D và ảnh trong Shop vẫn là tranh nền tối cũ.

## Góc phố mẫu (Đợt 1, nhánh `pho-hoang-hon`)
- Mở `pho/index.html?fps`; phố cũ ở `?cu`. Điện thoại cùng Wi-Fi: `node tools/thu-dien-thoai.js "pho/index.html?hoanghon&fps"`.
- Mã: `world/pho/core/ban-3.js` (mặt bằng, hai mép `ranh`), `world/pho/game/canh-3.js` (cảnh). Kiểm: `node world/pho/selftest-ban-3.js`.
- Số đo trên máy tính: 60 FPS, tới 43 lệnh vẽ, 135 nghìn tam giác. Chưa đo điện thoại thật.
- Trong mẫu, tới cửa game chỉ báo tên, chưa vào game; khách sạn thì vào được nhưng tranh chuyển cảnh và Sảnh 3D còn tông đêm cũ. Chưa có Swim, Roe, Shop, tiệm thời trang, nhà, bến câu.
- Việc giao phiên phụ (Sonnet): `nen-man-cho` (nền Blocks, Bonbon, Slice), `chu-world` (bỏ chữ "Plaza"). Chưa gộp.

## Sếp đã quyết (24/12)

1. **Hướng hình** (tranh trong `docs/world-huong/`): A Hoàng hôn, B Đêm hội, C Nắng biển. Em đề xuất **A**: sáng đủ để thấy đường, đèn vẫn nổi để làm phần thắp đèn ở Đợt 3, vàng của LUMA vẫn hợp. B hợp làm cảnh đêm lễ hội sau này. C sáng nhất nhưng ban ngày thì đèn mất tác dụng. Tranh là đích để nhắm, bản chạy trên điện thoại sẽ đơn giản hơn.
2. **Sửa mặt bằng phố** từ quảng trường rộng sang phố uốn cong. Em đề xuất đổi, vì màn dọc nhìn ngang rất hẹp.

## Việc chỉ Sếp làm được

- Mở trên điện thoại và gửi số FPS cùng tên máy: https://luma-plaza.github.io/pho/index.html?fps
- Thêm địa chỉ trang thử và hai địa chỉ mới vào Google Cloud (các bước ở `docs/TRANG-THU.md`).

## Rủi ro

| Rủi ro | Cách chặn |
|---|---|
| Trời sáng, đường sáng làm lộ hình khối thô | Góc mẫu trước, Sếp duyệt mới nhân rộng |
| Điện thoại yếu | Đo máy Sếp trước Đợt 1; có mức Nhẹ; Sảnh 2D luôn là lối dự phòng |
| Người cũ lạc khi mở app ra phố | Bản đồ tự bật một lần; ai chọn 2D vẫn vào 2D |
| Hết lượt dùng trong tuần | Việc vừa giao model nhỏ, mỗi đợt một phiên mới |
