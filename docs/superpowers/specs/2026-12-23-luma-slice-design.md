# LUMA SLICE: thiết kế (23/12/2026, SẾP DUYỆT 23/12 kèm hai chỉnh sửa: khung vùng chém, đường vào tự do)

## 1. Vì sao và mục tiêu
Sếp muốn mượn ý tưởng game chém hoa quả làm game con thứ 6 của Plaza: giữ cái hay, nâng cấp, bỏ cái dở.
Đạt khi: chém sướng tay ngay từ nhát đầu; người mới hiểu luật mà không cần đọc; mỗi ván một bộ phép khác nhau nên muốn chơi lại.
Hỏng khi: chém trễ hoặc trượt oan, thua vì không kịp thấy, nhìn như bản sao của game có sẵn.

## 2. Phương án đã xét
| | Được | Mất |
|---|---|---|
| A. Quầy pha chế: chém theo đơn khách gọi | Riêng nhất, hợp chất 16+ | Phải cân đơn, dễ rối |
| **B. Lưỡi vàng: phản xạ thuần, chọn phép sau mỗi đợt (Sếp chọn 23/12)** | Hiểu ngay | Dễ giống game cũ, nên dồn sức vào cắt thật, phép và trùm |

Cách dựng: 3D bằng Three.js đã có trong `vendor/`. Đã bỏ cách dùng ảnh 2D cắt đôi sẵn: nhẹ hơn nhưng nửa quả không theo đúng đường vuốt, mất điểm nâng cấp chính.

## 3. Luật chơi
**Chém:** vuốt nhanh qua quả. Chạm đứng yên không cắt. Chỉ nhận một ngón.
**Tim:** 3 tim. Rớt một quả mất 1 tim. Chém trúng **cầu gai** mất 1 tim và mất chuỗi, không thua ngay. Hạ trùm hồi 1 tim. Hết tim là hết ván.
**Điểm:** mỗi quả 10.
- Một nhát từ 3 quả trở lên: thêm 10 mỗi quả.
- **Nhát đẹp** (đường cắt đi sát tâm quả): thêm 5, khựng hình rất ngắn.
- Chuỗi chém không rớt nâng hệ số ×1 đến ×5; rớt quả hoặc trúng gai về ×1.

**Nhịp ván Vô tận:** mỗi đợt khoảng 20 giây, xong thì chọn 1 trong 3 phép (thời gian dừng). Cứ 3 đợt có một **trùm quả**: quả lớn lơ lửng, chém thật nhiều nhát trong 5 giây, vỡ ra mưa quả nhỏ. Đợt sau nhanh và đông hơn, tăng theo tay chơi đo được chứ không dựng đứng.
**Công bằng:** cầu gai có viền đỏ, tiếng rít riêng và hiện ít nhất 0,6 giây trước khi tới vùng chém; không bao giờ che kín một quả. Khác quả cả hình lẫn màu, để người mù màu cũng phân biệt được.

**Quả:** cam, chanh, táo, dâu, kiwi, xoài, thanh long, dưa hấu; dừa phải chém 2 nhát; **quả pha lê** hiếm, 50 điểm. (Không gọi "quả vàng" để khỏi nhầm với Vàng.)

**12 phép**, mỗi phép tối đa 3 bậc:
| Phép | Tác dụng |
|---|---|
| Lưỡi rộng | Vùng cắt quanh vệt chém rộng hơn |
| Song kiếm | Nhát thứ hai chạy song song ngay sau |
| Nam châm | Quả gần vệt chém bị hút vào |
| Băng | Mỗi 10 quả liên tiếp, thời gian chậm lại 1,5 giây |
| Lửa | Nhát đẹp nổ, cắt quả bên cạnh |
| Sét | Nhát từ 3 quả đánh lan thêm quả gần nhất |
| Khiên | Mỗi đợt đỡ một lần trúng gai |
| Lưới đỡ | Mỗi đợt quả rớt đầu tiên nảy lên lại |
| Mưa quả | Đầu đợt có thêm một loạt quả |
| Pha lê | Quả pha lê ra nhiều hơn |
| Phá trùm | Mỗi nhát vào trùm mạnh hơn |
| Liều | Khi còn 1 tim, điểm nhân đôi |

