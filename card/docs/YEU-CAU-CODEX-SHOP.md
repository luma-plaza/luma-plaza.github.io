# Yêu cầu gửi Codex — LUMA CARD, Shop mới (22/12/2026)

Giao vào `poker/nguon/shop-20261222/` (tạo nếu chưa có). Viết **sau cùng** `GIAO.md`: danh sách tệp, cỡ thật, alpha thật hay không, điều chưa đạt. **Không sửa tệp nào ngoài thư mục đó.**

**Bối cảnh:** Sếp muốn Shop đẹp như cửa hàng game gacha cao cấp, món phân tầng độ hiếm: ★ Thường (bạc xám), ★★ Hiếm (lam), ★★★ Sử thi (tím), ★★★★ Huyền thoại (vàng cam), ★★★★★ Thần thoại (hồng ngọc). Món càng hiếm càng cầu kỳ: vật liệu quý hơn, chi tiết chạm trổ nhiều hơn, có lấp lánh/ánh sáng phát ra. Game cho người 16+: sang, tinh, như casino khách sạn năm sao về đêm (đen nhung, tím mận, vàng kim). Cùng chất với bộ biểu tượng đã có (vàng đánh bóng 18K + men đen onyx + đá quý).

**Điều khoản:** tác phẩm gốc. Không bắt chước game, thương hiệu, app poker, họa sĩ có thật (đặc biệt không giống Genshin hay game gacha nào). Không chữ, chữ ký, watermark, logo, chữ số. Alpha phải trong suốt thật (không vẽ ô bàn cờ giả trong suốt). Nếu khó làm alpha: vẽ trên nền **xanh lá phẳng #00FF00** và thêm hậu tố `-green` vào tên tệp (vd `frame-rose-green.png`), Claude tự tách nền; khi đó vật thể không được có màu xanh lá.

## A. Mặt bàn — 8 tệp `felt-<id>.png`, 1024×1024, RGB, **lặp liền mép (tileable)**

Vân bề mặt nhìn thẳng từ trên xuống, ánh sáng đều, **tương phản thấp** (lá bài và chip đặt lên phải nổi), không vật thể, không bóng đổ lớn, không viền khung.

| Tệp | Độ hiếm | Nội dung |
|---|---|---|
| `felt-leather.png` | ★ | Da bò thuộc màu nâu bò, thớ da mịn |
| `felt-moss.png` | ★ | Nỉ len xanh rêu xám, sợi mịn |
| `felt-mahogany.png` | ★★ | Gỗ gụ đỏ nâu đánh vecni, vân gỗ dài mịn |
| `felt-sapphire.png` | ★★ | Nỉ nhung xanh lam ngọc, có vân tuyết nhung nhẹ |
| `felt-midnight.png` | ★★★ | Nhung xanh đêm thẫm, rải hoa văn chỉ bạc rất mảnh hình sao nhỏ thưa |
| `felt-marble.png` | ★★★★ | Đá cẩm thạch đen tuyền có gân vàng kim chạy mảnh |
| `felt-ruby.png` | ★★★★★ | Nhung đỏ hồng ngọc thẫm, hoa văn gấm damask chìm cùng màu, vài sợi chỉ vàng |
| `felt-nebula.png` | ★★★★★ | Nhung tím than như bầu trời đêm: tinh vân tím hồng mờ, bụi sao vàng lấp lánh (vẫn tối, tương phản thấp) |

## B. Lưng bài — 5 tệp `back-<id>.png`, 360×504, RGB, góc vuông (game tự bo), viền trắng ngà mảnh, **đối xứng khi xoay 180°**

Cùng khổ và kiểu viền với 3 lưng bài cũ (`poker/img/back-classic.webp`, `back-royal.webp`, `back-neon.webp`).

