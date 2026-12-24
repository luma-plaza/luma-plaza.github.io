# Kế hoạch nâng cấp trang quản trị (24/12/2026)

Trạng thái: **Đợt 1 đã lên web 24/12/2026, `lpz-v391`** (kiểm: `npm test`, `tools/thu-admin.js`, `tools/thu-bao-loi.js`, `tools/thu-tai-tho.js quantri,rieng`; xem với dữ liệu mẫu: `quan-tri/index.html?mau=200` trên máy). **Đợt 2 đã lên web 24/12/2026, `lpz-v392`** (kiểm: `node server/test-admin.mjs`, `node server/test-rank.mjs`, `node tools/thu-admin.js <thư-mục-ảnh>`). **Đợt 3 đã làm xong trên nhánh `quan-tri-2`, chờ Sếp xem rồi mới lên web** (thêm `node server/test-khoa-dev.mjs` cho bàn Card thật). Bản đang chạy: `docs/superpowers/specs/2026-12-24-quan-tri-design.md`.

## 1. Bản hiện tại thiếu gì

Trang trả lời được "ai đang chơi, chơi bao lâu". Nó chưa trả lời được bốn câu quan trọng hơn:

| Câu hỏi của Sếp | Hiện tại |
|---|---|
| Game có đang hỏng trên máy ai không? | Không biết. Không game nào tự báo lỗi về, chỉ biết khi có người viết góp ý. |
| Bạn bè vào một lần rồi bỏ, hay có quay lại? | Dữ liệu ngày đã có, nhưng trang chưa tính. |
| Người góp ý là ai, trả lời họ thế nào? | Góp ý không kèm mã người chơi, không có đường trả lời. |
| Vàng có bị phát ra quá tay, tuần rank chốt có đúng không? | Không thấy. |

Ngoài ra:
- Danh sách người chơi không tìm, không lọc được.
- Số liệu chỉ có bảng, không có biểu đồ.
- Khóa phiên quản trị sống 180 ngày như người chơi thường. Mất điện thoại đang mở trang này là mất quyền quản trị.

## 2. Làm gì, theo thứ tự

### Đợt 1: biết game có hỏng không, ai ở lại
1. **Báo lỗi tự động** (`kit/bao-loi.js`, nạp ở mọi game và hai sảnh). Khi mã bị lỗi, máy gửi: game, phiên bản, câu lỗi, tệp và dòng, loại máy (iPhone, Android, máy tính). Lỗi giống nhau gộp làm một, kèm số lần và số người gặp. Mỗi máy gửi tối đa 5 lỗi mỗi lần mở trang.
2. **Mục Tổng quan**, mở trang là thấy: online, hôm nay so với hôm qua, biểu đồ 14 ngày, việc cần Sếp xem (lỗi mới, góp ý chưa xử lý, game đang đóng).
3. **Tỉ lệ quay lại**: trong số người mới của mỗi ngày, bao nhiêu người vào lại hôm sau và trong 7 ngày. Chỉ tính người có ngày vào đầu rõ ràng.
4. **Người chơi**: ô tìm theo tên hoặc mã; lọc đang online, mới, lâu chưa vào, đang khóa. Hồ sơ từng người thêm lịch sử chơi 14 ngày.
5. **Siết quyền**: lệnh quản trị chỉ nhận phiên đăng nhập trong 30 ngày gần đây; quá hạn thì đăng nhập Google lại.

### Đợt 2: nói chuyện lại với người chơi, theo dõi rank (cần xong trước 4/1/2027)
1. **Trả lời góp ý**: góp ý gửi từ Plaza kèm mã bạn; Sếp trả lời ngay trong trang, người đó thấy ở sảnh. Có thể kèm Vàng, vẫn theo mức 1 đến 500 hiện nay.
2. **Hẹn giờ**: thông báo có giờ bắt đầu; game tạm đóng có giờ tự mở lại.
3. **Quà cho nhiều người**: chọn nhóm (vào hôm nay, vào 7 ngày qua), xem trước số người và tổng Vàng, rồi mới gửi. Mỗi người 1 đến 100 Vàng, mỗi đợt nhận một lần.
4. **Rank Card**: xem bảng tuần của từng rank, giờ chốt, ai đã nhận thưởng. Chỉ xem, không sửa điểm.

### Đợt 3: Vàng và sức khỏe hệ thống
1. **Vàng**: tổng Vàng, Chip toàn Plaza theo ngày; danh sách người tăng nhanh bất thường để Sếp tự xem. Vàng do máy người chơi báo lên, nên đây là dấu hiệu, không phải bằng chứng, và máy không tự phạt ai.
2. **Chế độ nào được chơi**: phút chơi theo từng chế độ trong mỗi game, để biết chế độ nào nên làm tiếp.
3. **Bàn Card online đang mở**: số bàn, số người. Không hiện bài.
4. **Sao lưu**: nút tải số liệu ra tệp CSV.