## 4. Chế độ và Vàng
| Chế độ | Luật | Vàng dự kiến mỗi ván |
|---|---|---|
| **Vô tận** | Như mục 3 | 1 đến 6 theo mốc điểm |
| **60 giây** | Không tim, không phép; rớt quả mất chuỗi, trúng gai trừ 5 giây | 1 đến 4 theo điểm |
| **Thử thách ngày** | Vô tận, cả Plaza chung một loạt quả và phép; một lượt tính điểm mỗi ngày | tối đa 6, một lần |

Trần 100 Vàng/ngày chung cho cả game. Mốc điểm chốt bằng máy tự chơi ba mức tay, nhắm 1 đến 2 Vàng mỗi phút như các game khác. Ghi vào `docs/KINH-TE-VANG.md`.

## 5. Cảm giác và hình
- **Cắt thật:** khối quả bị cắt theo đúng đường vuốt, lộ ruột, hai nửa văng và xoay theo hướng chém.
- Nước quả đúng màu bắn theo hướng vuốt, để vệt loang trên nền rồi mờ dần.
- Vệt chém vàng sáng, thuôn hai đầu. Tiếng cắt đổi theo độ cứng của quả, cao dần theo chuỗi. Rung theo `lpPrefs.hap`.
- `lpPrefs.calm`: bỏ rung màn hình, chớp sáng và khựng hình.
- Nền: quầy đá tối, ánh đèn vàng; không hoa văn nằm sau nút. Giao diện theo luật Plaza: chữ nổi, không hộp, một nút vàng khối mỗi màn, song ngữ, nhấn giữ icon ra tên.
- **Codex vẽ** (Sếp cho dùng 23/12): nền quầy đá, logo, biểu tượng phép, ảnh thẻ game. Quả vẫn dựng 3D bằng mã để cắt đúng đường vuốt. Bản chơi thử tạm dùng hình vẽ bằng mã.
- Trong ván chỉ có điểm, hệ số chuỗi, tim và nút ‹.

## 6. Cách dựng
- `slice/core/slice.js`: luật thuần, có hạt giống, bước cố định 1/60 giây, tọa độ 2D rộng 450. Không chạm DOM nên máy tự chơi và bài thử chạy được trong Node.
- `slice/game/`: đầu vào, dựng hình 3D, cắt khối, nước quả, tiếng, giao diện. 3D chỉ vẽ lại trạng thái của lõi.
- Vuốt lấy đủ điểm trung gian (`getCoalescedEvents`), xét cả đoạn thẳng giữa hai điểm để vuốt nhanh không lọt quả.
- **Vuốt sát mép:** điện thoại coi vuốt từ mép là Back, dễ dừng ván oan. Quả chỉ bay ở vùng giữa, cách mỗi mép ít nhất 36px. Vùng chém có khung nhìn thấy được (hai vạch sáng mảnh hai bên) để người chơi biết đừng vuốt ra ngoài (ý Sếp); phần vuốt ngoài khung không cắt. Back trong ván vẫn là tạm dừng.
- Mức đồ họa theo `kit/gfx.js`. Mục tiêu 60 khung hình/giây; khối quả, giọt nước dùng lại từ kho sẵn thay vì tạo mới mỗi nhát.

## 7. Nối vào Plaza
- **Sảnh 3D:** Sếp cho tự chọn: quầy bar hoặc vật khác, được đổi hình dáng, diện tích các khu đang có, hoặc làm đường vào kiểu khác. Phòng đã đông (12 khu) nên chụp thử vài cách ở ba cỡ rồi chốt. Chạm vào: camera lao tới, một nhát chém xẻ màn hình để vào game.
- **Sảnh 2D:** thêm một thẻ game.
- Vàng chung, Bảng điểm (điểm Vô tận, điểm 60 giây, đợt xa nhất), hoạt động bạn bè, xem bạn chơi, đường lui, gợi ý, hướng dẫn, chạy offline.
- **Nhiệm vụ ngày:** giữ 5 việc, mỗi ngày chọn 5 trong 6 game, để tổng Vàng nhiệm vụ không tăng.
- Máy chủ phải thêm tên game và ba chỉ số ở `friends.js`, `live.js`: deploy máy chủ trước, web sau, xin Sếp từng lần.