| Tệp | Độ hiếm | Nội dung |
|---|---|---|
| `back-silk.png` | ★ | Lụa màu ngà, hoa văn hình thoi chìm đơn giản màu vàng nhạt |
| `back-jade.png` | ★★ | Men ngọc bích xanh, viền hoa văn vân mây vàng mảnh |
| `back-peacock.png` | ★★★ | Lông công xanh lam ngọc lục bảo cách điệu đối xứng, khảm vàng |
| `back-ruby.png` | ★★★★ | Men đen onyx, ren vàng chạm lộng tinh xảo, viên ruby cắt giác ở tâm phát sáng |
| `back-celestial.png` | ★★★★★ | Bầu trời đêm tím than, la bàn thiên văn bằng vàng chạm trổ, mặt trời và trăng lưỡi liềm, đá quý nhỏ lấp lánh, quầng sáng vàng |

## C. Khung ảnh đại diện — 7 tệp `frame-<id>.png`, 512×512, **alpha**

Vòng khung tròn quanh ảnh đại diện. **Lòng khung là hình tròn trong suốt hoàn toàn, đường kính đúng 62% khổ ảnh (≈318 px), tâm ở giữa ảnh.** Phần trang trí nằm từ mép lỗ ra tới tối đa 96% khổ; có thể có chi tiết nhô (vương miện, cánh) ở trên/dưới nhưng trong khổ ảnh. Nhìn thẳng, ánh sáng studio xiên trái trên.

| Tệp | Độ hiếm | Nội dung |
|---|---|---|
| `frame-silver.png` | ★ | Vòng bạc đánh bóng trơn, mảnh |
| `frame-rose.png` | ★★ | Vòng vàng hồng, khắc chìm hoa văn dây lá mảnh |
| `frame-gold.png` | ★★ | Vòng vàng 18K bản vừa, viền vát, 4 viên đá nhỏ ở 4 hướng |
| `frame-laurel.png` | ★★★ | Vòng nguyệt quế vàng ôm quanh, lá chạm chi tiết, buộc nơ ruy băng tím ở dưới |
| `frame-quads.png` | ★★★★ | Vòng men đen viền vàng, bốn biểu tượng chất bài (bích, cơ, rô, chuồn) bằng vàng đính ruby ở 4 hướng |
| `frame-crown.png` | ★★★★ | Vòng vàng dày chạm trổ, vương miện vàng đính ruby và ngọc lục bảo nhô lên ở đỉnh |
| `frame-phoenix.png` | ★★★★★ | Hai cánh chim lửa cách điệu bằng vàng và lửa hồng ngọc ôm quanh vòng, đuôi lông vũ rủ xuống dưới, tia sáng và tàn lửa lấp lánh |

## D. Chip — 5 tệp `chip-<id>.png`, 256×256, **alpha**

Một đồng chip poker nhìn hơi chéo từ trên (như `poker/img/chip.webp`), chiếm ~84% khung, đọc rõ khi thu còn 40 px.

| Tệp | Độ hiếm | Nội dung |
|---|---|---|
| `chip-ivory.png` | ★ | Chip ngà trắng, sọc viền nâu gỗ |
| `chip-jade.png` | ★★ | Chip ngọc bích xanh, sọc viền trắng, chạm hoa văn mây vàng ở giữa |
| `chip-crystal.png` | ★★★ | Chip pha lê trong xanh băng, cạnh giác sáng lấp lánh |
| `chip-obsidian.png` | ★★★★ | Chip đá obsidian đen bóng, viền khảm vàng, tâm là quân bích vàng |
| `chip-sun.png` | ★★★★★ | Chip vàng ròng chạm hình mặt trời tỏa tia, viền đính hồng ngọc, phát quầng sáng vàng |

## E. Nền tủ kính — 1 tệp

| Tệp | Cỡ | Nội dung |
|---|---|---|
| `shop-hero.png` | 900×380, RGB | Nền băng "món nổi bật" của Shop: bệ trưng bày bằng đá cẩm thạch đen viền vàng ở nửa phải, đèn rọi vàng ấm chiếu xuống, rèm nhung tím mận mờ phía sau, bụi sáng lấp lánh. **Bệ để trống** (game đặt món lên). Nửa trái tối và trơn hơn để đặt chữ. |

Tổng: 26 tệp. Ưu tiên nếu hết lượt: C (khung) → B (lưng bài) → D (chip) → A (bàn) → E.
