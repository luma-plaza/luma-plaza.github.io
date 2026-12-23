# Yêu cầu gửi Codex: hình cho sảnh Plaza (23/12/2026)

Giao vào thư mục đang đứng (`nguon/codex-plaza-20261223/`), mỗi nhóm một thư mục con `A/`, `B/`, `C/`. **Không sửa tệp nào ngoài thư mục con của nhóm mình.** Làm xong viết `GIAO.md` trong thư mục con: tên tệp, cỡ thật, lời nhắc đã dùng, điều chưa đạt.

**Bối cảnh:** LUMA Plaza là sảnh chứa nhiều game nhỏ trên điện thoại dọc, người lớn 16+, sang trọng: tím mận, đỏ rượu vang, vàng 18K, men đen bóng, ánh đèn ấm. Trong `xem/` có ảnh để khớp chất liệu và ánh sáng (`gold.webp`, `chip.webp`, `frame-crown.webp`, `shop-san.webp`, `zone-*.webp`) và ảnh chụp giao diện hiện nay (`hien-*`): những thứ phẳng trong đó là thứ cần thay.

**Luật chung:** tác phẩm gốc, không bắt chước game hay thương hiệu nào. **Không chữ, không số, không logo, không watermark.** Ánh sáng chính từ trên trái, vẽ 3D bóng bẩy như trang sức. Ảnh ghi "alpha" phải là PNG nền trong suốt thật; không làm được thì nền phẳng đúng `#00FF00`, vật không có màu xanh lá đó, không đổ bóng lên nền. Vật nằm giữa, chừa 6% mép. Vẽ mỗi vật một ảnh riêng, không vẽ cả bộ trong một tấm rồi cắt. Vẽ xong tự thu về cỡ hiện thật (ghi ở bảng) để xem còn đọc ra không; không đạt thì vẽ lại.

## Nhóm A: vòng quay và rương (alpha, 1024×1024)

| Tệp | Hiện ở | Nội dung |
|---|---|---|
| `vong-vien.png` | 330 px | Vành ngoài của vòng quay may mắn, nhìn **chính diện tuyệt đối**, tròn đều, vàng 18K chạm nổi, 24 bóng đèn nhỏ sáng ấm cách đều. Lòng vòng **trống, trong suốt hoàn toàn**: đường kính lòng bằng 84% đường kính ngoài. Vành chạm sát mép ảnh (chừa 1%). |
| `vong-num.png` | 60 px | Núm giữa vòng quay: mặt tròn chính diện, vàng, ngôi sao bốn cánh như trên `gold.webp` bằng đá tím mận |
| `vong-kim.png` | 44 px | Kim chỉ: mũi nhọn **chúc thẳng xuống**, vàng, một viên hồng ngọc, đối xứng trái phải |
| `ruong-lam-dong.png`, `ruong-lam-mo.png` | 96 px | Rương báu men xanh lam thẫm, đai vàng, nhìn chính diện hơi từ trên. Bản đóng và bản mở nắp, bên trong tỏa sáng vàng, đầy đồng vàng |
| `ruong-hong-dong.png`, `ruong-hong-mo.png` | 96 px | Như trên, men đỏ rượu vang |
| `ruong-vang-dong.png`, `ruong-vang-mo.png` | 96 px | Như trên, toàn vàng ròng, viền ngọc trai |

Hai bản đóng và mở của cùng một rương phải trùng thân: cùng cỡ, cùng góc nhìn, cùng vị trí đáy (dùng bản đóng làm ảnh gốc để sửa thành bản mở). Ba màu cùng một dáng.

## Nhóm B: huy hiệu nhỏ (alpha, 1024×1024)

**Sáu huy hiệu game**, hiện ở 38 px, dùng trước mỗi dòng nhiệm vụ. Mỗi cái là một đĩa men tròn viền vàng mảnh, giữa là **một vật duy nhất, to, bóng rõ**, chiếm 70% đĩa. Sáu màu nền phải khác hẳn nhau.