## 8. Các đợt và chia việc
| Đợt | Opus (phiên này) | Phiên phụ Sonnet |
|---|---|---|
| **1. Bản chơi thử:** Vô tận, 4 quả, cầu gai, 4 phép, 1 trùm; chưa có ở sảnh | Lõi luật, cảm giác chém, cắt khối 3D | Bài thử lõi, máy tự chơi |
| *Dừng: Sếp chém thử trên điện thoại* | Chỉnh theo lời Sếp | |
| **2. Đủ game:** đủ quả, 12 phép, 3 chế độ, Vàng, tiếng, nhạc | Phép, trùm, cân độ khó và Vàng | Màn chọn chế độ, màn kết quả, hướng dẫn, bản dịch Anh |
| **3. Vào Plaza** | Đường vào ở Sảnh 3D, cảnh chuyển, duyệt cuối | Thẻ 2D, nhiệm vụ, bảng điểm, bạn bè, xem bạn chơi, offline |

Làm ở nhánh và thư mục riêng, vì thư mục chính đang có việc dở của phiên khác. Mọi phần phiên phụ làm đều được Opus xem lại và chạy thử trước khi gộp.

## 9. Kiểm
`npm test` có thêm bài của Slice; máy tự chơi ba mức tay; audit-ui ở 360x640, 390x844, 412x915; `thu-back`, `thu-xem`, `thu-offline`, `dem-nut-vang`; đo khung hình khi có 12 quả và nhiều nước trên màn. Cảm giác tay và độ mượt trên máy thật chỉ Sếp thử được.

## 10. Không làm lần này
Đấu bạn trực tiếp, bán lưỡi dao trong Shop, hành trình nhiều màn, quảng cáo hay lượt chơi giới hạn. Lưỡi dao trang trí bán bằng Vàng là ý đáng làm sau, sẽ hỏi riêng.
Không chép hình, tên, logo, âm thanh của game khác.

## 11. Chém mảnh và bậc combo (Sếp chọn 23/12, sau khi lên web)
- **Chém mảnh:** nửa quả đang bay chém tiếp được bằng ngón tay (nhát phụ, lửa, sét không tính). Tối đa 4 miếng mỗi quả, riêng dưa hấu và thanh long 6. Mỗi nhát thêm +5 (nhân hệ số), hiện ×3, ×4. Không tính vào chuỗi, số quả hay combo. Vị trí mảnh do lõi giữ để trúng đúng chỗ nhìn thấy; mảnh rơi chậm hơn quả nguyên. Hết đợt chờ mảnh rơi hết.
- **Phạt ngang dứt điểm:** nhát đẹp và vuốt rất nhanh (từ 2400 px/giây) thì quả vỡ luôn 4 miếng.
- **Bậc combo:** 3 "3 quả" · 4 "Liên hoàn" · 5 "Bão dao" (nước bắn rộng, khựng hình) · 6 trở lên "Tuyệt đỉnh" (chớp vàng, quả cách tâm dưới 170 vỡ theo, không trúng gai).
- **Vàng:** điểm ván tăng nên cân lại `MOC` bằng máy tự chơi.

## 12. Lưỡi dao mạnh dần và ghép đôi phép (Sếp duyệt 23/12)
- **Sức mạnh** = tổng số bậc đã chọn. Càng cao: vệt chém to hơn, tiếng chém dày hơn, sân ấm dần.
- **Mỗi phép thêm một lớp lên lưỡi dao** (lửa cháy, băng lấp lánh, sét giật, song kiếm hai lưỡi…); bậc 3 "thức tỉnh", lớp đó to hẳn.
- **Chọn phép:** thẻ ghi rõ ghép được với gì; chọn xong biểu tượng bay xuống thanh phép.
- **HUD:** thanh chuỗi tới hệ số kế, ba chấm đợt tới trùm, ô ghép đôi.
- **Ghép đôi** (đủ hai phép là tự có): Hỏa lôi (Lửa + Sét), Thập tự trảm (Song kiếm + Lưỡi rộng), Hố băng (Băng + Nam châm), Mưa pha lê (Mưa quả + Pha lê), Gai hóa vàng (Khiên + Lưới đỡ), Lôi trảm (Phá trùm + Sét).
