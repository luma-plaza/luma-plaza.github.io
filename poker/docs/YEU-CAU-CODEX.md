# Yêu cầu gửi Codex — LUMA POKER (đợt 1, 20/12/2026)

Claude lo mã; **Codex vẽ ảnh** (Sếp chọn 20/12: ảnh ComfyUI có thể không đủ đẹp). Giao vào `nguon/codex-dot1-<ngày>/` kèm `GIAO.md` **viết sau cùng** (danh sách tệp, cỡ, có alpha hay không, điều chưa đạt). Claude gắn vào game, chụp màn điện thoại 375×812 để soát.

**Game:** poker Texas Hold'em, **chỉ cầm dọc**, phong cách **casino sang trọng về đêm**: đen nhung, tím mận, vàng kim, ánh đèn chùm pha lê, đá cẩm thạch. Cảm giác cao cấp, rực rỡ, "đã mắt" như game di động hàng đầu, nhưng **là tác phẩm gốc**.

**Điều khoản:** không bắt chước game, thương hiệu, nhân vật hay họa sĩ có thật (đặc biệt không giống các app poker đang bán: không logo "World Championship", không hình người thật hay người nổi tiếng). Không chữ ký, logo, watermark. Nhân vật đều hư cấu, đủ tuổi trưởng thành. Không thuốc lá, không rượu cầm trên tay ở chân dung.

**Phong cách chung cho mọi nhân vật:** tranh số bán tả thực (stylized semi-realistic), nét sạch, da và tóc mịn, ánh sáng điện ảnh, viền sáng vàng ấm từ sau, cùng một hướng sáng (xiên trái phía trên). Cả bộ phải nhìn như cùng một họa sĩ.

## Danh sách

| # | Ưu tiên | Tệp | Cỡ | Nội dung |
|---|---|---|---|---|
| 1 | Cao | `bg-casino.png` | 1080×2160, RGB | Sảnh casino lộng lẫy về đêm nhìn từ ghế ngồi: đèn chùm pha lê lớn, cột cẩm thạch trắng viền vàng, cửa vòm, xa xa bàn roulette và máy đánh bạc mờ, khách mờ nhỏ, bokeh vàng ấm. **35% trên** là cảnh chi tiết. **Phần giữa và dưới** tối dần sang tím mận/đen, trống (Claude đặt bàn poker và nút lên). Không vẽ bàn poker ở tiền cảnh. Không chữ. |
| 2 | Cao | `dealer.png` | 900×1100, **alpha** (nền trong suốt) | Nữ chia bài khoảng 26 tuổi, nửa người từ hông trở lên, nhìn thẳng, đứng giữa, tóc búi thấp gọn, nụ cười chuyên nghiệp ấm áp, sơ mi trắng, gilê đen ôm, nơ vàng nhỏ, hai tay đặt nhẹ trước bụng. Mép tóc sạch, không viền trắng/đen quanh nhân vật. Hông là cạnh dưới ảnh (sẽ khuất sau mép bàn). |
| 3 | Cao | `av-<id>.png` × 10 | 512×512, RGB | Chân dung bot (đầu và vai, nhìn thẳng, nằm giữa, mặt chiếm khoảng 55% chiều cao vì sẽ cắt tròn). Nền gradient tím đậm sang đen, viền sáng vàng. Danh sách bên dưới. |
| 4 | Cao | `av-p1.png` … `av-p4.png` | 512×512, RGB | 4 chân dung để người chơi chọn: nam trẻ năng động, nữ trẻ thanh lịch, nam trung niên lịch lãm, nữ cá tính tóc ngắn. Cùng phong cách mục 3. |
| 5 | Cao | `logo.png` | 1024×512, alpha | Chữ **LUMA POKER** đúng chính tả, khối chữ vàng kim dát bóng, viền tối, có biểu tượng bích ♠ hoặc 4 chất bài cách điệu, ánh sáng lấp lánh. Hai dòng (LUMA trên, POKER dưới) hoặc một dòng, chọn bản đẹp hơn. |
| 6 | Vừa | `chip.png`, `gem.png` | 256×256, alpha | Chip poker đỏ trắng viền vàng nhìn hơi chéo (tiền chơi bài). Viên ngọc lục bảo cắt giác sáng lấp lánh (tiền thứ hai). Phải đọc rõ khi thu còn 18 px. |
| 7 | Vừa | `back-classic.png`, `back-royal.png`, `back-neon.png` | 360×504, RGB, góc vuông (game tự bo) | Ba mặt lưng bài: đỏ đô hoa văn vàng cổ điển; xanh hoàng gia hoa văn vàng; tím đen viền neon hồng-xanh. Có viền trắng mảnh. Đối xứng xoay 180°. |
| 8 | Vừa | `felt-velvet.png`, `felt-emerald.png`, `felt-onyx.png` | 1024×1024, RGB, lặp được (tileable) | Vân mặt bàn nhìn thẳng từ trên: nhung tím, nỉ xanh ngọc lục bảo, đá mã não đen. Vân mịn, tương phản thấp (bài và chip đặt lên phải nổi). |
| 9 | Thấp | `throw-<id>.png` × 8 | 256×256, alpha | Đồ ném vui, kiểu hoạt hình bóng bẩy: `rose` hoa hồng, `tomato` cà chua, `egg` trứng, `kiss` môi hồng trái tim, `beer` vại bia, `champagne` chai sâm panh, `bomb` bom pháo giấy, `cake` bánh kem. |
| 10 | Thấp | `icon-512.png`, `splash-1080x2400.png` | 512 RGB · 1080×2400 RGB | Biểu tượng app: lá bài A bích + chip vàng trên nền tím nhung, đọc rõ ở 48 px. Splash: như nền mục 1 nhưng chừa giữa trống để đặt logo. |

