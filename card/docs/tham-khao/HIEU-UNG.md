# Quy tắc hiệu ứng thị giác — chế độ Trận đấu

Đọc trước khi thêm hoặc sửa hiệu ứng. Mục tiêu: nhiều thứ xảy ra cùng lúc vẫn đọc được "cái gì sắp đánh mình".

## 1. Màu có nghĩa

| Màu | Nghĩa | Dùng ở |
|---|---|---|
| Đỏ | Nguy hiểm đang tới hoặc mình mất máu | vùng báo đòn, đạn địch, đòn của boss/tướng địch, số damage nhận, viền đỏ màn hình, chấm tướng địch trên bản đồ |
| Xanh lam | Của người chơi | vòng dưới chân, chiêu, tuyệt kỹ, thanh máu mình, bệ dịch chuyển |
| Vàng | Thưởng và tiến bộ | vàng, EXP, lên cấp, biến hình, đạn của mình |
| Trắng | Cú chạm | chớp trúng đòn, tia va |
| Tím | Nơi mạnh | nền bãi mạnh, nền hang boss, hình thoi boss trên bản đồ |

Không tô nền, trang trí hay thân quái bằng đỏ đậm: đỏ phải luôn nghĩa là "tránh ra".

Ngoại lệ đang còn: thanh máu và vòng chân của boss/tướng địch màu đỏ (nhận ra địch).

## 2. Giới hạn để không rối

| Thứ | Giới hạn | Chỗ chỉnh |
|---|---|---|
| Vạch báo đòn quái vẽ rõ | 4 đòn sắp trúng tướng sớm nhất; còn lại chỉ vạch mảnh. Boss và tướng địch luôn rõ | `TelegraphBudget.LIT`, `FAINT` |
| Số bay | tối đa 10; số damage gần nhau về chỗ và thời gian thì cộng gộp; chữ thưởng cũng gộp | `Vfx.NUMBER_LIMIT`, `MERGE` |
| Quầng sáng trúng đòn | hai quầng cách dưới 2,5 m trong 0,12 s chỉ vẽ một | `Vfx.GLOW_REACH`, `GLOW_GAP` |
| Rung máy quay, rung tay cầm | cú yếu hơn không cắt ngang cú đang mạnh hơn | `CameraRig`, `RumbleGate` |
| Quái thường | vòng chân mờ, chớp trúng nhẹ, thanh máu ẩn khi đầy, đánh xong không để lại vòng đỏ, chết không nổ vòng đỏ | `creature_view.gd`, `brawl_stage.gd` |
| Sự kiện lớn | mỗi sự kiện một hình chính; không chồng thêm vòng/nhịp sáng cùng chỗ | `match_main.gd` |

## 3. Mỗi sự kiện có hình riêng

- **Quái đánh:** vệt chém nhạt và bụi. **Boss, tướng địch đánh:** sóng đấm đỏ, vòng đỏ nếu quét quanh, bụi nếu lao.
- **Mất máu:** viền đỏ quanh màn hình; dưới 25% máu thì đập nhẹ.
- **Lên cấp:** cột sáng vàng, tia lấp lánh, một vòng dưới chân.
- **Biến hình:** lúc gồng có vòng thu dần và đĩa đầy dần; đang gồng/đã biến hình có lửa vàng viền sau lưng.
- **Dịch chuyển:** vòng đầy dần trên bệ; tượng che tướng thì mờ đi.
- **Đạn:** của mình vàng, của địch đỏ.

## 4. Cách kiểm

Chụp từng cảnh hiệu ứng trong cửa sổ thật (thư mục ảnh phải nằm ngoài dự án):

```powershell
godot --path . --resolution 1920x1080 --script res://tools/preview/vfx_gallery.gd -- D:\DUY.LUMA\LUMALab\games\Wishbrawl\anh-kiem-tra\vfx
```

Thêm tên cảnh sau thư mục để chụp riêng: `combo skill skill_air ultimate ultimate_air extra levelup transform kill crowd creeps boss_jungle boss_mine boss_grove warp hurt death`.

Luật ở mục 1–3 có bài kiểm trong `tests/test_view.gd` (tên bắt đầu `view_`). Hiệu ứng mới nên chụp cả lúc đứng một mình **và** giữa bãi đông.
