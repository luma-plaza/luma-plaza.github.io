# Quy chuẩn hình ảnh — Bí Trận Kỳ

Chủ đề mặc định (19/12, thay "Sa bàn mực tàu"): **"Hắc Thạch Kim Tuyến"**: đen, trắng ngọc, chỉ vàng, một chấm son. Bàn cẩm thạch đen đánh bóng, vân trắng mảnh, lưới dát vàng. Quân Đỏ là ngọc trắng chữ son, quân Đen là hắc thạch chữ vàng, cả hai có viền vàng. Giao diện tông than chì, viền vàng lá. Màn chính tranh thủy mặc đen trắng, chỉ một mặt trời son. 2D và 3D phải dùng cùng một bộ màu và chất liệu. Điện thoại chỉ cầm dọc. Các bảng màu bên dưới là bộ cũ (sẽ thành bộ "Giấy Dó cổ" trong shop). Mọi màn hình theo đúng trang này. Muốn đổi thì sửa ở đây trước rồi mới sửa mã.

## 1. Bảng màu
| Vai trò | Mã | Dùng cho |
|---|---|---|
| Mực nền | `#0d1815` → `#16231f` | Nền app, thẻ |
| Giấy dó | `#f3e8cd` / `#e9d8ae` / `#dcc592` | Mặt bàn (sáng → tối) |
| Nét mực trên giấy | `#5a4527` | Đường kẻ, chữ trên bàn |
| Son (phe Đỏ) | `#b3261e` (chữ) · `#a3261c` (viền sơn) | Quân Đỏ, nút nguy hiểm |
| Mực (phe Đen) | `#1d2b2a` (chữ) · `#223230` (viền) | Quân Đen |
| Ngọc (nhấn chính) | `#3fbf9a` | Nút chính, chấm nước đi |
| Đồng cổ (nhấn phụ) | `#d9b45a` | Tiêu đề pha, chiêu Tướng, vàng thắng |
| Chữ phụ | `#9bb0a6` | Mô tả, chú thích |
| Linh Tuyền | `#38d6c8` | Ô suối |
| Thành Lũy | `#d9a05a` | Ô thành |
| Truyền Tống | `#b48ef0` | Ô cổng |
| Phục Địa | `#e0644f` | Bẫy, quân bị giữ |

Không dùng màu địa hình cho phe; hai phe phân biệt bằng **cả màu lẫn chữ** (帥/將, 俥/車, 傌/馬, 炮/砲, 相/象, 仕/士, 兵/卒) cho người mù màu.

## 2. Chữ
- Chữ Hán và tiêu đề: **LXGW WenKai TC** (OFL), tệp cắt gọn `fonts/wenkai-sub.woff2`. Thêm chữ Hán mới thì phải cắt lại font (lệnh ở `docs/QUY-TRINH-FONT.md`).
- Chữ thường: **Be Vietnam Pro** (OFL) 400/600/700.
- Cỡ tối thiểu trên điện thoại: 12 px chú thích, 14 px nội dung, 17 px tiêu đề. Chữ trên quân ≥ 52% đường kính quân.

## 3. Chất liệu (3D)
| Vật | Chất liệu |
|---|---|
| Án thư (nền dưới bàn) | Gỗ mun nâu đỏ, vân dọc, độ nhám 0,75 |
| Khung bàn | Gỗ gụ `#6b4423`, cạnh vát |
| Mặt bàn | Giấy dó có xơ, độ nhám 0,92, không bóng |
| Quân | Thân gỗ hoàng đàn (có vân), mặt ngà có chữ khắc lõm tô màu, viền sơn mài son/mực bóng nhẹ |
| Khối Đá | Đá xám góc cạnh, phẳng mặt |
| Suối | Nước trong xanh ngọc, gợn lan, có lá sen |
| Thành | Gạch vàng đất, răng cưa |
| Cổng | Vòng ngọc tím phát sáng, xoáy hạt |

Ánh sáng: một nắng xiên ấm (từ trái-trên) + ánh trời dịu + phản chiếu phòng (môi trường) mờ. Bóng mềm.

## 4. Chuyển động (thời lượng chuẩn)
| Việc | Thời lượng | Ghi chú |
|---|---|---|
| Đi quân | 260 ms + 28 ms/ô | Nhấc theo cung, đặt có nảy |
| Ăn quân | 520 ms | Văng ra + hạt + rung camera 0,25 s + rung tay |
| Hiện quân (bày binh) | 420 ms | Rơi từ trên xuống, lệch nhịp ngẫu nhiên ≤180 ms |
| Chiếu | 900 ms | Chữ 將 viết nét bút lông giữa màn hình |
| Chiêu Tướng | 1100 ms | Thẻ ấn chữ Tướng trượt chéo + tên chiêu |
| Thắng / thua | 1200 ms | Ấn son 勝 / 敗 / 和 đóng xuống |
| Nút bấm | 120 ms | Thu 97% |

Có chế độ "giảm chuyển động" (theo cài đặt hệ thống `prefers-reduced-motion`): bỏ rung camera, rút ngắn hiệu ứng.

## 5. Âm thanh
Gỗ "cạch" khi đặt quân; tiếng gỗ va + vỡ khi ăn; đàn tranh (tổng hợp Karplus-Strong, thang ngũ cung) làm nhạc nền nhẹ; tiếng chông cho bẫy; tiếng nước cho suối. Tất cả tạo bằng mã (WebAudio), không dùng tệp có bản quyền.

## 6. Biểu tượng & giao diện
- Biểu tượng: nét mực đơn giản, nền tròn màu địa hình 30% độ đục, viền 2 px.
- Nút: bo 12 px, cao ≥ 44 px trên điện thoại. Nút chính màu ngọc, nút "gold" cho hành động quan trọng (Sẵn sàng, Chơi ngay).
- Bố cục dọc điện thoại: bàn trên, thông tin giữa, hành động dưới.

## 7. Hiệu năng
Bản 3D: tối đa 60 FPS khi có hoạt cảnh, 30 FPS khi chỉ có suối/cổng chuyển động, ngừng vẽ khi tĩnh. Độ nét tối đa 2×. Bóng 1024². Không dùng ảnh nặng: kết cấu vẽ bằng canvas lúc chạy.
