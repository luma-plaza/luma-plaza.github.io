# Kế hoạch nâng cấp LUMA SWIM theo chiều dọc (chất lượng, chiều sâu)

Soạn 22/12/2026 theo yêu cầu của Sếp: **chưa mở rộng nội dung (vùng mới, nhân vật mới, bản đồ mới), nâng chất lượng những gì đang có.** Khuôn mẫu là kế hoạch Blocks (`docs/KE-HOACH-BLOCKS.md`): chia đợt nhỏ, mỗi đợt có tiêu chí "xong", kiểm trên điện thoại cỡ 360×640 / 390×844 / 412×915, `npm test` và `audit-ui` trước khi báo.

## 1. Hiện trạng (đã có, không làm lại)

- Lõi luật thuần logic `swim/core/swim.js` (342 dòng), 28 test; phần vẽ Three.js `swim/game/swim.js` (1.314 dòng).
- 3 làn, vuốt đổi làn / nhảy / lặn, chạm nửa màn; 3 tim, bất tử 1,5 giây sau va chạm; tốc độ 14 → 26 m/giây.
- Khúc cua 90° kiểu Temple Run, cầu nước tầng 2, 3 vùng (rạn, hang, dòng xiết), rương và vòng thưởng, combo ngọc trai.
- 4 loại chướng ngại (san hô thấp, lưới cao, đá, sứa), kỹ năng theo loài cá Reef, cửa hàng trang trí, mốc Vàng theo quãng đường và theo ngọc trai (trần 35/ngày), nhạc nền, rung, `lpPrefs`.
- Thiếu so với bản thiết kế ban đầu (`docs/LUMA-SWIM.md` §5): **bong bóng khiên, nam châm ngọc, sao biển hiếm, cá mập lao chéo** chưa có. Đây là phần "chiều sâu" rõ nhất còn bỏ ngỏ.

Điểm yếu em thấy khi đọc mã (chưa đo trên điện thoại, cần đo để chắc):
1. **Âm thanh là các tiếng bíp rời** (`beep()` ở `swim.js:35`), chưa có lớp tổng hợp nhiều tầng như Blocks (`blocks/game/sound.js`).
2. **Không có hướng dẫn tương tác**: người mới phải tự đoán vuốt lên/xuống/khúc cua.
3. **Ván chỉ có một kiểu** (chạy vô tận); không có mục tiêu nhỏ trong ván, không có thử thách ngày, không có bảng điểm bạn bè như Blocks.
4. **Chưa có màn tổng kết giàu thông tin** (cá chết ở đâu, vì sao, so với kỷ lục).
5. **Độ khó chỉ tăng theo tốc độ và mật độ**, chưa có mẫu hình chướng ngại có ý đồ (chuỗi, nhịp) nên dễ nhàm sau vài ván.
6. **Hiệu năng chưa có số đo thật trên Android** (chưa có công cụ `perf()` như `LUMA_BLOCKS.perf()`).

## 2. Nguyên tắc

- Không thêm vùng, nhân vật, bản đồ mới. Chỉ làm sâu: cảm giác, độ công bằng, mục tiêu, hướng dẫn, thống kê.
- **Không đổi sức mạnh theo tiền**: món mua bằng Vàng chỉ để đẹp (luật hiện hành). Kỹ năng theo loài cá đã có thì giữ nguyên.
- Mọi thay đổi luật đi qua lõi thuần logic và có test (đặc biệt "luôn có đường qua được").
- Vàng vẫn theo mốc quãng đường/ngọc trai, trần 35/ngày chung; chế độ mới nếu cho Vàng phải nằm trong trần đó và cần Sếp duyệt.

## 3. Đợt A — Cảm giác chơi (làm trước, rủi ro thấp, thấy ngay)

