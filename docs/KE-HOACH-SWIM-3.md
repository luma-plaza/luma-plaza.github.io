# LUMA SWIM: kế hoạch nâng trải nghiệm (bản 3)

Lập 22/12/2026, trên bản đang làm `lpz-v330`. **Chờ Sếp duyệt, chưa làm gì.** Nối tiếp `KE-HOACH-SWIM-2.md` (đã xong phần hình, tiếng, cảm giác va chạm).

Mục tiêu: bơi mượt thật sự, càng bơi giỏi càng sướng tay, và mỗi quãng xa hơn có thứ mới để thấy. Lần này được mở rộng nội dung một chút.

## 1. Kết luận

1. **Cảm giác chưa mượt có nguyên nhân cụ thể**, gồm hai loại: khung hình bị khựng, và chuyển động bị giật dù khung hình vẫn đều. Loại thứ hai máy nào cũng gặp. Phải sửa trước khi thêm bất cứ thứ gì.
2. **Nội dung lộ hết quá sớm.** Ba vùng đổi nhau mỗi 120 m (khoảng 7 giây). Sau 360 m người chơi đã thấy đủ cả ba, rồi lặp lại đến hết ván.
3. **Chơi giỏi chưa được thưởng bằng cảm giác.** Né sát nút và ăn ngọc liên tiếp chỉ hiện chữ, không làm ván chơi khác đi.

## 2. Đã đo gì

Chrome ẩn 390×844 trên PC, máy tự bơi 16 giây mỗi mức, cộng với đọc mã và chạy thử lõi luật. **Chưa đo trên điện thoại thật**: hãm CPU không cho biết chip đồ họa điện thoại chịu được đến đâu.

### Khung hình bị khựng

| Số đo | CPU thường | chậm 4 lần | chậm 6 lần |
|---|---|---|---|
| Khung giữa | 16,7 ms | 16,7 ms | 16,7 ms |
| 1% khung tệ nhất, từ | 16,9 ms | 83 ms | 250 ms |
| Số khung trễ trên 25 ms | 7 / 940 | 35 / 813 | 169 / 474 |

| # | Nguyên nhân | Bằng chứng |
|---|---|---|
| 1 | Lần đầu một vật hiện ra, máy mới biên dịch cách vẽ nó, ngay giữa lúc bơi | mã vẽ mới xuất hiện ở 39, 60, 64, 83, 96, 156 m, mỗi lần tốn 15–49 ms ngay cả khi CPU không hãm |
| 2 | Có thêm nhịp khựng không do biên dịch, ở khoảng 120, 171, 190 m | chưa rõ nguyên nhân; nghi nạp hình lên chip đồ họa và đổi vùng. Đợt 0 phải tìm ra |
| 3 | Tạo rác bộ nhớ mỗi khung, trình duyệt phải dừng để dọn | khoảng 130 KB mỗi khung (gồm cả phần của máy tự bơi) |
| 4 | Bộ tự giảm độ nét chỉ ra tay khi dưới 45 khung/giây, và ở màn 60 Hz thì giảm rồi không bao giờ tăng lại | `swim/game/swim.js`, ngưỡng 22 ms và 13 ms |

Mục 4 đáng nghi nhất trên điện thoại: máy chạy 46–59 khung/giây sẽ giật lắt nhắt mà game coi là ổn.

### Chuyển động bị giật

| # | Nguyên nhân | Bằng chứng |
|---|---|---|
| 5 | Vào và ra vùng hải lưu, tốc độ nhảy bậc 18% trong một khung | 15,7 → 18,5 m/giây ở mốc 240 m; 19,5 → 16,6 ở mốc 360 m |
| 6 | Vòng tăng tốc cũng nhảy bậc 28% lúc vào và lúc hết | `boostMult` trong `swim/core/swim.js` |
| 7 | Góc cua: máy quay giật mạnh ngay khung đầu rồi lết chậm dần | 514 độ/giây ở khung đầu, 1/3 giây sau còn khoảng 77 |

### Nội dung

- Bơi 3.000 m mất khoảng 2 phút. Cả game có 5 loại chướng ngại, tính thêm cá mập và đá lăn di động.
- Mỗi 500 m có 73–101 viên ngọc, nên mốc ngọc cao nhất (100 viên) đạt được rất sớm. Sau đó ngọc chỉ còn là điểm.
- Ba mục tiêu mỗi ván chọn ngẫu nhiên, xong rồi thôi, không nối sang ván sau.

