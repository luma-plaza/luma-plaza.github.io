# LUMA World: đổi tên và hạ độ tuổi

Lập 24/12/2026. **Trạng thái: Sếp chốt tách LUMA CARD thành app riêng và bảo tiến hành (24/12); việc đang làm ở `docs/KE-HOACH-TACH-APP.md`. Phụ đề tên chưa chốt.**

Lời Sếp 24/12: "thế giới của ta sẽ là LUMA World. Tên game sẽ đổi thành LUMA World: gì đó e nghĩ cho a. […] hiện đang để là 16+, cao quá, a muốn hạ thấp xuống thấp nhất có thể, ở mức sweetspot. nếu cần thay đổi gì trong game để theo gì thay".

Đã chốt: tên bắt đầu bằng **LUMA World**; hạ tuổi; LUMA CARD là app riêng 18+; **LUMA World giữ màn dọc** (Sếp cân nhắc màn ngang rồi chốt giữ dọc, 24/12). Chưa chốt: phụ đề.

## Định hướng dài hạn (Sếp chốt 24/12)

Nhiều thế giới theo độ tuổi, có thể chung một vũ trụ nhưng **khác hẳn phong cách và mọi thứ**:

| Thế giới | Gồm | Hiện có |
|---|---|---|
| **18+** | những game bắt buộc phải gắn nhãn 18+ | LUMA CARD (đánh bài); thêm game sau |
| **13+** (LUMA World) | các game không cần nhãn 18+ | Reef, Blocks, Swim, Bonbon, Slice, Roe, Phố; thêm game sau |
| **dưới 13** | game riêng cho tuổi nhỏ | chưa làm, để sau |

Khi viết mã cho bên 18+: đừng mặc định cả bên đó chỉ có một game bài; sảnh, ví và hỏi tuổi 18 phải dùng lại được cho game sau.

## 1. Tên

Đề xuất chính: **LUMA World: Thành Phố Ánh Sáng** (tiếng Anh: *LUMA World: City of Lights*).
Lý do: "luma" là độ sáng, phố đêm lên đèn là hình ảnh nhận ra ngay, không gợi sòng bài, hợp cả trẻ lẫn lớn.

Phương án khác: *LUMA World: Phố Lên Đèn* (gần gũi, Việt hơn), *LUMA World: Bến Sao* (mơ mộng, có biển). Tránh "Phố Đèn" vì dễ hiểu sai.

- Tên dưới biểu tượng app chỉ ghi `LUMA World`.
- LUMA World là cả thế giới; **LUMA Plaza giữ làm tên khách sạn** trong đó. Không phải thay mọi chữ "Plaza".
- Tìm trên web ngày 24/12 không thấy game nào trùng đúng tên "LUMA World" (gần nhất là "Luma Island"). Chưa tra cơ sở dữ liệu nhãn hiệu.

## 2. Mức tuổi: 13+

| Nơi | Còn LUMA CARD | Không còn CARD |
|---|---|---|
| Apple | 18+ (cờ bạc mô phỏng thường xuyên) | dự kiến 13+; phần game tự nó khoảng 9+, mạng xã hội là 13+ |
| Google Play | không được nhắm tới trẻ em | được nhắm 13–15 trở lên |
| PEGI | 18 (mô phỏng sòng bài) | thấp hơn, phải tự trả lời bảng hỏi mới biết |
| Việt Nam | báo đưa tin: game kiểu casino hoặc dùng hình lá bài không được cấp phép | dự kiến 12+ |

Vì sao không xuống dưới 13: có đăng nhập Google, nhắn tin, kết bạn. Dưới 13 thì luật Mỹ (COPPA) cần cha mẹ đồng ý khi thu thông tin cá nhân, Google áp thêm chính sách Gia đình.

**Chỉ sửa chữ 16+ thành 13+ mà giữ Card trong app là ghi sai độ tuổi.** Đổi chữ sau khi tách Card.

