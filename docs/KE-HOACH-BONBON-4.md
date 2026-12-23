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
2. **Đợt 2, đã làm (23/12):** Giờ vàng, Hầm sô-cô-la, cân lại Vàng, kỷ lục bạn bè. Chi tiết ở mục Đợt 2.
3. **Đợt 3, đã làm (23/12):** màn 41–80, hũ mứt và bánh quy, thêm 120 Vàng theo sao. Chi tiết ở mục Đợt 3.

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

## Đợt 2

**Giờ vàng** (`core/gio.js`): 60 giây, đồng hồ chỉ chạy lúc bàn yên. Viên xé +2 giây, viên nổ +3, Cầu vồng +5, cả ván cộng nhiều nhất 30 giây. Hết giờ thì viên đặc biệt còn lại tự nổ. Mốc 10k/20k/30k/45k, mỗi mốc 1 Vàng, ván nào cũng trả. Vừa vào ván, mở bảng hay rời trang thì dừng giờ và che bàn, chạm mới chạy tiếp. Không có nút gợi ý.

**Hầm sô-cô-la** (`core/ham.js`): bốn hàng dưới là đất (sô-cô-la không lan, hộp quà). Dọn xong hàng đất trên cùng thì hầm sụt một hàng, tính 1 mét và thêm 1 lượt; mở hộp quà thêm 2 lượt. Vào hầm có 24 lượt. Từ 12 m có hộp hai lớp và kẹo đóng băng. Mốc 3/6/9/13/18/25 m, mỗi mốc 1 Vàng, ván nào cũng trả. Bản đầu bắt dọn hai hàng mới sụt: 10–15 nước chưa thấy gì, có ván dừng ở 0 m, nên đã đổi.

**Cân** (`node tools/mo-phong-che-do.js 400`, máy tự chơi; kẹo nổ 1,4 giây mỗi nước là số đo trên trình duyệt, thời gian nghĩ là giả định):

| | Giờ vàng: phút, Vàng mỗi ván | Hầm: phút, mét (giữa), Vàng mỗi ván |
|---|---|---|
| Tay mới | 2,3 phút, 1,5 | 4,3 phút, 13 m, 3,5 |
| Tay vừa | 2,7 phút, 2,7 | 4,1 phút, 15 m, 4,1 |
| Tay giỏi | 3,2 phút, 3,8 | 3,8 phút, 17 m, 4,3 |

**Vàng chế độ cũ:** Thử thách ngày 3 → 6. Tiệm ba mốc 1/2/3 → 2/3/5; ván không có mốc mới thì trả 1/2/3 theo 5/10/16 khách (trước là 1 từ 10 khách). Thắng lại màn cũ không thêm sao: 1 Vàng, tối đa 10 lần mỗi ngày.

**Bảng điểm bạn bè:** thêm Giờ vàng (`gv`), Hầm (`hs`), Đấu bếp (`dt`, số trận thắng). Máy chủ phải deploy mới nhận ba khóa này; chưa deploy thì chỉ thấy kỷ lục của mình.

**Kiểm:** `node bonbon/selftest-che-do.js`; `node tools/thu-bonbon.js <thư-mục-ảnh> gio,ham,anh-moi,anh-bang`; `node tools/thu-xem.js <thư-mục-ảnh> gio,ham,bep` (cần wrangler dev); `node tools/thu-back.js bonbon-gio`, `bonbon-ham`. Chưa thử điện thoại thật.

## Đợt 3

**Hũ mứt** (`hu`): đứng yên, chỉ mở khi ghép đúng màu ngay cạnh, hoặc bị viên đặc biệt đánh trúng. Trong hũ có viên kẹo cùng màu nên nhìn hình cũng biết. **Bánh quy** (`quy`): rơi theo kẹo, không đổi chỗ được, ghép ngay cạnh thì vỡ; bánh phủ sô-cô-la phải ghép hai lần. Hình ở `img/vat-moi.webp`, vẽ bằng `python bonbon/tools/ve-vat-moi.py`.

**Bốn chương mới:** Mứt nhà làm (41–50), Bánh quy (51–60), Tiệc trà (61–70), Đêm hội (71–80), dùng lại ảnh 4 gian. Thêm 40 màn không đổi số nào của 40 màn đầu.

**Độ khó** (máy tự chơi 200 ván mỗi màn, trung bình):

| | Tay mới thắng | 3 sao | Tay vừa thắng | 3 sao |
|---|---|---|---|---|
| Màn 1–40 | 81% | 58% | 91% | 74% |
| Màn 41–80 | 82% | 60% | 89% | 73% |

Khó nhất là màn 80: tay mới thắng khoảng 70%. Tính lại vài màn: `MAN=47,50 node bonbon/tools/tao-man.js`. Màn mới có mốc 2 sao ít nhất ở giữa mốc 1 và 3, để sao trên thanh điểm không đè nhau.

**Thử thách ngày** chỉ lấy màn 41–80 từ 1/1/2027, để hôm lên bản mới bạn bè không chơi hai màn khác nhau. Lên web sau ngày đó thì dời mốc trong `dailyLevel`.

**Thành tựu Plaza:** thêm qua 80 màn (20 Vàng) và 240 sao (40 Vàng), cùng mức với mốc 40 màn và 120 sao.

**Kiểm:** `node bonbon/selftest.js`; `node tools/thu-bonbon.js <thư-mục-ảnh> day,quay-hu,quay-quy,anh-man`; `node tools/thu-xem.js <thư-mục-ảnh> vat` (chạy riêng từng mục Bonbon, mục sau sẽ nối ván dở của mục trước). Chưa thử điện thoại thật.

## Khi lên web

Nhánh đã gộp `origin/master` tới `2c38032` (lpz-v366, lp-v160), chưa tăng phiên bản: bản kế từ `lpz-v367`. Chạy `tools/bump.py` cho các tệp `bonbon/*`, `kit/hold-tip.js`, `kit/goiy.js`, `kit/lang/en-*.js`, `plaza/plaza.js`, `core/plaza.js`, `sanh3d/sanh3d.js`. Deploy máy chủ trước (`server/src/friends.js`: ba khóa `gv`, `hs`, `dt`).
