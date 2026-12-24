# PHỐ LUMA — thành phố ngoài khách sạn

Ý tưởng của Sếp 24/12/2026: cả LUMA Plaza hiện có là một khách sạn; người chơi là một nhân vật đi lại trong phố, vào các tòa nhà để chơi. Bước vào khách sạn thì qua màn chờ đã có rồi tới Sảnh 3D.

## Đã chốt với Sếp (24/12)
- **Diện mạo Hoàng hôn, phố uốn cong là mặc định** (`core/ban-3.js`, `game/canh-3.js`; nhánh `pho-hoang-hon`, 24/12). Phố đêm cũ ở `?cu`, khối thô ở `?moi`. Các mục bên dưới viết cho phố đêm cũ; bản mới xem `KE-HOACH-WORLD-NANG-CAP.md`.
- **Chỉ màn dọc**, không làm màn ngang.
- Học Play Together và Roblox: cái tốt lấy và nâng cấp, cái không tốt bỏ.
- Claude (Opus) điều hành; việc model nhỏ làm tốt thì giao phiên phụ.

## Học gì từ hai game
Tra cứu 24/12 bằng trang chính thức và một số đánh giá người chơi (ít, không đại diện). Không tìm được số liệu khoảng cách camera và cỡ quảng trường của họ: số của mình phải thử trên máy thật.

| | Điều | Của mình |
|---|---|---|
| Lấy | Cần điều khiển hiện dưới ngón tay, màn dọc dùng vùng dưới (Roblox) | Kéo ở nửa dưới để đi, chạm để tự đi tới, kéo nửa trên để nhìn quanh |
| Lấy | Vào trò chơi từ menu hoặc đi tới tận nơi (Play Together) | Nút cửa góc phải: vào thẳng khách sạn |
| Lấy | Gợi ý đúng lúc, chỉ hiện một lần (Roblox) | Một dòng "Kéo để đi, chạm để tới", đi là tắt |
| Nâng cấp | Mốc nhìn thấy từ chỗ xuất hiện | Khách sạn cuối trục phố; ra ngoài màn thì tên bám mép chỉ hướng |
| Nâng cấp | Bản đồ | Phố ngắn chạy theo chiều sâu, đầu phố tới cửa 9,5 giây |
| Nâng cấp | Quần áo | Ít món nhưng phối trọn bộ, mua bằng Vàng, xem trước khi mua |
| Bỏ | Hộp quà may rủi, quảng cáo chen ngang, mua bán đồ giữa người chơi | Không làm |
| Bỏ | Người lạ nhắn tự do | Người lạ chỉ có cử chỉ và câu chào có sẵn; nhắn riêng chỉ với bạn bè |

## Hình
Art Deco về đêm, lấy tranh `sanh3d/img/mat-tien.webp` làm chuẩn: tím than, vàng đồng, đỏ rượu. Nhân vật dáng thanh niên cách điệu, khoảng bốn đầu rưỡi, chibi nhẹ; Sếp chê bản đầu to mắt to là trẻ con (24/12), nên mắt sắc, không má hồng đậm, đồ người lớn. Biển hiệu dùng hình thay chữ.