Độ chắc của thông tin: bảng Apple, phần cờ bạc của PEGI và COPPA là bản tóm tắt máy đọc, chưa đối chiếu từng chữ; Nghị định 147/2024 mới đọc qua báo, chưa đọc văn bản gốc và chưa rõ game web có cần phép không. Đây không phải tư vấn pháp lý; trước khi lên cửa hàng phải đọc lại trang gốc và điền bảng hỏi thật.

## 3. Cần đổi gì

### Việc lớn, Sếp quyết: LUMA CARD
- **A (đề xuất)**: tách Card thành trang/app riêng ghi 18+, LUMA World không có lối vào Card, không có bàn bài hay Chip. Người chơi Card cũ giữ nguyên dữ liệu, vào bằng địa chỉ riêng. Cần quyết thêm: Vàng có còn chung ví không (nên tách hẳn).
- **B**: giữ Card trong app, cả app ghi 18+. Ít việc, trái ý hạ tuổi.
- **C**: bỏ hẳn Card. Sạch nhất, mất game nhiều công nhất và người đang chơi.

Chọn A hoặc C thì **khách sạn không còn "chỉ đánh bài"** như kế hoạch `KE-HOACH-PHO-2.md`: chuyển thành sảnh nghỉ, điểm danh, bạn bè, Shop, căn hộ.

### Việc nhỏ, làm sau khi chốt A hoặc C
1. Bỏ thưởng Chip ở vòng quay, rương, điểm danh, nhiệm vụ của World, thay bằng Vàng (`plaza/plaza.js` dòng 1048–1061, `kit/quests.js`, đối chiếu `docs/KINH-TE-VANG.md` và máy chủ).
2. Vòng quay may mắn: hiện miễn phí 1 lượt/ngày, không mua lượt. Bỏ chữ "JACKPOT", đổi hình thành hộp quà ngày. Rương giữ được vì không bán.
3. Bỏ chữ và hình sòng bài khỏi sảnh: `core/plaza.js:45`, bàn bài và chip ở Sảnh 2D/3D, `img/nu-banner.webp`, `img/nu-lounge.webp` (cần xem lại ảnh), biển hiệu khách sạn.
4. Nhắn tin, kết bạn: rà đã có chặn, báo xấu, lọc từ chưa; thêm nhắc an toàn. Hỏi năm sinh kiểu trung tính trước khi mở chat, không ghi sẵn 13.
5. Đổi 16+ ở `cai-dat.html:178`, `privacy.html:64`, `kit/lang/en-plaza.js:69` và `:479`, `CLAUDE.md`, `docs/THIET-KE.md`. `privacy.html` thêm mục dưới 13 tuổi.
6. Đổi tên ở `manifest.webmanifest`, `index.html`, `sanh3d/index.html`, `cai-dat.html`, `privacy.html`, `plaza/webbar.js`, bản dịch; vẽ lại `img/logo-plaza.webp` và biểu tượng app (`tools/lam_icon.py`).

**Không đổi**: khóa lưu `lp*`, địa chỉ web, địa chỉ máy chủ, `id` trong manifest (đổi là người chơi mất dữ liệu hoặc phải cài lại).

## Nguồn
- Apple: https://developer.apple.com/help/app-store-connect/reference/age-ratings
- Google Gia đình: https://support.google.com/googleplay/android-developer/answer/9893335 , nhóm tuổi: https://support.google.com/googleplay/android-developer/answer/9285070
- PEGI: https://pegi.info/what-do-the-labels-mean
- COPPA: https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions
- Nghị định 147/2024: https://luatvietnam.vn/tin-van-ban-moi/tro-choi-dien-tu-tren-mang-duoc-phan-loai-theo-4-do-tuoi-tu-25-12-2024-186-99866-article.html , https://vietnamnet.vn/en/vietnam-tightens-online-gaming-rules-bans-casino-style-and-card-based-games-2346909.html
