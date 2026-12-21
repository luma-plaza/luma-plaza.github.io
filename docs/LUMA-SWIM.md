# LUMA SWIM — game bơi vô tận dưới nước (đề xuất thiết kế)

Thay ô **Đấu trường** (đang "Sắp mở"). Tên tạm **LUMA SWIM** (trong phòng 3D đang hiện "CÁ CHẠY (tên tạm)"). Trạng thái: **đề xuất của Claude, Sếp chưa duyệt**; chưa có mã. Mọi con số dưới đây là giá trị đề xuất, chỉnh trong một tệp hằng số như Blocks.

## 1. Vòng chơi một câu

Bạn là một con cá lao về phía trước dọc một dòng chảy dưới biển, vuốt để né san hô và lưới, ăn ngọc trai để lấy điểm; chạm chướng ngại mất một tim, hết tim thì ván kết thúc. Ván 60–120 giây đầu, càng đi càng nhanh.

## 2. Điều khiển (một tay, dọc, cảm ứng)

- Máy 3 làn (trái / giữa / phải). **Vuốt ngang** đổi làn, **vuốt lên** nhảy lên mặt nước (né vật thấp), **vuốt xuống** lặn sâu (né vật cao/lưới treo).
- Chạm một lần = đổi làn theo nửa màn bên chạm (cho ai không quen vuốt). Phải áp luật chung: kéo >10px rồi nhả không tính là bấm.
- Không cần bàn phím; PC chỉ để thử (←→↑↓).
- Nút chạm ≥44px; thanh trên giống Blocks (Vàng ngày + bánh răng mở Tạm dừng + Cài đặt).

## 3. Cảnh và công nghệ

- **Camera sau lưng cá, nhìn dọc đường chạy** (kiểu Temple Run), dựng bằng Three.js đã có sẵn trong `vendor/` (một công nghệ với sảnh 3D, không thêm thư viện).
- Đường chạy là các **đoạn ghép** dài 12 m, lấy ngẫu nhiên từ ~10 mẫu (rạn san hô, hang, xác tàu, rừng tảo, đáy sâu tối), nướng sáng sẵn bằng Blender như phòng sảnh. Tái dùng đoạn (vòng tròn đoạn) để không tốn bộ nhớ.
- Nước: sương xanh chuyển màu theo độ sâu, tia nắng, bong bóng. Không dùng bóng đổ thời gian thực.
- Ngân sách (như phòng sảnh): ≤80 lệnh vẽ, ≤120k tam giác, ảnh ≤6 MB, 60 khung/giây khi chạy; tự co độ nét khi tụt.
- Tắt "Giảm chuyển động" thì giảm rung camera, bong bóng ít hơn.

## 4. Nhân vật

- Mặc định một **cá Bảy Màu** (miễn phí). **Dùng lại cá đã sưu tầm ở Reef làm "áo" nhân vật**: chỉ đổi ngoại hình (dùng sẵn `fish/sprites/swim/*` hoặc dựng mô hình 3D thấp tam giác theo màu loài), không đổi sức mạnh. Như vậy cá Reef có thêm lý do sưu tầm mà không thành "trả tiền để thắng".
- Mỗi loài có một kỹ năng nhỏ dùng một lần mỗi ván (đề xuất, làm sau bản thử): Bảy Màu (không), Cá Vàng (nam châm ngọc 5 giây), Betta (lướt qua một chướng ngại), Rồng (khiên một lần).

## 5. Chướng ngại và vật phẩm

| Loại | Hành vi | Cách né |
|---|---|---|
| San hô nhọn (thấp) | chắn một làn | nhảy lên hoặc đổi làn |
| Lưới / dây rong (cao) | treo chắn trên | lặn xuống hoặc đổi làn |
| Đá lăn / cá mập con | chắn cả làn, cá mập lao chéo | đổi làn đúng lúc |
| Sứa điện | chắn làn, nhấp nháy báo trước | đổi làn |
| Ngọc trai | +điểm, xếp thành hàng dẫn đường | ăn |
| Sao biển (hiếm) | +10 ngọc ngay | ăn |
| Bong bóng khiên | miễn một lần chạm | ăn |
| Nam châm | hút ngọc 6 giây | ăn |

Luật: 3 tim, mất tim thì chớp và vô địch 1,5 giây. Độ khó: tốc độ tăng chậm theo quãng đường (8 → 18 m/giây), mật độ chướng ngại tăng theo từng 200 m, luôn chừa ít nhất một làn qua được (bộ tạo màn kiểm tra bằng test).

## 6. Điểm và Vàng (CẦN SẾP DUYỆT, vì Vàng là tiền quý chung)

