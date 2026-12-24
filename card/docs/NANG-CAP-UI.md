# Nâng cấp giao diện LUMA POKER (20/12/2026)

## Vì sao đang xấu (em tự soi)

1. **Biểu tượng là emoji của hệ điều hành** (🎰 🏆 🎯 🛍). Mỗi máy hiện một kiểu, nét phẳng, lệch hẳn với ảnh Codex bóng bẩy. Đây là chỗ "rẻ" nhất.
2. **Không có hệ chất liệu chung.** Nút, khung, thẻ mỗi chỗ một kiểu gradient. Không có viền vàng, không có độ dày, không có bóng thống nhất, nên nhìn như web chứ không như game.
3. **Danh sách phòng chỉ là hộp chữ tối.** Game mẫu dùng thẻ có tranh to, nhìn vào là muốn bấm. Mình chỉ có chữ.
4. **Chữ.** Toàn bộ dùng Be Vietnam Pro: đẹp cho đọc, nhưng không đủ "mập, tròn, vui" cho tiêu đề và số tiền kiểu game.
5. **Thiếu nhịp sống:** nút không nảy, thẻ không lấp lánh, sảnh đứng im.

## Chiến thuật

**Một hướng nghệ thuật duy nhất:** "casino đêm sang trọng, bóng bẩy kiểu game di động", gồm:
- 3 màu chính: tím mận, vàng kim, đen onyx;
- 2 màu hành động: xanh lá là "làm ngay", tím là "phụ";
- mọi khối đều có viền vàng mảnh, có độ dày ở đáy, có vệt sáng trên đỉnh;
- ánh sáng chiếu xiên từ trên trái, như các ảnh đã vẽ.

Làm theo 3 lớp, làm lớp nào thấy đẹp lên ngay lớp đó:

| Lớp | Việc | Ai làm |
|---|---|---|
| 1. Hình | Codex vẽ 17 biểu tượng bóng bẩy thay hết emoji; 9 thẻ phòng có tranh; 2 thẻ mini-game; 1 băng rôn tiêu đề; mascot **Lumi** (chip vàng có mắt) với 24 biểu cảm làm bộ cảm xúc riêng | Codex, 3 nhóm chạy song song |
| 2. Chất liệu | Bộ CSS dùng chung: nút 3D (xanh / tím / vàng / đỏ: có đáy dày, vệt sáng, nhấn thì lún), khung bảng viền vàng đôi + tiêu đề băng rôn, thẻ kính tím, nhãn số tiền vàng. Thay mọi nút cũ sang bộ này | Claude |
| 3. Chuyển động | Nút nảy khi chạm, thẻ phòng lướt ngang có ánh sáng quét, biểu tượng sự kiện có quầng sáng khi có quà, số tiền nhảy khi đổi | Claude |

**Bộ cảm xúc mở khóa dần** (như game mẫu, nhưng nhân vật riêng của LUMA): 24 biểu cảm của Lumi chia 3 đường mốc:
- số ván đã chơi;
- chip thắng được;
- số ngày đã vào game.

6 cái đầu mở sẵn. Trong bàn chỉ dùng được cái đã mở; ô chưa mở hiện ổ khóa và mốc cần đạt.

**Phông chữ tiêu đề:** cần một phông tròn, mập, có tiếng Việt, giấy phép OFL (miễn phí, được đóng gói vào app), ví dụ Baloo 2 hoặc Nunito Black. Phải tải từ Google Fonts nên **chờ Sếp đồng ý**. Chưa có thì dùng Be Vietnam Pro đậm.

## Thứ tự
1. Phiếu Codex: `docs/YEU-CAU-CODEX-DOT2.md`.
2. Chạy 3 nhóm Codex: A là biểu tượng, B là thẻ và băng rôn, C là Lumi.
3. Trong lúc chờ: làm bộ CSS chất liệu.
4. Gắn ảnh, soát ở 390×844, chỉnh, commit.
