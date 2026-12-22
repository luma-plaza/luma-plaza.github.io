# Yêu cầu gửi Codex: hình cho Shop Plaza, đợt 1 (22/12/2026)

Giao vào `nguon/codex-shop-20261222/` (tạo nếu chưa có). **Không sửa tệp nào ngoài thư mục đó.** Mỗi nhóm viết sau cùng `GIAO-<nhóm>.md`: danh sách tệp, cỡ thật, lời nhắc đã dùng, điều chưa đạt.

**Bối cảnh:** LUMA Plaza là sảnh chứa nhiều game nhỏ trên điện thoại dọc, người lớn 16+, sang trọng: tím mận, đỏ rượu vang, vàng 18K, men đen bóng, ánh đèn ấm. Xem để khớp chất liệu và ánh sáng: `img/bg-plaza.webp`, `poker/img/frame-crown.webp`, `poker/img/frame-laurel.webp`, `img/av-p1.webp`, `img/av-vy.webp`, `img/av-khang.webp`.

**Luật chung:** tác phẩm gốc, không bắt chước danh thiếp hay nhân vật của game khác. **Không chữ, không số, không logo, không watermark.** Ánh sáng chính từ trên trái. Tầng giá cao phải nhìn ra ngay là quý hơn tầng thấp.

## Nhóm A: thẻ tên (12 tệp, PNG 1536×512, không alpha)

Thẻ tên là tấm nền nằm ngang phía sau ảnh đại diện và tên người chơi. Nó hiện ở hai kiểu, một tệp phải dùng được cho cả hai:
- **Hồ sơ**: nguyên tấm, tỉ lệ 3:1, rộng khoảng 390 px.
- **Dòng trong danh sách bạn**: chỉ còn **dải ngang ở giữa**, cao khoảng 40% tấm, rộng 400 px.

Vì vậy:
- **35% bên trái phải tối, êm, ít chi tiết**: ảnh đại diện nằm ở đây. Từ 35% tới 65% vẫn dịu để chữ trắng và chữ vàng đọc rõ.
- Hình chính nằm ở **40% bên phải**, và phần đẹp nhất của nó phải lọt trong dải ngang giữa.
- Tấm ảnh chạy tràn mép. Không viền, không góc bo, không khung, không bóng đổ ngoài, không người.
- Vẽ `the-lua-man`, `the-vinh-san-ho`, `the-cung-dien` trước. Tự cắt dải giữa 1536×205, thu còn 400×53 để xem. Ba tấm phải khác nhau rõ và chữ trắng đặt bên trái đọc được, rồi mới vẽ tiếp.

| Tệp | Tên trong game | Tầng | Nội dung |
|---|---|---|---|
| `the-lua-man.png` | Lụa mận | 1 | Lụa tím mận gấp nếp mềm, một đường chỉ vàng mảnh |
| `the-da-dem.png` | Đá đêm | 1 | Đá phiến đen xanh, vân nhẹ, ánh trăng lướt trên mặt |
| `the-vuon-trang.png` | Vườn trăng | 2 | Vườn đêm, trăng tròn sau lá, hoa trắng, đom đóm |
| `the-pho-den.png` | Phố đèn | 2 | Phố cổ sau mưa, dãy đèn lồng ấm, mặt đường phản chiếu |
| `the-vinh-san-ho.png` | Vịnh san hô | 3 | Dưới nước xanh ngọc sâu, san hô hồng cam, tia nắng, đàn cá nhỏ |
| `the-nha-hat.png` | Nhà hát | 3 | Khán phòng nhung đỏ, ban công mạ vàng, một luồng đèn sân khấu |
| `the-dai-thien-van.png` | Đài thiên văn | 4 | Kính thiên văn và vòng thiên cầu bằng vàng dưới dải ngân hà |
| `the-cung-dien.png` | Cung điện | 5 | Đại sảnh ngọc trai và vàng ròng, đèn chùm pha lê, cánh cửa mở ra ánh sáng, bụi vàng bay; lộng lẫy hơn hẳn bảy tấm trên |
| `the-so-ca.png` | Sổ cá đầy | thưởng | Tám con cá cảnh nhiều loài bơi thành vòng cung quanh rong và ngọc trai |
| `the-khoi-vang.png` | Khối vàng | thưởng | Các khối vuông bằng thủy tinh màu xếp khít, một hàng phát sáng vàng |
| `the-hai-trinh.png` | Hải trình | thưởng | Đường bơi phát sáng chạy qua hẻm biển sâu tới vùng nước đầy nắng |
| `the-kim-cuong.png` | Bậc Kim cương | thưởng | Men tím than, tinh thể kim cương lớn, cánh pha lê, tia lửa vàng trắng |

Bốn tấm "thưởng" không bán, chỉ mở bằng thành tích: đẹp ngang tầng 4, và mỗi tấm nhìn vào biết ngay là của game nào.

## Nhóm B: ảnh đại diện (6 tệp, PNG 1024×1024, không alpha)

Chân dung bán thân, cùng kiểu vẽ với `img/av-*.webp` để đứng chung một bộ. Game cắt ảnh thành **hình tròn** và hiện nhỏ nhất ở **36 px**.
- Mặt ở giữa, chiếm khoảng 45% chiều cao, mắt ở khoảng 42% từ trên xuống. Tóc và mũ nằm trọn trong hình tròn. Nền tối, đơn giản, tách rõ khỏi tóc.
- Tất cả là **người lớn, nhìn rõ từ 25 tuổi trở lên**, trang phục lịch sự. Không giống bất kỳ người thật, diễn viên hay nhân vật nào đã có.
- Vẽ `nguoi-1` và `nguoi-6` trước, thu còn 36 px để tự xem.

| Tệp | Tên trong game | Tầng | Nhân vật |
|---|---|---|---|
| `nguoi-1.png` | Phi công | 2 | Nam khoảng 30, áo khoác da nâu, kính phi công đẩy lên trán |
| `nguoi-2.png` | Họa sĩ | 2 | Nữ khoảng 30, tóc búi cài cọ vẽ, tạp dề vải thô, vệt màu nhỏ trên má |
| `nguoi-3.png` | Người làm vườn đêm | 2 | Nữ khoảng 35, khăn lụa xanh rêu, hoa trắng bên tai, ánh trăng (đi bộ với thẻ Vườn trăng) |
| `nguoi-4.png` | Nhạc trưởng | 3 | Nam khoảng 55, tóc bạc, đuôi tôm đen, ánh đèn sân khấu |
| `nguoi-5.png` | Thuyền trưởng | 3 | Nam khoảng 45, râu gọn, áo hải quân xanh đậm khuy vàng |
| `nguoi-6.png` | Nữ hoàng dạ tiệc | 4 | Nữ khoảng 40, váy dạ hội kín đáo màu rượu vang, vương miện mảnh và khuyên ngọc trai, đèn chùm phía sau (đi bộ với thẻ Cung điện) |

Tổng cộng 18 tệp. Thứ tự làm: ba thẻ mẫu, hai ảnh người mẫu, phần còn lại của A, rồi B.
