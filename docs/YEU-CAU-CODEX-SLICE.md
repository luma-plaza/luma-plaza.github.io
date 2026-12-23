# Yêu cầu gửi Codex: hình cho LUMA SLICE, đợt 1 (23/12/2026)

Giao vào `nguon/codex-slice-20261223/` (tạo nếu chưa có). **Không sửa tệp nào ngoài thư mục đó.** Xong mỗi nhóm viết `GIAO-<nhóm>.md`: danh sách tệp, cỡ thật, lời nhắc đã dùng, điều chưa đạt.

**Bối cảnh:** LUMA SLICE là game vuốt chém hoa quả trên điện thoại dọc, một phần của LUMA Plaza: người lớn 16+, sang trọng, đá đen, vàng 18K, ánh đèn ấm. Quả trong game là khối 3D dựng bằng mã (cam, chanh, kiwi, dưa hấu), nên **không cần vẽ quả rời**. Xem để khớp chất liệu: `img/bg-plaza.webp`, `swim/img/logo.webp`, `bonbon/img/logo.webp`, `img/game-swim.webp`, `img/card-a-swim.webp`.

**Luật chung:** tác phẩm gốc, không bắt chước hình, chữ, nhân vật, bố cục của game chém hoa quả nào có sẵn. Không ninja, không võ sĩ, không watermark. Ánh sáng chính từ trên trái.

## Nhóm A: nền sân chém (2 tệp, PNG 1080×2560, không alpha)
Quả, nước quả và chữ sẽ nằm đè lên, nên nền phải **tối, êm, tương phản thấp**; độ sáng trung bình dưới 25%.

| Tệp | Nội dung |
|---|---|
| `nen-san.png` | Nhìn thẳng từ trên xuống mặt quầy đá đen vân vàng rất mảnh, quầng đèn ấm ở khoảng 1/3 phía trên, tối dần ra mép và xuống đáy. Không đồ vật, không khung, không vạch kẻ. |
| `nen-cho.png` | Cùng mặt đá đó cho màn chờ: một con dao vàng lưỡi cong nằm chéo ở giữa, cạnh vài lát cam, kiwi, dưa hấu còn đọng nước. 22% trên cùng để trống cho logo, 25% dưới cùng để trống cho nút. |

## Nhóm B: logo (1 tệp, PNG 1920×720, nền trong suốt)
`logo.png`: chữ **LUMA** nhỏ ở trên, **SLICE** lớn ở dưới, đúng chính tả. Chữ vàng khối cùng họ với logo Swim và Bonbon; riêng SLICE bị một nhát chém sạch cắt chéo, hai nửa lệch nhau một chút, mặt cắt lộ ruột cam mọng. Đọc được khi thu còn rộng 200px.

## Nhóm C: biểu tượng 12 phép (12 tệp, PNG 512×512, nền trong suốt)
Mỗi hình một khối rõ, viền ngoài gọn, chiếm khoảng 84% khung, đúng tâm, không khung tròn hay ô vuông bao quanh, không chữ. **Phải nhận ra khi thu còn 24px.** Vẽ `song`, `lua`, `bang` trước, thu về 24px và 66px trên nền đen để tự kiểm, đạt rồi mới vẽ tiếp.

| Tệp | Phép | Màu chủ | Hình |
|---|---|---|---|
| `phep-rong.png` | Lưỡi rộng | vàng kem | Một lưỡi dao bản to, vầng sáng nới ra hai bên |
| `phep-song.png` | Song kiếm | vàng | Hai lưỡi dao song song |
| `phep-hut.png` | Nam châm | đỏ, bạc | Nam châm chữ U hút một giọt nước quả |
| `phep-bang.png` | Băng | xanh băng | Bông tuyết pha lê dày |
| `phep-lua.png` | Lửa | cam | Ngọn lửa có lõi sáng |
| `phep-set.png` | Sét | tím nhạt | Tia sét khối |
| `phep-khien.png` | Khiên | xanh ngọc | Khiên kim loại viền vàng |
| `phep-luoi.png` | Lưới đỡ | xanh lá nhạt | Tấm lưới căng võng, mũi tên nảy lên |
| `phep-mua.png` | Mưa quả | nhiều màu | Ba quả rơi cùng vệt sáng |
| `phep-phale.png` | Pha lê | hồng tím | Quả táo bằng pha lê |
| `phep-trum.png` | Phá trùm | đỏ dưa | Dưa hấu lớn nứt đôi |
| `phep-lieu.png` | Liều | đỏ tươi | Trái tim có lưỡi dao xuyên chéo |

## Nhóm D: ảnh vào game (2 tệp, PNG, không alpha, không chữ)
- `the-slice.png`, cùng cỡ và cùng bố cục với `img/card-a-swim.webp`: nhát chém vàng xẻ qua cam và dưa hấu, nước quả tung lên trên nền đá đen.
- `game-slice.png`, cùng cỡ với `img/game-swim.webp`, cùng kiểu cắt nền với tệp đó: biểu tượng nhỏ, nửa quả cam và lưỡi dao vàng.

**Thứ tự:** A, B, C, D. Xong nhóm nào giao nhóm đó.