| # | Việc | Xong khi |
|---|---|---|
| A1 | **Bộ âm synth nhiều tầng** `swim/game/sound.js` (như Blocks): nhặt ngọc theo thang âm tăng theo combo, nhảy/lặn/đổi làn có tiếng nước, va chạm nặng, mất tim, vào khúc cua, lên cầu, rương/vòng; vang nhẹ dưới nước. | Nghe thật trên điện thoại; tắt được bằng `sfx`/`svol` |
| A2 | **Phản hồi va chạm**: dừng hình 60–80 ms, camera giật theo hướng va, viền đỏ mờ, ngọc rơi rớt ra; né sát (cách < 0,3 m) có chữ "SÁT NÚT" và tiếng gió. | Né sát/va chạm đều có phản hồi riêng, `calm` thì giảm |
| A3 | **Vệt tốc độ và FOV theo tốc độ**: đường gió, bong bóng kéo dài khi trên 20 m/giây; FOV nở khi lao xuống dốc/dòng xiết. | FPS không tụt khi bật |
| A4 | **Rung có tầng**: nhặt ngọc (rất nhẹ), né sát (nhẹ), va chạm (mạnh), khúc cua đúng (nhẹ). | Có công tắc `hap` |
| A5 | **Nhập liệu mượt hơn**: đệm lệnh vuốt (buffer 120 ms để vuốt hơi sớm vẫn ăn), ngưỡng vuốt theo cỡ màn, chống vuốt chéo nhầm; nhạy chỉnh được trong Cài đặt như Blocks (`swipe`). | Thử 3 cỡ màn, không còn "vuốt mà cá không nghe" |
| A6 | **Công cụ đo** `LUMA_SWIM.perf()` (FPS, khung chậm nhất, thời gian vẽ) và tự hạ độ nét khi dưới ngưỡng. | Có số đo ghi vào `TRANG-THAI.md` |

## 4. Đợt B — Chiều sâu luật chơi (cần Sếp duyệt A, B1, B2)

| # | Việc | Ghi chú |
|---|---|---|
| B1 | **Vật phẩm hỗ trợ trong ván** (đã có trong thiết kế gốc): bong bóng khiên (miễn một lần chạm), nam châm ngọc 6 giây, sao biển hiếm (+10 ngọc). Xuất hiện ngẫu nhiên có kiểm soát, **không mua bằng Vàng**. | Là vật phẩm nhặt trong ván, không phải sức mạnh mua; **Sếp duyệt** vì có đổi cân bằng Vàng (ván dễ dài hơn → nhiều mốc hơn) |
| B2 | **Mẫu hình chướng ngại có ý đồ**: thay chọn ngẫu nhiên từng hàng bằng thư viện mẫu (vài chục mẫu: bậc thang, zigzag, nhịp nhảy–lặn, chuỗi ngọc dẫn đường tới chỗ nguy hiểm) xếp theo độ khó; lõi vẫn bảo đảm luôn có đường qua. | Test: 10.000 ván mô phỏng không có hàng bất khả thi |
| B3 | **Chướng ngại biết động**: cá mập con lao chéo có báo trước, sứa nhấp nháy rồi mới có điện (đúng thiết kế gốc), đá lăn theo làn. Số loại mới nhỏ (2–3), chỉ để đa dạng nhịp. | Mỗi loại có cảnh báo ≥ 0,6 giây |
| B4 | **Đường cong độ khó dễ chịu hơn**: 200 m đầu thật hiền (dạy cơ bản), lên dần, có "đoạn thở" sau mỗi cụm khó; thang tốc độ kiểm lại bằng dữ liệu ván bot mô phỏng. | Ván đầu tiên của người mới đạt ≥ 300 m phần lớn |
| B5 | **Khúc cua công bằng hơn**: gợi ý mũi tên sớm hơn khi tốc độ cao, vùng tha thứ (`TURN_GRACE`) chỉnh bằng đo. | Tỷ lệ chết vì khúc cua ở ván đầu giảm |

## 5. Đợt C — Hướng dẫn và mục tiêu (người mới + người chơi lâu)

| # | Việc | Xong khi |
|---|---|---|
| C1 | **Hướng dẫn tương tác 3–4 bài** ngay trong cảnh thật (đổi làn, nhảy/lặn, khúc cua, cầu tầng 2): chạy chậm, làm đúng mới qua bài, như tutorial Blocks. Có nút "Hướng dẫn nhanh". | Làm hết 4 bài thì có thành tích nhỏ |
| C2 | **Màn tổng kết giàu thông tin**: quãng đường, ngọc, combo cao nhất, số lần né sát, chết vì gì, so kỷ lục, gợi ý một mẹo theo cách chết. | Thấy được vì sao thua |
| C3 | **Mục tiêu trong ván** (3 mục tiêu nhỏ mỗi ván hiện ở đầu: "nhặt 20 ngọc", "né sát 3 lần", "lên cầu 1 lần") chỉ để vui, không có Vàng. | Có hiệu ứng khi hoàn thành |
| C4 | **Thành tích và nhiệm vụ Swim** mới (nối `kit/quests.js`): 5–6 thành tích (hết hướng dẫn, 1.000 m không mất tim, combo ×10, né sát 20 lần…) nhỏ Vàng một lần. | Cập nhật test `selftest.js` gốc |
| C5 | **Thống kê cá nhân** trong menu: tổng quãng đường, ngọc, số ván, cá hay dùng. | Hiển thị ở màn chờ |

