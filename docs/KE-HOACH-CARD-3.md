# LUMA CARD, vòng 3: luật giải và trình độ đối thủ (23/12/2026)

Sếp duyệt "làm cả 4 việc" ngày 23/12. Không thêm biến thể, không thêm hiệu ứng.

## Vì sao
- Hũ tham lam cho mỗi ván rụng 1–3 người bất kể blind hay chip: bỏ bài suốt ở Pot 100 có thưởng 30/30 giải, thu 11,6 lần phí. Sit & Go 9 người cũng vậy ở mức nhẹ hơn (80% số giải, 1,71 lần phí).
- Cả 5 phòng dùng chung một mức bot.
- Bot đoán bài theo hành động nhưng không tính cỡ cược.
- Tình huống mỗi ngày chia bài ngẫu nhiên, không dính tới lỗi của người chơi.

## Đã làm
1. **Giải** (`poker/core/hu.js`, vòng lặp giải trong `poker/game/app.js`): người ở bàn khác có chip thật, tổng chip cả giải không đổi, còn 9 người thì về bàn chung kết. Báo ba mốc: còn N người nữa, có thưởng, bàn chung kết. Blind tăng mỗi 5 ván (trước 8), cho cả Sit & Go offline. Bot biết giữ mình khi đánh giải. Sửa nút Chơi lại sau Hũ (trước đưa nhầm vào phòng chờ Sit & Go).
2. **Trình độ phòng** (`BAC`, `chon`, `mindNew(rng, bậc, giải)` ở `poker/core/bot.js`): phòng thấp nhiều tay mơ, phòng cao nhiều người khôn, phòng nào cũng còn đủ kiểu. Hũ dùng `bac` ở `modes.js`. Bảng mua vào có một dòng nói phòng thường gặp ai.
3. **Cỡ cược**: `coCuoc` tính vào phần đoán bài. Bot nhớ từng người cược to là thật hay hù (`opp.toN`, `toA`), chỉ từ bài đã lật.
4. **Luyện lỗi** (`poker/core/luyen.js`): quyết định "sai" vào sổ `lpLoi` (20 lỗi đắt nhất), kể cả khi tắt AI Tool. Tình huống xong thì có tối đa 2 câu một ngày, không thưởng Vàng, đúng hai ngày thì bỏ khỏi sổ. Báo cáo tuần (`lpTuan`) ở Hồ sơ, cần đủ 20 ván.

5 câu Tình huống hằng ngày giữ nguyên, câu luyện lỗi là phần thêm, để Vàng không lệch giữa người có và không có sổ lỗi.

## Điều đo được cần nhớ
- Bot cũ vốn đã bỏ nhiều hơn khi bị cược to (nhờ so giá theo). Thêm phần đoán theo cỡ cược thì bot chỉ ngang bản cũ (+3 ± 15 BB/100, 80.010 ván). Phần có tác dụng là trí nhớ: gặp người hay hù thì bỏ ít hẳn đi.
- Lần thử đầu xem nhẹ all-in làm bot kém đi (−35 ± 31): đừng hạ độ mạnh của all-in.
- Sai số của mô phỏng từng phòng còn lớn (khoảng ±90 BB/100): chỉ tin xu hướng, không tin từng số.

## Kiểm
`node tools/mo-phong-hu.js [giây]` (hoặc `that`), `node tools/mo-phong-phong.js`, `node tools/mo-phong-bot.js <bot-cũ.js>`, `node tools/thu-card-3.js <ảnh> 360|390|412 [en]`.