Theo cùng khuôn với Blocks: đạt **mốc quãng đường trong MỘT ván** thì nhận Vàng ngay, có trần theo ngày.

| Quãng đường một ván | Tổng Vàng của ván |
|---|---|
| 500 m | 1 |
| 1.200 m | 2 |
| 2.500 m | 3 |
| 4.500 m | 5 |

- Trần riêng **100 Vàng/ngày** cho game này (đề xuất bằng Blocks; có cộng chung vào một trần tổng toàn Plaza hay không là việc Sếp quyết).
- Lưu `lpSwimState` (kỷ lục, số ván, cá đang chọn), ví ghi `lpSharedWallet` với `source:'run'`.
- Tránh gian lận cục bộ: quãng đường tính theo thời gian chạy và tốc độ trần (không tin số liệu do giao diện gửi); khi có đăng nhập Google, máy chủ VAULT kiểm tốc độ tối đa theo thời gian ván trước khi cộng Vàng (làm ở bước nối máy chủ, sau bản thử).
- Không có mua bằng tiền thật, không thưởng thua, không chuyển Vàng giữa người chơi.

## 7. Cửa hàng nhỏ và trang trí (tùy chọn, sau bản thử)

[Đã làm 21/12, xem TRANG-THAI] Vàng mua: màu vệt bong bóng, khung viền số điểm, màu ngọc trai (cùng kiểu "khung mua để trang trí" đã làm cho Reef/Blocks). Không có món nào làm chạy dễ hơn.

## 8. Âm thanh

Nhạc nền riêng sinh bằng ACE-Step như Blocks (một bản "dưới nước, nhịp đều", nhanh dần theo quãng đường), tiếng ăn ngọc, va chạm, lặn, nhảy. Theo `lpPrefs` (music, sfx, hap, calm); rung nhẹ khi va chạm; nhạc chỉ bắt đầu sau lần chạm đầu.

## 9. Tích hợp vào Plaza

- Thư mục `run/` (`swim/index.html`, `swim/core/swim.js` lõi thuần logic: bộ tạo đoạn, va chạm, điểm, Vàng; `swim/game/` phần vẽ + nhập liệu; `swim/selftest.js` vào `npm test`).
- Đăng ký id `run` trong `core/plaza.js` (đổi ô Đấu trường), ảnh thẻ mới `img/zone-run.webp` (Codex vẽ), thêm vào `sw.js` (nhớ tăng BAN).
- Phòng 3D: cổng xoáy "Cá chạy" mở thật (bỏ "Sắp mở"), đổi chữ thành tên chốt, vào bằng hiệu ứng "lao xuống xoáy" đã có.
- Về Plaza từ game: dùng cơ chế `lpEnter/lpExit` hiện có (không cần mã thêm trong game ngoài link `../index.html`).

## 10. Mốc làm (mỗi mốc kiểm và commit riêng)

- **R0 — bản thử xám (1 phiên):** 3 làn, cá là khối, chướng ngại là khối, vuốt/chạm, 3 tim, đếm mét, kết thúc và chơi lại. Test bộ tạo màn luôn có đường thoát. Kiểm 360×640/390×844/412×915, đo FPS.
- **R1 — Vàng và lưu:** mốc Vàng, trần ngày, lưu `lpSwimState`, nối ví; hiển thị theo khung Blocks.
- **R2 — hình đẹp:** đoạn đường nướng sáng từ Blender, mô hình cá thấp tam giác, hiệu ứng nước, nhạc.
- **R3 — nối Plaza:** ô thẻ, cổng 3D mở thật, precache, kỹ năng cá, cửa hàng trang trí.

## 11. Sếp đã chốt (21/12): camera 3D; các mục còn lại theo đề xuất (tên LUMA SWIM, luật Vàng mục 6, cá Reef làm áo ở bước sau)

Tiến độ: R2 (mô hình Blender + nhạc) đã làm, xem TRANG-THAI. R0 và R1 (lõi + Vàng + lưu) đã làm trong run/ (bản thử hình khối, chưa nhạc, chưa nối Plaza, chưa vào sw.js). Điểm quãng đường = mét + 5 điểm mỗi ngọc trai.

## 11b. (cũ) Cần chốt trước khi làm R0

1. **Tên game** (LUMA SWIM là tên tạm; hợp với ô "Đấu trường" cũ thế nào).
2. **Luật Vàng** ở mục 6 (mốc quãng đường, trần 100/ngày, tính chung hay riêng với trần tổng).
3. **Camera sau lưng 3D** (đề xuất, đẹp nhưng tốn công hơn) hay **nhìn ngang 2D cuộn** (nhẹ máy hơn, dễ làm hơn).
4. Có cho **cá Reef làm áo nhân vật** không, hay chỉ một cá mặc định.