| Tệp | Nền men | Vật |
|---|---|---|
| `game-card.png` | đỏ rượu vang | quân bích vàng |
| `game-blocks.png` | tím | khối chữ T bằng pha lê nhiều màu |
| `game-swim.png` | xanh lam sáng | cá đang bơi vút lên, đuôi dài |
| `game-reef.png` | xanh ngọc sâu | nhành san hô hồng cam |
| `game-bonbon.png` | hồng đậm | viên kẹo trái tim bóng |
| `game-plaza.png` | đen men | ngôi sao bốn cánh vàng như trên `gold.webp` |

**Mười huân chương danh hiệu**, hiện ở 72 px. Không nằm trong đĩa tròn: mỗi cái một dáng riêng, vàng và đá quý. Tầng cao phải quý hơn hẳn tầng thấp.

| Tệp | Tầng | Hình |
|---|---|---|
| `hieu-regular.png` | 1 | chìa khóa cửa sảnh bằng đồng thau |
| `hieu-host.png` | 2 | hai ly sâm panh chạm nhau |
| `hieu-diver.png` | 2 | mũ lặn cổ bằng đồng |
| `hieu-tank.png` | 2 | bể cá cầu thủy tinh nhỏ có cá vàng |
| `hieu-stack.png` | 2 | tháp khối vuông pha lê |
| `hieu-candy.png` | 2 | hộp kẹo mở, kẹo ngọc |
| `hieu-bluff.png` | 3 | mặt nạ dạ hội nửa mặt, lông vũ tím |
| `hieu-sprint.png` | 3 | đồng hồ bấm giờ có cánh |
| `hieu-champ.png` | 4 | cúp vàng có hai lá bài trơn bắt chéo phía sau |
| `hieu-top.png` | 5 | vương miện vàng đính kim cương trên đệm nhung đỏ, lộng lẫy nhất |

## Nhóm C: tranh và quà

| Tệp | Cỡ | Hiện ở | Nội dung |
|---|---|---|---|
| `kho-vang.png` | 1536×768, không alpha | rộng 390 px | Đầu bảng Kho Vàng: cửa hầm vàng tròn mở hé, bên trong đồng vàng (như `gold.webp`) và chip đỏ (như `chip.webp`) chất đống, ánh sáng ấm. Vật chính ở giữa. **Bốn mép tối dần về tím đen `#0b0714`** để hòa vào nền |
| `the-reef.png` | 1680×720, không alpha | 430×170 px | Thẻ game LUMA Reef, cùng kiểu `zone-swim.webp`, `zone-bonbon.webp`: **40% bên trái tối êm** (xanh ngọc đen) để đặt chữ, bên phải là bể cá sang trọng sáng rực, cá rồng vàng lớn nhìn ngang rõ dáng, san hô hồng cam, vài cá nhỏ. Sáng và rõ hơn hẳn `hero-reef.jpg` |
| `ban-be.png` | 1024×1024, alpha | 200 px | Bảng Bạn bè lúc chưa có ai: hai ghế nhung đỏ rượu vang quay vào bàn tròn nhỏ, trên bàn hai ly và một ngọn nến, một ghế có hộp quà nhỏ; ấm, mời gọi, không có người |
| `dia-card.png`, `dia-blocks.png`, `dia-bonbon.png` | 1024×1024, alpha | 86 và 158 px | **Nhãn dán giữa đĩa than**: chỉ một hình tròn đặc, chính diện, sát mép ảnh, có lỗ nhỏ đen ở tâm. Card: đỏ rượu, bốn chất bài vàng xếp quanh; Blocks: xanh lam, khối pha lê xếp vòng; Bonbon: hồng, kẹo ngọc xếp vòng |
| `qua-1.png` … `qua-4.png` | 1024×1024, alpha | 48 px | Quà mốc điểm danh 7, 14, 21 ngày và đủ tháng: túi nhung nhỏ buộc dây vàng; hộp quà tím nơ vàng; tráp gỗ mun nạm vàng; rương pha lê đầy vàng, tỏa sáng. Cái sau quý hơn hẳn cái trước, dáng khác nhau rõ khi nhỏ |