## Mã (`pho/`)
- `core/di.js`: bản đồ `BAN`, va chạm, tìm đường, thềm; thuần logic. Kiểm `node pho/selftest.js`.
- `game/nguoi.js`: ghép nhân vật từ từng món trong `nguoi/*.bin` (tóc, áo, quần, giày, đồ kèm), vẽ mặt 4 biểu cảm, ánh sáng riêng; `DANG` là các bộ dáng, cử chỉ `vay`, `cui`, `nhay`. Bản `.nhe.bin` ít tam giác cho khách đi đường.
- `game/dong-tac.js`: xương và động tác. Định chỗ bàn chân trước rồi tính ngược ra đùi, gối nên chân trụ không trượt; tóc và tà váy đung đưa bằng lò xo. `game/xuong.js` là bảng xương, sinh từ `nan_khoi.py`, đừng sửa tay. Kiểm `node pho/selftest-dong-tac.mjs`.
- `tools/nan_nguoi.py` (món) và `tools/nan_khoi.py` (công thức khối mềm, chạy trong Blender 5.3, không dùng Tripo): sửa hình thì chạy `python pho/tools/nan_nguoi.py [món...]` (tất cả khoảng 30 giây), rồi `node tools/xem-nguoi.js <thư-mục-ảnh> [dang|mat|goc|cu|toc|do|sau|di|chay|truoc|cuchi|dam|soi|luoi]`. Tỉ lệ và bảng xương chỉ sửa ở `nan_khoi.py` rồi nặn lại tất cả. Vải, tay, chân dựng lưới ô vuông (QuadriFlow) để gập khớp mượt. Đổi tệp `.bin` thì tăng `?v=` trong `nguoi.js`.
- `core/nha.js`, `game/nha.js`: căn hộ và 24 món nội thất. Kiểm `node pho/selftest-nha.js`, `node tools/xem-nha.js <thư-mục-ảnh>`.
- `core/do.js`, `game/tiem.js`: tiệm thời trang và tủ đồ. Kiểm `node pho/selftest-do.js`.
- `core/cau.js`, `game/cau-man.js`: bến câu, trần 60 Vàng/ngày, số liệu ở `docs/KINH-TE-VANG.md`. Đổi số thì chạy `node pho/selftest-cau.js`, `node pho/tools/mo-phong-cau.js`.
- `game/can-ho.js`: vào nhà, đi lại, mua và bày. Ảnh món ở khay chụp lại bằng `pho/tools/chup-nha.js`.
- Màn trong phố trả về `{scene, camera, el, co, buoc, lui, dong}`; màn đi lại được thêm `ban, cham, toiNoi, keo`. Mở và đóng qua `moMan`, `dongMan` ở `game/pho.js`.
- `game/canh.js`: con phố; `TRANH` là khung cửa khớp với màn chờ.
- `game/pho.js`: ngón tay, camera, nhãn, khách dạo, tiếng, cảnh vào cửa.
- `audio/`: làm bằng `tools/lam_tieng_pho.py`.
- Cách đặt tranh ở `#cuaVao` phải giống `#loader` của `sanh3d/index.html`; sửa một bên thì sửa cả hai, rồi xem `khop-3d` và `khop-tranh`.
- Kiểm hình và thao tác: `node tools/xem-pho.js <thư-mục-ảnh> [canh|nguoi|choi|do]`. Đo trên máy thật: `pho/index.html?fps`.

## Lộ trình
- **Đợt 0, bản thử: xong trên máy 24/12.** Phố, nhân vật, 6 bộ đồ, khách dạo, gác cổng, vào khách sạn. Đi tiếp khi Sếp thấy đi lại thích và điện thoại đạt từ 30 FPS.
- **Đợt 1: xong trên máy 24/12.** Nút Ra phố ở hai sảnh và Back đúng một bước; tiệm thời trang; bến câu; căn hộ; phân biệt khách máy với người thật.
- **Đợt 2**: đi chung với bạn bè, mỗi phố tối đa 20 người, gửi vị trí 5 lần/giây, có mức tự tắt để không ăn hết phần miễn phí của máy chủ Card.
- **Đợt 3**: nhà riêng, phố mới, sự kiện, theo số người chơi thật.

## Khách máy và người thật (24/12)
- **Khách máy**: luôn có hình đầu máy màu bạc trên đầu, không có tên riêng. Lại gần hiện "Khách máy"; chạm vào thì chào lại và hiện "Do LUMA điều khiển, không phải người chơi". Gác cổng cũng vậy.
- **Người thật**: chấm xanh và tên màu vàng lấy từ hồ sơ. Hiện mới có chính người chơi; khi làm đi chung, người khác gọi `ghiNhan(n, { that: true, ten })` trong `game/pho.js`. Không bao giờ dùng nhãn này cho máy, không trộn máy vào danh sách người đang ở phố.
- Luật này chỉ cho Phố; bot ở bàn Card giữ luật riêng trong `CLAUDE.md`.

## Còn lại
- `sw.js` chưa tải sẵn phố, nên lần đầu vào phố cần có mạng.
- Chưa thử trên điện thoại thật.
