# Kế hoạch: màn chờ vào LUMA Plaza (22/12/2026)

Màn chờ là `#loader` trong `sanh3d/index.html`, hiện khi mở app hoặc tải lại. Đi từ game về thì dùng lớp chuyển cảnh `kit/scene.js`, không qua màn này.

## Bệnh của bản cũ (đo bằng `tools/xem-cho.js`, mạng 700 KB/giây)

| Bệnh | Bằng chứng |
|---|---|
| Nền xanh trống, không giống nơi sắp vào | sảnh là đỏ rượu + vàng, màn chờ là xanh dương trơn |
| Mẹo nằm trong hộp có viền | trái luật "UI không đóng khung" |
| Đứng 0% tới gần 3 giây | thanh chỉ bắt đầu chạy sau khi thư viện 3D tải xong |
| Phòng 3D tải muộn | mô hình và ảnh sáng chỉ được gọi sau khi mã chạy |
| Hết tải thì mờ đi, không có khoảnh khắc | bỏ phí lúc người chơi háo hức nhất |
| Chữ kỹ thuật ("giải mã", "GPU", "texture") | người chơi không cần biết |

## Ý tưởng: đêm khai trương

Người chơi đứng trước cửa Plaza ban đêm. **Tải tới đâu, mặt tiền sáng tới đó**, khe cửa hắt ánh vàng cao dần. Tải xong, **hai cánh cửa mở ra, nhìn thấy chính phòng 3D thật** phía sau, camera bước qua cửa.

## Việc làm

1. **Tranh mặt tiền** (Codex vẽ): một tranh, cửa đôi hình chữ nhật để mã cắt ra hai cánh. WebP nhẹ, kèm bản mờ nhúng thẳng trong trang để có hình ngay.
2. **Bố cục**: logo trên, cửa giữa, dưới là một vạch vàng mảnh có viên thoi chạy, một dòng trạng thái và phần trăm, mẹo là chữ nổi. Không hộp.
3. **Tiến độ thật từ giây đầu**: tính theo từng tệp tải xong, gồm cả thư viện 3D; không bao giờ lùi.
4. **Gọi sẵn** mã rồi tới phòng 3D, chỉ sau khi màn chờ đã hiện, không tải hai lần.
5. **Mở cửa**: chỉ dùng transform/opacity. Máy bật giảm chuyển động thì chỉ mờ dần.
6. **Chữ**: đổi sang lời dễ hiểu, đủ Việt/Anh.

## Đạt khi

- 360×640, 390×844, 412×915, cả Việt và Anh: không lỗi audit, không tràn chữ, mép cửa khớp tranh.
- Phần trăm nhích trong giây đầu, thời gian mở sảnh không chậm hơn bản cũ.
- `npm test` đạt; vào từ game vẫn bỏ qua màn này.

## Kết quả 22/12 (bản `lpz-v337`, chưa đẩy web)

- Dùng tranh **bản B** của Codex (`nguon/codex-man-cho-20261222/mat-tien-b.png`, nén còn 103 KB). 58 bóng đèn quanh cửa bật dần theo phần trăm.
- Đo ở mạng 700 KB/giây: khung hình đầu và lúc sảnh sẵn sàng **ngang bản cũ** (khoảng 0,65 giây và 7–8 giây), không nhanh hơn vì nghẽn ở dung lượng tải. Cái được là phần trăm nhích ngay từ đầu. Cảnh mở cửa dài hơn cảnh mờ cũ khoảng 0,8 giây.
- Mã 3D hỏng hoặc 25 giây không tải thêm được gì: tự sang Sảnh 2D (đã thử bằng cách chặn thư viện 3D).
- Chưa thử trên điện thoại thật.

**Đừng vấp**: `importmap` phải đứng trước mọi `modulepreload`, không thì cả sảnh không chạy · gọi sẵn trong `<head>` làm khung hình đầu chậm từ 0,7 lên 2 giây · `mix-blend-mode` trong `.ldCanh` làm cánh cửa phẳng lì, không xoay.

**Lệnh**: `node tools/xem-cho.js <thư-mục-ảnh> [vi|en] [lệch-cổng] [KB/giây] [390x844]` (chụp) · `node tools/do-cho.js [thư-mục-bản-cũ]` (đo) · `python tools/lam_man_cho.py [tranh.png]` (đổi tranh).

## Phiếu vẽ cho Codex

Một ảnh dọc PNG, RGB, không chữ. Mặt tiền một tòa giải trí hư cấu sang trọng ban đêm, art deco, **nhìn thẳng chính diện, đối xứng tuyệt đối qua trục dọc giữa ảnh**, không phối cảnh chéo.

- **Khung**: ảnh dọc cao nhất có thể (tỉ lệ lý tưởng 6:13; nếu chỉ ra được 2:3 thì dồn mọi thứ quan trọng vào 46% bề ngang ở giữa, hai bên là tường tối).
- **Cửa đôi đóng kín** ở giữa: đúng **hình chữ nhật đứng, cạnh thẳng, góc vuông**, đỉnh ở khoảng 34% chiều cao, chân ở khoảng 73%, rộng khoảng 26–28% bề ngang ảnh 2:3 (60% bề ngang phần giữa). Hai cánh bằng nhau, khe giữa thẳng đứng đúng tâm. Cánh sơn mài đỏ rượu vang đậm, nẹp vàng 18K hình quạt art deco, tay nắm vàng dài. Khung cửa vàng dày rõ ràng bao quanh.
- **Trên cửa** (22–33%): ô quạt kính art deco phát sáng ấm. **Trên nữa** (0–20%): trời đêm tím than gần đen và tường tối, trơn, để mã đặt logo.
- **Hai bên cửa**: cột men đen nẹp vàng, đèn tường art deco sáng ấm, cây cảnh nhỏ.
- **Dưới** (75–100%): bậc đá đen bóng phản chiếu ánh vàng và thảm đỏ chạy thẳng tới người xem; phần 80–100% tối dần, ít chi tiết, để mã đặt chữ.
- **Chất**: cùng thế giới với phòng 3D trong ảnh tham khảo (đỏ rượu, xanh đêm, vàng 18K, men đen, đèn ấm); dựng 3D điện ảnh, sắc nét, có không khí.
- **Cấm**: chữ, số, logo, biển hiệu, người, xe, bộ bài hay máy đánh bạc, viền quanh ảnh, watermark; không bắt chước tòa nhà hay thương hiệu có thật.