### Mục 3 — 10 bot (id và mô tả). Tất cả người Việt, hư cấu.
| id | Tên trong game | Mô tả |
|---|---|---|
| `hung` | Lão Hùng | Ông khoảng 65, tóc bạc ngắn, nếp nhăn sâu, mắt hẹp điềm tĩnh, vest xám than, cà vạt xám mảnh, miệng mím nghiêm. |
| `vy` | Vy Liều | Cô gái khoảng 25, tóc bob lệch nhuộm đỏ thẫm, son đỏ, áo khoác da đen, cười tinh nghịch tự tin, một bên mày nhướng. |
| `khang` | Giáo sư Khang | Ông khoảng 55, kính tròn gọng vàng mảnh, râu xám ngắn gọn, áo vải tweed nâu, nơ xanh rêu, ánh mắt phân tích. |
| `phu` | Mập Phú | Ông mập vui vẻ khoảng 40, mặt tròn, cười lớn, tóc đen vuốt ngược, áo sơ mi lụa hoa sặc sỡ, dây chuyền vàng to. |
| `linh` | Linh Cáo | Cô khoảng 30, tóc đen dài thẳng bóng, mắt sắc như cáo, váy satin xanh lục bảo, hoa tai ngọc bích nhỏ, nụ cười bí ẩn. |
| `ba` | Bác Ba | Ông cụ khoảng 72, tóc trắng mỏng dưới mũ nồi nâu, áo len cardigan màu be, mắt hiền lo lắng, cười nhẹ. |
| `tuan` | Tuấn Sói | Đàn ông khoảng 30, hàm sắc, tóc đen vuốt ngược, áo len cổ lọ đen, nhìn thẳng lạnh lùng, không cười. |
| `mai` | Cô Mai | Phụ nữ khoảng 45, tóc búi thấp thanh lịch, hoa tai ngọc trai, blazer xanh navy, điềm tĩnh tự tin. |
| `long` | Đại ca Long | Đàn ông to lớn khoảng 45, đầu cạo, cổ to, vest trắng kem cổ mở, kính râm đẩy lên trán, cười nhếch tự tin. |
| `bin` | Nhóc Bin | Chàng trai khoảng 20, tóc đen rối, áo hoodie xám, tai nghe to đeo cổ, mắt mở to lo lắng, cười gượng. |

## Sau đợt này (đợt 2, khi làm M2)
Mỗi bot thêm 1 ảnh **cử chỉ lộ bài** cùng góc và khung với ảnh chân dung (vuốt cằm, cười mỉm, đẩy gọng kính, nhìn chồng chip, vén tóc, lau mồ hôi, nhìn chằm chằm, gõ ngón tay, ngả người, bồn chồn), và một ảnh thầy giáo cho **Thầy chỉ bài**.
