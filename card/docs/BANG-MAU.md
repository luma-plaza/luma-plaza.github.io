# Bảng màu LUMA POKER

Tạo bằng `python tools/mau/bang_mau.py --ap-dung`. Đổi màu: sửa `FAM`/`LS` trong script rồi chạy lại, đừng sửa mã màu tay trong CSS.

## Quy tắc

- **Không gian OKLCH**: mỗi nhóm một sắc độ cố định; 11 bậc sáng đều nhau theo mắt người (bậc 0 sáng nhất, 10 tối nhất); độ đậm theo cùng tỉ lệ ở mọi nhóm, nên cùng bậc thì "nặng" như nhau.
- **60-30-10**: 60% tím mận (nền, bảng, thẻ phụ) · 30% vàng kim (viền, tiêu đề, số tiền) · 10% màu hành động (xanh lá = làm ngay, đỏ = bỏ/nguy hiểm).
- Xanh dương, hồng, cam **chỉ để phân khu** (băng tiêu đề khu, độ hiếm đồ, hạng). Không dùng làm nút hành động.
- Nút: chữ tối trên nút sáng (xanh, vàng), chữ trắng trên nút đậm (tím, đỏ). Chữ trên ảnh/nền sáng luôn có viền tối (`-webkit-text-stroke`).
- Trắng `#fff`, đen `#000` và bóng đổ đen/trắng trong suốt giữ nguyên.

Lần áp dụng đầu (21/12/2026): CSS 386 mã màu khác nhau → 76 bậc của bảng; JS 54 màu bắt về bảng (màu vật liệu mặt bàn giữ nguyên).

## Nhóm màu

| Nhóm | Hue | Vai trò | 0 … 10 |
|---|---|---|---|
| `plum` | 305° | chính, nền (60%) | `#f7f3fd` `#eadffa` `#d9c2f5` `#c39cf0` `#af74eb` `#9c43e5` `#7c31ba` `#5d238d` `#401563` `#25093b` `#110320` |
| `gold` | 85° | nhấn, viền, tiêu đề (30%) | `#fef4e0` `#fde1a8` `#fbc543` `#dba92c` `#b98e24` `#98741c` `#785c14` `#5a440c` `#3e2e06` `#231902` `#110a01` |
| `green` | 135° | làm ngay (10%) | `#e6fed9` `#b4fd8a` `#88ec3d` `#75cb33` `#62ac2a` `#4f8d21` `#3d7018` `#2d530f` `#1d3907` `#0e2003` `#040f01` |
| `red` | 24° | bỏ / nguy hiểm (10%) | `#fef2f1` `#fcdcd9` `#fabcb7` `#f88f89` `#f65657` `#dc2936` `#af1f29` `#85151d` `#5d0b11` `#380407` `#1d0102` |
| `blue` | 250° | phân khu | `#eff6fe` `#d4e7fb` `#aed2f8` `#7ab6f4` `#3d99f0` `#2b7ec9` `#2063a0` `#164a79` `#0c3254` `#041c32` `#010c1a` |
| `pink` | 345° | phân khu | `#fef1f7` `#fbdaeb` `#f8b7db` `#f586c7` `#f241b6` `#c93196` `#a02577` `#791a59` `#540f3d` `#320623` `#1a0210` |
| `orange` | 55° | phân khu | `#fef3eb` `#fddec9` `#fbbf97` `#f99447` `#db7823` `#b4611b` `#8f4c13` `#6c380c` `#4b2506` `#2c1302` `#160701` |
| `gray` | 305° | chữ, trung tính | `#f8f2ff` `#e7e2ee` `#d0cbd7` `#b4aebb` `#98939e` `#7d7883` `#635e69` `#4a4550` `#322e38` `#1c1921` `#0d0911` |

## Biến vai trò

`--surface-0..3` nền bảng · `--frame-hi/--frame/--frame-lo` viền vàng · `--title` · `--money` · `--act-hi/--act/--act-lo/--act-ink` nút làm ngay · `--danger` · `--text-hi/--text-mid/--text-lo`.

## Tương phản chữ/nền (WCAG 2.1)

| Cặp | Chữ / nền | Tỉ lệ | Cần | Kết quả |
|---|---|---|---|---|
| Chữ thường trên nền bảng | `gray-0` / `plum-9` | 16.20 | 4.5 | đạt |
| Chữ phụ trên nền bảng | `gray-2` / `plum-9` | 11.18 | 4.5 | đạt |
| Chữ mờ trên nền bảng | `gray-4` / `plum-9` | 5.93 | 4.5 | đạt |
| Tiêu đề vàng trên nền bảng | `gold-2` / `plum-9` | 11.15 | 3 | đạt |
| Số tiền vàng trên nền bảng | `gold-3` / `plum-8` | 6.46 | 3 | đạt |
| Chữ trên nút xanh (làm ngay) | `green-10` / `green-3` | 9.63 | 4.5 | đạt |
| Chữ trên nút vàng | `gold-10` / `gold-3` | 9.11 | 4.5 | đạt |
| Chữ trắng trên nút tím | `gray-0` / `plum-6` | 6.37 | 4.5 | đạt |
| Chữ trắng trên nút đỏ | `gray-0` / `red-6` | 6.27 | 4.5 | đạt |
| Chữ trắng (viền tối) trên băng xanh dương | `gray-0` / `blue-5` | 3.88 | 3 | đạt |
| Chữ trắng (viền tối) trên băng hồng | `gray-0` / `pink-6` | 6.32 | 3 | đạt |
| Chữ xanh "lên hạng" trên nền bảng | `green-2` / `plum-9` | 11.95 | 4.5 | đạt |
| Chữ đỏ "xuống hạng" trên nền bảng | `red-3` / `plum-9` | 7.86 | 4.5 | đạt |

Xem bảng màu trực quan: `tools/mau/bang-mau.html` (mở qua máy chủ xem thử).
