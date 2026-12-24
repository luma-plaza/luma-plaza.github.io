# Vua Rạn nâng cấp và cửa vào Reef: thiết kế (24/12/2026, SẾP DUYỆT "Làm theo plan")

## 1. Vì sao, thế nào là đạt
Luật Vua Rạn chạy tốt nhưng cảm giác và hình yếu; cửa Reef là ba tấm ảnh cắt ngang, mỗi tấm một ánh sáng.
Đạt: nhìn cửa là một vùng biển; bậc sau thấy mình to hơn bậc trước; hóa Vua là lúc to nhất; bốn tầng nhìn ảnh nhỏ cũng phân biệt được; thắng rồi vẫn có cớ chơi tiếp.
Hỏng: giật hình hơn bản cũ; cá che kín màn nên không né kịp; người mới thắng ít hơn bản cũ; quá trần 60 Vàng/ngày.

## 2. Phương án cửa vào
| | Được | Mất |
|---|---|---|
| **A. Một vùng biển liền (chọn)** | Thấy cả ba, chạm một lần là vào | Cần tranh mới |
| B. Vuốt ngang từng game | Hình to | Thêm thao tác, che hai game kia |
| C. Giữ ba dải, chỉnh màu | Nhanh | Vẫn ba mảnh ghép |

## 3. Bốn đợt
**Đợt 1: cửa và màn chờ.** Một tranh biển dọc `fish/cua/bien.webp`: trên nắng (Nuôi cá), giữa nước mở (Vua Rạn), dưới rạn tối (Giữ Rạn). Nhân vật là lớp riêng, bơi được. Ba vùng chạm giữ nguyên id `cuaNuoi`, `cuaVua`, `cuaRan`, số liệu và `data-tip`. Chạm thì tranh phóng về phía vùng đó rồi mới sang game; "giảm chuyển động" thì vào thẳng. Màn chờ Vua Rạn: cảnh phủ kín màn, hết nửa đen. Gửi ảnh Sếp duyệt trước khi sang đợt sau.
**Đợt 2: cảm giác chơi.**
- Cá mình trên màn (khoảng 15–23% bề ngang ở bản cũ) lớn dần theo bậc, từ khoảng 15% lên khoảng 30%; Vua to nhất. Chỉ đổi `z` (camera), giữ tỉ lệ cá so với nhau; đo lại độ khó bằng máy tự chơi.
- Cú cắn: khựng, lực đẩy, mảnh, tiếng theo cỡ mồi. Số điểm nhỏ gộp lại, chỉ hiện số đáng xem.
- Biến hình ngay giữa biển rồi mới tới hai loài để chọn. Hóa Vua và hạ Chúa vực có cảnh riêng ngắn, chạm để bỏ qua.
- Hai thanh Lớn và Cuồng ăn tách riêng.
**Đợt 3: biển sống.** Mỗi tầng có vách hai bên, đáy, tiền cảnh, màu và hạt riêng; rong mọc từ đá.
**Đợt 4: Ngôi 2, Ngôi 3.** Thắng thì mở bậc khó hơn; danh hiệu và kỷ lục riêng; Vàng mỗi ván giữ nguyên, trần 60/ngày.

## 4. Phân việc
Opus: cửa, camera, vẽ, cân số, duyệt và gộp. Sonnet (phiên phụ): bài thử, máy tự chơi, bản Anh, tài liệu, nhiệm vụ. Haiku (phiên phụ): chạy kiểm ba cỡ máy, chụp, đo khung hình, chỉ báo lỗi. Codex: tranh. Mỗi phiên giữ tệp riêng.

## 5. Giới hạn
Không đổi máy chủ. Khung xem bạn chơi vẫn chạy. Lưu cũ `lpVuaState` đọc được. Lên web xin Sếp từng lần.

## 6. Đợt 2 đã làm, số đo (400 ván mỗi mức tay, so với bản `lpz-v387`)
- Cá mình trên màn: 14,7% lúc vào bậc 1, 29,3% lúc đầy bậc 5, Vua 33% (bản cũ 14,7%, 23,5%, 21,9%).
- Thắng: người mới 8% (cũ 10%), vừa tay 75% (cũ 78%), giỏi 100% (cũ 100%). Vàng mỗi ván 3,09 / 6,13 / 6,99 (cũ 3,16 / 6,24 / 7,00).
- Để cân lại: Vua bơi nhanh hơn 22% và có bốn tim; Chúa vực lao ngắn hơn, báo trước nhát thứ hai lâu hơn; cá dữ há miệng lâu hơn một chút; bậc 4, 5 bớt cá dữ.
- **Luật công bằng:** miệng cá dữ ở ngoài màn thì không lao; vừa lộ ra thì người chơi phải thấy ít nhất 0,4 giây rồi nó mới lao.
- Phim ngắn (`canh` ở `vua.js`, `phim` ở `vua-ve.js`): hóa Vua 3,5 giây, hạ Chúa vực 3,4 giây, bị nuốt 1 giây; chạm để bỏ qua; giảm chuyển động và khung xem bạn chơi thì không chiếu.
- Điểm vừa ăn gom thành một số trên đầu cá, không rải khắp màn.

## 7. Đợt 3 đã làm: biển sống
- Vách hai bên (`fish/vua/vach-1..4.webp`): lớp giữa nền và cá, bơi sang bên nào thì vách bên đó lộ ra, mỗi tầng một chất liệu. Đáy là `day.webp`.
- Bụi rong mọc trên mỏm đá (`mom-1..4.webp`), chân đá tan vào nước, màu rong theo tầng (`MAU_TAO`). Lúc xếp chỗ, các bụi cố cách nhau 400 (thử tối đa 8 lần).
- Màu nước (`MAU`) và hạt trôi riêng từng tầng; lần đầu tới một tầng thì hiện tên tầng.
- Cân lại vì chỗ rong đổi: bất tử sau khi bị đớp 2,2 lên 2,7 giây. Đo 700 ván: thắng 8% / 75% / 100%, Vàng 3,04 / 6,05 / 7,00.
- Chụp cả bốn tầng: `node tools/xem-vua.js <thư-mục-ảnh> bien 390x844`.

## 8. Đợt 4 đã làm: ba ngôi
- Bảng `NGOI` trong `fish/core/vua.js`. Ngôi 2: thêm cá dữ, ba con săn cùng lúc, báo trước ngắn hơn 8%, Chúa vực lao hai nhát ngay từ đầu. Ngôi 3: báo trước ngắn hơn 15%, Chúa vực phải cắn bốn lần, có lúc lao ba nhát. Luật thấy miệng ít nhất 0,4 giây giữ ở mọi ngôi.
- Hạ Chúa vực ở ngôi nào thì được danh hiệu ngôi đó (Vua Rạn, Vua Vực Sâu, Vua Đại Dương) và mở ngôi sau; hạ ở Thử thách ngày cũng mở Ngôi 2. Bản lưu cũ đã từng thắng thì có sẵn Ngôi 2. Lưu thêm `mo`, `ngoi`, `best2`, `best3`.
- Vàng mỗi ván như nhau ở ba ngôi. Thêm 2 thành tựu: hạ Chúa vực ở Ngôi 2 (10 Vàng), Ngôi 3 (20 Vàng).
- Đo (`node tools/mo-phong-vua.js 250 ngoi2`, `ngoi3`): người mới 2% / 0%, vừa tay 59% / 25%, giỏi 98% / 98%.
- Chụp: `node tools/xem-vua.js <thư-mục-ảnh> ngoi 390x844`.