## 3. Các đợt

### Đợt 0: Đo được trên điện thoại của Sếp

1. Thêm `?do=1`: bơi xong một ván hiện bảng số đo (khung hình, số lần khựng và khựng ở mét nào, độ nét, tên chip đồ họa). Sếp chỉ cần chụp màn hình gửi em.
2. Thêm phần `muot` vào `tools/xem-swim.js` để so trước và sau.
3. Tìm nguyên nhân mục 2.

**Xong khi:** có số của ít nhất một điện thoại thật. Không phải chờ số này mới làm Đợt 1.

### Đợt 1: Mượt thật (làm trước tiên)

| Việc | Sửa gì |
|---|---|
| Biên dịch và nạp sẵn | vẽ thử mọi vật một lần sau màn chuyển cảnh, trước khi cho bơi |
| Tốc độ liền mạch | vào, ra hải lưu và tăng tốc chuyển dần trong khoảng nửa giây, kèm góc nhìn và vệt nước |
| Góc cua | máy quay bắt đầu xoay từ trước góc, nhanh dần rồi chậm dần; cá nghiêng theo |
| Bớt rác bộ nhớ | dùng lại đối tượng thay vì tạo mới mỗi khung; chữ trên bảng số chỉ ghi khi đổi |
| Tự chỉnh độ nét thông minh hơn | nhắm đủ 60 khung/giây, hạ sớm, thử tăng lại khi máy rảnh; chỉ đổi độ nét ở lúc khó thấy |
| Tay vuốt | vuốt ở làn ngoài cùng có phản hồi nhẹ; hai cú vuốt sát nhau không bị nuốt |

**Xong khi:** CPU chậm 4 lần, sau 1 giây đầu không còn khung nào trên 34 ms; tốc độ đổi không quá 0,3 m/giây giữa hai khung, trừ lúc va; máy quay không vượt 300 độ/giây. Vàng trung bình mỗi ván lệch không quá 10%. **Đưa lên web riêng để Sếp thử tay trước khi làm tiếp.**

### Đợt 2: Đà bơi (sâu hơn về lối chơi)

Một thanh đà mảnh quanh số mét, đầy lên khi né sát nút, ăn ngọc liên tiếp và cua đúng nhịp. Va là mất đà.

- Đà càng cao thì vệt nước càng dài, nhạc thêm lớp, ngọc đáng điểm hơn (tối đa gấp đôi).
- Đầy đà thì cá **lướt** khoảng 4 giây: nhanh hơn, hút ngọc, phá được san hô và đá trên đường.
- Không cần nút mới, tự kích hoạt, vẫn chơi một tay.

**Xong khi:** máy tự bơi giỏi vào lướt 3–5 lần mỗi ván, người mới ít nhất 1 lần; trần 35 Vàng/ngày giữ nguyên, Vàng trung bình lệch không quá 10%.

### Đợt 3: Hành trình xuống sâu (mở rộng nội dung)

Thay vòng lặp 7 giây bằng một chuyến đi, mỗi chặng đủ dài để cảm được và có cửa vào riêng:

| Quãng | Chặng | Mới |
|---|---|---|
| 0–600 m | Rạn nắng | có sẵn |
| 600–1.200 m | Hang phát sáng / Hải lưu | có sẵn, chọn ở ngã rẽ |
| 1.200–2.200 m | **Xác tàu đắm** | vùng mới; chướng ngại mới: mỏ neo đung đưa, qua đúng nhịp |
| 2.200–3.500 m | **Vực đêm** | vùng mới; nước tối, cá và ngọc tự sáng; chướng ngại mới: cá đèn lồng, bật sáng báo trước rồi lao ra |
| sau 3.500 m | trộn mọi chặng, nhịp khó tăng dần | |

Thêm **một cảnh lớn** ở khoảng 1.200 m: cá voi lướt ngang trên đầu, bóng phủ xuống đường, trong khi vẫn đang bơi.

**Xong khi:** che bảng số vẫn đoán đúng đang ở chặng nào; mọi hàng vẫn có đường thoát; không quá 100 lệnh vẽ (hiện 29–58); tải thêm không quá 1,5 MB, nạp ngầm. Thử thách ngày chỉ đổi đường từ ngày hôm sau khi lên web.