## 6. Đợt D — Quay lại mỗi ngày (cùng chiều sâu, chưa mở rộng nội dung)

| # | Việc | Ghi chú |
|---|---|---|
| D1 | **Thử thách ngày** (cùng hạt giống cho mọi người, một lượt/ngày) như Blocks; Vàng theo mốc quãng đường như ván thường, trong trần chung. | Sếp đã chốt Blocks có Vàng nên đề xuất cùng luật |
| D2 | **Bảng điểm bạn bè** cho Swim: kỷ lục và thử thách ngày, dùng khung bảng điểm có sẵn ở tab Bạn bè (thêm khóa thống kê công khai, server lọc thêm khóa, deploy). | Tái dùng `boardHtml` |
| D3 | **Chế độ Tập luyện** (không mất tim, không Vàng, chọn vùng) để luyện khúc cua và cầu. | Dùng `chosenZone` đã có |
| D4 | **Nhạc thích ứng**: nhạc nhanh theo tốc độ (đã có) + lớp nhấn khi vào dòng xiết / khi còn 1 tim. | Không thêm tệp nhạc mới nếu dùng synth |

## 7. Đợt E — Chất lượng kỹ thuật (làm xen kẽ, không chờ cuối)

- **Test**: mô phỏng hàng nghìn ván bằng bot đơn giản để kiểm "luôn có đường qua", đường cong độ khó, và không có Vàng sai (đã có 28 test, thêm cho B1–B5, D1).
- **Hiệu năng**: ngân sách ≤ 80 lệnh vẽ, 60 FPS mục tiêu; ghi số đo trước/sau từng đợt; chế độ nhẹ tự bật như Sảnh 3D.
- **Giao diện**: mọi màn mới theo luật "không đóng khung", nút ≥ 44px, chạy `audit-ui` 3 cỡ màn; không còn dấu vết kiểu máy tính (thanh cuộn, gợi ý phím chỉ hiện khi có chuột).
- **Độ bền**: tạm dừng khi ẩn tab, mất tập trung giữa cảnh cua; lưu dữ liệu an toàn khi thoát đột ngột; `calm` giảm rung camera.

## 8. Thứ tự đề nghị và ước lượng

1. **Đo trước**: A6 (công cụ đo) + một ván thử trên điện thoại thật của Sếp để biết FPS và cảm giác, rồi chỉnh thứ tự bên dưới theo số đo. (0,5 phiên)
2. **Đợt A** (1,5 phiên): thấy khác biệt nhanh nhất, ít rủi ro.
3. **Đợt C1–C2** (1 phiên): hướng dẫn và màn tổng kết, giúp giữ người mới.
4. **Đợt B** (2 phiên): cần Sếp chốt B1 trước.
5. **Đợt D + C3–C5** (1,5 phiên).
6. Đợt E chạy kèm.

Tổng khoảng 6–7 phiên làm việc; mỗi đợt kết thúc bằng bản chạy được, đã `npm test`, commit và bàn giao ở `TRANG-THAI.md`.

## 9. Cần Sếp quyết

1. **B1 vật phẩm hỗ trợ (khiên, nam châm, sao biển)**: có làm không? (em đề xuất có; nhặt trong ván, không mua.)
2. **Thử thách ngày Swim có Vàng** theo mốc quãng đường như ván thường? (em đề xuất có, cùng luật Blocks.)
3. **Chế độ Tập luyện** không Vàng: có làm không?
4. **Thứ tự**: làm A trước hay C1 (hướng dẫn) trước? (em đề xuất A.)
5. Sếp thử Swim trên điện thoại thật và cho biết 2–3 điều **khó chịu nhất** hiện tại (giật, khó vuốt, khó nhìn, quá khó/dễ?). Đây là dữ liệu quý nhất để chỉnh thứ tự.
