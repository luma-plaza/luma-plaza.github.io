# LUMA BONBON: nâng cấp chiều dọc và chiều ngang (bản 4)

Lập 23/12/2026. **Sếp duyệt cả gói, thêm một ý: hạ độ khó để dễ đạt 3 sao, 40 màn là chế độ DỄ của game; thử thách để cho các chế độ khác.** Làm trên nhánh `bonbon-4`.

## Vì sao
Khi đã hết 40 màn và 60 câu đố, mỗi ngày chỉ còn 9 Vàng dễ lấy, sau đó 1 Vàng mỗi ván Tiệm 4–5 phút. Trần đã lên 100 (hằng số `DAILY_GOLD_CAP` đã là 100 ở nhánh này, giống `d7d7b41` của nhánh `blocks-vang`; câu mô tả ở `core/plaza.js` và `TRAN` trong `kit/goiy.js` đổi bên đó).

## Cách làm đã cân nhắc
| Hướng | Được, mất |
|---|---|
| **Thêm chế độ có quyết định riêng, rồi mới thêm màn** (đã chọn) | Có lý do quay lại mỗi ngày; phải cân từng chế độ |
| Chỉ thêm màn | Dễ làm, hết màn lại hết việc |
| Chỉ nâng Vàng chế độ cũ | Nhanh, không bớt nhàm |

## Các đợt
1. **Đợt 1, đã làm:** hạ độ khó 40 màn, Đấu đầu bếp, màn chọn chế độ.
2. **Đợt 2:** Giờ vàng (60 giây, đồng hồ dừng khi kẹo đang nổ, viên đặc biệt cộng giây, 1–4 Vàng theo điểm); Hầm sô-cô-la (đào xuống mãi, 1–6 Vàng theo độ sâu); cân lại Vàng: Thử thách ngày 3 → 6, Tiệm 1/2/3 → 2/3/5, thắng lại màn cũ 1 Vàng tối đa 10 lần mỗi ngày; kỷ lục bạn bè cho ba chế độ mới. Nhắm 1–1,5 Vàng mỗi phút, chạy lại `tools/mo-phong-vang.js`.
3. **Đợt 3:** màn 41–80 với 2 vật cản mới, 120 Vàng theo sao; dùng lại hình 4 gian, hình mới đặt Codex sau.

Không làm: tim, chờ hồi, bán lượt. Đấu bạn online để sau khi bản của Blocks chạy ổn.

## Đợt 1

**Độ khó** (`bonbon/tools/tao-man.js`, sinh `core/levels.js`). Mục tiêu máy thắng 97% xuống 85%, màn khó thấp hơn 7%; mốc 3 sao ở phân vị 20% điểm các ván thắng. Mỗi màn thử 400 ván (160 thì có màn gặp may, đo lại thấp hơn gần 30%). Làm nhẹ bàn của màn 15, 25, 30, 33, 35, 37. Đo bằng máy tự chơi, trung bình 40 màn:

| | Thắng: trước → sau | 3 sao mỗi ván: trước → sau |
|---|---|---|
| Tay mới | 65% → 83% | 27% → 61% |
| Tay vừa | 78% → 91% | 42% → 75% |

**Đấu đầu bếp** (`core/dau.js`): thay phiên trên cùng bàn 8×8, 5 màu, mỗi bên 12 nước, người chơi đi trước; bằng điểm tính người chơi thắng; không có Nước cứu. Ba mức Phụ bếp, Bếp chính, Bếp trưởng: tay vừa thắng khoảng 79%, 46%, 22%. Máy không biết kẹo sắp rơi (có bài kiểm). Thắng 2/3/5 Vàng, thua 1, 5 trận có thưởng mỗi ngày, trong trần chung. Mở sau màn 5. Lưu ván dở, xem bạn chơi được.

**Màn chọn chế độ** là trang đầu: Plaza › Chế độ › Bản đồ hoặc chế độ › Ván. Nút về trong ván của chế độ khác ra màn này, trong Hành trình ra bản đồ.

**Kiểm:** `node bonbon/selftest-dau.js`; `node tools/thu-bonbon.js <thư-mục-ảnh> dau,anh-dau` (`NGU=en` cho tiếng Anh); `node tools/thu-xem.js <thư-mục-ảnh> bep` (cần wrangler dev). Chưa thử điện thoại thật.

**Khi gộp:** nhánh tách từ `bf8dd36`; phải gộp `origin/master` (từ `8cf42fa`, đổi Chip ra Vàng) và `blocks-vang` vào trước, nếu không sẽ gỡ mất phần đó. Bản web kế từ `lpz-v364`, `lp-v158`; `?v=` tệp chung phải lớn hơn bản trên origin. Chưa tăng phiên bản (`tools/bump.py` cho `bonbon/*`, `sw.js`).