### Đợt 4: Lý do bơi thêm ván nữa

1. **Cột mốc trên đường**: vượt qua đúng chỗ kỷ lục của mình thì thấy một vòng san hô vàng. Nếu làm được gọn thì thêm mốc của bạn bè, lấy từ bảng điểm bạn bè đang có.
2. **Sổ hành trình**: mục tiêu nối tiếp qua nhiều ván thay cho ba mục tiêu ngẫu nhiên, ví dụ "tới Xác tàu đắm lần đầu", "lướt 3 lần trong một ván". Phần thưởng là huy hiệu, không phải Vàng.
3. **Chơi lại nhanh**: từ lúc chạm "Chơi lại" đến lúc bơi dưới 1 giây.

**Xong khi:** `audit-ui` sạch ở 3 cỡ máy, mỗi màn tối đa một nút vàng, bản dịch tiếng Anh đủ.

## 4. Cố ý không làm

- Không thêm món bán, chế độ chơi mới, hồi sinh bằng Vàng hay nút bấm mới.
- Không đổi mốc Vàng và trần 35/ngày.
- Không tăng tốc độ trần khi bơi thường (26 m/giây, trong hải lưu nhanh hơn 18%).

## 5. Thứ tự và rủi ro

Thứ tự đề nghị: 0 và 1 cùng lúc → Sếp thử tay → 2 → 3 → 4. Mỗi đợt lên web riêng để có vấn đề thì biết do đâu.

- **Nếu chỉ làm một đợt:** Đợt 1.
- **Nếu làm hai:** thêm Đợt 2. Ít tốn hình mới mà thay đổi cách chơi nhiều nhất.
- **Tốn công nhất:** Đợt 3, vì phải dựng hai vùng mới trong Blender. Có thể tách: Xác tàu đắm trước, Vực đêm sau.
- **Rủi ro chính:** nếu điện thoại của Sếp nghẽn ở chip đồ họa thì Đợt 1 phải giảm thêm phần nước và khử răng cưa; Đợt 0 sẽ cho biết. Đợt 2 dễ làm lệch lượng Vàng, nên phải chạy máy tự bơi so trước và sau.

## 6. Tiến độ (22/12/2026)

Đợt 0–4 đã làm xong trên máy, nhánh `swim3` (đã nhập `master` 679f15d, mã mang số `lpz-v333`). **Đã lên web 22/12 (`lpz-v333`), chưa đo trên điện thoại thật.**

| Đo trên máy tính | Trước | Sau |
|---|---|---|
| CPU chậm 4 lần: khung trễ quá 25 ms (16 giây bơi) | 35 | 2–4 |
| CPU chậm 6 lần: khung trễ quá 25 ms | 169 | 5–19 |
| Tốc độ xoay máy quay ở góc cua | 514 độ/giây | 192 độ/giây |
| Lệnh vẽ | 29–58 | 55–72 |
| Vàng mỗi ván, máy tự bơi (mới / vừa / giỏi) | 5,33 / 6,85 / 7,64 | 5,64 / 7,18 / 7,77 |
| Số lần lướt mỗi ván (mới / vừa / giỏi) | – | 1,4 / 2,7 / 5,1 |

- Trình duyệt mở Swim lần đầu tiên còn khựng vài nhịp (0,05–0,2 giây) trong giây đầu; các lần sau không còn.
- Tải thêm 0,9 MB (`swim/models/bien-sau.glb`), nạp ngầm. Dựng lại: `tools/blender/build_swim3.py` rồi `python swim/tools/nen_glb.py bien-sau.glb`.
- Thử thách ngày đổi đường mới từ 25/12/2026 (`HANH_TRINH_FROM` trong `swim/core/swim.js`); lên web muộn hơn thì dời ngày này.
- Mốc bạn bè: phao có ảnh và tên bên lề (`swim/game/moc-ban.js`), lấy danh sách mà `kit/friends-live.js` vốn đã tải; hết ván có dòng còn bao nhiêu mét là vượt người kế tiếp. Kiểm: `xem-swim.js … ban`.
- Kiểm: `node tools/xem-swim.js <thư-mục-ảnh> muot|moi|mui|canh|menu|may`. Đo trên điện thoại: mở `swim/index.html?do=1`, hết ván hiện bảng số, chụp gửi lại.