### Không làm
- Không đọc tin nhắn, không xem bài úp, không trừ Vàng, không xóa người chơi (giữ luật cũ).
- Không dùng dịch vụ thống kê bên ngoài.
- Chưa đẩy thông báo về điện thoại Sếp khi trang đang tắt; tính lại sau Đợt 3.

## 3. Ai làm việc gì

| Người làm | Việc | Vì sao |
|---|---|---|
| **Em (Opus 5.6)** | Máy chủ và sổ chung, quyền, quà nhiều người, hẹn giờ, rank; `kit/bao-loi.js`; thiết kế màn Tổng quan; ghép, kiểm và soát mọi thứ phiên phụ làm | Đụng tới Vàng, quyền riêng tư và mọi game: sai là ảnh hưởng người chơi thật |
| **Sonnet, phiên phụ 1** | Biểu đồ, tìm và lọc, lịch sử 14 ngày, màn Lỗi, sau đó là các màn Đợt 2 và 3 | Chỉ vẽ giao diện trên dữ liệu mẫu em đưa sẵn, đúng sai thấy ngay |
| **Sonnet, phiên phụ 2** | Phần thử màn mới trong `tools/thu-admin.js`, dữ liệu mẫu 200 người | Việc lặp, tiêu chí đạt rõ ràng |
| **Codex** | Một hình: icon "Quản trị" 1024×1024 để Sếp ghim ra màn hình chính, phân biệt với icon game đang dùng chung | Các phần còn lại là chữ, số và biểu đồ, không cần tranh |

Haiku không có việc riêng: phần đủ nhỏ cho nó (thêm dòng nạp tệp, dịch vài câu) em làm luôn nhanh hơn viết đề bài.

**Cách giao để không giẫm chân nhau:**
1. Em chốt mẫu dữ liệu máy chủ trả về và tách `quan-tri/quan-tri.js` thành từng màn trước.
2. Mỗi phiên phụ một worktree, một nhóm tệp riêng. Phiên 1 chỉ sửa tệp màn trong `quan-tri/`; phiên 2 chỉ sửa bài thử và dữ liệu mẫu. Hai phiên không đụng `server/` và `kit/`.
3. Phiên phụ xong thì em đọc phần đã sửa, chạy lại bài thử, rồi mới gộp.

## 4. Quyền riêng tư

Trang `privacy.html` phải sửa **cùng lần lên web** với Đợt 1, vì báo lỗi, phiên bản và loại máy là dữ liệu mới thu. Báo lỗi không kèm tên, tin nhắn hay nội dung người chơi gõ; giữ 30 ngày. Để đếm số người gặp, mỗi báo lỗi mang một mã ngẫu nhiên của máy, không nối với hồ sơ. Đợt 2 và 3 cũng cập nhật trang này khi có thứ mới.

## 5. Đạt khi nào

- **Đợt 1**: cố ý gây lỗi trong từng game thì trang hiện đúng game, đúng dòng, gộp đúng số lần; mất mạng hay máy chủ lỗi thì game vẫn chạy bình thường; tỉ lệ quay lại khớp số tính tay trên dữ liệu mẫu; phiên quá 30 ngày bị từ chối.
- **Đợt 2**: quà nhiều người bấm gửi hai lần vẫn chỉ cộng một lần; hẹn giờ mở đúng lúc; người góp ý thấy câu trả lời.
- **Đợt 3**: tổng Vàng khớp dữ liệu mẫu; không đường nào lộ bài úp.
- **Mọi đợt**: `npm test`, `node tools/thu-admin.js <thư-mục-ảnh>`, `tools/audit-ui.js` ở 360×640, 390×844, 412×915, và `node tools/thu-tai-tho.js` cho trang quản trị; trang vẫn mượt với 200 người trong sổ.

## 6. Điều cần để ý

- `server/src/admin.js`, `friends.js`, `table-do.js` đang có phần sửa **chưa commit** của phiên ĐIỀU HÀNH (mời người bị khóa ra khỏi bàn Card). Phần máy chủ của kế hoạch này chỉ bắt đầu sau khi phần đó được commit.
- Mỗi lần mở trang đang tải toàn bộ sổ, 30 giây một lần. Với vài chục người thì ổn; đã đo với 200 người mẫu: 84 KB mỗi lần, vẽ danh sách dưới 1 mili giây, chưa cần chia trang.
- Deploy máy chủ trước, web sau, xin Sếp từng lần.
